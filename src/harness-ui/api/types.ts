/**
 * @module for-angular/harness-ui/api
 * @description Data contracts of the harness API and its board, task, project, workspace, workflow and agent views.
 * @summary Exposes the request/response shapes and view models consumed by the
 * harness-ui pages, the {@link HarnessUiApi} implementation and the test fake.
 * Task/board/project/workspace contracts come first; workflow and agent
 * profile contracts follow with their palette and validation metadata.
 */

/**
 * @description Ordered list of every task status used by the harness board.
 * @summary The array order is also the board's default column order; the
 * derived {@link TaskStatus} union and the fake API share it.
 * @const TASK_STATUSES
 * @type {Array<string>}
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export const TASK_STATUSES = ['backlog', 'todo', 'in_progress', 'in_review', 'done', 'blocked', 'cancelled'] as const;

/**
 * @description Union of the task statuses in {@link TASK_STATUSES}.
 * @typedef {('backlog'|'todo'|'in_progress'|'in_review'|'done'|'blocked'|'cancelled')} TaskStatus
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export type TaskStatus = (typeof TASK_STATUSES)[number];

/**
 * @description Ordered list of every task priority, from lowest to highest.
 * @summary Drives the priority selector options and the derived {@link TaskPriority} union.
 * @const TASK_PRIORITIES
 * @type {Array<string>}
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export const TASK_PRIORITIES = ['low', 'medium', 'high', 'critical'] as const;

/**
 * @description Union of the task priorities in {@link TASK_PRIORITIES}.
 * @typedef {('low'|'medium'|'high'|'critical')} TaskPriority
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

/**
 * @description Where a task was created or imported from.
 * @summary `local` tasks are authored in the harness; `jira` and `github`
 * tasks arrive through a board source provider.
 * @typedef {('local'|'jira'|'github')} TaskSource
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export type TaskSource = 'local' | 'jira' | 'github';

/**
 * @description Kind of a relationship between two tasks in the dependency graph.
 * @summary `decomposes` links a parent to the subtasks it produced;
 * `depends` is a blocking dependency.
 * @typedef {('decomposes'|'depends')} TaskEdgeKind
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export type TaskEdgeKind = 'decomposes' | 'depends';

/**
 * @description Who may see a project.
 * @summary `private` restricts the project to its owner, `team` to workspace
 * members, and `public` to every harness user.
 * @typedef {('private'|'team'|'public')} ProjectVisibility
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export type ProjectVisibility = 'private' | 'team' | 'public';

/**
 * @description A task as rendered by the board, backlog and detail views.
 * @summary Combines the editable fields with the sync metadata of its
 * {@link TaskSource} and the audit timestamps.
 * @interface TaskView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface TaskView {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId?: string;
  parentId?: string;
  assignee?: string;
  /** Agent profile the task is routed to, when assigned to an agent. */
  agentProfileId?: string;
  /** Workflow the task is routed to, when assigned to a workflow. */
  workflowId?: string;
  /** Conversation linked to the task, when routed to chat. */
  sessionId?: string;
  /** Run id started by the last agent/workflow route, when known. */
  runId?: string;
  source: TaskSource;
  externalId?: string;
  externalUrl?: string;
  branch?: string;
  order: number;
  createdAt: number;
  updatedAt: number;
}

