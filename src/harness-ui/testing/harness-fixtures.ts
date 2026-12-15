/**
 * Framework-agnostic harness fixtures: pure data builders and the
 * `HarnessUiApi` fake factory, shared by specs (through the test adapter in
 * `harness-ui-testing.ts`, which wraps every method with `vi.fn`) and by
 * Storybook stories (which use the identity spy and plain synchronous
 * functions).
 *
 * This file MUST NOT import `vitest`, `@angular/core/testing` or any other
 * test-only module, so browser bundles can consume it. The guard spec
 * `harness-fixtures.spec.ts` asserts that.
 */
import { of } from 'rxjs';

import type {
  AgentHierarchyNodeView,
  AgentHierarchyView,
  AgenticRunView,
  AgenticSessionEvent,
  AgentProfileVersionView,
  AgentProfileView,
  AgentTestBenchResult,
  BoardColumnView,
  BoardIntakeResult,
  BoardSourceDescriptor,
  BoardView,
  CredentialBindingView,
  CycleReport,
  EffectiveCredentialBinding,
  EffectiveIntegrationBinding,
  IntegrationBindingView,
  ProjectView,
  ResolvedAgentHierarchy,
  ResolvedAgentHierarchyNode,
  SessionSummary,
  TaskGraphView,
  TaskPriority,
  TaskRouteCurrentView,
  TaskRouteView,
  TaskStatus,
  TaskView,
  WorkflowBlock,
  WorkflowDocument,
  WorkflowRunEvent,
  WorkflowRunView,
  WorkflowValidationIssue,
  WorkflowVersionView,
  WorkflowView,
  WorkspaceActivityView,
  WorkspaceArchiveValue,
  WorkspaceDirectoryResult,
  WorkspaceFileText,
  WorkspaceIndexStatus,
  WorkspaceView,
} from '../api/types';

const NOW = 1700000000000;

/**
 * @description Names of every method of the harness API the fake must implement.
 * @summary Adding a method to `HarnessUiApi` requires adding it here too, so
 * a missing fake implementation fails the type check instead of the test.
 * @typedef {('board'|'boardSources'|'boardIntake'|'tasks'|'createTask'|'updateTask'|'transitionTask'|'decomposeTask'|'taskDependencies'|'setTaskDependencies'|'graph'|'validateGraph'|'projects'|'project'|'createProject'|'updateProject'|'workspaces'|'workspaceFiles'|'workspaceFile'|'agents'|'agent'|'createAgent'|'updateAgent'|'publishAgent'|'agentVersions'|'testAgent'|'workflows'|'workflow'|'createWorkflow'|'updateWorkflow'|'deleteWorkflow'|'validateWorkflowDocument'|'publishWorkflow'|'workflowVersions'|'runWorkflow'|'workflowRuns'|'workflowRun'|'resumeWorkflowRun')} HarnessApiMethod
 */
export type HarnessApiMethod =
  | 'board'
  | 'boardSources'
  | 'boardIntake'
  | 'tasks'
  | 'createTask'
  | 'updateTask'
  | 'transitionTask'
  | 'taskRoute'
  | 'routeTask'
  | 'unrouteTask'
  | 'decomposeTask'
  | 'taskDependencies'
  | 'setTaskDependencies'
  | 'graph'
  | 'validateGraph'
  | 'projects'
  | 'project'
  | 'createProject'
  | 'updateProject'
  | 'assignProjectWorkspace'
  | 'clearProjectWorkspace'
  | 'workspaceProjects'
  | 'assignWorkspaceProject'
  | 'unassignWorkspaceProject'
  | 'workspaces'
  | 'createWorkspace'
  | 'workspacePickerList'
  | 'workspacePickerCreate'
  | 'workspaceFileMeta'
  | 'workspaceFileBlob'
  | 'workspaceFiles'
  | 'workspaceFile'
  | 'archiveWorkspaceSession'
  | 'unarchiveWorkspaceSession'
  | 'credentials'
  | 'createCredential'
  | 'updateCredential'
  | 'deleteCredential'
  | 'effectiveCredential'
  | 'integrations'
  | 'createIntegration'
  | 'updateIntegration'
  | 'deleteIntegration'
  | 'effectiveIntegration'
  | 'agents'
  | 'agent'
  | 'createAgent'
  | 'updateAgent'
  | 'publishAgent'
  | 'agentVersions'
  | 'testAgent'
  | 'workflows'
  | 'workflow'
  | 'createWorkflow'
  | 'updateWorkflow'
  | 'deleteWorkflow'
  | 'validateWorkflowDocument'
  | 'publishWorkflow'
  | 'workflowVersions'
  | 'runWorkflow'
  | 'workflowRuns'
  | 'workflowRun'
  | 'resumeWorkflowRun'
  | 'cancelWorkflowRun'
  | 'workflowRunStreamUrl'
  | 'workflowRunEvents'
  | 'streamWorkflowRun'
  | 'startAgenticRun'
  | 'agenticRun'
  | 'cancelAgenticRun'
  | 'agenticRunStreamUrl'
  | 'sessions'
  | 'sessionEvents'
  | 'aiCostRows'
  | 'hierarchies'
  | 'hierarchy'
  | 'createHierarchy'
  | 'updateHierarchy'
  | 'deleteHierarchy'
  | 'addHierarchyNode'
  | 'updateHierarchyNode'
  | 'removeHierarchyNode'
  | 'reorderHierarchyNodes'
  | 'resolveHierarchy';

