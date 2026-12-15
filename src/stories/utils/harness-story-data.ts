/**
 * @module stories/utils/harness-story-data
 * @description Deterministic rich fake harness data and reusable input presets for harness-ui stories.
 * @summary Built on the framework-agnostic `createHarnessApi` fake and the data builders from
 * `src/harness-ui/testing/harness-fixtures.ts`, this module supplies Storybook stories with rich,
 * deterministic board, task, project, workspace, workflow, hierarchy, agent, credential,
 * integration and usage data, two scenario input presets (`ops` and `hr`) for the pure harness
 * stories, and the provider list a story needs to mount a harness component.
 *
 * This file MUST NOT import `vitest`, `@angular/core/testing` or `harness-ui-testing.ts`, so
 * browser bundles can consume it. The guard spec `harness-story-data.spec.ts` asserts that.
 */
import { Provider } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of, type Observable } from 'rxjs';

import {
  HarnessUiApi,
  type AgentHierarchyView,
  type AgentProfileView,
  type AgenticRunView,
  type BindingScopeSelector,
  type BlockMix,
  type BoardColumnView,
  type BoardSourceDescriptor,
  type CredentialBindingView,
  type EvalCaseResultView,
  type EvalCaseView,
  type EvalComparisonRow,
  type EvalRunView,
  type EvalSuiteView,
  type EvalVariantInput,
  type EvalVariantResult,
  type HarnessAgentRunner,
  type HarnessBudgetGuardrails,
  type HarnessCommand,
  type HarnessContributionCatalogLike,
  type HarnessCostRow,
  type HarnessMemoryDiscoveryLink,
  type HarnessMemoryHistoryEntry,
  type HarnessMemorySkillSettings,
  type HarnessMemorySkillView,
  type HarnessProviderBudgetState,
  type HarnessProviderConnectionTestResult,
  type HarnessProviderDefault,
  type HarnessProviderDraft,
  type HarnessProviderLimit,
  type HarnessProviderSpend,
  type HarnessProviderView,
  type HarnessProvidersBudget,
  type HarnessRunnerCatalogView,
  type HarnessRunnerView,
  type HarnessUsageWidget,
  type IntegrationBindingView,
  type ProjectView,
  type PromptEvalCaseDetail,
  type SessionAutoResumeView,
  type TaskPriority,
  type TaskSource,
  type TaskStatus,
  type TaskView,
  type WorkflowBlock,
  type WorkflowDocument,
  type WorkflowRunEvent,
  type WorkflowRunView,
  type WorkflowVersionView,
  type WorkflowView,
  type WorkspaceActivityView,
  type WorkspaceDirectoryEntry,
  type WorkspaceDirectoryResult,
  type WorkspaceFileText,
  type WorkspaceView,
} from '@decaf-ts/for-angular/harness-ui';
import {
  agentHierarchyNodeView,
  agentHierarchyView,
  agentProfileView,
  agenticRunView,
  agenticSessionEvent,
  boardColumn,
  boardView,
  blockMix,
  createHarnessApi,
  credentialBindingView,
  directoryResult,
  fileText,
  graphView,
  integrationBindingView,
  projectView,
  resolvedAgentHierarchy,
  resolvedHierarchyNode,
  sessionSummary,
  taskRouteView,
  taskView,
  workflowBlock,
  workflowRunEvent,
  workflowRunView,
  workflowValidation,
  workflowVersion,
  workflowView,
  workspaceIndexStatus,
  workspaceView,
} from '../../harness-ui/testing/harness-fixtures';

const STORY_NOW = 1_700_000_000_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

interface HarnessStoryPresetKind {
  kind: 'ops' | 'hr';
}

function isOps({ kind }: HarnessStoryPresetKind): boolean {
  return kind === 'ops';
}

function projectIdOf({ kind }: HarnessStoryPresetKind): string {
  return isOps({ kind }) ? 'project-ops' : 'project-hr';
}

function budgetState(ratio: number): HarnessProviderBudgetState {
  if (ratio >= 1) return 'hard-stop';
  if (ratio >= 0.8) return 'warning';
  if (ratio > 0) return 'ok';
  return 'unset';
}

function sumCost(rows: readonly HarnessCostRow[], predicate: (row: HarnessCostRow) => boolean = () => true): number {
  const total = rows
    .filter(predicate)
    .reduce((sum, row) => sum + row.totalCost, 0);
  return Math.round(total * 100) / 100;
}

function withoutWorkspace(project: ProjectView): ProjectView {
  const copy = { ...project };
  delete copy.workspaceId;
  return copy;
}

/**
 * @description Shared agent profiles referenced by hierarchy, workflow and agent stories.
 * @summary Six deterministic profiles (three for the `ops` scenario, three for `hr`) with
 * providers, models, tools, memory and publish metadata filled in.
 * @type {readonly AgentProfileView[]}
 * @const Agents
 * @memberOf module:stories/utils/harness-story-data
 */
export const Agents: readonly AgentProfileView[] = [
  agentProfileView({
    id: 'ops-orchestrator',
    name: 'Ops Orchestrator',
    description: 'Coordinates operations work and delegates to specialist agents.',
    persona: 'You coordinate operations work, decompose requests and delegate to specialist agents.',
    provider: 'openai',
    model: 'gpt-5',
    cheapModel: 'gpt-5-mini',
    fallbackModel: 'claude-haiku-4.5',
    tools: ['board', 'task-decompose', 'customer-lookup'],
    memory: 'ops-memory',
    handoff: 'ops-triage',
    revision: 4,
    publishedRevision: 3,
    createdAt: STORY_NOW - DAY,
    updatedAt: STORY_NOW - HOUR,
    publishedAt: STORY_NOW - 2 * HOUR,
  }),
  agentProfileView({
    id: 'ops-triage',
    name: 'Ops Triage Specialist',
    description: 'Classifies inbound support tickets into billing, shipping or returns.',
    persona: 'You classify support tickets and justify the chosen category with the policy it follows.',
    provider: 'openai',
    model: 'gpt-5-mini',
    fallbackModel: 'claude-haiku-4.5',
    tools: ['ticket-lookup', 'policy-search'],
    memory: 'ops-triage-memory',
    revision: 2,
    publishedRevision: 2,
    createdAt: STORY_NOW - DAY,
    updatedAt: STORY_NOW - 2 * HOUR,
    publishedAt: STORY_NOW - 2 * HOUR,
  }),
  agentProfileView({
    id: 'ops-analyst',
    name: 'Ops Analyst',
    description: 'Builds weekly digests and cost breakdowns for the operations team.',
    persona: 'You summarize operations metrics concisely and flag anomalies before they escalate.',
    provider: 'anthropic',
    model: 'claude-sonnet-4.5',
    tools: ['cost-report', 'run-query'],
    revision: 1,
    createdAt: STORY_NOW - 2 * DAY,
    updatedAt: STORY_NOW - 5 * HOUR,
  }),
  agentProfileView({
    id: 'hr-orchestrator',
    name: 'HR Orchestrator',
    description: 'Coordinates onboarding, recruiting and benefits requests.',
    persona: 'You coordinate people-operations work and route requests to the right specialist.',
    provider: 'anthropic',
    model: 'claude-sonnet-4.5',
    cheapModel: 'claude-haiku-4.5',
    tools: ['board', 'task-decompose'],
    memory: 'hr-memory',
    handoff: 'hr-recruiter',
    revision: 3,
    publishedRevision: 2,
    createdAt: STORY_NOW - 3 * DAY,
    updatedAt: STORY_NOW - 3 * HOUR,
    publishedAt: STORY_NOW - 3 * HOUR,
  }),
  agentProfileView({
    id: 'hr-recruiter',
    name: 'HR Recruiter',
    description: 'Keeps the candidate pipeline and feedback forms up to date.',
    persona: 'You help recruiters keep candidate records accurate and interviews moving.',
    provider: 'openai',
    model: 'gpt-5-mini',
    tools: ['ats-search', 'schedule-interview'],
    revision: 2,
    createdAt: STORY_NOW - 3 * DAY,
    updatedAt: STORY_NOW - 4 * HOUR,
  }),
  agentProfileView({
    id: 'hr-benefits',
    name: 'HR Benefits Specialist',
    description: 'Answers benefits enrollment questions from the policy handbook.',
    persona: 'You answer benefits questions with citations to the current handbook policy.',
    provider: 'anthropic',
    model: 'claude-haiku-4.5',
    tools: ['policy-search'],
    memory: 'hr-benefits-memory',
    revision: 1,
    createdAt: STORY_NOW - 4 * DAY,
    updatedAt: STORY_NOW - 6 * HOUR,
  }),
];

function opsTasks(): TaskView[] {
  return [
    taskView({
      id: 'task-ops-1',
      title: 'Classify inbound support tickets',
      description: 'Route each ticket to billing, shipping or returns.',
      status: 'todo',
      priority: 'high',
      projectId: 'project-ops',
      assignee: 'ops-triage',
      branch: 'feat/ticket-classify',
      order: 0,
      createdAt: STORY_NOW - DAY,
      updatedAt: STORY_NOW - HOUR,
    }),
    taskView({
      id: 'task-ops-2',
      title: 'Summarize weekly incident digest',
      description: 'Collect the week’s open tickets and produce the digest.',
      status: 'in_progress',
      priority: 'medium',
      projectId: 'project-ops',
      assignee: 'ops-orchestrator',
      workflowId: 'wf-ops-digest',
      runId: 'run-wf-1',
      order: 1,
      createdAt: STORY_NOW - DAY,
      updatedAt: STORY_NOW - 30 * 60_000,
    }),
    taskView({
      id: 'task-ops-3',
      title: 'Approve refund exception',
      description: 'Review the exception requested for order 4821.',
      status: 'in_review',
      priority: 'critical',
      projectId: 'project-ops',
      assignee: 'ops-lead',
      order: 2,
      createdAt: STORY_NOW - 8 * HOUR,
      updatedAt: STORY_NOW - 2 * HOUR,
    }),
    taskView({
      id: 'task-ops-4',
      title: 'Backfill order tracking ids',
      description: 'Imported from the Jira operations board.',
      status: 'done',
      priority: 'low',
      projectId: 'project-ops',
      assignee: 'ops-analyst',
      source: 'jira',
      externalId: 'OPS-412',
      order: 3,
      createdAt: STORY_NOW - 3 * DAY,
      updatedAt: STORY_NOW - DAY,
    }),
    taskView({
      id: 'task-ops-5',
      title: 'Archive legacy runbooks',
      status: 'backlog',
      priority: 'low',
      projectId: 'project-ops',
      order: 4,
      createdAt: STORY_NOW - 4 * DAY,
      updatedAt: STORY_NOW - 4 * DAY,
    }),
  ];
}

function hrTasks(): TaskView[] {
  return [
    taskView({
      id: 'task-hr-1',
      title: 'Sync candidate roster from ATS',
      description: 'Mirror the open candidate pipeline into the harness board.',
      status: 'todo',
      priority: 'medium',
      projectId: 'project-hr',
      assignee: 'hr-recruiter',
      order: 0,
      createdAt: STORY_NOW - DAY,
      updatedAt: STORY_NOW - HOUR,
    }),
    taskView({
      id: 'task-hr-2',
      title: 'Generate onboarding checklist for Priya',
      description: 'Build the first-week checklist from the onboarding template.',
      status: 'in_progress',
      priority: 'high',
      projectId: 'project-hr',
      assignee: 'hr-orchestrator',
      workflowId: 'wf-hr-onboarding',
      runId: 'run-wf-2',
      order: 1,
      createdAt: STORY_NOW - DAY,
      updatedAt: STORY_NOW - 20 * 60_000,
    }),
    taskView({
      id: 'task-hr-3',
      title: 'Review benefits enrollment exception',
      description: 'Blocked on the payroll team confirming the coverage start date.',
      status: 'blocked',
      priority: 'high',
      projectId: 'project-hr',
      assignee: 'hr-benefits',
      order: 2,
      createdAt: STORY_NOW - 2 * DAY,
      updatedAt: STORY_NOW - 3 * HOUR,
    }),
    taskView({
      id: 'task-hr-4',
      title: 'Publish Q1 policy update',
      description: 'Imported from the HR Jira project.',
      status: 'done',
      priority: 'medium',
      projectId: 'project-hr',
      assignee: 'hr-benefits',
      source: 'jira',
      externalId: 'HR-88',
      order: 3,
      createdAt: STORY_NOW - 4 * DAY,
      updatedAt: STORY_NOW - DAY,
    }),
    taskView({
      id: 'task-hr-5',
      title: 'Draft interview feedback form',
      status: 'backlog',
      priority: 'low',
      projectId: 'project-hr',
      assignee: 'hr-recruiter',
      order: 4,
      createdAt: STORY_NOW - 5 * DAY,
      updatedAt: STORY_NOW - 5 * DAY,
    }),
  ];
}

