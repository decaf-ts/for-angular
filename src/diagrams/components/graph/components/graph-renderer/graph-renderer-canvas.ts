/**
 * @module for-angular/graph/components/graph-renderer/graph-renderer-canvas
 * @summary Canvas viewport and coordinate-projection state for the graph renderer.
 * @description Owns zoom/fit operations, client/flow coordinate conversion, annotation geometry and the viewport revision signal used to re-project overlays.
 */
import { computed, signal, type WritableSignal } from '@angular/core';
import type { NgDiagramService, NgDiagramViewportService } from 'ng-diagram';

/** @description One explicit canvas zoom step for the toolbar's +/− controls (P4-10/UI7). */
const GRAPH_CANVAS_ZOOM_STEP = 1.2;

/**
 * @description Dependencies injected into {@link GraphRendererCanvas}.
 * @summary Supplies the live diagram and viewport services, the canvas element resolver, fit padding and the layout-fit callbacks.
 * @interface GraphRendererCanvasDeps
 */
export interface GraphRendererCanvasDeps {
  /** @description Diagram service reporting whether the canvas engine is initialized; `null` before injection. */
  diagramService: NgDiagramService | null;
  /** @description Viewport service driving zoom and fit; `null` before injection. */
  viewportService: NgDiagramViewportService | null;
  /** @description Resolves the canvas root element, when rendered. */
  canvasRoot: () => HTMLElement | null;
  /** @description Current `[top, right, bottom, left]` fit padding in canvas pixels. */
  canvasFitPadding: () => [number, number, number, number];
  /** @description Current canvas control scale (1 = 100%). */
  canvasScale: () => number;
  /** @description Called before a scheduled fit so layout (dock width) is re-measured. */
  beforeScheduledFit?: () => void;
  /** @description Frames the workflow after a scheduled layout change. */
  fitToViewport: () => Promise<void>;
}

/**
 * @description Canvas viewport and coordinate-projection state for the graph renderer.
 * @summary Provides zoom/fit operations, client/flow coordinate conversion, annotation geometry and the viewport revision signal used to re-project overlays.
 * @class GraphRendererCanvas
 */
export class GraphRendererCanvas {
  /** Bumped by `ng-diagram` viewport changes so the annotation overlay re-projects. */
  readonly viewportRevision: WritableSignal<number> = signal(0);

  /**
   * Inverse of the live canvas zoom. The diagram scales all canvas content,
   * including node/boundary chrome, so touch controls multiply by this to stay
   * a real 44x44 screen target when fit-to-viewport zooms far out.
   *
   * The 2% headroom absorbs the float error of `scale(1 / zoom) * zoom`, which
   * otherwise rounds a 44px box down to 43.9999px and trips a strict >=44 touch
   * target check.
   */
  readonly canvasInverseScale = computed(() => {
    const scale = this.deps.canvasScale();
    return scale > 0 ? 1.02 / scale : 1;
  });

  private fitTimer?: ReturnType<typeof setTimeout>;

  /**
   * @description Creates the canvas viewport controller.
   * @param deps - Dependencies for the diagram/viewport services and canvas measurements.
   */
  constructor(private readonly deps: GraphRendererCanvasDeps) {}

  /** @description Re-projects the annotation overlay whenever the viewport pans or zooms. */
  onCanvasViewportChanged(): void {
    this.viewportRevision.update((revision) => revision + 1);
  }

  /** @description Current canvas scale, or `1` before the diagram is initialised. */
  canvasViewportScale(): number {
    return this.deps.diagramService?.isInitialized() ? (this.deps.viewportService?.scale() ?? 1) : 1;
  }

  /** @description Canvas element bounds, used to project flow coordinates into overlay pixels. */
  annotationCanvasRect(): DOMRect | null {
    const element = this.deps.canvasRoot();
    if (!element || typeof element.getBoundingClientRect !== 'function') return null;
    const rect = element.getBoundingClientRect();
    return rect && (rect.width || rect.height) ? rect : null;
  }

  /**
   * @description Converts client coordinates into flow-space coordinates.
   * @param clientX - The viewport x coordinate.
   * @param clientY - The viewport y coordinate.
   * @returns The flow-space point, or `null` before the diagram is initialised or when the conversion rejects.
   */
  clientToFlowPosition(clientX: number, clientY: number): { x: number; y: number } | null {
    const viewport = this.deps.viewportService;
    if (!viewport || !this.deps.diagramService?.isInitialized()) return null;
    try {
      const point = viewport.clientToFlowPosition({ x: clientX, y: clientY });
      return { x: point.x, y: point.y };
    } catch {
      return null;
    }
  }

