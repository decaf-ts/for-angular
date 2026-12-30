/**
 * @module for-angular/graph/components/graph-node-template/graph-node-template.actions.spec
 * @summary Canvas node action row, entry-node silhouette and "..." menu contract.
 * @description Proves the flat action row sits outside above the tile and stays
 * clickable for pinned and disabled nodes, entry nodes share the picker trigger
 * predicate and render the D silhouette, and the "..." menu toggles its own menu
 * while opening another node's menu closes the previous one.
 */
import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ModalController } from '@ionic/angular';
import { NgDiagramModelService, NgDiagramService } from 'ng-diagram';
import {
  GRAPH_DEFAULT_NODE_CORNER_RADIUS,
  GRAPH_DEFAULT_NODE_SIZE,
  type GraphWorkflowDocument,
} from '@decaf-ts/as-graph/shared';

import { GraphNodeTemplateComponent } from './graph-node-template.component';
import { GRAPH_ENTRY_NODE_LEFT_RADIUS_RATIO, graphNodeTemplateTheme } from './theme';
import { isTriggerPaletteEntry } from '../graph-renderer/graph-node-picker';
import { GraphNodeCatalogService } from '../../catalog/GraphNodeCatalogService';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { graphExecutionState } from '../../execution/GraphExecutionStateService';
import { graphInspection } from '../../execution/GraphInspectionStore';

/** A node face payload the template can render. */
function nodeFace(
  id: string,
  kind: string,
  category: string,
  size: { width: number; height: number } = { width: 160, height: 96 }
): Record<string, unknown> {
  return {
    id,
    size,
    position: { x: 0, y: 0 },
    data: {
      title: 'Node',
      description: 'Node description',
      kind,
      category,
      sourceClass: 'CodeGraphNode',
      labels: [],
      pinnable: true,
      ports: [],
    },
  };
}

function documentOf(nodes: Array<{ id: string; extra?: Record<string, unknown> }>): GraphWorkflowDocument {
  return {
    id: 'wf-node-actions',
    name: 'Node actions workflow',
    inputs: [],
    outputs: [],
    nodes: nodes.map(({ id, extra }) => ({
      id,
      kind: 'core.utility.code',
      label: id,
      parameters: {},
      ...extra,
    })),
    edges: [],
  } as GraphWorkflowDocument;
}

