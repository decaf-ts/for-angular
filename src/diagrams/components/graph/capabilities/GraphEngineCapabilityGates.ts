/**
 * @module for-angular/graph/capabilities/GraphEngineCapabilityGates
 * @summary Capability-driven action gates for the graph UI (SAA-707).
 * @description Maps the served engine capability manifest onto the graph UI's
 * browse/create/edit/delete/run/stream/resume affordances. Every gate is
 * resolved from the selected engine's manifest rows through the pure alias matcher
 * in {@link ./GraphEngineCapability}; the UI never branches on the backend
 * flavour, so switching backends stays a configuration/selection change only.
 *
 * Verdict policy: an engine that explicitly declares a feature `NOT_SUPPORTED`
 * blocks the matching affordance (fail closed on an explicit refusal);
 * `SUPPORTED` and `EXTENSION_POINT` allow it; a feature the engine never
 * declares does not block, so a backend that simply does not mention an action
 * keeps the editor's existing behaviour instead of disabling a working control.
 */
import {
  GRAPH_ENGINE_WORKFLOW_LIST_FEATURE,
  GRAPH_ENGINE_WORKFLOW_LOOKUP_FEATURE,
  graphEngineFeatureVerdictOf,
  type GraphEngineDescriptor,
} from "./GraphEngineCapability";

/** Feature key declaring create-workflow (authoring) support. */
export const GRAPH_ENGINE_WORKFLOW_CREATE_FEATURE = "workflowCreate";

/** Feature key declaring edit/update-workflow support. */
export const GRAPH_ENGINE_WORKFLOW_UPDATE_FEATURE = "workflowUpdate";

/** Feature key declaring delete-workflow support. */
export const GRAPH_ENGINE_WORKFLOW_DELETE_FEATURE = "workflowDelete";

/** Feature key declaring workflow-run (execution) support. */
export const GRAPH_ENGINE_WORKFLOW_RUN_FEATURE = "workflowRun";

/** Feature key declaring live run-event streaming support. */
export const GRAPH_ENGINE_RUN_EVENTS_FEATURE = "runEventStream";

/** Feature key declaring suspend/resume support. */
export const GRAPH_ENGINE_WORKFLOW_RESUME_FEATURE = "workflowResume";

/** Feature key declaring node/run pinning support. */
export const GRAPH_ENGINE_PINNING_FEATURE = "pinning";

/** Feature key declaring single-node Test-step execution support. */
export const GRAPH_ENGINE_TEST_STEP_FEATURE = "testStep";

/**
 * Feature key declaring workflow version-history support. Publish/draft and
 * n8n-style node versioning remain backlog (09 §6 / C3), so the editor only
 * surfaces a version-history affordance when an engine explicitly declares
 * this feature `SUPPORTED`; an undeclared or refused feature hides it rather
 * than rendering a dead control.
 */
export const GRAPH_ENGINE_VERSIONING_FEATURE = "versioning";

/** Feature key declaring external credential-provider support. */
export const GRAPH_ENGINE_CREDENTIAL_PROVIDERS_FEATURE =
  "credentialProviders";

/** Feature key declaring native workflow persistence support. */
export const GRAPH_ENGINE_WORKFLOW_PERSIST_FEATURE = "workflowPersist";

/** Feature key declaring first-class workspace support (P2-01 wrapper). */
export const GRAPH_ENGINE_WORKSPACE_FEATURE = "workspace";

/** Feature key declaring first-class memory-semantics support (P2-02 wrapper). */
export const GRAPH_ENGINE_MEMORY_SEMANTICS_FEATURE = "memorySemantics";

/** Feature key declaring knowledge-base support (P2-03 wrapper). */
export const GRAPH_ENGINE_KNOWLEDGE_BASES_FEATURE = "knowledgeBases";

/** Feature key declaring agent-to-agent (A2A) support (P2-04 wrapper). */
export const GRAPH_ENGINE_A2A_FEATURE = "a2a";

/** Feature key declaring reusable browser support (P2-05 wrapper). */
export const GRAPH_ENGINE_BROWSER_FEATURE = "browser";

/** Feature key declaring dataset support (P2-06 wrapper). */
export const GRAPH_ENGINE_DATASETS_FEATURE = "datasets";

/** Feature key declaring eval-run support (P2-06 wrapper). */
export const GRAPH_ENGINE_EVAL_RUNS_FEATURE = "evalRuns";

/** Feature key declaring server-cache support (P2-07 wrapper). */
export const GRAPH_ENGINE_CACHE_FEATURE = "cache";

