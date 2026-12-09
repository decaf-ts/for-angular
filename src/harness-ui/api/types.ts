export const TASK_STATUSES = [
  "backlog",
  "todo",
  "in_progress",
  "in_review",
  "done",
  "blocked",
  "cancelled",
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = ["low", "medium", "high", "critical"] as const;

export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export type TaskSource = "local" | "jira" | "github";

export type TaskEdgeKind = "decomposes" | "depends";

export type ProjectVisibility = "private" | "team" | "public";

export interface TaskView {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId?: string;
  parentId?: string;
  assignee?: string;
  source: TaskSource;
  externalId?: string;
  externalUrl?: string;
  branch?: string;
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  projectId?: string;
  parentId?: string;
  priority?: TaskPriority;
  assignee?: string;
  status?: TaskStatus;
  source?: TaskSource;
  externalId?: string;
  externalUrl?: string;
  branch?: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  assignee?: string;
  status?: TaskStatus;
  branch?: string;
}

export interface DecomposeItem {
  title: string;
  description?: string;
  priority?: TaskPriority;
  assignee?: string;
}

export interface DecomposeRequest {
  items: DecomposeItem[];
}

export interface TaskGraphNode {
  id: string;
  title: string;
  status: TaskStatus;
  parentId?: string;
}

export interface TaskGraphEdge {
  id: string;
  from: string;
  to: string;
  kind: TaskEdgeKind;
}

export interface TaskGraphView {
  nodes: TaskGraphNode[];
  edges: TaskGraphEdge[];
  order: string[];
}

export interface CycleReport {
  hasCycle: boolean;
  cycle: string[];
}

export interface BoardColumnView {
  id: string;
  title: string;
  statuses: TaskStatus[];
  tasks: TaskView[];
}

export interface BoardSourceDescriptor {
  id: string;
  title: string;
  provider: string;
  pluginId?: string;
}

export interface BoardView {
  columns: BoardColumnView[];
  sources: BoardSourceDescriptor[];
}

export interface BoardIntakeResult {
  sourceId: string;
  imported: TaskView[];
  skipped: number;
}

export interface ProjectView {
  id: string;
  name: string;
  key: string;
  description?: string;
  workspaceId?: string;
  defaultBranch?: string;
  visibility: ProjectVisibility;
  createdAt: number;
  updatedAt: number;
}

export interface CreateProjectRequest {
  name: string;
  key: string;
  description?: string;
  workspaceId?: string;
  defaultBranch?: string;
  visibility?: ProjectVisibility;
}

export interface UpdateProjectRequest {
  name?: string;
  key?: string;
  description?: string;
  workspaceId?: string;
  defaultBranch?: string;
  visibility?: ProjectVisibility;
}

export interface WorkspaceView {
  workspaceId: string;
  path: string;
  title: string;
  sessionIds: string[];
  createdAt: string;
  updatedAt: string;
}

export type WorkspaceFileEntryType = "file" | "directory" | "symlink" | "other";

export interface WorkspaceDirectoryEntry {
  name: string;
  path: string;
  type: WorkspaceFileEntryType;
}

export interface WorkspaceDirectoryResult {
  path: string;
  depth: number;
  entries: WorkspaceDirectoryEntry[];
  truncated: boolean;
}

export interface WorkspaceFileText {
  path: string;
  offset: number;
  limit: number;
  lines: number;
  text: string;
  eof: boolean;
  truncated: boolean;
  totalLines: number;
  totalBytes: number;
}

/**
 * @description Ordered list of every workflow block kind.
 * @summary Shared by the palette, validation, and the editor; the value is the `kind` discriminator on a workflow block.
 * @const BLOCK_KINDS
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export const BLOCK_KINDS = [
  "trigger",
  "llm",
  "agent",
  "human",
  "command",
  "branch",
  "parallel",
  "merge",
  "notify",
] as const;

/**
 * @description Union of the block kinds in {@link BLOCK_KINDS}.
 * @typedef {('trigger'|'llm'|'agent'|'human'|'command'|'branch'|'parallel'|'merge'|'notify')} BlockKind
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export type BlockKind = (typeof BLOCK_KINDS)[number];

/**
 * @description How a block executes and is counted in the block mix.
 * @typedef {('deterministic'|'llm'|'control')} BlockClass
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export type BlockClass = "deterministic" | "llm" | "control";

/**
 * @description Summary badge describing a document's dominant block mix.
 * @typedef {('deterministic'|'llm'|'mixed')} BlockMixBadge
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export type BlockMixBadge = "deterministic" | "llm" | "mixed";

/**
 * @description A single node in a workflow document.
 * @summary Fields are shared across kinds; only the subset relevant to `kind` is read.
 * @interface WorkflowBlock
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkflowBlock {
  id: string;
  kind: BlockKind;
  label?: string;
  prompt?: string;
  agentId?: string;
  provider?: string;
  model?: string;
  cheapModel?: string;
  fallbackModel?: string;
  response?: string;
  command?: string;
  condition?: string;
  message?: string;
  options?: string[];
  config?: Record<string, unknown>;
  position?: { x: number; y: number };
}

/**
 * @description A directed connection between two blocks.
 * @summary `branch` labels the `true`/`false` output of a branch block.
 * @interface WorkflowEdge
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkflowEdge {
  id?: string;
  from: string;
  to: string;
  branch?: "true" | "false";
  label?: string;
}

/**
 * @description The persisted, versioned workflow definition.
 * @summary Holds the node/edge graph plus the optional entry block and default variables.
 * @interface WorkflowDocument
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkflowDocument {
  nodes: WorkflowBlock[];
  edges: WorkflowEdge[];
  entry?: string;
  variables?: Record<string, unknown>;
}

/**
 * @description Aggregate block composition of a workflow document.
 * @summary `deterministic`/`llm`/`control` are rolled-up totals; `counts` is the per-kind breakdown.
 * @interface BlockMix
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface BlockMix {
  badge: BlockMixBadge;
  deterministic: number;
  llm: number;
  control: number;
  total: number;
  counts: Record<BlockKind, number>;
}

/**
 * @description A single structural problem found by validation.
 * @summary `code` is a stable machine key and `message` is human readable.
 * @interface WorkflowValidationIssue
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkflowValidationIssue {
  code: string;
  message: string;
  nodeId?: string;
}

/**
 * @description Serialised workflow returned by the API.
 * @summary Includes the derived block mix/badge and validation result.
 * @interface WorkflowView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkflowView {
  id: string;
  name: string;
  description?: string;
  projectId?: string;
  revision: number;
  publishedRevision?: number;
  document: WorkflowDocument;
  mix: BlockMix;
  badge: BlockMixBadge;
  valid: boolean;
  issues: WorkflowValidationIssue[];
  createdAt: number;
  updatedAt: number;
  publishedAt?: number;
}

/**
 * @description Serialised published workflow version.
 * @summary Immutable snapshot identified by `revision` and `contentHash`.
 * @interface WorkflowVersionView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkflowVersionView {
  id: string;
  workflowId: string;
  revision: number;
  contentHash: string;
  document: WorkflowDocument;
  mix: BlockMix;
  badge: BlockMixBadge;
  createdAt: number;
}

/**
 * @description Request body for creating a workflow.
 * @interface CreateWorkflowRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface CreateWorkflowRequest {
  name: string;
  description?: string;
  projectId?: string;
  document: WorkflowDocument;
}

/**
 * @description Request body for patching a workflow; every field is optional.
 * @interface UpdateWorkflowRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface UpdateWorkflowRequest {
  name?: string;
  description?: string;
  document?: WorkflowDocument;
}

/**
 * @description Lifecycle status of a workflow run.
 * @typedef {('pending'|'running'|'awaiting_human'|'succeeded'|'failed'|'blocked'|'cancelled')} WorkflowRunStatus
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export type WorkflowRunStatus =
  | "pending"
  | "running"
  | "awaiting_human"
  | "succeeded"
  | "failed"
  | "blocked"
  | "cancelled";

/**
 * @description Cost and token totals accumulated by one block.
 * @summary `priceKnown` is `false` when the cost is an incomplete estimate.
 * @interface WorkflowBlockCost
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkflowBlockCost {
  totalCost: number;
  inputCost: number;
  outputCost: number;
  currency: string;
  inputTokens: number;
  outputTokens: number;
  calls: number;
  priceKnown: boolean;
}

/**
 * @description Outcome recorded for a block after it executes.
 * @summary Captures the produced output, branch taken, cost, and any error.
 * @interface WorkflowBlockResult
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkflowBlockResult {
  nodeId: string;
  kind: BlockKind;
  status: string;
  output?: string;
  branch?: "true" | "false";
  error?: string;
  cost?: WorkflowBlockCost;
}

/**
 * @description Serialised workflow run returned by the API.
 * @summary Includes the resolved block results and aggregated cost.
 * @interface WorkflowRunView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkflowRunView {
  id: string;
  workflowId: string;
  workflowRevision: number;
  status: WorkflowRunStatus;
  input: string;
  output?: string;
  pendingNodeId?: string;
  pendingOptions?: string[];
  error?: string;
  results: WorkflowBlockResult[];
  costByBlock: Record<string, WorkflowBlockCost>;
  totalCost: number;
  totalTokens: number;
  currency: string;
  startedAt: number;
  updatedAt: number;
  finishedAt?: number;
}

/**
 * @description Request body for starting a workflow run.
 * @summary `provider`/`model` override defaults and `agentProfileId` selects a stored profile.
 * @interface RunWorkflowRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface RunWorkflowRequest {
  input?: string;
  variables?: Record<string, unknown>;
  provider?: string;
  model?: string;
  agentProfileId?: string;
}

/**
 * @description Serialised agent profile returned by the API.
 * @interface AgentProfileView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface AgentProfileView {
  id: string;
  name: string;
  description?: string;
  persona: string;
  provider?: string;
  model: string;
  cheapModel?: string;
  fallbackModel?: string;
  tools: string[];
  memory?: string;
  handoff?: string;
  settings?: Record<string, unknown>;
  revision: number;
  publishedRevision?: number;
  createdAt: number;
  updatedAt: number;
  publishedAt?: number;
}

/**
 * @description Serialised published agent profile version.
 * @summary Immutable snapshot identified by `revision` and `contentHash`.
 * @interface AgentProfileVersionView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface AgentProfileVersionView {
  id: string;
  agentProfileId: string;
  revision: number;
  contentHash: string;
  snapshot: {
    name: string;
    persona: string;
    provider?: string;
    model: string;
    cheapModel?: string;
    fallbackModel?: string;
    tools: string[];
    memory?: string;
    handoff?: string;
  };
  createdAt: number;
}

/**
 * @description Request body for creating or patching an agent profile.
 * @interface AgentProfileRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface AgentProfileRequest {
  name?: string;
  description?: string;
  persona?: string;
  provider?: string;
  model?: string;
  cheapModel?: string;
  fallbackModel?: string;
  tools?: string[];
  memory?: string;
  handoff?: string;
}

/**
 * @description Result of a test-bench invocation.
 * @summary Reports the resolved provider/model, output, token usage, and cost.
 * @interface AgentTestBenchResult
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface AgentTestBenchResult {
  agentProfileId: string;
  provider: string;
  model: string;
  output: string;
  inputTokens: number;
  outputTokens: number;
  totalCost: number;
  currency: string;
}

/**
 * @description Palette metadata describing one selectable block kind.
 * @summary `labelKey`/`descriptionKey` are i18n keys resolved by the UI.
 * @interface BlockPaletteEntry
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface BlockPaletteEntry {
  kind: BlockKind;
  class: BlockClass;
  labelKey: string;
  descriptionKey: string;
}

/**
 * @description Ordered palette of every available block kind.
 * @const BLOCK_PALETTE
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export const BLOCK_PALETTE: readonly BlockPaletteEntry[] = [
  { kind: "trigger", class: "control", labelKey: "harness.workflow.palette.trigger.label", descriptionKey: "harness.workflow.palette.trigger.description" },
  { kind: "llm", class: "llm", labelKey: "harness.workflow.palette.llm.label", descriptionKey: "harness.workflow.palette.llm.description" },
  { kind: "agent", class: "llm", labelKey: "harness.workflow.palette.agent.label", descriptionKey: "harness.workflow.palette.agent.description" },
  { kind: "human", class: "control", labelKey: "harness.workflow.palette.human.label", descriptionKey: "harness.workflow.palette.human.description" },
  { kind: "command", class: "deterministic", labelKey: "harness.workflow.palette.command.label", descriptionKey: "harness.workflow.palette.command.description" },
  { kind: "branch", class: "deterministic", labelKey: "harness.workflow.palette.branch.label", descriptionKey: "harness.workflow.palette.branch.description" },
  { kind: "parallel", class: "control", labelKey: "harness.workflow.palette.parallel.label", descriptionKey: "harness.workflow.palette.parallel.description" },
  { kind: "merge", class: "control", labelKey: "harness.workflow.palette.merge.label", descriptionKey: "harness.workflow.palette.merge.description" },
  { kind: "notify", class: "deterministic", labelKey: "harness.workflow.palette.notify.label", descriptionKey: "harness.workflow.palette.notify.description" },
];
