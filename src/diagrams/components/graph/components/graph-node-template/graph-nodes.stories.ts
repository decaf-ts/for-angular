import { CommonModule } from '@angular/common';
import { Component, Injector, Input, OnInit, inject, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import {
  NgDiagramComponent,
  NgDiagramNodeTemplateMap,
  initializeModel,
  provideNgDiagram,
  type ModelAdapter,
} from 'ng-diagram';
import { GraphNodeCatalogService } from '@decaf-ts/for-angular/diagrams';
import { GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT } from '@decaf-ts/for-angular/diagrams';
import { GraphNodeTemplateComponent } from '@decaf-ts/for-angular/diagrams';
import { buildManifestMemberNode, graphPaletteEntriesOf } from '@decaf-ts/for-angular/diagrams';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const PALETTE = graphPaletteEntriesOf(GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT);

const CATALOG = {
  get: () => ({ parameters: [], display: { width: 140, height: 96 } }),
  status: () => 'ready',
  failure: () => null,
  reader: () => ({ all: () => [], get: () => undefined, resolve: () => undefined }),
};

const NODE_TEMPLATE_MAP = new NgDiagramNodeTemplateMap(
  PALETTE.map((entry) => [entry.kind, GraphNodeTemplateComponent] as [string, typeof GraphNodeTemplateComponent])
);

function kindsInCategory(category: string): string[] {
  return PALETTE.filter((entry) => entry.category === category).map((entry) => entry.kind);
}

@Component({
  selector: 'story-graph-nodes-host',
  standalone: true,
  imports: [CommonModule, NgDiagramComponent],
  providers: [provideNgDiagram(), { provide: GraphNodeCatalogService, useValue: CATALOG }],
  template: `
    <div style="height: 460px; width: 100%">
      @if (model(); as graphModel) {
        <ng-diagram [model]="graphModel" [nodeTemplateMap]="nodeTemplateMap" />
      }
    </div>
  `,
})
class GraphNodesHostComponent implements OnInit {
  private readonly injector = inject(Injector);
  @Input() kinds: string[] = [];

  readonly nodeTemplateMap = NODE_TEMPLATE_MAP;
  readonly model = signal<ModelAdapter | null>(null);

  ngOnInit(): void {
    const entries = PALETTE.filter((entry) => this.kinds.includes(entry.kind));
    const nodes = entries.map((entry, index) => {
      const blueprint = buildManifestMemberNode(entry, index, `${entry.kind}-1`);
      return {
        id: blueprint.id,
        type: blueprint.type,
        position: blueprint.position,
        size: blueprint.size,
        resizable: blueprint.resizable,
        draggable: blueprint.draggable,
        autoSize: blueprint.autoSize,
        data: blueprint.data,
      };
    });
    this.model.set(
      initializeModel(
        {
          nodes,
          edges: [],
          metadata: { viewport: { x: 0, y: 0, scale: 0.7 } },
        },
        this.injector
      )
    );
  }
}

const nodeComponent = getStoryMeta([GraphNodesHostComponent], [], { parameters: { dcfFrame: 'full' } });
const nodeMeta: Meta<GraphNodesHostComponent> = {
  title: 'Libraries/Diagrams/Node Catalog',
  component: GraphNodesHostComponent,
  ...nodeComponent,
  argTypes: {
    ...nodeComponent.argTypes,
    kinds: { control: false, table: { disable: true } },
  },
};
export default nodeMeta;
type NodeStory = StoryObj<GraphNodesHostComponent>;

export const agent: NodeStory = { args: { kinds: kindsInCategory('Agent') } };
export const flowControl: NodeStory = { args: { kinds: kindsInCategory('Flow Control') } };
export const loops: NodeStory = { args: { kinds: kindsInCategory('Loop') } };
export const triggers: NodeStory = { args: { kinds: kindsInCategory('Trigger') } };
export const utility: NodeStory = { args: { kinds: kindsInCategory('Utility') } };
