/**
 * @module for-angular/graph/components/graph-renderer/graph-renderer-arrange-on-load.spec
 * @summary Load-time auto-arrange contract (TICKET-29-12-2026-02).
 * @description Proves the renderer's load-time arrange path against the real
 * component and the real document store, stubbing only the `ng-diagram`
 * services jsdom cannot mount:
 *
 * - a freshly opened document arranges and fits once the canvas is measured,
 *   through the shared `arrangeWorkflow` path, leaving the store clean;
 * - the arrange does not run while a run is in flight (`isRunning`), while
 *   execution results are active (`runResultState`) or on a replay restore
 *   (`restoreFromDocument(..., false)`);
 * - a stale layout is dropped when the document version changes while the
 *   layout computes;
 * - a run started by the user while the layout computes receives no moves,
 *   no manual routes and no fit (the run-interleave race guard).
 */
import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import type { GraphWorkflowDocument, GraphResolvedNodeManifest } from '@decaf-ts/as-graph/shared';
import { NgDiagramModelService, NgDiagramService, NgDiagramViewportService } from 'ng-diagram';

import { GraphRendererComponent } from './graph-renderer.component';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { GraphDiagramAdapter } from '../../document/GraphDiagramAdapter';
import type { GraphNodeManifestReader } from '../../catalog/GraphNodeCatalogReader';
import { GraphWorkflowValidateClient } from '../../validation';
import { GRAPH_DEV_MODE } from '../../tokens/graph-configuration.tokens';
import { graphExecutionState } from '../../execution/GraphExecutionStateService';
import { graphInspection } from '../../execution/GraphInspectionStore';

/** Minimal stand-in workflow root (the document store owns this canvas). */
class DummyRoot {}

const CANVAS_TEMPLATE = '<div class="canvas-root" #canvasRoot [class.invisible]="canvasRevealPending()"></div>';

const ARRANGED_NODES = {
  'node-1': { x: 100, y: 200 },
  'node-2': { x: 300, y: 400 },
};

function documentOf(): GraphWorkflowDocument {
  return {
    id: 'wf-arrange-on-load',
    name: 'Arrange on load',
    inputs: [],
    outputs: [],
    nodes: [
      { id: 'node-1', kind: 'core.flow.log', label: 'Log', parameters: {}, ui: { position: { x: 0, y: 0 } } },
      { id: 'node-2', kind: 'core.flow.log', label: 'Log 2', parameters: {}, ui: { position: { x: 10, y: 10 } } },
    ],
    edges: [],
  };
}

function logReader(): GraphNodeManifestReader {
  const manifest = {
    kind: 'core.flow.log',
    display: { name: 'Log', category: 'Utility', width: 96, height: 96 },
    inputs: [{ id: 'value', label: 'Value', direction: 'input' }],
    outputs: [{ id: 'value', label: 'Value', direction: 'output' }],
    parameters: [],
  } as unknown as GraphResolvedNodeManifest;
  return {
    all: () => [{ kind: 'core.flow.log' } as never],
    get: (kind: string) => (kind === 'core.flow.log' ? ({ kind } as never) : undefined),
    resolve: () => manifest,
  };
}

/** Store whose layout engine is a controlled mock (no elkjs in specs). */
class TestGraphWorkflowDocumentStore extends GraphWorkflowDocumentStore {
  protected override computeLayout() {
    return layoutMock();
  }
}

const layoutMock = vi.fn<() => Promise<{ nodes: Record<string, { x: number; y: number }> }>>();

function deferredLayout(): {
  promise: Promise<{ nodes: Record<string, { x: number; y: number }> }>;
  resolve: (result: { nodes: Record<string, { x: number; y: number }> }) => void;
} {
  let resolve!: (result: { nodes: Record<string, { x: number; y: number }> }) => void;
  const promise = new Promise<{ nodes: Record<string, { x: number; y: number }> }>((settle) => {
    resolve = settle;
  });
  return { promise, resolve };
}

