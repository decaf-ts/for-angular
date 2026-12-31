/**
 * @module for-angular/stories/graph-boundary-nodes
 * @summary Storybook stories for the graph boundary (`value`/`result`) node template.
 * @description Covers {@link GraphBoundaryNodeTemplateComponent} on the kit standard: the flat
 * trigger (rounded left side) and result tiles with the small label below, selection, connected
 * ports, extra input/output ports, every run-status face (SAA-783 G2) and the closing `Dark mode`
 * story entered in dark.
 */
import { CommonModule } from '@angular/common';
import { Component, Injector, Input, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { PortDirection } from '@decaf-ts/as-graph/shared';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import {
  GraphBoundaryNodeTemplateComponent,
  GraphNodeCatalogService,
  graphExecutionState,
  graphSelection,
  type GraphBoundaryNodeData,
} from '@decaf-ts/for-angular/diagrams';
import {
  NgDiagramComponent,
  NgDiagramNodeTemplateMap,
  initializeModel,
  provideNgDiagram,
  type ModelAdapter,
} from 'ng-diagram';
import { enterDarkMode } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const RUN_STATUSES = ['running', 'blocked', 'succeeded', 'failed', 'skipped', 'cached'] as const;

function boundaryData(role: 'input' | 'output', title: string, property: string): GraphBoundaryNodeData {
  return {
    title,
    kind: `core.boundary.${role}`,
    role,
    property,
    sourceClass: 'WorkflowBoundary',
    sourcePort: 'value',
    duplicateIndex: 0,
    isPrimary: true,
    value: role === 'input' ? 'hello world' : { result: 42 },
    ports: [
      {
        property: 'value',
        name: 'Value',
        label: 'Value',
        direction: role === 'input' ? PortDirection.OUTPUT : PortDirection.INPUT,
        type: 'text',
        required: true,
        hidden: false,
      },
    ],
  };
}

@Component({
  selector: 'story-graph-boundary-nodes-host',
  standalone: true,
  imports: [CommonModule, NgDiagramComponent],
  providers: [
    provideNgDiagram(),
    {
      provide: GraphNodeCatalogService,
      useValue: { get: () => undefined, status: () => 'ready', failure: () => null },
    },
  ],
  template: `
    <div style="height: 420px; width: 100%">
      @if (model(); as graphModel) {
        <ng-diagram [model]="graphModel" [nodeTemplateMap]="nodeTemplateMap" />
      }
    </div>
  `,
})
class GraphBoundaryNodesHostComponent implements OnInit, OnDestroy {
  private readonly injector = inject(Injector);
  @Input() selected = false;
  @Input() connected = false;
  @Input() statuses = false;
  @Input() inputData: GraphBoundaryNodeData = boundaryData('input', 'Text', 'text');
  @Input() outputData: GraphBoundaryNodeData = boundaryData('output', 'Result', 'result');

  readonly nodeTemplateMap = new NgDiagramNodeTemplateMap([
    ['core.boundary.input', GraphBoundaryNodeTemplateComponent],
    ['core.boundary.output', GraphBoundaryNodeTemplateComponent],
  ]);
  readonly model = signal<ModelAdapter | null>(null);

  ngOnInit(): void {
    const badges = RUN_STATUSES.map((status, index) => ({
      id: `status-${status}`,
      type: 'core.boundary.input',
      position: { x: 60 + (index % 3) * 170, y: 190 + Math.floor(index / 3) * 110 },
      size: { width: 160, height: 64 },
      data: boundaryData('input', status, status),
    }));
    for (const status of RUN_STATUSES) graphExecutionState.setNodeState(`status-${status}`, { status });
    this.model.set(
      initializeModel(
        {
          nodes: [
            {
              id: 'input-text',
              type: 'core.boundary.input',
              position: { x: 40, y: 60 },
              size: { width: 160, height: 64 },
              data: this.inputData,
            },
            {
              id: 'output-result',
              type: 'core.boundary.output',
              position: { x: 320, y: 60 },
              size: { width: 160, height: 64 },
              data: this.outputData,
            },
            ...(this.statuses ? badges : []),
          ],
          edges: this.connected
            ? [
                {
                  id: 'e1',
                  source: 'input-text',
                  sourcePort: 'value',
                  target: 'output-result',
                  targetPort: 'value',
                  data: {},
                },
              ]
            : [],
          metadata: { viewport: { x: 0, y: 0, scale: 1 } },
        },
        this.injector
      )
    );
    if (this.selected) graphSelection.setSelected(['input-text']);
  }

  ngOnDestroy(): void {
    graphSelection.clear();
    graphExecutionState.reset();
  }
}

const meta: Meta<GraphBoundaryNodesHostComponent> = {
  title: 'Libraries/Diagrams/Boundary Nodes',
  component: GraphBoundaryNodesHostComponent,
  ...getStoryMeta([], [], { parameters: { dcfFrame: 'default' } }),
};
export default meta;
type Story = StoryObj<GraphBoundaryNodesHostComponent>;

export const inputAndOutput: Story = {};

export const selectedBadge: Story = {
  args: { selected: true },
};

export const connectedPorts: Story = {
  args: { connected: true },
};

/** Every run-status face (running, blocked, succeeded, failed, skipped, cached). */
export const runStatuses: Story = {
  args: { statuses: true },
};

export const inputBadgeWithInputPort: Story = {
  args: {
    inputData: {
      ...boundaryData('input', 'Text', 'text'),
      ports: [
        {
          property: 'value',
          name: 'Value',
          label: 'Value',
          direction: PortDirection.OUTPUT,
          type: 'text',
          required: true,
          hidden: false,
        },
        {
          property: 'override',
          name: 'Override',
          label: 'Override',
          direction: PortDirection.INPUT,
          type: 'text',
          required: false,
          hidden: false,
        },
      ],
    },
  },
};

export const outputBadgeWithMultiplePorts: Story = {
  args: {
    outputData: {
      ...boundaryData('output', 'Result', 'result'),
      ports: [
        {
          property: 'result',
          name: 'Result',
          label: 'Result',
          direction: PortDirection.INPUT,
          type: 'text',
          required: true,
          hidden: false,
        },
        {
          property: 'error',
          name: 'Error',
          label: 'Error',
          direction: PortDirection.INPUT,
          type: 'text',
          required: false,
          hidden: false,
        },
        {
          property: 'value',
          name: 'Value',
          label: 'Value',
          direction: PortDirection.OUTPUT,
          type: 'text',
          required: false,
          hidden: false,
        },
        {
          property: 'default',
          name: 'Default',
          label: 'Default',
          direction: PortDirection.OUTPUT,
          type: 'text',
          required: false,
          hidden: false,
        },
      ],
    },
  },
};

/** Badges entered in dark: palette utilities follow `html.dcf-palette-dark`. */
export const darkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
  args: { statuses: true },
};
