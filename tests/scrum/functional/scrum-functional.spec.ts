import { Component, PLATFORM_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateParser, TranslateService, Translation } from '@ngx-translate/core';
import { firstValueFrom, Observable, of } from 'rxjs';
import { DcfKanbanBoardComponent, DcfKanbanCardDirective } from '@decaf-ts/for-angular/kanban';
import {
  DcfScrumBacklogComponent,
  DcfScrumSprintBoardComponent,
  DcfSprintSelectorComponent,
  SCRUM_BACKLOG_COLUMN_ID,
  scrumSprintIdOf,
  type BacklogReorderEvent,
  type BacklogReorderRejectedEvent,
  type ScrumConfig,
  type ScrumSprint,
  type SprintAssignmentRejectedEvent,
  type SprintAssignmentRequestedEvent,
  type SprintBoardMoveEvent,
  type SprintBoardMoveRejectedEvent,
  type SprintBoardReorderEvent,
  type SprintBoardSelectionEvent,
  type SprintSelectionEvent,
} from '@decaf-ts/for-angular/scrum';
import { I18nParser } from '../../../src/lib/i18n';
import realEnTranslations from '../../../src/lib/i18n/data/en.json';

class RealTranslationLoader implements TranslateLoader {
  getTranslation(): Observable<Translation> {
    return of(realEnTranslations as Translation);
  }
}

interface Task {
  id: string;
  title: string;
  status: string;
  sprintId?: string | null;
}

const COLUMNS = [
  { id: 'todo', title: 'To do' },
  { id: 'doing', title: 'In progress' },
  { id: 'done', title: 'Done' },
];

const SPRINTS: readonly ScrumSprint[] = [
  { id: 's1', title: 'Sprint 1' },
  { id: 's2', title: 'Sprint 2', description: 'Second sprint' },
];

function config(): ScrumConfig<Task> {
  return {
    id: (task) => task.id,
    title: (task) => task.title,
    status: (task) => task.status,
    columns: COLUMNS,
    sprint: (task) => task.sprintId,
  };
}

function sprintTasks(): Task[] {
  return [
    { id: 'a', title: 'Alpha', status: 'todo', sprintId: 's1' },
    { id: 'f', title: 'Foxtrot', status: 'todo', sprintId: 's1' },
    { id: 'b', title: 'Bravo', status: 'doing', sprintId: 's1' },
    { id: 'e', title: 'Echo', status: 'done', sprintId: 's1' },
    { id: 'c', title: 'Charlie', status: 'todo', sprintId: 's2' },
    { id: 'd', title: 'Delta', status: 'todo', sprintId: null },
  ];
}

function backlogTasks(): Task[] {
  return [
    { id: 'a', title: 'Alpha', status: 'todo', sprintId: null },
    { id: 'b', title: 'Bravo', status: 'todo', sprintId: 's1' },
    { id: 'c', title: 'Charlie', status: 'todo', sprintId: undefined },
    { id: 'd', title: 'Delta', status: 'todo', sprintId: '' },
  ];
}

function query<T>(fixture: ComponentFixture<unknown>, selector: string): T | null {
  return fixture.nativeElement.querySelector(selector) as T | null;
}

function queryAll<T>(fixture: ComponentFixture<unknown>, selector: string): T[] {
  return Array.from(fixture.nativeElement.querySelectorAll(selector)) as T[];
}

function cardIds(fixture: ComponentFixture<unknown>): string[] {
  return queryAll<HTMLElement>(fixture, '[data-kanban-task-id]').map(
    (node) => node.getAttribute('data-kanban-task-id') as string
  );
}

function childBoardOf(fixture: ComponentFixture<unknown>): DcfKanbanBoardComponent<Task> {
  const debug = fixture.debugElement.query(By.directive(DcfKanbanBoardComponent));
  return debug.componentInstance as DcfKanbanBoardComponent<Task>;
}

