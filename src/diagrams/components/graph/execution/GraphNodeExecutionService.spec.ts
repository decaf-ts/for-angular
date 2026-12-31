/**
 * @module for-angular/graph/execution/GraphNodeExecutionService.spec
 * @summary SAA-2859 (P4-11) — node Test-step / run-from-node / retry-from-failed
 * contract and result folding.
 * @description Covers the P1-06 Test-step wire contract from the editor side:
 *
 * - `POST {GRAPH_BACKEND_URL}/graph/test-steps` URL/body (inline `workflow`,
 *   `target.nodeIds`, optional `upstream`/`inputs`/`budget`);
 * - target closures: `testStep` is `[nodeId]`, `runFromNode`/`retryFromFailed`
 *   are the node plus every node reachable through `type:'data'` node→node
 *   edges (connection and workflow-scoped edges are ignored);
 * - upstream injection from `graphInspection.inspections()` outputs for every
 *   inspected node outside the target selection;
 * - input/budget passthrough and the empty-input omission;
 * - folding `result.nodeResults` into `graphInspection`, `result.events` into
 *   `graphExecutionState`, and the run lifecycle into `graphRunLog`;
 * - failure status surfacing through `lastError`;
 * - Decaf HTTP error mapping (400/422/401/403/404/500) plus the network
 *   failure → `GraphBackendUnavailableError` and an out-of-contract response.
 *
 * HTTP is a routed `fetch` mock mirroring `runs/GraphRunLifecycle.spec.ts`.
 */
import { vi, type Mock } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { AuthorizationError, ForbiddenError } from '@decaf-ts/core';
import { BadRequestError, InternalError, NotFoundError, SerializationError } from '@decaf-ts/db-decorators';
import {
  GraphExecutionEventType,
  GraphExecutionStatus,
  GraphVisualState,
  type GraphEdgeInstance,
  type GraphRunEventEnvelope,
  type GraphTestStepResult,
  type GraphWorkflowDocument,
} from '@decaf-ts/as-graph/shared';

import { GRAPH_BACKEND_URL, GraphBackendUnavailableError } from './GraphExecutionService';
import { GraphNodeExecutionService } from './GraphNodeExecutionService';
import { graphExecutionState } from './GraphExecutionStateService';
import { graphInspection } from './GraphInspectionStore';
import { graphRunLog } from './GraphRunLogStore';

const BACKEND_URL = 'http://backend.test';
const WORKFLOW_ID = 'wf-test-steps';
const TEST_STEP_URL = `${BACKEND_URL}/graph/test-steps`;

/** Minimal canonical node instance. */
function node(id: string) {
  return { id, kind: 'core.utility.code', label: id, parameters: {} };
}

/** Minimal canonical edge between two node endpoints. */
function nodeEdge(id: string, type: GraphEdgeInstance['type'], source: string, target: string): GraphEdgeInstance {
  return {
    id,
    type,
    source: { scope: 'node', nodeId: source, port: 'out' },
    target: { scope: 'node', nodeId: target, port: 'in' },
  };
}

/**
 * Document used across the closure suites:
 *
 *   a --data--> b --data--> c --data--> e
 *                 b --connection--> d       (ignored for the closure)
 *   workflow --data--> a                    (ignored for the closure)
 *
 * `downstreamNodeIds(a)` therefore yields `[a, b, c, e]`, never `d`.
 */
const DOCUMENT: GraphWorkflowDocument = {
  id: WORKFLOW_ID,
  name: 'Test-step workflow',
  inputs: [],
  outputs: [],
  nodes: [node('a'), node('b'), node('c'), node('d'), node('e')],
  edges: [
    nodeEdge('edge-a-b', 'data', 'a', 'b'),
    nodeEdge('edge-b-c', 'data', 'b', 'c'),
    nodeEdge('edge-b-d', 'connection', 'b', 'd'),
    nodeEdge('edge-c-e', 'data', 'c', 'e'),
    {
      id: 'edge-workflow-a',
      type: 'data',
      source: { scope: 'workflow', port: 'in' },
      target: { scope: 'node', nodeId: 'a', port: 'in' },
    },
  ],
};

/** Builds a canonical run envelope with sensible defaults. */
function envelope(
  sequence: number,
  type: GraphExecutionEventType,
  extra: Partial<GraphRunEventEnvelope> = {}
): GraphRunEventEnvelope {
  return {
    runId: 'run-test',
    workflowId: WORKFLOW_ID,
    sequence,
    type,
    timestamp: '2026-01-01T00:00:00.000Z',
    ...extra,
  } as GraphRunEventEnvelope;
}

