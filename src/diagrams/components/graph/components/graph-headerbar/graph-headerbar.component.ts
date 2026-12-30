import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  HostListener,
  ViewChild,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import type { GraphWorkflowDocument } from '@decaf-ts/as-graph/shared';
import { DcfContextMenuComponent, DcfIconComponent } from '@decaf-ts/for-angular';
import type { IContextMenuItem } from '@decaf-ts/for-angular';
import { GraphEngineCapabilityService } from '../../capabilities';
import { GraphTranslateService } from '../../i18n/graph-translate.service';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { GraphWorkflowTransferService } from '../../services/GraphWorkflowTransferService';
import type { GraphWorkflowTemplate } from '../../templates/GraphWorkflowTemplates';
import { GraphTemplatesGalleryComponent } from '../graph-templates-gallery/graph-templates-gallery.component';

type GraphHeaderTab = 'editor' | 'executions' | 'evaluations';

interface GraphHeaderAction {
  id: string;
  label: string;
  icon: 'download' | 'upload' | 'templates' | 'copy' | 'settings';
}
/**
 * Graph page header bar: project/workflow title, contextual actions and
 * navigation affordances shared by the graph editor layout.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-headerbar',
  templateUrl: './graph-headerbar.component.html',
  styleUrls: ['./graph-headerbar.component.scss'],
  imports: [CommonModule, DcfContextMenuComponent, DcfIconComponent, GraphTemplatesGalleryComponent],
  standalone: true,
})
export class GraphHeaderbarComponent {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly capabilities = inject(GraphEngineCapabilityService);
  private readonly i18n = inject(GraphTranslateService);
  private readonly documentStore = inject(GraphWorkflowDocumentStore);
  private readonly transfer = inject(GraphWorkflowTransferService);

  readonly projectName = input('Personal');
  readonly workflowName = input('My workflow 2');

  /**
   * Whether the selected engine explicitly advertises version history. Publish/
   * draft and node versioning are backlog (09 §6 / C3); the version-history
   * control is rendered only when this gate is true, so no dead control shows.
   */
  readonly canVersionHistory = this.capabilities.canUseVersioning;
  /** Locale-resolved accessible label for the version-history control. */
  readonly versionHistoryLabel = computed(() =>
    this.i18n.key('graph.editor.headerbar.version-history', 'Version history')
  );
  /** Emitted when the version-history control is activated by the host. */
  readonly versionHistoryRequestedEvent = output<void>();

  /** Whether the store currently holds a document that can be exported (UI5). */
  readonly canExport = computed(() => Boolean(this.documentStore.signals.document()));
  /** Emitted after a successful import or template selection with the new document. */
  readonly documentImportedEvent = output<GraphWorkflowDocument>();
  /** Emitted after an export with the serialised JSON and filename (UI5). */
  readonly documentExportedEvent = output<{ filename: string; json: string }>();
  /** Emitted when the user opens the templates gallery (UI6). */
  readonly templatesRequestedEvent = output<void>();

  readonly activeTab = signal<GraphHeaderTab>('editor');
  readonly editingName = signal(false);
  readonly draftWorkflowName = signal('');
  readonly actionsOpen = signal(false);
  readonly tags = signal<string[]>([]);
  readonly addingTag = signal(false);
  readonly draftTag = signal('');
  readonly selectedAction = signal<string | null>(null);
  /** Whether the templates gallery is open. */
  readonly templatesOpen = signal(false);
  /** Last import/export transfer error, if any. */
  readonly transferError = signal<string | null>(null);

  @ViewChild('importInput') private importInput?: ElementRef<HTMLInputElement>;
  /** Trigger element the workflow actions context menu anchors to. */
  private readonly actionsAnchorSignal = signal<HTMLElement | null>(null);

  readonly actions: GraphHeaderAction[] = [
    { id: 'import', label: 'Import JSON', icon: 'upload' },
    { id: 'export', label: 'Export JSON', icon: 'download' },
    { id: 'templates', label: 'Start from template', icon: 'templates' },
    { id: 'duplicate', label: 'Duplicate workflow', icon: 'copy' },
    { id: 'settings', label: 'Workflow settings', icon: 'settings' },
  ];

  /** Localized accessible name and menu label of the workflow actions context menu. */
  protected readonly actionsMenuLabel = computed(() =>
    this.i18n.key('graph.editor.headerbar.actions_menu', 'Workflow actions')
  );

  /** Rows of the workflow actions context menu (the headerbar "..." button). */
  protected readonly actionMenuItems = computed<readonly IContextMenuItem[]>(() =>
    this.actions.map((action) => ({
      id: action.id,
      label: this.actionLabel(action),
      literal: true,
      icon: this.actionMenuIcon(action),
      disabled: action.id === 'export' && !this.canExport(),
    }))
  );

  startEditingName(): void {
    this.draftWorkflowName.set(this.workflowName());
    this.editingName.set(true);
  }

  saveWorkflowName(): void {
    const nextName = this.draftWorkflowName().trim();
    if (!nextName) {
      this.cancelEditingName();
      return;
    }

    this.draftWorkflowName.set(nextName);
    this.editingName.set(false);
  }

  cancelEditingName(): void {
    this.draftWorkflowName.set(this.workflowName());
    this.editingName.set(false);
  }

  setActiveTab(tab: GraphHeaderTab): void {
    this.activeTab.set(tab);
  }

  toggleActionsMenu(event?: Event): void {
    if (!this.actionsOpen()) {
      const trigger = (event?.currentTarget ?? event?.target) as HTMLElement | null;
      this.actionsAnchorSignal.set(trigger ?? null);
    }
    this.actionsOpen.update((open) => !open);
  }

  /** Anchor element of the workflow actions context menu (the headerbar trigger). */
  protected actionsAnchor(): HTMLElement | null {
    return this.actionsAnchorSignal();
  }

  /** Closes the workflow actions context menu. */
  closeActionsMenu(): void {
    this.actionsOpen.set(false);
  }

  /** Runs the chosen workflow actions context menu row. */
  onActionSelected(item: IContextMenuItem): void {
    this.runAction(item.id);
  }

  /** Tabler icon name of a workflow action row. */
  private actionMenuIcon(action: GraphHeaderAction): string {
    return action.icon === 'templates' ? 'layout-grid' : action.icon;
  }

  runAction(actionId: string): void {
    this.selectedAction.set(actionId);
    this.actionsOpen.set(false);
    switch (actionId) {
      case 'import':
        this.openImportDialog();
        break;
      case 'export':
        this.exportWorkflow();
        break;
      case 'templates':
        this.openTemplates();
        break;
    }
  }

  /** Locale-resolved label for an action menu entry. */
  actionLabel(action: GraphHeaderAction): string {
    return this.i18n.key(`graph.editor.headerbar.action.${action.id}`, action.label);
  }

  /** Requests that the host open the workflow version history. */
  openVersionHistory(): void {
    this.versionHistoryRequestedEvent.emit();
  }

  /**
   * Exports the current canonical document as a downloaded JSON file (UI5). Emits
   * {@link documentExported} so a host can additionally copy/persist the payload.
   */
  exportWorkflow(): void {
    this.transferError.set(null);
    try {
      const document = this.documentStore.document();
      if (!document) {
        this.transferError.set(
          this.i18n.key('graph.editor.transfer.export-empty', 'There is no workflow to export yet.')
        );
        return;
      }
      const json = this.transfer.exportJson(document);
      const filename = this.transfer.filenameFor(document);
      this.transfer.downloadJson(json, filename);
      this.documentExportedEvent.emit({ filename, json });
    } catch (error) {
      this.transferError.set(error instanceof Error ? error.message : String(error));
    }
  }

  /** Opens the platform file picker for the JSON import (UI5). */
  openImportDialog(): void {
    this.transferError.set(null);
    this.importInput?.nativeElement.click();
  }

  /**
   * Imports the selected file into the document store: a canonical document is
   * validated and loaded directly; any other JSON falls back to the best-effort n8n
   * mapper (OD8). Success emits {@link documentImported}; failure surfaces a message.
   */
  async onImportFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.transferError.set(null);
    try {
      const outcome = await this.transfer.importFile(file);
      this.templatesOpen.set(false);
      this.documentImportedEvent.emit(outcome.document);
    } catch (error) {
      this.transferError.set(error instanceof Error ? error.message : String(error));
    } finally {
      input.value = '';
    }
  }

  /** Opens the templates gallery (UI6). */
  openTemplates(): void {
    this.transferError.set(null);
    this.templatesOpen.set(true);
    this.templatesRequestedEvent.emit();
  }

  /** Loads a starter template as the active document (UI6). */
  onTemplateSelected(template: GraphWorkflowTemplate): void {
    this.transferError.set(null);
    try {
      const document = this.transfer.applyTemplate(template);
      this.documentImportedEvent.emit(document);
      this.templatesOpen.set(false);
    } catch (error) {
      this.transferError.set(error instanceof Error ? error.message : String(error));
    }
  }

  /** Closes the templates gallery without changing the document. */
  dismissTemplates(): void {
    this.templatesOpen.set(false);
  }

  openTagInput(): void {
    this.draftTag.set('');
    this.addingTag.set(true);
  }

  addTag(): void {
    const nextTag = this.draftTag().trim();
    if (!nextTag) {
      this.addingTag.set(false);
      return;
    }

    if (!this.tags().includes(nextTag)) {
      this.tags.update((tags) => [...tags, nextTag]);
    }

    this.draftTag.set('');
    this.addingTag.set(false);
  }

  cancelTag(): void {
    this.draftTag.set('');
    this.addingTag.set(false);
  }

  removeTag(tag: string): void {
    this.tags.update((tags) => tags.filter((entry) => entry !== tag));
  }

  trackAction(_: number, action: GraphHeaderAction): string {
    return action.id;
  }

  trackTag(_: number, tag: string): string {
    return tag;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.actionsOpen.set(false);
      this.addingTag.set(false);
      if (this.editingName()) {
        this.cancelEditingName();
      }
    }
  }
}