function drop(
  board: DcfKanbanBoardComponent<Task>,
  task: Task,
  fromColumn: string,
  toColumn: string,
  previousIndex: number,
  currentIndex: number
): void {
  const instance = board.resolvedInstanceId();
  board.handleCardDrop({
    previousDropListId: `${instance}-${fromColumn}-drop`,
    dropListId: `${instance}-${toColumn}-drop`,
    previousIndex,
    currentIndex,
    task,
  });
}

async function initTranslations(): Promise<void> {
  const translateService = TestBed.inject(TranslateService);
  translateService.setDefaultLang('en');
  await firstValueFrom(translateService.use('en'));
}

function translateImports(): unknown[] {
  return [
    TranslateModule.forRoot({
      loader: { provide: TranslateLoader, useClass: RealTranslationLoader },
      parser: { provide: TranslateParser, useClass: I18nParser },
    }),
  ];
}

interface BacklogHarness {
  fixture: ComponentFixture<DcfScrumBacklogComponent<Task>>;
  backlog: DcfScrumBacklogComponent<Task>;
  reordered: BacklogReorderEvent<Task>[];
  reorderRejected: BacklogReorderRejectedEvent<Task>[];
  requested: SprintAssignmentRequestedEvent<Task>[];
  rejected: SprintAssignmentRejectedEvent<Task>[];
  selected: { task: Task; column: string }[];
  edits: { task: Task; column: string }[];
  retries: number;
  comboboxes(): HTMLElement[];
  chooseSprint(cardIndex: number, optionIndex: number): void;
  board(): DcfKanbanBoardComponent<Task>;
  card(id: string): HTMLElement | null;
}

async function mountBacklog(
  items: readonly Task[],
  patch: Record<string, unknown> = {},
  platform: 'browser' | 'server' = 'browser'
): Promise<BacklogHarness> {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    imports: [DcfScrumBacklogComponent, ...(translateImports() as never[])],
    providers: [provideRouter([]), { provide: PLATFORM_ID, useValue: platform }],
  });
  await initTranslations();
  const fixture = TestBed.createComponent(DcfScrumBacklogComponent<Task>);
  const backlog = fixture.componentInstance;
  const harness: BacklogHarness = {
    fixture,
    backlog,
    reordered: [],
    reorderRejected: [],
    requested: [],
    rejected: [],
    selected: [],
    edits: [],
    retries: 0,
    comboboxes() {
      return queryAll<HTMLElement>(fixture, 'ngx-decaf-select [role="combobox"]');
    },
    chooseSprint(cardIndex: number, optionIndex: number) {
      const combobox = harness.comboboxes()[cardIndex];
      combobox.click();
      fixture.detectChanges();
      const host = combobox.closest('ngx-decaf-select') as HTMLElement;
      const options = host.querySelectorAll('[role="option"]');
      (options[optionIndex] as HTMLElement).click();
      fixture.detectChanges();
    },
    board() {
      return childBoardOf(fixture);
    },
    card(id) {
      return query<HTMLElement>(fixture, `[data-kanban-task-id="${id}"]`);
    },
  };

  backlog.backlogReordered.subscribe((event) => harness.reordered.push(event));
  backlog.backlogReorderRejected.subscribe((event) => harness.reorderRejected.push(event));
  backlog.sprintAssignmentRequested.subscribe((event) => harness.requested.push(event));
  backlog.sprintAssignmentRejected.subscribe((event) => harness.rejected.push(event));
  backlog.taskSelected.subscribe((event) => harness.selected.push(event));
  backlog.taskEditRequested.subscribe((event) => harness.edits.push(event));
  backlog.retryRequested.subscribe(() => (harness.retries += 1));

  fixture.componentRef.setInput('instanceId', 'backlog-verify');
  fixture.componentRef.setInput('config', config());
  fixture.componentRef.setInput('items', items);
  fixture.componentRef.setInput('sprints', SPRINTS);
  for (const [name, value] of Object.entries(patch)) {
    fixture.componentRef.setInput(name, value);
  }
  fixture.detectChanges();
  return harness;
}