function tasksInColumn(tasks: readonly TaskView[], statuses: readonly TaskStatus[]): TaskView[] {
  return tasks.filter((task) => statuses.includes(task.status));
}

function boardColumns(tasks: readonly TaskView[]): BoardColumnView[] {
  const column = (id: string, title: string, statuses: TaskStatus[]): BoardColumnView => ({
    ...boardColumn(id, statuses, tasksInColumn(tasks, statuses)),
    title,
  });
  return [
    column('backlog', 'Backlog', ['backlog']),
    column('todo', 'To do', ['todo']),
    column('in_progress', 'In progress', ['in_progress']),
    column('in_review', 'In review', ['in_review']),
    column('done', 'Done', ['done']),
    column('blocked', 'Blocked', ['blocked']),
  ];
}

function projects(): ProjectView[] {
  return [
    projectView({
      id: 'project-ops',
      name: 'Operations Hub',
      key: 'OPS',
      description: 'Daily operations, incidents and support triage.',
      workspaceId: 'ws-ops',
      defaultBranch: 'main',
      visibility: 'team',
      createdAt: STORY_NOW - 30 * DAY,
      updatedAt: STORY_NOW - HOUR,
    }),
    projectView({
      id: 'project-hr',
      name: 'People Operations',
      key: 'HR',
      description: 'Hiring, onboarding and benefits workflows.',
      workspaceId: 'ws-hr',
      defaultBranch: 'develop',
      visibility: 'private',
      createdAt: STORY_NOW - 20 * DAY,
      updatedAt: STORY_NOW - 2 * HOUR,
    }),
    projectView({
      id: 'project-shared',
      name: 'Shared Platform',
      key: 'SHR',
      description: 'Cross-team automations and shared agent profiles.',
      defaultBranch: 'main',
      visibility: 'public',
      createdAt: STORY_NOW - 45 * DAY,
      updatedAt: STORY_NOW - 6 * HOUR,
    }),
  ];
}

function workspaces(): WorkspaceView[] {
  const opsActivity: WorkspaceActivityView = {
    activeSessions: [
      {
        sessionId: 'session-ops-1',
        title: 'Ticket triage run',
        state: 'running',
        agent: 'ops-orchestrator',
        model: 'gpt-5',
        updatedAt: STORY_NOW - 5 * 60_000,
        activity: [{ kind: 'turn', items: [{ id: 'turn-1', label: 'Classifying tickets' }] }],
      },
      {
        sessionId: 'session-ops-2',
        title: 'Weekly digest review',
        state: 'waiting',
        agent: 'ops-analyst',
        model: 'claude-sonnet-4.5',
        updatedAt: STORY_NOW - 20 * 60_000,
      },
    ],
    archivedSessionIds: ['session-ops-9'],
    index: workspaceIndexStatus({ indexed: 2, pending: 1, inFlight: 1, complete: false }),
  };
  const hrActivity: WorkspaceActivityView = {
    activeSessions: [
      {
        sessionId: 'session-hr-1',
        title: 'Onboarding checklist run',
        state: 'running',
        agent: 'hr-orchestrator',
        model: 'claude-sonnet-4.5',
        updatedAt: STORY_NOW - 8 * 60_000,
        activity: [{ kind: 'job', items: [{ id: 'job-1', label: 'Building checklist' }] }],
      },
    ],
    archivedSessionIds: [],
    index: workspaceIndexStatus({ indexed: 1, pending: 0, complete: true }),
  };
  return [
    workspaceView({
      workspaceId: 'ws-ops',
      path: '/workspaces/ops-hub',
      title: 'Ops Hub',
      sessionIds: ['session-ops-1', 'session-ops-2'],
      activity: opsActivity,
    }),
    workspaceView({
      workspaceId: 'ws-hr',
      path: '/workspaces/hr-desk',
      title: 'HR Desk',
      sessionIds: ['session-hr-1'],
      activity: hrActivity,
    }),
  ];
}

const WORKSPACE_DIRECTORIES: Record<string, WorkspaceDirectoryEntry[]> = {
  '.': [
    { name: 'README.md', path: 'README.md', type: 'file' },
    { name: 'docs', path: 'docs', type: 'directory' },
    { name: 'src', path: 'src', type: 'directory' },
    { name: 'data', path: 'data', type: 'file' },
  ],
  docs: [
    { name: 'runbook.md', path: 'docs/runbook.md', type: 'file' },
    { name: 'policies', path: 'docs/policies', type: 'directory' },
  ],
  'docs/policies': [
    { name: 'remote-work.md', path: 'docs/policies/remote-work.md', type: 'file' },
    { name: 'benefits.md', path: 'docs/policies/benefits.md', type: 'file' },
  ],
  src: [
    { name: 'index.ts', path: 'src/index.ts', type: 'file' },
    { name: 'triage.ts', path: 'src/triage.ts', type: 'file' },
  ],
};

const WORKSPACE_FILES: Record<string, string> = {
  'README.md': '# Harness workspace\n\nDeterministic demo repository for the harness storybook.\n',
  'docs/runbook.md': '# Incident runbook\n\n1. Triage the alert.\n2. Route the ticket.\n3. Record the outcome.\n',
  'docs/policies/remote-work.md': '# Remote work policy\n\nEmployees may work remotely three days per week.\n',
  'docs/policies/benefits.md': '# Benefits policy\n\nEnrollment opens on the first business day of the quarter.\n',
  'data/tickets.csv': 'id,category\n1,billing\n2,shipping\n3,returns\n',
  'src/index.ts': "export const workspace = 'harness-story-data';\n",
  'src/triage.ts': "export function classifyTicket(input: string): 'billing' | 'shipping' | 'returns' {\n  return 'billing';\n}\n",
};

function workspaceDirectory(path?: string): WorkspaceDirectoryResult {
  const requested = path && path.length ? path : '.';
  const entries = WORKSPACE_DIRECTORIES[requested] ?? [];
  return directoryResult({ path: requested, depth: 1, entries, truncated: false });
}

function workspaceFileText(path?: string): WorkspaceFileText {
  const requested = path && path.length ? path : 'README.md';
  const text = WORKSPACE_FILES[requested] ?? '';
  const lines = text.length ? text.split('\n').length : 0;
  return fileText({
    path: requested,
    offset: 0,
    limit: 4000,
    lines,
    text,
    eof: true,
    truncated: false,
    totalLines: lines,
    totalBytes: text.length,
  });
}

function workflowMix(nodes: readonly WorkflowBlock[]): BlockMix {
  const counts = {
    trigger: 0,
    llm: 0,
    agent: 0,
    human: 0,
    command: 0,
    branch: 0,
    parallel: 0,
    merge: 0,
    notify: 0,
  };
  for (const node of nodes) counts[node.kind] += 1;
  const control = counts.branch + counts.parallel + counts.merge;
  const deterministic = nodes.length - counts.llm - control;
  const badge: BlockMix['badge'] =
    counts.llm === 0 ? 'deterministic' : control === 0 ? 'llm' : 'mixed';
  return blockMix({
    badge,
    deterministic,
    llm: counts.llm,
    control,
    total: nodes.length,
    counts,
  });
}

function opsWorkflowDocument(): WorkflowDocument {
  return {
    nodes: [
      workflowBlock('trigger-schedule', 'trigger', { label: 'Daily schedule' }),
      workflowBlock('collect-tickets', 'command', {
        label: 'Collect open tickets',
        command: 'ticket digest --window 7d',
      }),
      workflowBlock('summarize-digest', 'llm', {
        label: 'Summarize digest',
        prompt: 'Summarize the week’s open operations tickets and flag anomalies.',
        provider: 'openai',
        model: 'gpt-5-mini',
      }),
      workflowBlock('branch-urgent', 'branch', {
        label: 'Urgent?',
        condition: 'tickets.critical > 0',
      }),
      workflowBlock('notify-ops', 'notify', {
        label: 'Notify ops channel',
        message: 'The weekly operations digest is ready.',
      }),
    ],
    edges: [
      { id: 'e-trigger-collect', from: 'trigger-schedule', to: 'collect-tickets' },
      { id: 'e-collect-summarize', from: 'collect-tickets', to: 'summarize-digest' },
      { id: 'e-summarize-branch', from: 'summarize-digest', to: 'branch-urgent' },
      { id: 'e-branch-notify', from: 'branch-urgent', to: 'notify-ops', branch: 'true' },
      { id: 'e-branch-done', from: 'branch-urgent', to: 'notify-ops', branch: 'false' },
    ],
    entry: 'trigger-schedule',
    variables: { window: '7d', channel: 'ops-updates' },
  };
}

function hrWorkflowDocument(): WorkflowDocument {
  return {
    nodes: [
      workflowBlock('trigger-request', 'trigger', { label: 'Onboarding request' }),
      workflowBlock('agent-coordinator', 'agent', {
        label: 'Onboarding coordinator',
        agentId: 'hr-orchestrator',
      }),
      workflowBlock('human-approval', 'human', {
        label: 'Manager approval',
        options: ['approve', 'needs-changes'],
      }),
      workflowBlock('notify-recruiter', 'notify', {
        label: 'Notify recruiter',
        message: 'The onboarding checklist was approved.',
      }),
    ],
    edges: [
      { id: 'e-request-agent', from: 'trigger-request', to: 'agent-coordinator' },
      { id: 'e-agent-human', from: 'agent-coordinator', to: 'human-approval' },
      { id: 'e-human-notify', from: 'human-approval', to: 'notify-recruiter' },
    ],
    entry: 'trigger-request',
    variables: { template: 'first-week' },
  };
}

function workflows(): WorkflowView[] {
  const opsDocument = opsWorkflowDocument();
  const hrDocument = hrWorkflowDocument();
  const opsMix = workflowMix(opsDocument.nodes);
  const hrMix = workflowMix(hrDocument.nodes);
  return [
    workflowView({
      id: 'wf-ops-digest',
      name: 'Weekly Ops Digest',
      description: 'Collects the week’s tickets and publishes the digest.',
      projectId: 'project-ops',
      revision: 3,
      publishedRevision: 2,
      document: opsDocument,
      mix: opsMix,
      badge: opsMix.badge,
      valid: true,
      issues: [],
      createdAt: STORY_NOW - 12 * DAY,
      updatedAt: STORY_NOW - HOUR,
      publishedAt: STORY_NOW - 2 * HOUR,
    }),
    workflowView({
      id: 'wf-hr-onboarding',
      name: 'HR Onboarding Flow',
      description: 'Builds the onboarding checklist and routes the manager approval.',
      projectId: 'project-hr',
      revision: 2,
      publishedRevision: 1,
      document: hrDocument,
      mix: hrMix,
      badge: hrMix.badge,
      valid: true,
      issues: [],
      createdAt: STORY_NOW - 10 * DAY,
      updatedAt: STORY_NOW - 3 * HOUR,
      publishedAt: STORY_NOW - 5 * HOUR,
    }),
  ];
}

function workflowVersions(): WorkflowVersionView[] {
  const opsDocument = opsWorkflowDocument();
  const hrDocument = hrWorkflowDocument();
  const opsMix = workflowMix(opsDocument.nodes);
  const hrMix = workflowMix(hrDocument.nodes);
  return [
    workflowVersion({
      id: 'wf-ops-digest:v2',
      workflowId: 'wf-ops-digest',
      revision: 2,
      document: opsDocument,
      mix: opsMix,
      badge: opsMix.badge,
      createdAt: STORY_NOW - 2 * HOUR,
    }),
    workflowVersion({
      id: 'wf-hr-onboarding:v1',
      workflowId: 'wf-hr-onboarding',
      revision: 1,
      document: hrDocument,
      mix: hrMix,
      badge: hrMix.badge,
      createdAt: STORY_NOW - 5 * HOUR,
    }),
  ];
}

