import {
  DestroyRef,
  InjectionToken,
  inject,
  makeEnvironmentProviders,
  provideEnvironmentInitializer,
} from '@angular/core';
import { basicWorkflowFixturesById } from '@decaf-ts/as-graph/workflows';
import type { GraphWorkflowDocument } from '@decaf-ts/as-graph/shared';
import {
  GRAPH_BACKEND_URL,
  GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT,
  GRAPH_ENGINE_CAPABILITY_SOURCE,
  GRAPH_RUN_EVENT_SOURCE,
  GraphEngineCapabilityApi,
} from '@decaf-ts/for-angular/diagrams';

const FIXTURES = basicWorkflowFixturesById;
const ENGINE_IDS = ['local', 'mastra', 'dagster'] as const;
const CREATED_AT = '2026-01-02T00:00:00.000Z';
interface MockRun {
  runId: string;
  workflowId: string;
  document: GraphWorkflowDocument;
  inputs: Record<string, unknown>;
  outputs: Record<string, unknown>;
  result: {
    runId: string;
    workflowId: string;
    status: string;
    document: GraphWorkflowDocument;
    inputs: Record<string, unknown>;
    outputs: Record<string, unknown>;
    nodeResults: Record<string, unknown>;
    events: unknown[];
    startedAt: string;
    finishedAt: string;
  };
}
const MOCK_RUNS = new InjectionToken<Map<string, MockRun>>('GRAPH_STORYBOOK_MOCK_RUNS');
const CHAT_AGENT_DOCUMENT = {
  id: 'fixture-chat-agent',
  name: 'fixture-chat-agent',
  inputs: [],
  outputs: [{ id: 'answer' }],
  nodes: [
    { id: 'chat', kind: 'core.trigger.chat', parameters: {} },
    { id: 'agent', kind: 'core.agent', parameters: {} },
    { id: 'logger', kind: 'core.flow.log', parameters: {} },
    { id: 'sink', kind: 'result', parameters: {} },
  ],
  edges: [
    {
      id: 'e1',
      type: 'data',
      source: { scope: 'node', nodeId: 'chat', port: 'message' },
      target: { scope: 'node', nodeId: 'agent', port: 'prompt' },
    },
    {
      id: 'e2',
      type: 'data',
      source: { scope: 'node', nodeId: 'agent', port: 'response' },
      target: { scope: 'node', nodeId: 'logger', port: 'value' },
    },
    {
      id: 'e3',
      type: 'data',
      source: { scope: 'node', nodeId: 'agent', port: 'actions' },
      target: { scope: 'node', nodeId: 'logger', port: 'message' },
    },
    {
      id: 'e4',
      type: 'data',
      source: { scope: 'node', nodeId: 'logger', port: 'value' },
      target: { scope: 'node', nodeId: 'sink', port: 'value' },
    },
    {
      id: 'e5',
      type: 'data',
      source: { scope: 'node', nodeId: 'agent', port: 'response' },
      target: { scope: 'workflow', port: 'answer' },
    },
  ],
} satisfies GraphWorkflowDocument;

