/**
 * @module app/pages/harness/harness-demo-api
 * @description Deterministic in-memory `HarnessUiApi` backing the `/harness` demo pages.
 * @summary Builds on the framework-agnostic `createHarnessApi` fake and the fixture builders from
 * `src/harness-ui/testing/harness-fixtures.ts` (never vitest or a test adapter), adding rich board,
 * workflow, hierarchy and workspace data. Stateful actions (`boardIntake`, `addHierarchyNode`,
 * `reorderHierarchyNodes`, `createWorkspace`) update this module's per-instance data so the hosted
 * components render their results; no network request leaves the page.
 */
import { of, throwError } from 'rxjs';
import type { HarnessUiApi } from '../../../harness-ui/api/harness-api.service';
import type {
  AddAgentHierarchyNodeRequest,
  AgentHierarchyNodeView,
  AgentHierarchyView,
  AgentProfileView,
  BoardColumnView,
  BoardSourceDescriptor,
  BoardView,
  CreateAgentHierarchyRequest,
  CreateWorkflowRequest,
  ProjectView,
  ReorderAgentHierarchyRequest,
  ResolvedAgentHierarchy,
  ResolvedAgentHierarchyNode,
  RouteTaskRequest,
  RunWorkflowRequest,
  TaskStatus,
  TaskView,
  UpdateAgentHierarchyNodeRequest,
  UpdateAgentHierarchyRequest,
  UpdateWorkflowRequest,
  WorkflowBlock,
  WorkflowDocument,
  WorkflowRunEvent,
  WorkflowRunView,
  WorkflowVersionView,
  WorkflowView,
  WorkspaceDirectoryEntry,
  WorkspaceDirectoryResult,
  WorkspaceFileText,
  WorkspaceView,
} from '../../../harness-ui/api/types';
import {
  agentHierarchyNodeView,
  agentHierarchyView,
  agentProfileView,
  boardColumn,
  boardView,
  blockMix,
  createHarnessApi,
  directoryResult,
  fileText,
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
} from '../../../harness-ui/testing/harness-fixtures';

const DEMO_NOW = 1_700_000_000_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

/** Agent profile id that the fake rejects with a 422 validation issue when added as a node. */
export const HARNESS_DEMO_OVERFLOW_AGENT = 'ops-overflow';

/**
 * Agent profiles shared by the workflow, hierarchy and board demo pages.
 * @return {AgentProfileView[]} Deterministic agent profiles.
 */
function demoAgents(): AgentProfileView[] {
  return [
    agentProfileView({
      id: 'ops-orchestrator',
      name: 'Ops Orchestrator',
      description: 'Coordinates operations work and delegates to specialists.',
      persona: 'You coordinate operations work and delegate to specialist agents.',
      provider: 'openai',
      model: 'gpt-5',
      tools: ['board', 'task-decompose'],
      revision: 2,
      createdAt: DEMO_NOW - 20 * DAY,
      updatedAt: DEMO_NOW - HOUR,
    }),
    agentProfileView({
      id: 'ops-triage',
      name: 'Ops Triage',
      description: 'Classifies inbound support tickets.',
      persona: 'You classify support tickets before delegating.',
      provider: 'openai',
      model: 'gpt-5-mini',
      tools: ['board'],
      revision: 1,
      createdAt: DEMO_NOW - 18 * DAY,
      updatedAt: DEMO_NOW - 2 * HOUR,
    }),
    agentProfileView({
      id: 'ops-analyst',
      name: 'Ops Analyst',
      description: 'Summarizes weekly digests and cost anomalies.',
      persona: 'You summarize operational data and flag anomalies.',
      provider: 'anthropic',
      model: 'claude-sonnet-4.5',
      tools: ['board'],
      revision: 1,
      createdAt: DEMO_NOW - 15 * DAY,
      updatedAt: DEMO_NOW - 3 * HOUR,
    }),
    agentProfileView({
      id: HARNESS_DEMO_OVERFLOW_AGENT,
      name: 'Overflow Specialist',
      description: 'Exceeds the demo hierarchy node budget when added.',
      persona: 'You overflow the demo hierarchy limits.',
      provider: 'anthropic',
      model: 'claude-haiku-4.5',
      tools: [],
      revision: 1,
      createdAt: DEMO_NOW - 10 * DAY,
      updatedAt: DEMO_NOW - 4 * HOUR,
    }),
    agentProfileView({
      id: 'hr-orchestrator',
      name: 'HR Orchestrator',
      description: 'Coordinates people operations workflows.',
      persona: 'You coordinate people operations work.',
      provider: 'anthropic',
      model: 'claude-sonnet-4.5',
      tools: ['policy-search'],
      revision: 1,
      createdAt: DEMO_NOW - 12 * DAY,
      updatedAt: DEMO_NOW - 5 * HOUR,
    }),
    agentProfileView({
      id: 'hr-recruiter',
      name: 'HR Recruiter',
      description: 'Runs recruiting tasks.',
      persona: 'You run recruiting tasks.',
      provider: 'anthropic',
      model: 'claude-haiku-4.5',
      tools: ['policy-search'],
      revision: 1,
      createdAt: DEMO_NOW - 9 * DAY,
      updatedAt: DEMO_NOW - 6 * HOUR,
    }),
    agentProfileView({
      id: 'hr-benefits',
      name: 'HR Benefits',
      description: 'Answers benefits questions.',
      persona: 'You answer benefits questions.',
      provider: 'anthropic',
      model: 'claude-haiku-4.5',
      tools: ['policy-search'],
      revision: 1,
      createdAt: DEMO_NOW - 8 * DAY,
      updatedAt: DEMO_NOW - 7 * HOUR,
    }),
  ];
}

