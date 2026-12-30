/**
 * @module for-angular/graph/components/graph-renderer/graph-renderer-capabilities.spec
 * @summary SAA-2602 (P1-13) — renderer capability gating and failure banner.
 * @description Proves the real renderer template and the real capability facade
 * (fed through the root {@link GraphEngineCapabilityStore}) drive the
 * disabled-editing contract:
 *
 * - with `workflowUpdate` NOT_SUPPORTED the `+ Add node` button is disabled and
 *   carries the read-only title, and `openPalette('nodes')` / `addNode` never
 *   mutate the document;
 * - with `workflowUpdate` SUPPORTED (or undeclared) the palette still opens and
 *   `addNode` adds a node;
 * - a degraded/failed capability load renders the `[data-capability-failure]`
 *   banner carrying `backend-down` or `malformed-response`.
 *
 * The real `ng-diagram` canvas stays un-mounted because the document store owns
 * the canvas; the palette control and banner render from the real template.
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
import {
  GraphEngineCapabilityService,
  GraphEngineCapabilityStore,
  type GraphEngineCapabilityFailure,
  type GraphEngineCapabilityManifest,
  type GraphEngineFeature,
} from '../../capabilities';
import type { GraphPaletteEntry } from '../../utils';

/** Minimal decorated workflow root (its inputs never drive these assertions). */
@graph('saa-2602-capabilities-workflow', {
  kind: 'workflow',
  nodes: [],
  relations: [],
  metadata: { title: 'Capability gating workflow' },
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

/** The palette entry used to attempt a node add. */
const ENTRY = {
  title: 'Utility Log',
  kind: 'core.flow.log',
  manifest: {
    kind: 'core.flow.log',
    inputs: [{ id: 'value' }],
    outputs: [{ id: 'value' }],
  },
} as unknown as GraphPaletteEntry;

/** Builds a minimal canonical document owning the given input ports. */
function documentWith(inputs: GraphWorkflowPortInstance[]): GraphWorkflowDocument {
  return {
    id: 'saa-2602-capabilities-doc',
    name: 'SAA-2602 capability gating document',
    inputs,
    outputs: [],
    nodes: [],
    edges: [],
  };
}

/** A manifest whose only engine declares the supplied capability rows. */
function manifestWith(capabilities: GraphEngineFeature[]): GraphEngineCapabilityManifest {
  return {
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
  };
}

interface RenderOptions {
  capabilities?: GraphEngineFeature[];
  status?: 'degraded' | 'failed';
  failure?: GraphEngineCapabilityFailure;
}

interface Rendered {
  fixture: ComponentFixture<GraphRendererComponent>;
  component: GraphRendererComponent;
  documentStore: GraphWorkflowDocumentStore;
}

/** Renders the real template against a real document store + capability store. */
function render(options: RenderOptions = {}): Rendered {
  const documentStore = new GraphWorkflowDocumentStore();
  documentStore.initialize(documentWith(DEFAULT_INPUTS));

  TestBed.configureTestingModule({
    imports: [TranslateModule.forRoot()],
    providers: [
      { provide: GraphWorkflowDocumentStore, useValue: documentStore },
      { provide: GraphWorkflowValidateClient, useValue: null },
      { provide: GRAPH_DEV_MODE, useValue: false },
    ],
  });

  if (options.capabilities) {
    const capabilityStore = TestBed.inject(GraphEngineCapabilityStore);
    capabilityStore.setManifest(manifestWith(options.capabilities));
    capabilityStore.setStatus('ready');
  }
  if (options.status) {
    TestBed.inject(GraphEngineCapabilityStore).setStatus(options.status, options.failure ?? null);
  }

  const fixture = TestBed.createComponent(GraphRendererComponent);
  fixture.componentRef.setInput('graphRoot', TestWorkflow);
  (fixture.componentInstance as unknown as { catalogService: unknown }).catalogService = null;
  fixture.detectChanges();

  return {
    fixture,
    component: fixture.componentInstance,
    documentStore,
  };
}

/** The add-node palette button of the real template. */
function addNodeButton(fixture: ComponentFixture<GraphRendererComponent>): HTMLButtonElement {
  const button = fixture.nativeElement.querySelector('button.graph-renderer__palette-btn') as HTMLButtonElement | null;
  if (!button) throw new Error('add-node palette button was not rendered');
  return button;
}

describe('GraphRendererComponent — capability-gated editing (SAA-2602 P1-13)', () => {
  beforeEach(() => {
    graphRunLog.reset();
    graphInspection.reset();
    TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()] });
  });

  afterEach(() => {
    graphRunLog.reset();
    graphInspection.reset();
    TestBed.resetTestingModule();
  });

  describe('workflowUpdate NOT_SUPPORTED', () => {
    const blocked = () =>
      render({
        capabilities: [{ feature: 'workflowUpdate', verdict: 'NOT_SUPPORTED' }],
      });

    it('disables the + Add node button and gives it the read-only title', () => {
      const { fixture } = blocked();
      const button = addNodeButton(fixture);

      expect(button.disabled).toBe(true);
      expect(button.getAttribute('aria-disabled')).toBe('true');
      expect(button.getAttribute('title')).toBe('The selected engine does not support editing workflows.');
    });

    it('does not open the node palette when the disabled button is clicked', () => {
      const { fixture, component } = blocked();

      addNodeButton(fixture).click();
      fixture.detectChanges();

      expect(component.paletteOpen()).toBe(false);
    });

    it('no-ops openPalette("nodes") and leaves the palette closed', () => {
      const { component } = blocked();

      component.openPalette('nodes');

      expect(component.paletteOpen()).toBe(false);
    });

    it('no-ops addNode and never mutates the document', () => {
      const { component, documentStore } = blocked();
      const before = documentStore.document()?.nodes.length ?? 0;

      const added = component.addNode(ENTRY);

      expect(added).toBeNull();
      expect(documentStore.document()?.nodes.length).toBe(before);
    });

    it('keeps command-palette mode openable (only node authoring is blocked)', () => {
      const { component } = blocked();

      component.openPalette('commands');

      expect(component.paletteOpen()).toBe(true);
    });
  });

  describe('workflowUpdate SUPPORTED or undeclared', () => {
    it('enables the button and opens the palette when SUPPORTED', () => {
      const { fixture, component } = render({
        capabilities: [{ feature: 'workflowUpdate', verdict: 'SUPPORTED' }],
      });
      const button = addNodeButton(fixture);

      expect(button.disabled).toBe(false);
      expect(button.getAttribute('aria-disabled')).toBe('false');
      expect(button.getAttribute('title')).toBe('');

      component.openPalette('nodes');
      expect(component.paletteOpen()).toBe(true);
    });

    it('adds a node when SUPPORTED', () => {
      const { component, documentStore } = render({
        capabilities: [{ feature: 'workflowUpdate', verdict: 'SUPPORTED' }],
      });
      const before = documentStore.document()?.nodes.length ?? 0;

      const added = component.addNode(ENTRY);

      expect(added?.id).toBeTruthy();
      expect(documentStore.document()?.nodes.length).toBe(before + 1);
    });

    it('keeps the palette usable when workflowUpdate is undeclared (fail open)', () => {
      const { fixture, component, documentStore } = render({
        capabilities: [{ feature: 'workflowRun', verdict: 'SUPPORTED' }],
      });
      const button = addNodeButton(fixture);
      const before = documentStore.document()?.nodes.length ?? 0;

      expect(button.disabled).toBe(false);
      expect(button.getAttribute('title')).toBe('');
      expect(component.addNode(ENTRY)?.id).toBeTruthy();
      expect(documentStore.document()?.nodes.length).toBe(before + 1);
    });
  });

  describe('capability failure banner', () => {
    it('renders the backend-down banner from a failed capability load', () => {
      const { fixture } = render({
        status: 'failed',
        failure: { kind: 'backend-down', message: 'capability endpoint offline' },
      });
      const banner = fixture.nativeElement.querySelector('[data-capability-failure]') as HTMLElement | null;

      expect(banner).not.toBeNull();
      expect(banner?.getAttribute('data-capability-failure')).toBe('backend-down');
      expect(banner?.textContent).toContain('Engine capabilities are unavailable');
      expect(banner?.textContent).toContain('capability endpoint offline');
    });

    it('renders the malformed-response banner from a degraded capability load', () => {
      const { fixture } = render({
        status: 'degraded',
        failure: {
          kind: 'malformed-response',
          message: 'manifest is out of contract',
        },
      });
      const banner = fixture.nativeElement.querySelector('[data-capability-failure]') as HTMLElement | null;

      expect(banner).not.toBeNull();
      expect(banner?.getAttribute('data-capability-failure')).toBe('malformed-response');
      expect(banner?.textContent).toContain('Engine capabilities could not be read');
      expect(banner?.textContent).toContain('manifest is out of contract');
    });

    it('renders no banner while the capability store is ready', () => {
      const { fixture } = render({
        capabilities: [{ feature: 'workflowUpdate', verdict: 'SUPPORTED' }],
      });

      expect(fixture.nativeElement.querySelector('[data-capability-failure]')).toBeNull();
    });
  });
});

