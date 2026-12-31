/**
 * @module for-angular/graph/execution/GraphNodeExecutionService
 * @summary Runs a node, a subgraph from a node, or a retry as a Test step.
 * @description Posts a `GraphTestStepRequest` to the graph backend, maps the
 * returned events onto the shared execution/inspection stores, and exposes
 * signal-based running state for the toolbar and node UI.
 */
import { Injectable, computed, inject, signal } from '@angular/core';
import type {
  GraphExecutionStatus,
  GraphNodeInspectionPayload,
  GraphTestStepBudget,
  GraphTestStepNodeResult,
  GraphTestStepRequest,
  GraphTestStepResult,
  GraphTestStepValues,
  GraphWorkflowDocument,
  GraphRunEventEnvelope,
  GraphExecutionEvent,
} from '@decaf-ts/as-graph/shared';
import { GraphVisualState } from '@decaf-ts/as-graph/shared';
import { BadRequestError, InternalError, NotFoundError, SerializationError } from '@decaf-ts/db-decorators';
import { AuthorizationError, ForbiddenError } from '@decaf-ts/core';

import { GRAPH_BACKEND_URL, GraphBackendUnavailableError } from './GraphExecutionService';
import type { GraphNodeExecutionStateMap, GraphEdgeExecutionStateMap } from '../types';
import { GraphExecutionStateMapper } from './GraphExecutionStateMapper';
import { graphExecutionState } from './GraphExecutionStateService';
import { graphInspection } from './GraphInspectionStore';
import { graphRunLog } from './GraphRunLogStore';

/** Execution mode of a node Test step. */
export type GraphNodeExecutionMode = 'test' | 'from-node' | 'retry';

/** Options accepted by the node execution entry points. */
export interface GraphNodeExecutionOptions {
  /** Explicit input values for the target node. */
  inputs?: Record<string, unknown>;
  /** Optional Test-step budget. */
  budget?: GraphTestStepBudget;
}

/**
 * Injectable service that runs node/subgraph Test steps and mirrors the result
 * into the shared execution and inspection stores.
 *
 * @example
 * ```typescript
 * const execution = inject(GraphNodeExecutionService);
 * const result = await execution.testStep(document, "node-1");
 * ```
 */
@Injectable({ providedIn: 'root' })
export class GraphNodeExecutionService {
  private readonly baseUrl = inject(GRAPH_BACKEND_URL);
  private readonly mapper = new GraphExecutionStateMapper();

  /** Node currently being executed, if any. */
  readonly activeNodeId = signal<string | null>(null);
  /** Active execution mode, `null` when idle. */
  readonly mode = signal<GraphNodeExecutionMode | null>(null);
  /** Most recent successful result. */
  readonly lastResult = signal<GraphTestStepResult | null>(null);
  /** Most recent failure message. */
  readonly lastError = signal<string | null>(null);
  /** Node the most recent failure belongs to, or `null` when there is none or no run started it. */
  readonly lastErrorNodeId = signal<string | null>(null);
  /** Whether a Test step is currently running. */
  readonly isRunning = computed(() => this.mode() !== null);

  /**
   * Runs one node as a Test step.
   *
   * @param document - The workflow document.
   * @param nodeId - The node to execute.
   * @param options - Optional inputs and budget.
   * @returns The result, or `null` when another run is already active.
   */
  async testStep(
    document: GraphWorkflowDocument,
    nodeId: string,
    options: GraphNodeExecutionOptions = {}
  ): Promise<GraphTestStepResult | null> {
    return this.run(document, nodeId, 'test', options);
  }

  /**
   * Runs a node and its downstream subgraph.
   *
   * @param document - The workflow document.
   * @param nodeId - The starting node.
   * @param options - Optional inputs and budget.
   * @returns The result, or `null` when another run is already active.
   */
  async runFromNode(
    document: GraphWorkflowDocument,
    nodeId: string,
    options: GraphNodeExecutionOptions = {}
  ): Promise<GraphTestStepResult | null> {
    return this.run(document, nodeId, 'from-node', options);
  }