function demoProjects(): ProjectView[] {
  return [
    projectView({
      id: 'project-ops',
      name: 'Operations Hub',
      key: 'OPS',
      description: 'Daily operations, incidents and support triage.',
      workspaceId: 'ws-ops',
      defaultBranch: 'main',
      visibility: 'team',
      createdAt: DEMO_NOW - 30 * DAY,
      updatedAt: DEMO_NOW - HOUR,
    }),
    projectView({
      id: 'project-hr',
      name: 'People Operations',
      key: 'HR',
      description: 'Hiring, onboarding and benefits workflows.',
      workspaceId: 'ws-hr',
      defaultBranch: 'develop',
      visibility: 'private',
      createdAt: DEMO_NOW - 20 * DAY,
      updatedAt: DEMO_NOW - 2 * HOUR,
    }),
    projectView({
      id: 'project-shared',
      name: 'Shared Platform',
      key: 'SHR',
      description: 'Cross-team automations and shared agent profiles.',
      defaultBranch: 'main',
      visibility: 'public',
      createdAt: DEMO_NOW - 45 * DAY,
      updatedAt: DEMO_NOW - 6 * HOUR,
    }),
  ];
}

function boardSources(): BoardSourceDescriptor[] {
  return [
    { id: 'jira', title: 'Jira', provider: 'jira', pluginId: 'plugin.jira' },
    { id: 'github', title: 'GitHub Issues', provider: 'github', pluginId: 'plugin.github' },
  ];
}

function boardTasks(): TaskView[] {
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
      createdAt: DEMO_NOW - DAY,
      updatedAt: DEMO_NOW - HOUR,
    }),
    taskView({
      id: 'task-ops-1-a',
      title: 'Route billing tickets',
      status: 'done',
      priority: 'medium',
      projectId: 'project-ops',
      parentId: 'task-ops-1',
      order: 0,
      createdAt: DEMO_NOW - DAY,
      updatedAt: DEMO_NOW - 6 * HOUR,
    }),
    taskView({
      id: 'task-ops-1-b',
      title: 'Route shipping tickets',
      status: 'todo',
      priority: 'medium',
      projectId: 'project-ops',
      parentId: 'task-ops-1',
      order: 1,
      createdAt: DEMO_NOW - DAY,
      updatedAt: DEMO_NOW - 5 * HOUR,
    }),
    taskView({
      id: 'task-ops-2',
      title: 'Summarize weekly incident digest',
      description: 'Collect the week’s open tickets and produce the digest.',
      status: 'in_progress',
      priority: 'medium',
      projectId: 'project-ops',
      agentProfileId: 'ops-orchestrator',
      workflowId: 'wf-ops-digest',
      runId: 'run-wf-1',
      order: 1,
      createdAt: DEMO_NOW - DAY,
      updatedAt: DEMO_NOW - 30 * 60_000,
    }),
    taskView({
      id: 'task-ops-3',
      title: 'Approve refund exception',
      description: 'Review the exception requested for order 4821.',
      status: 'in_review',
      priority: 'critical',
      projectId: 'project-ops',
      agentProfileId: 'ops-analyst',
      order: 2,
      createdAt: DEMO_NOW - 8 * HOUR,
      updatedAt: DEMO_NOW - 2 * HOUR,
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
      createdAt: DEMO_NOW - 3 * DAY,
      updatedAt: DEMO_NOW - DAY,
    }),
    taskView({
      id: 'task-ops-5',
      title: 'Archive legacy runbooks',
      status: 'backlog',
      priority: 'low',
      projectId: 'project-ops',
      order: 4,
      createdAt: DEMO_NOW - 4 * DAY,
      updatedAt: DEMO_NOW - 4 * DAY,
    }),
    taskView({
      id: 'task-ops-6',
      title: 'Confirm payroll coverage window',
      status: 'blocked',
      priority: 'high',
      projectId: 'project-ops',
      order: 5,
      createdAt: DEMO_NOW - 2 * DAY,
      updatedAt: DEMO_NOW - 3 * HOUR,
    }),
  ];
}

