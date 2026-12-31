/**
 * @module for-angular/graph/components/graph-node-template/graph-node-template.disable.spec
 * @summary SAA-2600 (UI2/P1-11) canvas Disable toggle and status-pill rendering.
 * @description Proves the canvas node face toggles the document-carried
 * `disabled` flag through `GraphWorkflowDocumentStore.updateNode` (never a local
 * flag), reflects it on the node face (button `aria-pressed` + disabled class),
 * and renders the non-idle status pill (running / pinned) from the run state and
 * the canonical pin state.
 */
import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { ModalController } from '@ionic/angular';
import { NgDiagramModelService, NgDiagramService } from 'ng-diagram';
import type { GraphWorkflowDocument } from '@decaf-ts/as-graph/shared';

import { GraphNodeTemplateComponent } from './graph-node-template.component';
import { GraphNodeCatalogService } from '../../catalog/GraphNodeCatalogService';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { graphExecutionState } from '../../execution/GraphExecutionStateService';

const NODE_ID = 'node-1';

/** A compact node face payload the template can render. */
function nodeFace(): Record<string, unknown> {
  return {
    id: NODE_ID,
    data: {
      title: 'Code',
      description: 'Runs a JavaScript snippet',
      kind: 'core.utility.code',
      category: 'Utility',
      sourceClass: 'CodeGraphNode',
      labels: [],
      pinnable: true,
      ports: [],
    },
  };
}

function documentOf(nodeExtra: Record<string, unknown> = {}): GraphWorkflowDocument {
  return {
    id: 'wf-disable',
    name: 'Disable workflow',
    inputs: [],
    outputs: [],
    nodes: [
      {
        id: NODE_ID,
        kind: 'core.utility.code',
        label: 'Code',
        parameters: {},
        ...nodeExtra,
      },
    ],
    edges: [],
  } as GraphWorkflowDocument;
}

interface Rendered {
  fixture: ComponentFixture<GraphNodeTemplateComponent>;
  store: GraphWorkflowDocumentStore;
}

/** Mounts the real node face against a seeded canonical document store. */
function render(nodeExtra: Record<string, unknown> = {}): Rendered {
  const store = new GraphWorkflowDocumentStore();
  store.initialize(documentOf(nodeExtra));
  TestBed.configureTestingModule({
    imports: [TranslateModule.forRoot()],
    providers: [
      { provide: GraphWorkflowDocumentStore, useValue: store },
      {
        provide: NgDiagramModelService,
        useValue: {
          nodes: () => [],
          edges: () => [],
          metadata: () => ({ viewport: { scale: 1 } }),
        },
      },
      {
        provide: NgDiagramService,
        useValue: {
          actionState: () => ({ linking: null }),
          config: () => ({
            resize: {
              defaultResizable: false,
              allowResizeBelowChildrenBounds: true,
              getMinNodeSize: () => ({ width: 20, height: 20 }),
            },
          }),
          isInitialized: () => false,
        },
      },
      { provide: ModalController, useValue: { create: vi.fn() } },
      {
        provide: GraphNodeCatalogService,
        useValue: {
          status: () => 'ready',
          failure: () => null,
          manifests: () => [],
          get: () => ({ parameters: [], display: { width: 160, height: 104 } }),
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(GraphNodeTemplateComponent);
  fixture.componentRef.setInput('node', nodeFace() as never);
  fixture.detectChanges();
  return { fixture, store };
}

function storedDisabled(store: GraphWorkflowDocumentStore): boolean | undefined {
  return store.document()?.nodes.find((node) => node.id === NODE_ID)?.disabled;
}

function disableButton(fixture: ComponentFixture<GraphNodeTemplateComponent>): HTMLButtonElement {
  const button = (fixture.nativeElement as HTMLElement).querySelector(
    '.graph-node__btn--disable'
  ) as HTMLButtonElement | null;
  expect(button).not.toBeNull();
  return button as HTMLButtonElement;
}

describe('GraphNodeTemplateComponent — canvas disable toggle & status pill (UI2/P1-11)', () => {
  afterEach(() => {
    graphExecutionState.reset();
    TestBed.resetTestingModule();
  });

  it('starts enabled and writes {disabled:true} through the document on the first toggle', () => {
    const { fixture, store } = render();
    const button = disableButton(fixture);

    expect(fixture.componentInstance.isDisabled()).toBe(false);
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(storedDisabled(store)).toBeUndefined();

    button.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.isDisabled()).toBe(true);
    expect(storedDisabled(store)).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(
      (fixture.nativeElement as HTMLElement)
        .querySelector('article.graph-node')
        ?.classList.contains('graph-node--disabled')
    ).toBe(true);
  });

  it('writes {disabled:false} through the document on the second toggle', () => {
    const { fixture, store } = render({ disabled: true });
    const button = disableButton(fixture);

    expect(fixture.componentInstance.isDisabled()).toBe(true);
    expect(storedDisabled(store)).toBe(true);

    button.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.isDisabled()).toBe(false);
    expect(storedDisabled(store)).toBe(false);
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });

  it('honours a document-carried disabled flag on mount (never local state)', () => {
    const { fixture } = render({ disabled: true });

    expect(fixture.componentInstance.isDisabled()).toBe(true);
    expect(disableButton(fixture).getAttribute('aria-pressed')).toBe('true');
  });

  it('renders the running status pill from the run-state store', () => {
    graphExecutionState.setNodeState(NODE_ID, { status: 'running' } as never);
    const { fixture } = render();
    fixture.detectChanges();

    const pill = (fixture.nativeElement as HTMLElement).querySelector('.graph-node__status') as HTMLElement | null;
    expect(pill).not.toBeNull();
    expect(pill?.getAttribute('data-status')).toBe('running');
    expect(pill?.textContent?.trim()).toBe('Running');
  });

  it('renders the pinned status pill from the canonical pin state', () => {
    const { fixture } = render({
      pinned: { parameters: {}, pinnedAt: '2026-12-05T00:00:00.000Z' },
    });
    fixture.detectChanges();

    const pill = (fixture.nativeElement as HTMLElement).querySelector('.graph-node__status') as HTMLElement | null;
    expect(pill).not.toBeNull();
    expect(pill?.getAttribute('data-status')).toBe('pinned');
    expect(pill?.textContent?.trim()).toBe('Pinned');
  });

  it('does not render a status pill while the node is idle', () => {
    const { fixture } = render();

    expect((fixture.nativeElement as HTMLElement).querySelector('.graph-node__status')).toBeNull();
  });
});