/**
 * @description Request body for creating a task.
 * @summary Only `title` is required; every other field falls back to the
 * server defaults (status `backlog`, priority `medium`, source `local`).
 * @interface CreateTaskRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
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

/**
 * @description Request body for patching a task; every field is optional.
 * @summary Absent fields keep their current value; identity, ordering and
 * source fields are not patchable.
 * @interface UpdateTaskRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  assignee?: string;
  status?: TaskStatus;
  branch?: string;
}

/**
 * @description One subtask proposed by a decompose request.
 * @summary Carries the suggested title plus optional priority and assignee;
 * the created tasks link back to the parent with a `decomposes` edge.
 * @interface DecomposeItem
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface DecomposeItem {
  title: string;
  description?: string;
  priority?: TaskPriority;
  assignee?: string;
}

/**
 * @description Request body for decomposing one task into subtasks.
 * @summary The `items` are created as children of the target task in order.
 * @interface DecomposeRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface DecomposeRequest {
  items: DecomposeItem[];
}

/**
 * @description One node of the task dependency graph.
 * @summary A slim {@link TaskView} projection with the fields the graph
 * renderer and cycle detector need.
 * @interface TaskGraphNode
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface TaskGraphNode {
  id: string;
  title: string;
  status: TaskStatus;
  parentId?: string;
  priority?: TaskPriority;
  assignee?: string;
}

/**
 * @description One directed edge of the task dependency graph.
 * @summary Connects two graph nodes with a {@link TaskEdgeKind} relation.
 * @interface TaskGraphEdge
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface TaskGraphEdge {
  id: string;
  from: string;
  to: string;
  kind: TaskEdgeKind;
}

/**
 * @description The whole task dependency graph for one project.
 * @summary `order` lists the node ids in a stable topological order when the
 * graph is acyclic (see {@link CycleReport}).
 * @interface TaskGraphView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface TaskGraphView {
  nodes: TaskGraphNode[];
  edges: TaskGraphEdge[];
  order: string[];
}

/**
 * @description Result of the dependency-graph cycle check.
 * @summary When `hasCycle` is true, `cycle` lists the node ids forming one
 * detected cycle, in walk order.
 * @interface CycleReport
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface CycleReport {
  hasCycle: boolean;
  cycle: string[];
}

/** Where a board task is routed. */
export type TaskRouteTarget = 'agent' | 'workflow' | 'chat';

