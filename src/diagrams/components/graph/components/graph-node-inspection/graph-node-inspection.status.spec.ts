/**
 * @module for-angular/graph/components/graph-node-inspection/graph-node-inspection.status.spec
 * @summary SAA-2600 (UI2/P1-11) inspector status pill and sticky-footer disable toggle.
 * @description Proves the inspector dock renders the status pill for the
 * idle/success/pinned/error/skipped states from the run state and the canonical
 * pin state, that the footer Disable/Enable toggle writes the document-carried
 * `disabled` flag through `GraphWorkflowDocumentStore.updateNode`, and that the
 * inline edit save forwards `disabled`.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgDiagramModelService } from 'ng-diagram';
import { GraphVisualState, type GraphNodeInspectionPayload } from '@decaf-ts/as-graph/shared';

import { GraphNodeInspectionComponent } from './graph-node-inspection.component';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { graphInspection } from '../../execution/GraphInspectionStore';
import type { GraphNodeEditResult } from '../graph-node-edit-modal/graph-node-edit-modal.component';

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

interface Rendered {
  fixture: ComponentFixture<GraphNodeInspectionComponent>;
  store: GraphWorkflowDocumentStore;
}

function documentOf(nodeExtra: Record<string, unknown> = {}) {
  return {
    id: 'wf-inspection-status',
    name: 'Inspection status workflow',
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
  } as never;
}

/** Mounts the inspector dock against a seeded canonical document store. */
function render(
  runState: 'idle' | 'pending' | 'ready' | 'failed' = 'idle',
  nodeExtra: Record<string, unknown> = {}
): Rendered {
  TestBed.configureTestingModule({
    providers: [{ provide: NgDiagramModelService, useValue: { nodes: () => NODES } }],
  });
  const store = TestBed.inject(GraphWorkflowDocumentStore);
  store.initialize(documentOf(nodeExtra));
  const fixture = TestBed.createComponent(GraphNodeInspectionComponent);
  fixture.componentRef.setInput('runState', runState);
  fixture.detectChanges();
  return { fixture, store };
}

function statusOf(fixture: ComponentFixture<GraphNodeInspectionComponent>, selector: string): string | null {
  const element = (fixture.nativeElement as HTMLElement).querySelector(selector);
  return element ? element.getAttribute('data-status') : null;
}

function storedDisabled(store: GraphWorkflowDocumentStore): boolean | undefined {
  return store.document()?.nodes.find((node) => node.id === NODE_ID)?.disabled;
}

describe('GraphNodeInspectionComponent — status pill & disable toggle (UI2/P1-11)', () => {
  beforeEach(() => {
    graphInspection.reset();
  });

  afterEach(() => {
    graphInspection.reset();
    TestBed.resetTestingModule();
  });

  it('renders the idle pill for an unpinned, not-run node', () => {
    graphInspection.open(NODE_ID);
    const { fixture } = render('idle');

    expect(statusOf(fixture, '.graph-node-inspection__badge')).toBe('idle');
    expect(statusOf(fixture, '.graph-node-inspection__status')).toBe('idle');
  });

  it('renders the success pill for a succeeded run', () => {
    graphInspection.open(NODE_ID);
    const { fixture } = render('ready');

    expect(statusOf(fixture, '.graph-node-inspection__badge')).toBe('success');
    expect(statusOf(fixture, '.graph-node-inspection__status')).toBe('success');
  });

  it('renders the pinned pill from the canonical pin state', () => {
    graphInspection.open(NODE_ID);
    const { fixture } = render('idle', {
      pinned: { parameters: {}, pinnedAt: '2026-12-05T00:00:00.000Z' },
    });

    expect(statusOf(fixture, '.graph-node-inspection__badge')).toBe('pinned');
    expect(statusOf(fixture, '.graph-node-inspection__status')).toBe('pinned');
  });

  it('renders the error pill for a failed run', () => {
    graphInspection.open(NODE_ID);
    const { fixture } = render('failed');

    expect(statusOf(fixture, '.graph-node-inspection__badge')).toBe('error');
    expect(statusOf(fixture, '.graph-node-inspection__status')).toBe('error');
  });

  it('renders the skipped pill from a skipped run payload', () => {
    const payload: GraphNodeInspectionPayload = {
      runId: 'run-skip',
      workflowId: 'wf-inspection-status',
      nodeId: NODE_ID,
      state: GraphVisualState.SKIPPED,
      inputs: {},
    };
    graphInspection.set(payload);
    graphInspection.open(NODE_ID);
    const { fixture } = render('ready');

    expect(statusOf(fixture, '.graph-node-inspection__badge')).toBe('skipped');
    expect(statusOf(fixture, '.graph-node-inspection__status')).toBe('skipped');
  });

  it('writes {disabled:true} then {disabled:false} through the footer toggle', () => {
    graphInspection.open(NODE_ID);
    const { fixture, store } = render('idle');
    const button = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-node-disable-toggle]'
    ) as HTMLButtonElement | null;

    expect(button).not.toBeNull();
    expect(storedDisabled(store)).toBeUndefined();

    (button as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(storedDisabled(store)).toBe(true);
    expect((button as HTMLButtonElement).getAttribute('aria-pressed')).toBe('true');

    (button as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(storedDisabled(store)).toBe(false);
    expect((button as HTMLButtonElement).getAttribute('aria-pressed')).toBe('false');
  });

  it('honours a document-carried disabled flag on mount (footer label + aria-pressed)', () => {
    graphInspection.open(NODE_ID);
    const { fixture } = render('idle', { disabled: true });
    const button = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-node-disable-toggle]'
    ) as HTMLButtonElement | null;

    expect(button?.getAttribute('aria-pressed')).toBe('true');
    expect(button?.textContent).toContain('Enable node');
  });

  it('forwards disabled from the inline edit save into the canonical document', () => {
    graphInspection.open(NODE_ID);
    const { fixture, store } = render('idle');

    (
      fixture.componentInstance as unknown as {
        onInlineSave(result: GraphNodeEditResult): void;
      }
    ).onInlineSave({
      nodeId: NODE_ID,
      inputBindings: {},
      outputBindings: {},
      parameters: {},
      disabled: true,
    });

    expect(storedDisabled(store)).toBe(true);
  });
});