interface Services {
  viewport: {
    scale: ReturnType<typeof vi.fn>;
    zoomToFit: ReturnType<typeof vi.fn>;
    zoom: ReturnType<typeof vi.fn>;
    canZoomIn: ReturnType<typeof vi.fn>;
    canZoomOut: ReturnType<typeof vi.fn>;
  };
  model: {
    nodes: ReturnType<typeof vi.fn>;
    edges: ReturnType<typeof vi.fn>;
    updateNodes: ReturnType<typeof vi.fn>;
    updateEdges: ReturnType<typeof vi.fn>;
  };
  diagram: { isInitialized: ReturnType<typeof vi.fn> };
}

function createServices(): Services {
  return {
    viewport: {
      scale: vi.fn(() => 1),
      zoomToFit: vi.fn(async () => undefined),
      zoom: vi.fn(async () => undefined),
      canZoomIn: vi.fn(() => true),
      canZoomOut: vi.fn(() => true),
    },
    model: {
      nodes: vi.fn(() => []),
      edges: vi.fn(() => []),
      updateNodes: vi.fn(async () => undefined),
      updateEdges: vi.fn(async () => undefined),
    },
    diagram: { isInitialized: vi.fn(() => true) },
  };
}

/** Measured bounding boxes for the fake canvas nodes and their port handles. */
function stubCanvasMeasurements(): void {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const portId = this.getAttribute('data-port-id');
    const nodeId = this.getAttribute('data-node-id');
    let left = 0;
    let top = 0;
    let width = 0;
    let height = 0;
    if (portId) {
      left = 40;
      top = 10;
      width = 10;
      height = 10;
    } else if (nodeId) {
      width = 100;
      height = 60;
    }
    return {
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      x: left,
      y: top,
      toJSON: () => ({}),
    } as DOMRect;
  });
}

/** Appends the fake `ng-diagram-node`/`ng-diagram-port` DOM the measurer queries. */
function appendMeasuredCanvas(fixture: ComponentFixture<GraphRendererComponent>): void {
  const root = fixture.nativeElement.querySelector('.canvas-root') as HTMLElement;
  for (const id of Object.keys(documentOf().nodes.reduce((acc, node) => ({ ...acc, [node.id]: true }), {}))) {
    const nodeElement = document.createElement('ng-diagram-node');
    nodeElement.setAttribute('data-node-id', id);
    const portElement = document.createElement('ng-diagram-port');
    portElement.setAttribute('data-port-id', 'value');
    nodeElement.appendChild(portElement);
    root.appendChild(nodeElement);
  }
}

interface Rendered {
  fixture: ComponentFixture<GraphRendererComponent>;
  component: GraphRendererComponent;
  store: GraphWorkflowDocumentStore;
  services: Services;
}

function render(
  options: {
    isRunning?: boolean;
    runResultState?: string;
    document?: GraphWorkflowDocument;
    measured?: boolean;
  } = {}
): Rendered {
  const store = new TestGraphWorkflowDocumentStore();
  store.initialize(options.document ?? documentOf());
  const services = createServices();
  const reconcileSpy = vi
    .spyOn(GraphDiagramAdapter.prototype, 'reconcile')
    .mockReturnValue({ getNodes: () => [], getEdges: () => [] } as never);

  TestBed.configureTestingModule({
    imports: [TranslateModule.forRoot()],
    providers: [
      provideRouter([]),
      { provide: GraphWorkflowDocumentStore, useValue: store },
      { provide: GraphWorkflowValidateClient, useValue: null },
      { provide: GRAPH_DEV_MODE, useValue: false },
    ],
  });

  TestBed.overrideComponent(GraphRendererComponent, {
    set: {
      template: CANVAS_TEMPLATE,
      providers: [
        { provide: NgDiagramService, useValue: services.diagram },
        { provide: NgDiagramViewportService, useValue: services.viewport },
        { provide: NgDiagramModelService, useValue: services.model },
      ],
    },
  });

  const fixture = TestBed.createComponent(GraphRendererComponent);
  fixture.componentRef.setInput('graphRoot', DummyRoot);
  (fixture.componentInstance as unknown as { catalogService: unknown }).catalogService = {
    status: () => 'ready',
    failure: () => null,
    refresh: vi.fn(async () => undefined),
    reader: logReader,
    manifests: () => [],
  };
  if (options.isRunning !== undefined) fixture.componentRef.setInput('isRunning', options.isRunning);
  if (options.runResultState !== undefined) fixture.componentRef.setInput('runResultState', options.runResultState);
  fixture.detectChanges();
  if (options.measured !== false) appendMeasuredCanvas(fixture);
  reconcileSpy.mockClear();
  return { fixture, component: fixture.componentInstance, store, services };
}

