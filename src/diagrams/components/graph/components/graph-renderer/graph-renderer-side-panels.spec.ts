/**
 * @module for-angular/graph/components/graph-renderer/graph-renderer-side-panels.spec
 * @summary SAA-2603 (P1-08) — single inspector dock, workflow tabs, typed
 * inputs derived from the calculated workflow model, and drag/place onto the
 * canvas.
 * @description Exercises the real renderer template (the `ng-diagram` canvas
 * stays un-mounted because a document store owns the canvas, so the dock and
 * form markup renders for real) against a real
 * {@link GraphWorkflowDocumentStore}:
 *
 * - the renderer exposes ONE `.graph-renderer__dock` sibling of the canvas
 *   (the old floating `.graph-renderer__side--inputs/--outputs` panels are
 *   gone) with the Parameters / Settings / Output / Docs workflow tabs;
 * - switching those tabs updates the active tab and the rendered tab panel;
 * - the canvas fit padding stays constant while the run console opens and
 *   collapses ([24,24,88,24]);
 * - the run form merges control types/validators from the decorated workflow
 *   model (`count` renders `input[type=number]`, `text` renders a textarea) and
 *   `workflowInputPayload()` submits `count` as a number;
 * - required model validators still surface in the dock;
 * - dragging a field header (or clicking its `+`) dispatches the canonical
 *   `boundary.moves` command and persists `ui.boundaryPositions`; a port that
 *   is absent from the document is never mutated;
 * - the editor's focus order runs canvas controls (undo → redo → arrange) →
 *   Run/Cancel → dock tabs → active tab panel, and no removed side-panel control
 *   participates in the tab order (Save lives in the page breadcrumb row).
 */
