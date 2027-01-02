import { CommonModule } from '@angular/common';
import { Component, Input, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { PortDirection, GraphVisualState } from '@decaf-ts/as-graph/shared';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { NgDiagramModelService } from 'ng-diagram';
import { GraphNodeCatalogService } from 'src/diagrams/components/graph/catalog/GraphNodeCatalogService';
import { GraphWorkflowDocumentStore } from 'src/diagrams/components/graph/document/GraphWorkflowDocumentStore';
import { graphInspection } from 'src/diagrams/components/graph/execution/GraphInspectionStore';
import { GraphNodeExecutionService } from 'src/diagrams/components/graph/execution/GraphNodeExecutionService';
import type { GraphDemoNodeData } from 'src/diagrams/components/graph/types';
import { getStoryMeta } from 'src/stories/utils/story-meta';
import {
  GraphNodeInspectionComponent,
  type GraphInspectionRunState,
} from 'src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.component';

const NODE_ID = 'transform';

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
  id: 'debug-workflow',
  name: 'Debug workflow',
  inputs: [{ id: 'seed', label: 'Seed', defaultValue: 1 }],
  outputs: [],
  nodes: [
    { id: 'entry', kind: 'core.utility.map', label: 'Entry', parameters: {} },
    { id: NODE_ID, kind: 'core.utility.map', label: 'Transform', parameters: {} },
    { id: 'exit', kind: 'core.utility.map', label: 'Exit', parameters: {} },
  ],
  edges: [
    {
      id: 'entry-transform',
      type: 'data',
      source: { scope: 'node', nodeId: 'entry', port: 'result' },
      target: { scope: 'node', nodeId: NODE_ID, port: 'value' },
    },
    {
      id: 'transform-exit',
      type: 'data',
      source: { scope: 'node', nodeId: NODE_ID, port: 'result' },
      target: { scope: 'node', nodeId: 'exit', port: 'value' },
    },
  ],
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

const DEBUG_CALLS: { mode: string; nodeId: string }[] = [];

function debugServiceMock() {
  return {
    activeNodeId: signal<string | null>(null),
    mode: signal<string | null>(null),
    lastResult: signal(null),
    lastError: signal<string | null>(null),
    isRunning: signal(false),
    testStep: async (_document: unknown, nodeId: string) => {
      DEBUG_CALLS.push({ mode: 'test', nodeId });
      return null;
    },
    runFromNode: async (_document: unknown, nodeId: string) => {
      DEBUG_CALLS.push({ mode: 'from-node', nodeId });
      return null;
    },
    retryFromFailed: async (_document: unknown, nodeId: string) => {
      DEBUG_CALLS.push({ mode: 'retry', nodeId });
      return null;
    },
    downstreamNodeIds: () => [],
  };
}

@Component({
  selector: 'ngx-decaf-graph-node-debug-story-host',
  standalone: true,
  imports: [CommonModule, GraphNodeInspectionComponent],
  providers: [
    { provide: GraphNodeCatalogService, useValue: INSPECTION_CATALOG },
    { provide: GraphNodeExecutionService, useValue: debugServiceMock() },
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
class GraphNodeDebugHostComponent implements OnInit, OnDestroy {
  @Input() runState: GraphInspectionRunState = 'ready';
  @Input() failed = false;

  private readonly documentStore = inject(GraphWorkflowDocumentStore);

  ngOnInit(): void {
    DEBUG_CALLS.length = 0;
    this.documentStore.initialize(DOCUMENT as never);
    graphInspection.reset();
    if (this.failed) {
      graphInspection.set({
        runId: 'run-debug',
        workflowId: DOCUMENT.id,
        nodeId: NODE_ID,
        state: GraphVisualState.FAILED,
        inputs: { value: 1 },
        error: { name: 'GraphNodeError', message: 'Transform failed', code: 'GRAPH_TEST_FAILED' },
      });
    }
    graphInspection.open(NODE_ID);
  }

  ngOnDestroy(): void {
    graphInspection.reset();
    this.documentStore.reset();
  }
}

const component = getStoryMeta<GraphNodeDebugHostComponent>([], [], { parameters: { dcfFrame: 'default' } });
const meta: Meta<GraphNodeDebugHostComponent> = {
  title: 'Libraries/Diagrams/Nodes/Node Run From Node',
  component: GraphNodeDebugHostComponent,
  ...component,
};
export default meta;
type Story = StoryObj<GraphNodeDebugHostComponent>;

export const runFromNode: Story = {
  args: { runState: 'ready' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const runFrom = await canvas.findByRole('button', { name: /run from node/i });
    await userEvent.click(runFrom);
    await waitFor(() =>
      expect(DEBUG_CALLS.some((call) => call.mode === 'from-node' && call.nodeId === NODE_ID)).toBe(true)
    );

    // Both the inspector header icon and the footer button expose the Test step action.
    const testStep = canvas.getAllByRole('button', { name: /test step/i })[0];
    await userEvent.click(testStep);
    await waitFor(() => expect(DEBUG_CALLS.some((call) => call.mode === 'test' && call.nodeId === NODE_ID)).toBe(true));
  },
};

export const retryFromFailed: Story = {
  args: { runState: 'ready', failed: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const retry = await canvas.findByRole('button', {
      name: /retry from failed node/i,
    });
    await userEvent.click(retry);
    await waitFor(() =>
      expect(DEBUG_CALLS.some((call) => call.mode === 'retry' && call.nodeId === NODE_ID)).toBe(true)
    );
  },
};
