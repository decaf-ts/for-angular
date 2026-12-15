import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ActivatedRoute } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { of, type Observable } from 'rxjs';

import { HarnessUiApi } from '@decaf-ts/for-angular/harness-ui';
import {
  Agents,
  createHarnessStoryApi,
  harnessStoryPresets,
  harnessStoryProviders,
  harnessStoryValue,
  hr,
  ops,
} from './harness-story-data';

function read<T>(source: Observable<T>): T {
  let value: T | undefined;
  source.subscribe((next) => {
    value = next;
  });
  return value as T;
}

function providerFor<T = unknown>(providers: unknown[], token: unknown): T {
  const found = providers.find(
    (provider) =>
      typeof provider === 'object' &&
      provider !== null &&
      'provide' in provider &&
      (provider as { provide: unknown }).provide === token
  );
  expect(found).toBeDefined();
  return found as T;
}

describe('Harness story data', () => {
  it('does not import vitest, test-only Angular modules or the test adapter', () => {
    const source = readFileSync(join(process.cwd(), 'src/stories/utils/harness-story-data.ts'), 'utf8');
    const specifiers = [...source.matchAll(/^\s*import\b[^;]*?from\s+['"]([^'"]+)['"]/gm)].map((match) => match[1]);
    expect(
      specifiers.some(
        (specifier) =>
          specifier === 'vitest' ||
          specifier.startsWith('@angular/core/testing') ||
          specifier.includes('harness-ui-testing')
      )
    ).toBe(false);
    expect(source).not.toMatch(/^\s*import\s+['"]vitest['"]/m);
  });

  it('builds rich deterministic board, task, project and workspace data', () => {
    const api = createHarnessStoryApi();
    const board = read(api.board());
    const tasks = read(api.tasks());
    const projects = read(api.projects());
    const workspaces = read(api.workspaces());

    expect(board.columns).toHaveLength(6);
    expect(board.columns.flatMap((column) => column.tasks)).toHaveLength(10);
    expect(board.sources.map((source) => source.id)).toEqual(['jira', 'github']);
    expect(tasks).toHaveLength(10);
    expect(read(api.tasks({ projectId: 'project-hr' }))).toHaveLength(5);
    expect(read(api.tasks({ status: 'in_progress' }))).toHaveLength(2);
    expect(projects.map((project) => project.id)).toEqual(['project-ops', 'project-hr', 'project-shared']);
    expect(workspaces.map((workspace) => workspace.workspaceId)).toEqual(['ws-ops', 'ws-hr']);
    expect(read(api.project('project-hr')).name).toBe('People Operations');
    expect(read(api.graph()).nodes).toHaveLength(6);
    expect(read(api.boardIntake('jira')).imported).toHaveLength(1);
    expect(read(api.decomposeTask('task-ops-1', [{ title: 'Split by channel' }]))).toHaveLength(1);
  });

  it('builds rich workspace files, workflows, hierarchies, agents and bindings', () => {
    const api = createHarnessStoryApi();

    expect(read(api.workspaceFiles('ws-ops')).entries.map((entry) => entry.name)).toEqual([
      'README.md',
      'docs',
      'src',
      'data',
    ]);
    expect(read(api.workspaceFile('ws-ops', { path: 'docs/runbook.md' })).text).toContain('Incident runbook');
    expect(read(api.workspaceFileMeta('ws-ops', { path: 'docs' })).type).toBe('directory');
    expect(read(api.workspaceFile('ws-ops', { path: 'unknown.txt' })).text).toBe('');

    const workflows = read(api.workflows());
    expect(workflows.map((workflow) => workflow.id)).toEqual(['wf-ops-digest', 'wf-hr-onboarding']);
    expect(workflows[0].document.nodes.length).toBeGreaterThan(2);
    expect(workflows[0].mix.total).toBe(workflows[0].document.nodes.length);
    expect(read(api.workflowRun('run-wf-2')).status).toBe('awaiting_human');
    expect(read(api.workflowVersions('wf-ops-digest'))).toHaveLength(1);

    const hierarchies = read(api.hierarchies());
    expect(hierarchies.map((hierarchy) => hierarchy.id)).toEqual(['hierarchy-ops', 'hierarchy-hr']);
    expect(hierarchies[0].nodes).toHaveLength(3);
    const resolved = read(api.resolveHierarchy('hierarchy-ops'));
    expect(resolved.root.children).toHaveLength(2);

    expect(read(api.agents()).map((agent) => agent.id)).toContain('ops-orchestrator');
    expect(read(api.agent('hr-benefits')).name).toBe('HR Benefits Specialist');

    expect(read(api.credentials())).toHaveLength(1);
    expect(read(api.credentials({ projectId: 'project-ops' }))).toHaveLength(1);
    expect(read(api.credentials({ workspaceId: 'ws-ops' }))).toHaveLength(1);
    expect(read(api.effectiveCredential({ projectId: 'project-ops' }, 'JIRA_TOKEN')).binding.scopeType).toBe(
      'project'
    );
    expect(read(api.integrations())).toHaveLength(1);
    expect(read(api.integrations({ projectId: 'project-ops' }))).toHaveLength(1);
    expect(read(api.effectiveIntegration({ projectId: 'project-hr' }, 'ats')).effectiveScope).toBe('project');
  });

  it('exposes rich usage, sessions and agentic run data', () => {
    const api = createHarnessStoryApi();
    const costs = read(api.aiCostRows());

    expect(costs).toHaveLength(9);
    expect(new Set(costs.map((row) => row.provider))).toEqual(new Set(['openai', 'anthropic']));
    expect(read(api.aiCostRows('session-ops-1'))).toHaveLength(1);
    expect(read(api.sessions())).toHaveLength(3);
    expect(read(api.sessionEvents('session-ops-1'))).toHaveLength(2);

    const run = read(api.agenticRun('run-agentic-1'));
    expect(run.sessions).toHaveLength(2);
    expect(run.sessions[1].parentSessionId).toBe(run.rootSessionId);
    expect(run.usage.totalTokens).toBeGreaterThan(0);
    expect(read(api.startAgenticRun({ rootAgentId: 'hr-orchestrator', prompt: 'Draft the checklist' })).rootAgentId).toBe(
      'hr-orchestrator'
    );
  });

  it('supports per-story overrides and synchronous story value reads', () => {
    const graph = harnessStoryValue(createHarnessStoryApi().graph());
    expect(graph.nodes).toHaveLength(6);

    const empty = createHarnessStoryApi({ projects: () => of([]) });
    expect(read(empty.projects())).toEqual([]);
    expect(read(empty.board()).columns).toHaveLength(6);

    const created = read(
      createHarnessStoryApi().createCredential({ projectId: 'project-ops' }, { key: 'NEW_KEY', secretRef: 'secretRef:NEW_KEY' })
    );
    expect(created.scopeType).toBe('project');
    expect(created.scopeId).toBe('project-ops');
  });

  it('returns identical values on every call', () => {
    const first = createHarnessStoryApi();
    const second = createHarnessStoryApi();

    expect(read(first.board())).toEqual(read(second.board()));
    expect(read(first.projects())).toEqual(read(second.projects()));
    expect(read(first.workspaces())).toEqual(read(second.workspaces()));
    expect(read(first.workflows())).toEqual(read(second.workflows()));
    expect(read(first.hierarchies())).toEqual(read(second.hierarchies()));
    expect(read(first.agents())).toEqual(read(second.agents()));
    expect(read(first.aiCostRows())).toEqual(read(second.aiCostRows()));
  });

  it('exports the shared Agents profiles', () => {
    expect(Agents.map((agent) => agent.id)).toEqual([
      'ops-orchestrator',
      'ops-triage',
      'ops-analyst',
      'hr-orchestrator',
      'hr-recruiter',
      'hr-benefits',
    ]);
    expect(Agents.every((agent) => agent.persona.length > 0 && agent.model.length > 0)).toBe(true);
  });

  it('exposes complete ops and hr input presets with distinct content', () => {
    expect(harnessStoryPresets.ops).toBe(ops);
    expect(harnessStoryPresets.hr).toBe(hr);

    for (const preset of [ops, hr]) {
      expect(Object.keys(preset).sort()).toEqual([
        'commandPalette',
        'cost',
        'eval',
        'memorySkills',
        'provider',
        'recovery',
        'runner',
        'usage',
      ]);
      expect(preset.eval.promptEval.variants.length).toBeGreaterThan(1);
      expect(preset.eval.promptEval.results.length).toBeGreaterThan(1);
      expect(preset.eval.promptEval.caseDetail?.caseId).toBeTruthy();
      expect(preset.eval.evals.suites.length).toBeGreaterThan(1);
      expect(preset.eval.evals.runs.length).toBeGreaterThan(1);
      expect(preset.eval.evalRun.results.length).toBeGreaterThan(0);
      expect(preset.eval.evalResults.comparison.length).toBeGreaterThan(0);
      expect(preset.provider.page.catalog.llmProviders?.length).toBeGreaterThan(0);
      expect(preset.provider.page.budget.providerUsage.length).toBeGreaterThan(0);
      expect(preset.provider.page.providerRecords.length).toBeGreaterThan(0);
      expect(preset.provider.manager.initialDraft?.id).toBeTruthy();
      expect(preset.usage.rows.length).toBeGreaterThan(0);
      expect(preset.usage.usageWidgets.length).toBeGreaterThan(0);
      expect(preset.cost.rows.length).toBeGreaterThan(0);
      expect(preset.cost.budget.limit).toBeGreaterThan(preset.cost.budget.spent);
      expect(preset.cost.providerLimits.length).toBeGreaterThan(0);
      expect(preset.cost.guardrails?.hardStop).toBe(true);
      expect(preset.recovery.view.items.length).toBeGreaterThan(0);
      expect(preset.recovery.view.earlierRuns.length).toBeGreaterThan(0);
      expect(preset.runner.snapshot.runners.length).toBeGreaterThan(1);
      expect(preset.runner.snapshot.assignedRunnerId).toBeTruthy();
      expect(preset.memorySkills.skills.length).toBeGreaterThan(1);
      expect(preset.memorySkills.settings.customRoot).toBeTruthy();
      expect(preset.memorySkills.history.length).toBeGreaterThan(0);
      expect(preset.commandPalette.commands.length).toBeGreaterThan(2);
      expect(preset.commandPalette.commands.some((command) => command.disabled)).toBe(true);
    }

    expect(ops.eval.evals.selected.title).not.toBe(hr.eval.evals.selected.title);
    expect(ops.provider.page.providerRecords[0].id).not.toBe(hr.provider.page.providerRecords[0].id);
    expect(ops.recovery.view.items[0].title).not.toBe(hr.recovery.view.items[0].title);
    expect(ops.memorySkills.skills[0].name).not.toBe(hr.memorySkills.skills[0].name);
    expect(ops.commandPalette.label).not.toBe(hr.commandPalette.label);
    expect(ops.cost.rows.map((row) => row.id)).not.toEqual(hr.cost.rows.map((row) => row.id));
  });

  it('supports workspace and hierarchy mutations and projects user session messages', () => {
    const api = createHarnessStoryApi();

    const createdWorkspace = read(api.createWorkspace({ path: '/workspaces/sandbox', title: 'Sandbox' }));
    expect(createdWorkspace.created).toBe(true);
    expect(createdWorkspace.workspace.title).toBe('Sandbox');
    expect(read(api.workspaces()).map((workspace) => workspace.workspaceId)).toContain(
      createdWorkspace.workspace.workspaceId
    );

    expect(read(api.sessionEvents('session-ops-1'))[0].payload).toMatchObject({
      content: 'Classify the open tickets for this week.',
    });

    const createdHierarchy = read(api.createHierarchy({ name: 'Support Pod', rootAgentId: 'ops-orchestrator' }));
    expect(read(api.hierarchies()).map((hierarchy) => hierarchy.id)).toContain(createdHierarchy.id);
    expect(read(api.updateHierarchy('hierarchy-ops', { name: 'Operations Pod v2' })).name).toBe('Operations Pod v2');
    expect(read(api.deleteHierarchy('hierarchy-hr'))).toEqual({ id: 'hierarchy-hr', removed: true });
  });

  it('provides the fake API and an ActivatedRoute stub for Storybook', () => {
    const api = createHarnessStoryApi();
    const providers = harnessStoryProviders(api);

    const apiProvider = providerFor<{ useValue: HarnessUiApi }>(providers, HarnessUiApi);
    expect(apiProvider.useValue).toBe(api);

    const routeProvider = providerFor<{
      useValue: {
        snapshot: { paramMap: { get(key: string): string | null }; queryParamMap: { get(key: string): string | null } };
        paramMap: Observable<unknown>;
        queryParamMap: Observable<unknown>;
      };
    }>(providers, ActivatedRoute);
    expect(routeProvider.useValue.snapshot.paramMap.get('id')).toBeNull();
    expect(routeProvider.useValue.snapshot.queryParamMap.get('tab')).toBeNull();
    let emitted: unknown;
    routeProvider.useValue.paramMap.subscribe((value) => {
      emitted = value;
    });
    expect(emitted).toBeDefined();
  });
});
