/**
 * @module for-angular/graph/components/graph-node-inspection/graph-node-inspection.pin.spec
 * @summary SAA-2876 (P4-12) — inspector Pin/Unpin control.
 * @description Proves the node-inspection sticky-footer Pin/Unpin control against
 * the real {@link GraphNodePinningService} with `fetch` stubbed:
 *
 * - hidden with no run payload, for a boundary node, when the selected engine
 *   declares `pinning` NOT_SUPPORTED, and shown for an allowed member node with
 *   a run payload;
 * - a click calls the service with the open node's payload `runId` and node id
 *   (POST), and a second click unpins (DELETE);
 * - `aria-pressed`, the Pin/Unpin label, and `data-node-pin-state="pinned"`
 *   reflect the pin state, including a run-state fallback (`pinned` flag);
 * - the button is disabled while a request is in flight;
 * - a failed call renders the message in the `[role=alert]` slot.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgDiagramModelService } from 'ng-diagram';
import {
  GraphVisualState,
  type GraphNodeInspectionPayload,
} from '@decaf-ts/as-graph/shared';

import { GraphNodeInspectionComponent } from './graph-node-inspection.component';
import { GraphNodePinningService } from './graph-node-pinning.service';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { graphInspection } from '../../execution/GraphInspectionStore';
import { graphExecutionState } from '../../execution/GraphExecutionStateService';
import {
  GRAPH_BACKEND_URL,
} from '../../execution/GraphExecutionService';
import { GraphEngineCapabilityStore } from '../../capabilities/GraphEngineCapabilityStore';
import type {
  GraphEngineCapabilityManifest,
  GraphEngineFeatureVerdict,
} from '../../capabilities';

const BACKEND_URL = 'http://backend.test';
const MEMBER_ID = 'code-1';
const BOUNDARY_ID = 'in-1';
const RUN_ID = 'run-pin-42';

/** A member canvas node. */
function memberNode(id = MEMBER_ID) {
  return {
    id,
    position: { x: 0, y: 0 },
    type: 'core.utility.code',
    data: {
      title: 'Code',
      kind: 'core.utility.code',
      sourceClass: 'CodeGraphNode',
      ports: [],
    },
  };
}

/** A workflow-boundary canvas node (role surfaces as `input`). */
function boundaryNode(id = BOUNDARY_ID) {
  return {
    id,
    position: { x: 0, y: 0 },
    type: 'core.boundary.input',
    data: {
      role: 'input',
      property: 'text',
      title: 'Text',
      kind: 'core.boundary.input',
      sourceClass: 'InputBoundaryNode',
      ports: [],
    },
  };
}

/** Canonical document carrying the open node. */
function documentOf(nodeId: string) {
  return {
    id: 'wf-node-pin',
    name: 'Node pin workflow',
    inputs: [],
    outputs: [],
    nodes: [
      { id: nodeId, kind: 'core.utility.code', label: nodeId, parameters: {} },
    ],
    edges: [],
  } as never;
}

/** Capability manifest whose selected engine declares the pinning verdict. */
function manifestOf(
  pinning: GraphEngineFeatureVerdict,
): GraphEngineCapabilityManifest {
  return {
    engines: [
      {
        engineId: 'engine-a',
        displayName: 'Engine A',
        local: true,
        pinnedEngineVersion: '1.0.0',
        capabilities: [{ feature: 'pinning', verdict: pinning }],
      },
    ],
    defaultEngineId: 'engine-a',
  };
}

/** A succeeded run payload addressed to the given node. */
function succeededPayload(nodeId: string): GraphNodeInspectionPayload {
  return {
    runId: RUN_ID,
    workflowId: 'wf-node-pin',
    nodeId,
    state: GraphVisualState.SUCCEEDED,
    inputs: { value: 1 },
    outputs: { result: 2 },
  };
}

/** Fetch `Response`-shaped stub; the service only reads ok/status/text/json. */
function httpResponse(body: unknown, status = 200): Response {
  const text = JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    text: () => Promise.resolve(text),
    json: () => Promise.resolve(body),
  } as never as Response;
}

/** A manually-resolved promise, used to hold a request in flight. */
function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

interface RenderOptions {
  nodeId?: string;
  boundary?: boolean;
  payload?: GraphNodeInspectionPayload | null;
  pinning?: GraphEngineFeatureVerdict;
}