/**
 * @description Shape of a default fake API method implementation.
 * @summary Any function qualifies; the spy factory decides what to wrap it in
 * (identity for stories, `vi.fn` for specs).
 * @typedef {Function} HarnessApiStubMethod
 */
export type HarnessApiStubMethod = (...args: never[]) => unknown;

/**
 * @description Shape of a plain (unspied) fake API method.
 * @summary Used when the core is consumed without a spy factory (stories).
 * @typedef {Function} HarnessApiStub
 */
export type HarnessApiStub = (...args: unknown[]) => unknown;

/**
 * @description Wraps a default fake implementation in the caller's spy type.
 * @summary The default is an identity cast, so the core returns plain
 * functions.
 * @param {HarnessApiStubMethod} implementation The default method body.
 * @return {S} The wrapped method.
 * @function defaultHarnessSpy
 */
function defaultHarnessSpy<S>(implementation: HarnessApiStubMethod): S {
  return implementation as unknown as S;
}

/**
 * @description a fake {@link TaskView} for tests and stories.
 * @summary Merges `overrides` onto a minimal local task; `id`, `title` and
 * `status` are required, the rest default to blank audit metadata.
 * @param {Partial<TaskView>} overrides Field overrides; `id`, `title` and `status` are required.
 * @return {TaskView} The assembled task view.
 * @function taskView
 */