/** Feature key declaring background-task support (P2-07 wrapper). */
export const GRAPH_ENGINE_BACKGROUND_TASKS_FEATURE = "backgroundTasks";

/**
 * The wrapper abstractions added by the P2 Mastra-wrapper phase. Each one is a
 * declarative document surface first; the editor only surfaces a wrapper control
 * when the selected engine's manifest does not refuse it.
 */
export const GRAPH_ENGINE_WRAPPER_FEATURES = [
  "workspace",
  "memorySemantics",
  "knowledgeBases",
  "a2a",
  "browser",
  "datasets",
  "evalRuns",
  "cache",
  "backgroundTasks",
] as const;

/** One P2 wrapper abstraction gated by the served capability manifest. */
export type GraphEngineWrapperFeature =
  (typeof GRAPH_ENGINE_WRAPPER_FEATURES)[number];

/**
 * Per-wrapper feature aliases. As with {@link GRAPH_ENGINE_FEATURE_ALIASES} the
 * aliases are generic English capability words, never backend ids or flavour
 * checks, so a manifest that names the wrapper differently still gates.
 */
export const GRAPH_ENGINE_WRAPPER_FEATURE_ALIASES: Readonly<
  Record<GraphEngineWrapperFeature, readonly string[]>
> = {
  workspace: [GRAPH_ENGINE_WORKSPACE_FEATURE],
  memorySemantics: [
    GRAPH_ENGINE_MEMORY_SEMANTICS_FEATURE,
    "memoryConfig",
    "memoryThread",
  ],
  knowledgeBases: [GRAPH_ENGINE_KNOWLEDGE_BASES_FEATURE, "knowledge"],
  a2a: [GRAPH_ENGINE_A2A_FEATURE, "agent2agent"],
  browser: [GRAPH_ENGINE_BROWSER_FEATURE],
  datasets: [GRAPH_ENGINE_DATASETS_FEATURE, "dataset"],
  evalRuns: [GRAPH_ENGINE_EVAL_RUNS_FEATURE, "evalRun"],
  cache: [GRAPH_ENGINE_CACHE_FEATURE],
  backgroundTasks: [
    GRAPH_ENGINE_BACKGROUND_TASKS_FEATURE,
    "backgroundTask",
  ],
};

/**
 * Wrapper feature each P2 wrapper node kind requires. Kinds that do not gate on
 * a wrapper capability are absent, so their editor surface stays ungated.
 */
export const GRAPH_ENGINE_NODE_KIND_WRAPPER_FEATURES: Readonly<
  Record<string, GraphEngineWrapperFeature>
> = {
  "core.agent.workspace": "workspace",
  "core.agent.memory": "memorySemantics",
  "core.agent.memorySelector": "memorySemantics",
  "core.agent.knowledge": "knowledgeBases",
  "core.agent.a2a": "a2a",
  "core.io.browser": "browser",
};

/**
 * Generic feature aliases the UI accepts per action, so a manifest that names the
 * capability differently still gates correctly. Aliases are generic English words,
 * never backend ids or flavour checks, so the mapping stays backend-agnostic.
 */
export const GRAPH_ENGINE_FEATURE_ALIASES = {
  /** Browse the engine workflow catalogue. */
  workflowList: [
    GRAPH_ENGINE_WORKFLOW_LIST_FEATURE,
    "listWorkflows",
    "list",
  ],
  /** Fetch one workflow document from the catalogue. */
  workflowLookup: [
    GRAPH_ENGINE_WORKFLOW_LOOKUP_FEATURE,
    "getWorkflow",
    "lookup",
  ],
  /** Create (author) a new workflow. */
  workflowCreate: [
    GRAPH_ENGINE_WORKFLOW_CREATE_FEATURE,
    "createWorkflow",
    "create",
  ],
  /** Edit/save an existing workflow. */
  workflowUpdate: [
    GRAPH_ENGINE_WORKFLOW_UPDATE_FEATURE,
    "updateWorkflow",
    "saveWorkflow",
    "save",
  ],
  /** Delete a workflow. */
  workflowDelete: [
    GRAPH_ENGINE_WORKFLOW_DELETE_FEATURE,
    "deleteWorkflow",
    "delete",
  ],
  /** Run (execute) a workflow. */
  workflowRun: [
    GRAPH_ENGINE_WORKFLOW_RUN_FEATURE,
    "runWorkflow",
    "executeWorkflow",
    "execute",
  ],
  /** Stream a run's live events. */
  runEventStream: [
    GRAPH_ENGINE_RUN_EVENTS_FEATURE,
    "runEvents",
    "eventStream",
    "events",
  ],
  /** Suspend/resume a run. */
  workflowResume: [
    GRAPH_ENGINE_WORKFLOW_RESUME_FEATURE,
    "resumeWorkflow",
    "suspendResume",
    "resume",
  ],
  /** Pin/unpin node or run data for reuse. */
  pinning: [GRAPH_ENGINE_PINNING_FEATURE, "pinNode", "pin"],
  /** Execute one node/subgraph as a Test step. */
  testStep: [GRAPH_ENGINE_TEST_STEP_FEATURE, "testNode", "test"],
  /** Browse a workflow's version history (backlog family; strict gate). */
  versioning: [
    GRAPH_ENGINE_VERSIONING_FEATURE,
    "versionHistory",
    "workflowVersioning",
    "versions",
  ],
  /** Resolve external credential providers. */
  credentialProviders: [
    GRAPH_ENGINE_CREDENTIAL_PROVIDERS_FEATURE,
    "credentials",
    "credential",
  ],
  /** Persist a workflow natively in the engine. */
  workflowPersist: [
    GRAPH_ENGINE_WORKFLOW_PERSIST_FEATURE,
    "persistWorkflow",
    "persist",
  ],
} as const;