function workflowRuns(): WorkflowRunView[] {
  return [
    workflowRunView({
      id: 'run-wf-1',
      workflowId: 'wf-ops-digest',
      workflowRevision: 2,
      status: 'succeeded',
      input: 'Weekly operations digest',
      output: '3 tickets summarized; 1 urgent flagged.',
      results: [
        {
          nodeId: 'trigger-schedule',
          kind: 'trigger',
          status: 'succeeded',
          startedAt: STORY_NOW - 2 * HOUR,
          endedAt: STORY_NOW - 2 * HOUR + 120,
        },
        {
          nodeId: 'collect-tickets',
          kind: 'command',
          status: 'succeeded',
          output: 'Fetched 12 tickets',
          usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
          startedAt: STORY_NOW - 2 * HOUR + 120,
          endedAt: STORY_NOW - 2 * HOUR + 400,
        },
        {
          nodeId: 'summarize-digest',
          kind: 'llm',
          status: 'succeeded',
          output: '3 tickets summarized; 1 urgent flagged.',
          usage: { inputTokens: 820, outputTokens: 240, totalTokens: 1060 },
          cost: {
            totalCost: 0.03,
            inputCost: 0.02,
            outputCost: 0.01,
            currency: 'USD',
            inputTokens: 820,
            outputTokens: 240,
            calls: 1,
            priceKnown: true,
          },
          startedAt: STORY_NOW - 2 * HOUR + 400,
          endedAt: STORY_NOW - 2 * HOUR + 1800,
        },
        {
          nodeId: 'notify-ops',
          kind: 'notify',
          status: 'succeeded',
          output: 'Notified #ops-updates',
          startedAt: STORY_NOW - 2 * HOUR + 1800,
          endedAt: STORY_NOW - 2 * HOUR + 2000,
        },
      ],
      costByBlock: {
        'summarize-digest': {
          totalCost: 0.03,
          inputCost: 0.02,
          outputCost: 0.01,
          currency: 'USD',
          inputTokens: 820,
          outputTokens: 240,
          calls: 1,
          priceKnown: true,
        },
      },
      totalCost: 0.03,
      totalTokens: 1060,
      currency: 'USD',
      startedAt: STORY_NOW - 2 * HOUR,
      updatedAt: STORY_NOW - 2 * HOUR + 2000,
      finishedAt: STORY_NOW - 2 * HOUR + 2000,
    }),
    workflowRunView({
      id: 'run-wf-2',
      workflowId: 'wf-hr-onboarding',
      workflowRevision: 1,
      status: 'awaiting_human',
      input: 'Onboarding checklist for Priya',
      pendingNodeId: 'human-approval',
      pendingOptions: ['approve', 'needs-changes'],
      results: [
        {
          nodeId: 'trigger-request',
          kind: 'trigger',
          status: 'succeeded',
          startedAt: STORY_NOW - 30 * 60_000,
          endedAt: STORY_NOW - 30 * 60_000 + 90,
        },
        {
          nodeId: 'agent-coordinator',
          kind: 'agent',
          status: 'succeeded',
          output: 'Drafted the first-week checklist.',
          usage: { inputTokens: 640, outputTokens: 310, totalTokens: 950 },
          startedAt: STORY_NOW - 30 * 60_000 + 90,
          endedAt: STORY_NOW - 20 * 60_000,
        },
      ],
      totalCost: 0.04,
      totalTokens: 950,
      currency: 'USD',
      startedAt: STORY_NOW - 30 * 60_000,
      updatedAt: STORY_NOW - 20 * 60_000,
    }),
  ];
}

function workflowRunEvents(): WorkflowRunEvent[] {
  return [
    workflowRunEvent({ runId: 'run-wf-1', workflowId: 'wf-ops-digest', seq: 1, type: 'workflow/run-start' }),
    workflowRunEvent({
      runId: 'run-wf-1',
      workflowId: 'wf-ops-digest',
      seq: 2,
      type: 'workflow/block-start',
      blockId: 'summarize-digest',
      status: 'running',
      payload: { nodeId: 'summarize-digest' },
    }),
    workflowRunEvent({
      runId: 'run-wf-1',
      workflowId: 'wf-ops-digest',
      seq: 3,
      type: 'workflow/block-end',
      blockId: 'summarize-digest',
      status: 'succeeded',
      payload: { nodeId: 'summarize-digest' },
    }),
    workflowRunEvent({
      runId: 'run-wf-1',
      workflowId: 'wf-ops-digest',
      seq: 4,
      type: 'workflow/run-end',
      payload: { status: 'succeeded' },
    }),
  ];
}

function agentHierarchies(): AgentHierarchyView[] {
  return [
    agentHierarchyView({
      id: 'hierarchy-ops',
      name: 'Operations Pod',
      description: 'Orchestrator with triage and analyst specialists.',
      rootAgentId: 'ops-orchestrator',
      namespace: 'ops',
      revision: 2,
      createdAt: STORY_NOW - 15 * DAY,
      updatedAt: STORY_NOW - 2 * HOUR,
      nodes: [
        agentHierarchyNodeView({
          id: 'hierarchy-ops-root',
          hierarchyId: 'hierarchy-ops',
          agentProfileId: 'ops-orchestrator',
          depth: 0,
          order: 0,
          label: 'Orchestrator',
        }),
        agentHierarchyNodeView({
          id: 'hierarchy-ops-triage',
          hierarchyId: 'hierarchy-ops',
          agentProfileId: 'ops-triage',
          parentNodeId: 'hierarchy-ops-root',
          parentAgentProfileId: 'ops-orchestrator',
          depth: 1,
          order: 0,
          label: 'Triage',
          instructions: 'Classify the incoming ticket before delegating.',
        }),
        agentHierarchyNodeView({
          id: 'hierarchy-ops-analyst',
          hierarchyId: 'hierarchy-ops',
          agentProfileId: 'ops-analyst',
          parentNodeId: 'hierarchy-ops-root',
          parentAgentProfileId: 'ops-orchestrator',
          depth: 1,
          order: 1,
          label: 'Analyst',
          instructions: 'Summarize the week and report cost anomalies.',
        }),
      ],
    }),
    agentHierarchyView({
      id: 'hierarchy-hr',
      name: 'People Pod',
      description: 'Orchestrator with recruiting and benefits specialists.',
      rootAgentId: 'hr-orchestrator',
      namespace: 'hr',
      revision: 1,
      createdAt: STORY_NOW - 12 * DAY,
      updatedAt: STORY_NOW - 4 * HOUR,
      nodes: [
        agentHierarchyNodeView({
          id: 'hierarchy-hr-root',
          hierarchyId: 'hierarchy-hr',
          agentProfileId: 'hr-orchestrator',
          depth: 0,
          order: 0,
          label: 'Orchestrator',
        }),
        agentHierarchyNodeView({
          id: 'hierarchy-hr-recruiter',
          hierarchyId: 'hierarchy-hr',
          agentProfileId: 'hr-recruiter',
          parentNodeId: 'hierarchy-hr-root',
          parentAgentProfileId: 'hr-orchestrator',
          depth: 1,
          order: 0,
          label: 'Recruiting',
        }),
        agentHierarchyNodeView({
          id: 'hierarchy-hr-benefits',
          hierarchyId: 'hierarchy-hr',
          agentProfileId: 'hr-benefits',
          parentNodeId: 'hierarchy-hr-root',
          parentAgentProfileId: 'hr-orchestrator',
          depth: 1,
          order: 1,
          label: 'Benefits',
        }),
      ],
    }),
  ];
}

function credentials(): CredentialBindingView[] {
  return [
    credentialBindingView({
      id: 'cred-org-openai',
      key: 'OPENAI_API_KEY',
      scopeType: 'organization',
      scopeId: 'organization',
      organizationId: 'organization',
      provider: 'openai',
      secretRef: 'secretRef:OPENAI_API_KEY',
      description: 'Organization default OpenAI key.',
    }),
    credentialBindingView({
      id: 'cred-ops-jira',
      key: 'JIRA_TOKEN',
      scopeType: 'project',
      scopeId: 'project-ops',
      organizationId: 'organization',
      provider: 'jira',
      secretRef: 'secretRef:JIRA_TOKEN_OPS',
      description: 'Jira token for the operations project.',
    }),
    credentialBindingView({
      id: 'cred-ops-github',
      key: 'GITHUB_TOKEN',
      scopeType: 'workspace',
      scopeId: 'ws-ops',
      organizationId: 'organization',
      provider: 'github',
      secretRef: 'secretRef:GITHUB_TOKEN_OPS',
      description: 'GitHub token for the Ops Hub workspace.',
    }),
    credentialBindingView({
      id: 'cred-hr-ats',
      key: 'ATS_TOKEN',
      scopeType: 'project',
      scopeId: 'project-hr',
      organizationId: 'organization',
      provider: 'ats',
      secretRef: 'secretRef:ATS_TOKEN_HR',
      description: 'ATS token for the people-operations project.',
    }),
  ];
}

function integrations(): IntegrationBindingView[] {
  return [
    integrationBindingView({
      id: 'int-org-jira',
      provider: 'jira',
      scopeType: 'organization',
      scopeId: 'organization',
      organizationId: 'organization',
      config: { projectKey: 'OPS', issueType: 'Task' },
      credentialBindingId: 'cred-org-openai',
      description: 'Organization Jira connection.',
    }),
    integrationBindingView({
      id: 'int-ops-github',
      provider: 'github',
      scopeType: 'project',
      scopeId: 'project-ops',
      organizationId: 'organization',
      config: { repository: 'harness/ops-hub', labels: ['ops', 'triage'] },
      credentialBindingId: 'cred-ops-github',
      description: 'Operations GitHub repository.',
    }),
    integrationBindingView({
      id: 'int-hr-ats',
      provider: 'ats',
      scopeType: 'project',
      scopeId: 'project-hr',
      organizationId: 'organization',
      config: { board: 'people-ops', stage: 'interview' },
      credentialBindingId: 'cred-hr-ats',
      enabled: false,
      description: 'People-operations ATS connection (paused).',
    }),
  ];
}

function costRows(kind: 'ops' | 'hr'): HarnessCostRow[] {
  if (kind === 'ops') {
    return [
      {
        id: 'cost-ops-1',
        projectId: 'project-ops',
        taskId: 'task-ops-1',
        agentId: 'ops-triage',
        runId: 'run-wf-1',
        provider: 'openai',
        model: 'gpt-5-mini',
        inputTokens: 4200,
        outputTokens: 860,
        totalTokens: 5060,
        cacheReadTokens: 1200,
        totalCost: 0.42,
        currency: 'USD',
        createdAt: '2026-12-14T09:15:00.000Z',
      },
      {
        id: 'cost-ops-2',
        projectId: 'project-ops',
        taskId: 'task-ops-2',
        agentId: 'ops-orchestrator',
        runId: 'run-wf-1',
        sessionId: 'session-ops-1',
        provider: 'openai',
        model: 'gpt-5',
        inputTokens: 8200,
        outputTokens: 1900,
        totalTokens: 10100,
        cacheReadTokens: 3000,
        reasoningTokens: 600,
        totalCost: 2.15,
        currency: 'USD',
        createdAt: '2026-12-14T10:05:00.000Z',
      },
      {
        id: 'cost-ops-3',
        projectId: 'project-ops',
        taskId: 'task-ops-3',
        agentId: 'ops-analyst',
        provider: 'anthropic',
        model: 'claude-haiku-4.5',
        inputTokens: 2400,
        outputTokens: 620,
        totalTokens: 3020,
        totalCost: 0.11,
        currency: 'USD',
        createdAt: '2026-12-14T11:40:00.000Z',
      },
      {
        id: 'cost-ops-4',
        projectId: 'project-ops',
        taskId: 'task-ops-2',
        agentId: 'ops-orchestrator',
        sessionId: 'session-ops-2',
        provider: 'openai',
        model: 'gpt-5-mini',
        inputTokens: 3100,
        outputTokens: 540,
        totalTokens: 3640,
        totalCost: 0.28,
        currency: 'USD',
        createdAt: '2026-12-15T08:10:00.000Z',
      },
      {
        id: 'cost-ops-5',
        projectId: 'project-ops',
        taskId: 'task-ops-1',
        agentId: 'ops-triage',
        provider: 'anthropic',
        model: 'claude-sonnet-4.5',
        inputTokens: 1500,
        outputTokens: 400,
        totalTokens: 1900,
        totalCost: 0.32,
        currency: 'USD',
        createdAt: '2026-12-15T09:30:00.000Z',
      },
    ];
  }
  return [
    {
      id: 'cost-hr-1',
      projectId: 'project-hr',
      taskId: 'task-hr-2',
      agentId: 'hr-orchestrator',
      runId: 'run-wf-2',
      sessionId: 'session-hr-1',
      provider: 'openai',
      model: 'gpt-5',
      inputTokens: 5200,
      outputTokens: 1200,
      totalTokens: 6400,
      cacheReadTokens: 800,
      totalCost: 1.25,
      currency: 'USD',
      createdAt: '2026-12-14T08:20:00.000Z',
    },
    {
      id: 'cost-hr-2',
      projectId: 'project-hr',
      taskId: 'task-hr-1',
      agentId: 'hr-recruiter',
      provider: 'anthropic',
      model: 'claude-sonnet-4.5',
      inputTokens: 3800,
      outputTokens: 900,
      totalTokens: 4700,
      totalCost: 0.68,
      currency: 'USD',
      createdAt: '2026-12-14T12:00:00.000Z',
    },
    {
      id: 'cost-hr-3',
      projectId: 'project-hr',
      taskId: 'task-hr-4',
      agentId: 'hr-benefits',
      provider: 'openai',
      model: 'gpt-5-mini',
      inputTokens: 2100,
      outputTokens: 450,
      totalTokens: 2550,
      totalCost: 0.19,
      currency: 'USD',
      createdAt: '2026-12-15T07:45:00.000Z',
    },
    {
      id: 'cost-hr-4',
      projectId: 'project-hr',
      taskId: 'task-hr-3',
      agentId: 'hr-benefits',
      provider: 'anthropic',
      model: 'claude-haiku-4.5',
      inputTokens: 1700,
      outputTokens: 380,
      totalTokens: 2080,
      totalCost: 0.07,
      currency: 'USD',
      createdAt: '2026-12-15T10:15:00.000Z',
    },
  ];
}

