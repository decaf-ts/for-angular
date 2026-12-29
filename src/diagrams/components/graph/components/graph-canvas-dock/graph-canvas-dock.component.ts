import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { DcfButtonComponent, DcfIconComponent, DcfTooltipDirective } from '@decaf-ts/for-angular';
import { GraphCanvasControlService } from '../graph-renderer/graph-canvas-control.service';
import type { IGraphCanvasDockTheme } from './theme';
import { graphCanvasDockTheme } from './theme';

/**
 * Canvas control dock: the floating bottom-left pill with Fit, Zoom in, Zoom out
 * and Arrange icon buttons. It drives the viewport through
 * {@link GraphCanvasControlService} and emits the arrange intent to its host so
 * the host keeps the history/autosave bookkeeping. Built on the kit standard:
 * `ngx-decaf-button` and `ngx-decaf-icon`, tooltips through the kit
 * `ngx-decaf-tooltip` directive, and the Tailwind class map in `theme.ts`.
 */
@Component({
  selector: 'app-graph-canvas-dock',
  standalone: true,
  imports: [DcfButtonComponent, DcfIconComponent, DcfTooltipDirective],
  templateUrl: './graph-canvas-dock.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GraphCanvasDockComponent {
  /** Tailwind class map of the component (`theme.ts`). */
  protected readonly theme: IGraphCanvasDockTheme = graphCanvasDockTheme;

  private readonly canvasControls = inject(GraphCanvasControlService);

  /** Whether a workflow run is in flight; arrange is unavailable while running. */
  readonly isRunning = input<boolean>(false);

  /** Emits when the user asks to auto-arrange the workflow layout. */
  readonly arrangeWorkflowEvent = output<void>();

  /** Whether the canvas can zoom in any further. */
  readonly canZoomIn = this.canvasControls.canZoomIn;
  /** Whether the canvas can zoom out any further. */
  readonly canZoomOut = this.canvasControls.canZoomOut;
  /** Whether the arrange action is disabled (a run in flight must not be disturbed). */
  readonly arrangeDisabled = computed(() => this.isRunning());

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

  /** Requests an auto-arrange of the current workflow. */
  handleArrange(): void {
    if (this.arrangeDisabled()) return;
    this.arrangeWorkflowEvent.emit();
  }
}
