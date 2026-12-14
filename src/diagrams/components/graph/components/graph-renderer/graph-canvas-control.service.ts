import { Injectable, computed, signal } from '@angular/core';

/**
 * Imperative canvas operations the renderer exposes to the floating canvas
 * controls (P4-10 / UI7).
 *
 * The renderer owns the `ng-diagram` viewport service, while the toolbar that
 * renders the controls is projected content instantiated in the page's
 * injector, so it cannot inject the renderer-scoped viewport service. The
 * renderer registers this controller on {@link GraphCanvasControlService}
 * (root-scoped) and the toolbar drives it through the service.
 *
 * @category Graph
 */
export interface GraphCanvasController {
  /** Zooms in one step, clamped by the diagram's configured zoom bounds. */
  zoomIn(): void | Promise<void>;
  /** Zooms out one step, clamped by the diagram's configured zoom bounds. */
  zoomOut(): void | Promise<void>;
  /** Fits all measured workflow content inside the padded canvas. */
  fitToContent(): void | Promise<void>;
  /** Current viewport scale (`1` = 100%). */
  scale(): number;
  /** Whether the viewport can zoom in any further. */
  canZoomIn(): boolean;
  /** Whether the viewport can zoom out any further. */
  canZoomOut(): boolean;
}

/**
 * Root-scoped bridge between the graph renderer (viewport owner) and the
 * editor's floating canvas controls (toolbar): zoom in/out/fit plus the
 * canvas-wide expand/collapse-all presentation toggle.
 *
 * Expansion is purely presentational (viewport/nodes display), not document
 * state, so it needs no builder or serialization counterpart (P5-04 gate row
 * 10: presentation-only UI state). The minimal node design (DECAF-50 §4.22,
 * DECAF-32 §21.13) has no per-node detail body, so "expand/collapse all"
 * toggles the contextual port detail (labels/value badges) across every node
 * at once while keeping the connection handles intact.
 *
 * @category Graph
 */
@Injectable({ providedIn: 'root' })
export class GraphCanvasControlService {
  private readonly controller = signal<GraphCanvasController | null>(null);
  private readonly expanded = signal(true);

  /** Whether a renderer has registered its viewport controller. */
  readonly connected = computed(() => this.controller() !== null);
  /** Whether node faces render their full contextual detail. */
  readonly nodesExpanded = this.expanded.asReadonly();
  /** Current viewport scale, or `1` when no renderer is connected. */
  readonly scale = computed(() => this.controller()?.scale() ?? 1);
  /** Rounded viewport zoom percentage for the control readout. */
  readonly zoomPercent = computed(() => Math.round(this.scale() * 100));
  /** Whether zoom-in is available on the connected viewport. */
  readonly canZoomIn = computed(() => this.controller()?.canZoomIn() ?? false);
  /** Whether zoom-out is available on the connected viewport. */
  readonly canZoomOut = computed(() => this.controller()?.canZoomOut() ?? false);

  /** Registers the active renderer as the canvas viewport controller. */
  register(controller: GraphCanvasController): void {
    this.controller.set(controller);
  }

  /** Clears the controller when the owning renderer is destroyed. */
  unregister(controller: GraphCanvasController): void {
    if (this.controller() === controller) this.controller.set(null);
  }

  /** Requests one zoom-in step from the connected renderer. */
  zoomIn(): void {
    void this.controller()?.zoomIn();
  }

  /** Requests one zoom-out step from the connected renderer. */
  zoomOut(): void {
    void this.controller()?.zoomOut();
  }

  /** Requests a fit-to-content of the workflow from the connected renderer. */
  fitToContent(): void {
    void this.controller()?.fitToContent();
  }

  /** Expands the contextual detail of every node on the canvas. */
  expandAllNodes(): void {
    this.expanded.set(true);
  }

  /** Collapses every node to its compact canvas face. */
  collapseAllNodes(): void {
    this.expanded.set(false);
  }

  /** Toggles the canvas-wide node expansion state. */
  toggleNodesExpanded(): void {
    this.expanded.update((expanded) => !expanded);
  }
}