function allCostRows(): HarnessCostRow[] {
  return [...costRows('ops'), ...costRows('hr')];
}

function costBudget(rows: readonly HarnessCostRow[]): { currency: string; limit: number; spent: number } {
  const spent = sumCost(rows);
  return { currency: 'USD', limit: spent >= 3 ? 4 : 3, spent };
}

function providerSpends(rows: readonly HarnessCostRow[], kind: 'ops' | 'hr'): HarnessProviderSpend[] {
  const caps: Record<string, number> = kind === 'ops' ? { openai: 3.5, anthropic: 1.5 } : { openai: 2, anthropic: 1.5 };
  return Object.entries(caps).map(([provider, cap]) => {
    const spent = sumCost(rows, (row) => row.provider === provider);
    const ratio = Math.round((spent / cap) * 100) / 100;
    return {
      provider,
      spent,
      cap,
      currency: 'USD',
      usageRatio: ratio,
      state: budgetState(ratio),
    };
  });
}

function evalPreset(kind: 'ops' | 'hr'): HarnessStoryPreset['eval'] {
  const base = kind;
  const projectId = kind === 'ops' ? 'project-ops' : 'project-hr';
  const suiteId = `suite-${base}-${kind === 'ops' ? 'triage' : 'policy'}`;
  const secondSuiteId = `suite-${base}-${kind === 'ops' ? 'digest' : 'onboarding'}`;
  const datasetId = `${base}-golden`;
  const title = kind === 'ops' ? 'Ops ticket triage' : 'HR policy answers';
  const description =
    kind === 'ops'
      ? 'Checks ticket routing across billing, shipping and returns.'
      : 'Checks policy answers against the HR handbook.';
  const basePrompt =
    kind === 'ops'
      ? 'Classify the support ticket into billing, shipping or returns.'
      : 'Answer the employee policy question using the handbook and cite the section.';
  const improvedPrompt =
    kind === 'ops'
      ? 'Classify the support ticket. Return JSON with category and reason; billing wins for duplicate charges.'
      : 'Answer using the handbook only. Cite the section URL and say "not covered" when the handbook is silent.';
  const cases: EvalCaseView[] = [
    {
      id: `${base}-case-1`,
      suiteId,
      datasetRevision: 'rev-3',
      order: 0,
      input: kind === 'ops' ? 'My package arrived damaged' : 'How many remote days are allowed?',
      expected: kind === 'ops' ? 'returns' : 'three days per week',
      output: kind === 'ops' ? 'returns' : 'three days per week',
      tags: ['golden'],
      createdAt: STORY_NOW - 5 * DAY,
    },
    {
      id: `${base}-case-2`,
      suiteId,
      datasetRevision: 'rev-3',
      order: 1,
      input: kind === 'ops' ? 'I was charged twice' : 'When does benefits enrollment open?',
      expected: kind === 'ops' ? 'billing' : 'first business day of the quarter',
      output: kind === 'ops' ? 'shipping' : 'first business day of the year',
      tags: ['regression'],
      createdAt: STORY_NOW - 5 * DAY,
    },
    {
      id: `${base}-case-3`,
      suiteId,
      datasetRevision: 'rev-3',
      order: 2,
      input: kind === 'ops' ? 'Where is my order?' : 'Can I carry over unused vacation days?',
      expected: kind === 'ops' ? 'shipping' : 'not covered',
      output: kind === 'ops' ? 'shipping' : 'not covered',
      tags: ['golden'],
      createdAt: STORY_NOW - 5 * DAY,
    },
  ];
  const suite: EvalSuiteView = {
    id: suiteId,
    projectId,
    title,
    description,
    targetKind: 'agent',
    targetId: kind === 'ops' ? 'ops-triage' : 'hr-benefits',
    datasetId,
    datasetRevision: 'rev-3',
    graders: [
      { id: 'g-exact', kind: 'exact', weight: 1 },
      { id: 'g-schema', kind: 'schema', weight: 0.5, config: { requiredKeys: ['category'] } },
      ...(kind === 'ops'
        ? []
        : [{ id: 'g-judge', kind: 'llm-judge' as const, weight: 0.5, config: { rubric: 'cites the handbook' } }]),
    ],
    regressionThreshold: 0.05,
    gatePolicy: kind === 'ops' ? 'block' : 'warn',
    schedule: kind === 'ops' ? '0 6 * * *' : '0 7 * * 1',
    createdAt: STORY_NOW - 5 * DAY,
    updatedAt: STORY_NOW - HOUR,
  };
  const secondSuite: EvalSuiteView = {
    id: secondSuiteId,
    projectId,
    title: kind === 'ops' ? 'Digest quality' : 'Onboarding completeness',
    description:
      kind === 'ops'
        ? 'Checks the weekly digest for missing high-priority tickets.'
        : 'Checks that onboarding checklists include every required step.',
    targetKind: 'agent',
    targetId: kind === 'ops' ? 'ops-analyst' : 'hr-orchestrator',
    datasetId: `${base}-${kind === 'ops' ? 'digest' : 'onboarding'}`,
    datasetRevision: 'rev-1',
    graders: [{ id: 'g-contains', kind: 'contains', weight: 1 }],
    regressionThreshold: 0.1,
    gatePolicy: 'off',
    createdAt: STORY_NOW - 3 * DAY,
    updatedAt: STORY_NOW - 4 * HOUR,
  };
  const latest: EvalRunView = {
    id: `${base}-run-14`,
    suiteId,
    datasetRevision: 'rev-3',
    status: 'passed',
    model: 'gpt-5-mini',
    provider: 'openai',
    passRate: kind === 'ops' ? 0.67 : 0.75,
    weightedScore: kind === 'ops' ? 0.78 : 0.84,
    gate: 'pass',
    baselineRunId: `${base}-run-13`,
    deltaVsBaseline: 0.12,
    totalCases: 3,
    passedCases: kind === 'ops' ? 2 : 2,
    failedCases: 1,
    startedAt: STORY_NOW - 2 * HOUR,
    finishedAt: STORY_NOW - 2 * HOUR + 42_000,
  };
  const previous: EvalRunView = {
    id: `${base}-run-13`,
    suiteId,
    datasetRevision: 'rev-2',
    status: 'failed',
    model: 'gpt-5-mini',
    provider: 'openai',
    passRate: 0.33,
    weightedScore: 0.42,
    gate: 'fail',
    totalCases: 3,
    passedCases: 1,
    failedCases: 2,
    startedAt: STORY_NOW - DAY,
    finishedAt: STORY_NOW - DAY + 38_000,
  };
  const running: EvalRunView = {
    id: `${base}-run-15`,
    suiteId: secondSuiteId,
    datasetRevision: 'rev-1',
    status: 'running',
    model: 'claude-haiku-4.5',
    provider: 'anthropic',
    passRate: 0.5,
    weightedScore: 0.55,
    gate: 'off',
    totalCases: 2,
    passedCases: 1,
    failedCases: 0,
    startedAt: STORY_NOW - 15 * 60_000,
  };
  const runs = [latest, previous, running];
  const results: EvalCaseResultView[] = cases.map((item, index) => {
    const passed = item.id !== `${base}-case-2`;
    return {
      id: `${base}-result-${index + 1}`,
      runId: latest.id,
      suiteId,
      caseId: item.id,
      input: item.input,
      expected: item.expected,
      output: item.output,
      passed,
      score: passed ? 1 : 0.4,
      graderScores: [
        {
          graderId: 'g-exact',
          kind: 'exact',
          weight: 1,
          score: passed ? 1 : 0.4,
          passed,
          reason: passed ? 'exact match' : `expected ${item.expected}`,
        },
        {
          graderId: 'g-schema',
          kind: 'schema',
          weight: 0.5,
          score: 1,
          passed: true,
          reason: 'required keys present',
        },
      ],
      reason: passed ? undefined : `expected ${item.expected}`,
      durationMs: 180 + index * 65,
    };
  });
  const comparison: EvalComparisonRow[] = [
    {
      id: `${base}-cmp-a`,
      label: 'A · baseline',
      model: 'gpt-5-mini',
      runner: 'openai',
      pass: 0.6,
      score: 0.62,
      costUsd: 0.12,
      p50Ms: 1800,
      delta: 0,
      best: false,
    },
    {
      id: `${base}-cmp-b`,
      label: 'B · few-shot + rules',
      model: 'gpt-5-mini',
      runner: 'openai',
      pass: 0.85,
      score: 0.88,
      costUsd: 0.16,
      p50Ms: 1900,
      delta: 0.25,
      best: true,
    },
    {
      id: `${base}-cmp-c`,
      label: 'C · concise prompt',
      model: 'claude-haiku-4.5',
      runner: 'anthropic',
      pass: 0.78,
      score: 0.8,
      costUsd: 0.07,
      p50Ms: 1100,
      delta: 0.18,
      best: false,
    },
  ];
  const variants: EvalVariantInput[] = [
    { id: 'A', label: 'A · baseline', prompt: basePrompt },
    { id: 'B', label: 'B · few-shot + rules', prompt: improvedPrompt },
  ];
  const variantResults: EvalVariantResult[] = [
    { variantId: 'A', modelId: 'gpt-5-mini', pass: 0.6, score: 0.62, deltaVsBaseline: 0, regressions: [] },
    {
      variantId: 'B',
      modelId: 'gpt-5-mini',
      pass: 0.85,
      score: 0.88,
      deltaVsBaseline: 0.25,
      regressions: [
        {
          caseId: `${base}-case-2`,
          delta: -0.1,
          reason: kind === 'ops' ? 'missed duplicate-charge intent' : 'outdated policy reference',
        },
      ],
    },
    {
      variantId: 'B',
      modelId: 'claude-haiku-4.5',
      pass: 0.78,
      score: 0.8,
      deltaVsBaseline: 0.18,
      regressions: [],
    },
  ];
  const caseDetail: PromptEvalCaseDetail = {
    caseId: `${base}-case-2`,
    input: cases[1].input,
    expected: cases[1].expected,
    baselineOutput: cases[1].output,
    variantOutput: cases[1].expected,
    fixed: true,
    diffRemoved: 'be terse',
    diffAdded: kind === 'ops' ? 'state the duplicate-charge rule' : 'cite the handbook section',
    regressions: [
      {
        caseId: `${base}-case-2`,
        delta: -0.1,
        reason: kind === 'ops' ? 'missed duplicate-charge intent' : 'outdated policy reference',
      },
    ],
  };
  return {
    promptEval: {
      title: kind === 'ops' ? 'ticket-classify' : 'policy-answer',
      basePrompt,
      variants,
      modelIds: ['gpt-5-mini', 'claude-haiku-4.5'],
      selectedModels: ['gpt-5-mini'],
      datasetLabel: `${datasetId} · rev-3`,
      gradersLabel: kind === 'ops' ? 'exact · schema' : 'exact · schema · llm-judge',
      entryLabel: kind === 'ops' ? 'Opened from the workflow' : 'Opened from the HR handbook',
      results: variantResults,
      caseDetail,
      running: false,
      error: null,
    },
    evals: {
      suites: [suite, secondSuite],
      selected: suite,
      runs,
      latest,
      loading: false,
      error: null,
    },
    evalRun: {
      suite,
      run: latest,
      results,
      loading: false,
      error: null,
    },
    evalResults: {
      suite,
      run: latest,
      runs,
      results,
      comparison,
      loading: false,
      error: null,
    },
  };
}

