/**
 * @module harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component
 * @description Workflow editor canvas (`ngx-decaf-harness-workflow-canvas`).
 * @summary Loads workflows and agent profiles, edits a `WorkflowDocument`
 * through the palette, inspector, and edge controls, and drives
 * validate/save/publish/run/resume against the workflow API. Renders through
 * the external template and the `harnessWorkflowCanvasTheme` slots of
 * `theme.ts`; every visual class comes from the theme, the host palette follows
 * {@link NgxMediaService}, and the component implements `IDecafComponent` and
 * carries `@Dynamic()`.
 */
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnDestroy,
  OnInit,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  AngularEngineKeys,
  DcfTranslatePipe,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { harnessErrorMessage } from '../../api/errors';
import { HarnessUiApi, type WorkflowValidationResponse } from '../../api/harness-api.service';
import {
  BLOCK_PALETTE,
  type AgentProfileView,
  type BlockKind,
  type WorkflowBlock,
  type WorkflowDocument,
  type WorkflowRunEvent,
  type WorkflowRunView,
  type WorkflowView,
} from '../../api/types';
import { HarnessBlockInspector } from '../harness-block-inspector/harness-block-inspector.component';
import { HarnessBlockPalette } from '../harness-block-palette/harness-block-palette.component';
import { defaultDocument, deriveBlockMix, newBlock } from '../block-mix';
import {
  applyWorkflowRunEvent,
  isWorkflowRunTerminal,
  liveRunFromView,
  mergeWorkflowRunView,
  replayWorkflowRunEvents,
  type WorkflowLiveRun,
} from '../workflow-live-run';
import { buildWorkflowStage } from '../workflow-stage';
import type { IHarnessWorkflowCanvasTheme } from './theme';
import { harnessWorkflowCanvasTheme } from './theme';

/**
 * @description Local-storage key holding the id of the last workflow opened in
 * the canvas.
 * @summary Used to auto-select the most recently used workflow on load when
 * the route does not request a specific workflow id.
 * @const {string} LAST_WORKFLOW_KEY
 * @category Harness UI
 * @memberOf module:harness-ui/workflow/harness-workflow-canvas
 */
const LAST_WORKFLOW_KEY = 'decaf.harness.workflow.last';