interface Rendered {
  fixture: ComponentFixture<GraphNodeInspectionComponent>;
  store: GraphWorkflowDocumentStore;
  pinning: GraphNodePinningService;
  host: HTMLElement;
}

/** Mounts the inspector against a seeded document, node, payload, and engine. */
function render(options: RenderOptions = {}): Rendered {
  const nodeId = options.nodeId ?? MEMBER_ID;
  const modelNode = options.boundary ? boundaryNode(nodeId) : memberNode(nodeId);

  TestBed.configureTestingModule({
    providers: [
      { provide: NgDiagramModelService, useValue: { nodes: () => [modelNode] } },
      { provide: GRAPH_BACKEND_URL, useValue: BACKEND_URL },
    ],
  });

  const store = TestBed.inject(GraphWorkflowDocumentStore);
  store.initialize(documentOf(nodeId));

  const capabilities = TestBed.inject(GraphEngineCapabilityStore);
  capabilities.setManifest(manifestOf(options.pinning ?? 'SUPPORTED'));
  capabilities.setStatus('ready');

  graphInspection.reset();
  if (options.payload) graphInspection.set(options.payload);
  graphInspection.open(nodeId);

  const fixture = TestBed.createComponent(GraphNodeInspectionComponent);
  fixture.componentRef.setInput('runState', options.payload ? 'ready' : 'idle');
  fixture.detectChanges();

  return {
    fixture,
    store,
    pinning: TestBed.inject(GraphNodePinningService),
    host: fixture.nativeElement as HTMLElement,
  };
}

/**
 * Flushes the async pin/unpin request and re-renders. The request chain settles
 * across a handful of microtasks (fetch -> json -> override), so drain those
 * directly instead of waiting on Angular's zone stability — the service's 10s
 * `AbortSignal.timeout` timer would otherwise keep `whenStable` pending.
 */
async function flush(
  fixture: ComponentFixture<GraphNodeInspectionComponent>,
): Promise<void> {
  for (let tick = 0; tick < 10; tick += 1) {
    await Promise.resolve();
  }
  fixture.detectChanges();
}

/** Looks up an element by attribute. */
function elementOf(host: HTMLElement, attribute: string): HTMLElement | null {
  return host.querySelector(`[${attribute}]`);
}

