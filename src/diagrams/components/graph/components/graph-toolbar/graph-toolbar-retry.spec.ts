/**
 * @module for-angular/graph/components/graph-toolbar/graph-toolbar-retry.spec
 * @summary SAA-2859 (P4-11) — toolbar "Retry failed node" affordance.
 * @description Proves the toolbar surfaces a retry control only when the shared
 * inspection store holds a failed node and the selected engine allows Test
 * steps, and that activating it calls
 * {@link GraphNodeExecutionService.retryFromFailed} with the current document,
 * the failed node id and the document workflow-input defaults, then opens the
 * failed node in the inspector.
 */
import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { signal } from '@angular/core';
import { GraphVisualState, type GraphNodeInspectionPayload } from '@decaf-ts/as-graph/shared';

import { GraphToolbarComponent } from './graph-toolbar.component';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { graphInspection } from '../../execution/GraphInspectionStore';
import { GraphNodeExecutionService } from '../../execution/GraphNodeExecutionService';
import { GraphEngineCapabilityStore } from '../../capabilities/GraphEngineCapabilityStore';
import type { GraphEngineCapabilityManifest } from '../../capabilities';

const FAILED_NODE_ID = 'failed-node';
const OK_NODE_ID = 'ok-node';

/** Canonical document the toolbar reads when retrying. */
const DOCUMENT = {
  id: 'wf-toolbar-retry',
  name: 'Toolbar retry workflow',
  inputs: [{ id: 'text', label: 'Text', defaultValue: 'HELLO' }],
  outputs: [],
  nodes: [
    { id: FAILED_NODE_ID, kind: 'core.utility.code', label: FAILED_NODE_ID, parameters: {} },
    { id: OK_NODE_ID, kind: 'core.utility.code', label: OK_NODE_ID, parameters: {} },
  ],
  edges: [],
} as never;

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

/** A failed node inspection payload. */
function failedPayload(nodeId = FAILED_NODE_ID): GraphNodeInspectionPayload {
  return {
    runId: 'run-1',
    workflowId: 'wf-toolbar-retry',
    nodeId,
    state: GraphVisualState.FAILED,
    inputs: {},
    error: { name: 'GraphNodeError', message: 'boom' },
  };
}

/** A succeeded node inspection payload. */
function succeededPayload(nodeId = OK_NODE_ID): GraphNodeInspectionPayload {
  return {
    runId: 'run-1',
    workflowId: 'wf-toolbar-retry',
    nodeId,
    state: GraphVisualState.SUCCEEDED,
    inputs: {},
    outputs: { ok: true },
  };
}

/** Stub execution service exposing signals and the retry command spy. */
function executionStub(debugRunning = false) {
  const isRunning = signal(debugRunning);
  const lastError = signal<string | null>(null);
  const result = { runId: 'run-retry' } as never;
  const retryFromFailed = vi.fn(async () => result);
  return {
    service: { isRunning, lastError, retryFromFailed },
    retryFromFailed,
    isRunning,
    lastError,
  };
}

interface RenderOptions {
  payload?: GraphNodeInspectionPayload | null;
  payloads?: GraphNodeInspectionPayload[];
  testStepAllowed?: boolean;
  debugRunning?: boolean;
  isRunning?: boolean;
}

interface Rendered {
  fixture: ComponentFixture<GraphToolbarComponent>;
  execution: ReturnType<typeof executionStub>;
  store: GraphWorkflowDocumentStore;
}

/** Mounts the toolbar against a seeded inspection store and capability. */
function render(options: RenderOptions = {}): Rendered {
  const execution = executionStub(options.debugRunning ?? false);

  TestBed.configureTestingModule({
    imports: [TranslateModule.forRoot()],
    providers: [provideRouter([]), { provide: GraphNodeExecutionService, useValue: execution.service }],
  });

  const store = TestBed.inject(GraphWorkflowDocumentStore);
  store.initialize(DOCUMENT);

  const capabilities = TestBed.inject(GraphEngineCapabilityStore);
  capabilities.setManifest(manifestWith(options.testStepAllowed === false ? 'NOT_SUPPORTED' : 'SUPPORTED'));
  capabilities.setStatus('ready');

  graphInspection.reset();
  if (options.payload) graphInspection.set(options.payload);
  for (const payload of options.payloads ?? []) graphInspection.set(payload);

  const fixture = TestBed.createComponent(GraphToolbarComponent);
  fixture.componentRef.setInput('workflowId', 'wf-toolbar-retry');
  fixture.componentRef.setInput('isRunning', options.isRunning ?? false);
  fixture.detectChanges();
  return { fixture, execution, store };
}

/** Looks up the retry control. */
function retryButton(fixture: ComponentFixture<GraphToolbarComponent>): HTMLButtonElement | null {
  return (fixture.nativeElement as HTMLElement).querySelector(
    '[data-toolbar-retry-failed] button'
  ) as HTMLButtonElement | null;
}

describe('GraphToolbarComponent — Retry failed node (SAA-2859 P4-11)', () => {
  afterEach(() => {
    graphInspection.reset();
    TestBed.resetTestingModule();
  });

  it('renders the retry control for a failed payload', () => {
    const { fixture } = render({ payload: failedPayload() });
    const button = retryButton(fixture);

    expect(button).not.toBeNull();
    expect(button?.textContent?.trim()).toBe('Retry failed node');
    expect(button?.getAttribute('aria-label')).toBe('Retry failed node');
  });

  it('calls retryFromFailed with the document, failed node and input defaults, then opens the node', async () => {
    const { fixture, execution, store } = render({ payload: failedPayload() });
    const button = retryButton(fixture);

    expect(button).not.toBeNull();
    await fixture.componentInstance.onRetryFromFailed();

    expect(execution.retryFromFailed).toHaveBeenCalledTimes(1);
    expect(execution.retryFromFailed).toHaveBeenCalledWith(store.document(), FAILED_NODE_ID, {
      inputs: { text: 'HELLO' },
    });
    expect(graphInspection.openNodeId()).toBe(FAILED_NODE_ID);
  });

  it('renders no retry control when no failed payload exists', () => {
    const { fixture } = render({ payload: succeededPayload() });

    expect(retryButton(fixture)).toBeNull();
  });

  it('renders no retry control on an empty inspection store', () => {
    const { fixture } = render();

    expect(retryButton(fixture)).toBeNull();
  });

  it('hides the retry control when the engine cannot test steps', () => {
    const { fixture } = render({
      payload: failedPayload(),
      testStepAllowed: false,
    });

    expect(retryButton(fixture)).toBeNull();
  });

  it('hides the retry control while a debug step is already running', () => {
    const { fixture } = render({
      payload: failedPayload(),
      debugRunning: true,
    });

    expect(retryButton(fixture)).toBeNull();
  });

  it('hides the retry control while a workflow run is in flight', () => {
    const { fixture } = render({ payload: failedPayload(), isRunning: true });

    expect(retryButton(fixture)).toBeNull();
  });

  it('picks the first failed payload when several nodes are inspected', () => {
    const { fixture } = render({
      payloads: [succeededPayload(), failedPayload()],
    });

    expect(retryButton(fixture)).not.toBeNull();
  });
});