export function taskView(overrides: Partial<TaskView> & { id: string; title: string; status: TaskStatus }): TaskView {
  return {
    description: undefined,
    priority: 'medium' as TaskPriority,
    projectId: undefined,
    parentId: undefined,
    assignee: undefined,
    source: 'local',
    externalId: undefined,
    externalUrl: undefined,
    branch: undefined,
    order: 0,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

/**
 * @description a fake {@link BoardColumnView} for tests and stories.
 * @summary Returns `{ id, title: id, statuses, tasks }`; the column title
 * defaults to the id.
 * @param {string} id The column id, also the default title.
 * @param {Array<TaskStatus>} statuses The statuses grouped by the column.
 * @param {Array<TaskView>} [tasks] The tasks shown in the column.
 * @return {BoardColumnView} The assembled column view.
 * @function boardColumn
 */
export function boardColumn(id: string, statuses: TaskStatus[], tasks: TaskView[] = []): BoardColumnView {
  return { id, title: id, statuses, tasks };
}

/**
 * @description a fake {@link BoardView} for tests and stories.
 * @summary Assembles columns with their source descriptors; both default to
 * empty so a bare board renders its empty state.
 * @param {Array<BoardColumnView>} [columns] The board columns.
 * @param {Array<BoardSourceDescriptor>} [sources] The configured board sources.
 * @return {BoardView} The assembled board view.
 * @function boardView
 */
export function boardView(columns: BoardColumnView[] = [], sources: BoardSourceDescriptor[] = []): BoardView {
  return { columns, sources };
}

/**
 * @description a fake {@link TaskRouteView} for tests and stories.
 * @summary The `route` task is derived from the target unless overridden, so a
 * routing spec can assert both the route result and the drawer's refreshed
 * assignee label without composing the task twice.
 */
export function taskRouteView(
  overrides: Partial<TaskRouteView> & {
    taskId: string;
    target: TaskRouteView['target'];
    route?: TaskView;
  }
): TaskRouteView {
  const route =
    overrides.route ??
    taskView({
      id: overrides.taskId,
      title: 'Routed task',
      status: 'todo',
      ...(overrides.target === 'agent' && overrides.agentProfileId ? { agentProfileId: overrides.agentProfileId } : {}),
      ...(overrides.target === 'workflow' && overrides.workflowId ? { workflowId: overrides.workflowId } : {}),
      ...(overrides.target === 'chat' && overrides.sessionId ? { sessionId: overrides.sessionId } : {}),
    });
  const base: TaskRouteView = {
    taskId: overrides.taskId,
    target: overrides.target,
    status: overrides.status ?? 'routed',
    agentProfileId: overrides.agentProfileId,
    workflowId: overrides.workflowId,
    runId: overrides.runId,
    sessionId: overrides.sessionId,
    runStatus: overrides.runStatus,
    route,
  };
  return { ...base, ...overrides, route };
}

/**
 * @description a fake {@link TaskGraphView} for tests and stories.
 * @summary Merges `overrides` onto an empty graph (`nodes`, `edges` and
 * `order` all empty).
 * @param {Partial<TaskGraphView>} [overrides] Field overrides.
 * @return {TaskGraphView} The assembled graph view.
 * @function graphView
 */
export function graphView(overrides: Partial<TaskGraphView> = {}): TaskGraphView {
  return {
    nodes: [],
    edges: [],
    order: [],
    ...overrides,
  };
}

/**
 * @description a fake {@link ProjectView} for tests and stories.
 * @summary Merges `overrides` onto a team-visibility project; `id`, `name`
 * and `key` are required.
 * @param {Partial<ProjectView>} overrides Field overrides; `id`, `name` and `key` are required.
 * @return {ProjectView} The assembled project view.
 * @function projectView
 */
export function projectView(overrides: Partial<ProjectView> & { id: string; name: string; key: string }): ProjectView {
  return {
    description: undefined,
    workspaceId: undefined,
    defaultBranch: undefined,
    visibility: 'team',
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

/**
 * @description a fake {@link WorkspaceView} for tests and stories.
 * @summary Merges `overrides` onto a workspace whose `path` and `title`
 * derive from the required `workspaceId`; timestamps are fixed at `NOW`.
 * @param {Partial<WorkspaceView>} overrides Field overrides; `workspaceId` is required.
 * @return {WorkspaceView} The assembled workspace view.
 * @function workspaceView
 */
export function workspaceView(overrides: Partial<WorkspaceView> & { workspaceId: string }): WorkspaceView {
  return {
    path: `/workspaces/${overrides.workspaceId}`,
    title: overrides.workspaceId,
    sessionIds: [],
    createdAt: new Date(NOW).toISOString(),
    updatedAt: new Date(NOW).toISOString(),
    ...overrides,
  };
}

/**
 * @description a fake {@link SessionSummary} for tests and stories.
 * @summary Merges `overrides` onto a minimal durable session row; `sessionId`
 * is required and seeds the default title.
 * @param {Partial<SessionSummary> & { sessionId: string }} overrides Field overrides.
 * @return {SessionSummary} The assembled session row.
 * @function sessionSummary
 */
export function sessionSummary(overrides: Partial<SessionSummary> & { sessionId: string }): SessionSummary {
  return {
    title: overrides.sessionId,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

/**
 * @description a fake {@link WorkspaceActivityView} for tests and stories.
 * @summary Returns `overrides` as the activity payload; no fields are
 * defaulted because every activity field is optional.
 * @param {Partial<WorkspaceActivityView>} [overrides] Field overrides.
 * @return {WorkspaceActivityView} The assembled activity payload.
 * @function workspaceActivity
 */
export function workspaceActivity(overrides: Partial<WorkspaceActivityView> = {}): WorkspaceActivityView {
  return { ...overrides };
}

/**
 * @description a fake {@link WorkspaceIndexStatus} for tests and stories.
 * @summary Merges `overrides` onto a two-slot indexer with zero indexed and
 * pending entries.
 * @param {Partial<WorkspaceIndexStatus>} [overrides] Field overrides.
 * @return {WorkspaceIndexStatus} The assembled indexer status.
 * @function workspaceIndexStatus
 */
export function workspaceIndexStatus(overrides: Partial<WorkspaceIndexStatus> = {}): WorkspaceIndexStatus {
  return {
    indexConcurrency: 2,
    indexLimit: 10,
    indexed: 0,
    pending: 0,
    ...overrides,
  };
}

/**
 * @description a fake {@link WorkspaceDirectoryResult} for tests and stories.
 * @summary Merges `overrides` onto a one-level, untruncated listing of the
 * workspace root.
 * @param {Partial<WorkspaceDirectoryResult>} [overrides] Field overrides.
 * @return {WorkspaceDirectoryResult} The assembled directory listing.
 * @function directoryResult
 */
export function directoryResult(overrides: Partial<WorkspaceDirectoryResult> = {}): WorkspaceDirectoryResult {
  return {
    path: '.',
    depth: 1,
    entries: [],
    truncated: false,
    ...overrides,
  };
}

/**
 * @description a fake {@link CredentialBindingView} for tests and stories.
 * @summary Merges `overrides` onto an organization binding whose `secretRef`
 * derives from the required `key`.
 */
export function credentialBindingView(
  overrides: Partial<CredentialBindingView> & {
    id: string;
    key: string;
    scopeType: CredentialBindingView['scopeType'];
    scopeId: string;
  }
): CredentialBindingView {
  return {
    organizationId: 'organization',
    secretRef: `secretRef:${overrides.key}`,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

/**
 * @description a fake {@link IntegrationBindingView} for tests and stories.
 * @summary Merges `overrides` onto an enabled organization binding with an
 * empty config.
 */
export function integrationBindingView(
  overrides: Partial<IntegrationBindingView> & {
    id: string;
    provider: string;
    scopeType: IntegrationBindingView['scopeType'];
    scopeId: string;
  }
): IntegrationBindingView {
  return {
    organizationId: 'organization',
    config: {},
    enabled: true,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

/**
 * @description a fake {@link EffectiveCredentialBinding} for tests and stories.
 * @summary Derives the effective scope and source id from the supplied
 * `binding` unless overridden.
 */
export function effectiveCredentialBinding(
  overrides: Partial<EffectiveCredentialBinding> & {
    binding: CredentialBindingView;
  }
): EffectiveCredentialBinding {
  return {
    effectiveScope: overrides.binding.scopeType,
    sourceId: overrides.binding.scopeId,
    ...overrides,
  };
}

/**
 * @description a fake {@link EffectiveIntegrationBinding} for tests and stories.
 * @summary Derives the effective scope and source id from the supplied
 * `binding` unless overridden.
 */
export function effectiveIntegrationBinding(
  overrides: Partial<EffectiveIntegrationBinding> & {
    binding: IntegrationBindingView;
  }
): EffectiveIntegrationBinding {
  return {
    effectiveScope: overrides.binding.scopeType,
    sourceId: overrides.binding.scopeId,
    ...overrides,
  };
}

/**
 * @description a fake {@link WorkspaceFileText} for tests and stories.
 * @summary Merges `overrides` onto a complete first window of a small file
 * (`hello`, one line, eof reached).
 * @param {Partial<WorkspaceFileText>} [overrides] Field overrides.
 * @return {WorkspaceFileText} The assembled file-text window.
 * @function fileText
 */
export function fileText(overrides: Partial<WorkspaceFileText> = {}): WorkspaceFileText {
  return {
    path: 'README.md',
    offset: 0,
    limit: 4000,
    lines: 1,
    text: 'hello',
    eof: true,
    truncated: false,
    totalLines: 1,
    totalBytes: 5,
    ...overrides,
  };
}

/**
 * @description a fake {@link AgentProfileView} for tests and stories.
 * @summary Merges `overrides` onto a minimal profile; `id` and `name` are required.
 * @returns {AgentProfileView}
 * @function agentProfileView
 */
export function agentProfileView(
  overrides: Partial<AgentProfileView> & { id: string; name: string }
): AgentProfileView {
  return {
    description: undefined,
    persona: '',
    provider: undefined,
    model: 'mock-model',
    cheapModel: undefined,
    fallbackModel: undefined,
    tools: [],
    memory: undefined,
    handoff: undefined,
    settings: undefined,
    revision: 0,
    publishedRevision: undefined,
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: undefined,
    ...overrides,
  };
}

/**
 * @description a fake {@link AgentProfileVersionView} for tests and stories.
 * @summary Merges `overrides` onto a snapshot with a fixed content hash.
 * @returns {AgentProfileVersionView}
 * @function agentProfileVersion
 */
export function agentProfileVersion(
  overrides: Partial<AgentProfileVersionView> & {
    id: string;
    agentProfileId: string;
    revision: number;
  }
): AgentProfileVersionView {
  return {
    contentHash: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    snapshot: {
      name: 'Agent',
      persona: '',
      model: 'mock-model',
      tools: [],
    },
    createdAt: NOW,
    ...overrides,
  };
}

/**
 * @description a fake {@link AgentTestBenchResult} for tests and stories.
 * @summary Merges `overrides` onto a minimal test-bench result.
 * @returns {AgentTestBenchResult}
 * @function agentTestBenchResult
 */
export function agentTestBenchResult(overrides: Partial<AgentTestBenchResult> = {}): AgentTestBenchResult {
  return {
    agentProfileId: 'agent-1',
    provider: 'mock',
    model: 'mock-model',
    output: 'bench output',
    inputTokens: 10,
    outputTokens: 5,
    totalCost: 0.001,
    currency: 'USD',
    ...overrides,
  };
}

/**
 * @description a fake {@link AgenticRunView} for tests and stories.
 * @summary Merges `overrides` onto a running run with a single orchestrator
 * session; callers add child sessions to exercise the delegation tree.
 * @returns {AgenticRunView}
 * @function agenticRunView
 */
export function agenticRunView(overrides: Partial<AgenticRunView> = {}): AgenticRunView {
  const rootSessionId = overrides.rootSessionId ?? 'session-root';
  const rootAgentId = overrides.rootAgentId ?? 'agent-1';
  return {
    runId: 'run-1',
    rootSessionId,
    rootAgentId,
    status: 'running',
    usage: { inputTokens: 12, outputTokens: 8, totalTokens: 20 },
    budget: {
      maxDepth: 3,
      maxChildren: 5,
      maxSteps: 20,
      maxTokens: 100000,
      maxOutputTokensPerCall: 4096,
    },
    sessions: [
      {
        sessionId: rootSessionId,
        parentSessionId: null,
        agentId: rootAgentId,
        label: 'Orchestrator',
        depth: 0,
      },
    ],
    budgetExceeded: false,
    createdAt: NOW,
    updatedAt: NOW,
    error: undefined,
    ...overrides,
  };
}

/**
 * @description a fake {@link AgenticSessionEvent} for tests and stories.
 * @summary Merges `overrides` onto a `user/message` event; `id` and
 * `sessionId` are required.
 * @returns {AgenticSessionEvent}
 * @function agenticSessionEvent
 */
export function agenticSessionEvent(
  overrides: Partial<AgenticSessionEvent> & { id: string; sessionId: string }
): AgenticSessionEvent {
  return {
    seq: 0,
    type: 'user/message',
    payload: { message: { content: 'hello' } },
    ts: NOW,
    ...overrides,
  };
}

/**
 * @description a fake {@link AgentHierarchyNodeView} for tests and stories.
 * @summary Merges `overrides` onto a depth-0, order-0 node; `id`,
 * `hierarchyId`, and `agentProfileId` are required.
 * @returns {AgentHierarchyNodeView}
 * @function agentHierarchyNodeView
 */
export function agentHierarchyNodeView(
  overrides: Partial<AgentHierarchyNodeView> & {
    id: string;
    hierarchyId: string;
    agentProfileId: string;
  }
): AgentHierarchyNodeView {
  return {
    parentNodeId: undefined,
    parentAgentProfileId: undefined,
    depth: 0,
    order: 0,
    instructions: undefined,
    label: undefined,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

/**
 * @description a fake {@link AgentHierarchyView} for tests and stories.
 * @summary Merges `overrides` onto a hierarchy whose default single node is the
 * root; `id`, `name`, and `rootAgentId` are required. `nodeCount` always tracks
 * the supplied `nodes` unless explicitly overridden.
 * @returns {AgentHierarchyView}
 * @function agentHierarchyView
 */
export function agentHierarchyView(
  overrides: Partial<AgentHierarchyView> & {
    id: string;
    name: string;
    rootAgentId: string;
  }
): AgentHierarchyView {
  const nodes = overrides.nodes ?? [
    agentHierarchyNodeView({
      id: `${overrides.id}-root`,
      hierarchyId: overrides.id,
      agentProfileId: overrides.rootAgentId,
    }),
  ];
  return {
    description: undefined,
    maxDepth: 3,
    maxNodes: 32,
    namespace: undefined,
    ownerId: undefined,
    revision: 1,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
    nodeCount: overrides.nodeCount ?? nodes.length,
    nodes,
  };
}

/**
 * @description a fake {@link ResolvedAgentHierarchyNode} for tests and stories.
 * @summary Merges `overrides` onto an empty leaf; `nodeId`, `agentProfileId`,
 * and `name` are required. Callers attach `children` to build a tree.
 * @returns {ResolvedAgentHierarchyNode}
 * @function resolvedHierarchyNode
 */
export function resolvedHierarchyNode(
  overrides: Partial<ResolvedAgentHierarchyNode> & {
    nodeId: string;
    agentProfileId: string;
    name: string;
  }
): ResolvedAgentHierarchyNode {
  return {
    description: undefined,
    persona: '',
    provider: undefined,
    model: 'mock-model',
    cheapModel: undefined,
    fallbackModel: undefined,
    tools: [],
    memory: undefined,
    handoff: undefined,
    settings: undefined,
    instructions: undefined,
    label: undefined,
    depth: 0,
    order: 0,
    children: [],
    ...overrides,
  };
}

/**
 * @description a fake {@link ResolvedAgentHierarchy} for tests and stories.
 * @summary Merges `overrides` onto a one-root tree; `hierarchyId` and
 * `rootAgentId` are required.
 * @returns {ResolvedAgentHierarchy}
 * @function resolvedAgentHierarchy
 */
export function resolvedAgentHierarchy(
  overrides: Partial<ResolvedAgentHierarchy> & {
    hierarchyId: string;
    rootAgentId: string;
  }
): ResolvedAgentHierarchy {
  const root =
    overrides.root ??
    resolvedHierarchyNode({
      nodeId: `${overrides.hierarchyId}-root`,
      agentProfileId: overrides.rootAgentId,
      name: 'Orchestrator',
    });
  return {
    name: 'Hierarchy',
    maxDepth: 3,
    maxNodes: 32,
    namespace: undefined,
    ownerId: undefined,
    ...overrides,
    root,
  };
}

/**
 * @description a fake {@link WorkflowView.mix} block composition for tests and stories.
 * @summary Merges `overrides` onto a zeroed per-kind count map.
 * @returns {BlockMix}
 * @function blockMix
 */
export function blockMix(overrides: Partial<WorkflowView['mix']> = {}): WorkflowView['mix'] {
  return {
    badge: 'deterministic',
    deterministic: 0,
    llm: 0,
    control: 0,
    total: 0,
    counts: {
      trigger: 0,
      llm: 0,
      agent: 0,
      human: 0,
      command: 0,
      branch: 0,
      parallel: 0,
      merge: 0,
      notify: 0,
    },
    ...overrides,
  };
}

/**
 * @description a fake {@link WorkflowBlock} for tests and stories.
 * @summary Returns `{ id, kind, label: id }` merged with `overrides`.
 * @returns {WorkflowBlock}
 * @function workflowBlock
 */
export function workflowBlock(
  id: string,
  kind: WorkflowBlock['kind'],
  overrides: Partial<WorkflowBlock> = {}
): WorkflowBlock {
  return { id, kind, label: id, ...overrides };
}

/**
 * @description a fake {@link WorkflowView} for tests and stories.
 * @summary Merges `overrides` onto a view with a single-trigger document; `id` and `name` are required.
 * @returns {WorkflowView}
 * @function workflowView
 */
export function workflowView(overrides: Partial<WorkflowView> & { id: string; name: string }): WorkflowView {
  const document: WorkflowDocument = overrides.document ?? {
    nodes: [workflowBlock('trigger-1', 'trigger')],
    edges: [],
    entry: 'trigger-1',
  };
  return {
    description: undefined,
    projectId: undefined,
    revision: 0,
    publishedRevision: undefined,
    document,
    mix: blockMix({ total: document.nodes.length }),
    badge: 'deterministic',
    valid: true,
    issues: [],
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: undefined,
    ...overrides,
  };
}

/**
 * @description a fake {@link WorkflowVersionView} for tests and stories.
 * @summary Merges `overrides` onto a published snapshot with a fixed content hash.
 * @returns {WorkflowVersionView}
 * @function workflowVersion
 */
export function workflowVersion(
  overrides: Partial<WorkflowVersionView> & {
    id: string;
    workflowId: string;
    revision: number;
  }
): WorkflowVersionView {
  return {
    contentHash: 'abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789',
    document: {
      nodes: [workflowBlock('trigger-1', 'trigger')],
      edges: [],
      entry: 'trigger-1',
    },
    mix: blockMix(),
    badge: 'deterministic',
    createdAt: NOW,
    ...overrides,
  };
}

/**
 * @description a fake {@link WorkflowRunView} for tests and stories.
 * @summary Merges `overrides` onto a succeeded run; `id` and `workflowId` are required.
 * @returns {WorkflowRunView}
 * @function workflowRunView
 */
export function workflowRunView(
  overrides: Partial<WorkflowRunView> & { id: string; workflowId: string }
): WorkflowRunView {
  return {
    workflowRevision: 0,
    status: 'succeeded',
    input: '',
    results: [],
    costByBlock: {},
    totalCost: 0,
    totalTokens: 0,
    currency: 'USD',
    startedAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

/**
 * @description a fake {@link WorkflowRunEvent} for tests and stories.
 * @summary Defaults to a `workflow/run-start` frame and merges `overrides`;
 * `seq`, `type`, and `payload` are the fields a test usually drives.
 * @returns {WorkflowRunEvent}
 * @function workflowRunEvent
 */
export function workflowRunEvent(overrides: Partial<WorkflowRunEvent> = {}): WorkflowRunEvent {
  return {
    runId: 'run-1',
    workflowId: 'wf-1',
    seq: 1,
    type: 'workflow/run-start',
    payload: { status: 'running' },
    ts: NOW,
    ...overrides,
  };
}

/**
 * @description a fake workflow validation response for tests and stories.
 * @summary Defaults to `{ valid: true, issues: [] }` and accepts overrides.
 * @returns {object}
 * @function workflowValidation
 */
export function workflowValidation(
  overrides: {
    valid?: boolean;
    issues?: WorkflowValidationIssue[];
  } = {}
): { valid: boolean; issues: WorkflowValidationIssue[] } {
  return { valid: overrides.valid ?? true, issues: overrides.issues ?? [] };
}

/**
 * Builds a fully stubbed `HarnessUiApi` without any test-framework dependency.
 * @description Create a synchronous fake of the whole harness API.
 * @summary Every method returns a synchronous `of(...)` value (empty for
 * collections, a representative view for single reads). Each default
 * implementation is wrapped by `spy` (identity by default, so stories get
 * plain functions; the test adapter passes `vi.fn`). Overrides replace the
 * wrapped methods after creation.
 * @template S The spy type each method is wrapped into.
 * @param {(implementation: HarnessApiStubMethod) => S} [spy] Wrapper applied to every default implementation.
 * @return {Record<HarnessApiMethod, S>} The fake API.
 * @function createHarnessApi
 */
export function createHarnessApi<S = HarnessApiStub>(
  spy: (implementation: HarnessApiStubMethod) => S = defaultHarnessSpy
): Record<HarnessApiMethod, S> {
  const intake: BoardIntakeResult = { sourceId: 'src', imported: [], skipped: 0 };
  const cycle: CycleReport = { hasCycle: false, cycle: [] };

  const base: Record<HarnessApiMethod, S> = {
    board: spy(() => of(boardView())),
    boardSources: spy(() => of([])),
    boardIntake: spy(() => of(intake)),
    tasks: spy(() => of([])),
    createTask: spy(() => of(taskView({ id: 'created', title: 'Created', status: 'todo' }))),
    updateTask: spy(() => of(taskView({ id: 'updated', title: 'Updated', status: 'todo' }))),
    transitionTask: spy(() => of(taskView({ id: 'transitioned', title: 'Transitioned', status: 'todo' }))),
    taskRoute: spy(() =>
      of({
        task: taskView({ id: 'task-1', title: 'Task', status: 'todo' }),
        target: null,
      } satisfies TaskRouteCurrentView)
    ),
    routeTask: spy(() =>
      of({
        taskId: 'task-1',
        target: 'agent',
        status: 'routed',
        route: taskView({ id: 'task-1', title: 'Task', status: 'todo' }),
      } satisfies TaskRouteView)
    ),
    unrouteTask: spy(() => of(taskView({ id: 'task-1', title: 'Task', status: 'todo' }))),
    decomposeTask: spy(() => of([])),
    taskDependencies: spy(() => of([])),
    setTaskDependencies: spy(() => of([])),
    graph: spy(() => of(graphView())),
    validateGraph: spy(() => of(cycle)),
    projects: spy(() => of([])),
    project: spy(() => of(projectView({ id: 'p1', name: 'Project', key: 'PRJ' }))),
    createProject: spy(() => of(projectView({ id: 'p1', name: 'Project', key: 'PRJ' }))),
    updateProject: spy(() => of(projectView({ id: 'p1', name: 'Project', key: 'PRJ' }))),
    workspaces: spy(() => of([])),
    createWorkspace: spy(() => of({ workspace: workspaceView({ workspaceId: 'w1' }), created: true })),
    workspacePickerList: spy(() => of({ path: '/tmp', entries: [], truncated: false })),
    workspacePickerCreate: spy(() => of('/tmp/created')),
    workspaceFileMeta: spy(() => of({ path: 'README.md', type: 'file', size: 0, mtimeMs: 0 })),
    workspaceFileBlob: spy(() => of(new Blob([]))),
    workspaceFiles: spy(() => of(directoryResult())),
    workspaceFile: spy(() => of(fileText())),
    archiveWorkspaceSession: spy(() => of({ archivedSessionIds: [] } satisfies WorkspaceArchiveValue)),
    unarchiveWorkspaceSession: spy(() => of({ archivedSessionIds: [] } satisfies WorkspaceArchiveValue)),
    assignProjectWorkspace: spy(() =>
      of(projectView({ id: 'p1', name: 'Project', key: 'PRJ', workspaceId: 'ws-1' }))
    ),
    clearProjectWorkspace: spy(() => of(projectView({ id: 'p1', name: 'Project', key: 'PRJ' }))),
    workspaceProjects: spy(() => of([])),
    assignWorkspaceProject: spy(() =>
      of(projectView({ id: 'p1', name: 'Project', key: 'PRJ', workspaceId: 'ws-1' }))
    ),
    unassignWorkspaceProject: spy(() => of(projectView({ id: 'p1', name: 'Project', key: 'PRJ' }))),
    credentials: spy(() => of([])),
    createCredential: spy(() =>
      of(credentialBindingView({ id: 'cred-1', key: 'KEY', scopeType: 'project', scopeId: 'p1' }))
    ),
    updateCredential: spy(() =>
      of(credentialBindingView({ id: 'cred-1', key: 'KEY', scopeType: 'project', scopeId: 'p1' }))
    ),
    deleteCredential: spy(() => of({ deleted: true as const })),
    effectiveCredential: spy(() =>
      of(
        effectiveCredentialBinding({
          binding: credentialBindingView({
            id: 'cred-1',
            key: 'KEY',
            scopeType: 'organization',
            scopeId: 'organization',
          }),
        })
      )
    ),
    integrations: spy(() => of([])),
    createIntegration: spy(() =>
      of(integrationBindingView({ id: 'int-1', provider: 'jira', scopeType: 'project', scopeId: 'p1' }))
    ),
    updateIntegration: spy(() =>
      of(integrationBindingView({ id: 'int-1', provider: 'jira', scopeType: 'project', scopeId: 'p1' }))
    ),
    deleteIntegration: spy(() => of({ deleted: true as const })),
    effectiveIntegration: spy(() =>
      of(
        effectiveIntegrationBinding({
          binding: integrationBindingView({
            id: 'int-1',
            provider: 'jira',
            scopeType: 'organization',
            scopeId: 'organization',
          }),
        })
      )
    ),
    agents: spy(() => of([])),
    agent: spy(() => of(agentProfileView({ id: 'agent-1', name: 'Agent' }))),
    createAgent: spy(() => of(agentProfileView({ id: 'agent-1', name: 'Agent' }))),
    updateAgent: spy(() => of(agentProfileView({ id: 'agent-1', name: 'Agent' }))),
    publishAgent: spy(() => of(agentProfileVersion({ id: 'agent-1', agentProfileId: 'agent-1', revision: 1 }))),
    agentVersions: spy(() => of([])),
    testAgent: spy(() => of(agentTestBenchResult())),
    workflows: spy(() => of([])),
    workflow: spy(() => of(workflowView({ id: 'wf-1', name: 'Workflow' }))),
    createWorkflow: spy(() => of(workflowView({ id: 'wf-1', name: 'Workflow' }))),
    updateWorkflow: spy(() => of(workflowView({ id: 'wf-1', name: 'Workflow' }))),
    deleteWorkflow: spy(() => of({ removed: true })),
    validateWorkflowDocument: spy(() => of(workflowValidation())),
    publishWorkflow: spy(() => of(workflowVersion({ id: 'wf-1:v1', workflowId: 'wf-1', revision: 1 }))),
    workflowVersions: spy(() => of([])),
    runWorkflow: spy(() => of(workflowRunView({ id: 'run-1', workflowId: 'wf-1' }))),
    workflowRuns: spy(() => of([])),
    workflowRun: spy(() => of(workflowRunView({ id: 'run-1', workflowId: 'wf-1' }))),
    resumeWorkflowRun: spy(() => of(workflowRunView({ id: 'run-1', workflowId: 'wf-1' }))),
    cancelWorkflowRun: spy(() => of({ runId: 'run-1', cancelled: true, status: 'cancelled' as const })),
    workflowRunStreamUrl: spy((runId: string) => `/workflows/runs/${runId}/stream`),
    workflowRunEvents: spy(() => of([])),
    // A live SSE connection stays open until the run terminates; a spec that
    // drives frames overrides this with its own emitter.
    streamWorkflowRun: spy(() => new Promise<void>(() => undefined)),
    startAgenticRun: spy(() => of(agenticRunView())),
    agenticRun: spy(() => of(agenticRunView())),
    cancelAgenticRun: spy(() => of({ runId: 'run-1', cancelled: true })),
    agenticRunStreamUrl: spy((runId: string) => `/agents/runs/${runId}/stream`),
    sessions: spy(() => of([])),
    sessionEvents: spy(() => of([])),
    aiCostRows: spy(() => of([])),
    hierarchies: spy(() => of([])),
    hierarchy: spy(() =>
      of(
        agentHierarchyView({
          id: 'hierarchy-1',
          name: 'Hierarchy',
          rootAgentId: 'agent-1',
        })
      )
    ),
    createHierarchy: spy(() =>
      of(
        agentHierarchyView({
          id: 'hierarchy-1',
          name: 'Hierarchy',
          rootAgentId: 'agent-1',
        })
      )
    ),
    updateHierarchy: spy(() =>
      of(
        agentHierarchyView({
          id: 'hierarchy-1',
          name: 'Hierarchy',
          rootAgentId: 'agent-1',
        })
      )
    ),
    deleteHierarchy: spy(() => of({ id: 'hierarchy-1', removed: true as const })),
    addHierarchyNode: spy(() =>
      of(
        agentHierarchyView({
          id: 'hierarchy-1',
          name: 'Hierarchy',
          rootAgentId: 'agent-1',
        })
      )
    ),
    updateHierarchyNode: spy(() =>
      of(
        agentHierarchyView({
          id: 'hierarchy-1',
          name: 'Hierarchy',
          rootAgentId: 'agent-1',
        })
      )
    ),
    removeHierarchyNode: spy(() =>
      of(
        agentHierarchyView({
          id: 'hierarchy-1',
          name: 'Hierarchy',
          rootAgentId: 'agent-1',
        })
      )
    ),
    reorderHierarchyNodes: spy(() =>
      of(
        agentHierarchyView({
          id: 'hierarchy-1',
          name: 'Hierarchy',
          rootAgentId: 'agent-1',
        })
      )
    ),
    resolveHierarchy: spy(() =>
      of(
        resolvedAgentHierarchy({
          hierarchyId: 'hierarchy-1',
          rootAgentId: 'agent-1',
        })
      )
    ),
  };

  return base;
}