function providerPreset(kind: 'ops' | 'hr'): HarnessStoryPreset['provider'] {
  const labelPrefix = kind === 'ops' ? 'Ops' : 'HR';
  const rows = costRows(kind);
  const limit = costBudget(rows).limit;
  const spent = sumCost(rows);
  const usageRatio = Math.round((spent / limit) * 100) / 100;
  const budget: HarnessProvidersBudget = {
    scope: 'project',
    projectId: projectIdOf({ kind }),
    limit,
    currency: 'USD',
    spent,
    usageRatio,
    state: budgetState(usageRatio),
    providerUsage: providerSpends(rows, kind),
  };
  const catalog: HarnessContributionCatalogLike = {
    llmProviders: [
      {
        id: 'openai',
        label: 'OpenAI',
        models: ['gpt-5', 'gpt-5-mini'],
        defaultModel: 'gpt-5',
        order: 1,
        pluginId: 'plugin.llm',
        settings: {
          fields: [
            { key: 'apiBase', label: 'API base', type: 'string', envVar: 'OPENAI_BASE_URL' },
            { key: 'timeoutMs', label: 'Timeout (ms)', type: 'number', default: 30000 },
          ],
        },
      },
      {
        id: 'anthropic',
        label: 'Anthropic',
        models: ['claude-sonnet-4.5', 'claude-haiku-4.5'],
        defaultModel: 'claude-sonnet-4.5',
        order: 2,
        pluginId: 'plugin.llm',
        settings: {
          fields: [
            { key: 'apiBase', label: 'API base', type: 'string', envVar: 'ANTHROPIC_BASE_URL' },
            { key: 'maxTokens', label: 'Max tokens', type: 'number', default: 8192 },
          ],
        },
      },
    ],
    byKind: {
      modelProvider: [
        {
          id: `${kind}-gateway`,
          label: `${labelPrefix} Gateway`,
          models: [{ model: `${kind}-llm-1` }, { model: `${kind}-llm-2` }],
          defaultModel: `${kind}-llm-1`,
          order: 3,
          pluginId: 'plugin.custom',
        },
      ],
    },
  };
  const providerRecords: HarnessProviderView[] = [
    {
      id: `${kind}-gateway`,
      label: `${labelPrefix} Gateway`,
      baseUrl: `/api/${kind}/v1`,
      models: [`${kind}-llm-1`, `${kind}-llm-2`],
      defaultModel: `${kind}-llm-1`,
      enabled: true,
      order: 3,
      credentialRef: `secretRef:${kind.toUpperCase()}_GATEWAY_KEY`,
      hasCredential: true,
      createdAt: STORY_NOW - 10 * DAY,
      updatedAt: STORY_NOW - HOUR,
    },
    {
      id: `${kind}-legacy`,
      label: `${labelPrefix} Legacy`,
      baseUrl: `/api/${kind}/legacy`,
      models: [`${kind}-legacy-1`],
      defaultModel: `${kind}-legacy-1`,
      enabled: false,
      order: 4,
      hasCredential: false,
      createdAt: STORY_NOW - 20 * DAY,
      updatedAt: STORY_NOW - 5 * DAY,
    },
  ];
  const providerDefault: HarnessProviderDefault = { provider: 'openai', model: 'gpt-5', updatedAt: STORY_NOW - HOUR };
  const providerTestResults: Record<string, HarnessProviderConnectionTestResult> = {
    openai: {
      ok: true,
      providerId: 'openai',
      url: '/api/openai/v1/models',
      status: 200,
      latencyMs: 124,
      models: 2,
    },
    [`${kind}-gateway`]: {
      ok: true,
      providerId: `${kind}-gateway`,
      url: `/api/${kind}/v1/models`,
      status: 200,
      latencyMs: 88,
      models: 2,
    },
    [`${kind}-legacy`]: {
      ok: false,
      providerId: `${kind}-legacy`,
      url: `/api/${kind}/legacy/models`,
      status: 401,
      latencyMs: 310,
      reason: 'invalid credentials',
      timedOut: false,
    },
  };
  const initialDraft: HarnessProviderDraft = {
    id: `${kind}-self-hosted`,
    label: `${labelPrefix} self-hosted`,
    baseUrl: `/api/${kind}/self-hosted`,
    models: [`${kind}-llm-local`],
    defaultModel: `${kind}-llm-local`,
    enabled: true,
    credentialRef: `secretRef:${kind.toUpperCase()}_SELF_HOSTED_KEY`,
  };
  return {
    page: {
      catalog,
      modelProviders: [],
      budget,
      providerManagement: true,
      providerRecords,
      providerDefault,
      providerTestResults,
      providerBusyId: null,
      providerRemoval: null,
      providerSubmitError: null,
      providerSubmitSuccess: null,
    },
    manager: {
      records: providerRecords,
      defaultSelection: providerDefault,
      testResults: providerTestResults,
      busyId: null,
      removal: null,
      submitError: null,
      requireCredential: true,
      successMessage: null,
      autoOpen: false,
      initialDraft,
    },
  };
}

function usagePreset(kind: 'ops' | 'hr'): HarnessStoryPreset['usage'] {
  const labelPrefix = kind === 'ops' ? 'Ops' : 'HR';
  const rows = costRows(kind);
  const catalog: HarnessContributionCatalogLike = {
    byKind: {
      usageWidget: [
        {
          id: `${kind}-spend-by-runner`,
          label: 'Spend by runner',
          description: 'Cost per execution runner',
          order: 1,
          pluginId: 'plugin.usage',
        },
        {
          id: `${kind}-tokens-per-outcome`,
          label: 'Tokens per outcome',
          description: 'Median tokens per resolved task',
          order: 2,
          pluginId: 'plugin.usage',
        },
      ],
    },
  };
  const usageWidgets: HarnessUsageWidget[] = [
    {
      id: `${kind}-cache-savings`,
      label: 'Cache savings',
      description: 'Estimated cost avoided by cached input tokens',
      order: 3,
      pluginId: 'plugin.usage',
    },
  ];
  return {
    rows,
    catalog,
    usageWidgets,
    loading: false,
    error: null,
  };
}

function costPreset(kind: 'ops' | 'hr'): HarnessStoryPreset['cost'] {
  const labelPrefix = kind === 'ops' ? 'Ops' : 'HR';
  const rows = costRows(kind);
  const budget = costBudget(rows);
  const providerLimits: HarnessProviderLimit[] = [
    {
      id: 'openai',
      label: 'OpenAI',
      used: kind === 'ops' ? 310_000 : 120_000,
      limit: kind === 'ops' ? 400_000 : 200_000,
      unit: 'tokens',
    },
    {
      id: 'anthropic',
      label: 'Anthropic',
      used: kind === 'ops' ? 89_000 : 45_000,
      limit: kind === 'ops' ? 150_000 : 150_000,
      unit: 'tokens',
    },
  ];
  const guardrails: HarnessBudgetGuardrails = {
    perRunCap: kind === 'ops' ? 2.5 : 1,
    hardStop: true,
    askFirst: true,
    alertAt: 0.8,
    fallback: true,
  };
  return {
    rows,
    budget,
    providerLimits,
    guardrails,
    error: null,
    label: `${labelPrefix} cost attribution`,
  };
}

function recoveryPreset(kind: 'ops' | 'hr'): HarnessStoryPreset['recovery'] {
  const labelPrefix = kind === 'ops' ? 'Ops' : 'HR';
  const view: SessionAutoResumeView = {
    previousRun: kind === 'ops' ? 'unsettled' : 'settled',
    policy: 'ask',
    unsettledPolicy: kind === 'ops' ? 'off' : 'ask',
    selectionLimit: 5,
    items: [
      {
        sessionId: `${kind}-session-1`,
        title: `${labelPrefix} triage run`,
        status: 'awaiting-decision',
      },
      {
        sessionId: `${kind}-session-2`,
        title: `${labelPrefix} digest review`,
        status: 'awaiting-decision',
      },
      {
        sessionId: `${kind}-session-3`,
        title: `${labelPrefix} policy review`,
        status: 'failed',
        error: 'Session log is unreadable',
        errorCode: 'LOG_UNREADABLE',
      },
    ],
    earlierRuns: [
      {
        runId: `${kind}-earlier-1`,
        startedAt: STORY_NOW - 2 * DAY,
        items: [
          { sessionId: `${kind}-old-1`, title: `${labelPrefix} weekly import`, status: 'resumed' },
          {
            sessionId: `${kind}-old-2`,
            title: `${labelPrefix} batch sync`,
            status: 'failed',
            error: 'Timed out while restoring the workspace',
            errorCode: 'TIMEOUT',
          },
        ],
      },
    ],
  };
  return { view, busy: false, error: null };
}

function runnerPreset(kind: 'ops' | 'hr'): HarnessStoryPreset['runner'] {
  const labelPrefix = kind === 'ops' ? 'Ops' : 'HR';
  const nativeId = `${kind}-native`;
  const cliId = `${kind}-cli`;
  const contributions: HarnessAgentRunner[] = [
    {
      id: nativeId,
      label: `${labelPrefix} Native Runner`,
      description: 'In-process runner with streaming, tools and resume.',
      capabilities: ['stream', 'tools', 'resume'],
      order: 1,
      pluginId: 'plugin.runners',
      kind: 'native',
    },
    {
      id: cliId,
      label: `${labelPrefix} CLI Runner`,
      description: 'Delegates each step to a local coding agent CLI.',
      capabilities: ['stream', 'tools'],
      order: 2,
      pluginId: 'plugin.runners',
      kind: 'cli',
    },
  ];
  const catalog: HarnessContributionCatalogLike = {
    byKind: { agentRunner: contributions },
  };
  const runners: HarnessRunnerView[] = [
    {
      id: nativeId,
      label: `${labelPrefix} Native Runner`,
      description: 'In-process runner with streaming, tools and resume.',
      capabilities: ['stream', 'tools', 'resume'],
      order: 1,
      pluginId: 'plugin.runners',
      plugin: { installed: true, id: 'plugin.runners', name: 'Runners', enabled: true, error: null },
      health: { state: 'healthy', reasons: [] },
      auth: {
        state: 'authenticated',
        required: [{ provider: 'openai', key: 'OPENAI_API_KEY' }],
        present: ['OPENAI_API_KEY'],
        missing: [],
      },
      registration: { registered: true, registeredAt: '2026-12-14T09:00:00.000Z' },
      assignment: { assigned: true, assignedAt: '2026-12-14T09:05:00.000Z' },
    },
    {
      id: cliId,
      label: `${labelPrefix} CLI Runner`,
      description: 'Delegates each step to a local coding agent CLI.',
      capabilities: ['stream', 'tools'],
      order: 2,
      pluginId: 'plugin.runners',
      plugin: { installed: true, id: 'plugin.runners', name: 'Runners', enabled: false, error: null },
      health: { state: 'degraded', reasons: ['missing credential'] },
      auth: {
        state: 'missing',
        required: [{ provider: 'anthropic', key: 'ANTHROPIC_API_KEY' }],
        present: [],
        missing: ['ANTHROPIC_API_KEY'],
      },
      registration: { registered: false, registeredAt: null },
      assignment: { assigned: false, assignedAt: null },
    },
  ];
  const snapshot: HarnessRunnerCatalogView = {
    catalogRevision: 4,
    assignedRunnerId: nativeId,
    runners,
  };
  return {
    catalog,
    runners: [],
    snapshot,
    loading: false,
    error: null,
    pending: null,
  };
}