import { vi } from 'vitest';
import { Component, signal, type Signal, type WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { By } from '@angular/platform-browser';
import { NgDiagramModelService } from 'ng-diagram';
import { Model, model, required } from '@decaf-ts/decorator-validation';
import { uielement } from '@decaf-ts/ui-decorators';
import { graph, input, output } from '@decaf-ts/as-graph/shared';
import type { GraphWorkflowDocument, GraphWorkflowPortInstance } from '@decaf-ts/as-graph/shared';

import { GraphRendererComponent } from './graph-renderer.component';
import { GraphToolbarComponent } from '../graph-toolbar/graph-toolbar.component';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { GraphWorkflowValidateClient } from '../../validation';
import { GRAPH_DEV_MODE } from '../../tokens/graph-configuration.tokens';
import { graphRunLog } from '../../execution/GraphRunLogStore';
import { graphInspection } from '../../execution/GraphInspectionStore';
import { GraphHistoryService } from '../../services/GraphHistoryService';
import { GraphSaveService } from '../../services/GraphSaveService';
import { GraphAutoSaveService } from '../../services/GraphAutoSaveService';
import { GraphKeyboardShortcutsService } from '../../services/GraphKeyboardShortcutsService';
import { GraphEngineCapabilityService } from '../../capabilities';
import type { WorkflowInputFieldDefinition } from '../../workflow-inputs';

if (typeof ResizeObserver === 'undefined') {
  Object.defineProperty(globalThis, 'ResizeObserver', {
    configurable: true,
    value: class {
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    },
  });
}

/**
 * Minimal decorated workflow root sharing the demo's `count`/`text` contract:
 * a numeric `count` input and a multi-line `text` input, both required.
 */
@graph('saa-2603-test-workflow', {
  kind: 'workflow',
  nodes: [],
  relations: [],
  metadata: { title: 'Test workflow' },
})
@model()
class TestWorkflow extends Model {
  @required()
  @uielement('input', { label: 'Count', placeholder: 'Number of items' })
  @input({ handle: 'count' })
  count!: number;

  @required()
  @uielement('textarea', { label: 'Text', placeholder: 'Text to split' })
  @input({ handle: 'text' })
  text!: string;

  @uielement('input', { label: 'Results' })
  @output({ handle: 'result' })
  result!: string[];
}

const DEFAULT_INPUTS: GraphWorkflowPortInstance[] = [
  { id: 'count', label: 'count', schema: { type: 'model', name: 'Number' }, defaultValue: 1 },
  { id: 'text', label: 'text', schema: { type: 'model', name: 'String' }, defaultValue: 'a\nb' },
];

const DEFAULT_OUTPUTS: GraphWorkflowPortInstance[] = [
  { id: 'result', label: 'result', schema: { type: 'array', items: { type: 'string' } } },
];

/** Builds a minimal canonical document owning the given input ports. */
function documentWith(
  inputs: GraphWorkflowPortInstance[],
  outputs: GraphWorkflowPortInstance[] = DEFAULT_OUTPUTS
): GraphWorkflowDocument {
  return {
    id: 'saa-2603-doc',
    name: 'SAA-2603 document',
    inputs,
    outputs,
    nodes: [],
    edges: [],
  };
}

interface Rendered {
  fixture: ComponentFixture<GraphRendererComponent>;
  component: GraphRendererComponent;
  store: GraphWorkflowDocumentStore;
}

/** Renders the real component template against a real document store. */
function render(inputs: GraphWorkflowPortInstance[] = DEFAULT_INPUTS, openDock = true): Rendered {
  const store = new GraphWorkflowDocumentStore();
  store.initialize(documentWith(inputs));

  TestBed.configureTestingModule({
    imports: [TranslateModule.forRoot()],
    providers: [
      provideRouter([]),
      { provide: GraphWorkflowDocumentStore, useValue: store },
      { provide: GraphWorkflowValidateClient, useValue: null },
      { provide: GRAPH_DEV_MODE, useValue: false },
      { provide: NgDiagramModelService, useValue: { nodes: () => [] } },
    ],
  });

  const fixture = TestBed.createComponent(GraphRendererComponent);
  fixture.componentRef.setInput('graphRoot', TestWorkflow);
  (fixture.componentInstance as unknown as { catalogService: unknown }).catalogService = null;
  fixture.detectChanges();
  if (openDock) {
    fixture.componentInstance.dockOpen.set(true);
    fixture.detectChanges();
  }

  return { fixture, component: fixture.componentInstance, store };
}

/** The editable field card whose label matches `label`. */
function fieldCard(host: HTMLElement, label: string): HTMLElement {
  const cards = Array.from(host.querySelectorAll('.graph-renderer__field')) as HTMLElement[];
  const card = cards.find(
    (candidate) => candidate.querySelector('.graph-renderer__field-label')?.textContent?.trim() === label
  );
  if (!card) throw new Error(`workflow input field '${label}' was not rendered`);
  return card;
}

/** A DataTransfer stand-in jsdom does not provide. */
interface TransferStub {
  effectAllowed: string;
  dropEffect: string;
  readonly types: string[];
  setData(type: string, value: string): void;
  getData(type: string): string;
}

/** In-memory DataTransfer used by the drag/drop event dispatch. */
function transferStub(): TransferStub {
  const values = new Map<string, string>();
  return {
    effectAllowed: 'uninitialized',
    dropEffect: 'none',
    get types() {
      return Array.from(values.keys());
    },
    setData(type: string, value: string) {
      values.set(type, value);
    },
    getData(type: string) {
      return values.get(type) ?? '';
    },
  };
}

/** Dispatches an event carrying a DataTransfer payload. */
function dispatchWithTransfer(
  target: EventTarget,
  type: 'dragstart' | 'drop',
  transfer: TransferStub,
  init: MouseEventInit = {}
): void {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, ...init });
  Object.defineProperty(event, 'dataTransfer', { value: transfer });
  target.dispatchEvent(event);
}