function jsonResponse(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function fixtureOf(id: string) {
  return FIXTURES[id] ?? FIXTURES['fixture-manual-log'];
}

function documentOf(id: string) {
  if (id === 'fixture-chat-agent') return CHAT_AGENT_DOCUMENT;
  const fixture = fixtureOf(id);
  return { ...fixture.document, id, name: id === fixture.id ? fixture.document.name : id };
}

function workflowSnapshotOf(id: string) {
  return { document: documentOf(id), editor: {}, metadata: {} };
}

function enginesOf() {
  return ENGINE_IDS.map((engineId) => ({
    engineId,
    displayName: engineId[0].toUpperCase() + engineId.slice(1),
    local: engineId === 'local',
    pinnedEngineVersion: 'storybook',
    capabilities: [
      { feature: 'workflowList', verdict: 'SUPPORTED' },
      { feature: 'workflowLookup', verdict: 'SUPPORTED' },
      { feature: 'workflowCreate', verdict: 'SUPPORTED' },
      { feature: 'workflowRun', verdict: 'SUPPORTED' },
    ],
  }));
}

function terminalEnvelope(runId: string, workflowId: string, outputs: Record<string, unknown>) {
  return {
    runId,
    sequence: 1,
    type: 'workflow.completed',
    timestamp: CREATED_AT,
    workflowId,
    status: 'succeeded',
    payload: { outputs },
  };
}

function runStatusOf(run: MockRun) {
  const { runId, workflowId, document, inputs, outputs, result } = run;
  return {
    runId,
    workflowId,
    status: 'succeeded',
    createdAt: CREATED_AT,
    startedAt: CREATED_AT,
    finishedAt: CREATED_AT,
    result: {
      runId,
      workflowId,
      status: 'succeeded',
      document,
      inputs,
      outputs,
      nodeResults: result?.nodeResults ?? {},
      events: [terminalEnvelope(runId, workflowId, outputs)],
      startedAt: CREATED_AT,
      finishedAt: CREATED_AT,
    },
  };
}

function createRun(
  runs: Map<string, MockRun>,
  runId: string,
  workflowId: string,
  document: GraphWorkflowDocument,
  inputs: Record<string, unknown>
): MockRun {
  const fixture = FIXTURES[workflowId];
  const runInputs = Object.keys(inputs).length ? inputs : (fixture?.inputs ?? {});
  const outputs = fixture?.expectedOutputs ?? {};
  const nodeResults = Object.fromEntries(
    document.nodes.map((node) => [
      node.id,
      {
        nodeId: node.id,
        status: 'succeeded',
        inputs: {
          workflowInputs: runInputs,
          configuredParameters: node.parameters ?? {},
        },
        outputs: Object.fromEntries(
          document.edges.flatMap((edge) =>
            edge.source.scope === 'node' &&
            edge.source.nodeId === node.id &&
            edge.target.scope === 'workflow' &&
            edge.target.port in outputs
              ? [[edge.source.port, outputs[edge.target.port]]]
              : []
          )
        ),
        startedAt: CREATED_AT,
        finishedAt: CREATED_AT,
      },
    ])
  );
  const result = {
    runId,
    workflowId,
    status: 'succeeded',
    document,
    inputs: runInputs,
    outputs,
    nodeResults,
    events: [],
    startedAt: CREATED_AT,
    finishedAt: CREATED_AT,
  };
  const run = { runId, workflowId, document, inputs: runInputs, outputs, result };
  runs.set(runId, run);
  return run;
}

async function graphResponse(
  request: Request,
  backendUrl: string,
  runs: Map<string, MockRun>,
  nextRunId: () => string
): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/+/, '');
  const parts = path.split('/').map(decodeURIComponent);
  const method = request.method.toUpperCase();

  if (method === 'GET' && path === 'graph/results/__health__') return jsonResponse({ available: true });
  if (method === 'GET' && path === 'graph/node-types') return jsonResponse(GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT);
  if (method === 'POST' && path === 'graph/workflows/validate') return jsonResponse({ valid: true, issues: [] });

  if (parts[0] === 'graph' && parts[1] === 'node-types' && parts.length === 3 && method === 'GET') {
    return jsonResponse(GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT.find((manifest) => manifest.kind === parts[2]) ?? null);
  }
  if (parts[0] === 'graph' && parts[1] === 'node-types' && parts[3] === 'resolve' && method === 'POST') {
    return jsonResponse(GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT.find((manifest) => manifest.kind === parts[2]) ?? null);
  }
  if (parts[0] === 'graph' && parts[1] === 'node-types' && parts[3] === 'methods' && method === 'POST')
    return jsonResponse(null);

  if (method === 'GET' && path === 'graph/engines')
    return jsonResponse({ engines: enginesOf(), defaultEngineId: 'local' });
  if (parts[0] === 'graph' && parts[1] === 'engines' && parts.length === 3 && method === 'GET') {
    return jsonResponse(enginesOf().find((engine) => engine.engineId === parts[2]) ?? null, 200);
  }
  if (
    parts[0] === 'graph' &&
    parts[1] === 'engines' &&
    parts[3] === 'workflows' &&
    parts.length === 4 &&
    method === 'GET'
  ) {
    const workflows = Object.values(FIXTURES).map(({ id, document }) => ({
      workflowId: id,
      name: document.name,
      updatedAt: CREATED_AT,
    }));
    return jsonResponse(workflows);
  }
  if (
    parts[0] === 'graph' &&
    parts[1] === 'engines' &&
    parts[3] === 'workflows' &&
    parts.length === 5 &&
    method === 'GET'
  ) {
    return jsonResponse(documentOf(parts[4]));
  }

  if (parts[0] === 'graph' && parts[1] === 'workflows' && parts.length === 3) {
    if (method === 'GET') return jsonResponse(workflowSnapshotOf(parts[2]));
    if (method === 'PUT')
      return jsonResponse({ workflowId: parts[2], savedAt: CREATED_AT, document: documentOf(parts[2]) });
  }

  if (method === 'POST' && path === 'graph/execute') {
    const body = (await request
      .clone()
      .json()
      .catch(() => ({}))) as { workflow?: GraphWorkflowDocument; inputs?: Record<string, unknown> };
    const document = body.workflow ?? documentOf('fixture-manual-log');
    const run = createRun(runs, nextRunId(), document.id, document, body.inputs ?? {});
    return jsonResponse({ runId: run.runId, workflowId: run.workflowId, status: 'succeeded', outputs: run.outputs });
  }
  if (parts[0] === 'graph' && parts[1] === 'results' && parts.length === 3 && method === 'GET') {
    const run = runs.get(parts[2]);
    return run ? jsonResponse(run.result) : jsonResponse({ message: 'Unknown Storybook run.' }, 404);
  }
  if (parts[0] === 'graph' && parts[1] === 'runs' && parts.length === 2 && method === 'POST') {
    const body = (await request
      .clone()
      .json()
      .catch(() => ({}))) as {
      workflowId?: string;
      workflow?: GraphWorkflowDocument;
      inputs?: Record<string, unknown>;
    };
    const workflowId = body.workflow?.id ?? body.workflowId ?? 'fixture-manual-log';
    const run = createRun(runs, nextRunId(), workflowId, body.workflow ?? documentOf(workflowId), body.inputs ?? {});
    return jsonResponse({
      runId: run.runId,
      workflowId,
      status: 'queued',
      eventsUrl: `/graph/runs/${run.runId}/events`,
      resultUrl: `/graph/runs/${run.runId}`,
    });
  }
  if (parts[0] === 'graph' && parts[1] === 'runs' && parts.length === 3 && ['GET', 'DELETE'].includes(method)) {
    const run = runs.get(parts[2]);
    return run ? jsonResponse(runStatusOf(run)) : jsonResponse({ message: 'Unknown Storybook run.' }, 404);
  }
  if (method === 'GET' && path === 'graph/events') {
    const events = [...runs.values()].map((run) => [
      'graph.execution',
      '',
      run.runId,
      terminalEnvelope(run.runId, run.workflowId, run.outputs),
    ]);
    return new Response(events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join(''), {
      headers: { 'Content-Type': 'text/event-stream' },
    });
  }

  return jsonResponse({ message: 'No Storybook graph route matched.', path, method, backendUrl }, 404);
}