interface BoardHarness {
  fixture: ComponentFixture<DcfScrumSprintBoardComponent<Task>>;
  board: DcfScrumSprintBoardComponent<Task>;
  moved: SprintBoardMoveEvent<Task>[];
  reordered: SprintBoardReorderEvent<Task>[];
  selected: SprintBoardSelectionEvent<Task>[];
  edits: SprintBoardSelectionEvent<Task>[];
  rejected: SprintBoardMoveRejectedEvent<Task>[];
  retries: number;
  child(): DcfKanbanBoardComponent<Task>;
  card(id: string): HTMLElement | null;
}

async function mountSprintBoard(
  items: readonly Task[],
  patch: Record<string, unknown> = {},
  platform: 'browser' | 'server' = 'browser'
): Promise<BoardHarness> {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    imports: [DcfScrumSprintBoardComponent, ...(translateImports() as never[])],
    providers: [provideRouter([]), { provide: PLATFORM_ID, useValue: platform }],
  });
  await initTranslations();
  const fixture = TestBed.createComponent(DcfScrumSprintBoardComponent<Task>);
  const board = fixture.componentInstance;
  const harness: BoardHarness = {
    fixture,
    board,
    moved: [],
    reordered: [],
    selected: [],
    edits: [],
    rejected: [],
    retries: 0,
    child() {
      return childBoardOf(fixture);
    },
    card(id) {
      return query<HTMLElement>(fixture, `[data-kanban-task-id="${id}"]`);
    },
  };

  board.taskMoved.subscribe((event) => harness.moved.push(event));
  board.taskReordered.subscribe((event) => harness.reordered.push(event));
  board.taskSelected.subscribe((event) => harness.selected.push(event));
  board.taskEditRequested.subscribe((event) => harness.edits.push(event));
  board.taskMoveRejected.subscribe((event) => harness.rejected.push(event));
  board.retryRequested.subscribe(() => (harness.retries += 1));

  fixture.componentRef.setInput('instanceId', 'sprint-verify');
  fixture.componentRef.setInput('config', config());
  fixture.componentRef.setInput('items', items);
  fixture.componentRef.setInput('sprintId', 's1');
  for (const [name, value] of Object.entries(patch)) {
    fixture.componentRef.setInput(name, value);
  }
  fixture.detectChanges();
  return harness;
}

interface SelectorHarness {
  fixture: ComponentFixture<DcfSprintSelectorComponent>;
  selector: DcfSprintSelectorComponent;
  emitted: SprintSelectionEvent[];
  combobox(): HTMLElement;
  choose(optionIndex: number): SprintSelectionEvent;
}

async function mountSelector(
  patch: Record<string, unknown> = {},
  platform: 'browser' | 'server' = 'browser'
): Promise<SelectorHarness> {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    imports: [DcfSprintSelectorComponent, ...(translateImports() as never[])],
    providers: [provideRouter([]), { provide: PLATFORM_ID, useValue: platform }],
  });
  await initTranslations();
  const fixture = TestBed.createComponent(DcfSprintSelectorComponent);
  const selector = fixture.componentInstance;
  const harness: SelectorHarness = {
    fixture,
    selector,
    emitted: [],
    combobox() {
      return query<HTMLElement>(fixture, 'ngx-decaf-select [role="combobox"]') as HTMLElement;
    },
    choose(optionIndex: number) {
      const combobox = harness.combobox();
      combobox.click();
      fixture.detectChanges();
      const option = queryAll<HTMLElement>(fixture, 'ngx-decaf-select [role="option"]')[optionIndex];
      option.click();
      fixture.detectChanges();
      return harness.emitted.at(-1) as SprintSelectionEvent;
    },
  };
  selector.sprintSelected.subscribe((event) => harness.emitted.push(event));
  fixture.componentRef.setInput('instanceId', 'selector-verify');
  fixture.componentRef.setInput('sprints', SPRINTS);
  for (const [name, value] of Object.entries(patch)) {
    fixture.componentRef.setInput(name, value);
  }
  fixture.detectChanges();
  return harness;
}

