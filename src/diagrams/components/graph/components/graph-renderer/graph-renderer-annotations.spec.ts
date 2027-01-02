/**
 * @module for-angular/graph/components/graph-renderer/graph-renderer-annotations.spec
 * @summary P4-13 / UI12 evidence: the renderer overlay drives the store.
 * @description Proves the sticky-note affordances rendered over the canvas write
 * the canonical document rather than UI-only state:
 *
 * - clicking "Add note" persists a note through the document store and renders
 *   a `.graph-annotation` at its projected position;
 * - editing the textarea persists the new text;
 * - the delete button removes the note (and its element);
 * - a drag commits exactly one `annotation.move` on pointer-up;
 * - the sticky-note "..." menu toggles its own menu and opening another note's
 *   menu closes the first;
 * - every sticky-note menu row (and colour child) is disabled when the
 *   workflow cannot be edited.
 *
 * The real `ng-diagram` canvas stays unmounted under jsdom; the annotation
 * overlay and note button render from the real template.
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
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { GraphWorkflowValidateClient } from '../../validation';
import { GRAPH_DEV_MODE } from '../../tokens/graph-configuration.tokens';
import { graphRunLog } from '../../execution/GraphRunLogStore';
import { graphInspection } from '../../execution/GraphInspectionStore';
import { GraphEngineCapabilityStore } from '../../capabilities';
import type { IContextMenuItem } from '@decaf-ts/for-angular';
import { type GraphCanvasAnnotation, graphWorkflowAnnotationsOf } from '../../document/GraphCanvasAnnotations';

@graph('saa-2866-annotations-workflow', {
  kind: 'workflow',
  nodes: [],
  relations: [],
  metadata: { title: 'Annotations workflow' },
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

function documentWith(inputs: GraphWorkflowPortInstance[]): GraphWorkflowDocument {
  return {
    id: 'saa-2866-annotations-doc',
    name: 'SAA-2866 annotations document',
    inputs,
    outputs: [],
    nodes: [],
    edges: [],
  };
}

interface Rendered {
  fixture: ComponentFixture<GraphRendererComponent>;
  component: GraphRendererComponent;
  documentStore: GraphWorkflowDocumentStore;
}

/** Renders the real template with a real editable document store. */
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

  const capabilityStore = TestBed.inject(GraphEngineCapabilityStore);
  capabilityStore.setManifest({
    engines: [
      {
        engineId: 'engine-a',
        displayName: 'Engine A',
        local: true,
        pinnedEngineVersion: '1.0.0',
        capabilities: [{ feature: 'workflowUpdate', verdict: 'SUPPORTED' }],
      },
    ],
    defaultEngineId: 'engine-a',
  });
  capabilityStore.setStatus('ready');

  const fixture = TestBed.createComponent(GraphRendererComponent);
  fixture.componentRef.setInput('graphRoot', TestWorkflow);
  (fixture.componentInstance as unknown as { catalogService: unknown }).catalogService = null;
  fixture.detectChanges();

  return { fixture, component: fixture.componentInstance, documentStore };
}

function noteButton(fixture: ComponentFixture<GraphRendererComponent>): HTMLButtonElement {
  const button = fixture.nativeElement.querySelector(
    'ngx-decaf-graph-canvas-rail button[aria-label="Add sticky note"]'
  ) as HTMLButtonElement | null;
  if (!button) throw new Error('sticky-note button was not rendered');
  return button;
}

function annotationElements(fixture: ComponentFixture<GraphRendererComponent>): HTMLElement[] {
  return Array.from(fixture.nativeElement.querySelectorAll('.graph-annotation')) as HTMLElement[];
}

function pointerDownEvent(clientX: number, clientY: number): PointerEvent {
  return {
    button: 0,
    clientX,
    clientY,
    preventDefault: () => undefined,
    stopPropagation: () => undefined,
  } as unknown as PointerEvent;
}