function memorySkillsPreset(kind: 'ops' | 'hr'): HarnessStoryPreset['memorySkills'] {
  const labelPrefix = kind === 'ops' ? 'Ops' : 'HR';
  const searchName = `${kind}-runbook-search`;
  const policyName = `${kind}-policy-lookup`;
  const skills: HarnessMemorySkillView[] = [
    {
      id: `memory-${searchName}`,
      name: searchName,
      layer: 'project',
      source: 'project',
      root: 'builtin',
      scope: `Search ${labelPrefix.toLowerCase()} runbooks`,
      outOfScope: ['secrets', 'customer data'],
      evolutionDisabled: false,
      version: 3,
      linkCount: 2,
      evalCaseCount: 4,
      updatedAt: STORY_NOW - HOUR,
    },
    {
      id: `memory-${policyName}`,
      name: policyName,
      layer: 'cross-session',
      source: 'user',
      root: 'custom',
      scope: `Answer ${labelPrefix.toLowerCase()} policy questions with citations`,
      outOfScope: ['legal advice'],
      evolutionDisabled: true,
      version: 2,
      linkCount: 2,
      evalCaseCount: 2,
      updatedAt: STORY_NOW - 2 * HOUR,
    },
    {
      id: `memory-${kind}-tone-guide`,
      name: `${kind}-tone-guide`,
      layer: 'project',
      source: 'project',
      root: 'builtin',
      scope: `Match the ${labelPrefix.toLowerCase()} reply tone`,
      outOfScope: [],
      evolutionDisabled: false,
      version: 1,
      linkCount: 1,
      evalCaseCount: 0,
      updatedAt: STORY_NOW - 3 * HOUR,
    },
  ];
  const links: HarnessMemoryDiscoveryLink[] = [
    {
      id: `${kind}-link-1`,
      skill: searchName,
      path: `memory://project/${searchName}`,
      root: 'builtin',
      writable: true,
    },
    {
      id: `${kind}-link-2`,
      skill: searchName,
      path: `/skills/${searchName}/SKILL.md`,
      root: 'builtin',
      writable: true,
    },
    {
      id: `${kind}-link-3`,
      skill: policyName,
      path: `/custom/${policyName}/SKILL.md`,
      root: 'custom',
      writable: true,
    },
    {
      id: `${kind}-link-4`,
      skill: policyName,
      path: `/read-only/${policyName}.md`,
      root: 'user',
      writable: false,
    },
  ];
  const settings: HarnessMemorySkillSettings = {
    customRoot: `/srv/harness/${kind}-skills`,
    customLinks: [`/srv/harness/${kind}-links`],
    evolutionEnabled: kind === 'ops',
    dedupedRoots: [`/srv/harness/${kind}-skills`],
  };
  const history: HarnessMemoryHistoryEntry[] = [
    {
      id: `${kind}-hist-1`,
      op: 'rename',
      targetName: searchName,
      sourceNames: [],
      at: STORY_NOW - HOUR,
      reversible: true,
      actor: 'operator',
    },
    {
      id: `${kind}-hist-2`,
      op: 'merge',
      targetName: policyName,
      sourceNames: [`${kind}-policy-faq`],
      at: STORY_NOW - 2 * DAY,
      reversible: false,
    },
  ];
  return {
    available: true,
    skills,
    links,
    settings,
    history,
    busy: false,
    error: null,
  };
}

function commandPalettePreset(kind: 'ops' | 'hr'): HarnessStoryPreset['commandPalette'] {
  const labelPrefix = kind === 'ops' ? 'Ops' : 'HR';
  const commands: HarnessCommand[] = [
    {
      id: `${kind}.new-session`,
      label: `New ${labelPrefix} session`,
      category: 'action',
      keywords: ['chat', 'start'],
      shortcut: 'Mod+N',
    },
    {
      id: 'harness.board',
      label: 'Open board',
      category: 'navigation',
      keywords: ['tasks', 'kanban'],
      shortcut: 'G B',
    },
    {
      id: `${kind}.run-triage`,
      label: kind === 'ops' ? 'Run ticket triage' : 'Run onboarding review',
      category: 'plugin',
      keywords: ['agent', 'workflow'],
    },
    {
      id: 'harness.settings',
      label: 'Open settings',
      category: 'settings',
      keywords: ['preferences'],
      shortcut: 'Mod+,',
    },
    {
      id: `${kind}.legacy-import`,
      label: kind === 'ops' ? 'Import legacy tickets' : 'Import legacy candidates',
      category: 'action',
      keywords: ['legacy'],
      disabled: true,
    },
  ];
  return {
    commands,
    label: `${labelPrefix} command palette`,
    placeholder: `Search ${labelPrefix.toLowerCase()} commands`,
    emptyLabel: 'No matching commands',
  };
}

/**
 * @description Typed inputs for the cost-attribution budget meter.
 * @summary Mirrors the local `Budget` shape `HarnessCostAttributionPage` accepts.
 * @interface HarnessStoryCostBudget
 * @memberOf module:stories/utils/harness-story-data
 */
export interface HarnessStoryCostBudget {
  currency: string;
  limit: number;
  spent: number;
}

/**
 * @description Input presets for the pure harness stories of one scenario (`ops` or `hr`).
 * @summary Grouped by story family; each group carries the exact input names its component
 * exposes, so a story spreads `preset.<family>` into `args` directly. The eval group has one
 * entry per eval component (`promptEval`, `evals`, `evalRun`, `evalResults`), and the provider
 * group has `page` and `manager` entries for providers page/manager stories.
 * @interface HarnessStoryPreset
 * @memberOf module:stories/utils/harness-story-data
 */
export interface HarnessStoryPreset {
  eval: {
    promptEval: {
      title: string;
      basePrompt: string;
      variants: EvalVariantInput[];
      modelIds: string[];
      selectedModels: string[];
      datasetLabel: string;
      gradersLabel: string;
      entryLabel: string | null;
      results: EvalVariantResult[];
      caseDetail: PromptEvalCaseDetail | null;
      running: boolean;
      error: string | null;
    };
    evals: {
      suites: EvalSuiteView[];
      selected: EvalSuiteView;
      runs: EvalRunView[];
      latest: EvalRunView;
      loading: boolean;
      error: string | null;
    };
    evalRun: {
      suite: EvalSuiteView;
      run: EvalRunView;
      results: EvalCaseResultView[];
      loading: boolean;
      error: string | null;
    };
    evalResults: {
      suite: EvalSuiteView;
      run: EvalRunView;
      runs: EvalRunView[];
      results: EvalCaseResultView[];
      comparison: EvalComparisonRow[];
      loading: boolean;
      error: string | null;
    };
  };
  provider: {
    page: {
      catalog: HarnessContributionCatalogLike;
      modelProviders: readonly unknown[];
      budget: HarnessProvidersBudget;
      providerManagement: boolean;
      providerRecords: HarnessProviderView[];
      providerDefault: HarnessProviderDefault;
      providerTestResults: Record<string, HarnessProviderConnectionTestResult>;
      providerBusyId: string | null;
      providerRemoval: null;
      providerSubmitError: string | null;
      providerSubmitSuccess: string | null;
    };
    manager: {
      records: HarnessProviderView[];
      defaultSelection: HarnessProviderDefault;
      testResults: Record<string, HarnessProviderConnectionTestResult>;
      busyId: string | null;
      removal: null;
      submitError: string | null;
      requireCredential: boolean;
      successMessage: string | null;
      autoOpen: boolean;
      initialDraft: HarnessProviderDraft | null;
    };
  };
  usage: {
    rows: HarnessCostRow[];
    catalog: HarnessContributionCatalogLike;
    usageWidgets: HarnessUsageWidget[];
    loading: boolean;
    error: string | null;
  };
  cost: {
    rows: HarnessCostRow[];
    budget: HarnessStoryCostBudget;
    providerLimits: HarnessProviderLimit[];
    guardrails: HarnessBudgetGuardrails | null;
    error: string | null;
    label: string;
  };
  recovery: {
    view: SessionAutoResumeView;
    busy: boolean;
    error: string | null;
  };
  runner: {
    catalog: HarnessContributionCatalogLike;
    runners: readonly unknown[];
    snapshot: HarnessRunnerCatalogView;
    loading: boolean;
    error: string | null;
    pending: null;
  };
  memorySkills: {
    available: boolean;
    skills: HarnessMemorySkillView[];
    links: HarnessMemoryDiscoveryLink[];
    settings: HarnessMemorySkillSettings;
    history: HarnessMemoryHistoryEntry[];
    busy: boolean;
    error: string | null;
  };
  commandPalette: {
    commands: HarnessCommand[];
    label: string;
    placeholder: string;
    emptyLabel: string;
  };
}

function createPreset(kind: 'ops' | 'hr'): HarnessStoryPreset {
  return {
    eval: evalPreset(kind),
    provider: providerPreset(kind),
    usage: usagePreset(kind),
    cost: costPreset(kind),
    recovery: recoveryPreset(kind),
    runner: runnerPreset(kind),
    memorySkills: memorySkillsPreset(kind),
    commandPalette: commandPalettePreset(kind),
  };
}

/**
 * @description Input presets for the `ops` scenario.
 * @summary Operations-flavored eval, provider, usage, cost, recovery, runner, memory-skill and
 * command-palette inputs, ready to spread into story `args`.
 * @type {HarnessStoryPreset}
 * @const ops
 * @memberOf module:stories/utils/harness-story-data
 */
export const ops: HarnessStoryPreset = createPreset('ops');

/**
 * @description Input presets for the `hr` scenario.
 * @summary People-operations-flavored eval, provider, usage, cost, recovery, runner,
 * memory-skill and command-palette inputs, ready to spread into story `args`.
 * @type {HarnessStoryPreset}
 * @const hr
 * @memberOf module:stories/utils/harness-story-data
 */
export const hr: HarnessStoryPreset = createPreset('hr');

/**
 * @description Both scenario presets keyed by name.
 * @summary Convenience map for stories that pick a scenario by name; identical objects to the
 * {@link ops} and {@link hr} exports.
 * @type {{ ops: HarnessStoryPreset; hr: HarnessStoryPreset }}
 * @const harnessStoryPresets
 * @memberOf module:stories/utils/harness-story-data
 */
export const harnessStoryPresets = { ops, hr } as const;

/**
 * @description Deterministic rich `HarnessUiApi` fake built on {@link createHarnessApi}.
 * @summary Overrides the empty default fake with populated board, tasks, graph, projects,
 * workspaces, files, workflows, runs, hierarchies, agents, credentials, integrations, cost rows,
 * sessions and agentic run data, plus eval, provider and memory reads where the API exposes
 * them. Every call returns the same values and synchronous `of(...)` observables; no network or
 * test-framework dependency is involved.
 * @return {HarnessUiApi} The story fake API.
 * @param {Partial<HarnessUiApi>} [overrides={}] - Optional method overrides applied after the
 * rich data, e.g. an API method returning `NEVER` or `throwError(...)` for loading/error stories.
 * @function createHarnessStoryApi
 * @memberOf module:stories/utils/harness-story-data
 */
