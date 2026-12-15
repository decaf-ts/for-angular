import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  Component,
  EventEmitter,
  Input,
  Output,
  Provider,
  Type,
} from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { TranslateService } from "@ngx-translate/core";
import axe from "axe-core";
import { of } from "rxjs";

import { HarnessUiApi } from "@decaf-ts/for-angular/harness-ui";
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
  WorkspaceActivityView,
  WorkspaceArchiveValue,
  WorkspaceDirectoryResult,
  WorkspaceIndexStatus,
  WorkflowBlock,
  WorkflowDocument,
  WorkflowRunEvent,
  WorkflowRunView,
  WorkflowValidationIssue,
  WorkflowVersionView,
  WorkflowView,
  WorkspaceFileText,
  WorkspaceView,
} from "../api/types";

/**
 * Test-only harness helpers for the `@decaf-ts/for-angular/harness-ui`
 * secondary entrypoint.
 *
 * Everything here exists to keep the component specs deterministic: a
 * synchronous `HarnessUiApi` fake, a key-returning translation stub (no
 * network loader), component stubs for the CodeMirror/Ionic children of the
 * workspaces screen, and a thin `axe-core` wrapper that only runs the WCAG
 * A/AA tags (component-level tests cannot satisfy page-level landmark
 * best-practice rules).
 */

const NOW = 1700000000000;

/**
 * @description Names of the {@link HarnessUiApi} methods the fake implements.
 * @summary Every method the {@link FakeHarnessApi} records as a `jest.Mock`.
 * @typedef {string} HarnessApiMethod
 */
export type HarnessApiMethod =
  | "board"
  | "boardSources"
  | "boardIntake"
  | "tasks"
  | "createTask"
  | "updateTask"
  | "transitionTask"
  | "taskRoute"
  | "routeTask"
  | "unrouteTask"
  | "decomposeTask"
  | "taskDependencies"
  | "setTaskDependencies"
  | "graph"
  | "validateGraph"
  | "projects"
  | "project"
  | "createProject"
  | "updateProject"
  | "assignProjectWorkspace"
  | "clearProjectWorkspace"
  | "workspaceProjects"
  | "assignWorkspaceProject"
  | "unassignWorkspaceProject"
  | "workspaces"
  | "createWorkspace"
  | "workspacePickerList"
  | "workspacePickerCreate"
  | "workspaceFileMeta"
  | "workspaceFileBlob"
  | "workspaceFiles"
  | "workspaceFile"
  | "archiveWorkspaceSession"
  | "unarchiveWorkspaceSession"
  | "credentials"
  | "createCredential"
  | "updateCredential"
  | "deleteCredential"
  | "effectiveCredential"
  | "integrations"
  | "createIntegration"
  | "updateIntegration"
  | "deleteIntegration"
  | "effectiveIntegration"
  | "agents"
  | "agent"
  | "createAgent"
  | "updateAgent"
  | "publishAgent"
  | "agentVersions"
  | "testAgent"
  | "workflows"
  | "workflow"
  | "createWorkflow"
  | "updateWorkflow"
  | "deleteWorkflow"
  | "validateWorkflowDocument"
  | "publishWorkflow"
  | "workflowVersions"
  | "runWorkflow"
  | "workflowRuns"
  | "workflowRun"
  | "resumeWorkflowRun"
  | "cancelWorkflowRun"
  | "workflowRunStreamUrl"
  | "workflowRunEvents"
  | "streamWorkflowRun"
  | "startAgenticRun"
  | "agenticRun"
  | "cancelAgenticRun"
  | "agenticRunStreamUrl"
  | "sessions"
  | "sessionEvents"
  | "aiCostRows"
  | "hierarchies"
  | "hierarchy"
  | "createHierarchy"
  | "updateHierarchy"
  | "deleteHierarchy"
  | "addHierarchyNode"
  | "updateHierarchyNode"
  | "removeHierarchyNode"
  | "reorderHierarchyNodes"
  | "resolveHierarchy";

