import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import type { Mock } from 'vitest';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Subject, of, throwError } from 'rxjs';

import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { HarnessBoardPage } from '@decaf-ts/for-angular/harness-ui';
import type { BoardView, TaskView } from '../../api/types';
import type { HarnessCostRow } from '../../ai/types';
import {
  agentProfileView,
  boardColumn,
  boardView,
  buttonByText,
  createFakeHarnessApi,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
  taskRouteView,
  taskView,
  workflowView,
} from '../../testing/harness-ui-testing';
import { harnessBoardPageTheme } from './theme';

function runTask(status: TaskView['status']): TaskView {
  return taskView({ id: 't1', title: 'Ship the board', status });
}

function viewFor(task: TaskView) {
  return boardView([boardColumn(task.status, [task.status], [task])]);
}

function expectSlotRendered(fixture: ComponentFixture<HarnessBoardPage>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(harnessRoot(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

/** Palette colour tokens of a class string, any variant chain included. */
function colourTokens(classes: string): string[] {
  return classes
    .split(/\s+/)
    .filter((token) => /(?:^|:)(?:bg|text|border|ring)-(?:gray|white|black|primary|success|warning|error|secondary)/.test(token));
}

/**
 * Asserts a keyed tone replaces the neutral base instead of stacking over it: the element must
 * not carry any base colour utility the tone does not declare itself. Equal specificity means
 * the compiled Tailwind order would otherwise decide, and the neutral base wins.
 */
function expectToneExclusive(
  fixture: ComponentFixture<HarnessBoardPage>,
  tone: string,
  base: string
): void {
  const toneTokens = tone.split(/\s+/).filter(Boolean);
  const element = Array.from(harnessRoot(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    toneTokens.every((token) => candidate.classList.contains(token))
  );
  expect(element, `tone element: ${tone}`).toBeTruthy();
  const inherited = colourTokens(base).filter((token) => !toneTokens.includes(token));
  for (const token of inherited) {
    expect(element!.classList.contains(token), `tone carries the base colour '${token}'`).toBe(false);
  }
}

const COST_ROWS: HarnessCostRow[] = [
  {
    provider: 'mock',
    model: 'mock-model',
    inputTokens: 1200,
    outputTokens: 300,
    totalCost: 1.25,
    currency: 'USD',
    taskId: 'task-run',
    createdAt: 1700000000000,
  },
];

function richBoardView(): BoardView {
  const done = taskView({
    id: 'task-done',
    title: 'Done task',
    status: 'done',
    priority: 'high',
    source: 'jira',
    externalId: 'SAA-1',
  });
  const run = taskView({
    id: 'task-run',
    title: 'Running task',
    status: 'in_progress',
    priority: 'critical',
    source: 'github',
    parentId: 'task-parent',
    agentProfileId: 'agent-1',
    branch: 'feature/board',
  });
  const childDone = taskView({ id: 'task-child-done', title: 'Child done', status: 'done', parentId: 'task-run' });
  const childRun = taskView({
    id: 'task-child-run',
    title: 'Child running',
    status: 'in_progress',
    parentId: 'task-run',
  });
  const childTodo = taskView({ id: 'task-child-todo', title: 'Child todo', status: 'todo', parentId: 'task-run' });
  return boardView(
    [
      boardColumn('done', ['done'], [done, childDone]),
      boardColumn('in_progress', ['in_progress'], [run, childRun, childTodo]),
      boardColumn('blocked', ['blocked'], [taskView({ id: 'task-blocked', title: 'Blocked task', status: 'blocked' })]),
      boardColumn('in_review', ['in_review'], [taskView({ id: 'task-review', title: 'Review task', status: 'in_review' })]),
      boardColumn('todo', ['todo'], [taskView({ id: 'task-todo', title: 'Todo task', status: 'todo' })]),
    ],
    [{ id: 'jira-1', title: 'Jira', provider: 'jira' }]
  );
}

let mediaDark: WritableSignal<boolean>;

function mediaProvider(): { provide: unknown; useValue: unknown } {
  mediaDark = signal(false);
  return {
    provide: NgxMediaService,
    useValue: {
      isDarkModeSignal: mediaDark,
      toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
        host.nativeElement.classList.toggle(name, enabled),
    },
  };
}

describe('HarnessBoardPage', () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [HarnessBoardPage],
      providers: [...harnessTestProviders(api), mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(inputs: Record<string, unknown> = {}): ComponentFixture<HarnessBoardPage> {
    const fixture = mountHarness(HarnessBoardPage, inputs);
    // Second pass: the impure translate pipe feeds kanban inputs whose rendered
    // state settles only after the child's own change detection.
    fixture.detectChanges();
    return fixture;
  }

  function mountRich(): ComponentFixture<HarnessBoardPage> {
    api.board.mockReturnValue(of(richBoardView()));
    api.agents.mockReturnValue(of([agentProfileView({ id: 'agent-1', name: 'Routing Reviewer' })]));
    api.aiCostRows.mockReturnValue(of(COST_ROWS));
    const fixture = mount({ projectId: 'project-ops' });
    fixture.componentInstance.selectedId.set('task-run');
    fixture.detectChanges();
    // Written after the selection-sync effect so the drawer feedback survives.
    fixture.componentInstance.busy.set(true);
    fixture.componentInstance.actionError.set('Intake failed');
    fixture.componentInstance.routeStatus.set('Routed to agent');
    fixture.componentInstance.routeError.set('Agent run failed');
    fixture.detectChanges();
    return fixture;
  }

  it('renders the loading state while the board request is in flight', () => {
    const pending = new Subject<never>();
    api.board.mockReturnValue(pending.asObservable());

    const fixture = mount();
    const root = harnessRoot(fixture);
    const section = root.querySelector('[data-testid="board-page"]') as HTMLElement;

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(section.getAttribute('aria-busy')).toBe('true');
    // The kanban renders the loading text twice (spinner label + visible span);
    // assert the visible span's own text.
    expect(normalizeText(root.querySelector('.dcf-kanban-state-loading > span')?.textContent)).toBe(
      'harness.board.loading'
    );
    expect(api.board).toHaveBeenCalledTimes(1);
  });

  it('renders the empty state when the board has no tasks', () => {
    api.board.mockReturnValue(of(boardView([])));

    const fixture = mount();
    const empty = harnessRoot(fixture).querySelector('.dcf-kanban-state-empty');

    expect(fixture.componentInstance.loading()).toBe(false);
    expect(normalizeText(empty?.textContent)).toBe('harness.board.empty');
  });

  it('renders the error state and retries through reload()', () => {
    api.board.mockReturnValue(throwError(() => ({ status: 500, error: 'boom' })));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const alert = root.querySelector('[data-testid="board-error"]') as HTMLElement;

    expect(alert.getAttribute('role')).toBe('alert');
    expect(normalizeText(alert.textContent)).toContain('boom');

    const retry = buttonByText(fixture, 'harness.common.retry');
    expect(retry).not.toBeNull();
    retry?.click();
    fixture.detectChanges();

    expect(api.board).toHaveBeenCalledTimes(2);
  });

  it('shows board sources and runs intake before reloading the board', () => {
    api.board.mockReturnValue(of(boardView([], [{ id: 'jira-1', title: 'Jira', provider: 'jira' }])));

    const fixture = mount();
    const chip = buttonByText(fixture, 'harness.board.intake Jira');

    expect(chip).not.toBeNull();
    chip?.click();
    fixture.detectChanges();

    expect(api.boardIntake).toHaveBeenCalledWith('jira-1', undefined);
    expect(api.board).toHaveBeenCalledTimes(2);
  });

  it('forwards the board project scope to intake', () => {
    api.board.mockReturnValue(of(boardView([], [{ id: 'jira-1', title: 'Jira', provider: 'jira' }])));

    const fixture = mount({ projectId: 'proj-42' });
    const chip = buttonByText(fixture, 'harness.board.intake Jira');

    expect(chip).not.toBeNull();
    chip?.click();
    fixture.detectChanges();

    expect(api.boardIntake).toHaveBeenCalledWith('jira-1', 'proj-42');
    expect(api.board).toHaveBeenCalledTimes(2);
  });

  it('disables intake and transition actions while busy', () => {
    api.board.mockReturnValue(
      of(
        boardView(
          [boardColumn('in_progress', ['in_progress'], [runTask('in_progress')])],
          [{ id: 'jira-1', title: 'Jira', provider: 'jira' }]
        )
      )
    );
    const pending = new Subject<TaskView>();
    api.transitionTask.mockReturnValue(pending.asObservable());

    const fixture = mount();
    fixture.componentInstance.selectedId.set('t1');
    fixture.detectChanges();

    const review = buttonByText(fixture, 'harness.board.action.review');
    review?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.busy()).toBe(true);
    expect(review?.disabled).toBe(true);
    expect(buttonByText(fixture, 'harness.board.intake Jira')?.disabled).toBe(true);
  });

  it('runs review -> done through transitionTask and reloads the board between steps', () => {
    const run = runTask('in_progress');
    const review = runTask('in_review');
    const done = runTask('done');
    api.board
      .mockReturnValueOnce(of(viewFor(run)))
      .mockReturnValueOnce(of(viewFor(review)))
      .mockReturnValueOnce(of(viewFor(done)));
    api.transitionTask.mockImplementation((id: string, status: TaskView['status']) =>
      of(taskView({ id, title: 'Ship the board', status }))
    );

    const fixture = mount();
    fixture.componentInstance.selectedId.set('t1');
    fixture.detectChanges();

    const reviewButton = buttonByText(fixture, 'harness.board.action.review');
    expect(reviewButton).not.toBeNull();
    reviewButton?.click();
    fixture.detectChanges();

    expect(api.transitionTask).toHaveBeenNthCalledWith(1, 't1', 'in_review');
    expect(api.board).toHaveBeenCalledTimes(2);
    expect(fixture.componentInstance.selectedTask()?.status).toBe('in_review');

    const doneButton = buttonByText(fixture, 'harness.board.action.done');
    expect(doneButton).not.toBeNull();
    doneButton?.click();
    fixture.detectChanges();

    expect(api.transitionTask).toHaveBeenNthCalledWith(2, 't1', 'done');
    expect(api.board).toHaveBeenCalledTimes(3);
    expect(fixture.componentInstance.selectedTask()?.status).toBe('done');
  });

  it('surfaces a move-rejected error through translate.instant', () => {
    api.board.mockReturnValue(of(boardView([boardColumn('todo', ['todo'], [runTask('todo')])])));

    const fixture = mount();
    fixture.componentInstance.onMoveRejected({
      task: runTask('todo'),
      fromColumn: 'todo',
      toColumn: 'done',
      reason: 'wip-limit',
    } as never);
    fixture.detectChanges();

    expect(fixture.componentInstance.actionError()).toContain('harness.board.moveRejected');
    expect(fixture.componentInstance.actionError()).toContain('wip-limit');
  });

  it('renders the toolbar testids and creates a task before reloading the board', () => {
    api.board.mockReturnValue(of(boardView([])));

    const fixture = mount();
    const root = harnessRoot(fixture);

    expect(root.querySelector('[data-testid="board-page"]')).not.toBeNull();
    expect(root.querySelector('[data-testid="board-project-chip"]')).not.toBeNull();
    expect(root.querySelector('[data-testid="board-columns"]')).not.toBeNull();

    const newTask = root.querySelector('[data-testid="board-new-task"]') as HTMLButtonElement | null;
    expect(newTask).not.toBeNull();

    newTask?.click();
    fixture.detectChanges();

    expect(api.createTask).toHaveBeenCalledTimes(1);
    expect(api.createTask).toHaveBeenCalledWith({
      title: 'harness.board.toolbar.newTask',
      status: 'backlog',
      projectId: undefined,
    });
    expect(api.board).toHaveBeenCalledTimes(2);
    expect(fixture.componentInstance.busy()).toBe(false);
  });

  it('maps the P1 column ids to the Stage-2 proposal titles', () => {
    const translate = TestBed.inject(TranslateService) as unknown as {
      instant: Mock;
    };
    const titles: Record<string, string> = {
      backlog: 'Intake',
      todo: 'Planned',
      in_progress: 'In progress',
      in_review: 'Review',
      blocked: 'Blocked',
      done: 'Done',
    };
    translate.instant.mockImplementation((key: string) => {
      const id = key.split('.').pop() ?? '';
      return titles[id] ?? key;
    });
    api.board.mockReturnValue(of(boardView(Object.keys(titles).map((id) => boardColumn(id, [id as never])))));

    const fixture = mount();
    const config = fixture.componentInstance.kanbanConfig();

    expect(config.columns).toEqual([
      { id: 'backlog', title: 'Intake' },
      { id: 'todo', title: 'Planned' },
      { id: 'in_progress', title: 'In progress' },
      { id: 'in_review', title: 'Review' },
      { id: 'blocked', title: 'Blocked' },
      { id: 'done', title: 'Done' },
    ]);
    expect(fixture.componentInstance.columnTitleFor('in_progress')).toBe('In progress');
  });

  it('renders the card anatomy and the drawer assignee/description testids', () => {
    const task = taskView({
      id: 'task-123456789',
      externalId: 'SAA-42',
      title: 'Wire the drawer',
      status: 'in_progress',
      priority: 'high',
      assignee: 'mara',
      description: 'Render the assigned agent and description.',
    });
    api.board.mockReturnValue(of(boardView([boardColumn('in_progress', ['in_progress'], [task])])));

    const fixture = mount();
    fixture.componentInstance.selectedId.set(task.id);
    fixture.detectChanges();

    const root = harnessRoot(fixture);
    const card = root.querySelector('[data-testid="board-card-task-123456789"]');
    expect(card).not.toBeNull();
    expect(card?.getAttribute('data-task-id')).toBe(task.id);
    expect(card?.getAttribute('data-task-status')).toBe('in_progress');
    expect(normalizeText(card?.textContent)).toContain('SAA-42');
    expect(normalizeText(card?.textContent)).toContain('Wire the drawer');

    const drawer = root.querySelector('[data-testid="board-drawer"]');
    expect(drawer).not.toBeNull();
    expect(normalizeText(drawer?.textContent)).toContain('Wire the drawer');
    expect(normalizeText(drawer?.textContent)).toContain('Render the assigned agent and description.');

    const assignee = root.querySelector('[data-testid="board-drawer-assignee"]');
    expect(normalizeText(assignee?.textContent)).toContain('mara');
    expect(root.querySelector('[data-testid="board-drawer-close"]')).not.toBeNull();
    expect(root.querySelector('[data-testid="board-drawer-dismiss"]')).not.toBeNull();
    expect(root.querySelector('[data-testid="board-action-in_review"]')).not.toBeNull();
  });

  it('renders an em dash for a non-finite updatedAt instead of a NaN relative time', () => {
    const task = taskView({ id: 'task-stale', title: 'Broken clock', status: 'todo', updatedAt: Number.NaN });
    api.board.mockReturnValue(of(boardView([boardColumn('todo', ['todo'], [task])])));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const card = root.querySelector('[data-testid="board-card-task-stale"]');

    expect(card).not.toBeNull();
    const meta = normalizeText(card?.textContent);
    expect(meta).toContain('—');
    expect(meta).not.toContain('NaN');
  });

  it('keeps the transition-button testids for every status', () => {
    const cases: Array<[TaskView['status'], string]> = [
      ['backlog', 'board-action-todo'],
      ['todo', 'board-action-in_progress'],
      ['blocked', 'board-action-in_progress'],
      ['in_progress', 'board-action-in_review'],
      ['in_review', 'board-action-done'],
    ];
    api.board.mockReturnValue(
      of(
        boardView(
          cases.map(([status]) =>
            boardColumn(status, [status], [taskView({ id: `task-${status}`, title: status, status })])
          )
        )
      )
    );

    const fixture = mount();
    const root = harnessRoot(fixture);

    for (const [status, testId] of cases) {
      fixture.componentInstance.selectedId.set(`task-${status}`);
      fixture.detectChanges();
      expect(root.querySelector(`[data-testid="${testId}"]`)).not.toBeNull();
    }
  });

  function mountRoutedTask(overrides: Partial<TaskView> = {}) {
    const task = taskView({
      id: 'task-route',
      title: 'Route this task',
      status: 'todo',
      ...overrides,
    });
    api.board.mockReturnValue(of(boardView([boardColumn(task.status, [task.status], [task])])));
    const fixture = mount();
    fixture.componentInstance.selectedId.set(task.id);
    fixture.detectChanges();
    return { task, fixture, root: harnessRoot(fixture) };
  }

  function drawerButton(root: HTMLElement, testId: string): HTMLButtonElement | null {
    return root.querySelector(`[data-testid="${testId}"]`) as HTMLButtonElement | null;
  }

  function drawerSelect(root: HTMLElement, testId: string): HTMLSelectElement | null {
    return root.querySelector(`[data-testid="${testId}"]`) as HTMLSelectElement | null;
  }

  it('populates the agent and workflow pickers and gates the run buttons on a selection', () => {
    api.agents.mockReturnValue(of([agentProfileView({ id: 'agent-1', name: 'Routing Reviewer' })]));
    api.workflows.mockReturnValue(of([workflowView({ id: 'wf-1', name: 'Routing Notify' })]));

    const { fixture, root } = mountRoutedTask();

    const agentSelect = drawerSelect(root, 'board-drawer-agent-select');
    expect(agentSelect).not.toBeNull();
    expect(Array.from(agentSelect!.options).map((option) => option.textContent?.trim())).toEqual([
      'harness.board.drawer.chooseAgent',
      'Routing Reviewer',
    ]);
    const agentRun = drawerButton(root, 'board-route-agent');
    expect(agentRun?.disabled).toBe(true);

    agentSelect!.value = 'agent-1';
    agentSelect!.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(agentRun?.disabled).toBe(false);

    const workflowSelect = drawerSelect(root, 'board-drawer-workflow-select');
    expect(workflowSelect).not.toBeNull();
    expect(Array.from(workflowSelect!.options).map((option) => option.textContent?.trim())).toEqual([
      'harness.board.drawer.chooseWorkflow',
      'Routing Notify',
    ]);
    const workflowRun = drawerButton(root, 'board-route-workflow');
    expect(workflowRun?.disabled).toBe(true);

    workflowSelect!.value = 'wf-1';
    workflowSelect!.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(workflowRun?.disabled).toBe(false);
  });

  it('routes to the selected agent, shows the success feedback, and reloads the board', () => {
    api.agents.mockReturnValue(of([agentProfileView({ id: 'agent-1', name: 'Routing Reviewer' })]));
    api.routeTask.mockReturnValue(
      of(
        taskRouteView({
          taskId: 'task-route',
          target: 'agent',
          agentProfileId: 'agent-1',
          runStatus: 'running',
        })
      )
    );

    const { task, fixture, root } = mountRoutedTask();
    const agentSelect = drawerSelect(root, 'board-drawer-agent-select')!;
    agentSelect.value = 'agent-1';
    agentSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    drawerButton(root, 'board-route-agent')!.click();
    fixture.detectChanges();

    expect(api.routeTask).toHaveBeenCalledTimes(1);
    expect(api.routeTask).toHaveBeenCalledWith(task.id, {
      target: 'agent',
      agentProfileId: 'agent-1',
    });
    const status = root.querySelector('[data-testid="board-route-status"]');
    expect(normalizeText(status?.textContent)).toContain('harness.board.route.agentDone');
    expect(normalizeText(status?.textContent)).toContain('name=Routing Reviewer');
    expect(normalizeText(status?.textContent)).toContain('status=running');
    expect(root.querySelector('[data-testid="board-route-error"]')).toBeNull();
    expect(fixture.componentInstance.routeBusy()).toBe(false);
    expect(api.board).toHaveBeenCalledTimes(2);
  });

  it('routes to the selected workflow and shows the success feedback', () => {
    api.workflows.mockReturnValue(of([workflowView({ id: 'wf-1', name: 'Routing Notify' })]));
    api.routeTask.mockReturnValue(
      of(
        taskRouteView({
          taskId: 'task-route',
          target: 'workflow',
          workflowId: 'wf-1',
          runStatus: 'completed',
        })
      )
    );

    const { task, fixture, root } = mountRoutedTask();
    const workflowSelect = drawerSelect(root, 'board-drawer-workflow-select')!;
    workflowSelect.value = 'wf-1';
    workflowSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    drawerButton(root, 'board-route-workflow')!.click();
    fixture.detectChanges();

    expect(api.routeTask).toHaveBeenCalledWith(task.id, {
      target: 'workflow',
      workflowId: 'wf-1',
    });
    const status = root.querySelector('[data-testid="board-route-status"]');
    expect(normalizeText(status?.textContent)).toContain('harness.board.route.workflowDone');
    expect(normalizeText(status?.textContent)).toContain('name=Routing Notify');
    expect(fixture.componentInstance.routeBusy()).toBe(false);
  });

  it('surfaces a route failure through board-route-error', () => {
    api.agents.mockReturnValue(of([agentProfileView({ id: 'agent-1', name: 'Routing Reviewer' })]));
    api.routeTask.mockReturnValue(throwError(() => ({ status: 422, error: 'unknown-agent' })));

    const { fixture, root } = mountRoutedTask();
    const agentSelect = drawerSelect(root, 'board-drawer-agent-select')!;
    agentSelect.value = 'agent-1';
    agentSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    drawerButton(root, 'board-route-agent')!.click();
    fixture.detectChanges();

    const error = root.querySelector('[data-testid="board-route-error"]');
    expect(error?.getAttribute('role')).toBe('alert');
    expect(normalizeText(error?.textContent)).toContain('unknown-agent');
    expect(root.querySelector('[data-testid="board-route-status"]')).toBeNull();
    expect(fixture.componentInstance.routeBusy()).toBe(false);
  });

  it('renders readable 422 copy for the real server error body shape', () => {
    api.agents.mockReturnValue(of([agentProfileView({ id: 'agent-1', name: 'Routing Reviewer' })]));
    api.routeTask.mockReturnValue(
      throwError(() => ({
        name: 'HttpErrorResponse',
        status: 422,
        statusText: 'Unprocessable Entity',
        ok: false,
        url: 'http://127.0.0.1:3195/tasks/task-route/route',
        message: 'Http failure response for http://127.0.0.1:3195/tasks/task-route/route: 422 Unprocessable Entity',
        error: {
          status: 422,
          error: 'Error',
          timestamp: '2026-12-11T12:00:00.000Z',
          path: '/tasks/:id/route',
          method: 'POST',
        },
      }))
    );

    const { fixture, root } = mountRoutedTask();
    const agentSelect = drawerSelect(root, 'board-drawer-agent-select')!;
    agentSelect.value = 'agent-1';
    agentSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    drawerButton(root, 'board-route-agent')!.click();
    fixture.detectChanges();

    const error = root.querySelector('[data-testid="board-route-error"]');
    const text = normalizeText(error?.textContent);
    expect(error?.getAttribute('role')).toBe('alert');
    expect(text).toContain('The request could not be processed');
    expect(text).not.toContain('Http failure response');
    expect(text).not.toContain('422 Unprocessable Entity');
    expect(fixture.componentInstance.routeBusy()).toBe(false);
  });

  it('routes about the task to chat and navigates to the linked session', () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    api.routeTask.mockReturnValue(
      of(
        taskRouteView({
          taskId: 'task-route',
          target: 'chat',
          sessionId: 'session-42',
        })
      )
    );

    const { task, fixture, root } = mountRoutedTask();

    drawerButton(root, 'board-route-chat')!.click();
    fixture.detectChanges();

    expect(api.routeTask).toHaveBeenCalledWith(task.id, {
      target: 'chat',
      title: `Task: ${task.title}`,
    });
    expect(navigate).toHaveBeenCalledWith(['/chat', 'session-42']);
    expect(normalizeText(root.querySelector('[data-testid="board-route-status"]')?.textContent)).toContain(
      'harness.board.route.chatDone'
    );
    expect(fixture.componentInstance.routeBusy()).toBe(false);
  });

  it('clears the routing links of a routed task', () => {
    api.agents.mockReturnValue(of([agentProfileView({ id: 'agent-1', name: 'Routing Reviewer' })]));
    api.unrouteTask.mockReturnValue(
      of(
        taskView({
          id: 'task-route',
          title: 'Route this task',
          status: 'todo',
        })
      )
    );

    const { task, fixture, root } = mountRoutedTask({
      agentProfileId: 'agent-1',
    });

    const clear = drawerButton(root, 'board-route-clear');
    expect(clear).not.toBeNull();
    clear!.click();
    fixture.detectChanges();

    expect(api.unrouteTask).toHaveBeenCalledWith(task.id);
    expect(fixture.componentInstance.routingAgentId()).toBe('');
    expect(normalizeText(root.querySelector('[data-testid="board-route-status"]')?.textContent)).toContain(
      'harness.board.route.cleared'
    );
    expect(api.board).toHaveBeenCalledTimes(2);
  });

  it('shows the open-session action for a chat-routed task and navigates to it', () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    const { root } = mountRoutedTask({ sessionId: 'session-7' });

    const open = drawerButton(root, 'board-open-session');
    expect(open).not.toBeNull();
    open!.click();

    expect(navigate).toHaveBeenCalledWith(['/chat', 'session-7']);
  });

  it('falls back to the legacy free-text assignee when no route exists', () => {
    const { fixture, root } = mountRoutedTask({ assignee: 'mara' });

    const assignee = root.querySelector('[data-testid="board-drawer-assignee"]');
    expect(normalizeText(assignee?.textContent)).toContain('mara');
    expect(root.querySelector('[data-testid="board-drawer-route-kind"]')).toBeNull();
    expect(root.querySelector('[data-testid="board-route-clear"]')).toBeNull();
    expect(
      fixture.componentInstance.routeKind(
        taskView({
          id: 'x',
          title: 'x',
          status: 'todo',
          assignee: 'mara',
        })
      )
    ).toBeNull();
  });

  it('resolves the routed agent name and falls back to the unassigned label', () => {
    api.agents.mockReturnValue(of([agentProfileView({ id: 'agent-1', name: 'Routing Reviewer' })]));

    const { fixture } = mountRoutedTask({ agentProfileId: 'agent-1' });

    expect(fixture.componentInstance.routeLabel(fixture.componentInstance.selectedTask()!)).toBe('Routing Reviewer');
    expect(fixture.componentInstance.routeKind(fixture.componentInstance.selectedTask()!)).toBe('agent');
    expect(fixture.componentInstance.routeLabel(taskView({ id: 'x', title: 'x', status: 'todo' }))).toBe(
      'harness.board.drawer.unassigned'
    );
  });

  it('has no WCAG A/AA axe violations with sources and a selected task', async () => {
    api.board.mockReturnValue(
      of(
        boardView(
          [boardColumn('in_progress', ['in_progress'], [runTask('in_progress')])],
          [{ id: 'jira-1', title: 'Jira', provider: 'jira' }]
        )
      )
    );

    const fixture = mount();
    fixture.componentInstance.selectedId.set('t1');
    fixture.detectChanges();

    await expectNoAxeViolations(harnessRoot(fixture));
  });

  it('renders every scalar theme slot through the rendered DOM', () => {
    const fixture = mountRich();
    const theme = harnessBoardPageTheme;

    for (const slot of [
      theme.root,
      theme.header,
      theme.title,
      theme.toolbar,
      theme.chip,
      theme.chipAction,
      theme.sources,
      theme.newTask,
      theme.alert,
      theme.alertClose,
      theme.workarea,
      theme.board,
      theme.card,
      theme.cardBusy,
      theme.cardSelected,
      theme.cardTop,
      theme.cardId,
      theme.priority,
      theme.spacer,
      theme.source,
      theme.cardTitle,
      theme.cardMeta,
      theme.subs,
      theme.bar,
      theme.barFill,
      theme.cardFoot,
      theme.avatarSm,
      theme.cardAssignee,
      theme.pill,
      theme.pillRun,
      theme.pillCost,
      theme.drawer,
      theme.drawerHead,
      theme.drawerClose,
      theme.drawerTitle,
      theme.drawerMeta,
      theme.dotSep,
      theme.drawerSection,
      theme.fieldLabel,
      theme.assignee,
      theme.avatar,
      theme.assigneeName,
      theme.routeChip,
      theme.graphNode,
      theme.graphIcon,
      theme.graphTitle,
      theme.timeline,
      theme.tl,
      theme.tlTime,
      theme.cost,
      theme.costRow,
      theme.costValue,
      theme.select,
      theme.routeActions,
      theme.routeStatus,
      theme.routeError,
      theme.drawerText,
      theme.budgetRow,
      theme.mono,
      theme.drawerActions,
      theme.action,
      theme.actionPrimary,
      theme.actionGhost,
    ]) {
      expectSlotRendered(fixture, slot);
    }

    api.board.mockReturnValue(throwError(() => ({ status: 500, error: 'boom' })));
    const errorFixture = mount();
    expectSlotRendered(errorFixture, theme.state);
    expectSlotRendered(errorFixture, theme.stateError);
  });

  it('renders every keyed theme record entry through the rendered DOM', () => {
    const theme = harnessBoardPageTheme;

    const rich = mountRich();
    expectSlotRendered(rich, theme.priorityTone.high);
    expectSlotRendered(rich, theme.priorityTone.critical);
    expectSlotRendered(rich, theme.sourceTone.jira);
    expectSlotRendered(rich, theme.sourceTone.github);
    expectSlotRendered(rich, theme.pillTone.success);
    expectSlotRendered(rich, theme.pillTone.brand);
    expectSlotRendered(rich, theme.pillTone.danger);
    expectSlotRendered(rich, theme.pillTone.violet);
    expectSlotRendered(rich, theme.routeTone.agent);
    expectSlotRendered(rich, theme.nodeTone.done);
    expectSlotRendered(rich, theme.nodeTone.in_progress);
    expectSlotRendered(rich, theme.nodeIcon.done);
    expectSlotRendered(rich, theme.nodeIcon.in_progress);
    expectSlotRendered(rich, theme.tlTone.done);
    expectSlotRendered(rich, theme.tlTone.run);

    // A tone must replace the neutral base colours, never stack over them: equal specificity
    // leaves the winner to the compiled Tailwind order and the neutral base wins (B1).
    expectToneExclusive(rich, theme.priorityTone.high, theme.priority);
    expectToneExclusive(rich, theme.priorityTone.critical, theme.priority);
    expectToneExclusive(rich, theme.sourceTone.jira, theme.source);
    expectToneExclusive(rich, theme.sourceTone.github, theme.source);
    expectToneExclusive(rich, theme.pillTone.success, theme.pill);
    expectToneExclusive(rich, theme.pillTone.brand, theme.pill);
    expectToneExclusive(rich, theme.pillTone.danger, theme.pill);
    expectToneExclusive(rich, theme.pillTone.violet, theme.pill);
    expectToneExclusive(rich, theme.nodeTone.done, theme.graphNode);
    expectToneExclusive(rich, theme.nodeTone.in_progress, theme.graphNode);
    expectToneExclusive(rich, theme.nodeIcon.done, theme.graphIcon);
    expectToneExclusive(rich, theme.nodeIcon.in_progress, theme.graphIcon);

    // The composed bases are stripped of the family their tones paint.
    expect(colourTokens(theme.routeChip)).toEqual([]);
    expect(theme.tl.split(/\s+/).filter((token) => token.includes('before:bg-'))).toEqual([]);

    const workflowTask = taskView({ id: 'task-wf', title: 'Workflow task', status: 'todo', workflowId: 'wf-1' });
    api.board.mockReturnValue(of(boardView([boardColumn('todo', ['todo'], [workflowTask])])));
    api.workflows.mockReturnValue(of([workflowView({ id: 'wf-1', name: 'Routing Notify' })]));
    const workflowFixture = mount();
    workflowFixture.componentInstance.selectedId.set('task-wf');
    workflowFixture.detectChanges();
    expectSlotRendered(workflowFixture, theme.routeTone.workflow);

    const chatTask = taskView({ id: 'task-chat', title: 'Chat task', status: 'todo', sessionId: 'session-9' });
    api.board.mockReturnValue(of(boardView([boardColumn('todo', ['todo'], [chatTask])])));
    const chatFixture = mount();
    chatFixture.componentInstance.selectedId.set('task-chat');
    chatFixture.detectChanges();
    expectSlotRendered(chatFixture, theme.routeTone.chat);
  });

  it('exposes the IDecafComponent surface and joins caller classes on the root slot', () => {
    api.board.mockReturnValue(of(boardView([])));
    const mounted = mount({ className: 'caller-class' });
    const component = mounted.componentInstance;

    expect(isSignal(component.className)).toBe(true);
    expect(isSignal(component.uid)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
    expect(isSignal(component.refreshing)).toBe(true);
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-harness-board-page-/);

    const root = harnessRoot(mounted).querySelector('[data-testid="board-page"]') as HTMLElement;
    expect(root.classList.contains('caller-class')).toBe(true);
    expect(root.classList.contains('dcf-harness-board-page')).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    api.board.mockReturnValue(of(boardView([])));
    const mounted = mount();
    const host = harnessRoot(mounted);
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);

    mediaDark.set(true);
    mounted.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);

    mounted.componentRef.setInput('enableDarkMode', false);
    mounted.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
});