/**
 * @description Workflow editor canvas (`ngx-decaf-harness-workflow-canvas`).
 * @summary Loads workflows and agent profiles, edits a {@link WorkflowDocument}
 * through the palette, inspector, and edge controls, and drives
 * validate/save/publish/run/resume against the workflow API. Derives the live
 * {@link BlockMix} for the header badge.
 *
 * The canvas toolbar offers a block-kind dropdown plus an "Add block" button
 * and a "Select block" dropdown that mirrors the click selection on the stage;
 * the selected stage node exposes `aria-pressed` and a selected badge. The page
 * host scrolls vertically so the taller editor (toolbar, scrollable stage with
 * its legend and scroll hint, edges, run panel) stays reachable inside the app
 * shell. On load the canvas auto-selects the route-requested workflow, else the
 * last workflow remembered in local storage, else the first saved workflow.
 *
 * Every visual class comes from {@link harnessWorkflowCanvasTheme}; the host
 * palette follows {@link NgxMediaService} through `enableDarkMode`. The
 * `workflow-*` data-testids are the verification contract.
 * @class HarnessWorkflowCanvas
 * @category Harness UI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-workflow-canvas',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DcfTranslatePipe, HarnessBlockPalette, HarnessBlockInspector],
  templateUrl: './harness-workflow-canvas.component.html',
  styleUrl: './harness-workflow-canvas.component.scss',
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessWorkflowCanvas
export class HarnessWorkflowCanvas implements IDecafComponent, OnInit, OnDestroy {
  /** Theme slots of the workflow canvas. */
  protected readonly theme: IHarnessWorkflowCanvasTheme = harnessWorkflowCanvasTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-workflow-canvas-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute, { optional: true });

  /** Whether workflows are being listed/saved. */
  readonly loading = signal(false);
  /** Latest load/mutation error message, when any. */
  readonly error = signal<string | undefined>(undefined);
  /** Latest success status message, when any. */
  readonly message = signal<string | undefined>(undefined);
  /** Workflow summaries shown as selectable chips. */
  readonly workflows = signal<WorkflowView[]>([]);
  /** Agent profiles offered to agent blocks in the inspector. */
  readonly agents = signal<AgentProfileView[]>([]);
  /** Currently selected workflow, when editing a persisted one. */
  readonly selected = signal<WorkflowView | undefined>(undefined);
  /** Editable workflow document (cloned from the selected workflow). */
  readonly doc = signal<WorkflowDocument>(defaultDocument());
  /** Workflow name draft. */
  readonly name = signal('Untitled workflow');
  /** Id of the stage node currently selected for the inspector. */
  readonly selectedNodeId = signal<string | undefined>(undefined);
  /** Block kind chosen in the toolbar dropdown for {@link addSelectedBlock}. */
  readonly addBlockKind = signal<BlockKind>('llm');
  /** Palette entries available for adding blocks. */
  readonly palette = BLOCK_PALETTE;
  /** Latest validation result for the document. */
  readonly validation = signal<WorkflowValidationResponse | undefined>(undefined);
  /** Latest persisted run view for the open run. */
  readonly run = signal<WorkflowRunView | undefined>(undefined);
  /** Live run state folded from the SSE event stream. */
  readonly live = signal<WorkflowLiveRun | undefined>(undefined);
  /** Runs recorded for the selected workflow. */
  readonly runs = signal<WorkflowRunView[]>([]);
  /** Input passed to the next run. */
  readonly runInput = signal('');
  /** Whether a run is being started. */
  readonly starting = signal(false);
  /** Whether the open run is being cancelled. */
  readonly cancelling = signal(false);
  /** Whether the run SSE stream is currently open. */
  readonly streaming = signal(false);
  /** Edge-form source node id. */
  readonly edgeFrom = signal('');
  /** Edge-form target node id. */
  readonly edgeTo = signal('');
  /** Edge-form branch condition: empty, `"true"`, or `"false"`. */
  readonly edgeBranch = signal<'' | 'true' | 'false'>('');
  private readonly requestedId = signal<string | undefined>(undefined);
  private readonly nowTick = signal(Date.now());
  private streamAbort: AbortController | undefined;
  private ticker: ReturnType<typeof setInterval> | undefined;

  /** Deterministic/LLM block mix used by the header badge. */
  readonly mix = computed(() => deriveBlockMix(this.doc()));
  /** The stage node currently selected for the inspector, if any. */
  readonly selectedNode = computed(() => this.doc().nodes.find((node) => node.id === this.selectedNodeId()));
  /** Laid-out stage view (positions, edges, tones, run status) for the canvas. */
  readonly stage = computed(() =>
    buildWorkflowStage(this.doc(), {
      selectedNodeId: this.selectedNodeId(),
      pendingNodeId: this.liveRun()?.pendingNodeId,
      blocks: this.blocks(),
      costByBlock: this.run()?.costByBlock,
    })
  );

  /** Header counts: node total, human gates, and the per-run budget cap. */
  readonly meta = computed(() => {
    const nodes = this.doc().nodes;
    return {
      nodes: nodes.length,
      gates: nodes.filter((node) => node.kind === 'human').length,
      cap: this.capValue(),
    };
  });

  /**
   * @description Derive the per-run budget cap label from the document.
   * @summary Prefers a declared `cap`/`perRunCap`/`budgetCap` variable, then
   * sums per-node `config.cap` values; returns an empty string when no cap is
   * declared.
   * @return {string} a `$0.00`-formatted cap, or `""`.
   * @method
   */
  private capValue(): string {
    const asNumber = (value: unknown): number | undefined => {
      if (typeof value === 'number' && Number.isFinite(value)) return value;
      if (typeof value === 'string') {
        const parsed = Number(value.replace(/[^0-9.]/g, ''));
        return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
      }
      return undefined;
    };
    const variables = this.doc().variables ?? {};
    const declared = asNumber(variables['cap']) ?? asNumber(variables['perRunCap']) ?? asNumber(variables['budgetCap']);
    if (declared !== undefined) return `$${declared.toFixed(2)}`;
    const summed = this.doc().nodes.reduce((total, node) => total + (asNumber((node.config ?? {})['cap']) ?? 0), 0);
    return summed > 0 ? `$${summed.toFixed(2)}` : '';
  }

  /** Live run merged with the persisted run view, when both exist. */
  readonly liveRun = computed(() => {
    const live = this.live();
    const view = this.run();
    if (live && view) return mergeWorkflowRunView(live, view);
    return live;
  });
  /** Per-block run results from the live run, when any. */
  readonly blocks = computed(() => this.liveRun()?.blocks ?? []);
  /** Log entries from the live run, when any. */
  readonly logEntries = computed(() => this.liveRun()?.logs ?? []);
  /** Effective run status (live, then persisted, then `"pending"`). */
  readonly status = computed(() => this.liveRun()?.status ?? this.run()?.status ?? 'pending');
  /** Whether the open run is still running or pending. */
  readonly isActive = computed(() => {
    if (!this.liveRun()) return false;
    const status = this.status();
    return status === 'running' || status === 'pending';
  });
  /** Whether the open run can be cancelled. */
  readonly canCancel = computed(() => {
    if (!this.liveRun()) return false;
    const status = this.status();
    return status === 'running' || status === 'pending' || status === 'awaiting_human';
  });
  /** Elapsed run time in milliseconds, or `undefined` before a start time. */
  readonly elapsedMs = computed(() => {
    const live = this.liveRun();
    if (!live?.startedAt) return undefined;
    const end = live.finishedAt ?? this.nowTick();
    return Math.max(0, end - live.startedAt);
  });

  /**
   * @description Read the optional `workflowId` route param and load the
   * workflow list and agent profiles.
   * @return {void}
   * @method
   */
  ngOnInit(): void {
    this.requestedId.set(this.route?.snapshot?.paramMap?.get('workflowId') ?? undefined);
    this.loadWorkflows();
    this.loadAgents();
  }

  /**
   * @description Stop the live run stream and elapsed-time ticker.
   * @return {void}
   * @method
   */
  ngOnDestroy(): void {
    this.stopStream();
  }

  /**
   * @description Load workflow summaries and auto-select the workflow to edit.
   * @summary Prefers the route-requested workflow id, then the last workflow id
   * remembered in local storage, then the first saved workflow. Leaves the
   * current selection untouched when it already matches the target.
   * @return {void}
   * @method
   */
  private loadWorkflows(): void {
    this.loading.set(true);
    this.api
      .workflows()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rows) => {
          this.workflows.set(rows);
          this.loading.set(false);
          const requested = this.requestedId();
          const lastUsed = requested ? undefined : this.readLastWorkflowId();
          const target = requested
            ? rows.find((entry) => entry.id === requested)
            : ((lastUsed ? rows.find((entry) => entry.id === lastUsed) : undefined) ?? rows[0]);
          if (target && this.selected()?.id !== target.id) this.select(target);
        },
        error: (error: unknown) => {
          this.error.set(harnessErrorMessage(error));
          this.loading.set(false);
        },
      });
  }

  /**
   * @description Load agent profiles, falling back to an empty list on error.
   * @return {void}
   * @method
   */
  private loadAgents(): void {
    this.api
      .agents()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rows) => this.agents.set(rows),
        error: () => this.agents.set([]),
      });
  }

  /**
   * @description Select a workflow for editing.
   * @summary Stops any live stream, remembers the workflow id as the last used
   * one, clones the workflow document, resets the editor/run state, and loads
   * the workflow's runs.
   * @param {WorkflowView} workflow - the workflow to edit.
   * @return {void}
   * @method
   */
  select(workflow: WorkflowView): void {
    this.stopStream();
    this.rememberWorkflow(workflow.id);
    this.selected.set(workflow);
    this.doc.set(clone(workflow.document));
    this.name.set(workflow.name);
    this.selectedNodeId.set(undefined);
    this.validation.set(undefined);
    this.run.set(undefined);
    this.live.set(undefined);
    this.runs.set([]);
    this.starting.set(false);
    this.cancelling.set(false);
    this.error.set(undefined);
    this.message.set(undefined);
    this.loadRuns(workflow.id);
  }

  /**
   * @description Read the remembered workflow id from local storage.
   * @summary Returns `undefined` in non-browser environments, when storage is
   * unavailable, or when no id was stored.
   * @return {string | undefined} the stored workflow id, if any.
   * @method
   */
  private readLastWorkflowId(): string | undefined {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return undefined;
      return window.localStorage.getItem(LAST_WORKFLOW_KEY) ?? undefined;
    } catch {
      return undefined;
    }
  }

  /**
   * @description Persist the last selected workflow id to local storage.
   * @summary Silently ignores missing storage or storage errors so selection
   * still succeeds in restricted browsing contexts.
   * @param {string} id - the workflow id to remember.
   * @return {void}
   * @method
   */
  private rememberWorkflow(id: string): void {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      window.localStorage.setItem(LAST_WORKFLOW_KEY, id);
    } catch {
      return;
    }
  }

  /**
   * @description Load the recorded runs for a workflow.
   * @param {string} id - the workflow id.
   * @return {void}
   * @method
   */
  private loadRuns(id: string): void {
    this.api
      .workflowRuns(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rows) => this.runs.set(rows ?? []),
        error: () => this.runs.set([]),
      });
  }

  /**
   * @description Reload the run list for the selected workflow.
   * @return {void}
   * @method
   */
  reloadRuns(): void {
    const workflow = this.selected();
    if (workflow) this.loadRuns(workflow.id);
  }

  /**
   * @description Open a recorded run and resume live streaming when it is not
   * yet terminal.
   * @param {string} runId - the run id to open.
   * @return {void}
   * @method
   */
  openRun(runId: string): void {
    this.error.set(undefined);
    this.stopStream();
    this.api
      .workflowRun(runId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (run) => {
          this.run.set(run);
          this.live.set(liveRunFromView(run));
          this.loadRunEvents(run);
          if (!isWorkflowRunTerminal(run.status)) this.beginLive(run.id);
        },
        error: (error: unknown) => this.error.set(harnessErrorMessage(error)),
      });
  }

  /**
   * @description Replay a run's durable event log into the live state.
   * @summary A run predating the event log has no history; the persisted run
   * view still renders its block results, so the error is swallowed.
   * @param {WorkflowRunView} view - the run whose events to load.
   * @return {void}
   * @method
   */
  private loadRunEvents(view: WorkflowRunView): void {
    this.api
      .workflowRunEvents(view.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (events) => {
          this.live.update((live) => {
            const seed = live ?? liveRunFromView(view);
            return mergeWorkflowRunView(replayWorkflowRunEvents(seed, events ?? []), view);
          });
        },
        // A run predating the event log has no history; the run view still
        // renders its persisted block results.
        error: () => undefined,
      });
  }

  /**
   * @description Format a timestamp for the run detail.
   * @param {number} value - the epoch-millisecond timestamp.
   * @return {string} a medium date + short time string, or `"—"` when invalid.
   * @method
   */
  formatTime(value: number): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  }

  /**
   * @description Format a duration as `s`, `m s`, or `h m`.
   * @param {number} ms - the duration in milliseconds.
   * @return {string} the compact human-readable duration.
   * @method
   */
  formatDuration(ms: number): string {
    const totalSeconds = Math.max(0, Math.round(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    if (minutes >= 60) {
      const hours = Math.floor(minutes / 60);
      return `${hours}h ${minutes % 60}m`;
    }
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
  }

  /**
   * @description Duration between two timestamps, using the live tick while a
   * run is active.
   * @param {number} [startedAt] - the start timestamp; `undefined` yields undefined.
   * @param {number} [endedAt] - the end timestamp, when finished.
   * @return {string | undefined} the formatted duration, or `undefined` without a start.
   * @method
   */
  durationOf(startedAt?: number, endedAt?: number): string | undefined {
    if (!startedAt) return undefined;
    const end = endedAt ?? (this.isActive() ? this.nowTick() : startedAt);
    return this.formatDuration(Math.max(0, end - startedAt));
  }

  /**
   * @description Total tokens (input + output) attributed to a block.
   * @param {string} nodeId - the block node id.
   * @return {number} the summed token count, or `0` when no cost is recorded.
   * @method
   */
  blockTokens(nodeId: string): number {
    const cost =
      this.run()?.results?.find((result) => result.nodeId === nodeId)?.cost ?? this.run()?.costByBlock?.[nodeId];
    return (cost?.inputTokens ?? 0) + (cost?.outputTokens ?? 0);
  }

  /**
   * @description Formatted cost label (`"<total> <currency>"`) for a block.
   * @param {string} nodeId - the block node id.
   * @return {string} the formatted cost, defaulting to `0 USD`.
   * @method
   */
  blockCost(nodeId: string): string {
    const view = this.run();
    const result = view?.results?.find((entry) => entry.nodeId === nodeId);
    const cost = result?.cost ?? view?.costByBlock?.[nodeId];
    const currency = cost?.currency ?? view?.currency ?? 'USD';
    return `${cost?.totalCost ?? 0} ${currency}`;
  }

  /**
   * @description Reset the editor to a fresh, unsaved default document.
   * @summary Stops any live stream and clears the selection, validation, run,
   * and error state.
   * @return {void}
   * @method
   */
  newWorkflow(): void {
    this.stopStream();
    this.selected.set(undefined);
    this.doc.set(defaultDocument());
    this.name.set('Untitled workflow');
    this.selectedNodeId.set(undefined);
    this.validation.set(undefined);
    this.run.set(undefined);
    this.live.set(undefined);
    this.runs.set([]);
    this.starting.set(false);
    this.cancelling.set(false);
    this.error.set(undefined);
  }

  /**
   * @description Append a new block of the given kind and select it.
   * @summary A `trigger` block also becomes the document entry when none is set.
   * @param {BlockKind} kind - the palette block kind to add.
   * @return {void}
   * @method
   */
  addBlock(kind: BlockKind): void {
    const block = newBlock(kind);
    this.doc.update((document) => ({
      ...document,
      nodes: [...document.nodes, block],
      ...(kind === 'trigger' && !document.entry ? { entry: block.id } : {}),
    }));
    this.selectedNodeId.set(block.id);
  }

  /**
   * @description Add a block of the kind chosen in the toolbar dropdown.
   * @return {void}
   * @method
   */
  addSelectedBlock(): void {
    this.addBlock(this.addBlockKind());
  }

  /**
   * @description Select a stage node from the toolbar dropdown.
   * @param {string} id - the node id, or an empty string to clear the selection.
   * @return {void}
   * @method
   */
  selectNodeById(id: string): void {
    this.selectedNodeId.set(id || undefined);
  }

  /**
   * @description Merge a partial patch into the block with the given id.
   * @param {object} event - the target id and patch (`{ id, patch }`).
   * @return {void}
   * @method
   */
  patchBlock(event: { id: string; patch: Partial<WorkflowBlock> }): void {
    this.doc.update((document) => ({
      ...document,
      nodes: document.nodes.map((node) => (node.id === event.id ? { ...node, ...event.patch } : node)),
    }));
  }

  /**
   * @description Remove a block and every edge that referenced it.
   * @param {string} id - the block node id.
   * @return {void}
   * @method
   */
  removeBlock(id: string): void {
    this.doc.update((document) => ({
      ...document,
      nodes: document.nodes.filter((node) => node.id !== id),
      edges: document.edges.filter((edge) => edge.from !== id && edge.to !== id),
    }));
    if (this.selectedNodeId() === id) this.selectedNodeId.set(undefined);
  }

  /**
   * @description Append an edge from the edge-form values and reset the form.
   * @summary No-op unless both source and target are chosen; an empty branch
   * omits the branch condition.
   * @return {void}
   * @method
   */
  addEdge(): void {
    const from = this.edgeFrom();
    const to = this.edgeTo();
    if (!from || !to) return;
    const branch = this.edgeBranch();
    this.doc.update((document) => ({
      ...document,
      edges: [...document.edges, { from, to, ...(branch ? { branch } : {}) }],
    }));
    this.edgeFrom.set('');
    this.edgeTo.set('');
    this.edgeBranch.set('');
  }

  /**
   * @description Remove the edge at a list position.
   * @param {number} index - the position in the document edge array.
   * @return {void}
   * @method
   */
  removeEdge(index: number): void {
    this.doc.update((document) => ({
      ...document,
      edges: document.edges.filter((_edge, position) => position !== index),
    }));
  }

  /**
   * @description Save the name and document, creating a workflow when none is
   * selected, then reload the list.
   * @return {void}
   * @method
   */
  save(): void {
    this.error.set(undefined);
    this.message.set(undefined);
    const body = { name: this.name(), document: this.doc() };
    const request = this.selected()
      ? this.api.updateWorkflow(this.selected()!.id, body)
      : this.api.createWorkflow(body);
    this.loading.set(true);
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (workflow) => {
        this.loading.set(false);
        this.select(workflow);
        this.message.set('Saved');
        this.loadWorkflows();
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.error.set(harnessErrorMessage(error));
      },
    });
  }

  /**
   * @description Validate the current document and store the result.
   * @return {void}
   * @method
   */
  validate(): void {
    this.error.set(undefined);
    this.api
      .validateWorkflowDocument(this.doc())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => this.validation.set(result),
        error: (error: unknown) => this.error.set(harnessErrorMessage(error)),
      });
  }

  /**
   * @description Publish the selected workflow, then reload it and the list.
   * @summary No-op when no workflow is selected; the success message includes
   * the published revision and the short content hash.
   * @return {void}
   * @method
   */
  publish(): void {
    const workflow = this.selected();
    if (!workflow) return;
    this.error.set(undefined);
    this.api
      .publishWorkflow(workflow.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (version) => {
          this.loadWorkflows();
          this.api
            .workflow(workflow.id)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
              next: (fresh) => {
                this.select(fresh);
                this.message.set(`Published v${version.revision} (${version.contentHash.slice(0, 8)})`);
              },
            });
        },
        error: (error: unknown) => this.error.set(harnessErrorMessage(error)),
      });
  }

  /**
   * @description Start a new run for the selected workflow.
   * @summary Clears prior run state, starts the run without waiting, then opens
   * the live stream while the run is not terminal.
   * @return {void}
   * @method
   */
  runWorkflow(): void {
    const workflow = this.selected();
    if (!workflow) return;
    this.error.set(undefined);
    this.message.set(undefined);
    this.stopStream();
    this.run.set(undefined);
    this.live.set(undefined);
    this.starting.set(true);
    this.api
      .runWorkflow(workflow.id, { input: this.runInput(), wait: false })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (run) => {
          this.starting.set(false);
          this.run.set(run);
          this.live.set(liveRunFromView(run));
          this.loadRuns(run.workflowId ?? workflow.id);
          if (!isWorkflowRunTerminal(run.status)) this.beginLive(run.id);
        },
        error: (error: unknown) => {
          this.starting.set(false);
          this.error.set(harnessErrorMessage(error));
        },
      });
  }

  /**
   * @description Cancel the open run and reconcile its persisted state.
   * @summary No-op without a run id or while a cancel is already in flight.
   * @return {void}
   * @method
   */
  cancelRun(): void {
    const runId = this.liveRun()?.runId ?? this.run()?.id;
    if (!runId || this.cancelling()) return;
    this.error.set(undefined);
    this.cancelling.set(true);
    this.api
      .cancelWorkflowRun(runId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.cancelling.set(false);
          this.live.update((live) =>
            live
              ? {
                  ...live,
                  status: result.status,
                  finishedAt: live.finishedAt ?? Date.now(),
                }
              : live
          );
          this.reconcileRun(runId);
        },
        error: (error: unknown) => {
          this.cancelling.set(false);
          this.error.set(harnessErrorMessage(error));
        },
      });
  }

  /**
   * @description Resume a run parked at a human gate with the chosen decision.
   * @summary Reopens the live stream before submitting the decision and merges
   * the returned run view.
   * @param {string} decision - the gate option to resume with.
   * @return {void}
   * @method
   */
  resume(decision: string): void {
    const runId = this.liveRun()?.runId ?? this.run()?.id;
    if (!runId) return;
    const workflowId = this.run()?.workflowId ?? this.liveRun()?.workflowId ?? '';
    this.error.set(undefined);
    this.beginLive(runId);
    this.api
      .resumeWorkflowRun(runId, decision)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (next) => {
          this.run.set(next);
          this.live.update((live) => (live ? mergeWorkflowRunView(live, next) : liveRunFromView(next)));
          this.loadRuns(next.workflowId ?? workflowId);
        },
        error: (error: unknown) => this.error.set(harnessErrorMessage(error)),
      });
  }

  /**
   * @description Open the SSE stream for a run and reconcile on close or error.
   * @summary Aborts any previous stream, starts the elapsed-time ticker, and
   * routes each event through {@link onRunEvent}.
   * @param {string} runId - the run id to stream.
   * @return {void}
   * @method
   */
  private beginLive(runId: string): void {
    this.streamAbort?.abort();
    const controller = new AbortController();
    this.streamAbort = controller;
    this.streaming.set(true);
    this.startTicking();
    void Promise.resolve()
      .then(() =>
        this.api.streamWorkflowRun(runId, {
          signal: controller.signal,
          onEvent: (event) => this.onRunEvent(event),
          onOpen: () => this.streaming.set(true),
          onError: (error: unknown) => {
            this.streaming.set(false);
            if (!controller.signal.aborted) {
              this.error.set(harnessErrorMessage(error));
              this.reconcileRun(runId);
            }
          },
          onClose: () => {
            this.streaming.set(false);
            if (!controller.signal.aborted) this.reconcileRun(runId);
          },
        })
      )
      .catch((error: unknown) => {
        this.streaming.set(false);
        if (!controller.signal.aborted) {
          this.error.set(harnessErrorMessage(error));
        }
      });
  }

  /**
   * @description Fold one streamed run event into the live state.
   * @summary Ignores events for a different run; on a terminal status it stops
   * the ticker, closes streaming, and reconciles against the persisted view.
   * @param {WorkflowRunEvent} event - the streamed event.
   * @return {void}
   * @method
   */
  private onRunEvent(event: WorkflowRunEvent): void {
    const current = this.live();
    if (!current || current.runId !== event.runId) return;
    const next = applyWorkflowRunEvent(current, event);
    this.live.set(next);
    if (isWorkflowRunTerminal(next.status)) {
      this.stopTicking();
      this.streaming.set(false);
      this.reconcileRun(event.runId);
    }
  }

  /**
   * @description Re-read the persisted run and merge it into the live state.
   * @summary Stops the ticker and streaming when the reconciled run is terminal.
   * @param {string} runId - the run id to reconcile.
   * @return {void}
   * @method
   */
  private reconcileRun(runId: string): void {
    this.api
      .workflowRun(runId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (view) => {
          this.run.set(view);
          this.live.update((live) => (live ? mergeWorkflowRunView(live, view) : liveRunFromView(view)));
          this.loadRuns(view.workflowId);
          if (isWorkflowRunTerminal(view.status)) {
            this.streaming.set(false);
            this.stopTicking();
          }
        },
        error: () => undefined,
      });
  }

  /**
   * @description Start the 1s elapsed-time ticker used by active runs.
   * @summary Refreshes the tick immediately and only installs an interval once;
   * respects environments without `setInterval`.
   * @return {void}
   * @method
   */
  private startTicking(): void {
    this.nowTick.set(Date.now());
    if (this.ticker !== undefined) return;
    if (typeof setInterval !== 'function') return;
    this.ticker = setInterval(() => this.nowTick.set(Date.now()), 1000);
  }

  /**
   * @description Clear the elapsed-time ticker, if running.
   * @return {void}
   * @method
   */
  private stopTicking(): void {
    if (this.ticker !== undefined) {
      clearInterval(this.ticker);
      this.ticker = undefined;
    }
  }

  /**
   * @description Abort the live run stream and stop the ticker.
   * @return {void}
   * @method
   */
  private stopStream(): void {
    this.streamAbort?.abort();
    this.streamAbort = undefined;
    this.streaming.set(false);
    this.stopTicking();
  }
}

/**
 * @description Deep-clone a workflow document through JSON serialization.
 * @summary Keeps the edited document isolated from the persisted workflow view
 * so inspector and toolbar edits do not mutate the selected row in place.
 * @param {WorkflowDocument} document - the document to clone.
 * @return {WorkflowDocument} an independent copy.
 * @function clone
 * @category Harness UI
 * @memberOf module:harness-ui/workflow/harness-workflow-canvas
 */
function clone(document: WorkflowDocument): WorkflowDocument {
  return JSON.parse(JSON.stringify(document)) as WorkflowDocument;
}