export function createHarnessStoryApi(overrides: Partial<HarnessUiApi> = {}): HarnessUiApi {
  const base = createHarnessApi();
  const allTasks = [...opsTasks(), ...hrTasks()];
  const allProjects = projects();
  const allWorkspaces = workspaces();
  const allWorkflows = workflows();
  const allRuns = workflowRuns();
  const allHierarchies = agentHierarchies();
  const allCredentials = credentials();
  const allIntegrations = integrations();
  const allCosts = allCostRows();
  const allVersions = workflowVersions();
  const allEvents = workflowRunEvents();

  const findProject = (id: string): ProjectView => allProjects.find((item) => item.id === id) ?? allProjects[0];
  const findWorkflow = (id: string): WorkflowView => allWorkflows.find((item) => item.id === id) ?? allWorkflows[0];
  const findHierarchy = (id: string): AgentHierarchyView =>
    allHierarchies.find((item) => item.id === id) ?? allHierarchies[0];
  const findRun = (id: string): WorkflowRunView => allRuns.find((item) => item.id === id) ?? allRuns[0];

  const rich = {
    board: () => of(boardView(boardColumns(allTasks), boardSourcesValue())),
    boardSources: () => of(boardSourcesValue()),
    boardIntake: (sourceId: string) =>
      of({
        sourceId,
        imported: [
          taskView({
            id: 'task-intake-1',
            title: 'Imported: OPS-501 follow up customer',
            status: 'backlog',
            priority: 'medium',
            projectId: 'project-ops',
            source: 'jira',
            externalId: 'OPS-501',
            order: 9,
          }),
        ],
        skipped: 1,
      }),
    tasks: (query: { status?: string; projectId?: string; parentId?: string; source?: string } = {}) =>
      of(
        allTasks.filter(
          (task) =>
            (!query.status || task.status === query.status) &&
            (!query.projectId || task.projectId === query.projectId) &&
            (!query.parentId || task.parentId === query.parentId) &&
            (!query.source || task.source === query.source)
        )
      ),
    createTask: (body: {
      title: string;
      description?: string;
      projectId?: string;
      parentId?: string;
      priority?: TaskPriority;
      assignee?: string;
      status?: TaskStatus;
      source?: TaskSource;
      externalId?: string;
      branch?: string;
    }) =>
      of(
        taskView({
          id: 'task-created',
          title: body.title,
          description: body.description,
          status: body.status ?? 'backlog',
          priority: body.priority ?? 'medium',
          projectId: body.projectId,
          parentId: body.parentId,
          assignee: body.assignee,
          source: body.source ?? 'local',
          externalId: body.externalId,
          branch: body.branch,
        })
      ),
    updateTask: (
      id: string,
      body: {
        title?: string;
        description?: string;
        priority?: TaskPriority;
        assignee?: string;
        status?: TaskStatus;
        branch?: string;
      }
    ) => {
      const current = allTasks.find((task) => task.id === id) ?? allTasks[0];
      return of({ ...current, ...body });
    },
    transitionTask: (id: string, status: TaskStatus) => {
      const current = allTasks.find((task) => task.id === id) ?? allTasks[0];
      return of({ ...current, status });
    },
    taskRoute: (id: string) => {
      const task = allTasks.find((entry) => entry.id === id) ?? allTasks[0];
      if (task.workflowId) {
        return of({
          task,
          target: 'workflow' as const,
          runStatus: 'succeeded',
        });
      }
      return of({ task, target: null });
    },
    routeTask: (
      id: string,
      body: { target: 'agent' | 'workflow' | 'chat'; agentProfileId?: string; workflowId?: string; sessionId?: string }
    ) =>
      of(
        taskRouteView({
          taskId: id,
          target: body.target,
          agentProfileId: body.agentProfileId,
          workflowId: body.workflowId,
          sessionId: body.sessionId,
          runId: body.target === 'workflow' ? 'run-wf-1' : undefined,
          runStatus: body.target === 'workflow' ? 'running' : undefined,
        })
      ),
    unrouteTask: (id: string) => of(allTasks.find((task) => task.id === id) ?? allTasks[0]),
    decomposeTask: (
      id: string,
      items: { title: string; description?: string; priority?: TaskPriority; assignee?: string }[]
    ) =>
      of(
        items.map((item, index) =>
          taskView({
            id: `${id}-sub-${index + 1}`,
            title: item.title,
            description: item.description,
            status: 'todo',
            priority: item.priority ?? 'medium',
            parentId: id,
            assignee: item.assignee,
            order: index,
          })
        )
      ),
    taskDependencies: (id: string) =>
      of(id === 'task-ops-1' ? allTasks.filter((task) => task.id === 'task-ops-4') : []),
    setTaskDependencies: (_id: string, ids: string[]) =>
      of(allTasks.filter((task) => ids.includes(task.id))),
    graph: () =>
      of(
        graphView({
          nodes: allTasks.slice(0, 6).map((task) => ({
            id: task.id,
            title: task.title,
            status: task.status,
            priority: task.priority,
            assignee: task.assignee,
            parentId: task.parentId,
          })),
          edges: [
            { id: 'edge-1', from: 'task-ops-1', to: 'task-ops-4', kind: 'depends' },
            { id: 'edge-2', from: 'task-ops-2', to: 'task-ops-3', kind: 'depends' },
            { id: 'edge-3', from: 'task-hr-1', to: 'task-hr-5', kind: 'depends' },
            { id: 'edge-4', from: 'task-hr-2', to: 'task-hr-3', kind: 'depends' },
          ],
          order: ['task-ops-1', 'task-ops-4', 'task-ops-2', 'task-ops-3', 'task-hr-1', 'task-hr-5'],
        })
      ),
    validateGraph: () => of({ hasCycle: false, cycle: [] }),
    projects: () => of(allProjects),
    project: (id: string) => of(findProject(id)),
    createProject: (body: { name: string; key: string; description?: string; workspaceId?: string; defaultBranch?: string; visibility?: ProjectView['visibility'] }) =>
      of(
        projectView({
          id: 'project-created',
          name: body.name,
          key: body.key,
          description: body.description,
          workspaceId: body.workspaceId,
          defaultBranch: body.defaultBranch,
          visibility: body.visibility ?? 'team',
        })
      ),
    updateProject: (
      id: string,
      body: { name?: string; key?: string; description?: string; workspaceId?: string; defaultBranch?: string; visibility?: ProjectView['visibility'] }
    ) => of({ ...findProject(id), ...body }),
    assignProjectWorkspace: (projectId: string, workspaceId: string) =>
      of({ ...findProject(projectId), workspaceId }),
    clearProjectWorkspace: (projectId: string) => of(withoutWorkspace(findProject(projectId))),
    workspaceProjects: (workspaceId: string) => of(allProjects.filter((item) => item.workspaceId === workspaceId)),
    assignWorkspaceProject: (workspaceId: string, projectId: string) =>
      of({ ...findProject(projectId), workspaceId }),
    unassignWorkspaceProject: (_workspaceId: string, projectId: string) =>
      of(withoutWorkspace(findProject(projectId))),
    workspaces: () => of([...allWorkspaces]),
    createWorkspace: (body: { path: string; title?: string }) => {
      const path = body.path || '/workspaces/new';
      const title = body.title?.trim() || path.split('/').filter(Boolean).pop() || 'Workspace';
      const created = workspaceView({
        workspaceId: `ws-created-${allWorkspaces.length + 1}`,
        path,
        title,
        createdAt: new Date(STORY_NOW).toISOString(),
        updatedAt: new Date(STORY_NOW).toISOString(),
      });
      allWorkspaces.push(created);
      return of({ workspace: created, created: true });
    },
    workspacePickerList: (path?: string) =>
      of({
        path: path ?? '/workspaces',
        entries: [
          { name: 'ops-hub', type: 'directory' as const },
          { name: 'hr-desk', type: 'directory' as const },
          { name: 'README.md', type: 'file' as const },
        ],
        truncated: false,
      }),
    workspacePickerCreate: (path: string, name: string) => of(`${path.replace(/\/+$/, '')}/${name}`),
    workspaceFileMeta: (_workspaceId: string, query: { path?: string } = {}) => {
      const path = query.path && query.path.length ? query.path : 'README.md';
      const directory = Object.values(WORKSPACE_DIRECTORIES)
        .flat()
        .some((entry) => entry.path === path && entry.type === 'directory');
      const text = WORKSPACE_FILES[path] ?? '';
      return of({
        path,
        type: directory ? ('directory' as const) : ('file' as const),
        size: text.length,
        mtimeMs: STORY_NOW - HOUR,
      });
    },
    workspaceFileBlob: () => of(new Blob(['stub'], { type: 'text/plain' })),
    workspaceFiles: (_workspaceId: string, query: { path?: string; depth?: number } = {}) =>
      of(workspaceDirectory(query.path)),
    workspaceFile: (_workspaceId: string, query: { path?: string; offset?: number; limit?: number } = {}) =>
      of(workspaceFileText(query.path)),
    archiveWorkspaceSession: (sessionId: string) =>
      of({ archivedSessionIds: ['session-ops-9', sessionId] }),
    unarchiveWorkspaceSession: () => of({ archivedSessionIds: [] }),
    credentials: (scope: BindingScopeSelector = {}) => {
      if (scope.projectId) {
        return of(allCredentials.filter((item) => item.scopeType === 'project' && item.scopeId === scope.projectId));
      }
      if (scope.workspaceId) {
        return of(allCredentials.filter((item) => item.scopeType === 'workspace' && item.scopeId === scope.workspaceId));
      }
      return of(allCredentials.filter((item) => item.scopeType === 'organization'));
    },
    createCredential: (scope: BindingScopeSelector, body: { key: string; secretRef: string; provider?: string; description?: string; organizationId?: string }) =>
      of(
        credentialBindingView({
          id: 'cred-created',
          key: body.key,
          scopeType: scope.projectId ? 'project' : scope.workspaceId ? 'workspace' : 'organization',
          scopeId: scope.projectId ?? scope.workspaceId ?? scope.organizationId ?? 'organization',
          organizationId: scope.organizationId ?? body.organizationId ?? 'organization',
          secretRef: body.secretRef,
          provider: body.provider,
          description: body.description,
        })
      ),
    updateCredential: (id: string, body: { key?: string; secretRef?: string; provider?: string; description?: string }) => {
      const current = allCredentials.find((item) => item.id === id) ?? allCredentials[0];
      return of({ ...current, ...body });
    },
    effectiveCredential: (scope: BindingScopeSelector, key: string) => {
      const direct = allCredentials.find(
        (item) =>
          item.key === key &&
          ((scope.projectId && item.scopeType === 'project' && item.scopeId === scope.projectId) ||
            (scope.workspaceId && item.scopeType === 'workspace' && item.scopeId === scope.workspaceId))
      );
      const binding = direct ?? allCredentials.find((item) => item.key === key) ?? allCredentials[0];
      return of({
        binding,
        effectiveScope: binding.scopeType,
        sourceId: binding.scopeId,
      });
    },
    integrations: (scope: BindingScopeSelector = {}) => {
      if (scope.projectId) {
        return of(allIntegrations.filter((item) => item.scopeType === 'project' && item.scopeId === scope.projectId));
      }
      if (scope.workspaceId) {
        return of(
          allIntegrations.filter((item) => item.scopeType === 'workspace' && item.scopeId === scope.workspaceId)
        );
      }
      return of(allIntegrations.filter((item) => item.scopeType === 'organization'));
    },
    createIntegration: (
      scope: BindingScopeSelector,
      body: { provider: string; config?: Record<string, unknown>; credentialBindingId?: string; description?: string; enabled?: boolean; organizationId?: string }
    ) =>
      of(
        integrationBindingView({
          id: 'int-created',
          provider: body.provider,
          scopeType: scope.projectId ? 'project' : scope.workspaceId ? 'workspace' : 'organization',
          scopeId: scope.projectId ?? scope.workspaceId ?? scope.organizationId ?? 'organization',
          organizationId: scope.organizationId ?? body.organizationId ?? 'organization',
          config: body.config,
          credentialBindingId: body.credentialBindingId,
          description: body.description,
          enabled: body.enabled ?? true,
        })
      ),
    updateIntegration: (
      id: string,
      body: { provider?: string; config?: Record<string, unknown>; credentialBindingId?: string; description?: string; enabled?: boolean }
    ) => {
      const current = allIntegrations.find((item) => item.id === id) ?? allIntegrations[0];
      return of({ ...current, ...body });
    },
    effectiveIntegration: (scope: BindingScopeSelector, provider: string) => {
      const direct = allIntegrations.find(
        (item) =>
          item.provider === provider &&
          ((scope.projectId && item.scopeType === 'project' && item.scopeId === scope.projectId) ||
            (scope.workspaceId && item.scopeType === 'workspace' && item.scopeId === scope.workspaceId))
      );
      const binding = direct ?? allIntegrations.find((item) => item.provider === provider) ?? allIntegrations[0];
      const credential =
        allCredentials.find((item) => item.id === binding.credentialBindingId) ??
        allCredentials.find((item) => item.provider === binding.provider);
      return of({
        binding,
        effectiveScope: binding.scopeType,
        sourceId: binding.scopeId,
        credential,
      });
    },
    agents: () => of([...Agents]),
    agent: (id: string) => of(Agents.find((item) => item.id === id) ?? Agents[0]),
    createAgent: (body: { name?: string; description?: string; persona?: string; provider?: string; model?: string; cheapModel?: string; fallbackModel?: string; tools?: string[]; memory?: string; handoff?: string }) =>
      of(
        agentProfileView({
          ...body,
          id: 'agent-created',
          name: body.name ?? 'New agent',
        })
      ),
    updateAgent: (id: string, body: { name?: string; description?: string; persona?: string; provider?: string; model?: string; cheapModel?: string; fallbackModel?: string; tools?: string[]; memory?: string; handoff?: string }) => {
      const current = Agents.find((item) => item.id === id) ?? Agents[0];
      return of({ ...current, ...body });
    },
    publishAgent: (id: string) => {
      const current = Agents.find((item) => item.id === id) ?? Agents[0];
      return of({
        id: `${id}:v${current.revision + 1}`,
        agentProfileId: id,
        revision: current.revision + 1,
        contentHash: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
        snapshot: {
          name: current.name,
          persona: current.persona,
          provider: current.provider,
          model: current.model,
          cheapModel: current.cheapModel,
          fallbackModel: current.fallbackModel,
          tools: current.tools,
          memory: current.memory,
          handoff: current.handoff,
        },
        createdAt: STORY_NOW,
      });
    },
    agentVersions: (id: string) => {
      const current = Agents.find((item) => item.id === id) ?? Agents[0];
      return of([
        {
          id: `${id}:v${current.revision}`,
          agentProfileId: id,
          revision: current.revision,
          contentHash: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
          snapshot: {
            name: current.name,
            persona: current.persona,
            provider: current.provider,
            model: current.model,
            tools: current.tools,
          },
          createdAt: STORY_NOW - HOUR,
        },
      ]);
    },
    testAgent: (id: string) =>
      of({
        agentProfileId: id,
        provider: 'openai',
        model: 'gpt-5-mini',
        output: 'Ticket classified as billing (duplicate charge).',
        inputTokens: 64,
        outputTokens: 18,
        totalCost: 0.002,
        currency: 'USD',
      }),
    workflows: (projectId?: string | null) =>
      of(projectId ? allWorkflows.filter((item) => item.projectId === projectId) : allWorkflows),
    workflow: (id: string) => of(findWorkflow(id)),
    createWorkflow: (body: { name: string; description?: string; projectId?: string; document: WorkflowDocument }) => {
      const mix = workflowMix(body.document.nodes);
      return of(
        workflowView({
          id: 'wf-created',
          name: body.name,
          description: body.description,
          projectId: body.projectId,
          document: body.document,
          mix,
          badge: mix.badge,
        })
      );
    },
    updateWorkflow: (id: string, body: { name?: string; description?: string; document?: WorkflowDocument }) => {
      const current = findWorkflow(id);
      const document = body.document ?? current.document;
      const mix = workflowMix(document.nodes);
      return of({ ...current, ...body, document, mix, badge: mix.badge });
    },
    validateWorkflowDocument: (document: WorkflowDocument) => {
      const issues = document.nodes.length
        ? []
        : [{ code: 'EMPTY_WORKFLOW', message: 'Workflow has no blocks.' }];
      return of(workflowValidation({ valid: issues.length === 0, issues }));
    },
    publishWorkflow: (id: string) => {
      const current = findWorkflow(id);
      return of(
        workflowVersion({
          id: `${id}:v${current.revision + 1}`,
          workflowId: id,
          revision: current.revision + 1,
          document: current.document,
          mix: current.mix,
          badge: current.badge,
        })
      );
    },
    workflowVersions: (id: string) => of(allVersions.filter((item) => item.workflowId === (id || 'wf-ops-digest'))),
    runWorkflow: (id: string) => of(allRuns.find((item) => item.workflowId === id) ?? allRuns[0]),
    workflowRuns: (id: string) => of(allRuns.filter((item) => item.workflowId === id)),
    workflowRun: (id: string) => of(findRun(id)),
    workflowRunEvents: () => of(allEvents),
    startAgenticRun: (body: { rootAgentId: string; prompt: string; hierarchyId?: string; label?: string }) =>
      of(agenticRunValue(body.rootAgentId, body.hierarchyId, body.label)),
    agenticRun: () => of(agenticRunValue('ops-orchestrator', 'hierarchy-ops', 'Operations triage')),
    cancelAgenticRun: (runId: string) => of({ runId, cancelled: true }),
    sessions: () =>
      of([
        sessionSummary({
          sessionId: 'session-ops-1',
          title: 'Ticket triage run',
          model: 'gpt-5',
          status: 'running',
          createdAt: STORY_NOW - 2 * HOUR,
          updatedAt: STORY_NOW - 5 * 60_000,
        }),
        sessionSummary({
          sessionId: 'session-ops-2',
          title: 'Weekly digest review',
          model: 'claude-sonnet-4.5',
          status: 'waiting',
          createdAt: STORY_NOW - 3 * HOUR,
          updatedAt: STORY_NOW - 20 * 60_000,
        }),
        sessionSummary({
          sessionId: 'session-hr-1',
          title: 'Onboarding checklist run',
          model: 'claude-sonnet-4.5',
          status: 'running',
          createdAt: STORY_NOW - 90 * 60_000,
          updatedAt: STORY_NOW - 8 * 60_000,
        }),
      ]),
    sessionEvents: (sessionId: string) =>
      of([
        agenticSessionEvent({
          id: `${sessionId}:1`,
          sessionId,
          seq: 1,
          type: 'user/message',
          payload: { content: 'Classify the open tickets for this week.' },
        }),
        agenticSessionEvent({
          id: `${sessionId}:2`,
          sessionId,
          seq: 2,
          type: 'assistant/message',
          payload: { message: { content: 'I routed three tickets and flagged one duplicate charge.' } },
          ts: STORY_NOW - HOUR,
        }),
      ]),
    aiCostRows: (sessionId?: string | null) =>
      of(sessionId ? allCosts.filter((row) => row.sessionId === sessionId) : allCosts),
    providerRecords: () => of([...ops.provider.page.providerRecords, ...hr.provider.page.providerRecords]),
    providerDefault: () => of(ops.provider.page.providerDefault),
    aiProviders: () => of(ops.provider.page.catalog),
    aiRouting: () =>
      of({
        default: { provider: 'openai', model: 'gpt-5' },
        fallback: { provider: 'anthropic', model: 'claude-haiku-4.5' },
      }),
    hierarchies: () => of([...allHierarchies]),
    hierarchy: (id: string) => of(findHierarchy(id)),
    createHierarchy: (body: {
      name: string;
      description?: string;
      rootAgentId: string;
      maxDepth?: number;
      maxNodes?: number;
    }) => {
      const id = `hierarchy-created-${allHierarchies.length + 1}`;
      const created = agentHierarchyView({
        id,
        name: body.name,
        description: body.description,
        rootAgentId: body.rootAgentId,
        maxDepth: body.maxDepth ?? 3,
        maxNodes: body.maxNodes ?? 32,
        revision: 1,
        createdAt: STORY_NOW,
        updatedAt: STORY_NOW,
        nodes: [
          agentHierarchyNodeView({
            id: `${id}-root`,
            hierarchyId: id,
            agentProfileId: body.rootAgentId,
            depth: 0,
            order: 0,
          }),
        ],
      });
      allHierarchies.push(created);
      return of(created);
    },
    updateHierarchy: (
      id: string,
      body: { name?: string; description?: string; rootAgentId?: string; maxDepth?: number; maxNodes?: number }
    ) => {
      const current = findHierarchy(id);
      const updated = { ...current, ...body };
      const index = allHierarchies.findIndex((item) => item.id === current.id);
      if (index >= 0) allHierarchies[index] = updated;
      return of(updated);
    },
    deleteHierarchy: (id: string) => {
      const index = allHierarchies.findIndex((item) => item.id === id);
      if (index >= 0) allHierarchies.splice(index, 1);
      return of({ id, removed: true });
    },
    resolveHierarchy: (id: string) => {
      const hierarchy = findHierarchy(id);
      const root = Agents.find((item) => item.id === hierarchy.rootAgentId) ?? Agents[0];
      const children = hierarchy.nodes
        .filter((node) => node.parentNodeId)
        .map((node) => {
          const agent = Agents.find((item) => item.id === node.agentProfileId) ?? root;
          return resolvedHierarchyNode({
            nodeId: node.id,
            agentProfileId: node.agentProfileId,
            name: agent.name,
            description: agent.description,
            persona: agent.persona,
            provider: agent.provider,
            model: agent.model,
            cheapModel: agent.cheapModel,
            fallbackModel: agent.fallbackModel,
            tools: agent.tools,
            memory: agent.memory,
            handoff: agent.handoff,
            instructions: node.instructions,
            label: node.label,
            depth: node.depth,
            order: node.order,
          });
        });
      return of(
        resolvedAgentHierarchy({
          hierarchyId: hierarchy.id,
          name: hierarchy.name,
          rootAgentId: hierarchy.rootAgentId,
          maxDepth: hierarchy.maxDepth,
          maxNodes: hierarchy.maxNodes,
          namespace: hierarchy.namespace,
          ownerId: hierarchy.ownerId,
          root: resolvedHierarchyNode({
            nodeId: `${hierarchy.id}-root`,
            agentProfileId: root.id,
            name: root.name,
            description: root.description,
            persona: root.persona,
            provider: root.provider,
            model: root.model,
            cheapModel: root.cheapModel,
            fallbackModel: root.fallbackModel,
            tools: root.tools,
            memory: root.memory,
            handoff: root.handoff,
            label: hierarchy.nodes[0]?.label,
            depth: 0,
            order: 0,
            children,
          }),
        })
      );
    },
    addHierarchyNode: (id: string) => of(findHierarchy(id)),
    updateHierarchyNode: (id: string) => of(findHierarchy(id)),
    removeHierarchyNode: (id: string) => of(findHierarchy(id)),
    reorderHierarchyNodes: (id: string) => of(findHierarchy(id)),
    evalSuites: () => of([...ops.eval.evals.suites, ...hr.eval.evals.suites]),
    evalSuite: (id: string) =>
      of(
        [...ops.eval.evals.suites, ...hr.eval.evals.suites].find((suite) => suite.id === id) ??
          ops.eval.evals.suites[0]
      ),
    evalRuns: (suiteId: string) => {
      const isHr = suiteId.includes('hr');
      return of(isHr ? hr.eval.evals.runs : ops.eval.evals.runs);
    },
    evalCases: (suiteId: string) =>
      of(
        [...ops.eval.evalResults.results, ...hr.eval.evalResults.results].map(
          (result): EvalCaseView => ({
            id: `case-${result.caseId}`,
            suiteId,
            datasetRevision: 'rev-3',
            order: 0,
            input: result.input,
            expected: result.expected,
            output: result.output,
            createdAt: STORY_NOW - 5 * DAY,
          })
        )
      ),
    evalRun: (runId: string) => {
      const isHr = runId.includes('hr');
      const preset = isHr ? hr.eval : ops.eval;
      return of(preset.evals.runs.find((run) => run.id === runId) ?? preset.evals.latest);
    },
    evalRunResults: (runId: string) => {
      const isHr = runId.includes('hr');
      return of(isHr ? hr.eval.evalResults.results : ops.eval.evalResults.results);
    },
    comparePromptVariants: () => of(ops.eval.promptEval.results),
    memorySkills: () => of([...ops.memorySkills.skills, ...hr.memorySkills.skills]),
    memorySkillLinks: () => of([...ops.memorySkills.links, ...hr.memorySkills.links]),
    memorySkillHistory: () => of([...ops.memorySkills.history, ...hr.memorySkills.history]),
    memorySkillSettings: () => of(ops.memorySkills.settings),
  };

  return { ...base, ...rich, ...overrides } as unknown as HarnessUiApi;
}

