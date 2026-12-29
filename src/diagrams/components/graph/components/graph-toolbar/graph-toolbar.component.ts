import {
  Component,
  ElementRef,
  HostListener,
  inject,
  input,
  output,
  computed,
  signal,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { DcfButtonComponent, DcfCheckboxComponent, DcfIconComponent, DcfSpinnerComponent } from '@decaf-ts/for-angular';
import { GraphHistoryService } from '../../services/GraphHistoryService';
import { GraphSaveService } from '../../services/GraphSaveService';
import { GraphAutoSaveService } from '../../services/GraphAutoSaveService';
import { GraphKeyboardShortcutsService } from '../../services/GraphKeyboardShortcutsService';
import { GraphEngineCapabilityService } from '../../capabilities';
import { GraphCanvasControlService } from '../graph-renderer/graph-canvas-control.service';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { graphInspection } from '../../execution/GraphInspectionStore';
import { GraphNodeExecutionService } from '../../execution/GraphNodeExecutionService';
import { GraphTranslateService } from '../../i18n/graph-translate.service';
import { GraphVisualState } from '@decaf-ts/as-graph/shared';
import type { GraphWorkflowSnapshot } from '@decaf-ts/as-graph/shared';
import type { GraphValidationIssue } from '../../validation';
import type { IGraphToolbarTheme } from './theme';
import { graphToolbarTheme } from './theme';

/** Snapshot form the toolbar hands to its restore callback: the canonical wrapper (§4.26 R2-2). */
export type GraphToolbarRestoreSnapshot = GraphWorkflowSnapshot;

/**
 * Graph editor toolbar: run/autosave toggles plus undo/redo/save controls,
 * wired to the history, save, autosave, and keyboard-shortcut services and
 * emitting restore requests for undo/redo. Built on the kit standard: kit
 * buttons, icons, spinner and auto-save switch, with the Tailwind class map in
 * `theme.ts` and no component stylesheet.
 */
@Component({
  selector: 'app-graph-toolbar',
  standalone: true,
  imports: [DcfButtonComponent, DcfCheckboxComponent, DcfIconComponent, DcfSpinnerComponent],
  templateUrl: './graph-toolbar.component.html',
})
export class GraphToolbarComponent implements OnInit, OnDestroy {
  /** Tailwind class map of the component (`theme.ts`). */
  protected readonly theme: IGraphToolbarTheme = graphToolbarTheme;

  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly history = inject(GraphHistoryService);
  readonly saveService = inject(GraphSaveService);
  private readonly autoSave = inject(GraphAutoSaveService);
  private readonly shortcuts = inject(GraphKeyboardShortcutsService);
  private readonly capabilities = inject(GraphEngineCapabilityService);
  /** Canvas viewport/expansion bridge registered by the active renderer (P4-10/UI7). */
  private readonly canvasControls = inject(GraphCanvasControlService);
  private readonly documentStore = inject(GraphWorkflowDocumentStore);
  private readonly nodeExecution = inject(GraphNodeExecutionService);
  private readonly i18n = inject(GraphTranslateService);

  readonly workflowId = input.required<string>();
  readonly canRun = input<boolean>(true);
  readonly workflowRunnable = input<boolean>(true);
  readonly isRunning = input<boolean>(false);
  /**
   * Whether the editor's validity projection marks the graph invalid
   * (D5/G3-17): an invalid graph must never be submittable, so the Run
   * affordance is disabled and its title surfaces the issue count.
   */
  readonly invalid = input<boolean>(false);
  /** Structured graph validation issues backing {@link invalid} (D5/G3-16). */
  readonly validationIssues = input<GraphValidationIssue[]>([]);
  readonly runWorkflowEvent = output<void>();
  /**
   * Requests cancellation of the in-flight run (G3-34): the page owns the run
   * client and the run id, so the toolbar only forwards the intent.
   */
  readonly cancelWorkflowEvent = output<void>();
  readonly saveWorkflowEvent = output<void>();
  /**
   * R2-3(9) (round-2): requests the editor return to the edit (unfaded)
   * mode after a run. The page owns the execution/inspection stores, so the
   * toolbar only forwards the intent.
   */
  readonly editWorkflowEvent = output<void>();
  /**
   * Whether a run has happened (R2-3(9)/(10)): the toolbar shows the return
   * to edit mode affordance only when the canvas carries run state.
   */
  readonly hasRun = input<boolean>(false);
  readonly restoreSnapshotEvent = output<GraphToolbarRestoreSnapshot>();
  /** Emits when the user asks to auto-arrange the workflow layout. */
  readonly arrangeWorkflowEvent = output<void>();

  readonly autoSaveEnabled = this.autoSave.enabled;
  readonly isSaving = this.saveService.saving;

  /** Whether the selected engine allows editing/saving a workflow. */
  readonly canSaveWorkflow = this.capabilities.canUpdateWorkflow;
  /** Whether the selected engine allows running a workflow. */
  readonly canRunWorkflow = this.capabilities.canRunWorkflow;
  /** Human-readable label for the selected engine, if any. */
  readonly engineLabel = this.capabilities.engineLabel;

  readonly canUndo = computed(() => {
    if (this.autoSaveEnabled()) return false;
    return this.history.canUndoFor(this.workflowId());
  });

  readonly canRedo = computed(() => {
    if (this.autoSaveEnabled()) return false;
    return this.history.canRedoFor(this.workflowId());
  });

  readonly saveMessage = signal<string | null>(null);
  readonly saveError = signal<string | null>(null);
  /** Whether the Save status menu (save now + auto-save) is open. */
  readonly saveMenuOpen = signal(false);

  /** Rounded canvas zoom percentage shown by the +/− control cluster (UI7). */
  readonly zoomPercent = this.canvasControls.zoomPercent;
  /** Whether the canvas can zoom in any further (UI7). */
  readonly canZoomIn = this.canvasControls.canZoomIn;
  /** Whether the canvas can zoom out any further (UI7). */
  readonly canZoomOut = this.canvasControls.canZoomOut;
  /** Whether node faces render their full contextual detail (UI7). */
  readonly nodesExpanded = this.canvasControls.nodesExpanded;

  /**
   * Whether Run is blocked (D5/G3-17): the backend must be available, no run
   * may be in flight, the editor's validity projection must not mark the graph
   * invalid, and the selected engine's capability manifest must not declare run
   * `NOT_SUPPORTED` (SAA-707). An invalid graph is never submittable.
   */
  readonly runDisabled = computed(
    () =>
      !this.canRun() ||
      this.isRunning() ||
      this.debugRunning() ||
      this.invalid() ||
      !this.workflowRunnable() ||
      !this.canRunWorkflow()
  );

  /** Whether a node Test step is currently running. */
  readonly debugRunning = this.nodeExecution.isRunning;
  /** Last node Test-step error, if any. */
  readonly debugError = this.nodeExecution.lastError;

  private readonly failedNodeId = computed<string | null>(() => {
    for (const [nodeId, payload] of Object.entries(graphInspection.inspections())) {
      if (String(payload?.state ?? '') === GraphVisualState.FAILED) return nodeId;
    }
    return null;
  });

  /** Whether the failed node may be retried now. */
  readonly canRetryFailedNode = computed(
    () => this.capabilities.canTestStep() && !!this.failedNodeId() && !this.isRunning() && !this.debugRunning()
  );

  /** Locale-resolved retry-failed-node label. */
  readonly retryFailedLabel = computed(() =>
    this.i18n.key('graph.editor.toolbar.retry-failed-node', 'Retry failed node')
  );

  /** Locale-resolved debug-failure label. */
  readonly debugErrorLabel = computed(() => this.i18n.key('graph.editor.toolbar.debug-failed', 'Debug run failed'));

  /** Run affordance title, surfacing the capability block or issue count. */
  readonly runTitle = computed(() =>
    !this.canRunWorkflow()
      ? 'The selected engine does not support running workflows'
      : !this.workflowRunnable()
        ? 'This workflow is a read-only canonical document, not a deployed job, so it cannot be run'
        : this.invalid()
          ? `Fix ${this.validationIssues().length} graph validation issue(s) before running`
          : 'Start workflow'
  );

  /**
   * Whether Save is blocked (R2-3(8)): a loose/invalid graph must fail
   * validation on save exactly as it does on Run (D5/G3-17), and the selected
   * engine's capability manifest must not declare edit/update `NOT_SUPPORTED`
   * (SAA-707). An invalid graph is never submittable from the toolbar, so Save
   * is disabled and its title surfaces the structured issue count.
   */
  readonly saveDisabled = computed(() => this.isSaving() || this.invalid() || !this.canSaveWorkflow());

  /** Save affordance title, surfacing the capability block or issue count. */
  readonly saveTitle = computed(() =>
    !this.canSaveWorkflow()
      ? 'The selected engine does not support editing/saving workflows'
      : this.invalid()
        ? `Fix ${this.validationIssues().length} graph validation issue(s) before saving`
        : 'Save workflow'
  );

  ngOnInit(): void {
    this.history.setActiveWorkflow(this.workflowId());
    this.shortcuts.configure(this.workflowId(), (snapshot) => {
      this.restoreSnapshotEvent.emit(snapshot);
    });
    this.shortcuts.attach();
    void this.capabilities.load().catch(() => undefined);
  }

  ngOnDestroy(): void {
    this.shortcuts.detach();
  }

  onUndo(): void {
    const entry = this.history.undo(this.workflowId());
    if (entry) {
      this.restoreSnapshotEvent.emit(entry.snapshot);
    }
  }

  onRedo(): void {
    const entry = this.history.redo(this.workflowId());
    if (entry) {
      this.restoreSnapshotEvent.emit(entry.snapshot);
    }
  }

  /**
   * Requests an auto-arrange of the current workflow (DECAF-50 §4.12). The
   * document store commits the layout through the same drag-end path a drag uses,
   * so a run in flight must never be disturbed by a re-arrange.
   */
  onArrange(): void {
    if (this.isRunning()) return;
    this.arrangeWorkflowEvent.emit();
  }

  /** Zooms the canvas in one explicit step (P4-10/UI7). */
  onZoomIn(): void {
    this.canvasControls.zoomIn();
  }

  /** Zooms the canvas out one explicit step (P4-10/UI7). */
  onZoomOut(): void {
    this.canvasControls.zoomOut();
  }

  /** Fits the whole workflow into the canvas (P4-10/UI7). */
  onZoomToFit(): void {
    this.canvasControls.fitToContent();
  }

  /** Expands the contextual detail of every node on the canvas (P4-10/UI7). */
  onExpandAllNodes(): void {
    this.canvasControls.expandAllNodes();
  }

  /** Collapses every node to its compact canvas face (P4-10/UI7). */
  onCollapseAllNodes(): void {
    this.canvasControls.collapseAllNodes();
  }

  /**
   * Applies the auto-save switch state emitted by the kit checkbox.
   *
   * @param event - Change detail emitted by `ngx-decaf-checkbox`; `value` is `'true'` when on.
   */
  onAutoSaveToggle(event: { value?: unknown }): void {
    this.autoSave.setEnabled(event.value === 'true');
  }

  async onSave(): Promise<void> {
    // R2-3(8): a loose/invalid graph must fail validation on save exactly
    // as it does on Run — an invalid graph is never submittable.
    if (this.saveDisabled()) return;
    this.saveMenuOpen.set(false);
    this.saveWorkflowEvent.emit();
  }

  /** Toggles the compact Save status menu (save now + auto-save). */
  toggleSaveMenu(): void {
    this.saveMenuOpen.update((open) => !open);
  }

  /** Saves from the Save status menu and closes it. */
  async onSaveFromMenu(): Promise<void> {
    if (this.saveDisabled()) return;
    this.saveMenuOpen.set(false);
    this.saveWorkflowEvent.emit();
  }

  /**
   * Closes the save status menu when a click lands outside the toolbar.
   *
   * @param event - The document click event.
   */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.saveMenuOpen.set(false);
    }
  }

  /**
   * Returns the editor to edit (unfaded) mode after a run (R2-3(9)). The page
   * owns the execution/inspection stores and clears the run state there.
   */
  onEdit(): void {
    this.editWorkflowEvent.emit();
  }

  onRun(): void {
    // D5/G3-17: an invalid graph is never submittable from the toolbar.
    if (this.runDisabled()) return;
    this.runWorkflowEvent.emit();
  }

  /**
   * Retries the failed node from the current document and opens its inspection.
   */
  async onRetryFromFailed(): Promise<void> {
    const nodeId = this.failedNodeId();
    const document = this.documentStore.document();
    if (!nodeId || !document || this.debugRunning()) return;
    const inputs: Record<string, unknown> = {};
    for (const port of document.inputs ?? []) {
      if (port.defaultValue !== undefined) inputs[port.id] = port.defaultValue;
    }
    try {
      await this.nodeExecution.retryFromFailed(document, nodeId, { inputs });
      graphInspection.open(nodeId);
    } catch {
      return;
    }
  }

  /**
   * Forwards a run-cancel request (G3-34) while a run is in flight.
   */
  onCancel(): void {
    if (!this.isRunning()) return;
    this.cancelWorkflowEvent.emit();
  }
}