/**
 * @description Request to route a task to an agent, workflow, or chat.
 * @summary `target` selects the payload fields that apply. `force` starts a
 * fresh run when the task is already routed to the same target; the default is
 * idempotent and returns the existing link.
 * @interface RouteTaskRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface RouteTaskRequest {
  target: TaskRouteTarget;
  agentProfileId?: string;
  workflowId?: string;
  prompt?: string;
  input?: string;
  variables?: Record<string, unknown>;
  provider?: string;
  model?: string;
  title?: string;
  force?: boolean;
  wait?: boolean;
}

/**
 * @description Current route of a task as returned by `GET /tasks/:id/route`.
 * @interface TaskRouteCurrentView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface TaskRouteCurrentView {
  task: TaskView;
  target: TaskRouteTarget | null;
  runStatus?: string;
}

/**
 * @description Result of routing a task.
 * @summary Carries the persisted link plus the started run or created session.
 * `status` is `linked` when an existing route was reused.
 * @interface TaskRouteView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface TaskRouteView {
  taskId: string;
  target: TaskRouteTarget;
  status: 'routed' | 'linked';
  agentProfileId?: string;
  workflowId?: string;
  runId?: string;
  sessionId?: string;
  runStatus?: string;
  route: TaskView;
}

/**
 * @description Plugin-contributed slash command descriptor.
 * @summary Returned by `GET /commands`. Metadata is joined from the live
 * contribution catalogue, so a disabled plugin's command is absent.
 * @interface CommandDescriptor
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface CommandDescriptor {
  id: string;
  pluginId?: string;
  label: string;
  title: string;
  description?: string;
  category?: string;
  icon?: string;
  shortcut?: string;
  handler?: string;
  enabled: boolean;
  available: boolean;
}

/**
 * @description Request to dispatch a plugin slash command.
 * @interface CommandDispatchRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface CommandDispatchRequest {
  sessionId?: string;
  taskId?: string;
  args?: string;
  timeoutMs?: number;
}

/**
 * @description Successful plugin command dispatch result.
 * @summary `result` is the handler's redacted return value.
 * @interface CommandDispatchResult
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface CommandDispatchResult {
  commandId: string;
  pluginId?: string;
  result: unknown;
  durationMs: number;
  sessionId?: string;
}

/**
 * @description One column of the harness board.
 * @summary Groups the tasks currently in its {@link TaskStatus} band under a
 * display title.
 * @interface BoardColumnView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface BoardColumnView {
  id: string;
  title: string;
  statuses: TaskStatus[];
  tasks: TaskView[];
}

/**
 * @description An external source a board can pull tasks from.
 * @summary `provider` names the connector implementation and `pluginId` the
 * plugin that registered it.
 * @interface BoardSourceDescriptor
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface BoardSourceDescriptor {
  id: string;
  title: string;
  provider: string;
  pluginId?: string;
}

/**
 * @description The full board state: columns plus their configured sources.
 * @summary Rendered as the kanban shell of the harness board page.
 * @interface BoardView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface BoardView {
  columns: BoardColumnView[];
  sources: BoardSourceDescriptor[];
}

/**
 * @description Outcome of pulling tasks from one board source.
 * @summary `imported` lists the accepted {@link TaskView} records and
 * `skipped` counts the ones the source returned but the board rejected
 * (duplicates, closed items).
 * @interface BoardIntakeResult
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface BoardIntakeResult {
  sourceId: string;
  imported: TaskView[];
  skipped: number;
}

/**
 * @description A project as rendered by the project pages.
 * @summary Combines the editable fields with visibility, the owning
 * workspace and the audit timestamps.
 * @interface ProjectView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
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

/**
 * @description Request body for creating a project.
 * @summary `name` and `key` are required; visibility defaults to the server
 * default when omitted.
 * @interface CreateProjectRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface CreateProjectRequest {
  name: string;
  key: string;
  description?: string;
  workspaceId?: string;
  defaultBranch?: string;
  visibility?: ProjectVisibility;
}

/**
 * @description Request body for patching a project; every field is optional.
 * @summary Absent fields keep their current value.
 * @interface UpdateProjectRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface UpdateProjectRequest {
  name?: string;
  key?: string;
  description?: string;
  workspaceId?: string;
  defaultBranch?: string;
  visibility?: ProjectVisibility;
}

/**
 * @description Coarse display state of one workspace session.
 * @summary `running` and `waiting` are reported by the workspace activity
 * descriptors; `idle` is the fallback for a durable-but-not-running session.
 * @typedef {("running"|"waiting"|"idle")} WorkspaceSessionActivityState
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export type WorkspaceSessionActivityState = 'running' | 'waiting' | 'idle';

/**
 * @description One reason a session counts as active for archive admission.
 * @summary Mirrors the workspace controller `workspace/session-activity`
 * vocabulary: `kind` is a provider family (`turn`, `job`, `subagent`,
 * `schedule`, …) and `items` lists per-item identities when the family has
 * them.
 * @interface WorkspaceSessionActivity
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkspaceSessionActivity {
  kind: string;
  items?: { id: string; label?: string }[];
}

/**
 * @description One active session of a workspace, as reported by the B9
 * workspace descriptor.
 * @summary Every field beyond `sessionId` is optional so the page can fall
 * back to the durable `SessionSummary` projection when the descriptor is not
 * available (no ghost content).
 * @interface WorkspaceActiveSessionView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkspaceActiveSessionView {
  sessionId: string;
  title?: string;
  state?: WorkspaceSessionActivityState | string;
  agent?: string;
  model?: string;
  updatedAt?: string | number;
  activity?: WorkspaceSessionActivity[];
}

/**
 * @description Bounded workspace header-indexing progress and limits.
 * @summary `indexConcurrency` is the maximum number of session cwd resolutions
 * in flight and `indexLimit` is the maximum number of indexed sessions; the
 * counts let the page render `indexed / indexLimit` plus in-flight work.
 * @interface WorkspaceIndexStatus
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkspaceIndexStatus {
  indexConcurrency: number;
  indexLimit: number;
  indexed: number;
  pending: number;
  inFlight?: number;
  complete?: boolean;
}

/**
 * @description Optional workspace activity descriptor.
 * @summary Additive descriptors the workspace controller may return for a
 * workspace page. When `activeSessions` is present it is authoritative; when
 * it is absent the page derives active rows from the durable session list.
 * `archivedSessionIds` seeds the archive follow-up state and `index` drives the
 * bounded-index tag. The whole object is optional, so a controller that does
 * not expose it renders no activity surface at all.
 * @interface WorkspaceActivityView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkspaceActivityView {
  activeSessions?: WorkspaceActiveSessionView[];
  archivedSessionIds?: string[];
  index?: WorkspaceIndexStatus;
}

/**
 * @description A workspace session the harness UI can browse files in.
 * @summary `path` is the workspace root on disk and `sessionIds` the live
 * agent sessions attached to it.
 * @interface WorkspaceView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkspaceView {
  workspaceId: string;
  path: string;
  title: string;
  sessionIds: string[];
  createdAt: string;
  updatedAt: string;
  /** Additive B9 activity descriptor; absent when the controller omits it. */
  activity?: WorkspaceActivityView;
}