/** Build the fetch wrapper used by graph stories and its transport spec. */
export function createGraphBackendMockFetch(
  backendUrl: string,
  realFetch: typeof fetch,
  search = '',
  pageUrl = 'http://storybook.local/',
  runs = new Map<string, MockRun>()
): typeof fetch {
  const backendOrigin = new URL(backendUrl, pageUrl).origin;
  if (new URLSearchParams(search).has('graphBackend')) return realFetch;
  const nextRunId = () => `storybook-run-${runs.size + 1}`;

  return async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const requestUrl = new URL(input instanceof Request ? input.url : String(input), pageUrl);
    if (requestUrl.origin !== backendOrigin) return realFetch(input, init);
    const request = input instanceof Request ? new Request(input, init) : new Request(requestUrl, init);
    return graphResponse(request, backendUrl, runs, nextRunId);
  };
}

function mockGraphEventSource(backendUrl: string, runs: Map<string, MockRun>): typeof EventSource {
  const NativeEventSource = globalThis.EventSource;
  if (!NativeEventSource) return undefined as unknown as typeof EventSource;
  const backendOrigin = new URL(backendUrl).origin;
  return new Proxy(NativeEventSource, {
    construct(target, args) {
      const eventUrl = new URL(String(args[0]), location.href);
      if (eventUrl.origin !== backendOrigin) return Reflect.construct(target, args) as EventSource;

      let readyState: number = EventSource.CONNECTING;
      const source = Object.assign(new EventTarget(), {
        url: eventUrl.href,
        withCredentials: Boolean((args[1] as EventSourceInit | undefined)?.withCredentials),
        CONNECTING: EventSource.CONNECTING,
        OPEN: EventSource.OPEN,
        CLOSED: EventSource.CLOSED,
        onopen: null as ((event: Event) => void) | null,
        onmessage: null as ((event: MessageEvent) => void) | null,
        onerror: null as ((event: Event) => void) | null,
      }) as EventSource;
      Object.defineProperty(source, 'readyState', { get: () => readyState });
      source.close = () => {
        readyState = EventSource.CLOSED;
      };
      source.addEventListener('open', (event) => source.onopen?.(event));
      source.addEventListener('message', (event) => source.onmessage?.(event as MessageEvent));
      source.addEventListener('error', (event) => source.onerror?.(event));
      const runId = eventUrl.pathname.split('/').at(-2) ?? '';
      const run = runs.get(runId);
      if (!run) {
        setTimeout(() => source.dispatchEvent(new Event('error')), 0);
        return source;
      }
      const message = new MessageEvent('message', {
        data: JSON.stringify(terminalEnvelope(run.runId, run.workflowId, run.outputs)),
      });
      setTimeout(() => {
        if (readyState === EventSource.CLOSED) return;
        readyState = EventSource.OPEN;
        source.dispatchEvent(new Event('open'));
        source.dispatchEvent(message);
      }, 0);
      return source;
    },
  });
}

