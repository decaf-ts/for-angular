/**
 * @module for-angular/graph/components/graph-node-inspection/graph-node-run-from-node.spec
 * @summary SAA-2859 (P4-11) — inspector footer debug actions.
 * @description Proves the node inspector's footer debug controls forward the
 * open node to {@link GraphNodeExecutionService}:
 *
 * - `[data-node-test-step]` calls `testStep`;
 * - `[data-node-run-from]` calls `runFromNode`;
 * - `[data-node-retry-failed]` renders only when the open payload state is
 *   `failed` (not merely when the run state is failed) and calls
 *   `retryFromFailed`;
 * - all inputs forwarded are the document workflow-input defaults;
 * - boundary nodes render no debug actions;
 * - `GraphEngineCapabilityService.canTestStep() === false` hides them.
 */
import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { signal } from '@angular/core';
import { NgDiagramModelService } from 'ng-diagram';
import { GraphVisualState, type GraphNodeInspectionPayload } from '@decaf-ts/as-graph/shared';

import { GraphNodeInspectionComponent } from './graph-node-inspection.component';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { graphInspection } from '../../execution/GraphInspectionStore';
import { GraphNodeExecutionService } from '../../execution/GraphNodeExecutionService';
import { GraphEngineCapabilityStore } from '../../capabilities/GraphEngineCapabilityStore';
import type { GraphEngineCapabilityManifest } from '../../capabilities';

const MEMBER_ID = 'code-1';
const BOUNDARY_ID = 'in-1';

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

/** Canonical document carrying the open node plus a workflow input default. */
function documentOf(nodeId: string) {
  return {
    id: 'wf-run-from-node',
    name: 'Run-from-node workflow',
    inputs: [{ id: 'text', label: 'Text', defaultValue: 'HELLO' }],
    outputs: [],
    nodes: [
      {
        id: nodeId,
        kind: 'core.utility.code',
        label: nodeId,
        parameters: {},
      },
    ],
    edges: [],
  } as never;
}

/** Capability manifest whose selected engine supports Test steps. */
function manifestWith(verdict: 'SUPPORTED' | 'NOT_SUPPORTED'): GraphEngineCapabilityManifest {
  return {
    engines: [
      {
        engineId: 'engine-a',
        displayName: 'Engine A',
        local: true,
        pinnedEngineVersion: '1.0.0',
        capabilities: [{ feature: 'testStep', verdict }],
      },
    ],
    defaultEngineId: 'engine-a',
  };
}

/** Successful node payload. */
function succeededPayload(nodeId: string): GraphNodeInspectionPayload {
  return {
    runId: 'run-1',
    workflowId: 'wf-run-from-node',
    nodeId,
    state: GraphVisualState.SUCCEEDED,
    inputs: {},
    outputs: { ok: true },
  };
}

/** Failed node payload (drives the retry affordance). */
function failedPayload(nodeId: string): GraphNodeInspectionPayload {
  return {
    runId: 'run-1',
    workflowId: 'wf-run-from-node',
    nodeId,
    state: GraphVisualState.FAILED,
    inputs: {},
    error: { name: 'GraphNodeError', message: 'boom' },
  };
}

/** Stub execution service exposing signal-backed state and command spies. */
function executionStub() {
  const isRunning = signal(false);
  const lastError = signal<string | null>(null);
  const result = { runId: 'run-1' } as never;
  const testStep = vi.fn(async () => result);
  const runFromNode = vi.fn(async () => result);
  const retryFromFailed = vi.fn(async () => result);
  return {
    service: { isRunning, lastError, testStep, runFromNode, retryFromFailed },
    testStep,
    runFromNode,
    retryFromFailed,
    isRunning,
    lastError,
  };
}

interface RenderOptions {
  nodeId?: string;
  boundary?: boolean;
  payload?: GraphNodeInspectionPayload | null;
  testStepAllowed?: boolean;
  runState?: 'idle' | 'pending' | 'ready' | 'failed';
}

interface Rendered {
  fixture: ComponentFixture<GraphNodeInspectionComponent>;
  execution: ReturnType<typeof executionStub>;
  store: GraphWorkflowDocumentStore;
}

/** Mounts the inspector against a seeded document, node, payload and capability. */
function render(options: RenderOptions = {}): Rendered {
  const nodeId = options.nodeId ?? MEMBER_ID;
  const execution = executionStub();
  const modelNode = options.boundary ? boundaryNode(nodeId) : memberNode(nodeId);

  TestBed.configureTestingModule({
    imports: [TranslateModule.forRoot()],
    providers: [
      provideRouter([]),
      { provide: NgDiagramModelService, useValue: { nodes: () => [modelNode] } },
      { provide: GraphNodeExecutionService, useValue: execution.service },
    ],
  });

  const store = TestBed.inject(GraphWorkflowDocumentStore);
  store.initialize(documentOf(nodeId));

  const capabilities = TestBed.inject(GraphEngineCapabilityStore);
  capabilities.setManifest(manifestWith(options.testStepAllowed === false ? 'NOT_SUPPORTED' : 'SUPPORTED'));
  capabilities.setStatus('ready');

  graphInspection.reset();
  if (options.payload) graphInspection.set(options.payload);
  graphInspection.open(nodeId);

  const fixture = TestBed.createComponent(GraphNodeInspectionComponent);
  fixture.componentRef.setInput('runState', options.runState ?? (options.payload ? 'ready' : 'idle'));
  fixture.detectChanges();
  return { fixture, execution, store };
}

