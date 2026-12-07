/**
 * @module for-angular/graph/capabilities/GraphEngineCapabilityService
 * @summary Facade service over the capability store and served manifest
 * (SAA-197 / Deliverable 3).
 * @description Single entry point UI uses for engine capabilities: loads and
 * refreshes the manifest, exposes the store's signals as read API, computes the
 * feature gates (`canBrowseWorkflows`, `canLookupWorkflow`) from the selected
 * engine's manifest rows, and lists/looks up workflows through the provided
 * {@link GraphEngineCapabilitySource}. Catalogue failures degrade the store
 * instead of throwing to the UI.
 */
import {
  Injectable,
  InjectionToken,
  computed,
  inject,
} from "@angular/core";
import type { GraphWorkflowDocument } from "@decaf-ts/as-graph/shared";
import {
  graphEngineFeatureVerdictOf,
  graphEngineSupportsFeature,
  type GraphEngineDescriptor,
  type GraphEngineFeatureVerdict,
  type GraphEngineWorkflowSummary,
} from "./GraphEngineCapability";
import {
  GRAPH_ENGINE_FEATURE_ALIASES,
  graphEngineActionGatesOf,
  graphEngineFeatureAllowed,
  graphEngineNodeKindGateOf,
  graphEngineVersioningSupported,
  graphEngineWrapperGateOf,
  graphEngineWrapperGatesOf,
  type GraphEngineActionGates,
  type GraphEngineFeatureGate,
  type GraphEngineNodeKindGate,
  type GraphEngineWrapperFeature,
} from "./GraphEngineCapabilityGates";
import {
  GraphEngineCapabilityUnavailableError,
  GraphEngineWorkflowCatalogUnsupportedError,
  graphEngineCapabilityFailureOf,
  type GraphEngineCapabilitySource,
} from "./GraphEngineCapabilityApi";
import { GraphEngineCapabilityStore } from "./GraphEngineCapabilityStore";

/**
 * Provider token for the capability backend port. App config binds it to
 * {@link GraphEngineCapabilityApi}; hosts may provide a test double instead.
 */
export const GRAPH_ENGINE_CAPABILITY_SOURCE =
  new InjectionToken<GraphEngineCapabilitySource>(
    "GRAPH_ENGINE_CAPABILITY_SOURCE",
  );

/**
 * Root-singleton facade over {@link GraphEngineCapabilityStore} and the
 * provided capability source. All writes go through the store; derived signals
 * are the only state UI components should observe.
 */
@Injectable({ providedIn: "root" })
export class GraphEngineCapabilityService {
  /** The injected capability store. */
  private readonly store = inject(GraphEngineCapabilityStore);
  /** The provided capability source, when one is bound. */
  private readonly api = inject(GRAPH_ENGINE_CAPABILITY_SOURCE, {
    optional: true,
  });

  /** The served manifest signal, or `null` before the first load. */
  readonly manifest = this.store.signals.manifest;
  /** The manifest load lifecycle status signal. */
  readonly status = this.store.signals.status;
  /** The classified failure signal, when degraded/failed. */
  readonly failure = this.store.signals.failure;
  /** The workflows listed for the selected engine. */
  readonly workflows = this.store.signals.workflows;
  /** The selected engine id signal, or `null` before a manifest arrives. */
  readonly selectedEngineId = this.store.signals.selectedEngineId;

  /** All engine descriptors of the served manifest. */
  readonly engines = computed<GraphEngineDescriptor[]>(() =>
    this.store.engines(),
  );

  /** The descriptor of the currently selected engine. */
  readonly selectedEngine = computed<GraphEngineDescriptor | undefined>(
    () => this.store.selectedEngine(),
  );

  /** Human-readable label of the selected engine, for the toolbar. */
  readonly engineLabel = computed(
    () => this.store.selectedEngine()?.displayName ?? "",
  );

  /** Whether more than one engine is advertised (engine selection UI). */
  readonly canSelectEngine = computed(() => this.engines().length > 1);

  /**
   * Whether the selected engine natively advertises workflow browsing. Strict
   * `SUPPORTED` only: the workflow table prefers the engine catalogue when this
   * holds and falls back to the legacy `GET /graph/workflows` endpoint otherwise
   * (an explicit `NOT_SUPPORTED` verdict, an extension point, or no manifest).
   * The broader alias set keeps the decision backend-agnostic, so a backend that
   * names the feature `list` instead of `workflowList` still takes the catalogue.
   */
  readonly canBrowseWorkflows = computed(() =>
    graphEngineSupportsFeature(
      this.store.selectedEngine(),
      ...GRAPH_ENGINE_FEATURE_ALIASES.workflowList,
    ),
  );