/** Minimal field definition for the "absent port" negative path. */
function syntheticField(path: string): WorkflowInputFieldDefinition {
  return {
    property: path,
    path,
    controlName: path,
    label: path,
    controlType: 'text',
    value: undefined,
    validators: [],
    required: false,
  };
}

describe('GraphRendererComponent — inspector dock and typed inputs (SAA-2603)', () => {
  const originalInnerWidth = window.innerWidth;

  beforeEach(() => {
    graphRunLog.reset();
    graphInspection.reset();
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: 1440,
    });
    TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()], providers: [provideRouter([])] });
  });

  afterEach(() => {
    graphRunLog.reset();
    graphInspection.reset();
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: originalInnerWidth,
    });
    TestBed.resetTestingModule();
  });

  describe('single inspector dock and workflow tabs', () => {
    it('renders ONE full-height dock with the four workflow tabs, not the removed side panels', () => {
      const { fixture } = render();
      const host = fixture.nativeElement as HTMLElement;

      expect(host.querySelectorAll('.graph-renderer__dock')).toHaveLength(1);
      const inactiveTabs = Array.from(
        host.querySelectorAll<HTMLButtonElement>('.graph-renderer__dock [role="tab"]')
      ).filter((tab) => tab.textContent?.trim() !== 'Parameters');
      expect(inactiveTabs.length).toBeGreaterThan(0);
      for (const tab of inactiveTabs) expect(tab.getAttribute('tabindex')).toBe('-1');

      expect(host.querySelectorAll('.graph-renderer__side')).toHaveLength(0);
      expect(host.querySelectorAll('.graph-renderer__side-toggle')).toHaveLength(0);

      const tabs = Array.from(host.querySelectorAll('.graph-renderer__dock [role="tab"]')) as HTMLButtonElement[];
      expect(tabs.map((tab) => tab.textContent?.trim())).toEqual(['Parameters', 'Settings', 'Output', 'Docs']);
      expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    });

    it('switches the active workflow tab and its rendered panel', () => {
      const { fixture, component } = render();
      const host = fixture.nativeElement as HTMLElement;
      const tab = (title: string): HTMLButtonElement => {
        const found = Array.from(host.querySelectorAll<HTMLButtonElement>('[role="tab"]')).find(
          (candidate) => candidate.textContent?.trim() === title
        );
        if (!found) throw new Error(`tab '${title}' was not rendered`);
        return found;
      };

      expect(component.activeDockTab()).toBe('parameters');
      expect(host.textContent).toContain('Workflow inputs');
      expect(tab('Parameters').getAttribute('aria-selected')).toBe('true');

      tab('Settings').click();
      fixture.detectChanges();
      expect(component.activeDockTab()).toBe('settings');
      expect(host.textContent).toContain('Workflow settings');
      expect(tab('Settings').getAttribute('aria-selected')).toBe('true');

      tab('Docs').click();
      fixture.detectChanges();
      expect(component.activeDockTab()).toBe('docs');
      expect(host.textContent).toContain('Documentation');

      tab('Output').click();
      fixture.detectChanges();
      expect(component.activeDockTab()).toBe('output');
      expect(host.textContent).toContain('Run result');
    });

    it('keeps the fit padding constant while the run console opens and collapses', () => {
      const { fixture, component } = render();

      expect(component.diagramConfig().zoom.zoomToFit.padding).toEqual([88, 24, 88, 24]);

      graphRunLog.setOpen(true);
      fixture.detectChanges();
      expect(component.diagramConfig().zoom.zoomToFit.padding).toEqual([88, 24, 88, 24]);

      graphRunLog.setCollapsed(true);
      fixture.detectChanges();
      expect(component.diagramConfig().zoom.zoomToFit.padding).toEqual([88, 24, 88, 24]);
    });

    it('opens the collapsed inspector dock when a node is opened for inspection and keeps the manual toggle working', () => {
      const { fixture, component } = render(DEFAULT_INPUTS, false);
      const host = fixture.nativeElement as HTMLElement;

      expect(component.dockOpen()).toBe(false);
      expect(host.querySelector('[data-testid="graph-dock"]')).toBeNull();

      graphInspection.open('node-1');
      fixture.detectChanges();

      const dock = host.querySelector('[data-testid="graph-dock"]');
      expect(component.dockOpen()).toBe(true);
      expect(dock).not.toBeNull();
      expect(dock?.querySelector('[data-open-node-id="node-1"]')).not.toBeNull();

      component.handleDockPanelToggle();
      fixture.detectChanges();
      expect(host.querySelector('[data-testid="graph-dock"]')).toBeNull();
      expect(graphInspection.openNodeId()).toBe('node-1');

      // Opening the same node again (still openNodeId) reopens the dock.
      graphInspection.open('node-1');
      fixture.detectChanges();
      expect(component.dockOpen()).toBe(true);
      expect(host.querySelector('[data-testid="graph-dock"]')).not.toBeNull();

      component.handleDockPanelToggle();
      fixture.detectChanges();
      expect(host.querySelector('[data-testid="graph-dock"]')).toBeNull();
      component.handleDockPanelToggle();
      fixture.detectChanges();
      expect(host.querySelector('[data-testid="graph-dock"]')).not.toBeNull();
    });

    it('opens the node-view dialog on openDialog without opening the inspector dock and clears it on close', () => {
      const { fixture, component } = render(DEFAULT_INPUTS, false);
      const host = fixture.nativeElement as HTMLElement;

      graphInspection.openDialog('node-1');
      fixture.detectChanges();

      expect(component.dockOpen()).toBe(false);
      expect(host.querySelector('[data-testid="graph-dock"]')).toBeNull();
      expect(host.querySelector('[data-testid="dialog-dialog"]')).not.toBeNull();
      expect(host.querySelector('ngx-decaf-graph-node-view')).not.toBeNull();

      component.closeNodeViewDialog();
      fixture.detectChanges();

      expect(graphInspection.dialogNodeId()).toBeNull();
      expect(host.querySelector('[data-testid="dialog-dialog"]')).toBeNull();
    });
  });

  describe('typed inputs merged from the calculated workflow model', () => {
    it('renders count as input[type=number] and text as a textarea', () => {
      const { fixture, component } = render();

      const count = fixture.nativeElement.querySelector('#graph-input-count') as HTMLElement;
      const text = fixture.nativeElement.querySelector('#graph-input-text') as HTMLElement;

      expect(count.tagName).toBe('INPUT');
      expect(count.getAttribute('type')).toBe('number');
      expect(text.tagName).toBe('TEXTAREA');

      const fields = component.workflowInputFields();
      expect(fields.find((field) => field.path === 'count')?.controlType).toBe('number');
      expect(fields.find((field) => field.path === 'count')?.valueType).toBe('number');
      expect(fields.find((field) => field.path === 'text')?.controlType).toBe('textarea');
      expect(fields.map(({ label, value }) => ({ label, value }))).toEqual([
        { label: 'Count', value: 1 },
        { label: 'Text', value: 'a\nb' },
      ]);
      expect((count as HTMLInputElement).value).toBe('1');
      expect((text as HTMLTextAreaElement).value).toBe('a\nb');
      expect(component.viewModel().workflowOutputs.map((port) => port.label)).toEqual(['Results']);
    });

    it('surfaces the model required validator in the field panel', () => {
      const { fixture, component } = render();
      const control = component.workflowInputForm().get('count');
      expect(control).not.toBeNull();

      control?.setValue('');
      control?.markAsDirty();
      fixture.detectChanges();

      const errors = Array.from(fixture.nativeElement.querySelectorAll('.graph-renderer__errors li')).map(
        (element) => (element as HTMLElement).textContent?.trim() ?? ''
      );

      expect(errors).toContain('Count is required');
      const payload = component.workflowInputPayload();
      expect(payload.valid).toBe(false);
      expect(payload.errors.map((error) => error.path)).toContain('count');
    });

    it('submits count as a number through workflowInputPayload()', () => {
      const { component } = render();
      component.workflowInputForm().get('count')?.setValue('7');

      const payload = component.workflowInputPayload();

      expect(payload.valid).toBe(true);
      expect(payload.inputs['count']).toBe(7);
      expect(payload.inputs['text']).toBe('a\nb');
    });
  });

  describe('drag and place onto the canvas', () => {
    it('dispatches boundary.moves for input-<portId> on a header drag and persists ui.boundaryPositions', () => {
      const { fixture, component, store } = render();
      const dragSpy = vi.spyOn(store, 'dispatchCommand');
      const card = fieldCard(fixture.nativeElement, 'Count');
      const transfer = transferStub();

      dispatchWithTransfer(card.querySelector('.graph-renderer__field-head') as HTMLElement, 'dragstart', transfer);
      fixture.detectChanges();
      expect(component.draggingInputPath()).toBe('count');

      dispatchWithTransfer(
        fixture.nativeElement.querySelector('.graph-renderer__canvas') as HTMLElement,
        'drop',
        transfer,
        { clientX: 400, clientY: 300 }
      );
      fixture.detectChanges();

      expect(dragSpy).toHaveBeenCalledWith({
        type: 'boundary.moves',
        moves: [{ nodeId: 'input-count', position: { x: 400, y: 300 } }],
      });
      expect(store.document()?.ui?.['boundaryPositions']).toEqual({
        'input-count': { x: 400, y: 300 },
      });
      expect(component.draggingInputPath()).toBeNull();
    });

    it('places the field from its + button through the same boundary.moves command', () => {
      const { fixture, component, store } = render();
      const dragSpy = vi.spyOn(store, 'dispatchCommand');
      const card = fieldCard(fixture.nativeElement, 'Count');

      (card.querySelector('button.graph-renderer__field-place') as HTMLButtonElement).click();
      fixture.detectChanges();

      expect(dragSpy).toHaveBeenCalledWith({
        type: 'boundary.moves',
        moves: [{ nodeId: 'input-count', position: { x: 120, y: 160 } }],
      });
      expect((store.document()?.ui?.['boundaryPositions'] as Record<string, unknown>)?.['input-count']).toBeDefined();
      expect(component.draggingInputPath()).toBeNull();
    });

    it('does not mutate the document when the dropped port is absent', () => {
      const { fixture, component, store } = render([
        { id: 'text', label: 'Text', schema: { type: 'model', name: 'String' } },
      ]);
      const dragSpy = vi.spyOn(store, 'dispatchCommand');
      const before = store.version();

      component.addInputToCanvas(syntheticField('count'));
      fixture.detectChanges();

      expect(dragSpy).not.toHaveBeenCalled();
      expect(store.version()).toBe(before);
      expect(store.document()?.ui?.['boundaryPositions']).toBeUndefined();
    });
  });

  describe('editor focus order', () => {
    it('orders canvas controls -> save -> run -> dock tabs -> active panel and omits removed controls', () => {
      const fixture = renderWithToolbar();
      const host = fixture.nativeElement as HTMLElement;
      fixture.debugElement.query(By.directive(GraphRendererComponent)).componentInstance.dockOpen.set(true);
      fixture.detectChanges();

      const sequence = ['Undo', 'Redo', 'Arrange', 'Start workflow', 'Parameters', 'Place Count on the canvas'];

      const focusables = Array.from(
        host.querySelectorAll<HTMLElement>(
          'button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), textarea:not([disabled]), select:not([disabled])'
        )
      );
      const indexOf = (label: string): number => focusables.findIndex((element) => focusableName(element) === label);

      const positions = sequence.map((label) => ({ label, index: indexOf(label) }));
      for (const position of positions) {
        if (position.index < 0) {
          throw new Error(`'${position.label}' must be a focusable control`);
        }
        expect(position.index).toBeGreaterThanOrEqual(0);
      }
      const ordered = positions.map((position) => position.index);
      expect(ordered).toEqual([...ordered].sort((a, b) => a - b));

      expect(host.querySelectorAll('.graph-renderer__side')).toHaveLength(0);
      expect(host.querySelectorAll('.graph-renderer__side-toggle')).toHaveLength(0);
      expect(host.querySelectorAll('[tabindex="-1"].graph-renderer__side-toggle')).toHaveLength(0);
    });
  });
});