/** Install the fixed graph backend only for a story that opted into this provider. */
export function provideGraphBackendMock() {
  return makeEnvironmentProviders([
    { provide: MOCK_RUNS, useFactory: () => new Map<string, MockRun>() },
    { provide: GRAPH_ENGINE_CAPABILITY_SOURCE, useExisting: GraphEngineCapabilityApi },
    provideEnvironmentInitializer(() => {
      const backendUrl = inject(GRAPH_BACKEND_URL);
      if (new URLSearchParams(location.search).has('graphBackend')) return;
      const realFetch = globalThis.fetch;
      const runs = inject(MOCK_RUNS);
      const mockedFetch = createGraphBackendMockFetch(backendUrl, realFetch, location.search, location.href, runs);
      globalThis.fetch = mockedFetch;
      inject(DestroyRef).onDestroy(() => {
        if (globalThis.fetch === mockedFetch) globalThis.fetch = realFetch;
      });
    }),
    {
      provide: GRAPH_RUN_EVENT_SOURCE,
      useFactory: () => {
        const backendUrl = inject(GRAPH_BACKEND_URL);
        const runs = inject(MOCK_RUNS);
        return new URLSearchParams(location.search).has('graphBackend')
          ? globalThis.EventSource
          : mockGraphEventSource(backendUrl, runs);
      },
    },
  ]);
}