/** Looks up an element by data attribute. */
function elementOf(fixture: ComponentFixture<GraphNodeInspectionComponent>, attribute: string): HTMLElement | null {
  return (fixture.nativeElement as HTMLElement).querySelector(`[${attribute}]`);
}

describe('GraphNodeInspectionComponent — footer debug actions (SAA-2859 P4-11)', () => {
  afterEach(() => {
    graphInspection.reset();
    TestBed.resetTestingModule();
  });

  it('calls testStep with the document, open node and workflow-input defaults', async () => {
    const { fixture, execution, store } = render();
    const button = elementOf(fixture, 'data-node-test-step') as HTMLButtonElement | null;

    expect(button).not.toBeNull();
    button?.click();
    await fixture.whenStable();

    expect(execution.testStep).toHaveBeenCalledTimes(1);
    expect(execution.testStep).toHaveBeenCalledWith(store.document(), MEMBER_ID, {
      inputs: { text: 'HELLO' },
    });
  });

  it('calls runFromNode with the document, open node and workflow-input defaults', async () => {
    const { fixture, execution, store } = render();
    const button = elementOf(fixture, 'data-node-run-from') as HTMLButtonElement | null;

    expect(button).not.toBeNull();
    button?.click();
    await fixture.whenStable();

    expect(execution.runFromNode).toHaveBeenCalledTimes(1);
    expect(execution.runFromNode).toHaveBeenCalledWith(store.document(), MEMBER_ID, {
      inputs: { text: 'HELLO' },
    });
  });

  it('renders Retry from failed for a failed payload and calls retryFromFailed', async () => {
    const { fixture, execution, store } = render({
      payload: failedPayload(MEMBER_ID),
    });
    const button = elementOf(fixture, 'data-node-retry-failed') as HTMLButtonElement | null;

    expect(button).not.toBeNull();
    button?.click();
    await fixture.whenStable();

    expect(execution.retryFromFailed).toHaveBeenCalledTimes(1);
    expect(execution.retryFromFailed).toHaveBeenCalledWith(store.document(), MEMBER_ID, { inputs: { text: 'HELLO' } });
  });

  it('hides Retry from failed for a succeeded payload while keeping Test/Run from', () => {
    const { fixture } = render({ payload: succeededPayload(MEMBER_ID) });

    expect(elementOf(fixture, 'data-node-retry-failed')).toBeNull();
    expect(elementOf(fixture, 'data-node-test-step')).not.toBeNull();
    expect(elementOf(fixture, 'data-node-run-from')).not.toBeNull();
  });

  it('keys Retry from failed off the payload state, not the run state', () => {
    const { fixture } = render({
      payload: succeededPayload(MEMBER_ID),
      // runState=ready from a payload; make the page-level state failed too.
      runState: 'failed',
    });

    expect(elementOf(fixture, 'data-node-retry-failed')).toBeNull();
  });

  it('renders no debug actions for a boundary node', () => {
    const { fixture } = render({ nodeId: BOUNDARY_ID, boundary: true });

    expect(elementOf(fixture, 'data-node-debug-actions')).toBeNull();
    expect(elementOf(fixture, 'data-node-test-step')).toBeNull();
    expect(elementOf(fixture, 'data-node-run-from')).toBeNull();
    expect(elementOf(fixture, 'data-node-retry-failed')).toBeNull();
  });

  it('hides debug actions when the engine cannot test steps', () => {
    const { fixture } = render({
      payload: failedPayload(MEMBER_ID),
      testStepAllowed: false,
    });

    expect(elementOf(fixture, 'data-node-debug-actions')).toBeNull();
    expect(elementOf(fixture, 'data-node-test-step')).toBeNull();
    expect(elementOf(fixture, 'data-node-run-from')).toBeNull();
    expect(elementOf(fixture, 'data-node-retry-failed')).toBeNull();
  });

  it('shows all three debug actions for a failed payload when the engine allows test steps', () => {
    const { fixture } = render({ payload: failedPayload(MEMBER_ID) });

    expect(elementOf(fixture, 'data-node-debug-actions')).not.toBeNull();
    expect(elementOf(fixture, 'data-node-test-step')).not.toBeNull();
    expect(elementOf(fixture, 'data-node-run-from')).not.toBeNull();
    expect(elementOf(fixture, 'data-node-retry-failed')).not.toBeNull();
  });
});
