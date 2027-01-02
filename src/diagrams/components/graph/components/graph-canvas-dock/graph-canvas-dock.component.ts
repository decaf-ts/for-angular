import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DcfButtonComponent, DcfIconComponent, DcfTooltipDirective } from '@decaf-ts/for-angular';
import { GraphCanvasControlService } from '../graph-renderer/graph-canvas-control.service';
import type { IGraphCanvasDockTheme } from './theme';
import { graphCanvasDockTheme } from './theme';

/**
 * Canvas control dock: the floating bottom-left pill with Fit, Zoom in and Zoom
 * out icon buttons. It drives the viewport through
 * {@link GraphCanvasControlService}. Built on the kit standard:
 * `ngx-decaf-button` and `ngx-decaf-icon`, tooltips through the kit
 * `ngx-decaf-tooltip` directive, and the Tailwind class map in `theme.ts`.
 */
@Component({
  selector: 'ngx-decaf-graph-canvas-dock',
  standalone: true,
  imports: [DcfButtonComponent, DcfIconComponent, DcfTooltipDirective],
  templateUrl: './graph-canvas-dock.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GraphCanvasDockComponent {
  /** Tailwind class map of the component (`theme.ts`). */
  protected readonly theme: IGraphCanvasDockTheme = graphCanvasDockTheme;

  private readonly canvasControls = inject(GraphCanvasControlService);

  /** Whether the canvas can zoom in any further. */
  readonly canZoomIn = this.canvasControls.canZoomIn;
  /** Whether the canvas can zoom out any further. */
  readonly canZoomOut = this.canvasControls.canZoomOut;

  /** Zooms the canvas in one explicit step. */
  handleZoomIn(): void {
    this.canvasControls.zoomIn();
  }

  /** Zooms the canvas out one explicit step. */
  handleZoomOut(): void {
    this.canvasControls.zoomOut();
  }

  /** Fits the whole workflow into the canvas. */
  handleFit(): void {
    this.canvasControls.fitToContent();
  }
}
