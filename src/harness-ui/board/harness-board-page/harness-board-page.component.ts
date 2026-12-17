/**
 * @module harness-ui/board/harness-board-page/harness-board-page.component
 * @description Harness board page (`ngx-decaf-harness-board-page`).
 * @summary Standalone kanban page for the harness task board. Renders a page toolbar (project,
 * sources intake, new task), the project-scoped columns and a right-hand task drawer through the
 * external template and the {@link harnessBoardPageTheme} slots; the host palette follows
 * {@link NgxMediaService}. Every read and write goes through {@link HarnessUiApi}; the server owns
 * transition validation, so a rejected move is surfaced as an alert and the board reloads.
 */
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import {
  AngularEngineKeys,
  DcfTranslatePipe,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import {
  DcfKanbanCardDirective,
  DcfKanbanBoardComponent,
  type KanbanConfig,
  type TaskMoveEvent,
  type TaskMoveRejectedEvent,
} from '@decaf-ts/for-angular/kanban';
import { HarnessUiApi } from '../../api/harness-api.service';
import { harnessErrorMessage } from '../../api/errors';
import type { HarnessCostRow } from '../../ai/types';
import type {
  AgentProfileView,
  BoardSourceDescriptor,
  BoardView,
  TaskPriority,
  TaskStatus,
  TaskView,
  WorkflowView,
} from '../../api/types';
import type { IHarnessBoardPageTheme } from './theme';
import { harnessBoardPageTheme } from './theme';

interface TransitionAction {
  readonly status: TaskStatus;
  readonly labelKey: string;
}

interface BoardActivity {
  readonly at: number;
  readonly text: string;
  readonly tone: 'done' | 'run';
}

interface SubtaskProgress {
  readonly done: number;
  readonly total: number;
  readonly percent: number;
}

interface TaskCost {
  readonly input: number;
  readonly output: number;
  readonly total: number;
  readonly currency: string;
}

const NEXT_ACTIONS: Partial<Record<TaskStatus, TransitionAction[]>> = {
  backlog: [{ status: 'todo', labelKey: 'harness.board.action.start' }],
  todo: [{ status: 'in_progress', labelKey: 'harness.board.action.run' }],
  blocked: [{ status: 'in_progress', labelKey: 'harness.board.action.resume' }],
  in_progress: [{ status: 'in_review', labelKey: 'harness.board.action.review' }],
  in_review: [{ status: 'done', labelKey: 'harness.board.action.done' }],
};

/**
 * @description Harness board page (`ngx-decaf-harness-board-page`).
 * @summary Standalone kanban page for the harness task board. Renders a page
 * toolbar (project, sources intake, new task), the project-scoped columns, and
 * a right-hand task drawer with the assigned agent, description, status
 * transition actions, activity and budget. All reads and writes go through
 * {@link HarnessUiApi}; the server owns transition validation, so a rejected
 * move is surfaced as an alert and the board reloads. Column titles follow the
 * Stage-2 proposal (Intake → Planned → In progress → Review → Blocked → Done)
 * while the underlying status ids remain the P1 board-contract values. Every
 * visual class comes from {@link harnessBoardPageTheme}, the component
 * implements {@link IDecafComponent}, and the host palette follows
 * {@link NgxMediaService}.
 * @class HarnessBoardPage
 * @category Harness UI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-board-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe, DcfKanbanBoardComponent, DcfKanbanCardDirective],
  templateUrl: './harness-board-page.component.html',
  styleUrl: './harness-board-page.component.scss',
})
export class HarnessBoardPage implements IDecafComponent {
  /** Theme slots of the board page. */
  protected readonly theme: IHarnessBoardPageTheme = harnessBoardPageTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute, { optional: true });

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-board-page-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  readonly projectId = input<string | null>(null);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly actionError = signal<string | null>(null);
  readonly busy = signal(false);
  readonly view = signal<BoardView | null>(null);
  readonly selectedId = signal<string | null>(null);
  readonly costRows = signal<readonly HarnessCostRow[]>([]);

  /** Agent profiles offered by the task drawer's assignee picker. */
  readonly agentProfiles = signal<readonly AgentProfileView[]>([]);
  /** Workflows offered by the task drawer's assignee picker. */
  readonly workflows = signal<readonly WorkflowView[]>([]);
  /** Selected agent id in the drawer. */
  readonly routingAgentId = signal('');
  /** Selected workflow id in the drawer. */
  readonly routingWorkflowId = signal('');
  /** True while a route/unroute request is in flight. */
  readonly routeBusy = signal(false);
  /** Success feedback for the last route action. */
  readonly routeStatus = signal<string | null>(null);
  /** Error feedback for the last route action. */
  readonly routeError = signal<string | null>(null);

  private lastRoutedSelectionId: string | null = null;

  readonly sources = computed<readonly BoardSourceDescriptor[]>(() => this.view()?.sources ?? []);

  readonly columns = computed(() => this.view()?.columns ?? []);

  readonly tasks = computed<readonly TaskView[]>(() => this.columns().flatMap((column) => column.tasks));

  private readonly statusToColumn = computed(() => {
    const map = new Map<TaskStatus, string>();
    for (const column of this.columns()) {
      for (const status of column.statuses) {
        map.set(status, column.id);
      }
    }
    return map;
  });

  readonly kanbanConfig = computed<KanbanConfig<TaskView>>(() => {
    const map = this.statusToColumn();
    return {
      id: (task) => task.id,
      title: (task) => task.title,
      status: (task) => map.get(task.status) ?? task.status,
      columns: this.columns().map((column) => ({
        id: column.id,
        title: this.columnTitle(column.id, column.title),
      })),
    };
  });

  readonly selectedTask = computed<TaskView | null>(
    () => this.tasks().find((task) => task.id === this.selectedId()) ?? null
  );

  readonly nextActions = computed<readonly TransitionAction[]>(() => {
    const task = this.selectedTask();
    return task ? (NEXT_ACTIONS[task.status] ?? []) : [];
  });

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    this.route?.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const taskId = params.get('taskId');
      if (taskId) this.selectedId.set(taskId);
    });
    effect(() => {
      const projectId = this.projectId();
      this.load(projectId ?? undefined);
      this.loadRoutingCatalogs(projectId ?? undefined);
    });
    effect(() => {
      const task = this.selectedTask();
      if (this.selectedId() === this.lastRoutedSelectionId) return;
      this.lastRoutedSelectionId = this.selectedId();
      this.routingAgentId.set(task?.agentProfileId ?? '');
      this.routingWorkflowId.set(task?.workflowId ?? '');
      this.routeStatus.set(null);
      this.routeError.set(null);
    });
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Joins theme class strings, dropping the empty entries.
   * @summary Composes a base slot with the keyed tone of its state so the
   * template keeps one `[class]` binding per element.
   * @param {Array<string|null|undefined>} parts - class strings to join.
   * @return {string} the joined class string.
   * @method
   */
  protected compose(...parts: (string | null | undefined)[]): string {
    return parts.filter(Boolean).join(' ');
  }

  /**
   * @description Resolves the keyed theme entry for a visual tone.
   * @summary Returns the recorded classes when the key exists, otherwise an
   * empty string so the element keeps only its base slot.
   * @param {Readonly<Record<string, string>>} record - keyed theme record.
   * @param {string|null|undefined} key - state key selected by the template.
   * @return {string} the tone classes, or an empty string.
   * @method
   */
  protected toneClass(record: Readonly<Record<string, string>>, key: string | null | undefined): string {
    return (key && record[key]) || '';
  }

  /**
   * @description Computes the card classes of a board task.
   * @summary Composes the card base with the busy and selected modifiers when
   * they apply; the modifier slots repeat the base classes they compose.
   * @param {TaskView} task - the rendered task.
   * @return {string} the card class string.
   * @method
   */
  protected cardClass(task: TaskView): string {
    const busy = this.busy();
    const selected = this.selectedId() === task.id;
    if (busy && selected) return `${this.theme.cardBusy} ${this.theme.cardSelected}`;
    if (busy) return this.theme.cardBusy;
    if (selected) return this.theme.cardSelected;
    return this.theme.card;
  }

  /**
   * @description Display title for a board column.
   * @summary Maps the P1 status/column id to the Stage-2 proposal label, falling
   * back to the server-provided title when no translation exists.
   * @param {string} id - column id from the board contract.
   * @param {string} fallback - server-provided title.
   * @return {string} the display label.
   * @method
   */
  columnTitle(id: string, fallback: string): string {
    const key = `harness.board.column.${id}`;
    const value = this.translate.instant(key);
    return typeof value === 'string' && value && value !== key ? value : fallback;
  }

  columnTitleFor(status: TaskStatus): string {
    const columnId = this.statusToColumn().get(status) ?? status;
    return this.columnTitle(columnId, columnId);
  }

  shortId(id: string): string {
    return id.length > 8 ? id.slice(0, 8) : id;
  }

  /** Two-letter avatar initials for an agent/workflow/assignee label. */
  initials(label: string): string {
    const words = label
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter(Boolean);
    if (!words.length) return '–';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
  }

  /** Compact P-code used by the board cards, mirroring the mockups. */
  priorityCode(priority: TaskPriority): string {
    switch (priority) {
      case 'critical':
        return 'P0';
      case 'high':
        return 'P1';
      case 'medium':
        return 'P2';
      default:
        return 'P3';
    }
  }

  /** Child tasks of a card in the same board graph. */
  childTasks(task: TaskView): readonly TaskView[] {
    return this.tasks().filter((candidate) => candidate.parentId === task.id);
  }

  subtaskProgress(task: TaskView): SubtaskProgress | null {
    const children = this.childTasks(task);
    if (!children.length) return null;
    const done = children.filter((child) => child.status === 'done').length;
    return {
      done,
      total: children.length,
      percent: Math.round((done / children.length) * 100),
    };
  }

  cardMeta(task: TaskView): string {
    const updated = `${this.translate.instant('harness.board.card.updated')} ${this.relativeTime(task.updatedAt)}`;
    const children = this.childTasks(task).length;
    if (!children) return updated;
    return `${updated} · ${children} ${this.translate.instant('harness.board.card.subtasks')}`;
  }

  relativeTime(value: number): string {
    if (!Number.isFinite(value)) return '—';
    const delta = Math.max(0, Date.now() - value);
    const minutes = Math.floor(delta / 60000);
    if (minutes < 1) return this.translate.instant('harness.board.time.now');
    if (minutes < 60) return `${minutes}${this.translate.instant('harness.board.time.minutes')}`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}${this.translate.instant('harness.board.time.hours')}`;
    const days = Math.floor(hours / 24);
    return `${days}${this.translate.instant('harness.board.time.days')}`;
  }

  formatTime(value: number): string {
    try {
      return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '—';
    }
  }

  isRunning(task: TaskView): boolean {
    return task.status === 'in_progress' && Boolean(this.routeKind(task));
  }

  statusLabel(task: TaskView): string {
    if (task.status === 'in_progress') {
      return this.translate.instant(
        this.isRunning(task) ? 'harness.board.card.running' : 'harness.board.status.in_progress'
      );
    }
    return this.translate.instant('harness.board.status.' + task.status);
  }

  statusTone(task: TaskView): 'success' | 'brand' | 'danger' | 'violet' | 'neutral' {
    switch (task.status) {
      case 'done':
        return 'success';
      case 'in_progress':
        return 'brand';
      case 'blocked':
        return 'danger';
      case 'in_review':
        return 'violet';
      default:
        return 'neutral';
    }
  }

  statusGlyph(task: TaskView): string {
    if (task.status === 'done') return '✓';
    if (task.status === 'in_progress') return '▶';
    if (task.status === 'blocked') return '!';
    return '◌';
  }

  drawerChildren(): readonly TaskView[] {
    const task = this.selectedTask();
    return task ? this.childTasks(task) : [];
  }

  /** Cost rows rolled up for a single task. */
  private taskCost(task: TaskView): TaskCost | null {
    const rows = this.costRows().filter(
      (row) =>
        row.taskId === task.id ||
        (Boolean(task.sessionId) && row.sessionId === task.sessionId) ||
        (Boolean(task.runId) && row.runId === task.runId)
    );
    if (!rows.length) return null;
    return rows.reduce<TaskCost>(
      (acc, row) => ({
        input: acc.input + (row.inputTokens ?? 0),
        output: acc.output + (row.outputTokens ?? 0),
        total: acc.total + (row.totalCost ?? 0),
        currency: row.currency || acc.currency,
      }),
      { input: 0, output: 0, total: 0, currency: 'USD' }
    );
  }

  costForTask(task: TaskView): string {
    const cost = this.taskCost(task);
    if (!cost) return '';
    try {
      return new Intl.NumberFormat([], { style: 'currency', currency: cost.currency }).format(cost.total);
    } catch {
      return `${cost.total.toFixed(2)} ${cost.currency}`;
    }
  }

  tokenSummary(task: TaskView): string {
    const cost = this.taskCost(task);
    if (!cost) return '—';
    return `${this.compactTokens(cost.input)} / ${this.compactTokens(cost.output)}`;
  }

  private compactTokens(value: number): string {
    if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
    return String(value);
  }

  activityFor(task: TaskView): readonly BoardActivity[] {
    const entries: BoardActivity[] = [
      {
        at: task.createdAt,
        text: this.translate.instant('harness.board.activity.created'),
        tone: 'done',
      },
    ];
    if (task.agentProfileId || task.workflowId) {
      entries.push({
        at: task.updatedAt,
        text: `${this.translate.instant('harness.board.activity.routed')} ${this.routeLabel(task)}`,
        tone: 'run',
      });
    }
    entries.push({
      at: task.updatedAt,
      text: `${this.translate.instant('harness.board.activity.status')}: ${this.statusLabel(task)}`,
      tone: task.status === 'done' ? 'done' : 'run',
    });
    for (const child of this.childTasks(task)) {
      entries.push({
        at: child.updatedAt,
        text: `${child.title} — ${this.statusLabel(child)}`,
        tone: child.status === 'done' ? 'done' : 'run',
      });
    }
    return entries.sort((a, b) => a.at - b.at).slice(-6);
  }

  reload(): void {
    this.load(this.projectId() ?? undefined);
  }

  load(projectId?: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.loadCosts();
    this.api
      .board(projectId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (view) => {
          this.view.set(view);
          this.loading.set(false);
        },
        error: (error: unknown) => {
          this.error.set(harnessErrorMessage(error));
          this.loading.set(false);
        },
      });
  }

  private loadCosts(): void {
    if (typeof this.api.aiCostRows !== 'function') {
      this.costRows.set([]);
      return;
    }
    this.api
      .aiCostRows()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rows) => this.costRows.set(rows ?? []),
        error: () => this.costRows.set([]),
      });
  }

  private loadRoutingCatalogs(projectId?: string): void {
    this.api
      .agents()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (agents) => this.agentProfiles.set(agents ?? []),
        error: () => this.agentProfiles.set([]),
      });
    this.api
      .workflows(projectId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (workflows) => this.workflows.set(workflows ?? []),
        error: () => this.workflows.set([]),
      });
  }

  /**
   * @description Display label for a task's current assignee.
   * @summary Resolves the routed agent or workflow name, falling back to the
   * legacy free-text assignee and then to the "unassigned" label.
   * @param {TaskView} task - the task to describe.
   * @return {string} the display label.
   * @method
   */
  routeLabel(task: TaskView): string {
    if (task.agentProfileId) {
      const agent = this.agentProfiles().find((candidate) => candidate.id === task.agentProfileId);
      return agent?.name ?? task.agentProfileId;
    }
    if (task.workflowId) {
      const workflow = this.workflows().find((candidate) => candidate.id === task.workflowId);
      return workflow?.name ?? task.workflowId;
    }
    return task.assignee || this.translate.instant('harness.board.drawer.unassigned');
  }

  /** Route kind shown as a chip in the drawer, or `null` when unassigned. */
  routeKind(task: TaskView): 'agent' | 'workflow' | 'chat' | null {
    if (task.agentProfileId) return 'agent';
    if (task.workflowId) return 'workflow';
    if (task.sessionId) return 'chat';
    return null;
  }

  onAgentPick(event: Event): void {
    this.routingAgentId.set((event.target as HTMLSelectElement).value);
  }

  onWorkflowPick(event: Event): void {
    this.routingWorkflowId.set((event.target as HTMLSelectElement).value);
  }

  /** Route the task to the selected agent and start (or reuse) its run. */
  routeWithAgent(task: TaskView): void {
    const agentProfileId = this.routingAgentId();
    if (this.routeBusy() || !agentProfileId) return;
    this.routeBusy.set(true);
    this.routeStatus.set(null);
    this.routeError.set(null);
    this.api
      .routeTask(task.id, { target: 'agent', agentProfileId })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.routeBusy.set(false);
          this.routeStatus.set(
            this.translate.instant('harness.board.route.agentDone', {
              name: this.routeLabel(result.route),
              status: result.runStatus ?? result.status,
            })
          );
          this.reload();
        },
        error: (error: unknown) => {
          this.routeBusy.set(false);
          this.routeError.set(harnessErrorMessage(error));
        },
      });
  }

  /** Route the task to the selected workflow and start (or reuse) its run. */
  routeWithWorkflow(task: TaskView): void {
    const workflowId = this.routingWorkflowId();
    if (this.routeBusy() || !workflowId) return;
    this.routeBusy.set(true);
    this.routeStatus.set(null);
    this.routeError.set(null);
    this.api
      .routeTask(task.id, { target: 'workflow', workflowId })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.routeBusy.set(false);
          this.routeStatus.set(
            this.translate.instant('harness.board.route.workflowDone', {
              name: this.routeLabel(result.route),
              status: result.runStatus ?? result.status,
            })
          );
          this.reload();
        },
        error: (error: unknown) => {
          this.routeBusy.set(false);
          this.routeError.set(harnessErrorMessage(error));
        },
      });
  }

  /**
   * @description Open (or create) the conversation linked to a task.
   * @summary Routes the task to the `chat` target, then navigates to the created
   * or reused session so the page shows the task-context-seeded conversation.
   * @param {TaskView} task - the task to discuss.
   * @return {void}
   * @method
   */
  chatAboutTask(task: TaskView): void {
    if (this.routeBusy()) return;
    this.routeBusy.set(true);
    this.routeStatus.set(null);
    this.routeError.set(null);
    this.api
      .routeTask(task.id, { target: 'chat', title: `Task: ${task.title}` })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.routeBusy.set(false);
          if (!result.sessionId) {
            this.routeError.set(this.translate.instant('harness.board.route.noSession'));
            return;
          }
          this.routeStatus.set(this.translate.instant('harness.board.route.chatDone'));
          void this.router.navigate(['/chat', result.sessionId]);
        },
        error: (error: unknown) => {
          this.routeBusy.set(false);
          this.routeError.set(harnessErrorMessage(error));
        },
      });
  }

  /** Navigate to the conversation already linked to a task. */
  openSession(task: TaskView): void {
    if (!task.sessionId) return;
    void this.router.navigate(['/chat', task.sessionId]);
  }

  /** Clear every routing link on a task without cancelling the run/session. */
  clearRoute(task: TaskView): void {
    if (this.routeBusy()) return;
    this.routeBusy.set(true);
    this.routeStatus.set(null);
    this.routeError.set(null);
    this.api
      .unrouteTask(task.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.routeBusy.set(false);
          this.routingAgentId.set('');
          this.routingWorkflowId.set('');
          this.routeStatus.set(this.translate.instant('harness.board.route.cleared'));
          this.reload();
        },
        error: (error: unknown) => {
          this.routeBusy.set(false);
          this.routeError.set(harnessErrorMessage(error));
        },
      });
  }

  newTask(): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.actionError.set(null);
    this.api
      .createTask({
        title: this.translate.instant('harness.board.toolbar.newTask'),
        status: 'backlog',
        projectId: this.projectId() ?? undefined,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.reload();
        },
        error: (error: unknown) => {
          this.busy.set(false);
          this.actionError.set(harnessErrorMessage(error));
        },
      });
  }

  /**
   * @description Trigger source intake for the board page's active project.
   * @summary Calls {@link HarnessUiApi.boardIntake} with the current
   * `projectId()` (or `undefined` when the page is not project-scoped), then
   * reloads the board on success. Guards concurrent actions via `busy()` and
   * surfaces failures through `actionError`.
   * @param {string} sourceId - identifier of the board source to import from.
   * @return {void}
   * @method
   */
  intake(sourceId: string): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.actionError.set(null);
    this.api
      .boardIntake(sourceId, this.projectId() ?? undefined)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.reload();
        },
        error: (error: unknown) => {
          this.busy.set(false);
          this.actionError.set(harnessErrorMessage(error));
        },
      });
  }

  transition(task: TaskView, status: TaskStatus): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.actionError.set(null);
    this.api
      .transitionTask(task.id, status)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.reload();
        },
        error: (error: unknown) => {
          this.busy.set(false);
          this.actionError.set(harnessErrorMessage(error));
          this.reload();
        },
      });
  }

  onMoved(event: TaskMoveEvent<TaskView>): void {
    const target = this.columns().find((column) => column.id === event.toColumn);
    const status = target?.statuses[0];
    if (!status) {
      this.reload();
      return;
    }
    this.transition(event.task, status);
  }

  onMoveRejected(event: TaskMoveRejectedEvent<TaskView>): void {
    this.actionError.set(this.translate.instant('harness.board.moveRejected', { reason: event.reason }));
    this.reload();
  }
}