/**
 * @description Result of archiving or unarchiving a workspace session.
 * @interface WorkspaceArchiveValue
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkspaceArchiveValue {
  archivedSessionIds: string[];
}

/**
 * @description Kind of one entry in a workspace directory listing.
 * @summary `other` covers sockets, devices and anything the workspace
 * service cannot classify.
 * @typedef {('file'|'directory'|'symlink'|'other')} WorkspaceFileEntryType
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export type WorkspaceFileEntryType = 'file' | 'directory' | 'symlink' | 'other';

/**
 * @description One entry of a workspace directory listing.
 * @summary `path` is workspace-relative so clients can request it directly.
 * @interface WorkspaceDirectoryEntry
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkspaceDirectoryEntry {
  name: string;
  path: string;
  type: WorkspaceFileEntryType;
}

/**
 * @description Result of listing one workspace directory.
 * @summary Entries are one level deep; `truncated` reports that the listing
 * was cut before covering the whole directory.
 * @interface WorkspaceDirectoryResult
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkspaceDirectoryResult {
  path: string;
  depth: number;
  entries: WorkspaceDirectoryEntry[];
  truncated: boolean;
}

/**
 * @description A window of text read from one workspace file.
 * @summary Reads are bounded by `offset`/`limit`; `eof`, `totalLines` and
 * `totalBytes` let clients render scrollbars without reading the whole file.
 * @interface WorkspaceFileText
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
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
 * @description Request body for registering a workspace on a real folder
 * (`POST /workspaces`).
 * @summary `path` is the folder on disk; an optional `title` overrides the
 * display name derived from the folder basename.
 * @interface CreateWorkspaceRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface CreateWorkspaceRequest {
  /** Folder path on disk that the workspace will point at. */
  path: string;
  /** Optional display title; omitted to derive one from the folder name. */
  title?: string;
}

/**
 * @description Result of registering a workspace (`POST /workspaces`).
 * @summary `created` distinguishes a newly registered workspace from an
 * existing workspace returned for the same path; `workspace` is the persisted
 * workspace view.
 * @interface WorkspaceCreateValue
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkspaceCreateValue {
  /** Persisted workspace descriptor. */
  workspace: WorkspaceView;
  /** `true` when this request created the workspace row. */
  created: boolean;
}

/**
 * @description One entry listed by the server-side folder picker.
 * @summary `type` distinguishes navigable directories, files, and other
 * entries so the client can filter to directories.
 * @interface WorkspacePickerEntry
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkspacePickerEntry {
  /** Entry basename within the listed directory. */
  name: string;
  /** Filesystem entry kind. */
  type: 'file' | 'directory' | 'other';
}

/**
 * @description Page of directory entries returned by the workspace folder
 * picker (`GET /workspaces/picker/list`).
 * @summary `path` is the absolute directory listed, `entries` its immediate
 * children, and `truncated` reports that the listing hit the server cap.
 * @interface WorkspacePickerListing
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkspacePickerListing {
  /** Absolute path of the listed directory. */
  path: string;
  /** Immediate child entries of `path`. */
  entries: WorkspacePickerEntry[];
  /** `true` when the listing was capped and more entries exist. */
  truncated: boolean;
}

/**
 * @description Metadata for one workspace path (`GET /workspaces/:id/files/meta`).
 * @summary `size` is bytes and `mtimeMs` is epoch milliseconds; `type` uses
 * the same classification as workspace directory entries.
 * @interface WorkspaceFileMeta
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkspaceFileMeta {
  /** Workspace-relative path that was inspected. */
  path: string;
  /** Filesystem entry kind of the path. */
  type: WorkspaceFileEntryType;
  /** Size in bytes. */
  size: number;
  /** Last modification time in epoch milliseconds. */
  mtimeMs: number;
}

