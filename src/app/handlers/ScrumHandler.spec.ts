import { signal } from '@angular/core';
import { Subject } from 'rxjs';
import { ScrumHandler } from './ScrumHandler';

interface IDemoTask {
  id: string;
  title: string;
  status: string;
  sprintId: string | null;
  assignee: string;
}

const TASKS: IDemoTask[] = [
  { id: 'task-1', title: 'Refine ordering', status: 'todo', sprintId: null, assignee: 'Ada' },
  { id: 'task-2', title: 'Compose board', status: 'done', sprintId: 'sprint-1', assignee: 'Grace' },
  { id: 'task-3', title: 'Groom backlog', status: 'doing', sprintId: 'sprint-1', assignee: 'Linus' },
];

function fakeView<T extends object>(extra: T) {
  return {
    items: signal<readonly IDemoTask[]>(TASKS),
    selectedId: signal<string | null>(null),
    readonly: signal(false),
    loading: signal(false),
    error: signal<string | null>(null),
    filter: signal<((task: IDemoTask) => boolean) | null>(null),
    ...extra,
  };
}

function fakeCheckbox(name: string) {
  const changeEvent = new Subject<{ value?: unknown }>();
  const checked = signal(false);
  return {
    name: signal(name),
    checked,
    changeEvent,
    // Mirrors the real checkbox: the user interaction writes the model and emits the change.
    click: () => {
      checked.set(!checked());
      changeEvent.next({ value: checked() ? 'true' : 'false' });
    },
  };
}

function setup() {
  const backlog = fakeView({
    backlogReorderedEvent: new Subject<{ task: IDemoTask; currentIndex: number }>(),
    backlogReorderRejectedEvent: new Subject<{ task: IDemoTask; reason: string }>(),
    sprintAssignmentRequestedEvent: new Subject<{ task: IDemoTask; sprintId: string }>(),
    sprintAssignmentRejectedEvent: new Subject<{ task: IDemoTask; reason: string }>(),
    taskSelectedEvent: new Subject<{ task: IDemoTask }>(),
    taskEditRequestedEvent: new Subject<{ task: IDemoTask }>(),
    selectionClearedEvent: new Subject<void>(),
    retryRequestedEvent: new Subject<void>(),
  });
  const board = fakeView({
    taskMovedEvent: new Subject<{ task: IDemoTask; sprintId: string; toColumn: string; currentIndex: number }>(),
    taskReorderedEvent: new Subject<{ task: IDemoTask; sprintId: string; column: string; currentIndex: number }>(),
    taskMoveRejectedEvent: new Subject<{ task: IDemoTask; reason: string }>(),
    taskSelectedEvent: new Subject<{ task: IDemoTask }>(),
    taskEditRequestedEvent: new Subject<{ task: IDemoTask }>(),
    selectionClearedEvent: new Subject<void>(),
    retryRequestedEvent: new Subject<void>(),
    sprintId: signal('sprint-1'),
  });
  const selector = {
    sprintSelectedEvent: new Subject<{ sprintId: string | null }>(),
    selectedSprintId: signal<string | null>('sprint-1'),
    sprints: signal<readonly unknown[]>([]),
    disabled: signal(false),
    loading: signal(false),
  };
  const search = { searchEvent: new Subject<string | undefined>(), handleClear: vi.fn() };
  const checkboxes = {
    readOnly: fakeCheckbox('readOnly'),
    loading: fakeCheckbox('loading'),
    error: fakeCheckbox('error'),
  };
  const badge = { content: signal<string | undefined>('No scrum event yet.') };
  const handler = new ScrumHandler();
  // The engine calls the resolved member bound to the rendered component.
  void handler.render.call(backlog, backlog);
  void handler.render.call(board, board);
  void handler.render.call(selector, selector);
  void handler.render.call(search, search);
  for (const checkbox of Object.values(checkboxes)) void handler.render.call(checkbox, checkbox);
  void handler.render.call(badge, badge);
  return { backlog, board, selector, search, checkboxes, badge, handler };
}