@Component({
  standalone: true,
  imports: [DcfScrumBacklogComponent, DcfKanbanCardDirective],
  template: `
    <ngx-decaf-scrum-backlog [items]="items" [config]="config" [sprints]="sprints" instanceId="custom-backlog">
      <ng-template ngx-decaf-kanban-card let-task>
        <span class="custom-backlog-card">{{ task.id }}:{{ task.title }}</span>
      </ng-template>
    </ngx-decaf-scrum-backlog>
  `,
})
class BacklogHostComponent {
  readonly items = backlogTasks();
  readonly config = config();
  readonly sprints = SPRINTS;
}

@Component({
  standalone: true,
  imports: [DcfScrumSprintBoardComponent, DcfKanbanCardDirective],
  template: `
    <ngx-decaf-scrum-sprint-board [items]="items" [config]="config" sprintId="s1" instanceId="custom-sprint">
      <ng-template ngx-decaf-kanban-card let-task>
        <span class="custom-sprint-card">{{ task.id }}:{{ task.title }}</span>
      </ng-template>
    </ngx-decaf-scrum-sprint-board>
  `,
})
class SprintBoardHostComponent {
  readonly items = sprintTasks();
  readonly config = config();
}

describe('scrum public surface', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('exports the three components, the backlog column id, and the sprint helper', () => {
    expect(typeof DcfScrumBacklogComponent).toBe('function');
    expect(typeof DcfScrumSprintBoardComponent).toBe('function');
    expect(typeof DcfSprintSelectorComponent).toBe('function');
    expect(SCRUM_BACKLOG_COLUMN_ID).toBe('backlog');
    expect(typeof scrumSprintIdOf).toBe('function');
  });

  it('normalizes only empty sprint values to backlog', () => {
    const scrum = config();
    expect(scrumSprintIdOf(scrum, { id: 'x', title: 'X', status: 'todo', sprintId: null })).toBeNull();
    expect(scrumSprintIdOf(scrum, { id: 'x', title: 'X', status: 'todo', sprintId: undefined })).toBeNull();
    expect(scrumSprintIdOf(scrum, { id: 'x', title: 'X', status: 'todo', sprintId: '' })).toBeNull();
    expect(scrumSprintIdOf(scrum, { id: 'x', title: 'X', status: 'todo', sprintId: 's1' })).toBe('s1');
    expect(scrumSprintIdOf(scrum, { id: 'x', title: 'X', status: 'todo', sprintId: ' s1 ' })).toBe(' s1 ');
  });

  it('publishes the ngx-decaf-* element selectors', () => {
    const selectorsOf = (type: unknown): string[] => {
      const definition = (type as { ɵcmp?: { selectors?: string[][] } }).ɵcmp;
      return (definition?.selectors ?? []).map((entry) => entry[0]);
    };

    expect(selectorsOf(DcfScrumBacklogComponent)).toContain('ngx-decaf-scrum-backlog');
    expect(selectorsOf(DcfScrumSprintBoardComponent)).toContain('ngx-decaf-scrum-sprint-board');
    expect(selectorsOf(DcfSprintSelectorComponent)).toContain('ngx-decaf-sprint-selector');
  });
});