/**
 * @description Scope level a credential or integration binding lives at.
 * @summary Resolution walks from the most specific level to the least
 * specific: a project binding beats the assigned workspace, which beats the
 * organization binding.
 * @typedef {("organization"|"project"|"workspace")} BindingScopeType
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export type BindingScopeType = 'organization' | 'project' | 'workspace';

/**
 * @description Selector that scopes a binding query.
 * @summary A missing field is not an error: the backend walks whatever levels
 * it can derive from the supplied ids.
 * @interface BindingScopeSelector
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface BindingScopeSelector {
  organizationId?: string;
  projectId?: string;
  workspaceId?: string;
}

/**
 * @description Plain projection of a credential binding.
 * @summary `secretRef` is a reference token, never the resolved secret value.
 * @interface CredentialBindingView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface CredentialBindingView {
  id: string;
  scopeType: BindingScopeType;
  scopeId: string;
  organizationId: string;
  key: string;
  secretRef: string;
  provider?: string;
  description?: string;
  createdAt: number;
  updatedAt: number;
}

/**
 * @description Request to create a credential binding at a scope.
 * @interface CreateCredentialBindingRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface CreateCredentialBindingRequest {
  key: string;
  secretRef: string;
  provider?: string;
  description?: string;
  organizationId?: string;
}

/**
 * @description Mutable credential binding fields.
 * @interface UpdateCredentialBindingRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface UpdateCredentialBindingRequest {
  key?: string;
  secretRef?: string;
  provider?: string;
  description?: string;
}

/**
 * @description Plain projection of an integration binding.
 * @summary Provider metadata and non-secret configuration only; the referenced
 * credential is exposed separately.
 * @interface IntegrationBindingView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface IntegrationBindingView {
  id: string;
  scopeType: BindingScopeType;
  scopeId: string;
  organizationId: string;
  provider: string;
  config: Record<string, unknown>;
  credentialBindingId?: string;
  description?: string;
  enabled: boolean;
  createdAt: number;
  updatedAt: number;
}

/**
 * @description Request to create an integration binding at a scope.
 * @interface CreateIntegrationBindingRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface CreateIntegrationBindingRequest {
  provider: string;
  config?: Record<string, unknown>;
  credentialBindingId?: string;
  description?: string;
  enabled?: boolean;
  organizationId?: string;
}

/**
 * @description Mutable integration binding fields.
 * @interface UpdateIntegrationBindingRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface UpdateIntegrationBindingRequest {
  provider?: string;
  config?: Record<string, unknown>;
  credentialBindingId?: string;
  description?: string;
  enabled?: boolean;
}

/**
 * @description Result of resolving a credential through the scope hierarchy.
 * @interface EffectiveCredentialBinding
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface EffectiveCredentialBinding {
  binding: CredentialBindingView;
  effectiveScope: BindingScopeType;
  sourceId: string;
}

/**
 * @description Result of resolving an integration through the scope hierarchy.
 * @summary `credential` is binding metadata only; no secret value is included.
 * @interface EffectiveIntegrationBinding
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface EffectiveIntegrationBinding {
  binding: IntegrationBindingView;
  effectiveScope: BindingScopeType;
  sourceId: string;
  credential?: CredentialBindingView;
}

/**
 * @description Ordered list of every workflow block kind.
 * @summary Shared by the palette, validation, and the editor; the value is the `kind` discriminator on a workflow block.
 * @const BLOCK_KINDS
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export const BLOCK_KINDS = [
  'trigger',
  'llm',
  'agent',
  'human',
  'command',
  'branch',
  'parallel',
  'merge',
  'notify',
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
export type BlockClass = 'deterministic' | 'llm' | 'control';

/**
 * @description Summary badge describing a document's dominant block mix.
 * @typedef {('deterministic'|'llm'|'mixed')} BlockMixBadge
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export type BlockMixBadge = 'deterministic' | 'llm' | 'mixed';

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
  branch?: 'true' | 'false';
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
  'pending' | 'running' | 'awaiting_human' | 'succeeded' | 'failed' | 'blocked' | 'cancelled';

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
  branch?: 'true' | 'false';
  error?: string;
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
  };
  cost?: WorkflowBlockCost;
  startedAt?: number;
  endedAt?: number;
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
 * @summary `provider`/`model` override defaults and `agentProfileId` selects a stored profile. Set `wait` to `false` to start a live run and follow it over the SSE stream instead of blocking for the terminal result.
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
  wait?: boolean;
}

/**
 * @description One lifecycle frame emitted by a workflow run.
 * @summary The `type` is the event name; `blockId`/`status` are lifted from the
 * payload when block-scoped, and `seq` is the monotonically increasing replay
 * cursor used by the stream `after` / `Last-Event-ID` resume.
 * @typedef {('workflow/run-start'|'workflow/block-start'|'workflow/block-end'|'workflow/chunk'|'workflow/log'|'workflow/gate'|'workflow/notify'|'workflow/cancel'|'workflow/run-end')} WorkflowRunEventType
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export type WorkflowRunEventType =
  | 'workflow/run-start'
  | 'workflow/block-start'
  | 'workflow/block-end'
  | 'workflow/chunk'
  | 'workflow/log'
  | 'workflow/gate'
  | 'workflow/notify'
  | 'workflow/cancel'
  | 'workflow/run-end';

/**
 * @description One durable workflow run lifecycle event.
 * @summary Replayed from `GET /workflows/runs/:runId/events` and streamed live
 * from `GET /workflows/runs/:runId/stream`. The `payload` carries the
 * event-specific detail (`nodeId`, `text`, `message`, `options`, `error`, ...).
 * @interface WorkflowRunEvent
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkflowRunEvent {
  runId: string;
  workflowId: string;
  seq: number;
  type: WorkflowRunEventType;
  blockId?: string;
  status?: string;
  payload: Record<string, unknown>;
  ts: number;
}

/**
 * @description Result of a workflow run cancel request.
 * @summary `cancelled` is `true` when the call drove the run to `cancelled`;
 * `false` for an idempotent cancel of an already-terminal run.
 * @interface WorkflowRunCancelResult
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface WorkflowRunCancelResult {
  runId: string;
  cancelled: boolean;
  status: WorkflowRunStatus;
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
  {
    kind: 'trigger',
    class: 'control',
    labelKey: 'harness.workflow.palette.trigger.label',
    descriptionKey: 'harness.workflow.palette.trigger.description',
  },
  {
    kind: 'llm',
    class: 'llm',
    labelKey: 'harness.workflow.palette.llm.label',
    descriptionKey: 'harness.workflow.palette.llm.description',
  },
  {
    kind: 'agent',
    class: 'llm',
    labelKey: 'harness.workflow.palette.agent.label',
    descriptionKey: 'harness.workflow.palette.agent.description',
  },
  {
    kind: 'human',
    class: 'control',
    labelKey: 'harness.workflow.palette.human.label',
    descriptionKey: 'harness.workflow.palette.human.description',
  },
  {
    kind: 'command',
    class: 'deterministic',
    labelKey: 'harness.workflow.palette.command.label',
    descriptionKey: 'harness.workflow.palette.command.description',
  },
  {
    kind: 'branch',
    class: 'deterministic',
    labelKey: 'harness.workflow.palette.branch.label',
    descriptionKey: 'harness.workflow.palette.branch.description',
  },
  {
    kind: 'parallel',
    class: 'control',
    labelKey: 'harness.workflow.palette.parallel.label',
    descriptionKey: 'harness.workflow.palette.parallel.description',
  },
  {
    kind: 'merge',
    class: 'control',
    labelKey: 'harness.workflow.palette.merge.label',
    descriptionKey: 'harness.workflow.palette.merge.description',
  },
  {
    kind: 'notify',
    class: 'deterministic',
    labelKey: 'harness.workflow.palette.notify.label',
    descriptionKey: 'harness.workflow.palette.notify.description',
  },
];

/**
 * @description Lifecycle status of a Studio agentic (team) run.
 * @summary Mirrors the P9-B backend `AgenticRunStatus`; `interrupted` marks a
 * run recovered after a restart without a terminal event.
 * @typedef {('running'|'done'|'error'|'cancelled'|'interrupted')} AgenticRunStatus
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export type AgenticRunStatus = 'running' | 'done' | 'error' | 'cancelled' | 'interrupted';

/**
 * @description Optional per-run caps accepted by the agentic run endpoint.
 * @interface AgenticRunBudgetInput
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface AgenticRunBudgetInput {
  maxDepth?: number;
  maxChildren?: number;
  maxSteps?: number;
  maxTokens?: number;
  maxOutputTokensPerCall?: number;
}

/**
 * @description Effective caps the backend applied to an agentic run.
 * @interface AgenticRunBudget
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface AgenticRunBudget {
  maxDepth: number;
  maxChildren: number;
  maxSteps: number;
  maxTokens: number;
  maxOutputTokensPerCall: number;
}

/**
 * @description Aggregate token usage accumulated by an agentic run.
 * @interface AgenticRunUsage
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface AgenticRunUsage {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
}

/**
 * @description One persisted parent/child session in an agentic run.
 * @summary `parentSessionId` is `null` for the orchestrator (root) session and
 * set for every delegated child; `depth` is the delegation depth.
 * @interface AgenticSessionMeta
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface AgenticSessionMeta {
  sessionId: string;
  parentSessionId: string | null;
  agentId: string;
  label: string;
  depth: number;
}

/**
 * @description Serialised agentic run returned by the API.
 * @interface AgenticRunView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface AgenticRunView {
  runId: string;
  rootSessionId: string;
  rootAgentId: string;
  status: AgenticRunStatus;
  hierarchyId?: string;
  usage: AgenticRunUsage;
  budget: AgenticRunBudget;
  sessions: AgenticSessionMeta[];
  budgetExceeded: boolean;
  createdAt: number;
  updatedAt: number;
  error?: string;
}

/**
 * @description Request body to start an agentic run.
 * @summary `rootAgentId` is the orchestrator profile; `prompt` is the user
 * request. `budget` optionally tightens the backend caps and `childAgentIds`
 * overrides the hierarchy/`settings.delegates` children at the root.
 * @interface AgenticRunRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface AgenticRunRequest {
  rootAgentId: string;
  prompt: string;
  budget?: AgenticRunBudgetInput;
  childAgentIds?: string[];
  hierarchyId?: string;
  label?: string;
  wait?: boolean;
}

/**
 * @description One frame streamed over the agentic run SSE channel.
 * @summary Carries the owning session and delegation metadata so the UI can
 * route a frame to the right conversation and render the delegation tree.
 * @interface AgenticRunEventFrame
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface AgenticRunEventFrame {
  runId: string;
  sessionId: string;
  parentSessionId: string | null;
  agentId: string;
  label: string;
  depth: number;
  type: string;
  payload: Record<string, unknown>;
  seq?: number;
  ts: number;
}

/**
 * @description One durable session event returned by `GET /sessions/:id/events`.
 * @summary Used to open a finished child conversation independently of the live
 * run stream; `id` is `${sessionId}:${seq}`.
 * @interface AgenticSessionEvent
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface AgenticSessionEvent {
  id: string;
  sessionId: string;
  seq: number;
  type: string;
  payload?: Record<string, unknown>;
  ts: number;
}

/**
 * @description One persisted harness session as listed by `GET /sessions`.
 * @summary Lightweight projection used to populate the workspace session
 * surface; the log itself is read separately through
 * `GET /sessions/:id/events`.
 * @interface SessionSummary
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface SessionSummary {
  sessionId: string;
  title: string;
  model?: string;
  status?: string;
  createdAt: number | string;
  updatedAt: number | string;
}

/**
 * @description Result of a cancel request against a running agentic run.
 * @interface AgenticCancelResult
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface AgenticCancelResult {
  runId: string;
  cancelled: boolean;
}

/**
 * @description One node in a persisted agent hierarchy, as returned by the API.
 * @summary Nodes reference an agent profile by `agentProfileId`, point at their
 * parent node (`parentNodeId` is absent for the single root), and carry the
 * persisted `depth`, contiguous sibling `order`, and an optional per-node
 * `instructions` override plus display `label`.
 * @interface AgentHierarchyNodeView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface AgentHierarchyNodeView {
  id: string;
  hierarchyId: string;
  agentProfileId: string;
  parentNodeId?: string;
  parentAgentProfileId?: string;
  depth: number;
  order: number;
  instructions?: string;
  label?: string;
  createdAt: number;
  updatedAt: number;
}

/**
 * @description Serialised agent hierarchy returned by the API.
 * @summary `nodes` is the stable pre-order list the studio tree editor renders;
 * `nodeCount` is the persisted node count.
 * @interface AgentHierarchyView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface AgentHierarchyView {
  id: string;
  name: string;
  description?: string;
  rootAgentId: string;
  maxDepth: number;
  maxNodes: number;
  namespace?: string;
  ownerId?: string;
  revision: number;
  nodeCount: number;
  createdAt: number;
  updatedAt: number;
  nodes: AgentHierarchyNodeView[];
}

/**
 * @description One agent reference supplied while creating a hierarchy.
 * @summary `parentAgentProfileId` is omitted for the root; every other value
 * must name a profile already present earlier in the same `nodes` list.
 * @interface AgentHierarchyNodeInput
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface AgentHierarchyNodeInput {
  agentProfileId: string;
  parentAgentProfileId?: string;
  instructions?: string;
  label?: string;
  order?: number;
}

/**
 * @description Request body to create an agent hierarchy.
 * @interface CreateAgentHierarchyRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface CreateAgentHierarchyRequest {
  name: string;
  description?: string;
  rootAgentId: string;
  maxDepth?: number;
  maxNodes?: number;
  namespace?: string;
  ownerId?: string;
  nodes?: AgentHierarchyNodeInput[];
}

/**
 * @description Request body to patch an agent hierarchy; every field optional.
 * @interface UpdateAgentHierarchyRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface UpdateAgentHierarchyRequest {
  name?: string;
  description?: string;
  rootAgentId?: string;
  maxDepth?: number;
  maxNodes?: number;
  namespace?: string;
  ownerId?: string;
}

/**
 * @description Request body to append a child node to a hierarchy.
 * @summary Omit `parentAgentProfileId` to attach to the root orchestrator.
 * @interface AddAgentHierarchyNodeRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface AddAgentHierarchyNodeRequest {
  agentProfileId: string;
  parentAgentProfileId?: string;
  instructions?: string;
  label?: string;
  order?: number;
}

/**
 * @description Request body to patch one hierarchy node.
 * @interface UpdateAgentHierarchyNodeRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface UpdateAgentHierarchyNodeRequest {
  parentAgentProfileId?: string | null;
  instructions?: string | null;
  label?: string | null;
  order?: number;
}

/**
 * @description Request body to apply a new sibling order under one parent.
 * @interface ReorderAgentHierarchyRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface ReorderAgentHierarchyRequest {
  parentNodeId?: string;
  nodeIds: string[];
}

/**
 * @description One structurally invalid item returned by the hierarchy API.
 * @interface AgentHierarchyValidationIssue
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface AgentHierarchyValidationIssue {
  code: string;
  message: string;
}

/**
 * @description One fully resolved agent node, ready to run.
 * @interface ResolvedAgentHierarchyNode
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface ResolvedAgentHierarchyNode {
  nodeId: string;
  agentProfileId: string;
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
  instructions?: string;
  label?: string;
  depth: number;
  order: number;
  children: ResolvedAgentHierarchyNode[];
}

/**
 * @description A hierarchy resolved for one agentic run.
 * @interface ResolvedAgentHierarchy
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/api
 */
export interface ResolvedAgentHierarchy {
  hierarchyId: string;
  name: string;
  rootAgentId: string;
  maxDepth: number;
  maxNodes: number;
  namespace?: string;
  ownerId?: string;
  root: ResolvedAgentHierarchyNode;
}
