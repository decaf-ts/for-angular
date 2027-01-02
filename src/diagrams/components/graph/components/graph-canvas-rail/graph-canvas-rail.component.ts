import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { DcfButtonComponent, DcfIconComponent, DcfTooltipDirective } from '@decaf-ts/for-angular';
import { GraphTranslateService } from '../../i18n/graph-translate.service';
import type { IGraphCanvasRailTheme } from './theme';
import { graphCanvasRailTheme } from './theme';

/**
 * Canvas right rail: the floating vertical pill with Node, Search, Note,
 * Inspector and Assistant icon buttons, matching the n8n canvas toolbar. It is
 * presentational: every button emits an intent (plus the panel toggle) and the
 * host owns the palette, sticky-note and inspector dock state. Built on the kit
 * standard: `ngx-decaf-button`, `ngx-decaf-icon`, tooltips through the kit
 * `ngx-decaf-tooltip` directive, and the Tailwind class map in `theme.ts`.
 */
@Component({
  selector: 'ngx-decaf-graph-canvas-rail',
  standalone: true,
  imports: [DcfButtonComponent, DcfIconComponent, DcfTooltipDirective],
  templateUrl: './graph-canvas-rail.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GraphCanvasRailComponent {
  /** Tailwind class map of the component (`theme.ts`). */
  protected readonly theme: IGraphCanvasRailTheme = graphCanvasRailTheme;

  private readonly i18n = inject(GraphTranslateService);

  /** Whether the active engine allows editing the workflow document. */
  readonly canEdit = input<boolean>(true);
  /** Whether the right inspector dock is currently open. */
  readonly panelOpen = input<boolean>(false);
  /** Whether the add-node palette is currently open. */
  readonly paletteOpen = input<boolean>(false);

  /** Emits when the user asks to open or close the add-node palette. */
  readonly addNodeEvent = output<void>();
  /** Emits when the user asks to open the command palette. */
  readonly searchEvent = output<void>();
  /** Emits when the user asks to add a sticky note to the canvas. */
  readonly addNoteEvent = output<void>();
  /** Emits when the user asks to toggle the right inspector dock. */
  readonly panelToggleEvent = output<void>();

  /** Accessible group name of the rail. */
  protected readonly railLabel = computed(() => this.i18n.key('graph.editor.rail.aria', 'Canvas tools'));
  /** Accessible label and tooltip of the add-node control. */
  protected readonly addNodeLabel = computed(() => this.i18n.key('graph.editor.rail.add-node', 'Add node'));
  /** Accessible label and tooltip of the search control. */
  protected readonly searchLabel = computed(() =>
    this.i18n.key('graph.editor.rail.search', 'Search commands')
  );
  /** Accessible label and tooltip of the sticky-note control. */
  protected readonly noteLabel = computed(() =>
    this.i18n.key('graph.editor.rail.note', 'Add sticky note')
  );
  /** Accessible label and tooltip of the inspector panel control. */
  protected readonly panelLabel = computed(() =>
    this.i18n.key('graph.editor.rail.panel', 'Toggle inspector')
  );
  /** Accessible label of the assistant control. */
  protected readonly assistantLabel = computed(() =>
    this.i18n.key('graph.editor.rail.assistant', 'AI assistant')
  );
  /** Tooltip explaining why the assistant control is unavailable. */
  protected readonly assistantTitle = computed(() =>
    this.i18n.key('graph.editor.rail.assistant-unavailable', 'AI assistant is not available yet')
  );

  /** Requests the add-node palette; ignored while the document is read-only. */
  handleAddNode(): void {
    if (!this.canEdit()) return;
    this.addNodeEvent.emit();
  }

  /** Requests the command palette. */
  handleSearch(): void {
    this.searchEvent.emit();
  }

  /** Requests a new sticky note; ignored while the document is read-only. */
  handleAddNote(): void {
    if (!this.canEdit()) return;
    this.addNoteEvent.emit();
  }

  /** Requests toggling the right inspector dock. */
  handlePanelToggle(): void {
    this.panelToggleEvent.emit();
  }
}