/** A resolved affordance gate: `blocked` only on an explicit refusal. */
export type GraphEngineFeatureGate = "allowed" | "blocked";

/** The per-action gates the graph UI derives from the selected engine. */
export interface GraphEngineActionGates {
  /** Whether the engine workflow catalogue may be browsed. */
  browseWorkflows: boolean;
  /** Whether a workflow document may be fetched from the catalogue. */
  lookupWorkflow: boolean;
  /** Whether a workflow may be created. */
  createWorkflow: boolean;
  /** Whether a workflow may be edited/saved. */
  updateWorkflow: boolean;
  /** Whether a workflow may be deleted. */
  deleteWorkflow: boolean;
  /** Whether a workflow may be run. */
  runWorkflow: boolean;
  /** Whether a run's live events may be streamed. */
  streamRunEvents: boolean;
  /** Whether a run may be resumed. */
  resumeWorkflow: boolean;
  /** Whether node/run data may be pinned. */
  pinNodes: boolean;
  /** Whether a single node/subgraph may be run as a Test step. */
  testStep: boolean;
  /** Whether external credential providers may be used. */
  useCredentialProviders: boolean;
  /** Whether the engine can persist the workflow natively. */
  persistWorkflow: boolean;
}

/**
 * Resolves an affordance gate from the engine's declared verdicts. Only an
 * explicit `NOT_SUPPORTED` blocks; `SUPPORTED`, `EXTENSION_POINT`, and an
 * undeclared feature all allow the affordance.
 *
 * @param engine - The engine descriptor to inspect, if one is selected.
 * @param aliases - Acceptable aliases of the queried feature.
 * @return The resolved gate.
 */
export function graphEngineFeatureGateOf(
  engine: Pick<GraphEngineDescriptor, "capabilities"> | undefined,
  aliases: readonly string[],
): GraphEngineFeatureGate {
  return graphEngineFeatureVerdictOf(engine, aliases) === "NOT_SUPPORTED"
    ? "blocked"
    : "allowed";
}

/**
 * Whether the engine allows an affordance by alias.
 *
 * @param engine - The engine descriptor to inspect, if one is selected.
 * @param aliases - Acceptable aliases of the queried feature.
 * @return {boolean} `true` unless the engine explicitly declares it unsupported.
 */
export function graphEngineFeatureAllowed(
  engine: Pick<GraphEngineDescriptor, "capabilities"> | undefined,
  aliases: readonly string[],
): boolean {
  return graphEngineFeatureGateOf(engine, aliases) === "allowed";
}

/**
 * Whether the engine explicitly advertises workflow version history. Unlike the
 * permissive action gates, versioning is strict: publish/draft and node
 * versioning are backlog (09 §6 / C3), so an undeclared or `NOT_SUPPORTED`
 * feature must hide the control, never fall back to showing a dead one.
 *
 * @param engine - The engine descriptor to inspect, if one is selected.
 * @return {boolean} `true` only when versioning resolves to `SUPPORTED`.
 */
export function graphEngineVersioningSupported(
  engine: Pick<GraphEngineDescriptor, "capabilities"> | undefined,
): boolean {
  return (
    graphEngineFeatureVerdictOf(
      engine,
      GRAPH_ENGINE_FEATURE_ALIASES.versioning,
    ) === "SUPPORTED"
  );
}

/**
 * Projects every graph-UI action gate from the selected engine's manifest rows.
 *
 * @param engine - The engine descriptor to inspect, if one is selected.
 * @return {GraphEngineActionGates} The resolved per-action gates.
 */
