/**
 * @module for-angular/graph/components/graph-node-template/graph-node-status
 * @summary Storybook stories for the node status pill and disable toggle (UI2/P1-11).
 * @description Exercises {@link GraphNodeTemplateComponent} across the
 * `idle | running | success | error | skipped | pinned` pill vocabulary and the
 * document-carried disable state. The story lives beside the component so the
 * P1-11 conflict boundary stays intact.
 */
import { CommonModule } from '@angular/common';
import { Component, Injector, Input, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { PortDirection } from '@decaf-ts/as-graph/shared';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import {
  NgDiagramComponent,
  NgDiagramNodeTemplateMap,
  initializeModel,
  provideNgDiagram,
  type ModelAdapter,
} from 'ng-diagram';
import { GraphNodeCatalogService } from 'src/diagrams/components/graph/catalog/GraphNodeCatalogService';
import { GraphWorkflowDocumentStore } from 'src/diagrams/components/graph/document/GraphWorkflowDocumentStore';
import { graphExecutionState } from 'src/diagrams/components/graph/execution/GraphExecutionStateService';
import { graphSelection } from 'src/diagrams/components/graph/execution/GraphSelectionStore';
import { graphValidity } from 'src/diagrams/components/graph/validation/GraphWorkflowValidityStore';
import type { GraphDemoNodeData } from 'src/diagrams/components/graph/types';
import { getStoryMeta } from 'src/stories/utils/story-meta';
import { GraphNodeTemplateComponent } from 'src/diagrams/components/graph/components/graph-node-template/graph-node-template.component';

const STATUS_PORTS = [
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
];

function statusNodeData(): GraphDemoNodeData {
  return {
    title: 'Code',
    description: 'Runs a JavaScript snippet',
    kind: 'core.utility.code',
    category: 'Utility',
    labels: ['transform'],
    sourceClass: 'CodeGraphNode',
    ports: STATUS_PORTS as GraphDemoNodeData['ports'],
    pinnable: true,
  };
}

const STATUS_CATALOG = {
  get: () => ({
    parameters: [{ id: 'timeoutMs', label: 'Timeout (ms)', parameterType: 'textinput', value: '5000' }],
    display: { width: 160, height: 104 },
  }),
  status: () => 'ready',
  failure: () => null,
  reader: () => ({ all: () => [], get: () => undefined, resolve: () => undefined }),
};

@Component({
  selector: 'ngx-decaf-graph-node-status-story-host',
  standalone: true,
  imports: [CommonModule, NgDiagramComponent],
  providers: [provideNgDiagram(), { provide: GraphNodeCatalogService, useValue: STATUS_CATALOG }],
  template: `
    <div style="height: 260px; width: 100%">
      @if (model(); as graphModel) {
        <ng-diagram [model]="graphModel" [nodeTemplateMap]="nodeTemplateMap" />
      }
    </div>
  `,
})
class GraphNodeStatusHostComponent implements OnInit, OnDestroy {
  @Input() executionStatus: string | null = null;
  @Input() pinned = false;
  @Input() disabled = false;
  @Input() selected = false;

  readonly nodeTemplateMap = new NgDiagramNodeTemplateMap([['core.utility.code', GraphNodeTemplateComponent]]);
  readonly model = signal<ModelAdapter | null>(null);

  private readonly documentStore = inject(GraphWorkflowDocumentStore);
  private readonly injector = inject(Injector);

  ngOnInit(): void {
    const data = statusNodeData();
    this.model.set(
      initializeModel(
        {
          nodes: [
            {
              id: 'status-node',
              type: data.kind,
              position: { x: 100, y: 60 },
              data,
              size: { width: 160, height: 104 },
              autoSize: false,
              resizable: false,
              draggable: true,
            },
          ],
          edges: [],
          metadata: { viewport: { x: 0, y: 0, scale: 1 } },
        },
        this.injector
      )
    );
    this.documentStore.initialize({
      id: 'status-workflow',
      name: 'Status workflow',
      inputs: [],
      outputs: [],
      nodes: [
        {
          id: 'status-node',
          kind: data.kind,
          label: data.title,
          parameters: {},
          ...(this.pinned ? { pinned: { parameters: {}, pinnedAt: '2026-12-05T00:00:00.000Z' } } : {}),
          ...(this.disabled ? { disabled: true } : {}),
        },
      ],
      edges: [],
    });
    if (this.selected) graphSelection.setSelected(['status-node']);
    if (this.executionStatus) {
      graphExecutionState.setNodeState('status-node', { status: this.executionStatus } as never);
    }
  }

  ngOnDestroy(): void {
    graphSelection.clear();
    graphExecutionState.reset();
    graphValidity.reset();
    this.documentStore.reset();
  }
}

const component = getStoryMeta<GraphNodeStatusHostComponent>([], [], { parameters: { dcfFrame: 'default' } });
const meta: Meta<GraphNodeStatusHostComponent> = {
  title: 'Libraries/Diagrams/Nodes/Node Status Pill',
  component: GraphNodeStatusHostComponent,
  ...component,
  argTypes: {
    ...component.argTypes,
    executionStatus: {
      control: 'select',
      options: [null, 'running', 'succeeded', 'failed', 'skipped', 'blocked', 'cached'],
    },
  },
};
export default meta;
type Story = StoryObj<GraphNodeStatusHostComponent>;

export const idle: Story = {
  args: {},
};

export const running: Story = {
  args: { executionStatus: 'running' },
};

export const success: Story = {
  args: { executionStatus: 'succeeded' },
};

export const error: Story = {
  args: { executionStatus: 'failed' },
};

export const skipped: Story = {
  args: { executionStatus: 'skipped' },
};

export const pinned: Story = {
  args: { pinned: true },
};

export const disabled: Story = {
  args: { disabled: true },
};
