import { signal } from '@angular/core';
import { Subject } from 'rxjs';
import { KanbanHandler } from './KanbanHandler';

const TASKS = [{ title: 'Write brief' }, { title: 'Check contrast' }];

function fakeBoard() {
  return {
    taskMovedEvent: new Subject(),
    items: signal<readonly { title: string }[]>(TASKS),
    filter: signal<((task: { title: string }) => boolean) | null>(null),
    readOnly: signal(false),
    loading: signal(false),
    error: signal<string | null>(null),
  };
}

function setup() {
  const board = fakeBoard();
  const search = { searchEvent: new Subject<string | undefined>(), handleClear: vi.fn() };
  const radio = {
    changeEvent: new Subject<{ value?: unknown }>(),
    handleSelectOption: () => undefined,
    value: signal<unknown>(undefined),
  };
  const badge = { content: signal<string | undefined>('Read-only Off') };
  const handler = new KanbanHandler();
  // The engine calls the resolved member bound to the rendered component.
  void handler.render.call(board, board);
  void handler.render.call(search, search);
  void handler.render.call(radio, radio);
  void handler.render.call(badge, badge);
  return { board, search, radio, badge, handler };
}

describe('KanbanHandler', () => {
  it('filters the board by title while the searchbar emits and clears on empty', async () => {
    const { board, search } = setup();
    await Promise.resolve();
    search.searchEvent.next('CONTR');
    expect(board.filter()?.(TASKS[1])).toBe(true);
    expect(board.filter()?.(TASKS[0])).toBe(false);
    search.searchEvent.next(undefined);
    expect(board.filter()).toBeNull();
  });

  it('maps the selected option to its board state and badge text', async () => {
    const { board, radio, badge } = setup();
    await Promise.resolve();
    const state = () => [board.readOnly(), board.loading(), board.error(), badge.content()];
    expect(state()).toEqual([false, false, null, 'Read-only Off']);
    radio.changeEvent.next({ value: 'read' });
    expect(state()).toEqual([true, false, null, 'Read-only On']);
    radio.changeEvent.next({ value: 'loading' });
    expect(state()).toEqual([false, true, null, 'Loading']);
    radio.changeEvent.next({ value: 'error' });
    expect(state()).toEqual([false, false, 'error', 'Error']);
    radio.changeEvent.next({ value: undefined });
    expect(state()).toEqual([false, false, null, 'Read-only Off']);
  });

  it('subscribes once even when the render hook runs again', async () => {
    const { search, handler } = setup();
    const spy = vi.spyOn(KanbanHandler, 'sync');
    await handler.render.call(search, search);
    search.searchEvent.next('a');
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });

  it('resets term, checks, items, searchbar and checkbox and the badge through the reset click', async () => {
    const { board, search, radio, badge, handler } = setup();
    await Promise.resolve();
    search.searchEvent.next('brief');
    radio.changeEvent.next({ value: 'error' });
    board.items.set([]);
    await handler.handleClick(undefined, undefined, 'other');
    expect(board.error()).toBe('error');
    await handler.handleClick(undefined, undefined, 'reset');
    expect(board.items()).toEqual(TASKS);
    expect(board.filter()).toBeNull();
    expect([board.readOnly(), board.loading(), board.error()]).toEqual([false, false, null]);
    expect(search.handleClear).toHaveBeenCalledTimes(1);
    expect(radio.value()).toBeUndefined();
    expect(badge.content()).toBe('Read-only Off');
    expect(KanbanHandler.term).toBe('');
    expect(KanbanHandler.choice).toBeUndefined();
  });
});