/** A successful single-node Test-step result. */
function testResult(overrides: Partial<GraphTestStepResult> = {}): GraphTestStepResult {
  return {
    runId: 'run-test',
    workflowId: WORKFLOW_ID,
    documentId: 'doc-isolated',
    targetNodeIds: ['a'],
    status: GraphExecutionStatus.SUCCEEDED,
    outputs: {},
    nodeResults: {
      a: {
        nodeId: 'a',
        status: GraphExecutionStatus.SUCCEEDED,
        inputs: { text: 'hello' },
        outputs: { upper: 'HELLO' },
        startedAt: '2026-01-01T00:00:00.000Z',
        finishedAt: '2026-01-01T00:00:00.010Z',
      },
    },
    events: [
      envelope(1, GraphExecutionEventType.NODE_STARTED, { nodeId: 'a' }),
      envelope(2, GraphExecutionEventType.NODE_COMPLETED, {
        nodeId: 'a',
        payload: { outputs: { upper: 'HELLO' } },
      }),
    ],
    startedAt: '2026-01-01T00:00:00.000Z',
    finishedAt: '2026-01-01T00:00:00.010Z',
    budget: {
      maxNodes: 200,
      maxDurationMs: 120_000,
      nodesSelected: 1,
      nodesExecuted: 1,
      durationMs: 10,
    },
    ...overrides,
  };
}

/** Minimal fetch `Response` stand-in routed by URL/method. */
function httpResponse(body: unknown, status = 200): Response {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    text: () => Promise.resolve(text),
    json: () => Promise.resolve(JSON.parse(text)),
  } as never as Response;
}

/** Creates a routed fetch mock. */
function routedFetch(routes: Array<(url: string, init?: RequestInit) => Response | null>): Mock {
  return vi.fn((url: string, init?: RequestInit) => {
    for (const route of routes) {
      const response = route(url, init);
      if (response) return Promise.resolve(response);
    }
    return Promise.reject(new Error(`unexpected fetch: ${url}`));
  }) as never as Mock;
}

/** Route matching the Test-step POST only. */
function testStepRoute(body: unknown, status = 200) {
  return (url: string, init?: RequestInit): Response | null =>
    url === TEST_STEP_URL && init?.method === 'POST' ? httpResponse(body, status) : null;
}

/** Parses the JSON body of a recorded fetch call. */
function bodyOf(fetchMock: Mock, callIndex = 0): any {
  const [, init] = fetchMock.mock.calls[callIndex] as [string, RequestInit];
  return JSON.parse(String(init.body));
}