  /**
   * Retries from a previously failed node.
   *
   * @param document - The workflow document.
   * @param nodeId - The failed node to retry from.
   * @param options - Optional inputs and budget.
   * @returns The result, or `null` when another run is already active.
   */
  async retryFromFailed(
    document: GraphWorkflowDocument,
    nodeId: string,
    options: GraphNodeExecutionOptions = {}
  ): Promise<GraphTestStepResult | null> {
    return this.run(document, nodeId, 'retry', options);
  }

  /**
   * Collects a node and every downstream node reachable through connections.
   *
   * @param document - The workflow document.
   * @param startNodeId - The starting node.
   * @returns The start node followed by all downstream node ids.
   */
  downstreamNodeIds(document: GraphWorkflowDocument, startNodeId: string): string[] {
    const adjacency = new Map<string, string[]>();
    for (const edge of document.edges ?? []) {
      if (edge.type === 'connection') continue;
      if (edge.source.scope !== 'node' || edge.target.scope !== 'node') continue;
      const bucket = adjacency.get(edge.source.nodeId) ?? [];
      bucket.push(edge.target.nodeId);
      adjacency.set(edge.source.nodeId, bucket);
    }
    const seen = new Set<string>([startNodeId]);
    const queue = [startNodeId];
    while (queue.length) {
      const current = queue.shift() as string;
      for (const next of adjacency.get(current) ?? []) {
        if (seen.has(next)) continue;
        seen.add(next);
        queue.push(next);
      }
    }
    return [...seen];
  }

  private async run(
    document: GraphWorkflowDocument,
    nodeId: string,
    mode: GraphNodeExecutionMode,
    options: GraphNodeExecutionOptions
  ): Promise<GraphTestStepResult | null> {
    if (this.isRunning()) return null;
    const targetNodeIds = mode === 'test' ? [nodeId] : this.downstreamNodeIds(document, nodeId);
    const upstream = this.collectUpstream(targetNodeIds);
    const inputs = this.nonEmpty(options.inputs);

    this.mode.set(mode);
    this.activeNodeId.set(nodeId);
    this.lastError.set(null);
    this.lastErrorNodeId.set(null);

    try {
      const request: GraphTestStepRequest = {
        workflow: document,
        target: { nodeIds: targetNodeIds },
        ...(Object.keys(upstream).length ? { upstream } : {}),
        ...(inputs ? { inputs } : {}),
        ...(options.budget ? { budget: options.budget } : {}),
      };
      const result = await this.post(request);
      this.lastResult.set(result);
      this.applyResult(result);
      graphRunLog.recordLifecycle(
        'created',
        `Test step '${mode}' ran ${targetNodeIds.length} node(s) as ${result.runId}.`,
        { runId: result.runId, workflowId: result.workflowId }
      );
      if (result.status === ('failed' as GraphExecutionStatus)) {
        const message = this.failureMessageOf(result);
        this.lastError.set(message);
        this.lastErrorNodeId.set(this.failedNodeResultOf(result)?.nodeId ?? nodeId);
        graphRunLog.recordLifecycle('failed', message, {
          runId: result.runId,
          workflowId: result.workflowId,
        });
      }
      return result;
    } catch (error) {
      this.lastError.set(error instanceof Error ? error.message : String(error));
      this.lastErrorNodeId.set(nodeId);
      throw error;
    } finally {
      this.mode.set(null);
      this.activeNodeId.set(null);
    }
  }

  private collectUpstream(targetNodeIds: string[]): Record<string, GraphTestStepValues> {
    const target = new Set(targetNodeIds);
    const upstream: Record<string, GraphTestStepValues> = {};
    for (const [nodeId, payload] of Object.entries(graphInspection.inspections())) {
      if (target.has(nodeId)) continue;
      const outputs = payload?.outputs;
      if (outputs && typeof outputs === 'object') {
        upstream[nodeId] = outputs as GraphTestStepValues;
      }
    }
    return upstream;
  }

  private nonEmpty(values: Record<string, unknown> | undefined): Record<string, unknown> | null {
    if (!values) return null;
    return Object.keys(values).length ? values : null;
  }