  /** Whether the selected engine natively advertises workflow lookup. */
  readonly canLookupWorkflow = computed(() =>
    graphEngineSupportsFeature(
      this.store.selectedEngine(),
      ...GRAPH_ENGINE_FEATURE_ALIASES.workflowLookup,
    ),
  );

  /** Whether the selected engine allows creating a workflow. */
  readonly canCreateWorkflow = computed(() =>
    graphEngineFeatureAllowed(
      this.store.selectedEngine(),
      GRAPH_ENGINE_FEATURE_ALIASES.workflowCreate,
    ),
  );

  /** Whether the selected engine allows editing/saving a workflow. */
  readonly canUpdateWorkflow = computed(() =>
    graphEngineFeatureAllowed(
      this.store.selectedEngine(),
      GRAPH_ENGINE_FEATURE_ALIASES.workflowUpdate,
    ),
  );

  /** Whether the selected engine allows deleting a workflow. */
  readonly canDeleteWorkflow = computed(() =>
    graphEngineFeatureAllowed(
      this.store.selectedEngine(),
      GRAPH_ENGINE_FEATURE_ALIASES.workflowDelete,
    ),
  );

  /** Whether the selected engine allows running a workflow. */
  readonly canRunWorkflow = computed(() =>
    graphEngineFeatureAllowed(
      this.store.selectedEngine(),
      GRAPH_ENGINE_FEATURE_ALIASES.workflowRun,
    ),
  );

  /**
   * Whether a specific engine allows running a workflow. Falls back to the
   * selected engine when no id is supplied.
   *
   * @param engineId - The engine whose capability should gate the action.
   * @return {boolean} `true` unless that engine explicitly declares run unsupported.
   */
  canRunWorkflowOn(engineId?: string | null): boolean {
    if (engineId) {
      // An explicitly requested engine that the served manifest does not know
      // is not runnable: falling back to the permissive "no manifest" verdict
      // would let a page start a demo run under an unavailable engine.
      const engine = this.store.engine(engineId);
      return engine
        ? graphEngineFeatureAllowed(engine, GRAPH_ENGINE_FEATURE_ALIASES.workflowRun)
        : false;
    }
    return graphEngineFeatureAllowed(
      this.store.selectedEngine(),
      GRAPH_ENGINE_FEATURE_ALIASES.workflowRun,
    );
  }

  /**
   * Whether the selected engine allows running a listed workflow row. A row's
   * explicit `runnable: false` blocks the action even when the engine allows it.
   *
   * @param summary - The listed workflow summary.
   * @return {boolean} `true` only when both the engine and the row allow a run.
   */
  canRunListedWorkflow(summary?: { runnable?: boolean }): boolean {
    return this.canRunWorkflow() && summary?.runnable !== false;
  }

  /** Whether the selected engine allows streaming a run's live events. */
  readonly canStreamRunEvents = computed(() =>
    graphEngineFeatureAllowed(
      this.store.selectedEngine(),
      GRAPH_ENGINE_FEATURE_ALIASES.runEventStream,
    ),
  );

  /** Whether the selected engine allows resuming a run. */
  readonly canResumeWorkflow = computed(() =>
    graphEngineFeatureAllowed(
      this.store.selectedEngine(),
      GRAPH_ENGINE_FEATURE_ALIASES.workflowResume,
    ),
  );

  /** Whether the selected engine allows node/run data pinning. */
  readonly canPinNodes = computed(() =>
    graphEngineFeatureAllowed(
      this.store.selectedEngine(),
      GRAPH_ENGINE_FEATURE_ALIASES.pinning,
    ),
  );

  /** Whether the selected engine allows running a node as a Test step. */
  readonly canTestStep = computed(() =>
    graphEngineFeatureAllowed(
      this.store.selectedEngine(),
      GRAPH_ENGINE_FEATURE_ALIASES.testStep,
    ),
  );

  /**
   * Whether the selected engine explicitly advertises workflow version
   * history. Strict on purpose: publish/draft and node versioning are backlog
   * (09 §6 / C3), so the editor hides the version-history affordance for an
   * undeclared or refused capability instead of rendering a dead control.
   */
  readonly canUseVersioning = computed(() =>
    graphEngineVersioningSupported(this.store.selectedEngine()),
  );

  /** Whether the selected engine allows external credential providers. */
  readonly canUseCredentialProviders = computed(() =>
    graphEngineFeatureAllowed(
      this.store.selectedEngine(),
      GRAPH_ENGINE_FEATURE_ALIASES.credentialProviders,
    ),
  );

  /** Whether the selected engine allows native workflow persistence. */
  readonly canPersistWorkflow = computed(() =>
    graphEngineFeatureAllowed(
      this.store.selectedEngine(),
      GRAPH_ENGINE_FEATURE_ALIASES.workflowPersist,
    ),
  );