function tasksByStatus(tasks: readonly TaskView[]): BoardColumnView[] {
  const columns: Array<[string, string, TaskStatus]> = [
    ['backlog', 'Backlog', 'backlog'],
    ['todo', 'To do', 'todo'],
    ['in_progress', 'In progress', 'in_progress'],
    ['in_review', 'In review', 'in_review'],
    ['done', 'Done', 'done'],
    ['blocked', 'Blocked', 'blocked'],
  ];
  return columns.map(([id, title, status]) => ({
    ...boardColumn(
      id,
      [status],
      tasks.filter((task) => task.status === status)
    ),
    title,
  }));
}

function workflowMix(nodes: readonly WorkflowBlock[]): WorkflowView['mix'] {
  const counts: Record<WorkflowBlock['kind'], number> = {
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
  const badge: WorkflowView['badge'] = counts.llm === 0 ? 'deterministic' : control === 0 ? 'llm' : 'mixed';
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

function demoWorkflows(): WorkflowView[] {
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
      createdAt: DEMO_NOW - 12 * DAY,
      updatedAt: DEMO_NOW - HOUR,
      publishedAt: DEMO_NOW - 2 * HOUR,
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
      createdAt: DEMO_NOW - 10 * DAY,
      updatedAt: DEMO_NOW - 3 * HOUR,
      publishedAt: DEMO_NOW - 5 * HOUR,
    }),
  ];
}

function demoRuns(): WorkflowRunView[] {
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
          startedAt: DEMO_NOW - 2 * HOUR,
          endedAt: DEMO_NOW - 2 * HOUR + 120,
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
          startedAt: DEMO_NOW - 2 * HOUR + 400,
          endedAt: DEMO_NOW - 2 * HOUR + 1800,
        },
        {
          nodeId: 'notify-ops',
          kind: 'notify',
          status: 'succeeded',
          output: 'Notified #ops-updates',
          startedAt: DEMO_NOW - 2 * HOUR + 1800,
          endedAt: DEMO_NOW - 2 * HOUR + 2000,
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
      startedAt: DEMO_NOW - 2 * HOUR,
      updatedAt: DEMO_NOW - 2 * HOUR + 2000,
      finishedAt: DEMO_NOW - 2 * HOUR + 2000,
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
          startedAt: DEMO_NOW - 30 * 60_000,
          endedAt: DEMO_NOW - 30 * 60_000 + 90,
        },
        {
          nodeId: 'agent-coordinator',
          kind: 'agent',
          status: 'succeeded',
          output: 'Drafted the first-week checklist.',
          usage: { inputTokens: 640, outputTokens: 310, totalTokens: 950 },
          startedAt: DEMO_NOW - 30 * 60_000 + 90,
          endedAt: DEMO_NOW - 20 * 60_000,
        },
      ],
      totalCost: 0.04,
      totalTokens: 950,
      currency: 'USD',
      startedAt: DEMO_NOW - 30 * 60_000,
      updatedAt: DEMO_NOW - 20 * 60_000,
    }),
  ];
}