describe('DcfScrumBacklogComponent — composition and rendering', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('renders only backlog items in a single synthetic backlog column', async () => {
    const harness = await mountBacklog(backlogTasks());
    const board = harness.board();

    expect(board.config().columns).toEqual([{ id: 'backlog', title: 'Backlog' }]);
    expect(board.config().status(backlogTasks()[0])).toBe('backlog');
    expect(cardIds(harness.fixture)).toEqual(['a', 'c', 'd']);
    expect(harness.card('b')).toBeNull();
    expect(queryAll(harness.fixture, '.dcf-kanban-column')).toHaveLength(1);
    expect(query<HTMLElement>(harness.fixture, '.dcf-kanban-column-title')?.textContent?.trim()).toBe('Backlog');
    expect(
      query<HTMLElement>(harness.fixture, '.dcf-kanban-column-count [aria-hidden="true"]')?.textContent?.trim()
    ).toBe('3');
  });

  it('forwards every documented input to the composed board', async () => {
    const filter = (task: Task): boolean => task.id !== 'd';
    const harness = await mountBacklog(backlogTasks(), {
      selectedId: 'a',
      readonly: true,
      disabled: true,
      loading: false,
      error: null,
      filter,
      label: 'Backlog board',
      columnTitle: 'Sprint backlog',
      emptyMessage: 'Nothing queued',
      loadingMessage: 'Fetching backlog',
      errorMessage: 'Backlog failed',
      retryLabel: 'Reload backlog',
      showDragHandles: false,
    });
    const board = harness.board();

    expect(board.selectedId()).toBe('a');
    expect(board.readOnly()).toBe(true);
    expect(board.disabled()).toBe(true);
    expect(board.loading()).toBe(false);
    expect(board.error()).toBeNull();
    expect(board.filter()).toBe(filter);
    expect(board.label()).toBe('Backlog board');
    expect(board.emptyMessage()).toBe('Nothing queued');
    expect(board.loadingMessage()).toBe('Fetching backlog');
    expect(board.errorMessage()).toBe('Backlog failed');
    expect(board.retryLabel()).toBe('Reload backlog');
    expect(board.showDragHandles()).toBe(false);
    expect(board.instanceId()).toBe('backlog-verify');
    expect(board.config().columns[0].title).toBe('Sprint backlog');

    expect(harness.card('d')).toBeNull();
    expect(harness.card('a')).not.toBeNull();
  });

  it('hides drag handles when showDragHandles is false', async () => {
    const visible = await mountBacklog(backlogTasks());
    expect(queryAll(visible.fixture, '.dcf-kanban-card__handle').length).toBeGreaterThan(0);

    const hidden = await mountBacklog(backlogTasks(), { showDragHandles: false });
    expect(queryAll(hidden.fixture, '.dcf-kanban-card__handle')).toHaveLength(0);
  });

  it('renders loading, empty, and error states with forwarded messages', async () => {
    const loading = await mountBacklog(backlogTasks(), { loading: true, loadingMessage: 'Fetching backlog' });
    expect(query(loading.fixture, '.dcf-kanban-board')).toBeNull();
    const loadingBox = query<HTMLElement>(loading.fixture, '.dcf-kanban-state-loading');
    expect(loadingBox?.querySelector('[role="status"]')).toBeTruthy();
    expect(loadingBox?.textContent).toContain('Fetching backlog');

    const empty = await mountBacklog([], { emptyMessage: 'Nothing queued' });
    expect(query<HTMLElement>(empty.fixture, '.dcf-kanban-column-empty')?.textContent?.trim()).toBe('Nothing queued');

    const error = await mountBacklog(backlogTasks(), {
      error: 'Backlog exploded',
      retryLabel: 'Reload backlog',
    });
    const alert = query<HTMLElement>(error.fixture, '[role="alert"]');
    expect(alert?.textContent).toContain('Backlog exploded');
    const retry = alert?.querySelector('button') as HTMLButtonElement;
    expect(retry.textContent?.trim()).toBe('Reload backlog');
    retry.click();
    error.fixture.detectChanges();
    expect(error.retries).toBe(1);
  });

  it('projects a custom card template through [ngx-decaf-kanban-card]', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [BacklogHostComponent, ...(translateImports() as never[])],
      providers: [provideRouter([])],
    });
    await initTranslations();
    const fixture = TestBed.createComponent(BacklogHostComponent);
    fixture.detectChanges();

    expect(queryAll<HTMLElement>(fixture, '.custom-backlog-card').map((node) => node.textContent?.trim())).toEqual([
      'a:Alpha',
      'c:Charlie',
      'd:Delta',
    ]);
    expect(queryAll(fixture, '.dcf-scrum-backlog__title')).toHaveLength(0);
  });
});

