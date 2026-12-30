import {
  Component,
  ElementRef,
  HostListener,
  inject,
  input,
  signal,
  computed,
  Input,
  isDevMode,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { IonContent } from '@ionic/angular';
import { GraphRendererComponent } from 'src/diagrams/components/graph';
import { GraphExecutionService, GraphBackendUnavailableError } from 'src/diagrams/components/graph';
import { graphExecutionState } from 'src/diagrams/components/graph';
import type { GraphRunEventClientSubscriber } from 'src/diagrams/components/graph';
import {
  GraphRunClient,
  GraphRunEventClient,
  GraphRunExecutionResult,
  graphRunState,
  GRAPH_RUN_STUCK_TIMEOUT_MS,
  graphRunCancelFailureMessageOf,
  graphRunDriftMessageOf,
  graphRunFailureMessageOf,
  graphRunStuckMessageOf,
} from 'src/diagrams/components/graph';
import {
  GraphWorkflowDocumentStore,
  graphWorkflowDocumentSemanticHashOf,
  graphWorkflowDocumentWithPinnedParameters,
} from 'src/diagrams/components/graph';
import type { GraphWorkflowDocument } from '@decaf-ts/as-graph/shared';
import { isGraphRunStatus, type GraphRunEventEnvelope } from '@decaf-ts/as-graph/shared';
import type { GraphRunLogEntry } from '@decaf-ts/as-graph/shared';
import { GraphToolbarComponent } from 'src/diagrams/components/graph';
import { GraphSaveService } from 'src/diagrams/components/graph';
import { GraphAutoSaveService } from 'src/diagrams/components/graph';
import { GraphMutationDetectorService } from 'src/diagrams/components/graph';
import type { GraphWorkflowSnapshot } from '@decaf-ts/as-graph/shared';
import { TextPipelineWorkflow } from './workflow-root';
import {
  GraphNodeCatalogService,
  GraphNodeCatalogCompositeSource,
  GRAPH_NODE_CATALOG_SOURCE,
  GRAPH_DEV_MODE,
  GraphWorkflowValidateClient,
  graphValidity,
  graphRunLog,
  graphInspection,
  GraphEngineCapabilityService,
} from 'src/diagrams/components/graph';
import type { GraphInspectionRunState, GraphRunValidationIssue } from 'src/diagrams/components/graph';
import type { GraphNodeManifest } from '@decaf-ts/as-graph/shared';
import { GraphBreadcrumbsComponent, type GraphBreadcrumbStep } from './graph-breadcrumbs.component';
import { GraphWorkflowCreateModalComponent, type GraphWorkflowCreateResult } from './graph-workflow-create.modal';
import { GRAPH_WORKFLOW_PRIVATE_NAMESPACE } from 'src/app/models/GraphWorkflowFormModel';
import { DcfAlertComponent } from '../../../lib/components/alert/alert.component';
import { DcfButtonComponent } from '../../../lib/components/button/button.component';
import { DcfCheckboxComponent } from '../../../lib/components/form-elements/checkbox/checkbox.component';
import { DcfIconComponent } from '../../../lib/components/icon/icon.component';
import { DcfSpinnerComponent } from '../../../lib/components/spinner/spinner.component';
import type { IAppGraphPageTheme } from './theme';
import { appGraphPageTheme } from './theme';

@Component({
  selector: 'app-graph',
  standalone: true,
  imports: [
    IonContent,
    DcfAlertComponent,
    DcfButtonComponent,
    DcfCheckboxComponent,
    DcfIconComponent,
    DcfSpinnerComponent,
    GraphRendererComponent,
    GraphToolbarComponent,
    GraphBreadcrumbsComponent,
    GraphWorkflowCreateModalComponent,
  ],
  providers: [
    GraphExecutionService,
    // Demo scope: the canonical source keeps the frontend fixtures (the demo
    // node kinds are not published to the backend) and merges live backend
    // extras into the catalogue.
    { provide: GRAPH_NODE_CATALOG_SOURCE, useExisting: GraphNodeCatalogCompositeSource },
    // The page hosts the catalogue service so the root-scoped default's
    // `providedIn: "root"` is overridden INSIDE this subtree: page-level
    // providers are invisible to the root injector, so without the explicit
    // page provider the service would instantiate against the app-level HTTP
    // binding and the demo's fixture kinds would never reach the palette.
    GraphNodeCatalogService,
    // G3-36: the developer-only raw snapshot textarea is gated behind the
    // Angular dev-mode flag, so the demo chrome is n8n-like in production
    // while developers keep the snapshot round-trip tool. Reading
    // `isDevMode()` avoids the `src/environments/environment` module-eval
    // `env.api.host` access, which throws when no `window.ENV` bootstrap is
    // present (the normal `npm run start:dev` condition).
    { provide: GRAPH_DEV_MODE, useFactory: () => isDevMode() },
  ],
  templateUrl: './graph.page.html',
  host: { class: 'block h-full' },
})
/**
 * Graph editor demo page (DECAF-50 canonical frontend): hosts the catalogue
 * service and composite source, the document store, run clients, and the
 * diagram renderer; wires mutations to history/autosave and drives the run
 * lifecycle UI. Built on the kit standard: `ngx-decaf-alert` for the backend
 * warning, the Tailwind class map in `theme.ts` for the page shell layout and
 * no component stylesheet.
 */
export class GraphPage implements OnInit, OnDestroy {
  /** Bounded backoff (ms) between run-result fetch attempts (G3-33). */
  private static readonly RUN_RESULT_RETRY_DELAYS_MS = [80, 160, 240, 320, 400, 480, 560, 640];

  /** Canonical demo workflow id (bare `graph` route, e2e fixture). */
  private static readonly DEMO_WORKFLOW_ID = 'text-pipeline-workflow';

  /** Tailwind class map of the page shell (`theme.ts`). */
  protected readonly theme: IAppGraphPageTheme = appGraphPageTheme;

  readonly workflowRoot = TextPipelineWorkflow;

  /** Internal backing field for {@link workflowId} (writeable after a create). */
  private workflowIdValue: string = GraphPage.DEMO_WORKFLOW_ID;

  /** Route-selected operation: `demo` | `create` | `read` | `update`. */
  @Input() operation: string = 'demo';
  /**
   * Workflow id route param (read/update); demo default otherwise.
   *
   * `withComponentInputBinding()` writes every component input from the merged
   * route data/params/query params, including absent keys as `undefined`. The
   * setter restores the demo id for an absent/blank value while still accepting
   * the route param (and the first-save create id assigned here).
   */
  @Input()
  set workflowId(value: string | null | undefined) {
    const next = value === undefined || value === null || value === '' ? GraphPage.DEMO_WORKFLOW_ID : value;
    if (next !== this.workflowIdValue) graphInspection.closeDialog();
    this.workflowIdValue = next;
  }
  /** Returns the effective workflow id: route param, created id, or the demo default. */
  get workflowId(): string {
    return this.workflowIdValue;
  }
  /**
   * Engine id query param (SAA-707): set when a workflow is opened from an
   * engine catalogue row, so the page resolves the scenario through the
   * selected engine's catalogue instead of the legacy save endpoint.
   */
  @Input() engine?: string;
  /** Whether to start the run automatically after loading (SAA-707). */
  @Input() autorun?: string;
  /**
   * Host-level Run switch. A read-only/preview mount (including Storybook
   * states that have no runnable fixture) disables the Run affordance so it can
   * never show a run that does not exercise the documented node.
   *
   * `withComponentInputBinding()` sets every component input from the merged
   * route data/params/query params, including absent keys as `undefined`; a
   * plain `@Input() runAllowed = true` is therefore overwritten to `undefined`
   * (falsy) on every normal route and disables Run. The signal input's
   * transform maps an absent/empty value back to `true` while still honouring
   * an explicit `false` from a preview mount or a `?runAllowed=false` query.
   */
  readonly runAllowed = input<boolean, boolean | string | null | undefined>(true, {
    transform: (value: boolean | string | null | undefined): boolean =>
      value === undefined || value === null || value === '' ? true : value === true || value === 'true',
  });
  /**
   * Recorded run id to replay in mastra time-travel mode (SAA-836 U1 AC3):
   * when set, the page loads the workflow and replays the recorded run's
   * event stream from sequence zero into the run state store instead of
   * starting a fresh run. On the replayed terminal the run's stored result is
   * folded and, when the run executed a different document version than the
   * currently loaded one, the executed (prior) version is restored into the
   * editor.
   */
  @Input() replayRun?: string;

  private readonly executionService = inject(GraphExecutionService);
  private readonly saveService = inject(GraphSaveService);
  private readonly autoSave = inject(GraphAutoSaveService);
  private readonly mutationDetector = inject(GraphMutationDetectorService);
  private readonly documentStore = inject(GraphWorkflowDocumentStore);
  private readonly runClient = inject(GraphRunClient);
  private readonly runEventClient = inject(GraphRunEventClient);
  private readonly validateClient = inject(GraphWorkflowValidateClient);
  private readonly catalogService = inject(GraphNodeCatalogService);
  private readonly capabilities = inject(GraphEngineCapabilityService);
  private readonly runEventSubscribers = new Map<string, GraphRunEventClientSubscriber>();

  @ViewChild(GraphRendererComponent) renderer!: GraphRendererComponent;

  readonly isRunning = signal(false);
  readonly lastResult = signal<Record<string, unknown> | null>(null);
  readonly runError = signal<string | null>(null);
  readonly runStatus = signal<string>('idle');
  /** Run-result lifecycle for the split view's run panes (G3-12). */
  readonly runResultState = signal<GraphInspectionRunState>('idle');
  /** Structured validation issues surfaced by the run gate (G3-33). */
  readonly runValidationIssues = signal<GraphRunValidationIssue[]>([]);
  /** Whether a run-cancel request is in flight (G3-34). */
  readonly cancelRequested = signal(false);
  private runStuckTimer: ReturnType<typeof setTimeout> | null = null;
  readonly backendAvailable = this.executionService.backendAvailable;
  /**
   * Per-workflow run gate: a served row marked `runnable: false` (read-only
   * canonical demo documents on Dagster) blocks Run even though the engine
   * allows running its already-deployed jobs.
   */
  readonly workflowRunnable = signal(true);
  /**
   * Run gating (D5/G3-17, SAA-707): the toolbar can only start a run when the
   * backend is available, the selected engine's capability manifest does not
   * declare run `NOT_SUPPORTED`, and the editor's validity projection does not
   * mark the graph invalid. An invalid graph is never submittable.
   */
  readonly canRun = computed(
    () =>
      this.runAllowed() &&
      this.backendAvailable() !== false &&
      this.capabilities.canRunWorkflowOn(this.engine ?? this.capabilities.selectedEngineId()) &&
      this.workflowRunnable() &&
      !graphValidity.isInvalid()
  );
  /** Editor validity projection (D5/G3-16..G3-18) for the toolbar + canvas. */
  readonly graphValidityStatus = graphValidity.status;
  readonly graphValidityIssues = graphValidity.issues;
  readonly graphInvalid = graphValidity.isInvalid;
  /** The palette is manifest-driven only (P7 cutover): no constructor node arrays. */
  readonly availableNodes = this.catalogService.manifests;

  /**
   * R2-3(9)/(10): whether the canvas carries run state — any node execution
   * state or a non-idle run-result lifecycle — so the toolbar can offer the
   * return-to-edit-mode affordance.
   */
  readonly hasRun = computed(
    () => this.runResultState() !== 'idle' || Object.keys(graphExecutionState.nodeStates()).length > 0
  );

  /** Current workflow display name for the breadcrumb trail (§13). */
  readonly workflowName = signal<string>('');

  /** Breadcrumb trail: the workflow list root (leading steps) only. */
  readonly breadcrumbSteps = computed<GraphBreadcrumbStep[]>(() => [
    { id: 'workflows', labelKey: 'graph.breadcrumbs.workflows', route: '/features/workflows' },
  ]);

  /** Whether the current workflow name may be renamed in place (§13). */
  readonly renamable = computed(() => this.operation !== 'read');

  /** Whether the Auto-save switch is on (drives the Save options menu). */
  readonly autoSaveEnabled = this.autoSave.enabled;
  /** Whether a save is currently in flight (drives the Save label and disabled state). */
  readonly isSaving = this.saveService.saving;
  /** Whether the selected engine allows editing/saving a workflow. */
  readonly canSaveWorkflow = this.capabilities.canUpdateWorkflow;
  /** Whether the Save options menu (Save now + Auto-save switch) is open. */
  readonly saveMenuOpen = signal(false);

  /**
   * Whether Save is blocked (R2-3(8)): a loose/invalid graph must fail validation on
   * save exactly as it does on Run (D5/G3-17), and the selected engine's capability
   * manifest must not declare edit/update `NOT_SUPPORTED` (SAA-707). An invalid graph
   * is never submittable, so Save is disabled and its title surfaces the structured
   * issue count.
   */
  readonly saveDisabled = computed(() => this.isSaving() || this.graphInvalid() || !this.canSaveWorkflow());

  /** Save affordance title, surfacing the capability block or issue count. */
  readonly saveTitle = computed(() =>
    !this.canSaveWorkflow()
      ? 'The selected engine does not support editing/saving workflows'
      : this.graphInvalid()
        ? `Fix ${this.graphValidityIssues().length} graph validation issue(s) before saving`
        : 'Save workflow'
  );

  /** Wrapper of the Save split control and its menu; outside clicks close the menu. */
  @ViewChild('saveControl', { read: ElementRef }) private saveControl?: ElementRef<HTMLElement>;

  /** First-save create modal visibility (§13 "Saving & validation"). */
  readonly createModalOpen = signal(false);

  /** Private user namespace default for the create form (§0.4). */
  readonly privateNamespace = GRAPH_WORKFLOW_PRIVATE_NAMESPACE;

  private eventsSubscription?: { unsubscribe: () => void };

  /** Id assigned by the first successful create (§13); null until created. */
  private createdWorkflowId: string | null = null;

  ngOnInit(): void {
    void this.executionService.checkBackend();

    // Warm the live HTTP node catalogue backend (DECAF-50 §4.13): the palette
    // renders `GraphNodeManifest[]` from this source — constructor node arrays
    // are gone from the editor's discovery path (P7 cutover). Failure keeps
    // the fixture fallback's manifests through the composite source.
    void this.catalogService.load();

    // First save creates the workflow (§13): autosave stays unwired until a
    // successful create supplies an id, so an unsaved draft never autosaves.
    if (this.operation === 'create') return;

    // One builder for both modes: legacy mode rebuilds from the decorated root
    // while canonical mode derives only editor-only state (document truth stays
    // in the document store, spec §4.11).
    this.mutationDetector.configure(this.workflowId, () => this.renderer?.buildSnapshot() ?? null);

    // Reinstate the persisted canonical wrapper when one exists (§4.10): the
    // store is re-seeded from the saved document and the canvas reconciles to
    // it (12-step E2E steps 6–7).
    void this.catalogBackendWorkflowLoad();
  }

  /**
   * Loads the persisted canonical wrapper (`GET /graph/workflows/:workflowId`,
   * §4.10) and reinstates it when a save exists: store replace + canvas
   * re-projection through the canonical adapter. Load failures keep the
   * canvas-derived seed (fresh editor sessions).
   */
  private async catalogBackendWorkflowLoad(): Promise<void> {
    // SAA-707: a workflow opened from an engine catalogue row carries its
    // engine id, so resolve it through the capability catalogue first.
    // SAA-1361 D3: a direct `/workflows/:workflowId` visit carries no engine
    // query param, so fall back to the manifest's default engine — the same
    // catalogue the list page shows. The catalogue is preferred only when the
    // manifest advertises browsing; the legacy save endpoint stays the fallback
    // for saved/editor workflows.
    try {
      await this.capabilities.load();
      const engine = this.engine ?? this.capabilities.selectedEngineId();
      if (engine) {
        const [document, summary] = await Promise.all([
          this.capabilities.getWorkflow(engine, this.workflowId),
          this.capabilities.workflowSummary(engine, this.workflowId),
        ]);
        this.workflowRunnable.set(summary?.runnable !== false);
        if (document) {
          this.workflowName.set(document.name ?? this.workflowId);
          if (this.replayRun) this.renderer?.restoreFromDocument({ document }, false);
          else this.renderer?.restoreFromDocument({ document });
          if (this.replayRun) await this.replayRecordedRun(this.replayRun, document);
          else if (this.autorun) {
            await this.renderer?.whenLoadArrangeSettled?.();
            await this.runWorkflow();
          }
          return;
        }
      }
    } catch {
      // Fall through to the legacy load below.
    }
    try {
      const loaded = await this.saveService.loadDocument(this.workflowId);
      // `GET /graph/workflows/:id` answers with a bare `GraphWorkflowDocument`,
      // while older/editor saves wrap it as `{ document, editor?, metadata? }`.
      // Accept both so a fixture opened without the capability catalogue still
      // restores its real document instead of keeping the demo seed.
      const document = loaded ? (loaded.document ?? (loaded as unknown as GraphWorkflowDocument)) : null;
      if (!document) return;
      this.workflowName.set(document.name ?? '');
      if (this.replayRun) this.renderer?.restoreFromDocument({ document }, false);
      else this.renderer?.restoreFromDocument({ document });
      if (this.replayRun) await this.replayRecordedRun(this.replayRun, document);
      else if (this.autorun) {
        await this.renderer?.whenLoadArrangeSettled?.();
        await this.runWorkflow();
      }
    } catch {
      // Backend without a saved workflow: keep the canvas-derived document.
    }
  }

  ngOnDestroy() {
    this.eventsSubscription?.unsubscribe();
    this.teardownCanonicalRuns();
    // The inspection store is a module singleton: a dialog left open here would
    // reopen on the next workflow's renderer with the previous workflow's node id.
    graphInspection.closeDialog();
  }

  onNodeDragEnded(): void {
    this.mutationDetector.recordMutation('node-position');
  }

  /**
   * Auto-arrange commit (§4.12): the renderer asks the document store to
   * compute and commit the layout through the same `node.moves` command a
   * drag-end uses; the page then records ONE history/autosave entry, exactly
   * as a drag does — arrange is one undo step, not one per node.
   */
  async onArrangeWorkflow(): Promise<void> {
    const applied = await this.renderer?.arrangeWorkflow();
    if (applied) {
      this.mutationDetector.recordMutation('node-position');
    }
  }

  onEdgeDrawn(): void {
    this.mutationDetector.recordMutation('edge-connect');
  }

  onElementsRemoved(): void {
    this.mutationDetector.recordMutation('edge-disconnect');
  }

  onRestoreSnapshot(snapshot: GraphWorkflowSnapshot): void {
    // Undo/redo (§4.11): every history entry is the canonical wrapper
    // (`{ document, editor?, metadata? }`, §4.26 R2-2) and restores through
    // the document-first path.
    this.renderer?.restoreFromSnapshot(snapshot);
  }

  /** Toggles the Save options menu (Save now + Auto-save switch). */
  toggleSaveMenu(): void {
    this.saveMenuOpen.update((open) => !open);
  }

  /**
   * Saves from the Save button or the Save options menu, closing the menu first.
   */
  async onSave(): Promise<void> {
    if (this.saveDisabled()) return;
    this.saveMenuOpen.set(false);
    await this.onSaveWorkflow();
  }

  /**
   * Applies the Auto-save switch state emitted by the kit checkbox.
   *
   * @param event - Change detail emitted by `ngx-decaf-checkbox`; `value` is `'true'` when on.
   */
  onAutoSaveToggle(event: { value?: unknown }): void {
    this.autoSave.setEnabled(event.value === 'true');
  }

  /**
   * Closes the Save options menu when a click lands outside the Save control.
   *
   * @param event - The document click event.
   */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.saveControl?.nativeElement.contains(event.target as Node)) {
      this.saveMenuOpen.set(false);
    }
  }

  /**
   * Canonical save (§4.11): the save posts the canonical snapshot wrapper
   * (`{ document, editor, metadata }`); the document always comes from the
   * store — never a rebuild from the decorated root — while `editor`/`metadata`
   * carry the live editor-only state for lossless round trips.
   */
  private async saveCanonicalDocument(): Promise<void> {
    if (!this.documentStore.document()) return;
    const liveDocument = this.documentStore.snapshot();
    const editor = this.renderer?.buildSnapshot() ?? null;
    const payload: GraphWorkflowSnapshot = editor
      ? { document: liveDocument, editor: editor.editor, metadata: editor.metadata }
      : { document: liveDocument };
    await this.saveService.saveDocument(this.workflowId, payload);
  }

  async onSaveWorkflow(): Promise<void> {
    // R2-3(8): a loose/invalid graph must fail validation on save exactly as
    // it does on Run — an invalid graph is never submittable.
    if (graphValidity.isInvalid()) {
      this.runValidationIssues.set(graphValidity.issues());
      return;
    }
    // §13 "Saving & validation": the very first save of a new workflow opens
    // the create modal; nothing is persisted until the user confirms it.
    if (this.operation === 'create' && !this.createdWorkflowId) {
      this.createModalOpen.set(true);
      return;
    }
    // Canonical save is the only save path after the P7 cutover (§4.11).
    try {
      await this.saveCanonicalDocument();
    } catch (err) {
      this.runError.set(err instanceof Error ? err.message : String(err));
    }
  }

  /**
   * §13 first-save create: assigns the workflow its id/name, enables autosave for
   * the now-existing workflow, and persists the first revision. The name is
   * slugged into the id so the workflow list can route by a stable, readable key.
   */
  async onCreateSubmitted(result: GraphWorkflowCreateResult): Promise<void> {
    this.createModalOpen.set(false);
    const name = result.name.trim();
    if (!name) return;
    const id = this.workflowIdFromName(name);
    const document = this.documentStore.document();
    if (!document) return;
    this.documentStore.replace({ ...document, id, name });
    this.createdWorkflowId = id;
    this.workflowId = id;
    this.workflowName.set(name);
    this.mutationDetector.configure(this.workflowId, () => this.renderer?.buildSnapshot() ?? null);
    await this.onSaveWorkflow();
  }

  onCreateCancelled(): void {
    this.createModalOpen.set(false);
  }

  /** §13 in-place rename: updates the document name and the breadcrumb trail. */
  onRenameWorkflow(name: string): void {
    const trimmed = name.trim();
    const document = this.documentStore.document();
    if (!trimmed || !document) return;
    this.workflowName.set(trimmed);
    this.documentStore.dispatchCommand({
      type: 'document.replace',
      document: { ...document, name: trimmed },
    });
  }

  /** Derives a stable workflow id from a display name (fallback: timestamp). */
  private workflowIdFromName(name: string): string {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return slug || `workflow-${Date.now()}`;
  }

  /**
   * R2-3(9)/(10): returns the editor to edit (unfaded) mode after a run. The
   * page owns the execution/inspection stores, so clearing them unfades every
   * node while the last run's outputs remain available in the outputs column.
   */
  onEditWorkflow(): void {
    graphExecutionState.reset();
    graphInspection.reset();
    this.runResultState.set('idle');
  }

  /**
   * Canonical submission document for the demo's Run action (DECAF-50 §4.14
   * cutover): the run action runs the EXACT editor document unconditionally —
   * the live document store's own snapshot, with each pinned node's frozen
   * parameter values applied (D4 data pinning, §4.22) so downstream runs
   * reuse the values captured at pin time. No flag, no legacy conversion leg
   * remains in the run path.
   * @returns The canonical document to submit, or `null` when no canvas state
   *          is available yet.
   */
  private runSubmissionDocument(): GraphWorkflowDocument | null {
    const document = this.documentStore.document();
    if (!document) return null;
    return graphWorkflowDocumentWithPinnedParameters(document);
  }

  /**
   * Starts a canonical run of the current editor document (DECAF-50 §4.14).
   * Re-checks the full Run gate first — the host's {@link runAllowed} switch, the
   * served row's `runnable` flag, and the selected engine's capability — so a
   * programmatic caller cannot bypass a gate the toolbar already reflects. It
   * then seeds the canvas as blocked, submits the pinned document, and subscribes
   * to the run event stream.
   */
  async runWorkflow() {
    if (
      !this.runAllowed() ||
      !this.workflowRunnable() ||
      !this.capabilities.canRunWorkflowOn(this.engine ?? this.capabilities.selectedEngineId())
    ) {
      return;
    }
    this.isRunning.set(true);
    this.cancelRequested.set(false);
    this.clearRunStuckTimeout();
    this.runError.set(null);
    this.runStatus.set('idle');
    graphRunLog.reset();
    graphInspection.reset();
    graphRunState.reset();
    graphRunLog.setOpen(true);
    this.runResultState.set('idle');
    this.runValidationIssues.set([]);

    // Seed canvas member nodes/edges as BLOCKED (waiting on upstream deps).
    // The engine never emits BLOCKED (DECAF-48 §4.4); NODE_STATE_CHANGED /
    // EDGE_STATE_CHANGED transitions override these as the run progresses.
    // Input boundary nodes are excluded — the engine references workflow
    // inputs via plan-edge ids, not as engine nodes, so they stay neutral.
    const viewModel = this.renderer?.viewModel();
    if (viewModel) {
      const nodeIds = viewModel.nodes.map((node) => node.id);
      // Canvas edges carry the engine plan-edge id nested under `edge.data`
      // (buildGraphRendererViewModel), while the store's markAllBlocked reads
      // it top-level — map the shape so both the canvas id and the engine
      // plan-edge id get seeded as blocked (DECAF-48 §4.4).
      // Workflow-output boundary edges are excluded (mirroring the input
      // boundary nodes above): the engine surfaces the run's outputs through the
      // run result, never as an EDGE_STATE_CHANGED plan edge, so a boundary
      // edge must stay neutral instead of being seeded blocked forever.
      const outputBoundaryIds = new Set((viewModel.outputs ?? []).map((node) => node.id));
      const edges = viewModel.edges
        .filter((edge) => !outputBoundaryIds.has(edge.target))
        .map((edge) => ({
          id: edge.id,
          engineEdgeId: edge.data?.engineEdgeId,
        }));
      graphExecutionState.markAllBlocked(nodeIds, edges);
    }

    // G3-13: the run submits the renderer's own workflow-input form values —
    // the same form a boundary edit writes — never hardcoded demo inputs.
    const payload = this.renderer?.workflowInputPayload();
    if (payload && !payload.valid) {
      this.runValidationIssues.set(payload.errors);
      this.isRunning.set(false);
      return;
    }
    this.runValidationIssues.set([]);
    const inputs = payload?.inputs ?? {};

    const document = this.runSubmissionDocument();
    if (!document) {
      this.isRunning.set(false);
      return;
    }

    // D5/G3-17 pre-run gate: re-validate the exact document before
    // submission. An invalid graph is never submittable, and the backend's
    // structured issues surface on the page's run-validation signal.
    await graphValidity.validate(document, this.validateClient);
    if (graphValidity.isInvalid()) {
      this.runValidationIssues.set(graphValidity.issues());
      this.runResultState.set('idle');
      this.isRunning.set(false);
      return;
    }

    try {
      // Canonical Run action (spec §4.14/§4.18 cutover): the run action runs
      // the EXACT editor document unconditionally — the current
      // GraphWorkflowDocumentStore snapshot is submitted through POST
      // /graph/runs and the run's SSE stream drives the canvas until the
      // terminal event. The legacy legacy `/graph/execute` leg is gone.
      await this.runCanonicalWorkflow(document, inputs);
    } catch (err) {
      if (err instanceof GraphBackendUnavailableError) {
        this.backendAvailable.set(false);
      }
      this.runError.set(err instanceof Error ? err.message : String(err));
      this.isRunning.set(false);
    }
  }

  /**
   * Canonical run path (spec §4.14/§4.18 rollout step 5): the canonical
   * document is submitted through `POST /graph/runs`; the `202`'s `eventsUrl`
   * connects the run's SSE stream, whose stage events drive the canvas state
   * (the run state store folds) and whose terminal event triggers the
   * stored-result inspection fold.
   * @param document The run's own canonical workflow document.
   * @param inputs Inputs for the workflow run.
   */
  private async runCanonicalWorkflow(document: GraphWorkflowDocument, inputs: Record<string, unknown>): Promise<void> {
    const created = await this.runClient.createRun({ workflow: document, inputs });
    graphRunState.beginObservation({
      runId: created.runId,
      workflowId: created.workflowId,
      status: isGraphRunStatus(created.status) ? created.status : null,
    });
    this.armRunStuckTimeout(created.runId);
    const subscriber = this.runEventSubscriber(created.runId, document);
    this.runEventSubscribers.set(created.runId, subscriber);
    try {
      this.runEventClient.connect({ runId: created.runId, eventsUrl: created.eventsUrl }, subscriber);
    } catch (err) {
      this.runEventSubscribers.delete(created.runId);
      throw err;
    }
  }

  /**
   * Mastra time-travel replay (SAA-836 U1 AC3): replays a recorded run's
   * event stream from sequence zero through the run's SSE events endpoint
   * into the run state store, so the canvas and split-view panes light up
   * with the historical run's node states and payloads. No fresh run is
   * created; the recorded stream is the source of truth.
   * @param runId The recorded run's id.
   * @param document The currently loaded workflow document (replay context).
   */
  private async replayRecordedRun(runId: string, document: GraphWorkflowDocument): Promise<void> {
    this.isRunning.set(true);
    graphRunState.beginObservation({
      runId,
      workflowId: document.id,
      status: null,
    });
    this.armRunStuckTimeout(runId);
    graphRunLog.recordLifecycle('replay', `Replaying recorded run '${runId}'.`, { runId, workflowId: document.id });
    const subscriber = this.runEventSubscriber(runId, document, true);
    this.runEventSubscribers.set(runId, subscriber);
    try {
      this.runEventClient.connect(
        {
          runId,
          eventsUrl: `/graph/runs/${encodeURIComponent(runId)}/events`,
          afterSequence: 0,
        },
        subscriber
      );
    } catch (err) {
      this.runEventSubscribers.delete(runId);
      this.isRunning.set(false);
      if (err instanceof GraphBackendUnavailableError) {
        this.backendAvailable.set(false);
      }
      this.runError.set(err instanceof Error ? err.message : String(err));
    }
  }

  /**
   * Creates the per-run canonical stream subscriber. It folds every
   * replayed/live envelope into the run state store, routes the terminal
   * envelope into the stored-result fold (plus the run's SSE document
   * round-trip assertion), and surfaces backend-level stream failures via the
   * page's `runError` signal.
   * @param runId The run's id.
   * @param document The canonical document submitted to the run.
   * @param replay Whether the subscriber observes a recorded run's replay
   * (SAA-836 U1 AC3): the terminal then folds through
   * {@link finishReplayRun} instead of the fresh-run fold.
   */
  private runEventSubscriber(
    runId: string,
    document: GraphWorkflowDocument,
    replay = false
  ): GraphRunEventClientSubscriber {
    return {
      onEvent: (envelope: GraphRunEventEnvelope): void => {
        graphRunState.applyEvent(envelope);
        this.runStatus.set(envelope.type);
      },
      onTerminal: (envelope: GraphRunEventEnvelope): void => {
        if (replay) void this.finishReplayRun(runId, envelope);
        else void this.finishCanonicalRun(runId, document, envelope);
      },
      onError: (error: unknown): void => {
        // Stream-level failure (SSE reconnect budget exhausted; the polling
        // fallback keeps walking over HTTP). Non-fatal for the run itself; only
        // the legacy `/graph/execute` fetch path flips the banner.
        this.runError.set(error instanceof Error ? error.message : String(error));
      },
    };
  }

  /**
   * Folds a canonical run's terminal envelope: run-status signals, the
   * cancelled-run canvas demotion, the DECAF-48 §4.6 run-log console open,
   * then the DECAF-50 run's stored result (bounded retry for the engine's
   * finalize race after the terminal event) armed via the run state store's
   * {@link graphRunState.applyRunResult}, followed by the SSE document
   * round-trip assertion (the run's stored document must be the exact
   * document the client submitted). A `workflow.failed` terminal also surfaces
   * the structured failure message on the run banner and records the `failed`
   * lifecycle line (SAA-1422).
   * @param runId The observed run's id.
   * @param document The canonical document submitted to the run.
   * @param envelope The canonical run's terminal envelope.
   */
  private async finishCanonicalRun(
    runId: string,
    document: GraphWorkflowDocument,
    envelope: GraphRunEventEnvelope
  ): Promise<void> {
    this.clearRunStuckTimeout();
    this.runStatus.set(envelope.type);
    if (envelope.type === 'workflow.cancelled') {
      graphRunState.markRunCancelled();
      graphRunLog.recordLifecycle('cancelled', `Run '${runId}' was cancelled.`, {
        runId,
      });
    }
    if (envelope.type === 'workflow.completed' || envelope.type === 'workflow.failed') {
      graphRunLog.setOpen(true);
    }
    if (envelope.type === 'workflow.failed') {
      const message = graphRunFailureMessageOf(runId, envelope.error);
      this.runError.set(message);
      graphRunLog.recordLifecycle('failed', message, { runId });
    }

    this.runResultState.set('pending');
    const result = await this.fetchRunResultWithRetry(runId);
    this.runResultState.set(result ? 'ready' : 'failed');

    graphRunState.applyRunResult(result);
    if (result) {
      this.lastResult.set((result.outputs ?? null) as Record<string, unknown> | null);
      const submitted = graphWorkflowDocumentSemanticHashOf(document);
      const returned = graphWorkflowDocumentSemanticHashOf(result.document);
      if (submitted !== returned) {
        this.runError.set(graphRunDriftMessageOf(runId, submitted, returned));
      }
    }
    this.runEventClient.disconnect(runId);
    this.runEventSubscribers.delete(runId);
    this.cancelRequested.set(false);
    this.isRunning.set(false);
  }

  /**
   * Folds a replayed run's terminal envelope (SAA-836 U1 AC3): run-status
   * signals, the stored-result fold, and the prior-version restore. When the
   * recorded run executed a different document version than the currently
   * loaded one (fingerprint change), the run's stored document is restored
   * into the editor — the mastra compiler is fingerprint-keyed, so running
   * the restored version recompiles once, atomically. A `workflow.failed`
   * terminal also surfaces the structured failure message and records the
   * `failed` lifecycle line.
   * @param runId The replayed run's id.
   * @param envelope The replayed run's terminal envelope.
   */
  private async finishReplayRun(runId: string, envelope: GraphRunEventEnvelope): Promise<void> {
    this.clearRunStuckTimeout();
    this.runStatus.set(envelope.type);
    graphRunLog.setOpen(true);
    if (envelope.type === 'workflow.failed') {
      const message = graphRunFailureMessageOf(runId, envelope.error);
      this.runError.set(message);
      graphRunLog.recordLifecycle('failed', message, { runId });
    }

    this.runResultState.set('pending');
    const result = await this.fetchRunResultWithRetry(runId);
    this.runResultState.set(result ? 'ready' : 'failed');

    graphRunState.applyRunResult(result);
    if (result) {
      this.lastResult.set((result.outputs ?? null) as Record<string, unknown> | null);
      const executed = graphWorkflowDocumentSemanticHashOf(result.document);
      const loaded = graphWorkflowDocumentSemanticHashOf(
        this.documentStore.document() ?? ({} as GraphWorkflowDocument)
      );
      if (executed !== loaded) {
        // Replay restore keeps the executed version's saved positions; the
        // load-time auto-arrange must not replace them.
        this.renderer?.restoreFromDocument({ document: result.document }, false);
        graphRunLog.recordLifecycle('restored', `Restored the version executed by run '${runId}'.`, { runId });
      }
    }
    this.runEventClient.disconnect(runId);
    this.runEventSubscribers.delete(runId);
    this.isRunning.set(false);
  }

  /**
   * Hardened run-result fetch (G3-33): the engine finalizes the stored result
   * asynchronously after the terminal event, so the fetch retries with a bounded
   * backoff schedule. Returns `null` once the schedule is exhausted.
   * @param runId The run whose stored result should be fetched.
   * @returns The stored run result, or `null` when none landed.
   */
  private async fetchRunResultWithRetry(runId: string): Promise<GraphRunExecutionResult | null> {
    let result = await this.runClient.fetchRunResult(runId);
    for (const delay of GraphPage.RUN_RESULT_RETRY_DELAYS_MS) {
      if (result) break;
      await new Promise((resolve) => setTimeout(resolve, delay));
      result = await this.runClient.fetchRunResult(runId);
    }
    return result;
  }

  /**
   * Re-fetches the last run's stored result when the split view renders its
   * failed empty state (G3-12/G3-33 retry affordance). Folds the result into
   * the run state store (inspection payloads) and refreshes the pane state.
   */
  async retryRunResult(): Promise<void> {
    const runId = graphRunState.runId();
    if (!runId) return;
    this.runResultState.set('pending');
    const result = await this.fetchRunResultWithRetry(runId);
    this.runResultState.set(result ? 'ready' : 'failed');
    graphRunState.applyRunResult(result);
    if (result) {
      this.lastResult.set((result.outputs ?? null) as Record<string, unknown> | null);
    }
  }

  /**
   * Forwards the toolbar's run-cancel intent (G3-34) into the run client.
   */
  onCancelWorkflow(): void {
    void this.cancelRun();
  }

  /**
   * Cancels the in-flight run (G3-34): `DELETE /graph/runs/:runId` is
   * idempotent for terminal runs. The terminal `workflow.cancelled` event still
   * arrives over SSE and drives the canvas demotion; this method only surfaces a
   * cancel failure so the user knows the run may still be live.
   */
  async cancelRun(): Promise<void> {
    const runId = graphRunState.runId();
    if (!runId || !this.isRunning() || this.cancelRequested()) return;
    this.cancelRequested.set(true);
    try {
      await this.runClient.cancelRun(runId);
    } catch (err) {
      this.cancelRequested.set(false);
      this.runError.set(graphRunCancelFailureMessageOf(runId, err));
    }
  }

  /**
   * Arms the stuck-run timeout (G3-34): a run that never produces a terminal
   * event would otherwise leave Start spinning "…" forever. When the window
   * elapses the run is cancelled and the user sees why.
   * @param runId The run to watch.
   */
  private armRunStuckTimeout(runId: string): void {
    this.clearRunStuckTimeout();
    this.runStuckTimer = setTimeout(() => {
      this.runStuckTimer = null;
      if (!this.isRunning()) return;
      const message = graphRunStuckMessageOf(runId, GRAPH_RUN_STUCK_TIMEOUT_MS);
      this.runError.set(message);
      graphRunLog.recordLifecycle('cancelled', message, { runId });
      void this.cancelRun();
    }, GRAPH_RUN_STUCK_TIMEOUT_MS);
  }

  /**
   * Clears the armed stuck-run timeout (G3-34) when the run reaches a terminal
   * event, is torn down, or a new run starts.
   */
  private clearRunStuckTimeout(): void {
    if (this.runStuckTimer !== null) {
      clearTimeout(this.runStuckTimer);
      this.runStuckTimer = null;
    }
  }

  /**
   * Tears down the canonical run's SSE subscriber map for the page teardown.
   */
  private teardownCanonicalRuns(): void {
    this.clearRunStuckTimeout();
    for (const runId of this.runEventSubscribers.keys()) {
      this.runEventClient.disconnect(runId);
      this.runEventSubscribers.delete(runId);
    }
  }
}
// trigger rebuild
