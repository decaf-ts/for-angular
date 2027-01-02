/**
 * @module for-angular/graph/components/graph-node-view/graph-node-view.component.spec
 * @summary Contract coverage for {@link GraphNodeViewComponent}.
 * @description Proves the three-column node view: the input | settings | output columns and
 * their widths, the trigger node without an input column, the empty/failed/payload run states,
 * the Parameters/Settings tabs and header Docs link, keyboard resize and move, double-click reset,
 * width persistence per pane type, the stacked layout below the breakpoint, loop body nodes, the
 * header actions, the read-only notice and the `theme.ts` contract.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { NgDiagramModelService, type Node } from 'ng-diagram';
import {
  GraphVisualState,
  type GraphNodeInspectionPayload,
  type GraphNodeInstance,
  type GraphWorkflowDocument,
} from '@decaf-ts/as-graph/shared';

import { GraphNodeViewComponent } from './graph-node-view.component';
import { graphNodeViewTheme as theme, GRAPH_NODE_VIEW_STORAGE_PREFIX } from './theme';
import type { GraphInspectionRunState, GraphRunValidationIssue } from '../graph-node-shared/graph-node-inspection-state';
import { graphInspection } from '../../execution/GraphInspectionStore';
import { graphExecutionState } from '../../execution/GraphExecutionStateService';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { GraphEngineCapabilityStore } from '../../capabilities/GraphEngineCapabilityStore';
import type { GraphEngineCapabilityManifest, GraphEngineFeatureVerdict } from '../../capabilities';
import { GraphNodeCatalogService } from '../../catalog/GraphNodeCatalogService';
import { GraphNodePinningService } from '../graph-node-inspection/graph-node-pinning.service';
import { GraphNodeExecutionService } from '../../execution/GraphNodeExecutionService';
import { GRAPH_BACKEND_URL } from '../../execution/GraphExecutionService';
import { GraphIoViewerComponent } from '../graph-io-viewer/graph-io-viewer.component';
import { graphIoErrorAlertTheme } from '../graph-io-viewer/theme';
import { DcfIconComponent } from '@decaf-ts/for-angular';

const BACKEND_URL = 'http://backend.test';
const HOST_WIDTH = 1200;

const regularNode = (id = 'code-1', kind = 'core.flow.log', extra: Record<string, unknown> = {}) =>
  ({
    id,
    position: { x: 0, y: 0 },
    type: kind,
    data: { title: 'Log', kind, sourceClass: 'LogNode', ports: [], ...extra },
  }) as unknown as Node;

const triggerNode = (id = 'trig-1') =>
  ({
    id,
    position: { x: 0, y: 0 },
    type: 'core.trigger.chat',
    data: { title: 'Chat trigger', kind: 'core.trigger.chat', sourceClass: 'ChatTrigger', ports: [] },
  }) as unknown as Node;

const boundaryNode = (id = 'bound-1', role = 'input') =>
  ({
    id,
    position: { x: 0, y: 0 },
    type: `core.boundary.${role}`,
    data: { title: 'Text', kind: `core.boundary.${role}`, sourceClass: 'Boundary', role, property: 'text', ports: [] },
  }) as unknown as Node;

const loopNode = (id = 'loop-1') =>
  ({
    id,
    position: { x: 0, y: 0 },
    type: 'core.loop.for-each',
    data: { title: 'For each', kind: 'core.loop.for-each', sourceClass: 'LoopNode', ports: [] },
  }) as unknown as Node;

function payload(nodeId: string, extra: Partial<GraphNodeInspectionPayload> = {}): GraphNodeInspectionPayload {
  return {
    runId: 'run-1',
    workflowId: 'wf-1',
    nodeId,
    state: GraphVisualState.SUCCEEDED,
    inputs: { value: 21 },
    outputs: { result: 42 },
    ...extra,
  } as GraphNodeInspectionPayload;
}

function documentOf(nodes: GraphNodeInstance[] = [{ id: 'code-1', kind: 'core.flow.log', parameters: {} } as never]) {
  return { id: 'wf-1', name: 'Workflow', inputs: [], outputs: [], nodes, edges: [] } as unknown as GraphWorkflowDocument;
}

function manifestOf(features: { update?: GraphEngineFeatureVerdict; test?: GraphEngineFeatureVerdict; pinning?: GraphEngineFeatureVerdict } = {}): GraphEngineCapabilityManifest {
  return {
    engines: [
      {
        engineId: 'engine-a',
        displayName: 'Engine A',
        local: true,
        pinnedEngineVersion: '1.0.0',
        capabilities: [
          { feature: 'workflowUpdate', verdict: features.update ?? 'SUPPORTED' },
          { feature: 'testStep', verdict: features.test ?? 'SUPPORTED' },
          { feature: 'pinning', verdict: features.pinning ?? 'SUPPORTED' },
        ],
      },
    ],
    defaultEngineId: 'engine-a',
  };
}

const CATALOG = {
  get: (kind: string) =>
    kind === 'core.flow.log'
      ? { description: 'Writes a log message', parameters: [] }
      : kind === 'core.utility.code'
        ? {
            description: 'Runs a snippet of code',
            parameters: [{ id: 'code', label: 'Code', parameterType: 'textbox', value: 'x' }],
          }
        : kind === 'core.loop.for-each'
          ? { description: 'Loops over items', parameters: [] }
          : { parameters: [] },
  status: () => 'ready',
  failure: () => null,
};

interface MountOptions {
  nodes?: Node[];
  document?: GraphWorkflowDocument;
  nodeId?: string;
  payload?: GraphNodeInspectionPayload | null;
  runState?: GraphInspectionRunState;
  validationIssues?: GraphRunValidationIssue[];
  width?: number;
  features?: { update?: GraphEngineFeatureVerdict; test?: GraphEngineFeatureVerdict; pinning?: GraphEngineFeatureVerdict };
  stored?: Record<string, string>;
}

interface Mounted {
  fixture: ComponentFixture<GraphNodeViewComponent>;
  host: HTMLElement;
  store: GraphWorkflowDocumentStore;
  retries: () => number;
}

let rect: DOMRect;

function mount(options: MountOptions = {}): Mounted {
  const nodes = options.nodes ?? [regularNode()];
  const nodeId = options.nodeId ?? 'code-1';
  TestBed.configureTestingModule({
    imports: [TranslateModule.forRoot()],
    providers: [
      provideRouter([]),
      { provide: NgDiagramModelService, useValue: { nodes: () => nodes } },
      { provide: GRAPH_BACKEND_URL, useValue: BACKEND_URL },
      { provide: GraphNodeCatalogService, useValue: CATALOG },
    ],
  });
  const store = TestBed.inject(GraphWorkflowDocumentStore);
  store.initialize(options.document ?? documentOf());
  const capabilities = TestBed.inject(GraphEngineCapabilityStore);
  capabilities.setManifest(manifestOf(options.features));
  capabilities.setStatus('ready');
  graphInspection.reset();
  graphExecutionState.reset();
  if (options.payload) graphInspection.set(options.payload);
  graphInspection.openDialog(nodeId);
  if (options.stored) {
    for (const [key, value] of Object.entries(options.stored)) window.localStorage.setItem(key, value);
  }
  const width = options.width ?? HOST_WIDTH;
  rect = { width, height: 800, top: 0, left: 0, right: width, bottom: 800, x: 0, y: 0, toJSON: () => ({}) } as DOMRect;
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => rect);
  const fixture = TestBed.createComponent(GraphNodeViewComponent);
  fixture.componentRef.setInput('runState', options.runState ?? (options.payload ? 'ready' : 'idle'));
  if (options.validationIssues) fixture.componentRef.setInput('validationIssues', options.validationIssues);
  let retries = 0;
  fixture.componentInstance.retryEvent.subscribe(() => retries++);
  fixture.detectChanges();
  fixture.detectChanges();
  return {
    fixture,
    host: fixture.nativeElement as HTMLElement,
    store,
    retries: () => retries,
  };
}

function columnOf(host: HTMLElement, column: 'input' | 'settings' | 'output'): HTMLElement | null {
  return host.querySelector<HTMLElement>(`[data-column="${column}"]`);
}

function byTestId<T extends HTMLElement = HTMLElement>(host: HTMLElement, testId: string): T | null {
  return host.querySelector<T>(`[data-testid="${testId}"]`);
}

function tabNamed(host: HTMLElement, title: string): HTMLButtonElement {
  const tab = Array.from(host.querySelectorAll<HTMLButtonElement>('[role="tab"]')).find(
    (candidate) => candidate.textContent?.trim() === title
  );
  if (!tab) throw new Error(`tab '${title}' was not rendered`);
  return tab;
}

function key(target: EventTarget, name: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(event);
  return event;
}

function keyOn(
  fixture: ComponentFixture<unknown>,
  target: EventTarget,
  name: string,
  init: KeyboardEventInit = {}
): KeyboardEvent {
  const event = key(target, name, init);
  fixture.detectChanges();
  return event;
}

function expectClasses(element: Element | null, classes: string, present = true): void {
  for (const token of classes.split(/\s+/).filter(Boolean)) {
    expect(element?.classList.contains(token), `class ${token}`).toBe(present);
  }
}

function expectSlotRendered(root: HTMLElement, slot: string): void {
  const tokens = slot.split(/\s+/).filter(Boolean);
  const found = Array.from(root.querySelectorAll('*')).some((element) =>
    tokens.every((token) => element.classList.contains(token))
  );
  expect(found, `theme slot not rendered: ${slot}`).toBe(true);
}

describe('GraphNodeViewComponent', () => {
  beforeEach(() => {
    window.localStorage.clear();
    graphInspection.reset();
    graphExecutionState.reset();
  });

  afterEach(() => {
    graphInspection.reset();
    graphExecutionState.reset();
    window.localStorage.clear();
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });

  describe('columns', () => {
    it('renders the three columns with the regular default widths and the payload viewers', () => {
      const { host } = mount({ payload: payload('code-1') });
      const view = byTestId(host, 'graph-node-view')!;
      expect(view.getAttribute('data-open-node-id')).toBe('code-1');
      expect(host.querySelector('[data-column="input"]')).not.toBeNull();
      expect(host.querySelector('[data-column="settings"]')).not.toBeNull();
      expect(host.querySelector('[data-column="output"]')).not.toBeNull();
      // 420px center on a 1200px container; the sides share the rest.
      expect(columnOf(host, 'settings')!.style.width).toBe(`${(420 / HOST_WIDTH) * 100}%`);
      expect(columnOf(host, 'input')!.style.width).toBe(`${((100 - (420 / HOST_WIDTH) * 100) / 2)}%`);

      const viewers = host.querySelectorAll('ngx-decaf-graph-io-viewer');
      expect(viewers.length).toBe(2);
      expect(columnOf(host, 'input')!.contains(viewers[0])).toBe(true);
      expect(columnOf(host, 'output')!.contains(viewers[1])).toBe(true);
    });

    it('renders the header identity and the status badge', () => {
      const { host, fixture } = mount({ payload: payload('code-1') });
      const header = byTestId(host, 'graph-node-view-header')!;
      expect(header.textContent).toContain('Log');
      expect(header.textContent).not.toContain('Node details');
      const badge = header.querySelector('[role="status"]')!;
      expect(badge.getAttribute('data-status')).toBe('success');
      expect(badge.textContent?.trim()).toBe('Success');
      fixture.componentRef.setInput('runState', 'idle');
      fixture.detectChanges();
      expect(header.querySelector('[role="status"]')!.getAttribute('data-status')).toBe('success');
    });

    it('gives a trigger node no input column and the inputless center width', () => {
      const { host } = mount({
        nodes: [triggerNode()],
        nodeId: 'trig-1',
        document: documentOf([{ id: 'trig-1', kind: 'core.trigger.chat', parameters: {} } as never]),
      });
      expect(columnOf(host, 'input')).toBeNull();
      expect(byTestId(host, 'graph-node-view-resize-left')).toBeNull();
      expect(byTestId(host, 'graph-node-view-move-handle')).toBeNull();
      expect(byTestId(host, 'graph-node-view-resize-right')).not.toBeNull();
      const settings = columnOf(host, 'settings')!;
      expect(settings.style.width).toBe(`${(480 / HOST_WIDTH) * 100}%`);
    });

    it('uses the wide center width for the code node', () => {
      const { host } = mount({
        nodes: [regularNode('code-1', 'core.utility.code')],
        document: documentOf([{ id: 'code-1', kind: 'core.utility.code', parameters: {} } as never]),
      });
      expect(columnOf(host, 'settings')!.style.width).toBe(`${(640 / HOST_WIDTH) * 100}%`);
    });

    it('stacks the columns below the breakpoint and hides the handles', () => {
      const { host } = mount({ width: 800, payload: payload('code-1') });
      const columns = byTestId(host, 'graph-node-view-columns')!;
      expectClasses(columns, theme.columnsStacked);
      expect(columnOf(host, 'settings')!.style.width).toBe('');
      expectClasses(columnOf(host, 'settings'), `${theme.columnStacked} ${theme.columnBorderBottom}`);
      expect(columnOf(host, 'settings')!.classList.contains('border-r')).toBe(false);
      expect(byTestId(host, 'graph-node-view-resize-left')).toBeNull();
      expect(byTestId(host, 'graph-node-view-resize-right')).toBeNull();
      expect(byTestId(host, 'graph-node-view-move-handle')).toBeNull();
    });

    it('drops the top gap so the center borders reach the header bottom border', () => {
      const { host } = mount();
      const settings = columnOf(host, 'settings')!;
      expect(settings.classList.contains('mt-[calc(var(--dcf-control-height)*1/2)]')).toBe(false);
      expect('centerOffset' in theme).toBe(false);
    });
  });

  describe('run states', () => {
    it('renders small centered empty states with an action in both side columns while the node has not run', () => {
      const { host } = mount();
      expect(host.querySelectorAll('ngx-decaf-graph-io-viewer').length).toBe(0);
      expect(host.querySelector('ngx-decaf-empty-state')).toBeNull();
      for (const column of ['input', 'output'] as const) {
        const section = columnOf(host, column)!;
        expectSlotRendered(section, theme.stateWrap);
        expectSlotRendered(section, theme.stateIcon);
        expectSlotRendered(section, theme.stateTitle);
        expectSlotRendered(section, theme.stateHint);
        expect(section.querySelector('ngx-decaf-icon'), column).not.toBeNull();
        expect(section.querySelector('button'), column).not.toBeNull();
      }
      expect(columnOf(host, 'input')!.textContent).toContain('No input data');
      expect(columnOf(host, 'output')!.textContent).toContain('No output data');
      expect(columnOf(host, 'input')!.textContent).toContain('Run from node');
      expect(columnOf(host, 'output')!.textContent).toContain('Execute step');
    });

    it('renders the failed alert and emits retryEvent from both columns', () => {
      const { host, retries } = mount({ runState: 'failed' });
      expect(host.querySelectorAll('ngx-decaf-graph-io-viewer').length).toBe(0);
      for (const column of ['input', 'output'] as const) {
        const section = columnOf(host, column)!;
        expect(section.querySelector('ngx-decaf-alert')).not.toBeNull();
        expect(section.textContent).toContain('Could not fetch the run result');
        expect(section.textContent).toContain('The run result could not be fetched.');
        const retry = Array.from(section.querySelectorAll('button')).find((button) =>
          button.textContent?.includes('Retry result fetch')
        );
        expect(retry, column).toBeTruthy();
      }
      const retryButtons = Array.from(host.querySelectorAll('button')).filter((button) =>
        button.textContent?.includes('Retry result fetch')
      );
      retryButtons[0].click();
      retryButtons[1].click();
      expect(retries()).toBe(2);
    });

    it('renders pending and ready empty reasons without a payload', () => {
      const { fixture, host } = mount({ runState: 'pending' });
      expect(host.textContent).toContain('Fetching the run result…');
      fixture.componentRef.setInput('runState', 'ready');
      fixture.detectChanges();
      expect(host.textContent).toContain('No run data recorded for this node.');
    });

    it('keeps the error path on the output viewer and forwards the payload identity', () => {
      const failed = payload('code-1', {
        state: GraphVisualState.FAILED,
        inputs: { value: null },
        outputs: undefined,
        error: { name: 'GraphNodeError', message: 'boom' },
      });
      const { fixture } = mount({ payload: failed });
      const viewers = fixture.debugElement.queryAll(By.directive(GraphIoViewerComponent));
      expect(viewers.length).toBe(2);
      const outputs = viewers[1].componentInstance as GraphIoViewerComponent;
      expect(outputs.error()).toEqual({ name: 'GraphNodeError', message: 'boom' });
      expect(outputs.runId()).toBe('');
      expect(outputs.nodeId()).toBe('');
      const inputs = viewers[0].componentInstance as GraphIoViewerComponent;
      expect([inputs.field(), inputs.runId(), inputs.nodeId()]).toEqual(['inputs', 'run-1', 'code-1']);
    });
  });

  describe('center tabs', () => {
    it('shows Parameters by default and switches between Parameters, Settings and the header Docs link', () => {
      const { host, fixture } = mount();
      expect(Array.from(host.querySelectorAll('[role="tab"]')).map((tab) => tab.textContent?.trim())).toEqual([
        'Parameters',
        'Settings',
      ]);
      expect(tabNamed(host, 'Parameters').getAttribute('aria-selected')).toBe('true');
      expect(host.querySelector('[data-pane="parameters"]')).not.toBeNull();
      expect(host.querySelector('ngx-decaf-graph-node-inline-editor')).not.toBeNull();

      tabNamed(host, 'Settings').click();
      fixture.detectChanges();
      expect(host.querySelector('[data-pane="settings"]')).not.toBeNull();
      expect(host.querySelector('[data-pane="parameters"]')).toBeNull();
      const settings = host.querySelector('[data-pane="settings"]')!;
      expect(settings.textContent).toContain('Node id');
      expect(settings.textContent).toContain('code-1');
      expect(settings.textContent).toContain('LogNode');
      expect(settings.textContent).toContain('No validation issues are recorded for this node.');

      const docsLink = host.querySelector('[data-node-view-docs]') as HTMLButtonElement;
      expect(docsLink).not.toBeNull();
      docsLink.click();
      fixture.detectChanges();
      const docs = host.querySelector('[data-pane="docs"]')!;
      expect(docs.textContent).toContain('Writes a log message');
      expect(docs.textContent).toContain('core.flow.log');

      tabNamed(host, 'Parameters').click();
      fixture.detectChanges();
      expect(host.querySelector('[data-pane="parameters"]')).not.toBeNull();
    });

    it('lists the validation issues in the Settings pane', () => {
      const { host, fixture } = mount({
        validationIssues: [
          { path: 'parameters.code', message: 'Code is required' },
          { message: 'A nameless issue' },
        ],
      });
      tabNamed(host, 'Settings').click();
      fixture.detectChanges();
      const settings = host.querySelector('[data-pane="settings"]')!;
      const alerts = settings.querySelectorAll('ngx-decaf-alert');
      expect(alerts.length).toBe(2);
      expect(settings.textContent).toContain('parameters.code');
      expect(settings.textContent).toContain('Code is required');
      expect(settings.textContent).toContain('Validation issue');
      expect(settings.textContent).not.toContain('No validation issues are recorded for this node.');
    });

    it('gives the center tabs the kit ARIA and keyboard contract', () => {
      const { host, fixture } = mount({ payload: payload('code-1') });
      const parameters = tabNamed(host, 'Parameters');
      const settings = tabNamed(host, 'Settings');
      expect(parameters.id).not.toBe('');
      expect(settings.id).not.toBe(parameters.id);
      const parametersPanel = host.querySelector('[data-pane="parameters"]')!;
      expect(parametersPanel.getAttribute('role')).toBe('tabpanel');
      expect(parametersPanel.getAttribute('aria-labelledby')).toBe(parameters.id);
      expect(parameters.getAttribute('aria-controls')).toBe(parametersPanel.id);
      const settingsPanelId = settings.getAttribute('aria-controls')!;
      const settingsPlaceholder = host.querySelector(`[id="${settingsPanelId}"]`);
      expect(settingsPlaceholder).not.toBeNull();
      expect(settingsPlaceholder!.getAttribute('role')).toBe('tabpanel');
      expect(settingsPlaceholder!.getAttribute('hidden')).not.toBeNull();

      parameters.focus();
      expect(keyOn(fixture, parameters, 'ArrowRight').defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(settings);
      expect(parameters.getAttribute('tabindex')).toBe('-1');
      expect(settings.getAttribute('tabindex')).toBe('0');
      expect(host.querySelector('[data-pane="settings"]')).toBeNull();

      keyOn(fixture, settings, 'Enter');
      expect(host.querySelector('[data-pane="parameters"]')).toBeNull();
      const settingsPanel = host.querySelector('[data-pane="settings"]')!;
      expect(settingsPanel.id).toBe(settingsPanelId);
      expect(settingsPanel.getAttribute('role')).toBe('tabpanel');
      expect(settingsPanel.getAttribute('aria-labelledby')).toBe(settings.id);
      expect(settings.getAttribute('aria-selected')).toBe('true');
      expect(parameters.getAttribute('aria-selected')).toBe('false');
      expect(host.querySelector(`[id="${parameters.getAttribute('aria-controls')}"]`)).not.toBeNull();

      keyOn(fixture, settings, 'ArrowLeft');
      expect(document.activeElement).toBe(parameters);
      keyOn(fixture, parameters, 'End');
      expect(document.activeElement).toBe(settings);
      keyOn(fixture, settings, 'Home');
      expect(document.activeElement).toBe(parameters);
      expect(keyOn(fixture, parameters, 'ArrowRight').defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(settings);
    });

    it('shows the docs link only when the node has a description', () => {
      const { host } = mount({
        nodes: [regularNode('plain', 'unknown.kind')],
        nodeId: 'plain',
        document: documentOf([{ id: 'plain', kind: 'unknown.kind', parameters: {} } as never]),
      });
      expect(host.querySelector('[data-node-view-docs]')).toBeNull();
      expect(host.querySelector('[data-pane="docs"]')).toBeNull();
    });

    it('shows the read-only notice instead of the editor when the engine blocks editing', () => {
      const { host } = mount({ features: { update: 'NOT_SUPPORTED' } });
      expect(host.querySelector('[data-node-readonly="true"]')).not.toBeNull();
      expect(host.querySelector('ngx-decaf-graph-node-inline-editor')).toBeNull();
      expect(host.querySelector('[data-node-disable-toggle]')).toBeNull();
      expect(host.querySelector('[data-node-view-actions]')).toBeNull();
    });

    it('shows the workflow input editor for a boundary node', () => {
      const { host } = mount({
        nodes: [boundaryNode('bound-1', 'input')],
        nodeId: 'bound-1',
        document: documentOf([{ id: 'bound-1', kind: 'core.boundary.input', parameters: {} } as never]),
      });
      expect(host.querySelector('ngx-decaf-graph-workflow-input-editor')).not.toBeNull();
      expect(host.querySelector('ngx-decaf-graph-node-inline-editor')).toBeNull();
      expect(host.querySelector('[data-node-view-actions]')).toBeNull();
    });
  });

  describe('error presentation', () => {
    it('renders the pin failure bar in the header and a debug failure only in the output column', () => {
      const { host, fixture } = mount({ payload: payload('code-1') });
      const pinning = TestBed.inject(GraphNodePinningService);
      pinning.lastError.set('Pin request failed');
      fixture.detectChanges();
      expectSlotRendered(host, theme.errorBar);
      expect(host.textContent).toContain('Pin request failed');
      pinning.lastError.set(null);
      fixture.detectChanges();
      expect(host.querySelectorAll('ngx-decaf-alert').length).toBe(0);

      const execution = TestBed.inject(GraphNodeExecutionService);
      execution.lastError.set('Step execution failed');
      execution.lastErrorNodeId.set('code-1');
      fixture.detectChanges();
      expect(host.querySelector('[data-testid="graph-node-view-header"] ngx-decaf-alert')).toBeNull();
      const output = columnOf(host, 'output')!;
      const debugError = output.querySelector('[data-testid="graph-node-view-debug-error"]') as HTMLElement;
      expect(debugError).not.toBeNull();
      expect(output.textContent).toContain('Step execution failed');
      expect(columnOf(host, 'input')!.textContent).not.toContain('Step execution failed');

      const surface = debugError.querySelector('[role="alert"]') as HTMLElement;
      expect(surface).not.toBeNull();
      expectClasses(
        surface,
        `${graphIoErrorAlertTheme.base} ${graphIoErrorAlertTheme.layout.baseline} ${graphIoErrorAlertTheme.border.neutral}`
      );
      expectClasses(surface, 'border shadow-sm items-center', false);
      const content = debugError.querySelector('.alert-content') as HTMLElement;
      expect(content).not.toBeNull();
      expectClasses(content, graphIoErrorAlertTheme.content.divider);
      expectClasses(content, 'border-s border-gray-200 dark:border-gray-700', false);
      expect(debugError.querySelector('.alert-icon')?.classList.contains('bg-danger-tint')).toBe(true);
    });

    it('shows the debug failure only for the open node and clears it after a later successful run', () => {
      const { host, fixture } = mount({ payload: payload('code-1') });
      const execution = TestBed.inject(GraphNodeExecutionService);
      execution.lastError.set('Step execution failed');
      execution.lastErrorNodeId.set('other-node');
      fixture.detectChanges();
      expect(host.querySelector('[data-testid="graph-node-view-debug-error"]')).toBeNull();
      expect(host.textContent).not.toContain('Step execution failed');

      execution.lastErrorNodeId.set('code-1');
      fixture.detectChanges();
      expect(host.querySelector('[data-testid="graph-node-view-debug-error"]')).not.toBeNull();

      execution.lastError.set(null);
      execution.lastErrorNodeId.set(null);
      fixture.detectChanges();
      expect(host.querySelector('[data-testid="graph-node-view-debug-error"]')).toBeNull();
      expect(columnOf(host, 'output')!.querySelector('ngx-decaf-graph-io-viewer')).not.toBeNull();
    });

    it('keeps the payload error viewer instead of a duplicate debug alert', () => {
      const failed = payload('code-1', {
        state: GraphVisualState.FAILED,
        outputs: undefined,
        error: { name: 'GraphNodeError', message: 'boom' },
      });
      const { host, fixture } = mount({ payload: failed });
      const execution = TestBed.inject(GraphNodeExecutionService);
      execution.lastError.set('boom');
      execution.lastErrorNodeId.set('code-1');
      fixture.detectChanges();
      expect(host.querySelector('[data-testid="graph-node-view-debug-error"]')).toBeNull();
      expect(columnOf(host, 'output')!.querySelector('ngx-decaf-graph-io-viewer')).not.toBeNull();
    });

    it('shows a new transport failure even when the payload carries an older error', () => {
      const failed = payload('code-1', {
        state: GraphVisualState.FAILED,
        outputs: undefined,
        error: { name: 'GraphNodeError', message: 'old boom' },
      });
      const { host, fixture } = mount({ payload: failed });
      const execution = TestBed.inject(GraphNodeExecutionService);
      execution.lastError.set('Graph backend is not running.');
      execution.lastErrorNodeId.set('code-1');
      fixture.detectChanges();
      const output = columnOf(host, 'output')!;
      expect(output.querySelector('[data-testid="graph-node-view-debug-error"]')).not.toBeNull();
      expect(output.textContent).toContain('Graph backend is not running.');
    });
  });

  describe('resize and move by keyboard', () => {
    it('resizes the center column with the arrow keys on the edge handles and announces the width', () => {
      const { host, fixture } = mount();
      const right = byTestId(host, 'graph-node-view-resize-right')!;
      const left = byTestId(host, 'graph-node-view-resize-left')!;
      expect(right.getAttribute('role')).toBe('separator');
      expect(right.getAttribute('aria-valuenow')).toBe('420');
      expect(right.getAttribute('aria-valuemin')).toBe('368');
      expect(right.getAttribute('aria-valuemax')).toBe(String(HOST_WIDTH - 120 - 120));

      expect(keyOn(fixture, right, 'ArrowRight').defaultPrevented).toBe(true);
      expect(right.getAttribute('aria-valuenow')).toBe('436');
      expect(parseFloat(columnOf(host, 'settings')!.style.width)).toBeCloseTo((436 / HOST_WIDTH) * 100, 5);

      keyOn(fixture, right, 'ArrowLeft');
      keyOn(fixture, right, 'ArrowLeft');
      expect(right.getAttribute('aria-valuenow')).toBe('404');

      keyOn(fixture, left, 'ArrowLeft');
      expect(right.getAttribute('aria-valuenow')).toBe('420');
      keyOn(fixture, left, 'ArrowRight');
      expect(right.getAttribute('aria-valuenow')).toBe('404');
      expect(keyOn(fixture, left, 'Enter').defaultPrevented).toBe(false);
      expect(right.getAttribute('aria-valuenow')).toBe('404');

      keyOn(fixture, right, 'Home');
      expect(right.getAttribute('aria-valuenow')).toBe('368');
      keyOn(fixture, right, 'End');
      expect(right.getAttribute('aria-valuenow')).toBe(String(HOST_WIDTH - 120 - 120));
    });

    it('raises the side minimums to 280px once the column has content', () => {
      const { host, fixture } = mount({ payload: payload('code-1') });
      const right = byTestId(host, 'graph-node-view-resize-right')!;
      keyOn(fixture, right, 'End');
      expect(right.getAttribute('aria-valuenow')).toBe(String(HOST_WIDTH - 280 - 280));
      keyOn(fixture, right, 'Home');
      expect(right.getAttribute('aria-valuenow')).toBe('368');
    });

    it('moves the center column with the arrow keys on the top handle', () => {
      const { host, fixture } = mount();
      const move = byTestId(host, 'graph-node-view-move-handle')!;
      // (1200 - 420) / 2 = 390px on the left.
      expect(move.getAttribute('aria-valuenow')).toBe('390');
      expect(move.getAttribute('aria-valuemin')).toBe('120');
      expect(move.getAttribute('aria-valuemax')).toBe(String(HOST_WIDTH - 420 - 120));

      expect(keyOn(fixture, move, 'ArrowRight').defaultPrevented).toBe(true);
      expect(move.getAttribute('aria-valuenow')).toBe('406');
      keyOn(fixture, move, 'ArrowLeft');
      keyOn(fixture, move, 'ArrowLeft');
      expect(move.getAttribute('aria-valuenow')).toBe('374');
      keyOn(fixture, move, 'Home');
      expect(move.getAttribute('aria-valuenow')).toBe('120');
      keyOn(fixture, move, 'End');
      expect(move.getAttribute('aria-valuenow')).toBe(String(HOST_WIDTH - 420 - 120));
      expect(keyOn(fixture, move, 'Enter').defaultPrevented).toBe(false);
    });

    it('resets the widths and clears the stored size on double-click', () => {
      const { host, fixture } = mount();
      const right = byTestId(host, 'graph-node-view-resize-right')!;
      keyOn(fixture, right, 'ArrowRight');
      expect(right.getAttribute('aria-valuenow')).toBe('436');
      expect(window.localStorage.getItem(`${GRAPH_NODE_VIEW_STORAGE_PREFIX}_REGULAR`)).not.toBeNull();

      right.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
      fixture.detectChanges();
      expect(right.getAttribute('aria-valuenow')).toBe('420');
      expect(window.localStorage.getItem(`${GRAPH_NODE_VIEW_STORAGE_PREFIX}_REGULAR`)).toBeNull();

      const move = byTestId(host, 'graph-node-view-move-handle')!;
      keyOn(fixture, move, 'ArrowRight');
      expect(move.getAttribute('aria-valuenow')).toBe('406');
      move.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
      fixture.detectChanges();
      expect(move.getAttribute('aria-valuenow')).toBe('390');
    });

    function dragHandle(
      fixture: ComponentFixture<unknown>,
      handle: HTMLElement,
      fromX: number,
      toX: number
    ): void {
      handle.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0, clientX: fromX }));
      handle.dispatchEvent(new MouseEvent('pointermove', { bubbles: true, clientX: toX }));
      handle.dispatchEvent(new MouseEvent('pointerup', { bubbles: true, clientX: toX }));
      fixture.detectChanges();
    }

    it('follows the pointer on both edges: dragging outward grows the center column, inward shrinks it', () => {
      const { host, fixture } = mount();
      const left = byTestId(host, 'graph-node-view-resize-left')!;
      const right = byTestId(host, 'graph-node-view-resize-right')!;
      const main = (): string => right.getAttribute('aria-valuenow')!;

      dragHandle(fixture, left, 100, 0);
      expect(main()).toBe('520');
      expect(left.getAttribute('aria-valuenow')).toBe('520');
      expect(left.getAttribute('aria-valuemin')).toBe('368');

      dragHandle(fixture, right, 0, 100);
      expect(main()).toBe('620');

      left.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
      fixture.detectChanges();
      expect(main()).toBe('420');

      dragHandle(fixture, left, 100, 140);
      expect(main()).toBe('380');

      dragHandle(fixture, right, 100, 50);
      expect(main()).toBe('368');

      right.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
      fixture.detectChanges();
      expect(main()).toBe('420');
    });

    it('keeps the edge following the pointer after the column was moved by its drag tab', () => {
      const { host, fixture } = mount();
      const move = byTestId(host, 'graph-node-view-move-handle')!;
      const left = byTestId(host, 'graph-node-view-resize-left')!;
      const right = byTestId(host, 'graph-node-view-resize-right')!;

      dragHandle(fixture, move, 600, 500);
      expect(move.getAttribute('aria-valuenow')).toBe('290');
      expect(right.getAttribute('aria-valuenow')).toBe('420');

      dragHandle(fixture, left, 100, 50);
      expect(right.getAttribute('aria-valuenow')).toBe('470');
      expect(left.getAttribute('aria-valuenow')).toBe('470');
      expect(parseFloat(columnOf(host, 'input')!.style.width)).toBeCloseTo((240 / HOST_WIDTH) * 100, 5);
    });

    it('paints only the active column hairline in the primary colour on hover, focus and drag', () => {
      const { host, fixture } = mount();
      const left = byTestId(host, 'graph-node-view-resize-left')!;
      const right = byTestId(host, 'graph-node-view-resize-right')!;
      const settings = columnOf(host, 'settings')!;
      const idle = `${theme.centerBorder}`;

      expectClasses(settings, idle);
      expect(theme.resizeHandle).not.toContain('hover:bg-');
      expect(theme.resizeHandle).not.toContain('focus-visible:bg-');

      left.dispatchEvent(new Event('pointerenter'));
      fixture.detectChanges();
      expectClasses(settings, theme.centerBorderLeftActive);
      expect(settings.classList.contains(theme.centerBorderRightActive.split(' ')[0])).toBe(false);
      left.dispatchEvent(new Event('pointerleave'));
      fixture.detectChanges();
      expectClasses(settings, idle);
      expectClasses(settings, theme.centerBorderLeftActive, false);

      right.dispatchEvent(new Event('pointerenter'));
      fixture.detectChanges();
      expectClasses(settings, theme.centerBorderRightActive);
      right.dispatchEvent(new Event('pointerleave'));
      fixture.detectChanges();
      expectClasses(settings, idle);

      left.focus();
      fixture.detectChanges();
      expectClasses(settings, theme.centerBorderLeftActive);
      left.blur();
      fixture.detectChanges();
      expectClasses(settings, idle);

      right.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0, clientX: 0 }));
      fixture.detectChanges();
      expectClasses(settings, theme.centerBorderRightActive);
      right.dispatchEvent(new MouseEvent('pointerup', { bubbles: true, clientX: 0 }));
      fixture.detectChanges();
      expectClasses(settings, idle);
    });
  });

  describe('width persistence', () => {
    it('persists the widths per pane type after a keyboard resize and restores them on the next mount', () => {
      const first = mount();
      keyOn(first.fixture, byTestId(first.host, 'graph-node-view-resize-right')!, 'ArrowRight');
      const keyName = `${GRAPH_NODE_VIEW_STORAGE_PREFIX}_REGULAR`;
      const stored = JSON.parse(window.localStorage.getItem(keyName)!);
      expect(stored.main).toBeCloseTo((436 / HOST_WIDTH) * 100, 5);
      expect(stored.left + stored.main + stored.right).toBeCloseTo(100, 5);
      TestBed.resetTestingModule();
      vi.restoreAllMocks();

      const second = mount({ stored: { [keyName]: JSON.stringify(stored) } });
      expect(byTestId(second.host, 'graph-node-view-resize-right')!.getAttribute('aria-valuenow')).toBe('436');
      expect(parseFloat(columnOf(second.host, 'settings')!.style.width)).toBeCloseTo(stored.main, 5);
    });

    it('never persists before the container is measured', () => {
      const { host, fixture } = mount({ width: 0 });
      keyOn(fixture, byTestId(host, 'graph-node-view-resize-right')!, 'ArrowRight');
      expect(window.localStorage.getItem(`${GRAPH_NODE_VIEW_STORAGE_PREFIX}_REGULAR`)).toBeNull();
    });

    it('ignores an invalid stored size and keeps the pane-type keys independent', () => {
      const regularKey = `${GRAPH_NODE_VIEW_STORAGE_PREFIX}_REGULAR`;
      const inputlessKey = `${GRAPH_NODE_VIEW_STORAGE_PREFIX}_INPUTLESS`;
      const first = mount({ stored: { [regularKey]: '{not json' } });
      expect(byTestId(first.host, 'graph-node-view-resize-right')!.getAttribute('aria-valuenow')).toBe('420');
      expect(window.localStorage.getItem(regularKey)).toBe('{not json');
      TestBed.resetTestingModule();
      vi.restoreAllMocks();

      window.localStorage.setItem(
        inputlessKey,
        JSON.stringify({ left: 0, main: (512 / HOST_WIDTH) * 100, right: 100 - (512 / HOST_WIDTH) * 100 })
      );
      const trigger = mount({
        nodes: [triggerNode()],
        nodeId: 'trig-1',
        document: documentOf([{ id: 'trig-1', kind: 'core.trigger.chat', parameters: {} } as never]),
      });
      expect(columnOf(trigger.host, 'settings')!.style.width).toBe(`${(512 / HOST_WIDTH) * 100}%`);
    });
  });

  describe('loop body nodes', () => {
    const loopDocument = documentOf([
      {
        id: 'loop-1',
        kind: 'core.loop.for-each',
        parameters: {},
        loop: {
          body: documentOf([
            { id: 'member-1', kind: 'core.flow.log', parameters: { title: 'Logger' } } as never,
            { id: 'break-1', kind: 'core.flow.break', parameters: {} } as never,
          ]),
        },
      } as never,
    ]);

    it('lists the loop body nodes in the output column and expands their run panes', () => {
      const loopPayload = payload('loop-1', { outputs: { broken: true, results: [7] } });
      const { host, fixture } = mount({
        nodes: [loopNode()],
        nodeId: 'loop-1',
        document: loopDocument,
        payload: loopPayload,
      });
      const nested = host.querySelector('[data-nested-body="true"]')!;
      expect(nested).not.toBeNull();
      expect(nested.textContent).toContain('Loop body nodes');
      const articles = Array.from(nested.querySelectorAll('article'));
      expect(articles.map((article) => article.getAttribute('data-node-id'))).toEqual(['member-1', 'break-1']);
      expect(articles[0].textContent).toContain('Logger');
      expect(articles[1].getAttribute('data-nested-derived')).toBe('true');

      const toggle = articles[1].querySelector('button')!;
      expect(toggle.getAttribute('aria-expanded')).toBe('false');
      toggle.click();
      fixture.detectChanges();
      const expanded = host.querySelector('[data-nested-body="true"] article[data-node-id="break-1"]')!;
      expect(expanded.querySelector('button')!.getAttribute('aria-expanded')).toBe('true');
      expect(expanded.querySelector('ngx-decaf-graph-io-viewer')).not.toBeNull();
      expect(expanded.textContent).toContain('Derived from the loop');
      expanded.querySelector('button')!.click();
      fixture.detectChanges();
      expect(
        host.querySelector('[data-nested-body="true"] article[data-node-id="break-1"] button')!.getAttribute('aria-expanded')
      ).toBe('false');
    });
  });

  describe('header actions', () => {
    it('renders pin, debug and disable/delete actions for a member node with a payload', () => {
      const { host, store } = mount({ payload: payload('code-1') });
      expect(host.querySelector('[data-node-pin-toggle]')).not.toBeNull();
      expect(host.querySelector('[data-node-test-step]')).not.toBeNull();
      expect(host.querySelector('[data-node-run-from]')).not.toBeNull();
      expect(host.querySelector('[data-node-retry-failed]')).toBeNull();
      expect(host.querySelector('[data-node-disable-toggle]')).not.toBeNull();

      const update = vi.spyOn(store, 'updateNode');
      (host.querySelector('[data-node-disable-toggle] button') as HTMLButtonElement).click();
      expect(update).toHaveBeenCalledWith('code-1', { disabled: true });

      const remove = vi.spyOn(store, 'removeNode');
      const deleteButton = host.querySelector('[data-node-delete] button') as HTMLButtonElement;
      deleteButton.click();
      expect(remove).toHaveBeenCalledWith('code-1');
      expect(graphInspection.dialogNodeId()).toBeNull();
    });

    it('shows Retry from failed only when the node failed', () => {
      const { host } = mount({ payload: payload('code-1', { state: GraphVisualState.FAILED }) });
      expect(host.querySelector('[data-node-retry-failed]')).not.toBeNull();
    });

    it('hides debug actions for a boundary node and when the engine blocks test steps', () => {
      const boundary = mount({
        nodes: [boundaryNode('bound-1')],
        nodeId: 'bound-1',
        payload: payload('bound-1'),
        document: documentOf([{ id: 'bound-1', kind: 'core.boundary.input', parameters: {} } as never]),
      });
      expect(boundary.host.querySelector('[data-node-debug-actions]')).toBeNull();
      expect(boundary.host.querySelector('[data-node-pin-toggle]')).toBeNull();
      TestBed.resetTestingModule();
      vi.restoreAllMocks();
      const blocked = mount({ payload: payload('code-1'), features: { test: 'NOT_SUPPORTED', pinning: 'NOT_SUPPORTED' } });
      expect(blocked.host.querySelector('[data-node-debug-actions]')).toBeNull();
      expect(blocked.host.querySelector('[data-node-pin-toggle]')).toBeNull();
    });
  });

  describe('theme contract', () => {
    it('renders every theme class slot through the DOM', () => {
      const loopPayload = payload('loop-1', { outputs: { broken: true, results: [7] } });
      const { host, fixture } = mount({
        nodes: [loopNode()],
        nodeId: 'loop-1',
        document: documentOf([
          {
            id: 'loop-1',
            kind: 'core.loop.for-each',
            parameters: {},
            loop: { body: documentOf([{ id: 'member-1', kind: 'core.flow.log', parameters: {} } as never]) },
          } as never,
        ]),
        payload: loopPayload,
        validationIssues: [{ path: 'parameters.items', message: 'Items are required' }],
      });
      const slots = [
        theme.root,
        theme.header,
        theme.identity,
        theme.title,
        theme.subtitle,
        theme.headerActions,
        theme.columns,
        theme.column,
        theme.sideColumn,
        theme.centerColumn,
        theme.centerBorder,
        theme.sideLabel,
        theme.columnScroll,
        theme.centerScroll,
        theme.tabBar,
        theme.tabList,
        theme.tab,
        theme.tabActive,
        theme.tabInactive,
        theme.tabActions,
        theme.centerBody,
        theme.resizeHandle,
        theme.dragHandle,
        theme.dragGrip,
        theme.pane,
        theme.description,
        theme.nested,
        theme.nestedList,
        theme.nestedNode,
        theme.nestedToggle,
        theme.nestedIdentity,
        theme.nestedTitle,
      ];
      for (const slot of slots) expectSlotRendered(host, slot);
      expectClasses(byTestId(host, 'graph-node-view-resize-left'), `${theme.resizeHandle} ${theme.resizeHandleLeft}`);
      expectClasses(byTestId(host, 'graph-node-view-resize-right'), `${theme.resizeHandle} ${theme.resizeHandleRight}`);
      expectClasses(
        host.querySelector('[data-column="settings"]'),
        `${theme.column} ${theme.centerColumn} ${theme.centerBorder}`
      );
      expectClasses(host.querySelector('[data-column="input"]'), `${theme.column} ${theme.sideColumn}`);
      byTestId(host, 'graph-node-view-resize-left')!.dispatchEvent(new Event('pointerenter'));
      fixture.detectChanges();
      expectSlotRendered(host, theme.centerBorderLeftActive);
      byTestId(host, 'graph-node-view-resize-left')!.dispatchEvent(new Event('pointerleave'));
      byTestId(host, 'graph-node-view-resize-right')!.dispatchEvent(new Event('pointerenter'));
      fixture.detectChanges();
      expectSlotRendered(host, theme.centerBorderRightActive);
      byTestId(host, 'graph-node-view-resize-right')!.dispatchEvent(new Event('pointerleave'));
      fixture.detectChanges();

      // Settings pane slots.
      tabNamed(host, 'Settings').click();
      fixture.detectChanges();
      expectSlotRendered(host, theme.sectionTitle);
      expectSlotRendered(host, theme.issues);
      expectSlotRendered(host, theme.facts);
      expectSlotRendered(host, theme.factRow);
      expectSlotRendered(host, theme.factTerm);
      expectSlotRendered(host, theme.factValue);

      // Docs pane slots.
      (host.querySelector('[data-node-view-docs]') as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(host.querySelector('[data-pane="docs"]')).not.toBeNull();

      // Nested expanded pane slots.
      const nestedToggle = host.querySelector<HTMLButtonElement>('[data-nested-body="true"] article button')!;
      nestedToggle.click();
      fixture.detectChanges();
      expectSlotRendered(host, theme.nestedIo);
      const iconSizes = fixture.debugElement
        .queryAll(By.directive(DcfIconComponent))
        .map((element) => (element.componentInstance as DcfIconComponent).size());
      expect(iconSizes).toContain(theme.iconSize);
    });

    it('renders the state, alert, nested note and stacked slots', () => {
      const empty = mount();
      expectSlotRendered(empty.host, theme.stateWrap);

      TestBed.resetTestingModule();
      vi.restoreAllMocks();
      const failed = mount({ runState: 'failed' });
      expectSlotRendered(failed.host, theme.stateAlert);
      TestBed.resetTestingModule();
      vi.restoreAllMocks();

      const stacked = mount({ width: 800 });
      expectSlotRendered(stacked.host, theme.columnsStacked);
      expectSlotRendered(stacked.host, theme.columnStacked);
      expectSlotRendered(stacked.host, theme.columnBorderBottom);
    });

    it('renders the derived-payload note slot for a derived break node', () => {
      const { host, fixture } = mount({
        nodes: [loopNode()],
        nodeId: 'loop-1',
        document: documentOf([
          {
            id: 'loop-1',
            kind: 'core.loop.for-each',
            parameters: {},
            loop: { body: documentOf([{ id: 'break-1', kind: 'core.flow.break', parameters: {} } as never]) },
          } as never,
        ]),
        payload: payload('loop-1', { outputs: { broken: true, results: [1] } }),
      });
      host.querySelector<HTMLButtonElement>('[data-nested-body="true"] article button')!.click();
      fixture.detectChanges();
      expectSlotRendered(host, theme.nestedNote);
    });

    it('pairs every colour utility with its dark variant or a palette token', () => {
      const slots = Object.values(theme);
      const colour =
        /^(bg|text|border|ring|outline|shadow|fill|stroke|from|via|to|divide|decoration|caret|accent|placeholder)-(\[.+\]|\(.+\)|white|black|(?:[a-z]+-)*[a-z]+-\d{2,3})(?:\/.+)?$/;
      let checked = 0;
      for (const slot of slots.filter((value): value is string => typeof value === 'string')) {
        const tokens = slot.split(' ');
        for (const token of tokens.filter((value) => !value.includes('dark:'))) {
          const [, utility, value] = colour.exec(token.replace(/^(?:[a-z-]+:)+/, '')) ?? [];
          if (!utility) continue;
          checked++;
          const paired = tokens.some((other) => other.startsWith('dark:') && other.includes(`${utility}-`));
          expect(value.includes('var(--dcf-') || paired, token).toBe(true);
        }
      }
      expect(checked).toBeGreaterThan(3);
    });
  });
});