  /** Every P2 wrapper abstraction's gate projected from the selected engine. */
  readonly wrapperGates = computed<
    Record<GraphEngineWrapperFeature, GraphEngineFeatureGate>
  >(() => graphEngineWrapperGatesOf(this.store.selectedEngine()));

  /** Whether the selected engine does not refuse the workspace wrapper. */
  readonly canUseWorkspace = computed(() =>
    this.wrapperAllowed("workspace"),
  );

  /** Whether the selected engine does not refuse memory semantics. */
  readonly canUseMemorySemantics = computed(() =>
    this.wrapperAllowed("memorySemantics"),
  );

  /** Whether the selected engine does not refuse knowledge bases. */
  readonly canUseKnowledgeBases = computed(() =>
    this.wrapperAllowed("knowledgeBases"),
  );

  /** Whether the selected engine does not refuse the A2A wrapper. */
  readonly canUseA2a = computed(() => this.wrapperAllowed("a2a"));

  /** Whether the selected engine does not refuse the browser wrapper. */
  readonly canUseBrowser = computed(() => this.wrapperAllowed("browser"));

  /** Whether the selected engine does not refuse datasets. */
  readonly canUseDatasets = computed(() =>
    this.wrapperAllowed("datasets"),
  );

  /** Whether the selected engine does not refuse eval runs. */
  readonly canUseEvalRuns = computed(() =>
    this.wrapperAllowed("evalRuns"),
  );

  /** Whether the selected engine does not refuse the server cache. */
  readonly canUseCache = computed(() => this.wrapperAllowed("cache"));

  /** Whether the selected engine does not refuse background tasks. */
  readonly canUseBackgroundTasks = computed(() =>
    this.wrapperAllowed("backgroundTasks"),
  );

  /**
   * Resolves the wrapper gate for a node kind. Non-wrapper kinds are ungated, so
   * the editor keeps its existing behaviour for the engine-neutral catalogue.
   *
   * @param kind - The canonical node kind.
   * @return The kind's wrapper gate, or `ungated`.
   */
  nodeKindGate(kind: string): GraphEngineNodeKindGate {
    return graphEngineNodeKindGateOf(this.store.selectedEngine(), kind);
  }

  /**
   * Whether the selected engine allows authoring a node kind. Wrapper kinds are
   * blocked only on an explicit refusal; every other kind stays available.
   *
   * @param kind - The canonical node kind.
   * @return {boolean} `true` unless the engine explicitly refuses the wrapper.
   */
  canUseNodeKind(kind: string): boolean {
    return this.nodeKindGate(kind) !== "blocked";
  }

  /**
   * Resolves one wrapper gate treating only an explicit refusal as blocked.
   *
   * @param wrapper - The wrapper abstraction to resolve.
   * @return {boolean} `true` unless the engine explicitly declares it unsupported.
   */
  private wrapperAllowed(wrapper: GraphEngineWrapperFeature): boolean {
    return graphEngineWrapperGateOf(
      this.store.selectedEngine(),
      wrapper,
    ) !== "blocked";
  }

  /** Every per-action gate projected from the selected engine. */
  readonly actionGates = computed<GraphEngineActionGates>(() =>
    graphEngineActionGatesOf(this.store.selectedEngine()),
  );

  /** Whether a manifest has loaded and the gates can be trusted. */
  readonly manifestReady = computed(
    () => this.store.signals.status() === "ready",
  );

  /**
   * Whether the last capability interaction degraded or failed, so the UI can
   * surface the store's `backend-down`/`malformed-response` failure visibly.
   */
  readonly degraded = computed(() => {
    const status = this.store.signals.status();
    return status === "degraded" || status === "failed";
  });

  /** Feature names the selected engine declares SUPPORTED, for chip display. */
  readonly capabilityChips = computed(() =>
    (this.store.selectedEngine()?.capabilities ?? [])
      .filter((capability) => capability.verdict === "SUPPORTED")
      .map((capability) => capability.feature),
  );

  /**
   * Loads the manifest once; a no-op when the store already holds one.
   *
   * @returns Resolves once the manifest is loaded (or the load failed).
   * @throws The backend error, so callers can react to load failures.
   */
  async load(): Promise<void> {
    if (this.store.signals.manifest()) return;
    await this.refresh();
  }

  /**
   * Reloads the manifest from the capability source.
   *
   * @returns Resolves once the manifest is stored and the status is ready.
   * @throws The classified backend error; the store is marked `failed`.
   */
  async refresh(): Promise<void> {
    this.store.setStatus("loading");
    try {
      const source = this.source();
      const manifest = await source.fetchManifest();
      this.store.setManifest(manifest);
      this.store.setStatus("ready");
    } catch (error) {
      this.store.setStatus("failed", graphEngineCapabilityFailureOf(error));
      throw error;
    }
  }