/**
 * @description Reads the first value of a synchronous story observable.
 * @summary Story fixtures return synchronous `of(...)` observables; this helper extracts their
 * value so story `args` or derived fixtures can reuse the shared fake data without subscribing in
 * a component.
 * @param {Observable<T>} source - Synchronous observable to read.
 * @return {T} The first emitted value.
 * @function harnessStoryValue
 * @memberOf module:stories/utils/harness-story-data
 */
export function harnessStoryValue<T>(source: Observable<T>): T {
  let value!: T;
  source.subscribe((next) => {
    value = next;
  });
  return value;
}

function boardSourcesValue(): BoardSourceDescriptor[] {
  return [
    { id: 'jira', title: 'Jira', provider: 'jira', pluginId: 'plugin.jira' },
    { id: 'github', title: 'GitHub Issues', provider: 'github', pluginId: 'plugin.github' },
  ];
}

function agenticRunValue(rootAgentId: string, hierarchyId?: string, label?: string): AgenticRunView {
  const rootSessionId = rootAgentId.startsWith('hr') ? 'session-hr-1' : 'session-ops-1';
  const childSessionId = `${rootSessionId}-child-1`;
  return agenticRunView({
    runId: 'run-agentic-1',
    rootSessionId,
    rootAgentId,
    hierarchyId,
    status: 'running',
    usage: { inputTokens: 1240, outputTokens: 480, totalTokens: 1720 },
    budget: {
      maxDepth: 3,
      maxChildren: 5,
      maxSteps: 20,
      maxTokens: 100_000,
      maxOutputTokensPerCall: 4096,
    },
    sessions: [
      {
        sessionId: rootSessionId,
        parentSessionId: null,
        agentId: rootAgentId,
        label: label ?? 'Orchestrator',
        depth: 0,
      },
      {
        sessionId: childSessionId,
        parentSessionId: rootSessionId,
        agentId: rootAgentId.startsWith('hr') ? 'hr-recruiter' : 'ops-triage',
        label: rootAgentId.startsWith('hr') ? 'Recruiting specialist' : 'Triage specialist',
        depth: 1,
      },
    ],
    budgetExceeded: false,
    createdAt: STORY_NOW - 10 * 60_000,
    updatedAt: STORY_NOW - 30_000,
  });
}

/**
 * @description Storybook provider list for a harness component mounted with a fake API.
 * @summary Provides the supplied fake {@link HarnessUiApi} together with a routeless
 * `ActivatedRoute` stand-in (param/query maps, no real navigation) for the services harness
 * pages inject. Translation and other global Storybook providers stay in `.storybook/preview.ts`.
 * @param {HarnessUiApi} api The fake API returned by {@link createHarnessStoryApi}.
 * @return {Provider[]} The provider array to pass to `getStoryMeta` or `TestBed`.
 * @function harnessStoryProviders
 * @memberOf module:stories/utils/harness-story-data
 */
export function harnessStoryProviders(api: HarnessUiApi): Provider[] {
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
  ];
}
