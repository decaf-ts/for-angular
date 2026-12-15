import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { Component, EventEmitter, Input, Output, Provider, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import axe from 'axe-core';
import type { Observable } from 'rxjs';
import { of } from 'rxjs';
import type { Mock } from 'vitest';
import { expect, vi } from 'vitest';

import { HarnessUiApi } from '@decaf-ts/for-angular/harness-ui';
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
 * @description A synchronous fake of the full harness API.
 * @summary Every {@link HarnessApiMethod} maps to a vitest `Mock`, so specs
 * can assert calls or override return values per test.
 * @typedef {Object} FakeHarnessApi
 */
export type FakeHarnessApi = Record<HarnessApiMethod, Mock>;

/**
 * Translation stub: returns the key itself, with any interpolation params
 * appended in a stable `key param=value` shape.
 * @description Build a deterministic `TranslateService` stub for specs.
 * @summary Returns the key itself, with interpolation params appended in a
 * stable `key param=value` shape, so every rendered label stays non-empty for
 * axe while remaining fully deterministic. The language-change observables
 * complete the surface {@link DcfTranslatePipe} subscribes to.
 * @return {Object} A minimal `TranslateService`-shaped stub.
 * @function createTranslateStub
 */
export function createTranslateStub(): {
  instant: Mock;
  get: Mock;
  getCurrentLang: () => string;
  getFallbackLang: () => string;
  onLangChange: Observable<unknown>;
  onTranslationChange: Observable<unknown>;
  onDefaultLangChange: Observable<unknown>;
  onFallbackLangChange: Observable<unknown>;
} {
  return {
    instant: vi.fn((key: string, params?: Record<string, unknown>) => {
      if (!key) return key;
      if (!params) return key;
      const rendered = Object.keys(params)
        .sort()
        .map((name) => `${name}=${String(params[name])}`)
        .join(' ');
      return rendered ? `${key} ${rendered}` : key;
    }),
    get: vi.fn((key: string) => of(key)),
    getCurrentLang: () => 'en',
    getFallbackLang: () => 'en',
    // DcfTranslatePipe subscribes to these in its constructor; ngx-translate's
    // own pipe reads getFallbackLang on default-lang events.
    onLangChange: of({ lang: 'en' }),
    onTranslationChange: of({}),
    onDefaultLangChange: of({}),
    onFallbackLangChange: of({}),
  };
}

/**
 * @description a fake {@link TaskView} for specs.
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
 * @description a fake {@link BoardColumnView} for specs.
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
 * @description a fake {@link BoardView} for specs.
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
 * @description a fake {@link TaskRouteView} for specs.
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
 * @description a fake {@link TaskGraphView} for specs.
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
 * @description a fake {@link ProjectView} for specs.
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
 * @description a fake {@link WorkspaceView} for specs.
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
 * @description a fake {@link SessionSummary} for specs.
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
 * @description a fake {@link WorkspaceActivityView} for specs.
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
 * @description a fake {@link WorkspaceIndexStatus} for specs.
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
 * @description a fake {@link WorkspaceDirectoryResult} for specs.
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

/**
 * @description a fake {@link WorkspaceFileText} for specs.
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
 * @description a fake {@link AgentTestBenchResult} for specs.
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
 * @description a fake {@link AgenticRunView} for specs.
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
    type: 'user/message',
    payload: { message: { content: 'hello' } },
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
 * @description a fake {@link WorkflowView.mix} block composition.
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
 * @description a fake {@link WorkflowBlock} for specs.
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
 * @description a fake {@link WorkflowView} for specs.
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
 * @description a fake {@link WorkflowRunEvent} for specs.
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
 * Builds a fully stubbed `HarnessUiApi`.
 * @description Create a synchronous fake of the whole harness API.
 * @summary Every method returns a synchronous `of(...)` value (empty for
 * collections, a representative view for single reads) unless the caller
 * overrides it, so no test reaches the network and no observable timing is
 * involved.
 * @param {Partial<Record<HarnessApiMethod, Mock>>} [overrides] Per-method mock overrides.
 * @return {FakeHarnessApi} The fake API.
 * @function createFakeHarnessApi
 */
export function createFakeHarnessApi(overrides: Partial<Record<HarnessApiMethod, Mock>> = {}): FakeHarnessApi {
  const intake: BoardIntakeResult = { sourceId: 'src', imported: [], skipped: 0 };
  const cycle: CycleReport = { hasCycle: false, cycle: [] };

  const base: FakeHarnessApi = {
    board: vi.fn(() => of(boardView())),
    boardSources: vi.fn(() => of([])),
    boardIntake: vi.fn(() => of(intake)),
    tasks: vi.fn(() => of([])),
    createTask: vi.fn(() => of(taskView({ id: 'created', title: 'Created', status: 'todo' }))),
    updateTask: vi.fn(() => of(taskView({ id: 'updated', title: 'Updated', status: 'todo' }))),
    transitionTask: vi.fn(() => of(taskView({ id: 'transitioned', title: 'Transitioned', status: 'todo' }))),
    taskRoute: vi.fn(() =>
      of({
        task: taskView({ id: 'task-1', title: 'Task', status: 'todo' }),
        target: null,
      } satisfies TaskRouteCurrentView)
    ),
    routeTask: vi.fn(() =>
      of({
        taskId: 'task-1',
        target: 'agent',
        status: 'routed',
        route: taskView({ id: 'task-1', title: 'Task', status: 'todo' }),
      } satisfies TaskRouteView)
    ),
    unrouteTask: vi.fn(() => of(taskView({ id: 'task-1', title: 'Task', status: 'todo' }))),
    decomposeTask: vi.fn(() => of([])),
    taskDependencies: vi.fn(() => of([])),
    setTaskDependencies: vi.fn(() => of([])),
    graph: vi.fn(() => of(graphView())),
    validateGraph: vi.fn(() => of(cycle)),
    projects: vi.fn(() => of([])),
    project: vi.fn(() => of(projectView({ id: 'p1', name: 'Project', key: 'PRJ' }))),
    createProject: vi.fn(() => of(projectView({ id: 'p1', name: 'Project', key: 'PRJ' }))),
    updateProject: vi.fn(() => of(projectView({ id: 'p1', name: 'Project', key: 'PRJ' }))),
    workspaces: vi.fn(() => of([])),
    createWorkspace: vi.fn(() => of({ workspace: workspaceView({ workspaceId: 'w1' }), created: true })),
    workspacePickerList: vi.fn(() => of({ path: '/tmp', entries: [], truncated: false })),
    workspacePickerCreate: vi.fn(() => of('/tmp/created')),
    workspaceFileMeta: vi.fn(() => of({ path: 'README.md', type: 'file', size: 0, mtimeMs: 0 })),
    workspaceFileBlob: vi.fn(() => of(new Blob([]))),
    workspaceFiles: vi.fn(() => of(directoryResult())),
    workspaceFile: vi.fn(() => of(fileText())),
    archiveWorkspaceSession: vi.fn(() => of({ archivedSessionIds: [] } satisfies WorkspaceArchiveValue)),
    unarchiveWorkspaceSession: vi.fn(() => of({ archivedSessionIds: [] } satisfies WorkspaceArchiveValue)),
    assignProjectWorkspace: vi.fn(() =>
      of(projectView({ id: 'p1', name: 'Project', key: 'PRJ', workspaceId: 'ws-1' }))
    ),
    clearProjectWorkspace: vi.fn(() => of(projectView({ id: 'p1', name: 'Project', key: 'PRJ' }))),
    workspaceProjects: vi.fn(() => of([])),
    assignWorkspaceProject: vi.fn(() =>
      of(projectView({ id: 'p1', name: 'Project', key: 'PRJ', workspaceId: 'ws-1' }))
    ),
    unassignWorkspaceProject: vi.fn(() => of(projectView({ id: 'p1', name: 'Project', key: 'PRJ' }))),
    credentials: vi.fn(() => of([])),
    createCredential: vi.fn(() =>
      of(credentialBindingView({ id: 'cred-1', key: 'KEY', scopeType: 'project', scopeId: 'p1' }))
    ),
    updateCredential: vi.fn(() =>
      of(credentialBindingView({ id: 'cred-1', key: 'KEY', scopeType: 'project', scopeId: 'p1' }))
    ),
    deleteCredential: vi.fn(() => of({ deleted: true as const })),
    effectiveCredential: vi.fn(() =>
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
    integrations: vi.fn(() => of([])),
    createIntegration: vi.fn(() =>
      of(integrationBindingView({ id: 'int-1', provider: 'jira', scopeType: 'project', scopeId: 'p1' }))
    ),
    updateIntegration: vi.fn(() =>
      of(integrationBindingView({ id: 'int-1', provider: 'jira', scopeType: 'project', scopeId: 'p1' }))
    ),
    deleteIntegration: vi.fn(() => of({ deleted: true as const })),
    effectiveIntegration: vi.fn(() =>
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
    agents: vi.fn(() => of([])),
    agent: vi.fn(() => of(agentProfileView({ id: 'agent-1', name: 'Agent' }))),
    createAgent: vi.fn(() => of(agentProfileView({ id: 'agent-1', name: 'Agent' }))),
    updateAgent: vi.fn(() => of(agentProfileView({ id: 'agent-1', name: 'Agent' }))),
    publishAgent: vi.fn(() => of(agentProfileVersion({ id: 'agent-1', agentProfileId: 'agent-1', revision: 1 }))),
    agentVersions: vi.fn(() => of([])),
    testAgent: vi.fn(() => of(agentTestBenchResult())),
    workflows: vi.fn(() => of([])),
    workflow: vi.fn(() => of(workflowView({ id: 'wf-1', name: 'Workflow' }))),
    createWorkflow: vi.fn(() => of(workflowView({ id: 'wf-1', name: 'Workflow' }))),
    updateWorkflow: vi.fn(() => of(workflowView({ id: 'wf-1', name: 'Workflow' }))),
    deleteWorkflow: vi.fn(() => of({ removed: true })),
    validateWorkflowDocument: vi.fn(() => of(workflowValidation())),
    publishWorkflow: vi.fn(() => of(workflowVersion({ id: 'wf-1:v1', workflowId: 'wf-1', revision: 1 }))),
    workflowVersions: vi.fn(() => of([])),
    runWorkflow: vi.fn(() => of(workflowRunView({ id: 'run-1', workflowId: 'wf-1' }))),
    workflowRuns: vi.fn(() => of([])),
    workflowRun: vi.fn(() => of(workflowRunView({ id: 'run-1', workflowId: 'wf-1' }))),
    resumeWorkflowRun: vi.fn(() => of(workflowRunView({ id: 'run-1', workflowId: 'wf-1' }))),
    cancelWorkflowRun: vi.fn(() => of({ runId: 'run-1', cancelled: true, status: 'cancelled' as const })),
    workflowRunStreamUrl: vi.fn((runId: string) => `/workflows/runs/${runId}/stream`),
    workflowRunEvents: vi.fn(() => of([])),
    // A live SSE connection stays open until the run terminates; a spec that
    // drives frames overrides this with its own emitter.
    streamWorkflowRun: vi.fn(() => new Promise<void>(() => undefined)),
    startAgenticRun: vi.fn(() => of(agenticRunView())),
    agenticRun: vi.fn(() => of(agenticRunView())),
    cancelAgenticRun: vi.fn(() => of({ runId: 'run-1', cancelled: true })),
    agenticRunStreamUrl: vi.fn((runId: string) => `/agents/runs/${runId}/stream`),
    sessions: vi.fn(() => of([])),
    sessionEvents: vi.fn(() => of([])),
    aiCostRows: vi.fn(() => of([])),
    hierarchies: vi.fn(() => of([])),
    hierarchy: vi.fn(() =>
      of(
        agentHierarchyView({
          id: 'hierarchy-1',
          name: 'Hierarchy',
          rootAgentId: 'agent-1',
        })
      )
    ),
    createHierarchy: vi.fn(() =>
      of(
        agentHierarchyView({
          id: 'hierarchy-1',
          name: 'Hierarchy',
          rootAgentId: 'agent-1',
        })
      )
    ),
    updateHierarchy: vi.fn(() =>
      of(
        agentHierarchyView({
          id: 'hierarchy-1',
          name: 'Hierarchy',
          rootAgentId: 'agent-1',
        })
      )
    ),
    deleteHierarchy: vi.fn(() => of({ id: 'hierarchy-1', removed: true as const })),
    addHierarchyNode: vi.fn(() =>
      of(
        agentHierarchyView({
          id: 'hierarchy-1',
          name: 'Hierarchy',
          rootAgentId: 'agent-1',
        })
      )
    ),
    updateHierarchyNode: vi.fn(() =>
      of(
        agentHierarchyView({
          id: 'hierarchy-1',
          name: 'Hierarchy',
          rootAgentId: 'agent-1',
        })
      )
    ),
    removeHierarchyNode: vi.fn(() =>
      of(
        agentHierarchyView({
          id: 'hierarchy-1',
          name: 'Hierarchy',
          rootAgentId: 'agent-1',
        })
      )
    ),
    reorderHierarchyNodes: vi.fn(() =>
      of(
        agentHierarchyView({
          id: 'hierarchy-1',
          name: 'Hierarchy',
          rootAgentId: 'agent-1',
        })
      )
    ),
    resolveHierarchy: vi.fn(() =>
      of(
        resolvedAgentHierarchy({
          hierarchyId: 'hierarchy-1',
          rootAgentId: 'agent-1',
        })
      )
    ),
  };

  for (const [method, override] of Object.entries(overrides)) {
    if (!override) continue;
    (base as unknown as Record<string, Mock>)[method] = override;
  }

  return base;
}

/**
 * @description TestBed providers shared by the harness component specs.
 * @summary Supplies the fake {@link HarnessUiApi}, a deterministic translate
 * stub, and inert `Router`/`ActivatedRoute` stand-ins for the services the
 * harness pages inject (`NgxRouterService`).
 * @param {FakeHarnessApi} api The fake API returned by {@link createFakeHarnessApi}.
 * @return {Array<Provider>} The provider list.
 * @function harnessTestProviders
 */
export function harnessTestProviders(api: FakeHarnessApi): Provider[] {
  // Components reachable from the harness pages inject NgxRouterService,
  // which requires Router and ActivatedRoute. `Router` stays the real
  // `providedIn: 'root'` instance so `provideRouter`-based specs route for
  // real; `ActivatedRoute` has no root provider, so a routeless stand-in
  // supplies the param maps pages subscribe to.
  const routeStub = {
    snapshot: {
      params: {},
      queryParams: {},
      paramMap: convertToParamMap({}),
      queryParamMap: convertToParamMap({}),
    },
    paramMap: of(convertToParamMap({})),
    queryParamMap: of(convertToParamMap({})),
  };
  return [
    { provide: ActivatedRoute, useValue: routeStub },
    { provide: HarnessUiApi, useValue: api },
    { provide: TranslateService, useValue: createTranslateStub() },
  ];
}

/**
 * @description Mount a component under test with its inputs.
 * @summary Creates the fixture through `TestBed`, sets every entry of
 * `inputs` with `setInput`, and runs one change detection before returning.
 * @template T The component type.
 * @param {Type<T>} type The component class.
 * @param {Record<string, unknown>} [inputs] Input values set before the first detection.
 * @return {ComponentFixture<T>} The mounted fixture.
 * @function mountHarness
 */
export function mountHarness<T>(type: Type<T>, inputs: Record<string, unknown> = {}): ComponentFixture<T> {
  const fixture = TestBed.createComponent(type);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

/**
 * @description The rendered root element of a mounted fixture.
 * @summary Casts `fixture.nativeElement` to `HTMLElement` for queries.
 * @template T The component type.
 * @param {ComponentFixture<T>} fixture The mounted fixture.
 * @return {HTMLElement} The fixture's host element.
 * @function harnessRoot
 */
export function harnessRoot<T>(fixture: ComponentFixture<T>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

/**
 * Flushes the microtask that Angular 21's signal/`ngModel` pipeline schedules
 * and runs one more change detection.
 * @description Settle a fixture after mounting or dispatching an event.
 * @summary Awaits `whenStable` plus one microtask and runs change detection.
 * TestBed-based component specs that read `ngModel`-bound DOM values or
 * subscribe-then-render status text need this after mounting or dispatching
 * an event.
 * @template T The component type.
 * @param {ComponentFixture<T>} fixture The mounted fixture.
 * @return {Promise<void>} Resolves once the fixture is settled.
 * @function settleFixture
 */
export async function settleFixture<T>(fixture: ComponentFixture<T>): Promise<void> {
  await fixture.whenStable();
  await Promise.resolve();
  fixture.detectChanges();
}

/**
 * @description Collapse whitespace in a text node for assertions.
 * @summary Replaces every whitespace run with one space and trims the ends,
 * so assertions survive template line breaks.
 * @param {string|null|undefined} value The raw text.
 * @return {string} The normalized text.
 * @function normalizeText
 */
export function normalizeText(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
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
 * @description Read a component's declared source, styles included.
 * @summary jsdom does not apply Angular's emulated-encapsulation stylesheet
 * to the rendered tree and the jest preset drops inline `styles` from the
 * compiled component definition, so specs that need to assert a visual
 * contract which cannot be measured in jsdom (dash patterns, minimum heights,
 * font floors) read the component source instead of `getComputedStyle`.
 * @return {string} The component source text.
 * @function componentStyles
 */
export function componentStyles(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), 'utf8');
}

/**
 * @description Find a button by its exact visible text.
 * @summary Queries every `button` under the fixture root and returns the one
 * whose normalized text equals `text`, or `null`.
 * @template T The component type.
 * @param {ComponentFixture<T>} fixture The mounted fixture.
 * @param {string} text The expected visible label.
 * @return {HTMLButtonElement|null} The button, or `null` when absent.
 * @function buttonByText
 */
export function buttonByText<T>(fixture: ComponentFixture<T>, text: string): HTMLButtonElement | null {
  return (
    (Array.from(harnessRoot(fixture).querySelectorAll('button')) as HTMLButtonElement[]).find(
      (button) => normalizeText(button.textContent) === text
    ) ?? null
  );
}

/**
 * Runs the WCAG A/AA axe rules against the mounted component and asserts there
 * are no violations.
 * @description Assert a mounted component passes axe-core WCAG A/AA.
 * @summary `color-contrast` is disabled because jsdom cannot resolve computed
 * colours; every other accessibility rule relevant to a component is
 * exercised for real. The host is temporarily attached to `document.body`
 * when it is not already in the document.
 * @param {HTMLElement} host The rendered component host.
 * @return {Promise<void>} Rejects the assertion when violations exist.
 * @function expectNoAxeViolations
 */
export async function expectNoAxeViolations(host: HTMLElement): Promise<void> {
  const attached = !document.body.contains(host);
  if (attached) document.body.appendChild(host);
  try {
    const results = await axe.run(host, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
      },
      rules: { 'color-contrast': { enabled: false } },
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

/**
 * Lightweight stand-in for the CodeMirror-backed editor.
 * @description Stub of the code editor child used by the workspaces spec.
 * @summary Renders the current code and its aria label in a `pre` so specs
 * can assert editor state without loading CodeMirror.
 * @class StubCodeEditorComponent
 */
@Component({
  selector: 'ngx-decaf-code-editor',
  standalone: true,
  template: `<pre class="stub-code-editor" [attr.aria-label]="ariaLabel">{{ code }}</pre>`,
})
export class StubCodeEditorComponent {
  @Input() mode = 'code';
  @Input() code = '';
  @Input() ariaLabel: string | null = null;
  @Input() placeholder: string | null = null;
}

/**
 * Lightweight stand-in for the Ionic terminal surface.
 * @description Stub of the terminal surface child used by the workspaces spec.
 * @summary Renders the title in a `role="log"` element, mirroring the real
 * surface's disabled and aria-label wiring.
 * @class StubTerminalSurfaceComponent
 */
@Component({
  selector: 'ngx-decaf-terminal-surface',
  standalone: true,
  template: `<div class="stub-terminal" role="log" [attr.aria-label]="title" [attr.aria-disabled]="disabled">
    {{ title }}
  </div>`,
})
export class StubTerminalSurfaceComponent {
  @Input() interactions: unknown[] = [];
  @Input() title = '';
  @Input() disabled = false;
}

/**
 * Lightweight stand-in for `ngx-decaf-kanban-board` used only where the real CDK
 * drag-drop surface is irrelevant to the page shell under test.
 * @description Stub of the kanban board child used by the harness board spec.
 * @summary Renders the columns' tasks as buttons, keeps the loading/empty
 * states, and re-emits `taskSelected` so the page shell's selection wiring is
 * exercised without the CDK drag-drop surface.
 * @class StubKanbanBoardComponent
 */
@Component({
  selector: 'ngx-decaf-kanban-board',
  standalone: true,
  template: `
    <div class="stub-kanban" [attr.aria-busy]="loading" [attr.aria-label]="label">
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
  @Input() emptyMessage = '';
  @Input() loadingMessage = '';
  @Input() label = '';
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
