import {
  Component,
  inject,
  input,
  output,
  computed,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { DcfButtonComponent, DcfIconComponent } from '@decaf-ts/for-angular';
import { GraphHistoryService } from '../../services/GraphHistoryService';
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
 * Graph editor toolbar: undo/redo/arrange, node expand/collapse, the centered
 * Start/Cancel run affordance and the status/retry chips, wired to the history,
 * autosave, capability and keyboard-shortcut services and emitting restore
 * requests for undo/redo. Save and its Auto-save switch live in the page's
 * top row. Built on the kit standard: kit buttons and icons, with the Tailwind
 * class map in `theme.ts` and no component stylesheet.
 */
@Component({
  selector: 'ngx-decaf-graph-toolbar',
  standalone: true,
  imports: [DcfButtonComponent, DcfIconComponent],
  templateUrl: './graph-toolbar.component.html',
})
export class GraphToolbarComponent implements OnInit, OnDestroy {
  /** Tailwind class map of the component (`theme.ts`). */
  protected readonly theme: IGraphToolbarTheme = graphToolbarTheme;

  private readonly history = inject(GraphHistoryService);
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

  /** Whether the selected engine allows running a workflow. */
  readonly canRunWorkflow = this.capabilities.canRunWorkflow;
  /** Human-readable label for the selected engine, if any. */
  readonly engineLabel = this.capabilities.engineLabel;

  /** Whether Undo is available for the active workflow; never while auto-save is enabled. */
  readonly canUndo = computed(() => {
    this.history.revision();
    if (this.autoSave.enabled()) return false;
    return this.history.canUndoFor(this.workflowId());
  });

  /** Whether Redo is available for the active workflow; never while auto-save is enabled. */
  readonly canRedo = computed(() => {
    this.history.revision();
    if (this.autoSave.enabled()) return false;
    return this.history.canRedoFor(this.workflowId());
  });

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
   * host owns the history/autosave bookkeeping, and a run in flight must never
   * be disturbed by a re-arrange.
   */
  onArrange(): void {
    if (this.isRunning()) return;
    this.arrangeWorkflowEvent.emit();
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