  /**
   * Whether the selected engine supports a feature by alias.
   *
   * @param aliases - Acceptable aliases of the queried feature.
   * @return {boolean} `true` when the feature resolves to `SUPPORTED`.
   */
  supports(...aliases: string[]): boolean {
    return graphEngineFeatureAllowed(this.store.selectedEngine(), aliases);
  }

  /**
   * Resolves the selected engine's verdict for a feature by alias, without
   * collapsing it to a boolean, so a caller can distinguish an explicit refusal
   * from an undeclared feature.
   *
   * @param aliases - Acceptable aliases of the queried feature.
   * @return The resolved verdict, or `undefined` when nothing matches.
   */
  featureVerdict(
    ...aliases: string[]
  ): GraphEngineFeatureVerdict | undefined {
    return graphEngineFeatureVerdictOf(this.store.selectedEngine(), aliases);
  }

  /**
   * Selects an engine by id and clears the workflow list.
   *
   * @param engineId - The engine id to select; unknown ids are ignored.
   */
  selectEngine(engineId: string): void {
    this.store.selectEngine(engineId);
  }

  /**
   * Lists an engine's workflows through the capability source and stores the
   * result. Unsupported catalogues and backend failures degrade to an empty
   * list instead of throwing.
   *
   * @param engineId - The engine to list; defaults to the selected engine.
   * @return {Promise<GraphEngineWorkflowSummary[]>} The listed workflows.
   */
  async listWorkflows(
    engineId: string = this.selectedEngineId() ?? "",
  ): Promise<GraphEngineWorkflowSummary[]> {
    if (!engineId || !this.canBrowseWorkflows()) {
      this.store.setWorkflows([]);
      return [];
    }
    try {
      const workflows = await this.source().listWorkflows(engineId);
      this.store.setWorkflows(workflows);
      return workflows;
    } catch (error) {
      this.store.setWorkflows([]);
      if (error instanceof GraphEngineWorkflowCatalogUnsupportedError) {
        return [];
      }
      this.store.setStatus("degraded", graphEngineCapabilityFailureOf(error));
      return [];
    }
  }

  /**
   * Fetches one workflow document from an engine's catalogue. Unsupported
   * catalogues and backend failures degrade to `undefined` instead of throwing.
   *
   * @param engineId - The engine to query.
   * @param workflowId - The workflow to look up.
   * @return The document, or `undefined` when unavailable.
   */
  async getWorkflow(
    engineId: string,
    workflowId: string,
  ): Promise<GraphWorkflowDocument | undefined> {
    if (!engineId || !workflowId) return undefined;
    try {
      return await this.source().getWorkflow(engineId, workflowId);
    } catch (error) {
      if (error instanceof GraphEngineWorkflowCatalogUnsupportedError) {
        return undefined;
      }
      this.store.setStatus("degraded", graphEngineCapabilityFailureOf(error));
      return undefined;
    }
  }

  /**
   * Resolves one workflow's catalogue summary, preferring the already-listed
   * row and falling back to a fresh listing. Used to gate per-row actions on the
   * editor page, which can be opened by direct URL without the list page loaded.
   *
   * @param engineId - The engine the workflow belongs to.
   * @param workflowId - The workflow to resolve.
   * @return The summary, or `undefined` when the catalogue does not list it.
   */
  async workflowSummary(
    engineId: string,
    workflowId: string,
  ): Promise<GraphEngineWorkflowSummary | undefined> {
    if (!engineId || !workflowId) return undefined;
    const listed =
      this.selectedEngineId() === engineId
        ? this.store
            .workflows()
            .find((workflow) => workflow.workflowId === workflowId)
        : undefined;
    if (listed) return listed;
    try {
      const workflows = await this.source().listWorkflows(engineId);
      return workflows.find((workflow) => workflow.workflowId === workflowId);
    } catch (error) {
      if (error instanceof GraphEngineWorkflowCatalogUnsupportedError) {
        return undefined;
      }
      this.store.setStatus("degraded", graphEngineCapabilityFailureOf(error));
      return undefined;
    }
  }

  /**
   * Resolves the provided capability source.
   *
   * @return The capability source.
   * @throws {GraphEngineCapabilityUnavailableError} When no source is provided.
   */
  private source(): GraphEngineCapabilitySource {
    if (!this.api) {
      throw new GraphEngineCapabilityUnavailableError(
        "manifest",
        "GRAPH_ENGINE_CAPABILITY_SOURCE was not provided",
      );
    }
    return this.api;
  }
}

export type { GraphEngineCapabilitySource };
