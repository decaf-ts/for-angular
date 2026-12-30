/**
 * @module for-angular/graph/components/graph-templates-gallery/graph-templates-gallery.component
 * @summary Templates gallery / start-from-template surface for the graph editor (UI6).
 * @description A dismissible dialog listing the built-in {@link GRAPH_WORKFLOW_TEMPLATES}
 * and offering the JSON import path, so the empty editor has the three onboarding
 * entry points the review asks for (blank / template / import). It is presentational:
 * selection is emitted to the host, which owns the document store; every label is a
 * graph locale key resolved through {@link GraphTranslateService}.
 */
import { CommonModule } from '@angular/common';
import { Component, HostListener, computed, inject, input, output } from '@angular/core';
import { DcfIconComponent } from '@decaf-ts/for-angular';
import { GraphTranslateService } from '../../i18n/graph-translate.service';
import { GRAPH_WORKFLOW_TEMPLATES, type GraphWorkflowTemplate } from '../../templates/GraphWorkflowTemplates';

/**
 * Templates gallery dialog: lists starter workflows and exposes an import action.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-templates-gallery',
  templateUrl: './graph-templates-gallery.component.html',
  styleUrls: ['./graph-templates-gallery.component.scss'],
  imports: [CommonModule, DcfIconComponent],
  standalone: true,
})
export class GraphTemplatesGalleryComponent {
  private readonly i18n = inject(GraphTranslateService);

  /** Whether the dialog is visible. */
  readonly open = input(false);
  /** Templates to show; defaults to the built-in gallery. */
  readonly templates = input<readonly GraphWorkflowTemplate[]>(GRAPH_WORKFLOW_TEMPLATES);

  /** Emits the template the user chose. */
  readonly templateSelectedEvent = output<GraphWorkflowTemplate>();
  /** Emits when the user asks to import a JSON file instead. */
  readonly importRequestedEvent = output<void>();
  /** Emits when the dialog is dismissed (close button, backdrop, Escape). */
  readonly dismissedEvent = output<void>();

  /** Locale-resolved dialog title. */
  readonly title = computed(() => this.i18n.key('graph.editor.templates.title', 'Start from a template'));
  /** Locale-resolved dialog subtitle. */
  readonly subtitle = computed(() =>
    this.i18n.key('graph.editor.templates.subtitle', 'Choose a starter workflow, or import an existing JSON file.')
  );
  /** Locale-resolved import-button label. */
  readonly importLabel = computed(() => this.i18n.key('graph.editor.templates.import', 'Import JSON'));
  /** Locale-resolved use-template label. */
  readonly useLabel = computed(() => this.i18n.key('graph.editor.templates.use', 'Use template'));
  /** Locale-resolved close-button label. */
  readonly closeLabel = computed(() => this.i18n.key('graph.editor.templates.close', 'Close'));

  /**
   * Emits the chosen template.
   *
   * @param template - The template the user selected.
   */
  selectTemplate(template: GraphWorkflowTemplate): void {
    this.templateSelectedEvent.emit(template);
  }

  /** Emits a request to import a JSON file instead of using a template. */
  requestImport(): void {
    this.importRequestedEvent.emit();
  }

  /** Emits a dismissal of the dialog. */
  dismiss(): void {
    this.dismissedEvent.emit();
  }

  /** Dismisses the dialog on Escape when it is open. */
  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open()) this.dismiss();
  }

  /** Accessible label combining the template name and description. */
  templateLabel(template: GraphWorkflowTemplate): string {
    return `${template.name}. ${template.description}`;
  }
}
