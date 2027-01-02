import { CommonModule } from '@angular/common';
import { Component, Input, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { PortDirection, GraphVisualState } from '@decaf-ts/as-graph/shared';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { NgDiagramModelService } from 'ng-diagram';
import { GraphNodeCatalogService } from 'src/diagrams/components/graph/catalog/GraphNodeCatalogService';
import { GraphWorkflowDocumentStore } from 'src/diagrams/components/graph/document/GraphWorkflowDocumentStore';
import { graphInspection } from 'src/diagrams/components/graph/execution/GraphInspectionStore';
import { GraphEngineCapabilityStore } from 'src/diagrams/components/graph/capabilities/GraphEngineCapabilityStore';
import type {
  GraphEngineCapabilityManifest,
  GraphEngineFeatureVerdict,
} from 'src/diagrams/components/graph/capabilities/GraphEngineCapability';
import type { GraphDemoNodeData } from 'src/diagrams/components/graph/types';
import { getStoryMeta } from 'src/stories/utils/story-meta';
import {
  GraphNodeInspectionComponent,
  type GraphInspectionRunState,
} from 'src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.component';
import { GraphNodePinningService } from 'src/diagrams/components/graph/components/graph-node-inspection/graph-node-pinning.service';

const NODE_ID = 'transform';
const RUN_ID = 'run-pin-42';

const NODE_DATA: GraphDemoNodeData = {
  title: 'Transform',
  description: 'Transforms the incoming value',
  kind: 'core.utility.map',
  category: 'Utility',
  labels: ['transform'],
  sourceClass: 'MapGraphNode',
  ports: [
    {
      property: 'value',
      name: 'Value',
      label: 'Value',
      direction: PortDirection.INPUT,
      type: 'text',
      required: true,
      hidden: false,
    },
    {
      property: 'result',
      name: 'Result',
      label: 'Result',
      direction: PortDirection.OUTPUT,
      type: 'text',
      required: true,
      hidden: false,
    },
  ] as GraphDemoNodeData['ports'],
};

const NODES = [{ id: NODE_ID, position: { x: 0, y: 0 }, type: 'core.utility.map', data: NODE_DATA }];

const DOCUMENT = {
  id: 'pin-workflow',
  name: 'Pin workflow',
  inputs: [{ id: 'seed', label: 'Seed', defaultValue: 1 }],
  outputs: [],
  nodes: [{ id: NODE_ID, kind: 'core.utility.map', label: 'Transform', parameters: {} }],
  edges: [],
};

const INSPECTION_CATALOG = {
  get: () => ({
    parameters: [{ id: 'timeoutMs', label: 'Timeout (ms)', parameterType: 'textinput', value: '5000' }],
    display: { width: 160, height: 104 },
  }),
  status: () => 'ready',
  failure: () => null,
  reader: () => ({ all: () => [], get: () => undefined, resolve: () => undefined }),
};

/** Records the pin/unpin calls the control issues so the Play function asserts them. */
const PIN_CALLS: { op: 'pin' | 'unpin'; runId: string; nodeId: string }[] = [];

/** Test double for {@link GraphNodePinningService} with no network access. */
function pinningServiceMock() {
  const overrides = signal<Record<string, boolean>>({});
  const pending = signal<ReadonlySet<string>>(new Set());
  return {
    lastError: signal<string | null>(null),
    isPinned: (nodeId: string, fallback = false) => overrides()[nodeId] ?? fallback,
    isPending: (nodeId: string) => pending().has(nodeId),
    pin: async (runId: string, nodeId: string) => {
      PIN_CALLS.push({ op: 'pin', runId, nodeId });
      overrides.update((current) => ({ ...current, [nodeId]: true }));
      return true;
    },
    unpin: async (runId: string, nodeId: string) => {
      PIN_CALLS.push({ op: 'unpin', runId, nodeId });
      overrides.update((current) => ({ ...current, [nodeId]: false }));
      return false;
    },
    reset: () => {
      overrides.set({});
      pending.set(new Set());
    },
  };
}

/** Builds a one-engine manifest with the pinning verdict under test. */
function manifestOf(pinning: GraphEngineFeatureVerdict): GraphEngineCapabilityManifest {
  return {
    engines: [
      {
        engineId: 'mastra',
        displayName: 'Mastra',
        local: false,
        pinnedEngineVersion: '1.0.0',
        capabilities: [
          { feature: 'workflowUpdate', verdict: 'SUPPORTED' },
          { feature: 'testStep', verdict: 'SUPPORTED' },
          { feature: 'pinning', verdict: pinning },
        ],
      },
    ],
    defaultEngineId: 'mastra',
  };
}

@Component({
  selector: 'ngx-decaf-graph-node-pin-story-host',
  standalone: true,
  imports: [CommonModule, GraphNodeInspectionComponent],
  providers: [
    { provide: GraphNodeCatalogService, useValue: INSPECTION_CATALOG },
    { provide: GraphNodePinningService, useValue: pinningServiceMock() },
    {
      provide: NgDiagramModelService,
      useValue: {
        nodes: () => NODES,
        edges: () => [],
        metadata: () => ({ viewport: { scale: 1 } }),
      },
    },
  ],
  template: `
    <div style="height: 520px; display: flex; flex-direction: column">
      <ngx-decaf-graph-node-inspection [runState]="runState" />
    </div>
  `,
})
class GraphNodePinHostComponent implements OnInit, OnDestroy {
  @Input() runState: GraphInspectionRunState = 'ready';
  @Input() pinning: GraphEngineFeatureVerdict = 'SUPPORTED';

  private readonly documentStore = inject(GraphWorkflowDocumentStore);
  private readonly capabilityStore = inject(GraphEngineCapabilityStore);
  private readonly pinningService = inject(GraphNodePinningService);

  ngOnInit(): void {
    PIN_CALLS.length = 0;
    this.pinningService.reset();
    this.capabilityStore.setManifest(manifestOf(this.pinning));
    this.documentStore.initialize(DOCUMENT as never);
    graphInspection.reset();
    graphInspection.set({
      runId: RUN_ID,
      workflowId: DOCUMENT.id,
      nodeId: NODE_ID,
      state: GraphVisualState.SUCCEEDED,
      inputs: { value: 1 },
      outputs: { result: 2 },
    });
    graphInspection.open(NODE_ID);
  }

  ngOnDestroy(): void {
    graphInspection.reset();
    this.documentStore.reset();
  }
}

const component = getStoryMeta<GraphNodePinHostComponent>([], [], { parameters: { dcfFrame: 'default' } });
const meta: Meta<GraphNodePinHostComponent> = {
  title: 'Libraries/Diagrams/Nodes/Node Pin',
  component: GraphNodePinHostComponent,
  ...component,
};
export default meta;
type Story = StoryObj<GraphNodePinHostComponent>;

export const pinUnpin: Story = {
  args: { runState: 'ready', pinning: 'SUPPORTED' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = await canvas.findByRole('button', { name: /^pin\b/i });
    expect(toggle.getAttribute('aria-pressed')).toBe('false');

    await userEvent.click(toggle);
    await waitFor(() => expect(PIN_CALLS.some((call) => call.op === 'pin' && call.runId === RUN_ID)).toBe(true));
    await waitFor(() => expect(canvasElement.querySelector('[data-node-pin-state="pinned"]')).not.toBeNull());
    const unpin = await canvas.findByRole('button', { name: /^unpin\b/i });
    expect(unpin.getAttribute('aria-pressed')).toBe('true');

    await userEvent.click(unpin);
    await waitFor(() => expect(PIN_CALLS.some((call) => call.op === 'unpin' && call.runId === RUN_ID)).toBe(true));
    await waitFor(() => expect(canvasElement.querySelector('[data-node-pin-state="pinned"]')).toBeNull());
  },
};

export const pinningUnsupported: Story = {
  args: { runState: 'ready', pinning: 'NOT_SUPPORTED' },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('[data-node-pin-toggle]')).toBeNull());
    expect(PIN_CALLS).toHaveLength(0);
  },
};