/** Configures the TestBed with a store carrying the given document nodes. */
function configure(nodes: Array<{ id: string; extra?: Record<string, unknown> }>): GraphWorkflowDocumentStore {
  const store = new GraphWorkflowDocumentStore();
  store.initialize(documentOf(nodes));
  TestBed.configureTestingModule({
    imports: [TranslateModule.forRoot()],
    providers: [
      provideRouter([]),
      { provide: GraphWorkflowDocumentStore, useValue: store },
      {
        provide: NgDiagramModelService,
        useValue: { nodes: () => [], edges: () => [], metadata: () => ({ viewport: { scale: 1 } }) },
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
  return store;
}

/** Mounts one node face in the configured TestBed. */
function mount(face: Record<string, unknown>): ComponentFixture<GraphNodeTemplateComponent> {
  const fixture = TestBed.createComponent(GraphNodeTemplateComponent);
  fixture.componentRef.setInput('node', face as never);
  fixture.detectChanges();
  return fixture;
}

function hostOf(fixture: ComponentFixture<GraphNodeTemplateComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function actionRow(fixture: ComponentFixture<GraphNodeTemplateComponent>): HTMLElement {
  const row = hostOf(fixture).querySelector('.graph-node__actions') as HTMLElement | null;
  if (!row) throw new Error('node action row was not rendered');
  return row;
}

function buttonOf(fixture: ComponentFixture<GraphNodeTemplateComponent>, className: string): HTMLButtonElement {
  const button = hostOf(fixture).querySelector(`button.${className}`) as HTMLButtonElement | null;
  if (!button) throw new Error(`button '${className}' was not rendered`);
  return button;
}

describe('GraphNodeTemplateComponent — action row, entry silhouette and menu contract', () => {
  afterEach(() => {
    graphExecutionState.reset();
    TestBed.resetTestingModule();
  });

  it('sits the action row outside above the tile and reveals it for pinned and disabled nodes', () => {
    expect(graphNodeTemplateTheme.actions).toContain('bottom-full');
    expect(graphNodeTemplateTheme.actions).toContain('pb-1');
    expect(graphNodeTemplateTheme.actions).not.toContain('top-full');
    expect(graphNodeTemplateTheme.actionsHidden).toContain('pointer-events-none');
    expect(graphNodeTemplateTheme.actionsHidden).toContain('opacity-0');
    expect(graphNodeTemplateTheme.actionsVisible).toContain('pointer-events-auto');
    expect(graphNodeTemplateTheme.actionsVisible).toContain('opacity-100');

    configure([
      { id: 'idle-node' },
      { id: 'pinned-node', extra: { pinned: { by: 'test' } } },
      { id: 'disabled-node', extra: { disabled: true } },
    ]);

    const idle = mount(nodeFace('idle-node', 'core.utility.code', 'Utility'));
    expect(actionRow(idle).classList.contains('pointer-events-none')).toBe(true);
    expect(actionRow(idle).classList.contains('opacity-0')).toBe(true);
    idle.destroy();

    const pinned = mount(nodeFace('pinned-node', 'core.utility.code', 'Utility'));
    expect(pinned.componentInstance.isPinned()).toBe(true);
    expect(actionRow(pinned).classList.contains('pointer-events-auto')).toBe(true);
    expect(actionRow(pinned).classList.contains('opacity-100')).toBe(true);
    expect(actionRow(pinned).classList.contains('opacity-0')).toBe(false);
    const disablePinned = buttonOf(pinned, 'graph-node__btn--disable');
    expect(disablePinned.disabled).toBe(false);
    disablePinned.click();
    pinned.detectChanges();
    expect(pinned.componentInstance.isDisabled()).toBe(true);
    pinned.destroy();

    const disabled = mount(nodeFace('disabled-node', 'core.utility.code', 'Utility'));
    expect(disabled.componentInstance.isDisabled()).toBe(true);
    expect(actionRow(disabled).classList.contains('pointer-events-auto')).toBe(true);
    expect(actionRow(disabled).classList.contains('opacity-100')).toBe(true);
    const enableDisabled = buttonOf(disabled, 'graph-node__btn--disable');
    expect(enableDisabled.disabled).toBe(false);
    enableDisabled.click();
    disabled.detectChanges();
    expect(disabled.componentInstance.isDisabled()).toBe(false);
    expect(buttonOf(disabled, 'graph-node__btn--pin').disabled).toBe(false);
  });

  it('classifies entry nodes through the shared trigger predicate and renders the D silhouette', () => {
    configure([{ id: 'trigger-node' }, { id: 'action-node' }]);

    const radius = GRAPH_DEFAULT_NODE_CORNER_RADIUS;
    const height = GRAPH_DEFAULT_NODE_SIZE;
    const left = Math.max(radius, Math.round(height * GRAPH_ENTRY_NODE_LEFT_RADIUS_RATIO));

    const trigger = mount(nodeFace('trigger-node', 'core.trigger.manual', 'Triggers'));
    expect(trigger.componentInstance.isEntryNode()).toBe(true);
    expect(isTriggerPaletteEntry({ kind: 'core.trigger.manual', category: 'Triggers' })).toBe(true);
    expect(trigger.componentInstance.nodeBorderRadius()).toBe(`${left}px ${radius}px ${radius}px ${left}px`);
    expect((hostOf(trigger).querySelector('article.graph-node') as HTMLElement).style.borderRadius).toBe(
      `${left}px ${radius}px ${radius}px ${left}px`
    );
    trigger.destroy();

    const categoryTrigger = mount(nodeFace('trigger-category', 'custom.workflow.start', 'Trigger events'));
    expect(categoryTrigger.componentInstance.isEntryNode()).toBe(true);
    categoryTrigger.destroy();

    const action = mount(nodeFace('action-node', 'core.utility.code', 'Utility'));
    expect(action.componentInstance.isEntryNode()).toBe(false);
    expect(isTriggerPaletteEntry({ kind: 'core.utility.code', category: 'Utility' })).toBe(false);
    expect(action.componentInstance.nodeBorderRadius()).toBe(`${radius}px`);
    action.destroy();

    expect(isTriggerPaletteEntry({ kind: 'graph-input-value-node' })).toBe(false);
  });

  it('toggles its own "..." menu and closes the previous node menu when another opens', () => {
    configure([{ id: 'node-a' }, { id: 'node-b' }]);
    const first = mount(nodeFace('node-a', 'core.utility.code', 'Utility'));
    const second = mount(nodeFace('node-b', 'core.utility.code', 'Utility'));
    const firstTrigger = buttonOf(first, 'graph-node__btn--menu');
    const secondTrigger = buttonOf(second, 'graph-node__btn--menu');

    expect(firstTrigger.getAttribute('aria-expanded')).toBe('false');
    expect(firstTrigger.getAttribute('aria-controls')).toBe('graph-node-menu-node-a');

    firstTrigger.click();
    first.detectChanges();
    expect(first.componentInstance.nodeMenuOpen()).toBe(true);
    expect(firstTrigger.getAttribute('aria-expanded')).toBe('true');
    expect(second.componentInstance.nodeMenuOpen()).toBe(false);

    firstTrigger.click();
    first.detectChanges();
    expect(first.componentInstance.nodeMenuOpen()).toBe(false);
    expect(firstTrigger.getAttribute('aria-expanded')).toBe('false');

    firstTrigger.click();
    first.detectChanges();
    expect(first.componentInstance.nodeMenuOpen()).toBe(true);
    secondTrigger.click();
    first.detectChanges();
    second.detectChanges();
    expect(first.componentInstance.nodeMenuOpen()).toBe(false);
    expect(second.componentInstance.nodeMenuOpen()).toBe(true);
    expect(firstTrigger.getAttribute('aria-expanded')).toBe('false');
    expect(secondTrigger.getAttribute('aria-expanded')).toBe('true');
  });
});

describe('GraphNodeTemplateComponent — double-click opens node view dialog', () => {
  afterEach(() => {
    graphExecutionState.reset();
    graphInspection.reset();
    TestBed.resetTestingModule();
  });

  it('routes the template dblclick through openEditor into graphInspection.openDialog without opening the dock', () => {
    graphInspection.reset();
    configure([{ id: 'node-a' }]);
    const fixture = mount(nodeFace('node-a', 'core.utility.code', 'Utility'));
    const tile = hostOf(fixture).querySelector('article.graph-node') as HTMLElement | null;
    expect(tile).not.toBeNull();
    const revision = graphInspection.dialogRevision();

    tile?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true }));

    expect(graphInspection.dialogNodeId()).toBe('node-a');
    expect(graphInspection.dialogRevision()).toBe(revision + 1);
    expect(graphInspection.openNodeId()).toBeNull();
  });
});