/** Renderer hosts projected toolbar content through `[graphFloatingControls]`. */
@Component({
  standalone: true,
  imports: [GraphRendererComponent, GraphToolbarComponent],
  template: `
    <ngx-decaf-graph-renderer [graphRoot]="root">
      <ngx-decaf-graph-toolbar graphFloatingControls [workflowId]="workflowId" />
    </ngx-decaf-graph-renderer>
  `,
})
class RendererWithToolbarHost {
  readonly root = TestWorkflow;
  readonly workflowId = 'saa-2603-focus-workflow';
}

/** Signals the toolbar injects from its services. */
interface ToolbarStubs {
  saving: WritableSignal<boolean>;
  autoSaveEnabled: WritableSignal<boolean>;
}

/**
 * Mounts the renderer with the real toolbar projected into the canvas, stubbing
 * only the toolbar's network-backed services so undo/redo/run stay focusable.
 */
function renderWithToolbar(): ComponentFixture<RendererWithToolbarHost> {
  const saving = signal(false);
  const autoSaveEnabled = signal(false);
  const stubs: ToolbarStubs = { saving, autoSaveEnabled };
  const store = new GraphWorkflowDocumentStore();
  store.initialize(documentWith(DEFAULT_INPUTS));

  TestBed.configureTestingModule({
    imports: [RendererWithToolbarHost, TranslateModule.forRoot()],
    providers: [
      provideRouter([]),
      { provide: GraphWorkflowDocumentStore, useValue: store },
      { provide: GraphWorkflowValidateClient, useValue: null },
      { provide: GRAPH_DEV_MODE, useValue: false },
      {
        provide: GraphHistoryService,
        useValue: {
          revision: signal(0),
          setActiveWorkflow: vi.fn(),
          canUndoFor: () => true,
          canRedoFor: () => true,
          undo: vi.fn(),
          redo: vi.fn(),
        },
      },
      {
        provide: GraphSaveService,
        useValue: { saving: stubs.saving },
      },
      {
        provide: GraphAutoSaveService,
        useValue: { enabled: stubs.autoSaveEnabled, setEnabled: vi.fn() },
      },
      {
        provide: GraphKeyboardShortcutsService,
        useValue: { configure: vi.fn(), attach: vi.fn(), detach: vi.fn() },
      },
      {
        provide: GraphEngineCapabilityService,
        useValue: {
          canUpdateWorkflow: signal(true) as Signal<boolean>,
          canRunWorkflow: signal(true) as Signal<boolean>,
          canTestStep: signal(true) as Signal<boolean>,
          engineLabel: signal('') as Signal<string>,
          load: vi.fn().mockResolvedValue(undefined),
        },
      },
    ],
  });

  const fixture = TestBed.createComponent(RendererWithToolbarHost);
  const renderer = fixture.debugElement.query(By.directive(GraphRendererComponent)).componentInstance as unknown as {
    catalogService: unknown;
  };
  renderer.catalogService = null;
  fixture.detectChanges();
  return fixture;
}

/** Accessible-ish name of a focusable element, mirroring what a Tab user sees. */
function focusableName(element: HTMLElement): string {
  const label = element.getAttribute('aria-label') ?? '';
  const text = (element.textContent ?? '').trim();
  return label || text || element.getAttribute('title') || '';
}