describe('GraphRendererComponent — Mastra no-local-control contract (report 06 §4.2 / 09 §5 gate 9)', () => {
  /** The served Mastra manifest shape normalized to the UI contract vocabulary. */
  const MASTRA: GraphEngineFeature[] = [
    { feature: 'workflowList', verdict: 'SUPPORTED' },
    { feature: 'workflowLookup', verdict: 'SUPPORTED' },
    { feature: 'workflowCreate', verdict: 'SUPPORTED' },
    { feature: 'workflowUpdate', verdict: 'SUPPORTED' },
    { feature: 'workflowDelete', verdict: 'SUPPORTED' },
    { feature: 'workflowRun', verdict: 'SUPPORTED' },
    { feature: 'pinning', verdict: 'SUPPORTED' },
    { feature: 'testStep', verdict: 'SUPPORTED' },
    { feature: 'credentialProviders', verdict: 'EXTENSION_POINT' },
    { feature: 'workflowPersist', verdict: 'NOT_SUPPORTED' },
  ];

  beforeEach(() => {
    graphRunLog.reset();
    graphInspection.reset();
    TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()] });
  });

  afterEach(() => {
    graphRunLog.reset();
    graphInspection.reset();
    TestBed.resetTestingModule();
  });

  it('allows pin/test but never renders an enabled persistence control', () => {
    const { fixture } = render({ capabilities: MASTRA });
    const host = fixture.nativeElement as HTMLElement;
    const service = TestBed.inject(GraphEngineCapabilityService);

    expect(service.canPinNodes()).toBe(true);
    expect(service.canTestStep()).toBe(true);
    expect(service.canPersistWorkflow()).toBe(false);

    expect(addNodeButton(fixture).disabled).toBe(false);

    const persistenceLabels = /persist/i;
    const enabledPersistenceControls = Array.from(host.querySelectorAll<HTMLButtonElement>('button')).filter(
      (button) => {
        const label = [
          button.textContent ?? '',
          button.getAttribute('title') ?? '',
          button.getAttribute('aria-label') ?? '',
          button.getAttribute('data-capability') ?? '',
        ].join(' ');
        return !button.disabled && persistenceLabels.test(label);
      }
    );

    expect(enabledPersistenceControls).toEqual([]);
  });
});
