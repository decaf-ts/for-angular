/**
 * @module for-angular/graph/components/graph-edge-template
 * @summary Custom ng-diagram edge template lighting edges from run state.
 * @description Wraps `NgDiagramBaseEdgeComponent` with the run visual state
 * (DECAF-48 §4.4) applied as Tailwind stroke utilities from `theme.ts`, a
 * `context-stroke` arrowhead and a small neutral label chip. State is resolved
 * through the shared `graphExecutionState` store keyed by the engine's
 * plan-edge id (`data.engineEdgeId`), because the engine emits
 * EDGE_STATE_CHANGED / EDGE_VALUE_ROUTED with plan-edge ids while canvas
 * edges carry positional ids (`edge-N`).
 */
import { Component, computed, input } from '@angular/core';
import {
  NgDiagramBaseEdgeComponent,
  NgDiagramBaseEdgeLabelComponent,
  NgDiagramMarkerComponent,
  type Edge,
  type EdgeLabelPosition,
} from 'ng-diagram';
import { graphExecutionState } from '../../execution/GraphExecutionStateService';
import type { GraphEdgeVisualState, IGraphEdgeTemplateTheme } from './theme';
import { graphEdgeTemplateTheme } from './theme';

/** Monotonic id source for the per-edge arrowhead markers registered with ng-diagram. */
let nextEdgeMarkerId = 0;

const GRAPH_EDGE_VISUAL_STATES = ['running', 'blocked', 'succeeded', 'failed', 'skipped'] as const;

/**
 * Custom ng-diagram edge template applying the run's visual state to every
 * canvas edge. Reads the shared {@link graphExecutionState} store through the
 * engine plan-edge id carried on the canvas edge data and picks the matching
 * `state` stroke slot (running/blocked/succeeded/failed/skipped) from
 * `theme.ts`; edges without a run state keep the neutral n8n look (2px grey,
 * darker on hover, brand-coloured when selected). Editing is out of scope:
 * this template only mirrors the engine's edge execution state onto the line.
 */
@Component({
  selector: 'ngx-decaf-graph-edge-template',
  standalone: true,
  imports: [NgDiagramBaseEdgeComponent, NgDiagramBaseEdgeLabelComponent, NgDiagramMarkerComponent],
  templateUrl: './graph-edge-template.component.html',
})
export class GraphEdgeTemplateComponent {
  /** Tailwind class map of the component (`theme.ts`). */
  protected readonly theme: IGraphEdgeTemplateTheme = graphEdgeTemplateTheme;

  /**
   * Unique `<marker>` id of this edge's arrowhead. The `<ng-diagram-marker>`
   * registers the marker definition with ng-diagram and the base edge references
   * it through its `targetArrowhead` input.
   */
  readonly markerId = `graph-edge-arrow-${nextEdgeMarkerId++}`;

  /** The canvas edge being rendered. */
  readonly edge = input.required<Edge>();

  private readonly data = computed<{ label?: string; positionOnEdge?: EdgeLabelPosition; engineEdgeId?: string }>(
    () => (this.edge().data as { label?: string; positionOnEdge?: EdgeLabelPosition; engineEdgeId?: string }) ?? {}
  );

  /** Optional edge label rendered at the configured point on the line. */
  readonly label = computed(() => this.data().label);

  /** Label anchor position along the edge (default `0.5`, i.e. the middle). */
  readonly positionOnEdge = computed<EdgeLabelPosition>(() => this.data().positionOnEdge ?? 0.5);

  /**
   * Visual state of the edge (`running`/`blocked`/`succeeded`/`failed`/
   * `skipped`). Resolved via the engine plan-edge id carried on the canvas
   * edge data; falls back to the positional canvas id (runtime edges).
   */
  readonly state = computed(() => {
    const engineEdgeId = this.data().engineEdgeId ?? this.edge().id;
    const state = graphExecutionState.edgeStates()[engineEdgeId];
    return state?.status ?? state?.visualState ?? '';
  });

  /**
   * The run state that owns a stroke slot, or `null` for an idle edge.
   * @return {GraphEdgeVisualState | null} Known run state or `null`.
   */
  readonly visualState = computed<GraphEdgeVisualState | null>(() => {
    const state = this.state();
    return (GRAPH_EDGE_VISUAL_STATES as readonly string[]).includes(state) ? (state as GraphEdgeVisualState) : null;
  });

  /**
   * Classes applied to `<ng-diagram-base-edge>`: the structural base plus
   * either the run-state stroke slot or the resting neutral stroke.
   * @return {string} Tailwind class string for the edge host.
   */
  protected readonly edgeClass = computed(() => {
    const visualState = this.visualState();
    return `${this.theme.edge} ${visualState ? this.theme.state[visualState] : this.theme.edgeIdle}`;
  });

  /** Whether the edge is currently executing (faded green). */
  readonly isRunning = computed(() => this.state() === 'running');
  /** Whether the edge waits on upstream nodes (faded yellow, DECAF-48 §4.4). */
  readonly isBlocked = computed(() => this.state() === 'blocked');
  /** Whether the edge carried its value successfully (green). */
  readonly isSucceeded = computed(() => this.state() === 'succeeded');
  /** Whether the edge's run failed (red, thickened stroke). */
  readonly isFailed = computed(() => this.state() === 'failed');
  /** Whether the edge was not executed after a failed run (faded/disabled). */
  readonly isSkipped = computed(() => this.state() === 'skipped');
}
