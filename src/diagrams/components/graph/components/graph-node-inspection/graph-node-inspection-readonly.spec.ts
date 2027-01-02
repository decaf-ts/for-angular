/**
 * @module for-angular/graph/components/graph-node-inspection/graph-node-inspection-readonly.spec
 * @summary SAA-2602 (P1-13) — node-inspection disabled-editing contract.
 * @description Proves the inspector dock reads the selected engine's
 * `workflowUpdate` verdict through the real capability facade:
 *
 * - with `workflowUpdate` NOT_SUPPORTED the Parameters pane renders the
 *   `[data-node-readonly]` notice instead of the inline/boundary editor, the
 *   footer Delete/Disable actions are absent, and `toggleDisabled`/`deleteNode`
 *   no-op without touching the document;
 * - with `workflowUpdate` SUPPORTED the inline editor and footer actions render
 *   and the same handlers write the canonical document.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { NgDiagramModelService } from 'ng-diagram';

import { GraphNodeInspectionComponent } from './graph-node-inspection.component';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { graphInspection } from '../../execution/GraphInspectionStore';
import { GraphEngineCapabilityStore, type GraphEngineFeature } from '../../capabilities';

const NODE_ID = 'code-1';

const NODES = [
  {
    id: NODE_ID,
    position: { x: 0, y: 0 },
    type: 'core.utility.code',
    data: {
      title: 'Code',
      kind: 'core.utility.code',
      sourceClass: 'CodeGraphNode',
      ports: [],
    },
  },
];

/** A minimal canonical document holding one member (non-boundary) node. */
function documentOf() {
  return {
    id: 'saa-2602-inspection-readonly',
    name: 'Inspection read-only workflow',
    inputs: [],
    outputs: [],
    nodes: [
      {
        id: NODE_ID,
        kind: 'core.utility.code',
        label: 'Code',
        parameters: {},
      },
    ],
    edges: [],
  } as never;
}

interface Rendered {
  fixture: ComponentFixture<GraphNodeInspectionComponent>;
  documentStore: GraphWorkflowDocumentStore;
}

/** Mounts the inspector dock with the selected engine's capability rows. */
function render(capabilities: GraphEngineFeature[]): Rendered {
  TestBed.configureTestingModule({
    imports: [TranslateModule.forRoot()],
    providers: [provideRouter([]), { provide: NgDiagramModelService, useValue: { nodes: () => NODES } }],
  });

  TestBed.inject(GraphEngineCapabilityStore).setManifest({
    engines: [
      {
        engineId: 'engine-a',
        displayName: 'Engine A',
        local: true,
        pinnedEngineVersion: '1.0.0',
        capabilities,
      },
    ],
    defaultEngineId: 'engine-a',
  });
  TestBed.inject(GraphEngineCapabilityStore).setStatus('ready');

  const documentStore = TestBed.inject(GraphWorkflowDocumentStore);
  documentStore.initialize(documentOf());

  const fixture = TestBed.createComponent(GraphNodeInspectionComponent);
  fixture.componentRef.setInput('runState', 'idle');
  fixture.detectChanges();

  return { fixture, documentStore };
}

/** Invokes a protected handler the template would normally call. */
function invoke(component: GraphNodeInspectionComponent, handler: 'toggleDisabled' | 'deleteNode'): void {
  (component as unknown as Record<string, () => void>)[handler]();
}

function storedDisabled(store: GraphWorkflowDocumentStore): boolean | undefined {
  return store.document()?.nodes.find((node) => node.id === NODE_ID)?.disabled;
}

describe('GraphNodeInspectionComponent — capability-gated editing (SAA-2602 P1-13)', () => {
  beforeEach(() => {
    graphInspection.reset();
  });

  afterEach(() => {
    graphInspection.reset();
    TestBed.resetTestingModule();
  });

  describe('workflowUpdate NOT_SUPPORTED', () => {
    const blocked = () => render([{ feature: 'workflowUpdate', verdict: 'NOT_SUPPORTED' }]);

    beforeEach(() => {
      graphInspection.open(NODE_ID);
    });

    it('renders the read-only notice instead of the inline/boundary editor', () => {
      const { fixture } = blocked();
      const host = fixture.nativeElement as HTMLElement;

      expect(host.querySelector('[data-node-readonly]')).not.toBeNull();
      expect(host.querySelector('ngx-decaf-graph-node-inline-editor')).toBeNull();
      expect(host.querySelector('ngx-decaf-graph-workflow-input-editor')).toBeNull();
    });

    it('hides the footer Delete/Disable actions', () => {
      const { fixture } = blocked();
      const host = fixture.nativeElement as HTMLElement;

      expect(host.querySelector('.graph-node-inspection__footer-actions')).toBeNull();
      expect(host.querySelector('[data-node-disable-toggle]')).toBeNull();
      expect(host.querySelector('button.graph-node-inspection__delete')).toBeNull();
    });

    it('no-ops toggleDisabled and leaves the node unchanged', () => {
      const { fixture, documentStore } = blocked();

      invoke(fixture.componentInstance, 'toggleDisabled');

      expect(documentStore.document()?.nodes.find((node) => node.id === NODE_ID)).toBeDefined();
      expect(storedDisabled(documentStore)).toBeUndefined();
    });

    it('no-ops deleteNode and keeps the node in the document', () => {
      const { fixture, documentStore } = blocked();

      invoke(fixture.componentInstance, 'deleteNode');

      expect(documentStore.document()?.nodes.some((node) => node.id === NODE_ID)).toBe(true);
    });
  });

  describe('workflowUpdate SUPPORTED', () => {
    const allowed = () => render([{ feature: 'workflowUpdate', verdict: 'SUPPORTED' }]);

    beforeEach(() => {
      graphInspection.open(NODE_ID);
    });

    it('renders the inline editor instead of the read-only notice', () => {
      const { fixture } = allowed();
      const host = fixture.nativeElement as HTMLElement;

      expect(host.querySelector('[data-node-readonly]')).toBeNull();
      expect(host.querySelector('ngx-decaf-graph-node-inline-editor')).not.toBeNull();
    });

    it('renders the footer Delete/Disable actions', () => {
      const { fixture } = allowed();
      const host = fixture.nativeElement as HTMLElement;

      expect(host.querySelector('.graph-node-inspection__footer-actions')).not.toBeNull();
      expect(host.querySelector('[data-node-disable-toggle]')).not.toBeNull();
      expect(host.querySelector('button.graph-node-inspection__delete')).not.toBeNull();
    });

    it('toggleDisabled writes the canonical disabled flag', () => {
      const { fixture, documentStore } = allowed();

      invoke(fixture.componentInstance, 'toggleDisabled');

      expect(storedDisabled(documentStore)).toBe(true);
    });

    it('deleteNode removes the member node', () => {
      const { fixture, documentStore } = allowed();

      invoke(fixture.componentInstance, 'deleteNode');

      expect(documentStore.document()?.nodes.some((node) => node.id === NODE_ID)).toBe(false);
    });
  });

  describe('workflowUpdate undeclared (fail open)', () => {
    beforeEach(() => {
      graphInspection.open(NODE_ID);
    });

    it('keeps the editor and footer actions available', () => {
      const { fixture } = render([{ feature: 'workflowRun', verdict: 'SUPPORTED' }]);
      const host = fixture.nativeElement as HTMLElement;

      expect(host.querySelector('[data-node-readonly]')).toBeNull();
      expect(host.querySelector('ngx-decaf-graph-node-inline-editor')).not.toBeNull();
      expect(host.querySelector('.graph-node-inspection__footer-actions')).not.toBeNull();
    });
  });
});