describe('GraphRendererComponent — sticky-note overlay (P4-13 / UI12)', () => {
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

  it('adds a note through the store and renders a .graph-annotation', () => {
    const { fixture, documentStore } = render();
    expect(annotationElements(fixture)).toHaveLength(0);

    noteButton(fixture).click();
    fixture.detectChanges();

    const annotations = graphWorkflowAnnotationsOf(documentStore.document());
    expect(annotations).toHaveLength(1);
    expect(annotations[0]).toMatchObject({
      type: 'sticky-note',
      text: '',
      size: { width: 240, height: 150 },
    });
    expect(annotationElements(fixture)).toHaveLength(1);
  });

  it('persists edited text through the store', () => {
    const { fixture, documentStore } = render();
    noteButton(fixture).click();
    fixture.detectChanges();

    const textarea = fixture.nativeElement.querySelector('.graph-annotation__text') as HTMLTextAreaElement;
    expect(textarea).not.toBeNull();

    textarea.value = 'Remember to validate the branch conditions';
    textarea.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(graphWorkflowAnnotationsOf(documentStore.document())[0].text).toBe(
      'Remember to validate the branch conditions'
    );
  });

  it('deletes the note through the store', () => {
    const { fixture, documentStore } = render();
    noteButton(fixture).click();
    fixture.detectChanges();

    const remove = fixture.nativeElement.querySelector('.graph-annotation__delete') as HTMLButtonElement;
    remove.click();
    fixture.detectChanges();

    expect(graphWorkflowAnnotationsOf(documentStore.document())).toHaveLength(0);
    expect(annotationElements(fixture)).toHaveLength(0);
  });

  it('commits exactly one annotation.move on drag pointer-up', () => {
    const { fixture, component, documentStore } = render();
    noteButton(fixture).click();
    fixture.detectChanges();

    const [annotation] = graphWorkflowAnnotationsOf(documentStore.document());
    const origin = { ...annotation.position };
    const moveSpy = vi.spyOn(documentStore, 'moveAnnotation');

    component.onAnnotationPointerDown(pointerDownEvent(100, 100), annotation as GraphCanvasAnnotation);
    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 130, clientY: 145 }));
    document.dispatchEvent(new MouseEvent('pointerup'));
    fixture.detectChanges();

    expect(moveSpy).toHaveBeenCalledTimes(1);
    expect(moveSpy).toHaveBeenCalledWith(annotation.id, {
      x: origin.x + 30,
      y: origin.y + 45,
    });
    expect(graphWorkflowAnnotationsOf(documentStore.document())[0].position).toEqual({
      x: origin.x + 30,
      y: origin.y + 45,
    });
  });

  it('does not mutate the document while editing is not supported', () => {
    const { fixture, documentStore } = render();
    // Flip the store's capability after render so the note button is disabled.
    TestBed.inject(GraphEngineCapabilityStore).setManifest({
      engines: [
        {
          engineId: 'engine-a',
          displayName: 'Engine A',
          local: true,
          pinnedEngineVersion: '1.0.0',
          capabilities: [{ feature: 'workflowUpdate', verdict: 'NOT_SUPPORTED' }],
        },
      ],
      defaultEngineId: 'engine-a',
    });
    fixture.detectChanges();

    const button = noteButton(fixture);
    expect(button.disabled).toBe(true);
    button.click();
    fixture.detectChanges();

    expect(graphWorkflowAnnotationsOf(documentStore.document())).toHaveLength(0);
  });

  it('toggles its own "..." menu and closes the previous note menu when another opens', () => {
    const { fixture } = render();
    noteButton(fixture).click();
    fixture.detectChanges();
    noteButton(fixture).click();
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(annotationElements(fixture)).toHaveLength(2);
    const menus = Array.from(host.querySelectorAll<HTMLButtonElement>('.graph-annotation__menu'));
    expect(menus).toHaveLength(2);

    menus[0].click();
    fixture.detectChanges();
    expect(menus[0].getAttribute('aria-expanded')).toBe('true');
    expect(menus[1].getAttribute('aria-expanded')).toBe('false');

    menus[0].click();
    fixture.detectChanges();
    expect(menus[0].getAttribute('aria-expanded')).toBe('false');
    expect(menus[1].getAttribute('aria-expanded')).toBe('false');

    menus[0].click();
    fixture.detectChanges();
    expect(menus[0].getAttribute('aria-expanded')).toBe('true');
    menus[1].click();
    fixture.detectChanges();
    expect(menus[0].getAttribute('aria-expanded')).toBe('false');
    expect(menus[1].getAttribute('aria-expanded')).toBe('true');
  });

  it('disables every sticky-note menu row while the document is read-only', async () => {
    const { fixture, component, documentStore } = render();
    noteButton(fixture).click();
    fixture.detectChanges();
    const [annotation] = graphWorkflowAnnotationsOf(documentStore.document());

    TestBed.inject(GraphEngineCapabilityStore).setManifest({
      engines: [
        {
          engineId: 'engine-a',
          displayName: 'Engine A',
          local: true,
          pinnedEngineVersion: '1.0.0',
          capabilities: [{ feature: 'workflowUpdate', verdict: 'NOT_SUPPORTED' }],
        },
      ],
      defaultEngineId: 'engine-a',
    });
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('.graph-annotation__menu')).toBeNull();
    const header = host.querySelector('.graph-annotation__header') as HTMLElement;
    header.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 40, clientY: 40 }));
    fixture.detectChanges();
    await Promise.resolve();
    fixture.detectChanges();

    const colorRow = host.querySelector<HTMLButtonElement>('[data-row="color"]');
    const deleteRow = host.querySelector<HTMLButtonElement>('[data-row="delete"]');
    expect(colorRow).not.toBeNull();
    expect(deleteRow).not.toBeNull();
    expect(colorRow?.disabled).toBe(true);
    expect(deleteRow?.disabled).toBe(true);

    const items = (
      component as unknown as { annotationMenuItems(annotation: GraphCanvasAnnotation): readonly IContextMenuItem[] }
    ).annotationMenuItems(annotation);
    expect(items.every((item) => item.disabled === true)).toBe(true);
    const colorChildren = items.find((item) => item.id === 'color')?.children ?? [];
    expect(colorChildren.length).toBeGreaterThan(0);
    expect(colorChildren.every((item) => item.disabled === true)).toBe(true);
  });
});