describe('GraphNodeInspectionComponent — pin/unpin control (P4-12)', () => {
  let originalFetch: typeof globalThis.fetch;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
    graphInspection.reset();
    graphExecutionState.reset();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    graphInspection.reset();
    graphExecutionState.reset();
    TestBed.resetTestingModule();
  });

  it('is hidden when the open node has no run payload', () => {
    const { host } = render();

    expect(elementOf(host, 'data-node-pin-actions')).toBeNull();
    expect(elementOf(host, 'data-node-pin-toggle')).toBeNull();
  });

  it('is hidden for a boundary node with a run payload', () => {
    const { host } = render({
      nodeId: BOUNDARY_ID,
      boundary: true,
      payload: succeededPayload(BOUNDARY_ID),
    });

    expect(elementOf(host, 'data-node-pin-toggle')).toBeNull();
  });

  it('is hidden when the selected engine declares pinning NOT_SUPPORTED', () => {
    const { host } = render({
      payload: succeededPayload(MEMBER_ID),
      pinning: 'NOT_SUPPORTED',
    });

    expect(elementOf(host, 'data-node-pin-toggle')).toBeNull();
  });

  it('is shown for a member node with a run payload and allowed pinning', () => {
    const { host } = render({ payload: succeededPayload(MEMBER_ID) });
    const toggle = elementOf(host, 'data-node-pin-toggle') as HTMLButtonElement | null;

    expect(toggle).not.toBeNull();
    expect(toggle?.getAttribute('aria-pressed')).toBe('false');
    expect(toggle?.textContent).toContain('Pin');
    expect(elementOf(host, 'data-node-pin-state')).toBeNull();
  });

  it('pins on click: POSTs the payload runId + node id and shows the pinned state', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValue(
        httpResponse({ runId: RUN_ID, nodeId: MEMBER_ID, pinned: true }),
      );
    globalThis.fetch = fetchMock as unknown as typeof globalThis.fetch;

    const { fixture, host, pinning } = render({
      payload: succeededPayload(MEMBER_ID),
    });
    const pinSpy = jest.spyOn(pinning, 'pin');
    const toggle = elementOf(host, 'data-node-pin-toggle') as HTMLButtonElement;

    toggle.click();
    await flush(fixture);

    expect(pinSpy).toHaveBeenCalledWith(RUN_ID, MEMBER_ID);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BACKEND_URL}/graph/runs/${RUN_ID}/nodes/${MEMBER_ID}/pin`);
    expect(init.method).toBe('POST');
    expect(init.credentials).toBe('include');

    const pinned = elementOf(host, 'data-node-pin-toggle') as HTMLButtonElement;
    expect(pinned.getAttribute('aria-pressed')).toBe('true');
    expect(pinned.textContent).toContain('Unpin');
    const state = elementOf(host, 'data-node-pin-state');
    expect(state?.getAttribute('data-node-pin-state')).toBe('pinned');
  });

  it('unpins on a second click: DELETEs and hides the pinned state', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(
        httpResponse({ runId: RUN_ID, nodeId: MEMBER_ID, pinned: true }),
      )
      .mockResolvedValueOnce(
        httpResponse({ runId: RUN_ID, nodeId: MEMBER_ID, pinned: false, removed: 1 }),
      );
    globalThis.fetch = fetchMock as unknown as typeof globalThis.fetch;

    const { fixture, host, pinning } = render({
      payload: succeededPayload(MEMBER_ID),
    });
    const unpinSpy = jest.spyOn(pinning, 'unpin');

    (elementOf(host, 'data-node-pin-toggle') as HTMLButtonElement).click();
    await flush(fixture);
    expect(elementOf(host, 'data-node-pin-state')).not.toBeNull();

    (elementOf(host, 'data-node-pin-toggle') as HTMLButtonElement).click();
    await flush(fixture);

    expect(unpinSpy).toHaveBeenCalledWith(RUN_ID, MEMBER_ID);
    const [, init] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(init.method).toBe('DELETE');
    const toggle = elementOf(host, 'data-node-pin-toggle') as HTMLButtonElement;
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(toggle.textContent).toContain('Pin');
    expect(elementOf(host, 'data-node-pin-state')).toBeNull();
  });

  it('reflects a pinned run-state fallback before any user action', () => {
    graphExecutionState.setNodeState(MEMBER_ID, { pinned: true });
    const { host } = render({ payload: succeededPayload(MEMBER_ID) });

    const toggle = elementOf(host, 'data-node-pin-toggle') as HTMLButtonElement;
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(toggle.textContent).toContain('Unpin');
    expect(elementOf(host, 'data-node-pin-state')).not.toBeNull();
  });

  it('disables the toggle while a pin request is in flight', async () => {
    const gate = deferred<Response>();
    globalThis.fetch = jest.fn().mockReturnValue(gate.promise) as unknown as typeof globalThis.fetch;

    const { fixture, host } = render({ payload: succeededPayload(MEMBER_ID) });
    (elementOf(host, 'data-node-pin-toggle') as HTMLButtonElement).click();
    fixture.detectChanges();

    const pending = elementOf(host, 'data-node-pin-toggle') as HTMLButtonElement;
    expect(pending.disabled).toBe(true);

    gate.resolve(
      httpResponse({ runId: RUN_ID, nodeId: MEMBER_ID, pinned: true }),
    );
    await flush(fixture);

    const settled = elementOf(host, 'data-node-pin-toggle') as HTMLButtonElement;
    expect(settled.disabled).toBe(false);
  });

  it('renders a failed pin request in the alert slot', async () => {
    globalThis.fetch = jest
      .fn()
      .mockRejectedValue(new TypeError('Failed to fetch')) as unknown as typeof globalThis.fetch;

    const { fixture, host } = render({ payload: succeededPayload(MEMBER_ID) });
    (elementOf(host, 'data-node-pin-toggle') as HTMLButtonElement).click();
    await flush(fixture);

    const alert = host.querySelector(
      '.graph-node-inspection__pin-error',
    ) as HTMLElement | null;
    expect(alert).not.toBeNull();
    expect(alert?.getAttribute('role')).toBe('alert');
    expect(alert?.textContent).toContain('not running');
    expect(elementOf(host, 'data-node-pin-state')).toBeNull();
  });
});