describe('DcfScrumBacklogComponent — selection, ordering, and sprint assignment', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('passes selection, edit, and ordering requests without mutating tasks', async () => {
    const items = backlogTasks();
    const snapshot = items.map((task) => ({ ...task }));
    const harness = await mountBacklog(items, { selectedId: 'a' });
    expect(harness.card('a')?.getAttribute('aria-current')).toBe('true');

    harness.card('a')?.click();
    harness.fixture.detectChanges();
    expect(harness.selected.at(-1)).toMatchObject({ task: items[0], column: 'backlog' });

    harness.card('c')?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    harness.fixture.detectChanges();
    expect(harness.edits.at(-1)).toMatchObject({ task: items[2], column: 'backlog' });

    drop(harness.board(), items[2], 'backlog', 'backlog', 1, 0);
    harness.fixture.detectChanges();
    expect(harness.reordered).toEqual([{ task: items[2], previousIndex: 1, currentIndex: 0 }]);
    expect(items).toEqual(snapshot);

    drop(harness.board(), items[0], 'backlog', 'backlog', 0, 0);
    harness.fixture.detectChanges();
    expect(harness.reorderRejected.at(-1)?.reason).toBe('unchanged');
  });

  it('does not turn assignment-select focus, click, or keydown into a card selection', async () => {
    const harness = await mountBacklog(backlogTasks());
    const combobox = harness.comboboxes()[0];

    combobox.focus();
    combobox.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    combobox.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true })
    );
    harness.fixture.detectChanges();

    expect(harness.selected).toHaveLength(0);
    expect(harness.edits).toHaveLength(0);
  });

  it('emits sprintAssignmentRequested without mutating the task and handles assignment rejections', async () => {
    const items = backlogTasks();
    const harness = await mountBacklog(items);

    const firstCombobox = harness.comboboxes()[0];
    firstCombobox.click();
    harness.fixture.detectChanges();
    const options = Array.from(firstCombobox.closest('ngx-decaf-select')!.querySelectorAll('[role="option"]')).map(
      (el) => el.textContent?.trim()
    );
    expect(options).toEqual(['Sprint 1', 'Sprint 2']);
    firstCombobox.click();
    harness.fixture.detectChanges();

    harness.chooseSprint(0, 1);
    expect(harness.requested).toEqual([{ task: items[0], sprintId: 's2', previousSprintId: null }]);
    expect(harness.rejected).toHaveLength(0);
    expect(items[0].sprintId).toBeNull();

    const stubSelect = { setValue: () => undefined } as never;
    harness.backlog.handleAssignment(items[0], 'missing', stubSelect);
    expect(harness.rejected.at(-1)).toEqual({
      task: items[0],
      sprintId: 'missing',
      previousSprintId: null,
      reason: 'unknown-sprint',
    });

    harness.backlog.handleAssignment(items[0], '', stubSelect);
    expect(harness.rejected.at(-1)).toMatchObject({ task: items[0], reason: 'unchanged' });

    const disabled = await mountBacklog(items, { disabled: true });
    disabled.backlog.handleAssignment(items[0], 's1', stubSelect);
    expect(disabled.rejected.at(-1)?.reason).toBe('disabled');

    const readonly = await mountBacklog(items, { readonly: true });
    readonly.backlog.handleAssignment(items[0], 's1', stubSelect);
    expect(readonly.rejected.at(-1)?.reason).toBe('readonly');

    const loading = await mountBacklog(items, { loading: true });
    loading.backlog.handleAssignment(items[0], 's1', stubSelect);
    expect(loading.rejected.at(-1)?.reason).toBe('loading');

    const error = await mountBacklog(items, { error: 'Boom' });
    error.backlog.handleAssignment(items[0], 's1', stubSelect);
    expect(error.rejected.at(-1)?.reason).toBe('error');
  });
});

