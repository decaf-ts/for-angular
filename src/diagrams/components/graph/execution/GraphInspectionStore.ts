/**
 * @module for-angular/graph/execution/GraphInspectionStore
 * @summary Singleton signal store for node I/O inspection (DECAF-48 §4.6).
 * @description Holds the per-run node inspection payloads surfaced by
 * `GET /graph/results/:runId` and two independent open intents over them: the
 * inspector dock (`openNodeId`, the renderer auto-opens the dock on it) and
 * the node-view dialog (`dialogNodeId`, opened by double-click / Enter on a
 * canvas node). Both render their view from the shared payloads.
 */
import { computed, signal } from '@angular/core';

import type { GraphExecutionErrorPayload, GraphNodeInspectionPayload } from '@decaf-ts/as-graph/shared';
import { GraphExecutionEventType, GraphVisualState } from '@decaf-ts/as-graph/shared';

/**
 * @description Minimal shape of a run event the event-derived inspection fold
 * ({@link graphInspectionPayloadsFromRunEvents}) reads, accepting both the
 * serialized events of a stored run result and the envelopes delivered over
 * SSE.
 * @summary Structural subset of the shared node event envelope: the fold only
 * depends on `type`/`nodeId`/`payload`/`error`, so timestamps and other
 * envelope fields may be dropped or stringified by the transport without
 * affecting the fold.
 * @interface
 * @property {string} [type] The node event's canonical type (a
 *                           `GraphExecutionEventType` value). Types the fold
 *                           does not recognize are ignored.
 * @property {string} [nodeId] Id of the node the event belongs to. Events
 *                             without a `nodeId` are skipped by the fold.
 * @property {unknown} [payload] The event's engine payload. The fold reads the
 *                               `state` field of `node.state_changed` events
 *                               and the `outputs` field of
 *                               `node.output`/`node.completed` events from it.
 * @property {unknown} [error] Structured failure payload carried by
 *                             `node.failed` events, folded into the payload's
 *                             `error` field as-is.
 */
export interface GraphInspectionRunEvent {
  type?: string;
  nodeId?: string;
  payload?: unknown;
  error?: unknown;
}

/**
 * @description Folds a run's observed event log into per-node
 * {@link GraphNodeInspectionPayload}s so the inspection split view renders for
 * every engine driver. The split view is designed around the per-node results
 * a backend persists on a terminal run (`GET /graph/runs/:runId` ->
 * `result.nodeResults`), but some engine drivers (the as-graph mastra driver,
 * SAA-829) stream every node lifecycle event yet persist an empty
 * `nodeResults`, leaving the panel nothing to render even for a completed run;
 * the observed event stream still carries each node's terminal state and
 * outputs, so this fold reconstructs the payload the split view needs.
 * @summary Best-effort by construction: a node's routed inputs are
 * engine-internal and are not carried by the shared node events, so `inputs`
 * is the empty record unless an event explicitly provides it. Callers must
 * merge these payloads *under* the persisted `nodeResults` (which do carry
 * inputs), never replace them.
 * @param runId The observed run's id, stamped on every returned payload.
 * @param workflowId The run's workflow reference, stamped on every returned
 *                   payload.
 * @param events The run's observed event log, as serialized by the stored run
 *               result (or any shape matching
 *               {@link GraphInspectionRunEvent}). Events without a `nodeId`
 *               are skipped; an absent log folds to no payloads.
 * @returns One {@link GraphNodeInspectionPayload} per node observed in the
 *          event log, in first-seen node order. Each node's last lifecycle
 *          event wins for `state`, and `outputs`/`error` are present only when
 *          an event provided them. An empty array when the log is empty or
 *          absent.
 * @example
 * ```ts
 * const payloads = graphInspectionPayloadsFromRunEvents(
 *   result.runId,
 *   result.workflowId,
 *   result.events,
 * );
 * graphInspection.setMany(payloads);
 * ```
 * @mermaid
 * sequenceDiagram
 *   autonumber
 *   participant C as Caller (GraphRunStateStore)
 *   participant F as graphInspectionPayloadsFromRunEvents
 *
 *   activate C
 *   C->>F: fold(runId, workflowId, events)
 *   deactivate C
 *   activate F
 *   loop Each event carrying a nodeId
 *     F->>F: Fold the event type into the node's fold (state, outputs, error)
 *   end
 *   F-->>C: Per-node GraphNodeInspectionPayload[]
 *   deactivate F
 *   activate C
 */
export function graphInspectionPayloadsFromRunEvents(
  runId: string,
  workflowId: string,
  events: readonly GraphInspectionRunEvent[] | undefined
): GraphNodeInspectionPayload[] {
  interface NodeFold {
    state: GraphVisualState;
    inputs?: Record<string, unknown>;
    outputs?: Record<string, unknown>;
    error?: GraphExecutionErrorPayload;
  }

  const folds = new Map<string, NodeFold>();
  for (const event of events ?? []) {
    const nodeId = event?.nodeId;
    if (!nodeId) continue;
    const fold = folds.get(nodeId) ?? { state: GraphVisualState.IDLE };
    const payload = (event.payload ?? {}) as Record<string, unknown>;

    switch (event.type) {
      case GraphExecutionEventType.NODE_STARTED:
      case GraphExecutionEventType.NODE_QUEUED:
        fold.state = GraphVisualState.RUNNING;
        break;
      case GraphExecutionEventType.NODE_STATE_CHANGED: {
        const state = payload['state'];
        if (typeof state === 'string') fold.state = state as GraphVisualState;
        break;
      }
      case GraphExecutionEventType.NODE_OUTPUT:
        if (payload['outputs'] !== undefined) {
          fold.outputs = payload['outputs'] as Record<string, unknown>;
        }
        break;
      case GraphExecutionEventType.NODE_COMPLETED:
        fold.state = GraphVisualState.SUCCEEDED;
        if (payload['outputs'] !== undefined) {
          fold.outputs = payload['outputs'] as Record<string, unknown>;
        }
        break;
      case GraphExecutionEventType.NODE_CACHE_HIT:
        fold.state = GraphVisualState.SUCCEEDED;
        break;
      case GraphExecutionEventType.NODE_FAILED:
        fold.state = GraphVisualState.FAILED;
        if (event.error !== undefined) {
          fold.error = event.error as GraphExecutionErrorPayload;
        }
        break;
      case GraphExecutionEventType.NODE_SKIPPED:
        fold.state = GraphVisualState.SKIPPED;
        break;
      default:
        break;
    }
    folds.set(nodeId, fold);
  }

  return [...folds.entries()].map(([nodeId, fold]) => ({
    runId,
    workflowId,
    nodeId,
    state: fold.state,
    inputs: fold.inputs ?? {},
    ...(fold.outputs !== undefined ? { outputs: fold.outputs } : {}),
    ...(fold.error !== undefined ? { error: fold.error } : {}),
  }));
}