describe('GraphNodeExecutionService — Test-step contract (SAA-2859 P4-11)', () => {
  let originalFetch: typeof globalThis.fetch;

  beforeAll(() => {
    originalFetch = globalThis.fetch;
  });

  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  beforeEach(() => {
    graphExecutionState.reset();
    graphInspection.reset();
    graphRunLog.reset();
    TestBed.configureTestingModule({
      providers: [{ provide: GRAPH_BACKEND_URL, useValue: BACKEND_URL }],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('posts a single-node Test step with the inline workflow and folds the result', async () => {
    const result = testResult();
    const fetchMock = routedFetch([testStepRoute(result)]);
    globalThis.fetch = fetchMock as never as typeof globalThis.fetch;

    const service = TestBed.inject(GraphNodeExecutionService);
    const resolved = await service.testStep(DOCUMENT, 'a');

    expect(resolved).toEqual(result);
    expect(fetchMock).toHaveBeenCalledWith(
      TEST_STEP_URL,
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      })
    );
    expect(bodyOf(fetchMock)).toEqual({
      workflow: DOCUMENT,
      target: { nodeIds: ['a'] },
    });

    // nodeResults → graphInspection (visual state mapping + I/O passthrough).
    expect(graphInspection.inspections()['a']).toEqual({
      runId: 'run-test',
      workflowId: WORKFLOW_ID,
      nodeId: 'a',
      state: GraphVisualState.SUCCEEDED,
      inputs: { text: 'hello' },
      outputs: { upper: 'HELLO' },
    });

    // events → graphExecutionState through the shared mapper.
    expect(graphExecutionState.nodeStates()['a'].status).toBe('succeeded');
    expect(graphExecutionState.nodeStates()['a'].visualState).toBe('succeeded');
    expect(graphExecutionState.nodeStates()['a'].outputs).toEqual({
      upper: 'HELLO',
    });

    // lifecycle → graphRunLog, signals reset after the call completes.
    expect(graphRunLog.lifecycle().some((line) => line.kind === 'created')).toBe(true);
    expect(service.lastResult()).toEqual(result);
    expect(service.lastError()).toBeNull();
    expect(service.lastErrorNodeId()).toBeNull();
    expect(service.mode()).toBeNull();
    expect(service.activeNodeId()).toBeNull();
    expect(service.isRunning()).toBe(false);
  });

  it('computes downstream through data node→node edges only', () => {
    const service = TestBed.inject(GraphNodeExecutionService);

    expect(service.downstreamNodeIds(DOCUMENT, 'a')).toEqual(['a', 'b', 'c', 'e']);
    expect(service.downstreamNodeIds(DOCUMENT, 'c')).toEqual(['c', 'e']);
    // Connection and workflow-scoped edges never pull a node in.
    expect(service.downstreamNodeIds(DOCUMENT, 'b')).not.toContain('d');
    expect(service.downstreamNodeIds(DOCUMENT, 'd')).toEqual(['d']);
  });

  it('targets the full downstream closure for runFromNode', async () => {
    const fetchMock = routedFetch([testStepRoute(testResult({ targetNodeIds: ['a', 'b', 'c', 'e'] }))]);
    globalThis.fetch = fetchMock as never as typeof globalThis.fetch;

    const service = TestBed.inject(GraphNodeExecutionService);
    await service.runFromNode(DOCUMENT, 'a');

    const target = bodyOf(fetchMock).target.nodeIds as string[];
    expect(target).toEqual(['a', 'b', 'c', 'e']);
    expect(target).not.toContain('d');
  });

  it('targets the same downstream closure for retryFromFailed', async () => {
    const fetchMock = routedFetch([testStepRoute(testResult({ targetNodeIds: ['b', 'c', 'e'] }))]);
    globalThis.fetch = fetchMock as never as typeof globalThis.fetch;

    const service = TestBed.inject(GraphNodeExecutionService);
    await service.retryFromFailed(DOCUMENT, 'b');

    const target = bodyOf(fetchMock).target.nodeIds as string[];
    expect(target).toEqual(['b', 'c', 'e']);
  });

  it('injects inspected node outputs outside the target selection as upstream', async () => {
    // `a` and `z` are outside runFromNode(b) → inspected and injected.
    graphInspection.set({
      runId: 'run-prev',
      workflowId: WORKFLOW_ID,
      nodeId: 'a',
      state: GraphVisualState.SUCCEEDED,
      outputs: { value: 9 },
      inputs: {},
    });
    graphInspection.set({
      runId: 'run-prev',
      workflowId: WORKFLOW_ID,
      nodeId: 'e',
      state: GraphVisualState.SUCCEEDED,
      outputs: { inside: true },
      inputs: {},
    });
    graphInspection.set({
      runId: 'run-prev',
      workflowId: WORKFLOW_ID,
      nodeId: 'z',
      state: GraphVisualState.SUCCEEDED,
      outputs: { value: 'z' },
      inputs: {},
    });

    const fetchMock = routedFetch([testStepRoute(testResult({ targetNodeIds: ['b', 'c', 'e'] }))]);
    globalThis.fetch = fetchMock as never as typeof globalThis.fetch;

    const service = TestBed.inject(GraphNodeExecutionService);
    await service.runFromNode(DOCUMENT, 'b');

    const upstream = bodyOf(fetchMock).upstream as Record<string, unknown>;
    expect(upstream).toEqual({ a: { value: 9 }, z: { value: 'z' } });
    // A node inside the target selection is never injected as upstream.
    expect(upstream['e']).toBeUndefined();
    expect(upstream['b']).toBeUndefined();
  });

  it('passes inputs and budget through and omits empty inputs', async () => {
    const fetchMock = routedFetch([testStepRoute(testResult())]);
    globalThis.fetch = fetchMock as never as typeof globalThis.fetch;

    const service = TestBed.inject(GraphNodeExecutionService);
    await service.testStep(DOCUMENT, 'a', {
      inputs: { text: 'hi' },
      budget: { maxNodes: 3 },
    });
    await service.testStep(DOCUMENT, 'a', { inputs: {} });

    const first = bodyOf(fetchMock, 0);
    const second = bodyOf(fetchMock, 1);
    expect(first.inputs).toEqual({ text: 'hi' });
    expect(first.budget).toEqual({ maxNodes: 3 });
    expect('inputs' in second).toBe(false);
    expect('budget' in second).toBe(false);
  });

  it('exposes mode/activeNodeId/isRunning while a retry is in flight', async () => {
    let resolveResponse!: (response: Response) => void;
    const pending = new Promise<Response>((resolve) => {
      resolveResponse = resolve;
    });
    globalThis.fetch = vi.fn(() => pending) as never as typeof globalThis.fetch;

    const service = TestBed.inject(GraphNodeExecutionService);
    const inFlight = service.retryFromFailed(DOCUMENT, 'a');

    expect(service.mode()).toBe('retry');
    expect(service.activeNodeId()).toBe('a');
    expect(service.isRunning()).toBe(true);

    resolveResponse(httpResponse(testResult()));
    await inFlight;

    expect(service.mode()).toBeNull();
    expect(service.activeNodeId()).toBeNull();
    expect(service.isRunning()).toBe(false);
  });

  it('records the failed node error and visual state when the step fails', async () => {
    const error = { name: 'GraphNodeError', message: 'node blew up' };
    const result = testResult({
      status: GraphExecutionStatus.FAILED,
      nodeResults: {
        a: {
          nodeId: 'a',
          status: GraphExecutionStatus.FAILED,
          inputs: {},
          error,
          startedAt: '2026-01-01T00:00:00.000Z',
        },
      },
      events: [
        envelope(1, GraphExecutionEventType.NODE_STARTED, { nodeId: 'a' }),
        envelope(2, GraphExecutionEventType.NODE_FAILED, {
          nodeId: 'a',
          error,
        }),
      ],
    });
    globalThis.fetch = routedFetch([testStepRoute(result)]) as never as typeof globalThis.fetch;

    const service = TestBed.inject(GraphNodeExecutionService);
    await service.testStep(DOCUMENT, 'a');

    expect(service.lastError()).toBe('node blew up');
    expect(service.lastErrorNodeId()).toBe('a');
    expect(graphInspection.inspections()['a'].state).toBe(GraphVisualState.FAILED);
    expect(graphInspection.inspections()['a'].error).toEqual(error);
    expect(graphExecutionState.nodeStates()['a'].status).toBe('failed');
    expect(graphRunLog.lifecycle().some((line) => line.kind === 'failed' && line.message === 'node blew up')).toBe(
      true
    );
  });

  it('treats a cached node as succeeded in the inspection fold', async () => {
    const result = testResult({
      nodeResults: {
        a: {
          nodeId: 'a',
          status: GraphExecutionStatus.CACHED,
          inputs: {},
          outputs: { cached: true },
          startedAt: '2026-01-01T00:00:00.000Z',
        },
      },
      events: [],
    });
    globalThis.fetch = routedFetch([testStepRoute(result)]) as never as typeof globalThis.fetch;

    const service = TestBed.inject(GraphNodeExecutionService);
    await service.testStep(DOCUMENT, 'a');

    expect(graphInspection.inspections()['a'].state).toBe(GraphVisualState.SUCCEEDED);
  });

  it('rejects an out-of-contract response with SerializationError', async () => {
    globalThis.fetch = routedFetch([
      testStepRoute({ workflowId: WORKFLOW_ID, targetNodeIds: ['a'] }),
    ]) as never as typeof globalThis.fetch;

    const service = TestBed.inject(GraphNodeExecutionService);
    await expect(service.testStep(DOCUMENT, 'a')).rejects.toThrow(SerializationError);
  });

  it.each([
    [400, BadRequestError],
    [422, BadRequestError],
    [401, AuthorizationError],
    [403, ForbiddenError],
    [404, NotFoundError],
    [500, InternalError],
    [503, InternalError],
  ] as const)('maps Test-step HTTP %s onto the Decaf error hierarchy', async (status, errorType) => {
    globalThis.fetch = routedFetch([testStepRoute('backend said no', status)]) as never as typeof globalThis.fetch;

    const service = TestBed.inject(GraphNodeExecutionService);
    const rejection = service.testStep(DOCUMENT, 'a');

    await expect(rejection).rejects.toThrow(errorType);
    expect(service.lastError()).toContain(String(status));
    expect(service.lastErrorNodeId()).toBe('a');
  });

  it('surfaces an unreachable backend as GraphBackendUnavailableError', async () => {
    globalThis.fetch = vi.fn(() => Promise.reject(new TypeError('fetch failed'))) as never as typeof globalThis.fetch;

    const service = TestBed.inject(GraphNodeExecutionService);
    await expect(service.testStep(DOCUMENT, 'a')).rejects.toThrow(GraphBackendUnavailableError);
    expect(service.lastError()).toContain('Graph backend is not running');
    expect(service.lastErrorNodeId()).toBe('a');
  });

  it('clears the failure attribution when the next run succeeds', async () => {
    globalThis.fetch = vi.fn(() => Promise.reject(new TypeError('fetch failed'))) as never as typeof globalThis.fetch;
    const service = TestBed.inject(GraphNodeExecutionService);
    await expect(service.testStep(DOCUMENT, 'a')).rejects.toThrow(GraphBackendUnavailableError);
    expect(service.lastErrorNodeId()).toBe('a');

    globalThis.fetch = routedFetch([testStepRoute(testResult())]) as never as typeof globalThis.fetch;
    await service.testStep(DOCUMENT, 'a');
    expect(service.lastError()).toBeNull();
    expect(service.lastErrorNodeId()).toBeNull();
  });
});