/** Whether the canvas is kept visually hidden by the `invisible` class. */
function canvasHidden(fixture: ComponentFixture<GraphRendererComponent>): boolean {
  fixture.detectChanges();
  return fixture.nativeElement.querySelector('.canvas-root').classList.contains('invisible');
}

function positionOf(store: GraphWorkflowDocumentStore, nodeId: string): { x: number; y: number } | undefined {
  return store.document()!.nodes.find((node) => node.id === nodeId)!.ui!.position;
}

describe('GraphRendererComponent — load-time auto-arrange (TICKET-29-12-2026-02)', () => {
  beforeEach(() => {
    layoutMock.mockReset();
    graphExecutionState.reset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    graphExecutionState.reset();
    TestBed.resetTestingModule();
  });

  it('arranges and fits a freshly opened document once the canvas is measured', async () => {
    stubCanvasMeasurements();
    layoutMock.mockResolvedValue({ nodes: ARRANGED_NODES });
    const { component, store, services } = render();

    await component.whenLoadArrangeSettled();
    await vi.waitFor(() => expect(services.viewport.zoomToFit).toHaveBeenCalledTimes(1));

    expect(layoutMock).toHaveBeenCalledTimes(1);
    expect(positionOf(store, 'node-1')).toEqual({ x: 100, y: 200 });
    expect(positionOf(store, 'node-2')).toEqual({ x: 300, y: 400 });
    expect(store.isDirty()).toBe(false);
    expect(services.model.updateNodes).toHaveBeenCalledWith([
      { id: 'node-1', position: { x: 100, y: 200 } },
      { id: 'node-2', position: { x: 300, y: 400 } },
    ]);
  });

  it('does not arrange while a run is in flight', async () => {
    stubCanvasMeasurements();
    layoutMock.mockResolvedValue({ nodes: ARRANGED_NODES });
    const { component, store, services } = render({ isRunning: true });

    await component.whenLoadArrangeSettled();

    expect(layoutMock).not.toHaveBeenCalled();
    expect(services.viewport.zoomToFit).not.toHaveBeenCalled();
    expect(positionOf(store, 'node-1')).toEqual({ x: 0, y: 0 });
  });

  it('does not arrange while execution results are active on the canvas', async () => {
    stubCanvasMeasurements();
    layoutMock.mockResolvedValue({ nodes: ARRANGED_NODES });
    const { component, store, services } = render({ runResultState: 'running' });

    await component.whenLoadArrangeSettled();

    expect(layoutMock).not.toHaveBeenCalled();
    expect(services.viewport.zoomToFit).not.toHaveBeenCalled();
    expect(positionOf(store, 'node-1')).toEqual({ x: 0, y: 0 });
  });

  it('does not arrange a replay restore that keeps its saved positions', async () => {
    stubCanvasMeasurements();
    layoutMock.mockResolvedValue({ nodes: ARRANGED_NODES });
    layoutMock.mockClear();
    const { fixture, component, store } = render();
    await component.whenLoadArrangeSettled();
    layoutMock.mockClear();

    const saved: GraphWorkflowDocument = {
      ...documentOf(),
      ui: { viewport: { x: 0, y: 0, zoom: 1 } },
    };
    component.restoreFromDocument({ document: saved }, false);
    fixture.detectChanges();
    await component.whenLoadArrangeSettled();

    expect(layoutMock).not.toHaveBeenCalled();
    expect(positionOf(store, 'node-1')).toEqual({ x: 0, y: 0 });
    expect(positionOf(store, 'node-2')).toEqual({ x: 10, y: 10 });
  });

  it('closes a node-view dialog left open on the previous document', async () => {
    stubCanvasMeasurements();
    layoutMock.mockResolvedValue({ nodes: ARRANGED_NODES });
    const { component } = render();
    graphInspection.openDialog('node-1');
    component.restoreFromDocument({ document: documentOf() }, false);
    expect(graphInspection.dialogNodeId()).toBeNull();
  });

  it('drops a stale layout when the document version changes while it computes', async () => {
    stubCanvasMeasurements();
    const layout = deferredLayout();
    layoutMock.mockReturnValue(layout.promise);
    const { component, store, services } = render();

    await vi.waitFor(() => expect(layoutMock).toHaveBeenCalledTimes(1));
    store.moveNode('node-1', { x: 5, y: 5 });
    layout.resolve({ nodes: ARRANGED_NODES });
    await component.whenLoadArrangeSettled();

    expect(positionOf(store, 'node-1')).toEqual({ x: 5, y: 5 });
    expect(positionOf(store, 'node-2')).toEqual({ x: 10, y: 10 });
    expect(services.model.updateNodes).not.toHaveBeenCalled();
  });

  it('drops the layout when a run starts while the layout computes', async () => {
    stubCanvasMeasurements();
    const layout = deferredLayout();
    layoutMock.mockReturnValue(layout.promise);
    const { fixture, component, store, services } = render();
    const versionBefore = store.version();

    await vi.waitFor(() => expect(layoutMock).toHaveBeenCalledTimes(1));
    fixture.componentRef.setInput('isRunning', true);
    fixture.detectChanges();
    layout.resolve({ nodes: ARRANGED_NODES });
    await component.whenLoadArrangeSettled();

    expect(positionOf(store, 'node-1')).toEqual({ x: 0, y: 0 });
    expect(positionOf(store, 'node-2')).toEqual({ x: 10, y: 10 });
    expect(store.version()).toBe(versionBefore);
    expect(services.model.updateNodes).not.toHaveBeenCalled();
    expect(services.viewport.zoomToFit).not.toHaveBeenCalled();
  });

  describe('canvas reveal while the load arrange settles', () => {
    it('hides the canvas while arranging and reveals it once the arranged fit settles', async () => {
      stubCanvasMeasurements();
      const layout = deferredLayout();
      layoutMock.mockReturnValue(layout.promise);
      const { fixture, component, services } = render();

      await vi.waitFor(() => expect(layoutMock).toHaveBeenCalledTimes(1));
      expect(canvasHidden(fixture)).toBe(true);
      expect(services.viewport.zoomToFit).not.toHaveBeenCalled();

      layout.resolve({ nodes: ARRANGED_NODES });
      await component.whenLoadArrangeSettled();
      await vi.waitFor(() => expect(services.viewport.zoomToFit).toHaveBeenCalledTimes(1));

      expect(canvasHidden(fixture)).toBe(false);
    });

    it('reveals the canvas when the arrange is aborted by a run starting', async () => {
      stubCanvasMeasurements();
      const layout = deferredLayout();
      layoutMock.mockReturnValue(layout.promise);
      const { fixture, component } = render();

      await vi.waitFor(() => expect(layoutMock).toHaveBeenCalledTimes(1));
      expect(canvasHidden(fixture)).toBe(true);
      fixture.componentRef.setInput('isRunning', true);
      fixture.detectChanges();
      layout.resolve({ nodes: ARRANGED_NODES });
      await component.whenLoadArrangeSettled();

      expect(canvasHidden(fixture)).toBe(false);
    });

    it('reveals the canvas when the arrange is superseded by a document edit', async () => {
      stubCanvasMeasurements();
      const layout = deferredLayout();
      layoutMock.mockReturnValue(layout.promise);
      const { fixture, component, store } = render();

      await vi.waitFor(() => expect(layoutMock).toHaveBeenCalledTimes(1));
      expect(canvasHidden(fixture)).toBe(true);
      store.moveNode('node-1', { x: 5, y: 5 });
      layout.resolve({ nodes: ARRANGED_NODES });
      await component.whenLoadArrangeSettled();

      expect(canvasHidden(fixture)).toBe(false);
    });

    it('reveals the canvas when the layout fails', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      stubCanvasMeasurements();
      layoutMock.mockRejectedValue(new Error('layout failed'));
      const { fixture, component } = render();

      await component.whenLoadArrangeSettled();

      expect(warn).toHaveBeenCalled();
      expect(canvasHidden(fixture)).toBe(false);
    });

    it('keeps the canvas visible when the arrange is skipped for a running workflow', async () => {
      stubCanvasMeasurements();
      layoutMock.mockResolvedValue({ nodes: ARRANGED_NODES });
      const { fixture, component } = render({ isRunning: true });

      expect(canvasHidden(fixture)).toBe(false);
      await component.whenLoadArrangeSettled();
      expect(canvasHidden(fixture)).toBe(false);
      expect(layoutMock).not.toHaveBeenCalled();
    });

    it('reveals the canvas when the nodes are never measured', async () => {
      vi.useFakeTimers();
      try {
        stubCanvasMeasurements();
        layoutMock.mockResolvedValue({ nodes: ARRANGED_NODES });
        const { fixture, component } = render({ measured: false });
        expect(canvasHidden(fixture)).toBe(true);

        await vi.advanceTimersByTimeAsync(20 * 150 + 100);
        await component.whenLoadArrangeSettled();

        expect(canvasHidden(fixture)).toBe(false);
        expect(layoutMock).not.toHaveBeenCalled();
      } finally {
        vi.useRealTimers();
      }
    });

    it('reveals the canvas when the load-time arrange never settles', async () => {
      vi.useFakeTimers();
      try {
        stubCanvasMeasurements();
        layoutMock.mockReturnValue(new Promise(() => undefined));
        const { fixture } = render();

        await vi.advanceTimersByTimeAsync(1000);
        expect(layoutMock).toHaveBeenCalledTimes(1);
        expect(canvasHidden(fixture)).toBe(true);

        await vi.advanceTimersByTimeAsync(60_000);
        expect(canvasHidden(fixture)).toBe(false);
      } finally {
        vi.useRealTimers();
      }
    });

    it('keeps a newer load hidden past the watchdog of the superseded arrange', async () => {
      vi.useFakeTimers();
      try {
        stubCanvasMeasurements();
        layoutMock.mockReturnValueOnce(new Promise(() => undefined));
        const { fixture, component } = render();

        await vi.advanceTimersByTimeAsync(1000);
        expect(layoutMock).toHaveBeenCalledTimes(1);
        expect(canvasHidden(fixture)).toBe(true);

        const next = deferredLayout();
        layoutMock.mockReturnValueOnce(next.promise);
        component.restoreFromDocument({ document: { ...documentOf(), id: 'wf-next' } }, true);
        fixture.detectChanges();
        await vi.advanceTimersByTimeAsync(1000);
        await vi.advanceTimersByTimeAsync(8500);
        expect(layoutMock).toHaveBeenCalledTimes(2);
        expect(canvasHidden(fixture)).toBe(true);

        const settled = component.whenLoadArrangeSettled();
        next.resolve({ nodes: ARRANGED_NODES });
        await vi.advanceTimersByTimeAsync(1000);
        await settled;
        expect(canvasHidden(fixture)).toBe(false);
      } finally {
        vi.useRealTimers();
      }
    });

    it('reveals the canvas when the document has no nodes', async () => {
      vi.useFakeTimers();
      try {
        stubCanvasMeasurements();
        layoutMock.mockResolvedValue({ nodes: ARRANGED_NODES });
        const { fixture, component } = render({
          document: { ...documentOf(), nodes: [] },
          measured: false,
        });
        expect(canvasHidden(fixture)).toBe(true);

        await vi.advanceTimersByTimeAsync(20 * 150 + 100);
        await component.whenLoadArrangeSettled();

        expect(canvasHidden(fixture)).toBe(false);
        expect(layoutMock).not.toHaveBeenCalled();
      } finally {
        vi.useRealTimers();
      }
    });
  });
});