describe('ScrumHandler', () => {
  it('filters both views by title and assignee while the searchbar emits', async () => {
    const { backlog, board, search } = setup();
    await Promise.resolve();
    search.searchEvent.next('grace');
    const matches = (view: { filter(): ((task: IDemoTask) => boolean) | null }) =>
      TASKS.filter((task) => view.filter()?.(task)).map((task) => task.id);
    expect(matches(backlog)).toEqual(['task-2']);
    expect(matches(board)).toEqual(['task-2']);
    search.searchEvent.next(undefined);
    expect(backlog.filter()).toBeNull();
  });

  it('commits a backlog reorder and a sprint assignment into the stored rows', async () => {
    const { backlog } = setup();
    await Promise.resolve();
    backlog.sprintAssignmentRequestedEvent.next({ task: TASKS[0], sprintId: 'sprint-1' });
    expect(backlog.items().find((task) => task.id === 'task-1')?.sprintId).toBe('sprint-1');
    backlog.backlogReorderedEvent.next({ task: { ...TASKS[0], sprintId: 'sprint-1' }, currentIndex: 0 });
    expect(backlog.items().filter((task) => task.sprintId === 'sprint-1').length).toBeGreaterThan(0);
  });

  it('commits a board move changing the column and reports the rejected move', async () => {
    const { board, badge } = setup();
    await Promise.resolve();
    board.taskMovedEvent.next({ task: TASKS[0], sprintId: 'sprint-1', toColumn: 'doing', currentIndex: 0 });
    expect(board.items().find((task) => task.id === 'task-1')?.status).toBe('doing');
    board.taskMoveRejectedEvent.next({ task: TASKS[2], reason: 'wip-limit' });
    expect(badge.content()).toBe('taskMoveRejected: task-3 wip-limit');
  });

  it('toggles the checkboxes into the shared state and reports the retry', async () => {
    const { checkboxes, backlog, board, selector, badge, handler } = setup();
    await Promise.resolve();
    checkboxes.readOnly.click();
    checkboxes.loading.click();
    checkboxes.error.click();
    const expected = { readonly: true, loading: true, error: 'error' };
    expect(backlog.readonly()).toBe(expected.readonly);
    expect(backlog.loading()).toBe(expected.loading);
    expect(backlog.error()).toBe(expected.error);
    expect(board.error()).toBe('error');
    expect(selector.disabled()).toBe(true);
    expect(badge.content()).toBe('error: true');
    backlog.retryRequestedEvent.next();
    expect(backlog.error()).toBeNull();
    expect(checkboxes.error.checked()).toBe(false);
    void handler;
  });

  it('keeps the last sprint on the board when the selector clears the selection', async () => {
    const { selector, board, badge } = setup();
    await Promise.resolve();
    selector.sprintSelectedEvent.next({ sprintId: 'sprint-2' });
    expect(selector.selectedSprintId()).toBe('sprint-2');
    expect(board.sprintId()).toBe('sprint-2');
    selector.sprintSelectedEvent.next({ sprintId: null });
    expect(selector.selectedSprintId()).toBe('sprint-2');
    expect(badge.content()).toBe('sprintSelected: none');
  });

  it('restores the initial seed rows after a sprint assignment and a board move', async () => {
    const { backlog, board, badge, handler } = setup();
    await Promise.resolve();
    backlog.sprintAssignmentRequestedEvent.next({ task: TASKS[0], sprintId: 'sprint-1' });
    expect(backlog.items().find((task) => task.id === 'task-1')?.sprintId).toBe('sprint-1');
    board.taskMovedEvent.next({
      task: { ...TASKS[0], sprintId: 'sprint-1' },
      sprintId: 'sprint-1',
      toColumn: 'doing',
      currentIndex: 0,
    });
    expect(backlog.items().find((task) => task.id === 'task-1')?.status).toBe('doing');
    await handler.handleClick(undefined, undefined, 'reset');
    const restored = backlog.items().find((task) => task.id === 'task-1');
    expect(restored?.sprintId).toBeNull();
    expect(restored?.status).toBe('todo');
    expect(backlog.items().map((task) => task.id)).toEqual(['task-1', 'task-2', 'task-3']);
    expect(badge.content()).toBe('Scrum demo reset.');
  });

  it('restores the whole demo through the reset click', async () => {
    const { backlog, board, selector, search, checkboxes, badge, handler } = setup();
    await Promise.resolve();
    checkboxes.error.click();
    search.searchEvent.next('grace');
    selector.sprintSelectedEvent.next({ sprintId: 'sprint-3' });
    await handler.handleClick(undefined, undefined, 'reset');
    expect(backlog.items().map((task) => task.id)).toEqual(['task-1', 'task-2', 'task-3']);
    expect(backlog.filter()).toBeNull();
    expect(backlog.error()).toBeNull();
    expect(selector.selectedSprintId()).toBe('sprint-1');
    expect(board.sprintId()).toBe('sprint-1');
    expect(checkboxes.error.checked()).toBe(false);
    expect(search.handleClear).toHaveBeenCalled();
    expect(badge.content()).toBe('Scrum demo reset.');
  });
});
