/**
 * @module for-angular/graph/components/graph-renderer/graph-renderer-canvas-controls.spec
 * @summary SAA-2857 (P4-10 / UI7) — renderer side of the canvas controls.
 * @description Proves the renderer owns the canvas-control contract:
 *
 * - it registers its viewport controller with {@link GraphCanvasControlService}
 *   on init and clears it on destroy;
 * - the canvas root reflects the canvas-wide node expansion state via the
 *   `graph-renderer__canvas--nodes-collapsed` class and `data-nodes-expanded`;
 * - the explicit zoom entry points are safe no-ops when no measured
 *   `ng-diagram` viewport is available (the document store owns the canvas in
 *   these unit mounts).
 */
import { vi } from 'vitest';

// jsdom has no ResizeObserver; ng-diagram's batch resize service needs one.
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  }
);
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { Model, model, required } from '@decaf-ts/decorator-validation';
import { uielement } from '@decaf-ts/ui-decorators';
import { graph, input } from '@decaf-ts/as-graph/shared';
import type { GraphWorkflowDocument, GraphWorkflowPortInstance } from '@decaf-ts/as-graph/shared';

import { GraphRendererComponent } from './graph-renderer.component';
import { GraphCanvasControlService } from './graph-canvas-control.service';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { GraphWorkflowValidateClient } from '../../validation';
import { GRAPH_DEV_MODE } from '../../tokens/graph-configuration.tokens';
import { graphRunLog } from '../../execution/GraphRunLogStore';
import { graphInspection } from '../../execution/GraphInspectionStore';

/** Minimal decorated workflow root: the canvas mounts against a real class. */
@graph('saa-2857-canvas-controls-workflow', {
  kind: 'workflow',
  nodes: [],
  relations: [],
  metadata: { title: 'Canvas controls workflow' },
})
@model()
class TestWorkflow extends Model {
  @required()
  @uielement('input', { label: 'Count' })
  @input({ handle: 'count' })
  count!: number;
}

const DEFAULT_INPUTS: GraphWorkflowPortInstance[] = [
  {
    id: 'count',
    label: 'Count',
    schema: { type: 'model', name: 'Number' },
    defaultValue: 1,
  },
];

/** Builds a minimal canonical document owning the given input ports. */
function documentWith(inputs: GraphWorkflowPortInstance[]): GraphWorkflowDocument {
  return {
    id: 'saa-2857-doc',
    name: 'SAA-2857 document',
    inputs,
    outputs: [],
    nodes: [],
    edges: [],
  };
}

interface Rendered {
  fixture: ComponentFixture<GraphRendererComponent>;
  component: GraphRendererComponent;
  controls: GraphCanvasControlService;
}

/** Renders the real renderer template against a real document store. */
function render(): Rendered {
  const documentStore = new GraphWorkflowDocumentStore();
  documentStore.initialize(documentWith(DEFAULT_INPUTS));

  TestBed.configureTestingModule({
    imports: [TranslateModule.forRoot()],
    providers: [
      provideRouter([]),
      { provide: GraphWorkflowDocumentStore, useValue: documentStore },
      { provide: GraphWorkflowValidateClient, useValue: null },
      { provide: GRAPH_DEV_MODE, useValue: false },
    ],
  });

  const fixture = TestBed.createComponent(GraphRendererComponent);
  fixture.componentRef.setInput('graphRoot', TestWorkflow);
  (fixture.componentInstance as unknown as { catalogService: unknown }).catalogService = null;
  fixture.detectChanges();

  return {
    fixture,
    component: fixture.componentInstance,
    controls: TestBed.inject(GraphCanvasControlService),
  };
}

/** The canvas root of the real template. */
function canvasRoot(fixture: ComponentFixture<GraphRendererComponent>): HTMLElement {
  const root = fixture.nativeElement.querySelector('.graph-renderer__canvas') as HTMLElement | null;
  if (!root) throw new Error('canvas root was not rendered');
  return root;
}

describe('GraphRendererComponent — canvas controls bridge (SAA-2857 P4-10)', () => {
  beforeEach(() => {
    graphRunLog.reset();
    graphInspection.reset();
    TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()], providers: [provideRouter([])] });
  });

  afterEach(() => {
    graphRunLog.reset();
    graphInspection.reset();
    TestBed.resetTestingModule();
  });

  it('registers its viewport controller and clears it on destroy', () => {
    const { fixture, controls } = render();

    expect(controls.connected()).toBe(true);

    fixture.destroy();
    expect(controls.connected()).toBe(false);
  });

  it('binds the canvas-wide collapse class and data attribute to the bridge state', () => {
    const { fixture, controls } = render();
    const root = canvasRoot(fixture);

    expect(root.classList).not.toContain('graph-renderer__canvas--nodes-collapsed');
    expect(root.getAttribute('data-nodes-expanded')).toBe('true');

    controls.collapseAllNodes();
    fixture.detectChanges();

    expect(root.classList).toContain('graph-renderer__canvas--nodes-collapsed');
    expect(root.getAttribute('data-nodes-expanded')).toBe('false');

    controls.expandAllNodes();
    fixture.detectChanges();

    expect(root.classList).not.toContain('graph-renderer__canvas--nodes-collapsed');
    expect(root.getAttribute('data-nodes-expanded')).toBe('true');
  });

  it('keeps the explicit zoom entry points safe without a measured viewport', async () => {
    const { component } = render();

    await expect(component.zoomCanvasIn()).resolves.toBeUndefined();
    await expect(component.zoomCanvasOut()).resolves.toBeUndefined();
    await expect(component.fitCanvasToContent()).resolves.toBeUndefined();
  });
});