  private async post(request: GraphTestStepRequest): Promise<GraphTestStepResult> {
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}/graph/test-steps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        credentials: 'include',
        signal: AbortSignal.timeout(125_000),
      });
    } catch (error) {
      throw new GraphBackendUnavailableError(
        error instanceof Error && error.name === 'TimeoutError'
          ? 'Graph backend did not respond within 125 seconds. Is it running?'
          : 'Graph backend is not running. Start it with `npm run start:backend`.'
      );
    }

    if (!response.ok) {
      const text = await response.text().catch(() => response.statusText);
      throw graphTestStepHttpErrorOf(response.status, text);
    }

    const result = (await response.json()) as GraphTestStepResult;
    if (!result || typeof result.runId !== 'string' || !result.runId || !Array.isArray(result.targetNodeIds)) {
      throw new SerializationError('Graph test step response is out of contract (runId/targetNodeIds)');
    }
    return result;
  }

  private applyResult(result: GraphTestStepResult): void {
    const nodes: GraphNodeExecutionStateMap = {
      ...graphExecutionState.nodeStates(),
    };
    const edges: GraphEdgeExecutionStateMap = {
      ...graphExecutionState.edgeStates(),
    };
    for (const envelope of result.events ?? []) {
      this.mapper.apply(this.toLegacyEvent(envelope), nodes, edges);
    }
    graphExecutionState.nodeStates.set(nodes);
    graphExecutionState.edgeStates.set(edges);

    const payloads = Object.values(result.nodeResults ?? {}).map((nodeResult) =>
      this.toInspectionPayload(result, nodeResult)
    );
    graphInspection.setMany(payloads);
  }

  private toInspectionPayload(
    result: GraphTestStepResult,
    nodeResult: GraphTestStepNodeResult
  ): GraphNodeInspectionPayload {
    return {
      runId: result.runId,
      workflowId: result.workflowId,
      nodeId: nodeResult.nodeId,
      state: this.visualStateOf(nodeResult.status),
      inputs: nodeResult.inputs ?? {},
      ...(nodeResult.outputs !== undefined ? { outputs: nodeResult.outputs } : {}),
      ...(nodeResult.error !== undefined ? { error: nodeResult.error } : {}),
    };
  }

  private toLegacyEvent(envelope: GraphRunEventEnvelope): GraphExecutionEvent {
    return {
      id: `${envelope.runId}#${envelope.sequence}`,
      sequence: envelope.sequence,
      runId: envelope.runId,
      parentRunId: envelope.parentRunId,
      workflowId: envelope.workflowId,
      type: envelope.type,
      timestamp: new Date(envelope.timestamp),
      nodeId: envelope.nodeId,
      edgeId: envelope.edgeId,
      payload: envelope.payload,
      error: envelope.error,
      path: envelope.path ?? [],
    } as GraphExecutionEvent;
  }

  private visualStateOf(status: GraphExecutionStatus): GraphVisualState {
    switch (status) {
      case 'running':
        return GraphVisualState.RUNNING;
      case 'cached':
      case 'succeeded':
        return GraphVisualState.SUCCEEDED;
      case 'failed':
        return GraphVisualState.FAILED;
      case 'cancelled':
      case 'skipped':
        return GraphVisualState.SKIPPED;
      case 'suspended':
        return GraphVisualState.BLOCKED;
      default:
        return GraphVisualState.IDLE;
    }
  }

  private failedNodeResultOf(result: GraphTestStepResult): GraphTestStepNodeResult | undefined {
    return Object.values(result.nodeResults ?? {}).find(
      (nodeResult) => nodeResult.status === ('failed' as GraphExecutionStatus)
    );
  }

  private failureMessageOf(result: GraphTestStepResult): string {
    const failed = this.failedNodeResultOf(result);
    if (failed) return failed.error?.message ?? `Test step '${failed.nodeId}' failed.`;
    return `Test step '${result.workflowId}' failed.`;
  }
}

function graphTestStepHttpErrorOf(status: number, detail: string): Error {
  const base = `Graph test step failed: ${status} ${detail}`;
  if (status === 400 || status === 422) return new BadRequestError(base);
  if (status === 401) return new AuthorizationError(base);
  if (status === 403) return new ForbiddenError(base);
  if (status === 404) return new NotFoundError(base);
  return new InternalError(base);
}