/**
 * @description A {@link HarnessUiApi} fake whose methods are `jest.Mock`s.
 * @summary Lets a spec assert calls and stub each API method independently.
 * @typedef {Object} FakeHarnessApi
 */
export type FakeHarnessApi = Record<HarnessApiMethod, jest.Mock>;

/**
 * Translation stub: returns the key itself, with any interpolation params
 * appended in a stable `key param=value` shape. That keeps every rendered
 * label non-empty for axe while remaining fully deterministic.
 */
export function createTranslateStub(): { instant: jest.Mock } {
  return {
    instant: jest.fn((key: string, params?: Record<string, unknown>) => {
      if (!key) return key;
      if (!params) return key;
      const rendered = Object.keys(params)
        .sort()
        .map((name) => `${name}=${String(params[name])}`)
        .join(" ");
      return rendered ? `${key} ${rendered}` : key;
    }),
  };
}

export function taskView(
  overrides: Partial<TaskView> & { id: string; title: string; status: TaskStatus }
): TaskView {
  return {
    description: undefined,
    priority: "medium" as TaskPriority,
    projectId: undefined,
    parentId: undefined,
    assignee: undefined,
    source: "local",
    externalId: undefined,
    externalUrl: undefined,
    branch: undefined,
    order: 0,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

export function boardColumn(
  id: string,
  statuses: TaskStatus[],
  tasks: TaskView[] = []
): BoardColumnView {
  return { id, title: id, statuses, tasks };
}

export function boardView(
  columns: BoardColumnView[] = [],
  sources: BoardSourceDescriptor[] = []
): BoardView {
  return { columns, sources };
}

/**
 * @description a fake {@link TaskRouteView} for specs.
 * @summary The `route` task is derived from the target unless overridden, so a
 * routing spec can assert both the route result and the drawer's refreshed
 * assignee label without composing the task twice.
 */
export function taskRouteView(
  overrides: Partial<TaskRouteView> & {
    taskId: string;
    target: TaskRouteView["target"];
    route?: TaskView;
  }
): TaskRouteView {
  const route =
    overrides.route ??
    taskView({
      id: overrides.taskId,
      title: "Routed task",
      status: "todo",
      ...(overrides.target === "agent" && overrides.agentProfileId
        ? { agentProfileId: overrides.agentProfileId }
        : {}),
      ...(overrides.target === "workflow" && overrides.workflowId
        ? { workflowId: overrides.workflowId }
        : {}),
      ...(overrides.target === "chat" && overrides.sessionId
        ? { sessionId: overrides.sessionId }
        : {}),
    });
  const base: TaskRouteView = {
    taskId: overrides.taskId,
    target: overrides.target,
    status: overrides.status ?? "routed",
    agentProfileId: overrides.agentProfileId,
    workflowId: overrides.workflowId,
    runId: overrides.runId,
    sessionId: overrides.sessionId,
    runStatus: overrides.runStatus,
    route,
  };
  return { ...base, ...overrides, route };
}

export function graphView(
  overrides: Partial<TaskGraphView> = {}
): TaskGraphView {
  return {
    nodes: [],
    edges: [],
    order: [],
    ...overrides,
  };
}

export function projectView(
  overrides: Partial<ProjectView> & { id: string; name: string; key: string }
): ProjectView {
  return {
    description: undefined,
    workspaceId: undefined,
    defaultBranch: undefined,
    visibility: "team",
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

export function workspaceView(
  overrides: Partial<WorkspaceView> & { workspaceId: string }
): WorkspaceView {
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
 * @description a fake {@link SessionSummary} for specs.
 * @summary Merges `overrides` onto a minimal durable session row; `sessionId`
 * is required and seeds the default title.
 * @returns {SessionSummary}
 * @function sessionSummary
 */
export function sessionSummary(
  overrides: Partial<SessionSummary> & { sessionId: string }
): SessionSummary {
  return {
    title: overrides.sessionId,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

/**
 * @description a fake {@link WorkspaceActivityView} for specs.
 * @summary Returns `overrides` as the activity payload; no fields are
 * defaulted because every activity field is optional.
 * @returns {WorkspaceActivityView}
 * @function workspaceActivity
 */
export function workspaceActivity(
  overrides: Partial<WorkspaceActivityView> = {}
): WorkspaceActivityView {
  return { ...overrides };
}

/**
 * @description a fake {@link WorkspaceIndexStatus} for specs.
 * @summary Merges `overrides` onto a two-slot indexer with zero indexed and
 * pending entries.
 * @returns {WorkspaceIndexStatus}
 * @function workspaceIndexStatus
 */
export function workspaceIndexStatus(
  overrides: Partial<WorkspaceIndexStatus> = {}
): WorkspaceIndexStatus {
  return {
    indexConcurrency: 2,
    indexLimit: 10,
    indexed: 0,
    pending: 0,
    ...overrides,
  };
}

export function directoryResult(
  overrides: Partial<WorkspaceDirectoryResult> = {}
): WorkspaceDirectoryResult {
  return {
    path: ".",
    depth: 1,
    entries: [],
    truncated: false,
    ...overrides,
  };
}

export function credentialBindingView(
  overrides: Partial<CredentialBindingView> & {
    id: string;
    key: string;
    scopeType: CredentialBindingView["scopeType"];
    scopeId: string;
  }
): CredentialBindingView {
  return {
    organizationId: "organization",
    secretRef: `secretRef:${overrides.key}`,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

export function integrationBindingView(
  overrides: Partial<IntegrationBindingView> & {
    id: string;
    provider: string;
    scopeType: IntegrationBindingView["scopeType"];
    scopeId: string;
  }
): IntegrationBindingView {
  return {
    organizationId: "organization",
    config: {},
    enabled: true,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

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

export function fileText(
  overrides: Partial<WorkspaceFileText> = {}
): WorkspaceFileText {
  return {
    path: "README.md",
    offset: 0,
    limit: 4000,
    lines: 1,
    text: "hello",
    eof: true,
    truncated: false,
    totalLines: 1,
    totalBytes: 5,
    ...overrides,
  };
}

/**
 * @description a fake {@link AgentProfileView} for specs.
 * @summary Merges `overrides` onto a minimal profile; `id` and `name` are required.
 * @returns {AgentProfileView}
 * @function agentProfileView
 */
export function agentProfileView(
  overrides: Partial<AgentProfileView> & { id: string; name: string }
): AgentProfileView {
  return {
    description: undefined,
    persona: "",
    provider: undefined,
    model: "mock-model",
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
 * @description a fake {@link AgentProfileVersionView} for specs.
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
    contentHash: "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
    snapshot: {
      name: "Agent",
      persona: "",
      model: "mock-model",
      tools: [],
    },
    createdAt: NOW,
    ...overrides,
  };
}

/**
 * @description a fake {@link AgentTestBenchResult} for specs.
 * @summary Merges `overrides` onto a minimal test-bench result.
 * @returns {AgentTestBenchResult}
 * @function agentTestBenchResult
 */
export function agentTestBenchResult(
  overrides: Partial<AgentTestBenchResult> = {}
): AgentTestBenchResult {
  return {
    agentProfileId: "agent-1",
    provider: "mock",
    model: "mock-model",
    output: "bench output",
    inputTokens: 10,
    outputTokens: 5,
    totalCost: 0.001,
    currency: "USD",
    ...overrides,
  };
}

/**
 * @description a fake {@link AgenticRunView} for specs.
 * @summary Merges `overrides` onto a running run with a single orchestrator
 * session; callers add child sessions to exercise the delegation tree.
 * @returns {AgenticRunView}
 * @function agenticRunView
 */
export function agenticRunView(
  overrides: Partial<AgenticRunView> = {}
): AgenticRunView {
  const rootSessionId = overrides.rootSessionId ?? "session-root";
  const rootAgentId = overrides.rootAgentId ?? "agent-1";
  return {
    runId: "run-1",
    rootSessionId,
    rootAgentId,
    status: "running",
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
        label: "Orchestrator",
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
 * @description a fake {@link AgenticSessionEvent} for specs.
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
    type: "user/message",
    payload: { message: { content: "hello" } },
    ts: NOW,
    ...overrides,
  };
}

/**
 * @description a fake {@link AgentHierarchyNodeView} for specs.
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
 * @description a fake {@link AgentHierarchyView} for specs.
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
  const nodes =
    overrides.nodes ??
    [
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
 * @description a fake {@link ResolvedAgentHierarchyNode} for specs.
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
    persona: "",
    provider: undefined,
    model: "mock-model",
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
 * @description a fake {@link ResolvedAgentHierarchy} for specs.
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
      name: "Orchestrator",
    });
  return {
    name: "Hierarchy",
    maxDepth: 3,
    maxNodes: 32,
    namespace: undefined,
    ownerId: undefined,
    ...overrides,
    root,
  };
}

/**
 * @description a fake {@link WorkflowView.mix} block composition.
 * @summary Merges `overrides` onto a zeroed per-kind count map.
 * @returns {BlockMix}
 * @function blockMix
 */
export function blockMix(
  overrides: Partial<WorkflowView["mix"]> = {}
): WorkflowView["mix"] {
  return {
    badge: "deterministic",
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
 * @description a fake {@link WorkflowBlock} for specs.
 * @summary Returns `{ id, kind, label: id }` merged with `overrides`.
 * @returns {WorkflowBlock}
 * @function workflowBlock
 */
export function workflowBlock(
  id: string,
  kind: WorkflowBlock["kind"],
  overrides: Partial<WorkflowBlock> = {}
): WorkflowBlock {
  return { id, kind, label: id, ...overrides };
}

/**
 * @description a fake {@link WorkflowView} for specs.
 * @summary Merges `overrides` onto a view with a single-trigger document; `id` and `name` are required.
 * @returns {WorkflowView}
 * @function workflowView
 */
export function workflowView(
  overrides: Partial<WorkflowView> & { id: string; name: string }
): WorkflowView {
  const document: WorkflowDocument = overrides.document ?? {
    nodes: [workflowBlock("trigger-1", "trigger")],
    edges: [],
    entry: "trigger-1",
  };
  return {
    description: undefined,
    projectId: undefined,
    revision: 0,
    publishedRevision: undefined,
    document,
    mix: blockMix({ total: document.nodes.length }),
    badge: "deterministic",
    valid: true,
    issues: [],
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: undefined,
    ...overrides,
  };
}

/**
 * @description a fake {@link WorkflowVersionView} for specs.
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
    contentHash: "abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789",
    document: {
      nodes: [workflowBlock("trigger-1", "trigger")],
      edges: [],
      entry: "trigger-1",
    },
    mix: blockMix(),
    badge: "deterministic",
    createdAt: NOW,
    ...overrides,
  };
}

/**
 * @description a fake {@link WorkflowRunView} for specs.
 * @summary Merges `overrides` onto a succeeded run; `id` and `workflowId` are required.
 * @returns {WorkflowRunView}
 * @function workflowRunView
 */
export function workflowRunView(
  overrides: Partial<WorkflowRunView> & { id: string; workflowId: string }
): WorkflowRunView {
  return {
    workflowRevision: 0,
    status: "succeeded",
    input: "",
    results: [],
    costByBlock: {},
    totalCost: 0,
    totalTokens: 0,
    currency: "USD",
    startedAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

/**
 * @description a fake {@link WorkflowRunEvent} for specs.
 * @summary Defaults to a `workflow/run-start` frame and merges `overrides`;
 * `seq`, `type`, and `payload` are the fields a test usually drives.
 * @returns {WorkflowRunEvent}
 * @function workflowRunEvent
 */
export function workflowRunEvent(
  overrides: Partial<WorkflowRunEvent> = {}
): WorkflowRunEvent {
  return {
    runId: "run-1",
    workflowId: "wf-1",
    seq: 1,
    type: "workflow/run-start",
    payload: { status: "running" },
    ts: NOW,
    ...overrides,
  };
}

/**
 * @description a fake workflow validation response for specs.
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
 * Builds a fully stubbed `HarnessUiApi`. Every method returns a synchronous
 * `of(...)` empty value unless the caller overrides it, so no test reaches the
 * network and no observable timing is involved.
 */
export function createFakeHarnessApi(
  overrides: Partial<Record<HarnessApiMethod, jest.Mock>> = {}
): FakeHarnessApi {
  const intake: BoardIntakeResult = { sourceId: "src", imported: [], skipped: 0 };
  const cycle: CycleReport = { hasCycle: false, cycle: [] };

  const base: FakeHarnessApi = {
    board: jest.fn(() => of(boardView())),
    boardSources: jest.fn(() => of([])),
    boardIntake: jest.fn(() => of(intake)),
    tasks: jest.fn(() => of([])),
    createTask: jest.fn(() => of(taskView({ id: "created", title: "Created", status: "todo" }))),
    updateTask: jest.fn(() => of(taskView({ id: "updated", title: "Updated", status: "todo" }))),
    transitionTask: jest.fn(() => of(taskView({ id: "transitioned", title: "Transitioned", status: "todo" }))),
    taskRoute: jest.fn(() =>
      of({
        task: taskView({ id: "task-1", title: "Task", status: "todo" }),
        target: null,
      } satisfies TaskRouteCurrentView)
    ),
    routeTask: jest.fn(() =>
      of({
        taskId: "task-1",
        target: "agent",
        status: "routed",
        route: taskView({ id: "task-1", title: "Task", status: "todo" }),
      } satisfies TaskRouteView)
    ),
    unrouteTask: jest.fn(() =>
      of(taskView({ id: "task-1", title: "Task", status: "todo" }))
    ),
    decomposeTask: jest.fn(() => of([])),
    taskDependencies: jest.fn(() => of([])),
    setTaskDependencies: jest.fn(() => of([])),
    graph: jest.fn(() => of(graphView())),
    validateGraph: jest.fn(() => of(cycle)),
    projects: jest.fn(() => of([])),
    project: jest.fn(() => of(projectView({ id: "p1", name: "Project", key: "PRJ" }))),
    createProject: jest.fn(() => of(projectView({ id: "p1", name: "Project", key: "PRJ" }))),
    updateProject: jest.fn(() => of(projectView({ id: "p1", name: "Project", key: "PRJ" }))),
    workspaces: jest.fn(() => of([])),
    createWorkspace: jest.fn(() =>
      of({ workspace: workspaceView({ workspaceId: "workspace-1" }), created: true })
    ),
    workspacePickerList: jest.fn(() =>
      of({ path: "/tmp", entries: [], truncated: false })
    ),
    workspacePickerCreate: jest.fn(() => of("/tmp/created")),
    workspaceFileMeta: jest.fn(() =>
      of({ path: "README.md", type: "file", size: 0, mtimeMs: 0 })
    ),
    workspaceFileBlob: jest.fn(() => of(new Blob([]))),
    workspaceFiles: jest.fn(() => of(directoryResult())),
    workspaceFile: jest.fn(() => of(fileText())),
    archiveWorkspaceSession: jest.fn(() =>
      of({ archivedSessionIds: [] } satisfies WorkspaceArchiveValue)
    ),
    unarchiveWorkspaceSession: jest.fn(() =>
      of({ archivedSessionIds: [] } satisfies WorkspaceArchiveValue)
    ),
    assignProjectWorkspace: jest.fn(() =>
      of(projectView({ id: "p1", name: "Project", key: "PRJ", workspaceId: "ws-1" }))
    ),
    clearProjectWorkspace: jest.fn(() =>
      of(projectView({ id: "p1", name: "Project", key: "PRJ" }))
    ),
    workspaceProjects: jest.fn(() => of([])),
    assignWorkspaceProject: jest.fn(() =>
      of(projectView({ id: "p1", name: "Project", key: "PRJ", workspaceId: "ws-1" }))
    ),
    unassignWorkspaceProject: jest.fn(() =>
      of(projectView({ id: "p1", name: "Project", key: "PRJ" }))
    ),
    credentials: jest.fn(() => of([])),
    createCredential: jest.fn(() =>
      of(credentialBindingView({ id: "cred-1", key: "KEY", scopeType: "project", scopeId: "p1" }))
    ),
    updateCredential: jest.fn(() =>
      of(credentialBindingView({ id: "cred-1", key: "KEY", scopeType: "project", scopeId: "p1" }))
    ),
    deleteCredential: jest.fn(() => of({ deleted: true as const })),
    effectiveCredential: jest.fn(() =>
      of(
        effectiveCredentialBinding({
          binding: credentialBindingView({
            id: "cred-1",
            key: "KEY",
            scopeType: "organization",
            scopeId: "organization",
          }),
        })
      )
    ),
    integrations: jest.fn(() => of([])),
    createIntegration: jest.fn(() =>
      of(integrationBindingView({ id: "int-1", provider: "jira", scopeType: "project", scopeId: "p1" }))
    ),
    updateIntegration: jest.fn(() =>
      of(integrationBindingView({ id: "int-1", provider: "jira", scopeType: "project", scopeId: "p1" }))
    ),
    deleteIntegration: jest.fn(() => of({ deleted: true as const })),
    effectiveIntegration: jest.fn(() =>
      of(
        effectiveIntegrationBinding({
          binding: integrationBindingView({
            id: "int-1",
            provider: "jira",
            scopeType: "organization",
            scopeId: "organization",
          }),
        })
      )
    ),
    agents: jest.fn(() => of([])),
    agent: jest.fn(() => of(agentProfileView({ id: "agent-1", name: "Agent" }))),
    createAgent: jest.fn(() =>
      of(agentProfileView({ id: "agent-1", name: "Agent" }))
    ),
    updateAgent: jest.fn(() =>
      of(agentProfileView({ id: "agent-1", name: "Agent" }))
    ),
    publishAgent: jest.fn(() =>
      of(agentProfileVersion({ id: "agent-1", agentProfileId: "agent-1", revision: 1 }))
    ),
    agentVersions: jest.fn(() => of([])),
    testAgent: jest.fn(() => of(agentTestBenchResult())),
    workflows: jest.fn(() => of([])),
    workflow: jest.fn(() => of(workflowView({ id: "wf-1", name: "Workflow" }))),
    createWorkflow: jest.fn(() =>
      of(workflowView({ id: "wf-1", name: "Workflow" }))
    ),
    updateWorkflow: jest.fn(() =>
      of(workflowView({ id: "wf-1", name: "Workflow" }))
    ),
    deleteWorkflow: jest.fn(() => of({ removed: true })),
    validateWorkflowDocument: jest.fn(() => of(workflowValidation())),
    publishWorkflow: jest.fn(() =>
      of(workflowVersion({ id: "wf-1:v1", workflowId: "wf-1", revision: 1 }))
    ),
    workflowVersions: jest.fn(() => of([])),
    runWorkflow: jest.fn(() =>
      of(workflowRunView({ id: "run-1", workflowId: "wf-1" }))
    ),
    workflowRuns: jest.fn(() => of([])),
    workflowRun: jest.fn(() =>
      of(workflowRunView({ id: "run-1", workflowId: "wf-1" }))
    ),
    resumeWorkflowRun: jest.fn(() =>
      of(workflowRunView({ id: "run-1", workflowId: "wf-1" }))
    ),
    cancelWorkflowRun: jest.fn(() =>
      of({ runId: "run-1", cancelled: true, status: "cancelled" as const })
    ),
    workflowRunStreamUrl: jest.fn(
      (runId: string) => `/workflows/runs/${runId}/stream`
    ),
    workflowRunEvents: jest.fn(() => of([])),
    // A live SSE connection stays open until the run terminates; a spec that
    // drives frames overrides this with its own emitter.
    streamWorkflowRun: jest.fn(() => new Promise<void>(() => undefined)),
    startAgenticRun: jest.fn(() => of(agenticRunView())),
    agenticRun: jest.fn(() => of(agenticRunView())),
    cancelAgenticRun: jest.fn(() =>
      of({ runId: "run-1", cancelled: true })
    ),
    agenticRunStreamUrl: jest.fn(
      (runId: string) => `/agents/runs/${runId}/stream`
    ),
    sessions: jest.fn(() => of([])),
    sessionEvents: jest.fn(() => of([])),
    aiCostRows: jest.fn(() => of([])),
    hierarchies: jest.fn(() => of([])),
    hierarchy: jest.fn(() =>
      of(
        agentHierarchyView({
          id: "hierarchy-1",
          name: "Hierarchy",
          rootAgentId: "agent-1",
        })
      )
    ),
    createHierarchy: jest.fn(() =>
      of(
        agentHierarchyView({
          id: "hierarchy-1",
          name: "Hierarchy",
          rootAgentId: "agent-1",
        })
      )
    ),
    updateHierarchy: jest.fn(() =>
      of(
        agentHierarchyView({
          id: "hierarchy-1",
          name: "Hierarchy",
          rootAgentId: "agent-1",
        })
      )
    ),
    deleteHierarchy: jest.fn(() =>
      of({ id: "hierarchy-1", removed: true as const })
    ),
    addHierarchyNode: jest.fn(() =>
      of(
        agentHierarchyView({
          id: "hierarchy-1",
          name: "Hierarchy",
          rootAgentId: "agent-1",
        })
      )
    ),
    updateHierarchyNode: jest.fn(() =>
      of(
        agentHierarchyView({
          id: "hierarchy-1",
          name: "Hierarchy",
          rootAgentId: "agent-1",
        })
      )
    ),
    removeHierarchyNode: jest.fn(() =>
      of(
        agentHierarchyView({
          id: "hierarchy-1",
          name: "Hierarchy",
          rootAgentId: "agent-1",
        })
      )
    ),
    reorderHierarchyNodes: jest.fn(() =>
      of(
        agentHierarchyView({
          id: "hierarchy-1",
          name: "Hierarchy",
          rootAgentId: "agent-1",
        })
      )
    ),
    resolveHierarchy: jest.fn(() =>
      of(
        resolvedAgentHierarchy({
          hierarchyId: "hierarchy-1",
          rootAgentId: "agent-1",
        })
      )
    ),
  };

  for (const [method, override] of Object.entries(overrides)) {
    if (!override) continue;
    (base as unknown as Record<string, jest.Mock>)[method] = override;
  }

  return base;
}

export function harnessTestProviders(api: FakeHarnessApi): Provider[] {
  return [
    { provide: HarnessUiApi, useValue: api },
    { provide: TranslateService, useValue: createTranslateStub() },
  ];
}

export function mountHarness<T>(
  type: Type<T>,
  inputs: Record<string, unknown> = {}
): ComponentFixture<T> {
  const fixture = TestBed.createComponent(type);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

export function harnessRoot<T>(fixture: ComponentFixture<T>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

/**
 * Flushes the microtask that Angular 21's signal/`ngModel` pipeline schedules
 * and runs one more change detection. TestBed-based component specs that read
 * `ngModel`-bound DOM values or subscribe-then-render status text need this
 * after mounting or dispatching an event.
 */
export async function settleFixture<T>(
  fixture: ComponentFixture<T>
): Promise<void> {
  await fixture.whenStable();
  await Promise.resolve();
  fixture.detectChanges();
}

export function normalizeText(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

/**
 * Reads a component's declared source (including its inline `styles` block).
 *
 * jsdom does not apply Angular's emulated-encapsulation stylesheet to the
 * rendered tree and the jest preset drops inline `styles` from the compiled
 * component definition, so specs that need to assert a visual contract which
 * cannot be measured in jsdom (dash patterns, minimum heights, font floors)
 * read the component source instead of `getComputedStyle`.
 *
 * @param relativePath - repository-relative path to the `.component.ts` file.
 */
export function componentStyles(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), "utf8");
}

export function buttonByText<T>(
  fixture: ComponentFixture<T>,
  text: string
): HTMLButtonElement | null {
  return (
    Array.from(
      harnessRoot(fixture).querySelectorAll("button")
    ) as HTMLButtonElement[]
  ).find((button) => normalizeText(button.textContent) === text) ?? null;
}

/**
 * Runs the WCAG A/AA axe rules against the mounted component and asserts there
 * are no violations. `color-contrast` is disabled because jsdom cannot resolve
 * computed colours; every other accessibility rule relevant to a component is
 * exercised for real.
 */
export async function expectNoAxeViolations(host: HTMLElement): Promise<void> {
  const attached = !document.body.contains(host);
  if (attached) document.body.appendChild(host);
  try {
    const results = await axe.run(host, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
      },
      rules: { "color-contrast": { enabled: false } },
    });
    const violations = results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      nodes: violation.nodes.map((node) => node.target),
    }));
    expect(violations).toEqual([]);
  } finally {
    if (attached) host.remove();
  }
}

/** Lightweight stand-in for the CodeMirror-backed editor. */
@Component({
  selector: "app-code-editor",
  standalone: true,
  template: `<pre class="stub-code-editor" [attr.aria-label]="ariaLabel">{{ code }}</pre>`,
})
export class StubCodeEditorComponent {
  @Input() mode = "code";
  @Input() code = "";
  @Input() ariaLabel: string | null = null;
  @Input() placeholder: string | null = null;
}

/** Lightweight stand-in for the Ionic terminal surface. */
@Component({
  selector: "ngx-decaf-terminal-surface",
  standalone: true,
  template: `<div
    class="stub-terminal"
    role="log"
    [attr.aria-label]="title"
    [attr.aria-disabled]="disabled"
  >{{ title }}</div>`,
})
export class StubTerminalSurfaceComponent {
  @Input() interactions: unknown[] = [];
  @Input() title = "";
  @Input() disabled = false;
}

/**
 * Lightweight stand-in for `decaf-kanban-board` used only where the real CDK
 * drag-drop surface is irrelevant to the page shell under test.
 */
@Component({
  selector: "decaf-kanban-board",
  standalone: true,
  template: `
    <div
      class="stub-kanban"
      [attr.aria-busy]="loading"
      [attr.aria-label]="label"
    >
      @if (loading) {
        <p class="stub-kanban__loading" role="status">{{ loadingMessage }}</p>
      } @else if (!items.length) {
        <p class="stub-kanban__empty" role="status">{{ emptyMessage }}</p>
      } @else {
        <ul class="stub-kanban__items" role="list">
          @for (item of items; track $index) {
            <li class="stub-kanban__item">
              <button type="button" class="stub-kanban__card" (click)="select(item)">
                {{ titleOf(item) }}
              </button>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class StubKanbanBoardComponent {
  @Input() items: TaskView[] = [];
  @Input() config: { title?: (task: TaskView) => string } | null = null;
  @Input() selectedId: string | null = null;
  @Input() loading = false;
  @Input() disabled = false;
  @Input() emptyMessage = "";
  @Input() loadingMessage = "";
  @Input() label = "";
  @Output() taskSelected = new EventEmitter<{ task: TaskView }>();
  @Output() selectionCleared = new EventEmitter<void>();
  @Output() taskMoved = new EventEmitter<unknown>();
  @Output() taskMoveRejected = new EventEmitter<unknown>();

  titleOf(item: TaskView): string {
    return this.config?.title?.(item) ?? item.title;
  }

  select(item: TaskView): void {
    this.taskSelected.emit({ task: item });
  }
}