export function graphEngineActionGatesOf(
  engine: Pick<GraphEngineDescriptor, "capabilities"> | undefined,
): GraphEngineActionGates {
  const aliases = GRAPH_ENGINE_FEATURE_ALIASES;
  return {
    browseWorkflows: graphEngineFeatureAllowed(
      engine,
      aliases.workflowList,
    ),
    lookupWorkflow: graphEngineFeatureAllowed(
      engine,
      aliases.workflowLookup,
    ),
    createWorkflow: graphEngineFeatureAllowed(
      engine,
      aliases.workflowCreate,
    ),
    updateWorkflow: graphEngineFeatureAllowed(
      engine,
      aliases.workflowUpdate,
    ),
    deleteWorkflow: graphEngineFeatureAllowed(
      engine,
      aliases.workflowDelete,
    ),
    runWorkflow: graphEngineFeatureAllowed(engine, aliases.workflowRun),
    streamRunEvents: graphEngineFeatureAllowed(
      engine,
      aliases.runEventStream,
    ),
    resumeWorkflow: graphEngineFeatureAllowed(
      engine,
      aliases.workflowResume,
    ),
    pinNodes: graphEngineFeatureAllowed(engine, aliases.pinning),
    testStep: graphEngineFeatureAllowed(engine, aliases.testStep),
    useCredentialProviders: graphEngineFeatureAllowed(
      engine,
      aliases.credentialProviders,
    ),
    persistWorkflow: graphEngineFeatureAllowed(
      engine,
      aliases.workflowPersist,
    ),
  };
}

/** A wrapper-derived gate for one node kind: allowed, blocked, or not wrapper-gated. */
export type GraphEngineNodeKindGate = GraphEngineFeatureGate | "ungated";

/**
 * Resolves the wrapper capability a node kind requires, if any.
 *
 * @param kind - The canonical node kind.
 * @return The wrapper feature the kind depends on, or `undefined` when ungated.
 */
export function graphEngineNodeKindWrapperFeatureOf(
  kind: string,
): GraphEngineWrapperFeature | undefined {
  return GRAPH_ENGINE_NODE_KIND_WRAPPER_FEATURES[kind];
}

/**
 * Resolves one wrapper abstraction's gate from the selected engine's manifest.
 * Only an explicit `NOT_SUPPORTED` refuses the wrapper, matching the action-gate
 * verdict policy so an extension point or undeclared wrapper is never blocked.
 *
 * @param engine - The engine descriptor to inspect, if one is selected.
 * @param wrapper - The wrapper abstraction to gate.
 * @return The resolved wrapper gate.
 */
export function graphEngineWrapperGateOf(
  engine: Pick<GraphEngineDescriptor, "capabilities"> | undefined,
  wrapper: GraphEngineWrapperFeature,
): GraphEngineFeatureGate {
  return graphEngineFeatureGateOf(
    engine,
    GRAPH_ENGINE_WRAPPER_FEATURE_ALIASES[wrapper],
  );
}

/**
 * Projects every P2 wrapper abstraction's gate from the selected engine.
 *
 * @param engine - The engine descriptor to inspect, if one is selected.
 * @return Every wrapper gate, keyed by wrapper abstraction.
 */
export function graphEngineWrapperGatesOf(
  engine: Pick<GraphEngineDescriptor, "capabilities"> | undefined,
): Record<GraphEngineWrapperFeature, GraphEngineFeatureGate> {
  return GRAPH_ENGINE_WRAPPER_FEATURES.reduce(
    (gates, wrapper) => {
      gates[wrapper] = graphEngineWrapperGateOf(engine, wrapper);
      return gates;
    },
    {} as Record<GraphEngineWrapperFeature, GraphEngineFeatureGate>,
  );
}

/**
 * Resolves the capability gate for a node kind. Kinds outside the P2 wrapper map
 * are `ungated`; wrapper kinds are blocked only when their engine explicitly
 * refuses the abstraction.
 *
 * @param engine - The engine descriptor to inspect, if one is selected.
 * @param kind - The canonical node kind.
 * @return The kind's wrapper gate, or `ungated` when it requires none.
 */
export function graphEngineNodeKindGateOf(
  engine: Pick<GraphEngineDescriptor, "capabilities"> | undefined,
  kind: string,
): GraphEngineNodeKindGate {
  const wrapper = graphEngineNodeKindWrapperFeatureOf(kind);
  return wrapper ? graphEngineWrapperGateOf(engine, wrapper) : "ungated";
}