function demoRunEvents(): WorkflowRunEvent[] {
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

function demoVersions(): WorkflowVersionView[] {
  const opsDocument = opsWorkflowDocument();
  const opsMix = workflowMix(opsDocument.nodes);
  return [
    workflowVersion({
      id: 'wf-ops-digest:v2',
      workflowId: 'wf-ops-digest',
      revision: 2,
      document: opsDocument,
      mix: opsMix,
      badge: opsMix.badge,
      createdAt: DEMO_NOW - 2 * HOUR,
    }),
  ];
}

function demoHierarchies(): AgentHierarchyView[] {
  return [
    agentHierarchyView({
      id: 'hierarchy-ops',
      name: 'Operations Pod',
      description: 'Orchestrator with triage and analyst specialists.',
      rootAgentId: 'ops-orchestrator',
      namespace: 'ops',
      revision: 2,
      createdAt: DEMO_NOW - 15 * DAY,
      updatedAt: DEMO_NOW - 2 * HOUR,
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
      createdAt: DEMO_NOW - 12 * DAY,
      updatedAt: DEMO_NOW - 4 * HOUR,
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

function resolveDemoHierarchy(hierarchy: AgentHierarchyView, agents: readonly AgentProfileView[]): ResolvedAgentHierarchy {
  const agentById = new Map(agents.map((agent) => [agent.id, agent]));
  const toResolved = (node: AgentHierarchyNodeView): ResolvedAgentHierarchyNode => {
    const agent = agentById.get(node.agentProfileId);
    return resolvedHierarchyNode({
      nodeId: node.id,
      agentProfileId: node.agentProfileId,
      name: agent?.name ?? node.agentProfileId,
      description: agent?.description,
      persona: agent?.persona ?? '',
      provider: agent?.provider,
      model: agent?.model ?? 'mock-model',
      tools: agent?.tools ?? [],
      instructions: node.instructions,
      label: node.label,
      depth: node.depth,
      order: node.order,
      children: hierarchy.nodes
        .filter((child) => child.parentNodeId === node.id)
        .sort((left, right) => left.order - right.order)
        .map(toResolved),
    });
  };
  const rootNode = hierarchy.nodes.find((node) => !node.parentNodeId) ?? hierarchy.nodes[0];
  return resolvedAgentHierarchy({
    hierarchyId: hierarchy.id,
    name: hierarchy.name,
    rootAgentId: hierarchy.rootAgentId,
    maxDepth: hierarchy.maxDepth,
    maxNodes: hierarchy.maxNodes,
    namespace: hierarchy.namespace,
    ownerId: hierarchy.ownerId,
    root: toResolved(rootNode),
  });
}

function demoWorkspaces(): WorkspaceView[] {
  return [
    workspaceView({
      workspaceId: 'ws-ops',
      path: '/workspaces/ops-hub',
      title: 'Ops Hub',
      sessionIds: ['session-ops-1', 'session-ops-2'],
      activity: {
        activeSessions: [
          {
            sessionId: 'session-ops-1',
            title: 'Ticket triage run',
            state: 'running',
            agent: 'ops-orchestrator',
            model: 'gpt-5',
            updatedAt: DEMO_NOW - 5 * 60_000,
          },
          {
            sessionId: 'session-ops-2',
            title: 'Weekly digest review',
            state: 'waiting',
            agent: 'ops-analyst',
            model: 'claude-sonnet-4.5',
            updatedAt: DEMO_NOW - 20 * 60_000,
          },
        ],
        archivedSessionIds: ['session-ops-9'],
        index: workspaceIndexStatus({ indexed: 2, pending: 1, inFlight: 1, complete: false }),
      },
    }),
    workspaceView({
      workspaceId: 'ws-hr',
      path: '/workspaces/hr-desk',
      title: 'HR Desk',
      sessionIds: ['session-hr-1'],
      activity: {
        activeSessions: [
          {
            sessionId: 'session-hr-1',
            title: 'Onboarding checklist run',
            state: 'running',
            agent: 'hr-orchestrator',
            model: 'claude-sonnet-4.5',
            updatedAt: DEMO_NOW - 8 * 60_000,
          },
        ],
        archivedSessionIds: [],
        index: workspaceIndexStatus({ indexed: 1, pending: 0, complete: true }),
      },
    }),
  ];
}

const WORKSPACE_DIRECTORIES: Record<string, WorkspaceDirectoryEntry[]> = {
  '.': [
    { name: 'README.md', path: 'README.md', type: 'file' },
    { name: 'docs', path: 'docs', type: 'directory' },
    { name: 'src', path: 'src', type: 'directory' },
  ],
  docs: [
    { name: 'runbook.md', path: 'docs/runbook.md', type: 'file' },
    { name: 'policies', path: 'docs/policies', type: 'directory' },
  ],
  src: [{ name: 'triage.ts', path: 'src/triage.ts', type: 'file' }],
};

const WORKSPACE_FILES: Record<string, string> = {
  'README.md': '# Harness workspace\n\nDeterministic demo repository for the harness pages.\n',
  'docs/runbook.md': '# Incident runbook\n\n1. Triage the alert.\n2. Route the ticket.\n3. Record the outcome.\n',
  'src/triage.ts': "export function classifyTicket(input: string): string {\n  return 'billing';\n}\n",
};

function workspaceDirectory(path?: string): WorkspaceDirectoryResult {
  const requested = path && path.length ? path : '.';
  return directoryResult({
    path: requested,
    depth: 1,
    entries: WORKSPACE_DIRECTORIES[requested] ?? [],
    truncated: false,
  });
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

/**
 * Creates the deterministic harness demo API.
 * @description Builds a fresh in-memory `HarnessUiApi` with rich workflow, hierarchy, board and
 * workspace data. Each call returns independent state, so a spec or a page never shares mutations.
 * @summary The fake overrides the base `createHarnessApi` methods with builders from
 * `harness-fixtures.ts`, keeping every HTTP-free method synchronous.
 * @param {Partial<HarnessUiApi>} [overrides={}] Optional per-method overrides applied last.
 * @return {HarnessUiApi} The demo API.
 */
export function createHarnessDemoApi(overrides: Partial<HarnessUiApi> = {}): HarnessUiApi {
  const base = createHarnessApi();
  const agents = demoAgents();
  const projects = demoProjects();
  const sources = boardSources();
  const runs = demoRuns();
  const events = demoRunEvents();
  const versions = demoVersions();

  let tasks = boardTasks();
  let workflows = demoWorkflows();
  let hierarchies = demoHierarchies();
  let workspaces = demoWorkspaces();
  let createdWorkflowCount = 0;
  let createdWorkspaceCount = 0;

  const findWorkflow = (id: string): WorkflowView => workflows.find((item) => item.id === id) ?? workflows[0];
  const findHierarchy = (id: string): AgentHierarchyView => hierarchies.find((item) => item.id === id) ?? hierarchies[0];
  const findTask = (id: string): TaskView | undefined => tasks.find((item) => item.id === id);

  const rich: Partial<HarnessUiApi> = {
    board: () => of<BoardView>(boardView(tasksByStatus(tasks), sources)),
    boardSources: () => of(sources),
    boardIntake: (sourceId: string, projectId?: string | null) => {
      const imported = taskView({
        id: `task-intake-${sourceId}`,
        title: `Imported: ${sourceId.toUpperCase()}-501 follow up customer`,
        description: 'Pulled from the demo board source.',
        status: 'backlog',
        priority: 'medium',
        projectId: projectId ?? 'project-ops',
        source: sourceId === 'github' ? 'github' : 'jira',
        externalId: `${sourceId.toUpperCase()}-501`,
        order: tasks.length,
        createdAt: DEMO_NOW,
        updatedAt: DEMO_NOW,
      });
      tasks = [...tasks.filter((task) => task.id !== imported.id), imported];
      return of({ sourceId, imported: [imported], skipped: 1 });
    },
    tasks: (query: { status?: string; projectId?: string; parentId?: string; source?: string } = {}) =>
      of(
        tasks.filter(
          (task) =>
            (!query.status || task.status === query.status) &&
            (!query.projectId || task.projectId === query.projectId) &&
            (!query.parentId || task.parentId === query.parentId) &&
            (!query.source || task.source === query.source)
        )
      ),
    createTask: (body: { title: string; description?: string; projectId?: string; status?: TaskStatus }) =>
      of(
        taskView({
          id: `task-created-${tasks.length + 1}`,
          title: body.title,
          description: body.description,
          status: body.status ?? 'backlog',
          projectId: body.projectId,
          order: tasks.length,
          createdAt: DEMO_NOW,
          updatedAt: DEMO_NOW,
        })
      ),
    updateTask: (id: string, body: Partial<TaskView>) => of({ ...(findTask(id) ?? tasks[0]), ...body }),
    transitionTask: (id: string, status: TaskStatus) => {
      const current = findTask(id);
      const updated = { ...(current ?? tasks[0]), status };
      tasks = tasks.map((task) => (task.id === updated.id ? updated : task));
      return of(updated);
    },
    decomposeTask: (id: string) =>
      of(
        tasks.filter((task) => task.parentId === id).length
          ? tasks.filter((task) => task.parentId === id)
          : [taskView({ id: `${id}-sub-1`, title: 'Subtask', status: 'todo', parentId: id, createdAt: DEMO_NOW, updatedAt: DEMO_NOW })]
      ),
    routeTask: (id: string, body: RouteTaskRequest) =>
      of(
        taskRouteView({
          taskId: id,
          target: body.target,
          agentProfileId: 'agentProfileId' in body ? body.agentProfileId : undefined,
          workflowId: 'workflowId' in body ? body.workflowId : undefined,
          sessionId: body.target === 'chat' ? 'session-chat-demo' : undefined,
          runStatus: body.target === 'agent' || body.target === 'workflow' ? 'running' : undefined,
        })
      ),
    unrouteTask: (id: string) =>
      of({ ...(findTask(id) ?? tasks[0]), agentProfileId: undefined, workflowId: undefined, sessionId: undefined }),
    projects: () => of(projects),
    project: (id: string) => of(projects.find((project) => project.id === id) ?? projects[0]),
    workspaceProjects: (workspaceId: string) =>
      of(projects.filter((project) => project.workspaceId === workspaceId)),
    agents: () => of(agents),
    workflows: (projectId?: string) =>
      of(projectId ? workflows.filter((workflow) => workflow.projectId === projectId) : workflows),
    workflow: (id: string) => of(findWorkflow(id)),
    createWorkflow: (body: CreateWorkflowRequest) => {
      createdWorkflowCount += 1;
      const document = body.document ?? { nodes: [], edges: [] };
      const mix = workflowMix(document.nodes);
      const created = workflowView({
        id: `wf-created-${createdWorkflowCount}`,
        name: body.name,
        description: body.description,
        projectId: body.projectId,
        revision: 1,
        document,
        mix,
        badge: mix.badge,
        valid: true,
        issues: [],
        createdAt: DEMO_NOW,
        updatedAt: DEMO_NOW,
      });
      workflows = [...workflows, created];
      return of(created);
    },
    updateWorkflow: (id: string, body: UpdateWorkflowRequest) => {
      const current = findWorkflow(id);
      const document = body.document ?? current.document;
      const mix = workflowMix(document.nodes);
      const updated = {
        ...current,
        name: body.name ?? current.name,
        description: body.description ?? current.description,
        document,
        mix,
        badge: mix.badge,
        revision: current.revision + 1,
        updatedAt: DEMO_NOW,
      };
      workflows = workflows.map((workflow) => (workflow.id === current.id ? updated : workflow));
      return of(updated);
    },
    deleteWorkflow: (id: string) => {
      workflows = workflows.filter((workflow) => workflow.id !== id);
      return of({ removed: true });
    },
    validateWorkflowDocument: (document: WorkflowDocument) =>
      of({
        ...workflowValidation(),
        order: document.nodes.map((node) => node.id),
        badge: workflowMix(document.nodes).badge,
      }),
    publishWorkflow: (id: string) => {
      const current = findWorkflow(id);
      const version = workflowVersion({
        id: `${current.id}:v${(current.publishedRevision ?? 0) + 1}`,
        workflowId: current.id,
        revision: (current.publishedRevision ?? 0) + 1,
        document: current.document,
        mix: current.mix,
        badge: current.badge,
        createdAt: DEMO_NOW,
      });
      return of(version);
    },
    workflowVersions: (id: string) => of(versions.filter((version) => version.workflowId === id)),
    runWorkflow: (id: string, body: RunWorkflowRequest) => {
      const workflow = findWorkflow(id);
      const run = workflowRunView({
        id: 'run-wf-new',
        workflowId: workflow.id,
        workflowRevision: workflow.revision,
        status: 'succeeded',
        input: body.input ?? 'Demo run input',
        output: 'Demo run completed.',
        results: workflow.document.nodes.map((node) => ({
          nodeId: node.id,
          kind: node.kind,
          status: 'succeeded',
          startedAt: DEMO_NOW,
          endedAt: DEMO_NOW + 150,
        })),
        startedAt: DEMO_NOW,
        updatedAt: DEMO_NOW + 150,
        finishedAt: DEMO_NOW + 150,
      });
      return of(run);
    },
    workflowRuns: (id: string) => of(runs.filter((run) => run.workflowId === id)),
    workflowRun: (runId: string) => of(runs.find((run) => run.id === runId) ?? runs[0]),
    workflowRunEvents: () => of(events),
    hierarchies: () => of(hierarchies),
    hierarchy: (id: string) => of(findHierarchy(id)),
    createHierarchy: (body: CreateAgentHierarchyRequest) => {
      const id = `hierarchy-created-${hierarchies.length + 1}`;
      const created = agentHierarchyView({
        id,
        name: body.name,
        description: body.description,
        rootAgentId: body.rootAgentId,
        maxDepth: body.maxDepth ?? 3,
        maxNodes: body.maxNodes ?? 32,
        createdAt: DEMO_NOW,
        updatedAt: DEMO_NOW,
        nodes: [
          agentHierarchyNodeView({
            id: `${id}-root`,
            hierarchyId: id,
            agentProfileId: body.rootAgentId,
            depth: 0,
            order: 0,
            label: agents.find((agent) => agent.id === body.rootAgentId)?.name,
          }),
        ],
      });
      hierarchies = [...hierarchies, created];
      return of(created);
    },
    updateHierarchy: (id: string, body: UpdateAgentHierarchyRequest) => {
      const current = findHierarchy(id);
      const updated: AgentHierarchyView = {
        ...current,
        name: body.name ?? current.name,
        description: body.description ?? current.description,
        rootAgentId: body.rootAgentId ?? current.rootAgentId,
        maxDepth: body.maxDepth ?? current.maxDepth,
        maxNodes: body.maxNodes ?? current.maxNodes,
        revision: current.revision + 1,
        updatedAt: DEMO_NOW,
      };
      hierarchies = hierarchies.map((hierarchy) => (hierarchy.id === id ? updated : hierarchy));
      return of(updated);
    },
    deleteHierarchy: (id: string) => {
      hierarchies = hierarchies.filter((hierarchy) => hierarchy.id !== id);
      return of({ id, removed: true });
    },
    addHierarchyNode: (id: string, body: AddAgentHierarchyNodeRequest) => {
      if (body.agentProfileId === HARNESS_DEMO_OVERFLOW_AGENT) {
        return throwError(
          () =>
            ({
              status: 422,
              error: {
                issues: [{ code: 'max_nodes', message: 'Node exceeds the hierarchy max node limit.' }],
              },
            }) as unknown as Error
        );
      }
      const current = findHierarchy(id);
      const parent = body.parentAgentProfileId
        ? current.nodes.find((node) => node.agentProfileId === body.parentAgentProfileId)
        : current.nodes.find((node) => !node.parentNodeId);
      const siblings = current.nodes.filter((node) => node.parentNodeId === (parent?.id ?? undefined));
      const node = agentHierarchyNodeView({
        id: `${current.id}-node-${current.nodes.length + 1}`,
        hierarchyId: current.id,
        agentProfileId: body.agentProfileId,
        parentNodeId: parent?.id,
        parentAgentProfileId: parent?.agentProfileId,
        depth: (parent?.depth ?? -1) + 1,
        order: body.order ?? siblings.length,
        instructions: body.instructions,
        label: body.label ?? agents.find((agent) => agent.id === body.agentProfileId)?.name,
      });
      const nodes = [...current.nodes, node];
      const updated: AgentHierarchyView = {
        ...current,
        nodes,
        nodeCount: nodes.length,
        revision: current.revision + 1,
        updatedAt: DEMO_NOW,
      };
      hierarchies = hierarchies.map((hierarchy) => (hierarchy.id === current.id ? updated : hierarchy));
      return of(updated);
    },
    updateHierarchyNode: (id: string, nodeId: string, body: UpdateAgentHierarchyNodeRequest) => {
      const current = findHierarchy(id);
      const nodes = current.nodes.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              instructions: body.instructions === null ? undefined : (body.instructions ?? node.instructions),
              label: body.label === null ? undefined : (body.label ?? node.label),
            }
          : node
      );
      const updated: AgentHierarchyView = { ...current, nodes, revision: current.revision + 1, updatedAt: DEMO_NOW };
      hierarchies = hierarchies.map((hierarchy) => (hierarchy.id === id ? updated : hierarchy));
      return of(updated);
    },
    removeHierarchyNode: (id: string, nodeId: string) => {
      const current = findHierarchy(id);
      const removed = new Set<string>([nodeId]);
      let changed = true;
      while (changed) {
        changed = false;
        for (const node of current.nodes) {
          if (node.parentNodeId && removed.has(node.parentNodeId) && !removed.has(node.id)) {
            removed.add(node.id);
            changed = true;
          }
        }
      }
      const nodes = current.nodes.filter((node) => !removed.has(node.id));
      const updated: AgentHierarchyView = {
        ...current,
        nodes,
        nodeCount: nodes.length,
        revision: current.revision + 1,
        updatedAt: DEMO_NOW,
      };
      hierarchies = hierarchies.map((hierarchy) => (hierarchy.id === id ? updated : hierarchy));
      return of(updated);
    },
    reorderHierarchyNodes: (id: string, body: ReorderAgentHierarchyRequest) => {
      const current = findHierarchy(id);
      const orderById = new Map(body.nodeIds.map((nodeId, index) => [nodeId, index]));
      const nodes = current.nodes.map((node) => {
        const order = orderById.get(node.id);
        return order === undefined ? node : { ...node, order };
      });
      const updated: AgentHierarchyView = { ...current, nodes, revision: current.revision + 1, updatedAt: DEMO_NOW };
      hierarchies = hierarchies.map((hierarchy) => (hierarchy.id === id ? updated : hierarchy));
      return of(updated);
    },
    resolveHierarchy: (id: string) => of(resolveDemoHierarchy(findHierarchy(id), agents)),
    workspaces: () => of(workspaces),
    createWorkspace: (body: { path: string; title?: string }) => {
      createdWorkspaceCount += 1;
      const title = body.title ?? body.path.split('/').filter(Boolean).pop() ?? 'Workspace';
      const workspace = workspaceView({
        workspaceId: `ws-created-${workspaces.length + createdWorkspaceCount}`,
        path: body.path,
        title,
        createdAt: new Date(DEMO_NOW).toISOString(),
        updatedAt: new Date(DEMO_NOW).toISOString(),
      });
      workspaces = [...workspaces, workspace];
      return of({ workspace, created: true });
    },
    workspacePickerList: (path?: string) =>
      of({
        path: path || '/workspaces',
        entries: [
          { name: 'ops-hub', type: 'directory' as const },
          { name: 'hr-desk', type: 'directory' as const },
        ],
        truncated: false,
      }),
    workspacePickerCreate: (path: string, name: string) => of(`${path.replace(/\/+$/, '')}/${name}`),
    workspaceFiles: (_workspaceId: string, query: { path?: string } = {}) => of(workspaceDirectory(query.path)),
    workspaceFile: (_workspaceId: string, query: { path?: string } = {}) => of(workspaceFileText(query.path)),
    archiveWorkspaceSession: (sessionId: string) => of({ archivedSessionIds: ['session-ops-9', sessionId] }),
    unarchiveWorkspaceSession: () => of({ archivedSessionIds: ['session-ops-9'] }),
    workspaceFileMeta: (workspaceId: string, query: { path?: string } = {}) =>
      of({ path: query.path ?? 'README.md', type: 'file' as const, size: workspaceFileText(query.path).totalBytes, mtimeMs: DEMO_NOW }),
    sessions: () =>
      of([
        sessionSummary({
          sessionId: 'session-ops-1',
          title: 'Ticket triage run',
          model: 'gpt-5',
          status: 'running',
          createdAt: DEMO_NOW - 2 * HOUR,
          updatedAt: DEMO_NOW - 5 * 60_000,
        }),
        sessionSummary({
          sessionId: 'session-ops-2',
          title: 'Weekly digest review',
          model: 'claude-sonnet-4.5',
          status: 'waiting',
          createdAt: DEMO_NOW - 3 * HOUR,
          updatedAt: DEMO_NOW - 20 * 60_000,
        }),
        sessionSummary({
          sessionId: 'session-hr-1',
          title: 'Onboarding checklist run',
          model: 'claude-sonnet-4.5',
          status: 'running',
          createdAt: DEMO_NOW - 90 * 60_000,
          updatedAt: DEMO_NOW - 8 * 60_000,
        }),
      ]),
  };

  return { ...base, ...rich, ...overrides } as unknown as HarnessUiApi;
}
