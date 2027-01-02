/**
 * @module for-angular/graph/components/graph-node-inspection/graph-node-status
 * @summary Storybook stories for the inspector status pill and disable toggle (UI2/P1-11).
 * @description Renders {@link GraphNodeInspectionComponent} against a canonical
 * document so the header/footer status pill and the sticky-footer Disable toggle
 * are inspectable: idle, success, pinned and disabled.
 */
import { CommonModule } from '@angular/common';
import { Component, Input, OnDestroy, OnInit, inject } from '@angular/core';
import { PortDirection } from '@decaf-ts/as-graph/shared';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { NgDiagramModelService } from 'ng-diagram';
import { GraphNodeCatalogService } from 'src/diagrams/components/graph/catalog/GraphNodeCatalogService';
import { GraphWorkflowDocumentStore } from 'src/diagrams/components/graph/document/GraphWorkflowDocumentStore';
import { graphInspection } from 'src/diagrams/components/graph/execution/GraphInspectionStore';
import type { GraphDemoNodeData } from 'src/diagrams/components/graph/types';
import { getStoryMeta } from 'src/stories/utils/story-meta';
import {
  GraphNodeInspectionComponent,
  type GraphInspectionRunState,
} from 'src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.component';

const INSPECTION_DATA: GraphDemoNodeData = {
  title: 'Code',
  description: 'Runs a JavaScript snippet',
  kind: 'core.utility.code',
  category: 'Utility',
  labels: ['transform'],
  sourceClass: 'CodeGraphNode',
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

const INSPECTION_NODES = [
  { id: 'status-node', position: { x: 0, y: 0 }, type: 'core.utility.code', data: INSPECTION_DATA },
];

const INSPECTION_CATALOG = {
  get: () => ({
    parameters: [{ id: 'timeoutMs', label: 'Timeout (ms)', parameterType: 'textinput', value: '5000' }],
    display: { width: 160, height: 104 },
  }),
  status: () => 'ready',
  failure: () => null,
  reader: () => ({ all: () => [], get: () => undefined, resolve: () => undefined }),
};

@Component({
  selector: 'ngx-decaf-graph-node-inspection-status-story-host',
  standalone: true,
  imports: [CommonModule, GraphNodeInspectionComponent],
  providers: [
    { provide: GraphNodeCatalogService, useValue: INSPECTION_CATALOG },
    {
      provide: NgDiagramModelService,
      useValue: {
        nodes: () => INSPECTION_NODES,
        edges: () => [],
        metadata: () => ({ viewport: { scale: 1 } }),
      },
    },
  ],
  template: `
    <div style="height: 460px; display: flex; flex-direction: column">
      <ngx-decaf-graph-node-inspection [runState]="runState" />
    </div>
  `,
})
class GraphNodeInspectionStatusHostComponent implements OnInit, OnDestroy {
  @Input() runState: GraphInspectionRunState = 'ready';
  @Input() disabled = false;
  @Input() pinned = false;

  private readonly documentStore = inject(GraphWorkflowDocumentStore);

  ngOnInit(): void {
    this.documentStore.initialize({
      id: 'status-workflow',
      name: 'Status workflow',
      inputs: [],
      outputs: [],
      nodes: [
        {
          id: 'status-node',
          kind: 'core.utility.code',
          label: 'Code',
          parameters: {},
          ...(this.pinned ? { pinned: { parameters: {}, pinnedAt: '2026-12-05T00:00:00.000Z' } } : {}),
          ...(this.disabled ? { disabled: true } : {}),
        },
      ],
      edges: [],
    });
    graphInspection.reset();
    graphInspection.open('status-node');
  }

  ngOnDestroy(): void {
    graphInspection.reset();
    this.documentStore.reset();
  }
}

const component = getStoryMeta<GraphNodeInspectionStatusHostComponent>([], [], { parameters: { dcfFrame: 'default' } });
const meta: Meta<GraphNodeInspectionStatusHostComponent> = {
  title: 'Libraries/Diagrams/Nodes/Node Inspection Status',
  component: GraphNodeInspectionStatusHostComponent,
  ...component,
};
export default meta;
type Story = StoryObj<GraphNodeInspectionStatusHostComponent>;

export const idle: Story = {
  args: { runState: 'idle' },
};

export const success: Story = {
  args: { runState: 'ready' },
};

export const pinned: Story = {
  args: { runState: 'idle', pinned: true },
};

export const disabled: Story = {
  args: { runState: 'idle', disabled: true },
};
