import { CommonModule } from '@angular/common';
import { Component, inject, input, computed } from '@angular/core';
import { DcfButtonComponent, DcfIconComponent } from '@decaf-ts/for-angular';
import {
  NgDiagramBaseNodeTemplateComponent,
  NgDiagramNodeTemplate,
  NgDiagramModelService,
  NgDiagramPortComponent,
  type Node,
} from 'ng-diagram';
import { PortDirection } from '@decaf-ts/as-graph/shared';
import type { GraphPortDefinition } from '@decaf-ts/as-graph/shared';
import { GraphBoundaryNodeData } from '../../types';
import { graphSelection } from '../../execution/GraphSelectionStore';
import { graphInspection } from '../../execution/GraphInspectionStore';
import { graphExecutionState } from '../../execution/GraphExecutionStateService';
import { GraphTranslateService } from '../../i18n/graph-translate.service';
import type { GraphBoundaryRunStatus, GraphBoundaryVisualState, IGraphBoundaryNodeTheme } from './theme';
import { GRAPH_BOUNDARY_RUN_STATUSES, graphBoundaryNodeTheme } from './theme';
/**
 * Canvas template rendering the graph's input/output boundary nodes on the kit
 * standard: a flat 56px tile (thin translucent border, role icon centred, small
 * property label below) with the input (trigger) badge rounding only its left
 * side, per-port value chips and the pinned-state badge, driven by
 * {@link GraphBoundaryNodeData} (DECAF-48 §4.5). Visual classes live in
 * `theme.ts`; the stylesheet keeps only the ng-diagram wrapper neutralisation,
 * the port-dot surface fallback and the touch reveal rules.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-boundary-node-template',
  standalone: true,
  imports: [CommonModule, DcfButtonComponent, DcfIconComponent, NgDiagramBaseNodeTemplateComponent, NgDiagramPortComponent],
  templateUrl: './boundary-node-template.component.html',
  styleUrl: './boundary-node-template.component.scss',
})
export class GraphBoundaryNodeTemplateComponent implements NgDiagramNodeTemplate<GraphBoundaryNodeData> {
  /** Tailwind class map of the component (`theme.ts`). */
  protected readonly theme: IGraphBoundaryNodeTheme = graphBoundaryNodeTheme;

  node = input.required<Node<GraphBoundaryNodeData>>();
  private readonly modelService = inject(NgDiagramModelService);
  private readonly i18n = inject(GraphTranslateService);

  /** Localized accessible name for the delete action (icon-only control, OD11). */
  readonly deleteLabel = computed(() => this.i18n.key('graph.editor.node.delete', 'Delete boundary'));

  /** Accessible name for the focusable boundary surface (OD11 keyboard reachability). */
  readonly nodeAccessibleLabel = computed(() =>
    this.i18n.key('graph.editor.node.open', `${this.node().data.property}: open boundary (press Enter)`)
  );

  /** Tabler sprite glyph naming the boundary direction (`input` flows out, `output` flows in). */
  readonly roleIcon = computed<string>(() => this.theme.roleIcon[this.node().data.role]);

  /**
   * Keyboard activation for the boundary surface (OD11). Ignores keystrokes that
   * originate on the nested delete button.
   */
  onNodeKeydown(event: KeyboardEvent): void {
    if (event.target !== event.currentTarget) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    this.openEditor(event);
  }

  readonly isSelected = computed(() => {
    const nodeId = this.node().id;
    return graphSelection.selectedNodeIds().has(nodeId);
  });

  /**
   * The badge's run status (D1/G3-11): a workflow `value`/`result` boundary
   * renders through this template, so it carries the same
   * `running/blocked/succeeded/failed/skipped` status classes the member node
   * template does. Without them the boundary-value fixture's terminal badge
   * never turns green and the run appears to time out (SAA-783 G2).
   */
  readonly statusLabel = computed(() => {
    const state = graphExecutionState.nodeStates()[this.node().id];
    if (!state) return '';
    return String(state['status'] ?? '');
  });

  /**
   * Exclusive visual state of the badge face: the run status wins over the
   * selection ring, which wins over the resting `idle` face, matching the
   * member node template precedence.
   */
  readonly visualState = computed<GraphBoundaryVisualState>(() => {
    const status = this.statusLabel() as GraphBoundaryRunStatus;
    if (GRAPH_BOUNDARY_RUN_STATUSES.includes(status)) return status;
    return this.isSelected() ? 'selected' : 'idle';
  });

  readonly connectedPortIds = computed(() => {
    const nodeId = this.node().id;
    const edges = this.modelService.edges();
    const ids = new Set<string>();
    for (const edge of edges) {
      if (edge.source === nodeId && edge.sourcePort) ids.add(edge.sourcePort);
      if (edge.target === nodeId && edge.targetPort) ids.add(edge.targetPort);
    }
    return ids;
  });

  /**
   * Boundary decision (D2/G3-09): the workflow boundary is a real
   * trigger/result port, not a synthesized handle. The input badge (trigger)
   * exposes its `value` output port; the output badge (result) exposes its
   * `value` input port. Port labels are readable on the badge (the D2 rule).
   * @returns The badge's input port definitions, in manifest order.
   */
  inputPorts(): GraphPortDefinition[] {
    return this.node().data.ports.filter((port) => port.direction === PortDirection.INPUT);
  }

  /**
   * Output ports ordered with the default (`value`/`default`) handles last.
   * @returns The badge's output port definitions, default ports trailing.
   */
  outputPorts(): GraphPortDefinition[] {
    const isDefault = (port: { property: string; path?: string }) =>
      port.property === 'value' || port.path === 'value' || port.property === 'default' || port.path === 'default';
    return this.node()
      .data.ports.filter((port) => port.direction === PortDirection.OUTPUT)
      .sort((a, b) => {
        const aDefault = isDefault(a) ? 1 : 0;
        const bDefault = isDefault(b) ? 1 : 0;
        return aDefault - bDefault;
      });
  }

  /**
   * Deletes this boundary node from the canvas model.
   * @param event - The triggering click event.
   */
  async deleteNode(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.modelService.deleteNodes([this.node().id]);
  }

  /**
   * Double-click on a boundary badge opens the node details dialog with its CRUD
   * form (D3/G3-10, DECAF-50 §4.22): a workflow input boundary renders the
   * editable workflow-input form, an output boundary its run value — both in the
   * view's CENTER pane. The dialog intent does not open the inspector dock.
   * @param event - The activating double-click or keydown event.
   */
  openEditor(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    graphInspection.openDialog(this.node().id);
  }
}