  /**
   * @description Converts a flow-space point into client pixels.
   * @param point - The flow-space point to project.
   * @returns The client-space point, or `null` before the diagram is initialised or when the conversion rejects.
   */
  flowToClientPoint(point: { x: number; y: number }): { x: number; y: number } | null {
    const viewport = this.deps.viewportService;
    if (!viewport || !this.deps.diagramService?.isInitialized()) return null;
    try {
      const client = viewport.flowToClientPosition({ x: point.x, y: point.y });
      return { x: client.x, y: client.y };
    } catch {
      return null;
    }
  }

  /**
   * @description Debounces a fit-to-viewport pass after a layout change (panel toggles, console open/close) so the canvas is measured before it is framed. Re-measures the dock before the scheduled fit.
   */
  scheduleFitToViewport(): void {
    if (typeof setTimeout === 'undefined') return;
    if (this.fitTimer) clearTimeout(this.fitTimer);
    this.fitTimer = setTimeout(() => {
      this.fitTimer = undefined;
      this.deps.beforeScheduledFit?.();
      void this.deps.fitToViewport();
    }, 300);
  }

  /**
   * @description Frames the whole workflow inside the canvas, honouring the fit padding.
   * @returns Resolves when the viewport has accepted the fit, or immediately when the diagram is not ready.
   */
  async fitDiagramToViewport(): Promise<void> {
    const viewport = this.deps.viewportService;
    if (!viewport || !this.deps.diagramService?.isInitialized()) return;
    try {
      await viewport.zoomToFit({ padding: this.deps.canvasFitPadding() });
    } catch {
      // A detached or not-yet-measured canvas rejects the fit; the next
      // layout change retries.
    }
  }

  /**
   * @description Zooms the canvas in one explicit step (P4-10/UI7). Exposed for the toolbar controls and the shortcut surface; the viewport clamps to its own bounds.
   * @returns Resolves when the viewport has applied the zoom, or immediately when the diagram is not ready.
   */
  zoomCanvasIn(): Promise<void> {
    return this.zoomCanvasBy(GRAPH_CANVAS_ZOOM_STEP);
  }

  /**
   * @description Zooms the canvas out one explicit step (P4-10/UI7). Exposed for the toolbar controls and the shortcut surface; the viewport clamps to its own bounds.
   * @returns Resolves when the viewport has applied the zoom, or immediately when the diagram is not ready.
   */
  zoomCanvasOut(): Promise<void> {
    return this.zoomCanvasBy(1 / GRAPH_CANVAS_ZOOM_STEP);
  }

  /**
   * @description Fits the workflow content to the canvas (P4-10/UI7 explicit fit control).
   * @returns Resolves when the viewport has accepted the fit, or immediately when the diagram is not ready.
   */
  fitCanvasToContent(): Promise<void> {
    return this.fitDiagramToViewport();
  }

  /**
   * @description Applies a bounded zoom factor to the connected viewport.
   * @param factor - Multiplier applied to the current viewport scale.
   * @returns Resolves when the viewport has applied the zoom, or immediately when the diagram is not ready.
   */
  async zoomCanvasBy(factor: number): Promise<void> {
    const viewport = this.deps.viewportService;
    if (!viewport || !this.deps.diagramService?.isInitialized()) return;
    try {
      await viewport.zoom(factor);
    } catch {
      // A detached or not-yet-measured canvas rejects the zoom; the next
      // gesture or layout pass retries.
    }
  }

  /**
   * @description Fits a restored document once ng-diagram has measured and initialized.
   * @param attempts - Maximum number of 150 ms polling attempts before giving up.
   * @returns Resolves after a fit succeeds or the attempts are exhausted.
   */
  async fitRestoredDiagramWhenReady(attempts = 20): Promise<void> {
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      if (this.deps.viewportService && this.deps.diagramService?.isInitialized()) {
        if (typeof requestAnimationFrame !== 'undefined') {
          await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        }
        await this.fitDiagramToViewport();
        return;
      }
      await new Promise<void>((resolve) => setTimeout(resolve, 150));
    }
  }
}