describe('DcfScrumSprintBoardComponent — scoping, events, and template', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('scopes cards to sprintId and carries sprintId on move, reorder, selection, edit, and rejection', async () => {
    const items = sprintTasks();
    const harness = await mountSprintBoard(items, { selectedId: 'a' });

    expect(query<HTMLElement>(harness.fixture, '.dcf-scrum-sprint-board')?.getAttribute('data-sprint-id')).toBe('s1');
    expect(cardIds(harness.fixture)).toEqual(['a', 'f', 'b', 'e']);
    expect(harness.card('c')).toBeNull();
    expect(harness.card('d')).toBeNull();

    harness.card('a')?.click();
    expect(harness.selected.at(-1)).toMatchObject({ task: items[0], column: 'todo', sprintId: 's1' });

    harness.card('f')?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(harness.edits.at(-1)).toMatchObject({ task: items[1], column: 'todo', sprintId: 's1' });

    drop(harness.child(), items[0], 'todo', 'doing', 0, 0);
    expect(harness.moved.at(-1)).toMatchObject({
      task: items[0],
      fromColumn: 'todo',
      toColumn: 'doing',
      sprintId: 's1',
    });

    drop(harness.child(), items[1], 'todo', 'todo', 1, 0);
    expect(harness.reordered.at(-1)).toMatchObject({
      task: items[1],
      column: 'todo',
      previousIndex: 1,
      currentIndex: 0,
      sprintId: 's1',
    });

    drop(harness.child(), items[0], 'todo', 'todo', 0, 0);
    expect(harness.rejected.at(-1)?.sprintId).toBe('s1');
  });

  it('projects a custom card template through [ngx-decaf-kanban-card]', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [SprintBoardHostComponent, ...(translateImports() as never[])],
      providers: [provideRouter([])],
    });
    await initTranslations();
    const fixture = TestBed.createComponent(SprintBoardHostComponent);
    fixture.detectChanges();

    expect(queryAll<HTMLElement>(fixture, '.custom-sprint-card').map((node) => node.textContent?.trim())).toEqual([
      'a:Alpha',
      'f:Foxtrot',
      'b:Bravo',
      'e:Echo',
    ]);
    expect(queryAll(fixture, '.dcf-scrum-sprint-board__title')).toHaveLength(0);
  });
});

describe('DcfSprintSelectorComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('renders sprint options via ngx-decaf-select and emits controlled sprintSelected', async () => {
    const harness = await mountSelector({ selectedSprintId: 's1', label: 'Choose sprint' });
    harness.combobox().click();
    harness.fixture.detectChanges();
    const options = queryAll<HTMLElement>(harness.fixture, 'ngx-decaf-select [role="option"]').map((o) =>
      o.textContent?.trim()
    );
    expect(options).toEqual(['Sprint 1', 'Sprint 2']);
    harness.combobox().click();
    harness.fixture.detectChanges();

    const event = harness.choose(1);
    expect(event).toEqual({ sprintId: 's2' });
    expect(harness.selector.selectValue()).toBe('s1');

    harness.selector.handleSelection('');
    expect(harness.emitted.at(-1)).toEqual({ sprintId: null });
  });

  it('renders loading and empty statuses cleanly', async () => {
    const loading = await mountSelector({ loading: true });
    const status = query<HTMLElement>(loading.fixture, '.dcf-sprint-selector__status');
    expect(status?.getAttribute('role')).toBe('status');
    expect(loading.fixture.nativeElement.querySelector('[aria-busy="true"]')).toBeTruthy();

    const empty = await mountSelector({ sprints: [] });
    const emptyStatus = query<HTMLElement>(empty.fixture, '.dcf-sprint-selector__status');
    expect(emptyStatus?.getAttribute('role')).toBe('status');
  });
});

describe('packed scrum — server rendering (SSR)', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('renders backlog, sprint board, and selector on the server platform', async () => {
    const backlog = await mountBacklog(backlogTasks(), {}, 'server');
    expect(query<HTMLElement>(backlog.fixture, 'section.dcf-kanban')).not.toBeNull();
    expect(queryAll(backlog.fixture, '.dcf-kanban-column')).toHaveLength(1);
    expect(cardIds(backlog.fixture)).toEqual(['a', 'c', 'd']);

    const board = await mountSprintBoard(sprintTasks(), {}, 'server');
    expect(query<HTMLElement>(board.fixture, 'section.dcf-kanban')).not.toBeNull();
    expect(queryAll(board.fixture, '.dcf-kanban-column')).toHaveLength(3);
    expect(cardIds(board.fixture)).toEqual(['a', 'f', 'b', 'e']);

    const selector = await mountSelector({}, 'server');
    expect(selector.combobox()).toBeTruthy();
  });
});