/**
 * Angular-signal store for node I/O inspection. Holds the per-node inspection
 * payloads for the current run (keyed by node id) plus the two open intents
 * over them: the inspector dock (`openNodeId`/`openPayload`/`isOpen`) and the
 * node-view dialog (`dialogNodeId`/`dialogPayload`). The node template
 * disambiguates double-clicks with {@link has}.
 */
class GraphInspectionStore {
  /** Per-node inspection payloads keyed by node id for the current run. */
  readonly inspections = signal<Record<string, GraphNodeInspectionPayload>>({});
  /** Id of the node currently shown in the inspector dock, or `null`. */
  readonly openNodeId = signal<string | null>(null);
  /**
   * Monotonic counter bumped on every {@link open} call. Listeners that react
   * to a node being opened (the renderer auto-opening its inspector dock) track
   * this signal so re-opening the same node still notifies them.
   */
  readonly openRevision = signal(0);
  /** Id of the node currently shown in the node-view dialog, or `null`. */
  readonly dialogNodeId = signal<string | null>(null);
  /**
   * Monotonic counter bumped on every {@link openDialog} call, so hosts can
   * react to the same node being opened in the dialog again.
   */
  readonly dialogRevision = signal(0);

  /**
   * Inspection payload of the node shown in the inspector dock, or `null` when
   * nothing is open or the node has no payload yet.
   */
  readonly openPayload = computed<GraphNodeInspectionPayload | null>(() => {
    const nodeId = this.openNodeId();
    if (!nodeId) return null;
    return this.inspections()[nodeId] ?? null;
  });

  /** Whether the inspector dock shows a node. */
  readonly isOpen = computed(() => this.openNodeId() !== null);

  /**
   * Inspection payload of the node shown in the node-view dialog, or `null`
   * when no dialog node is open or the node has no payload yet.
   */
  readonly dialogPayload = computed<GraphNodeInspectionPayload | null>(() => {
    const nodeId = this.dialogNodeId();
    if (!nodeId) return null;
    return this.inspections()[nodeId] ?? null;
  });

  /**
   * Records (or replaces) the inspection payload for a single node.
   * @param payload The engine's per-node result payload (DECAF-48 §4.6).
   */
  set(payload: GraphNodeInspectionPayload): void {
    this.inspections.update((current) => ({ ...current, [payload.nodeId]: payload }));
  }

  /**
   * Records multiple node payloads (e.g. the whole `GET /graph/results/:runId`
   * fold). No-op for an empty array.
   * @param payloads Inspection payloads to merge into the store.
   */
  setMany(payloads: GraphNodeInspectionPayload[]): void {
    if (!payloads.length) return;
    this.inspections.update((current) => {
      const next = { ...current };
      for (const payload of payloads) {
        next[payload.nodeId] = payload;
      }
      return next;
    });
  }

  /**
   * Whether a node has already executed (and therefore has a payload to show
   * in the inspector dock or the node-view dialog).
   */
  has(nodeId: string): boolean {
    return this.inspections()[nodeId] != null;
  }

  /**
   * Opens the inspection panel in the inspector dock for the given node and
   * bumps {@link openRevision}.
   * @param nodeId Node whose panel should open.
   */
  open(nodeId: string): void {
    this.openNodeId.set(nodeId);
    this.openRevision.update((revision) => revision + 1);
  }

  /** Closes the inspection panel in the inspector dock. */
  close(): void {
    this.openNodeId.set(null);
  }

  /**
   * Opens the node-view dialog for the given node and bumps
   * {@link dialogRevision}. Does not open the inspector dock.
   * @param nodeId Node whose view the dialog should show.
   */
  openDialog(nodeId: string): void {
    this.dialogNodeId.set(nodeId);
    this.dialogRevision.update((revision) => revision + 1);
  }

  /** Closes the node-view dialog and clears its node. */
  closeDialog(): void {
    this.dialogNodeId.set(null);
  }

  /**
   * Toggles the panel for a node: opens it when closed or showing another
   * node, closes it when already showing this node. Opening goes through
   * {@link open}, so it also bumps {@link openRevision}; closing does not.
   * @param nodeId Node whose panel should be flipped.
   */
  toggle(nodeId: string): void {
    if (this.openNodeId() === nodeId) {
      this.close();
    } else {
      this.open(nodeId);
    }
  }

  /** Clears all payloads and closes the dock panel and the node-view dialog. */
  reset(): void {
    this.inspections.set({});
    this.openNodeId.set(null);
    this.dialogNodeId.set(null);
  }
}

/** Singleton shared by the page wiring, node template, and inspection panel. */
export const graphInspection = new GraphInspectionStore();
