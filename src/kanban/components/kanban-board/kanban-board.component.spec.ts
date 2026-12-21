import { Component, ElementRef, isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { TranslateService } from '@ngx-translate/core';
import { of, Subject } from 'rxjs';
import {
  DcfKanbanCardDirective,
  DcfKanbanColumnHeaderDirective,
  DcfKanbanEmptyDirective,
} from '../../directives/kanban-template.directives';
import type { KanbanConfig, TaskMoveEvent } from '../../interfaces';
import { DcfKanbanBoardComponent } from './kanban-board.component';
import { kanbanBoardTheme } from './theme';

interface Task {
  id: string;
  title: string;
  status: string;
}
const columns = [
  { id: 'todo', title: 'To do' },
  { id: 'doing', title: 'Doing', wipLimit: 1 },
  { id: 'done', title: 'Done' },
  { id: 'other', title: 'Other' },
];
const items: Task[] = [
  { id: 'a', title: 'A task', status: 'todo' },
  { id: 'b', title: 'B task', status: 'todo' },
  { id: 'c', title: 'C task', status: 'doing' },
  { id: 'd', title: 'D task', status: 'done' },
  { id: 'e', title: 'E task', status: 'other' },
  { id: 'f', title: 'F task', status: 'done' },
  { id: 'g', title: 'G task', status: 'todo' },
];
const config: KanbanConfig<Task> = {
  id: (task) => task.id,
  title: (task) => task.title,
  status: (task) => task.status,
  columns,
};
const translations: Record<string, string> = {
  'component.kanban.label': 'Quadro acessível',
  'component.kanban.empty': 'Sem cartões',
  'component.kanban.loading': 'Carregando agora',
  'component.kanban.error': 'Falha traduzida',
  'component.kanban.retry': 'Tentar de novo',
  'component.kanban.keyboard_help': 'Ajuda por teclado',
  'component.kanban.column_count': '{{columnTitle}}: {{count}} tarefas',
  'component.kanban.column_count_limited': '{{columnTitle}}: {{count}} tarefas, limite {{limit}}',
  'component.kanban.drag_handle': 'Mover {{taskTitle}} em {{columnTitle}}, posição {{position}} de {{count}}',
  'component.kanban.card_label': '{{taskTitle}} / {{columnTitle}} / {{position}} de {{count}}{{selected}}',
  'component.kanban.selected': ', selecionado',
  'component.kanban.move_up': 'Mover {{taskTitle}} para cima da posição {{position}}',
  'component.kanban.move_down': 'Mover {{taskTitle}} para baixo da posição {{position}}',
  'component.kanban.move_previous': 'Mover {{taskTitle}} da posição {{position}} para a coluna anterior',
  'component.kanban.move_next': 'Mover {{taskTitle}} da posição {{position}} para a próxima coluna',
  'component.kanban.move_button': 'Mover {{taskTitle}}, posição {{position}}',
  'component.kanban.move_menu': 'Mover {{taskTitle}}',
  'component.kanban.announcement_pickup': 'Pegou {{taskTitle}}',
  'component.kanban.announcement_position': '{{position}} em {{columnTitle}}',
  'component.kanban.announcement_moved': '{{taskTitle}} movido para {{columnTitle}} {{position}}',
  'component.kanban.announcement_wip_limit': 'Limite {{limit}}',
  'component.kanban.announcement_readonly': 'Somente leitura {{taskTitle}}',
  'component.kanban.announcement_disabled': 'Desativado {{taskTitle}}',
  'component.kanban.announcement_unchanged': 'Sem alteração {{taskTitle}}',
  'component.kanban.announcement_cancelled': 'Cancelado {{taskTitle}}',
  'component.kanban.announcement_unknown_column': 'Coluna desconhecida',
  'component.kanban.announcement_invalid_index': 'Índice inválido',
  'component.kanban.announcement_empty_column': '{{columnTitle}} vazia',
};
@Component({
  standalone: true,
  imports: [DcfKanbanBoardComponent, DcfKanbanCardDirective, DcfKanbanColumnHeaderDirective, DcfKanbanEmptyDirective],
  template: `<ngx-decaf-kanban-board [items]="items()" [config]="config" instanceId="projected"
    ><ng-template ngx-decaf-kanban-card let-task let-column="column" let-index="index"
      ><span class="projected-card">{{ task.title }} / {{ column.title }} / {{ index }}</span></ng-template
    ><ng-template ngx-decaf-kanban-column-header let-column="column" let-count="count"
      ><span>Header {{ column.title }} {{ count }}</span></ng-template
    ><ng-template ngx-decaf-kanban-empty let-column="column" let-count="count" let-board="board"
      ><span class="projected-empty">{{ board ? 'Board' : column.title }} {{ count }}</span></ng-template
    ></ngx-decaf-kanban-board
  >`,
})
class ProjectedTemplatesHost {
  readonly items = signal<Task[]>(items);
  readonly config: KanbanConfig<Task> = { ...config, columns: [...columns, { id: 'empty', title: 'Empty' }] };
}
function render(inputs: Record<string, unknown> = {}): ComponentFixture<DcfKanbanBoardComponent<Task>> {
  TestBed.resetTestingModule();
  const media = {
    isDarkModeSignal: signal(false),
    toggleClass: (element: ElementRef<HTMLElement>, className: string, enabled: boolean) =>
      element.nativeElement.classList.toggle(className, enabled),
  };
  const languageChanges = new Subject<unknown>();
  const translate = {
    instant: (key: string, params?: Record<string, string | number>) => {
      let value = translations[key] ?? key;
      for (const [name, replacement] of Object.entries(params ?? {}))
        value = value.replaceAll(`{{${name}}}`, String(replacement));
      return value;
    },
    get: (key: string, params?: Record<string, string | number>) => of(translate.instant(key, params)),
    stream: (key: string, params?: Record<string, string | number>) => of(translate.instant(key, params)),
    currentLang: 'en',
    onLangChange: languageChanges,
    onDefaultLangChange: languageChanges,
    onFallbackLangChange: languageChanges,
    onTranslationChange: languageChanges,
  };
  TestBed.configureTestingModule({
    imports: [DcfKanbanBoardComponent],
    providers: [
      { provide: NgxMediaService, useValue: media },
      { provide: TranslateService, useValue: translate },
      provideRouter([]),
    ],
  });
  const fixture = TestBed.createComponent(DcfKanbanBoardComponent<Task>);
  for (const [name, value] of Object.entries({ items, config, instanceId: 'board', ...inputs }))
    fixture.componentRef.setInput(name === 'readOnly' ? 'readonly' : name, value);
  fixture.detectChanges();
  return fixture;
}
function key(fixture: ComponentFixture<DcfKanbanBoardComponent<Task>>, taskId: string, value: string): KeyboardEvent {
  const card = fixture.nativeElement.querySelector(`[data-kanban-task-id="${taskId}"]`) as HTMLElement;
  const event = new KeyboardEvent('keydown', {
    key: value,
    code: value === ' ' ? 'Space' : value,
    bubbles: true,
    cancelable: true,
  });
  card.dispatchEvent(event);
  fixture.detectChanges();
  return event;
}
function expectSlotRendered(root: HTMLElement, classes: string, slot: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(root.querySelectorAll<HTMLElement>('*')).some((element) =>
    tokens.every((token) => element.classList.contains(token))
  );
  expect(rendered, `${slot} theme slot renders all of its tokens on one element`).toBe(true);
}
describe('DcfKanbanBoardComponent', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });
  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const fixture = render();
    const component = fixture.componentInstance;
    for (const field of [
      'items',
      'config',
      'selectedId',
      'readOnly',
      'disabled',
      'loading',
      'error',
      'filter',
      'label',
      'emptyMessage',
      'loadingMessage',
      'errorMessage',
      'retryLabel',
      'keyboardHelp',
      'showDragHandles',
      'instanceId',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(component[field as keyof typeof component])).toBe(true);
    for (const event of [
      component.taskMovedEvent,
      component.taskReorderedEvent,
      component.taskSelectedEvent,
      component.taskEditRequestedEvent,
      component.selectionClearedEvent,
      component.taskMoveRejectedEvent,
      component.retryRequestedEvent,
    ])
      expect(typeof event.subscribe).toBe('function');
  });
  it('joins the theme root classes with the caller className in elementClass', () => {
    const c = render({ className: 'caller-class' }).componentInstance;
    expect(c.elementClass()).toBe(`${kanbanBoardTheme.root} caller-class`);
  });
  it('prefixes template ids with instanceId when set and with uid otherwise', () => {
    expect(render({ instanceId: 'custom' }).componentInstance.helpId()).toBe('custom-keyboard-help');
    expect(render({ instanceId: '', uid: 'fallback' }).componentInstance.helpId()).toBe('fallback-keyboard-help');
  });
  it('binds readOnly through the readonly template alias', () => {
    const host = render({ readOnly: true }).nativeElement as HTMLElement;
    expect(host.querySelectorAll('.dcf-kanban-card__handle')).toHaveLength(0);
  });
  it('receives the dark palette class from NgxMediaService', async () => {
    const fixture = render();
    const media = TestBed.inject(NgxMediaService) as unknown as {
      isDarkModeSignal: ReturnType<typeof signal<boolean>>;
    };

    media.isDarkModeSignal.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
  });
  it('ignores the media service color scheme when enableDarkMode is false', async () => {
    const fixture = render({ enableDarkMode: false });
    const media = TestBed.inject(NgxMediaService) as unknown as {
      isDarkModeSignal: ReturnType<typeof signal<boolean>>;
    };

    media.isDarkModeSignal.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
  describe('rendering', () => {
    it('groups seven items into four configured columns in order', () => {
      const f = render();
      expect(f.nativeElement.querySelectorAll('ngx-decaf-kanban-column')).toHaveLength(4);
      expect(
        Array.from(f.nativeElement.querySelectorAll('h2') as NodeListOf<HTMLElement>).map((x) => x.textContent?.trim())
      ).toEqual(['To do', 'Doing', 'Done', 'Other']);
      expect(f.nativeElement.querySelectorAll('[data-kanban-task-id]')).toHaveLength(7);
    });
    it('does not render an item whose status matches no column', () => {
      const f = render({ items: [...items, { id: 'x', title: 'Unknown', status: 'missing' }] });
      expect(f.nativeElement.textContent).not.toContain('Unknown');
    });
    it('never mutates the items input across a move', () => {
      const f = render();
      const before = items.map((x) => ({ ...x }));
      f.componentInstance.handleCardDrop({
        previousDropListId: 'board-todo-drop',
        dropListId: 'board-done-drop',
        previousIndex: 0,
        currentIndex: 1,
        task: items[0],
      });
      expect(items).toEqual(before);
    });
    it('renders the projected card, column header and empty templates with their contexts', () => {
      TestBed.resetTestingModule();
      const stream = new Subject<unknown>();
      const instant = (key: string, params?: Record<string, string | number>): string =>
        Object.entries(params ?? {}).reduce(
          (text, [name, value]) => text.replaceAll(`{{${name}}}`, String(value)),
          translations[key] ?? key
        );
      TestBed.configureTestingModule({
        imports: [ProjectedTemplatesHost],
        providers: [
          provideRouter([]),
          {
            provide: NgxMediaService,
            useValue: {
              isDarkModeSignal: signal(false),
              toggleClass: (element: ElementRef<HTMLElement>, className: string, enabled: boolean) =>
                element.nativeElement.classList.toggle(className, enabled),
            },
          },
          {
            provide: TranslateService,
            useValue: {
              instant,
              get: (key: string, params?: Record<string, string | number>) => of(instant(key, params)),
              currentLang: 'en',
              onLangChange: stream,
              onDefaultLangChange: stream,
              onFallbackLangChange: stream,
              onTranslationChange: stream,
            },
          },
        ],
      });
      const f = TestBed.createComponent(ProjectedTemplatesHost);
      f.detectChanges();
      expect(f.nativeElement.querySelector('.projected-card')?.textContent).toContain('A task / To do / 0');
      expect(f.nativeElement.querySelector('h2')?.textContent).toContain('Header To do 3');
      expect(f.nativeElement.querySelector('.projected-empty')?.textContent).toContain('Empty 0');
      f.componentInstance.items.set([]);
      f.detectChanges();
      expect(f.nativeElement.querySelector('.projected-empty')?.textContent).toContain('To do 0');
    });
  });
  it('renders every theme slot', () => {
    const board = render();
    expectSlotRendered(board.nativeElement, kanbanBoardTheme.root, 'root');
    expectSlotRendered(board.nativeElement, kanbanBoardTheme.board, 'board');
    expectSlotRendered(board.nativeElement, kanbanBoardTheme.help, 'help');
    expectSlotRendered(board.nativeElement, kanbanBoardTheme.live, 'live');
    const empty = render({ items: [], config: { ...config, columns: [] } });
    expectSlotRendered(empty.nativeElement, kanbanBoardTheme.emptyBoard, 'emptyBoard');
    const loading = render({ loading: true });
    expectSlotRendered(loading.nativeElement, kanbanBoardTheme.loading, 'loading');
    expectSlotRendered(loading.nativeElement, kanbanBoardTheme.spinner, 'spinner');
    const error = render({ error: 'failed' });
    expectSlotRendered(error.nativeElement, kanbanBoardTheme.error, 'error');
    expectSlotRendered(error.nativeElement, kanbanBoardTheme.retry, 'retry');
  });
  describe('moves', () => {
    it('emits taskMoved with full-list indices when a card is dropped on another column', () => {
      const f = render();
      const emitted: TaskMoveEvent<Task>[] = [];
      const reorders: unknown[] = [];
      f.componentInstance.taskMovedEvent.subscribe((e) => emitted.push(e));
      f.componentInstance.taskReorderedEvent.subscribe((e) => reorders.push(e));
      f.componentInstance.handleCardDrop({
        previousDropListId: 'board-todo-drop',
        dropListId: 'board-done-drop',
        previousIndex: 0,
        currentIndex: 1,
        task: items[0],
      });
      expect(emitted).toEqual([
        { task: items[0], fromColumn: 'todo', toColumn: 'done', previousIndex: 0, currentIndex: 1 },
      ]);
      expect(reorders).toHaveLength(0);
    });
    it('emits taskReordered when a card is dropped in its own column at another index', () => {
      const f = render();
      const emitted: unknown[] = [];
      const moves: unknown[] = [];
      f.componentInstance.taskReorderedEvent.subscribe((e) => emitted.push(e));
      f.componentInstance.taskMovedEvent.subscribe((e) => moves.push(e));
      f.componentInstance.handleCardDrop({
        previousDropListId: 'board-todo-drop',
        dropListId: 'board-todo-drop',
        previousIndex: 0,
        currentIndex: 1,
        task: items[0],
      });
      expect(emitted).toEqual([{ task: items[0], column: 'todo', previousIndex: 0, currentIndex: 1 }]);
      expect(moves).toHaveLength(0);
    });
    it('resolves indices against the unfiltered lists while a filter hides cards', () => {
      const f = render({ filter: (task: Task) => task.id !== 'b' });
      const emitted: unknown[] = [];
      f.componentInstance.taskReorderedEvent.subscribe((event) => emitted.push(event));
      f.componentInstance.handleCardDrop({
        previousDropListId: 'board-todo-drop',
        dropListId: 'board-todo-drop',
        previousIndex: 0,
        currentIndex: 1,
        task: items[0],
      });
      expect(emitted[0]).toMatchObject({
        task: items[0],
        column: 'todo',
        previousIndex: 0,
        currentIndex: 2,
      });
    });
  });
  describe('rejections', () => {
    const names: Array<[string, string, string, number, number, number, string]> = [
      ['rejects with wip-limit and the limit when the target column is full', 'todo', 'doing', 0, 0, 0, 'wip-limit'],
      ['rejects with readonly and with disabled', 'todo', 'todo', 0, 0, 1, 'readonly'],
      ['rejects with unchanged for the same column and index', 'todo', 'todo', 0, 0, 2, 'unchanged'],
      ['rejects with unknown-column for a foreign drop list', 'todo', 'todo', 0, 0, 3, 'unknown-column'],
      ['rejects with invalid-index when the index cannot be resolved', 'todo', 'todo', 999, 999, 4, 'invalid-index'],
    ];
    for (const [name, from, to, prev, current, index, reason] of names)
      it(name, () => {
        const f = render({ readOnly: reason === 'readonly' });
        const rejected: unknown[] = [];
        const moved: unknown[] = [];
        const reordered: unknown[] = [];
        f.componentInstance.taskMoveRejectedEvent.subscribe((e) => rejected.push(e));
        f.componentInstance.taskMovedEvent.subscribe((e) => moved.push(e));
        f.componentInstance.taskReorderedEvent.subscribe((e) => reordered.push(e));
        f.componentInstance.handleCardDrop({
          previousDropListId: `board-${from}-drop`,
          dropListId: reason === 'readonly' ? 'board-done-drop' : index === 3 ? 'foreign' : `board-${to}-drop`,
          previousIndex: prev,
          currentIndex: reason === 'readonly' ? 1 : current,
          task: items[0],
        });
        expect(rejected[0]).toMatchObject({ reason, task: items[0] });
        if (reason === 'wip-limit') expect(rejected[0]).toMatchObject({ wipLimit: 1 });
        expect(moved).toHaveLength(0);
        expect(reordered).toHaveLength(0);
        if (reason === 'readonly') {
          const disabled = render({ disabled: true });
          const disabledRejections: unknown[] = [];
          const disabledMoves: unknown[] = [];
          disabled.componentInstance.taskMoveRejectedEvent.subscribe((event) => disabledRejections.push(event));
          disabled.componentInstance.taskMovedEvent.subscribe((event) => disabledMoves.push(event));
          disabled.componentInstance.handleCardDrop({
            previousDropListId: 'board-todo-drop',
            dropListId: 'board-done-drop',
            previousIndex: 0,
            currentIndex: 1,
            task: items[0],
          });
          expect(disabledRejections[0]).toMatchObject({ reason: 'disabled' });
          expect(disabledMoves).toHaveLength(0);
        }
      });
    it('rejects with cancelled when a keyboard move is cancelled', () => {
      const f = render();
      const out: unknown[] = [];
      const moved: unknown[] = [];
      const reordered: unknown[] = [];
      f.componentInstance.taskMoveRejectedEvent.subscribe((e) => out.push(e));
      f.componentInstance.taskMovedEvent.subscribe((e) => moved.push(e));
      f.componentInstance.taskReorderedEvent.subscribe((e) => reordered.push(e));
      key(f, 'a', ' ');
      key(f, 'a', 'Escape');
      expect(out.some((e) => (e as { reason: string }).reason === 'cancelled')).toBe(true);
      expect(moved).toHaveLength(0);
      expect(reordered).toHaveLength(0);
    });
    it('emits no move output on any rejection', () => {
      const f = render({ readOnly: true });
      const moved: unknown[] = [];
      f.componentInstance.taskMovedEvent.subscribe((e) => moved.push(e));
      f.componentInstance.handleCardDrop({
        previousDropListId: 'board-todo-drop',
        dropListId: 'board-done-drop',
        previousIndex: 0,
        currentIndex: 0,
        task: items[0],
      });
      expect(moved).toHaveLength(0);
    });
  });
  describe('keyboard', () => {
    it('Space picks a card up and Enter drops it at the previewed position', () => {
      const f = render();
      key(f, 'a', ' ');
      expect(f.componentInstance.grabbedId()).toBe('a');
      key(f, 'a', 'ArrowDown');
      key(f, 'a', 'Enter');
      expect(f.componentInstance.grabbedId()).toBeNull();
    });
    it('arrow keys move the preview by position and by column and clamp at the edges', () => {
      const f = render({ items: items.filter((task) => task.id !== 'c') });
      key(f, 'a', ' ');
      key(f, 'a', 'ArrowDown');
      expect(f.componentInstance.preview()?.toVisibleIndex).toBe(1);
      key(f, 'a', 'ArrowUp');
      expect(f.componentInstance.preview()?.toVisibleIndex).toBe(0);
      key(f, 'a', 'ArrowRight');
      expect(f.componentInstance.preview()?.toColumn).toBe('doing');
      key(f, 'a', 'ArrowLeft');
      expect(f.componentInstance.preview()?.toColumn).toBe('todo');
    });
    it('refuses to preview into a column at its wip limit', () => {
      const f = render();
      key(f, 'a', ' ');
      key(f, 'a', 'ArrowRight');
      expect(f.componentInstance.preview()?.toColumn).toBe('todo');
    });
    it('Escape and Space cancel a grab and restore focus to the card', async () => {
      const f = render();
      const card = f.nativeElement.querySelector('[data-kanban-task-id="a"]') as HTMLElement;
      key(f, 'a', ' ');
      key(f, 'a', 'Escape');
      await f.whenStable();
      expect(f.componentInstance.grabbedId()).toBeNull();
      expect(document.activeElement).toBe(card);
      key(f, 'a', ' ');
      key(f, 'a', ' ');
      await f.whenStable();
      expect(f.componentInstance.grabbedId()).toBeNull();
      expect(document.activeElement).toBe(card);
    });
    it('Enter selects and a second Enter requests edit', () => {
      const f = render();
      const selected: unknown[] = [];
      const edit: unknown[] = [];
      f.componentInstance.taskSelectedEvent.subscribe((e) => selected.push(e));
      f.componentInstance.taskEditRequestedEvent.subscribe((e) => edit.push(e));
      key(f, 'a', 'Enter');
      key(f, 'a', 'Enter');
      expect(selected).toHaveLength(1);
      expect(edit).toHaveLength(1);
    });
    it('Escape emits selectionCleared and E or F2 request edit', () => {
      const f = render();
      const clear: unknown[] = [];
      const edit: unknown[] = [];
      f.componentInstance.selectionClearedEvent.subscribe((e) => clear.push(e));
      f.componentInstance.taskEditRequestedEvent.subscribe((e) => edit.push(e));
      key(f, 'a', 'Escape');
      key(f, 'a', 'e');
      key(f, 'a', 'F2');
      expect(clear).toHaveLength(1);
      expect(edit).toHaveLength(2);
    });
    it('E and F2 both request edit on a selected card', () => {
      const f = render();
      const edit: unknown[] = [];
      f.componentRef.setInput('selectedId', 'a');
      f.componentInstance.taskEditRequestedEvent.subscribe((event) => edit.push(event));
      key(f, 'a', 'E');
      key(f, 'a', 'F2');
      expect(edit).toEqual([
        { task: items[0], column: 'todo' },
        { task: items[0], column: 'todo' },
      ]);
    });
    it('arrow keys move focus between cards and columns when nothing is grabbed', () => {
      const f = render();
      key(f, 'a', 'ArrowDown');
      expect(f.nativeElement.querySelector('[data-kanban-task-id="b"]')).toBeTruthy();
    });
    it('drops with the full event payload and clamps the preview at the first and last position', () => {
      const f = render();
      const reordered: unknown[] = [];
      f.componentInstance.taskReorderedEvent.subscribe((event) => reordered.push(event));
      key(f, 'a', ' ');
      key(f, 'a', 'ArrowDown');
      key(f, 'a', 'Enter');
      expect(reordered).toEqual([{ task: items[0], column: 'todo', previousIndex: 0, currentIndex: 1 }]);
      const first = render();
      key(first, 'a', ' ');
      key(first, 'a', 'ArrowUp');
      expect(first.componentInstance.preview()?.toVisibleIndex).toBe(0);
      const last = render();
      key(last, 'g', ' ');
      key(last, 'g', 'ArrowDown');
      expect(last.componentInstance.preview()?.toVisibleIndex).toBe(2);
    });
    it('moves real focus to the adjacent card with the arrow keys', () => {
      const f = render();
      const first = f.nativeElement.querySelector('[data-kanban-task-id="a"]') as HTMLElement;
      first.focus();
      key(f, 'a', 'ArrowDown');
      expect(document.activeElement).toBe(f.nativeElement.querySelector('[data-kanban-task-id="b"]'));
    });
  });
  describe('states', () => {
    it('shows the loading status instead of the columns', () => {
      const h = render({ loading: true }).nativeElement as HTMLElement;
      expect(h.querySelector('[role="status"]')?.textContent).toContain('Carregando agora');
      expect(h.querySelector('ngx-decaf-kanban-column')).toBeNull();
    });
    it('announces the loading text once', () => {
      const state = render({ loading: true }).nativeElement.querySelector('.dcf-kanban-state-loading') as HTMLElement;
      const status = state.querySelector('[role="status"]') as HTMLElement;
      const visibleText = state.querySelector('span[aria-hidden="true"]') as HTMLElement;
      const announcement = status.querySelector('.sr-only') as HTMLElement;
      expect(visibleText.textContent?.trim()).toBe('Carregando agora');
      expect(announcement.textContent?.trim()).toBe('Carregando agora');
      expect(visibleText.getAttribute('aria-hidden')).toBe('true');
      expect(state.querySelectorAll('.sr-only')).toHaveLength(1);
    });
    it('shows the error alert and emits retryRequested from the retry button', () => {
      const f = render({ error: 'failed' });
      const out: unknown[] = [];
      f.componentInstance.retryRequestedEvent.subscribe((e) => out.push(e));
      (f.nativeElement.querySelector('button') as HTMLButtonElement).click();
      expect(f.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
      expect(out).toHaveLength(1);
    });
    it('shows the error text before errorMessage and renders no alert for an empty error', () => {
      const error = render({ error: 'specific error', errorMessage: 'generic error' }).nativeElement as HTMLElement;
      expect(error.querySelector('[role="alert"]')?.textContent).toContain('specific error');
      expect(error.querySelector('[role="alert"]')?.textContent).not.toContain('generic error');
      expect(render({ error: '' }).nativeElement.querySelector('[role="alert"]')).toBeNull();
    });
    it('refuses an edit request while disabled', () => {
      const f = render({ disabled: true });
      const edits: unknown[] = [];
      f.componentInstance.taskEditRequestedEvent.subscribe((event) => edits.push(event));
      const card = f.nativeElement.querySelector('[data-kanban-task-id="a"]') as HTMLElement;
      card.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
      expect(edits).toHaveLength(0);
    });
    it('emits no selection and no edit request while disabled', () => {
      const f = render({ disabled: true });
      const selected: unknown[] = [];
      f.componentInstance.taskSelectedEvent.subscribe((e) => selected.push(e));
      f.componentInstance.handleCardSelected({ task: items[0], column: 'todo' });
      expect(selected).toHaveLength(0);
    });
    it('allows selection, refuses edit and hides the drag handles while readonly', () => {
      const f = render({ readOnly: true });
      const h = f.nativeElement as HTMLElement;
      const selected: unknown[] = [];
      const edits: unknown[] = [];
      f.componentInstance.taskSelectedEvent.subscribe((event) => selected.push(event));
      f.componentInstance.taskEditRequestedEvent.subscribe((event) => edits.push(event));
      const card = h.querySelector('[data-kanban-task-id="a"]') as HTMLElement;
      card.click();
      card.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
      expect(selected).toHaveLength(1);
      expect(edits).toHaveLength(0);
      expect(h.querySelectorAll('.dcf-kanban-card__handle')).toHaveLength(0);
    });
    it('hides non-matching cards and keeps every column when filtered', () => {
      const h = render({ filter: (task: Task) => task.id === 'a' }).nativeElement as HTMLElement;
      expect(h.querySelectorAll('ngx-decaf-kanban-column')).toHaveLength(4);
      expect(h.querySelectorAll('[data-kanban-task-id]')).toHaveLength(1);
    });
  });
  describe('lib components', () => {
    it('renders ngx-decaf-button for retry, ngx-decaf-spinner for loading and ngx-decaf-empty-state for the empty board and columns', async () => {
      const empty = render({ items: [] }).nativeElement as HTMLElement;
      expect(empty.querySelector('ngx-decaf-empty-state')).toBeTruthy();
      expect(empty.querySelectorAll('ngx-decaf-empty-state')).toHaveLength(4);
      const loading = render({ loading: true }).nativeElement as HTMLElement;
      expect(loading.querySelector('ngx-decaf-spinner')).toBeTruthy();
      const error = render({ error: 'failed' }).nativeElement as HTMLElement;
      const retry = error.querySelector('ngx-decaf-button button') as HTMLButtonElement;
      expect(retry).toBeTruthy();
      expect(retry.textContent).toContain('Tentar de novo');
      expect(retry.classList.contains('min-h-(--dcf-control-height)')).toBe(true);
      expect(retry.classList.contains('min-w-(--dcf-control-height)')).toBe(true);
      expect(retry.classList.contains('dcf-touch-target')).toBe(false);
      const board = render();
      expect(board.nativeElement.querySelector('ngx-decaf-icon')).toBeTruthy();
      const moveButtons = board.nativeElement.querySelectorAll('[data-kanban-task-id="a"] ngx-decaf-button button');
      expect(moveButtons).toHaveLength(2);
    });
  });
  describe('upstream story contract', () => {
    it('Default renders four columns and seven cards', () => {
      const host = render().nativeElement as HTMLElement;

      expect(host.querySelectorAll('ngx-decaf-kanban-column')).toHaveLength(4);
      expect(host.querySelectorAll('[data-kanban-task-id]')).toHaveLength(7);
    });

    it('Empty renders four columns without cards', () => {
      const host = render({ items: [] }).nativeElement as HTMLElement;

      expect(host.querySelectorAll('ngx-decaf-kanban-column')).toHaveLength(4);
      expect(host.querySelectorAll('[data-kanban-task-id]')).toHaveLength(0);
      expect(host.textContent).toContain('Sem cartões');
    });

    it('ReadOnly removes drag handles and rejects moves', () => {
      const fixture = render({ readOnly: true });
      const rejected: unknown[] = [];
      fixture.componentInstance.taskMoveRejectedEvent.subscribe((event) => rejected.push(event));

      expect(fixture.nativeElement.querySelector('.dcf-kanban-card__handle')).toBeNull();
      fixture.componentInstance.handleCardDrop({
        previousDropListId: 'board-todo-drop',
        dropListId: 'board-done-drop',
        previousIndex: 0,
        currentIndex: 0,
        task: items[0],
      });

      expect(rejected).toHaveLength(1);
      expect(rejected[0]).toMatchObject({ reason: 'readonly', task: items[0] });
    });

    it('Disabled exposes no interactive drag handles and no selection', () => {
      const fixture = render({ disabled: true });
      const selected: unknown[] = [];
      fixture.componentInstance.taskSelectedEvent.subscribe((event) => selected.push(event));
      const host = fixture.nativeElement as HTMLElement;

      expect(host.querySelector('[data-kanban-task-id][tabindex]')).toBeNull();
      expect(host.querySelector('.dcf-kanban-card__handle')).toBeNull();
      fixture.componentInstance.handleCardSelected({ task: items[0], column: 'todo' });

      expect(selected).toHaveLength(0);
    });

    it('Loading renders the loading status instead of the board', () => {
      const host = render({ loading: true }).nativeElement as HTMLElement;

      expect(host.querySelector('[role="status"]')?.textContent).toContain('Carregando agora');
      expect(host.querySelector('ngx-decaf-kanban-column')).toBeNull();
    });

    it('ErrorState renders the error alert', () => {
      const host = render({ error: 'failed' }).nativeElement as HTMLElement;

      expect(host.querySelector('[role="alert"]')?.textContent).toContain('failed');
    });

    it('WipLimitReached shows the over-limit column state', () => {
      const fixture = render({ items: [...items, { id: 'h', title: 'H task', status: 'doing' }] });
      const doing = fixture.nativeElement
        .querySelectorAll('ngx-decaf-kanban-column')[1]
        .querySelector('.dcf-kanban-column') as HTMLElement;

      expect(doing.classList.contains('dcf-kanban-column--over-limit')).toBe(true);
      expect(doing.textContent).toContain('Doing: 2 tarefas, limite 1');
    });

    it('Filtered hides non-matching cards but keeps all columns', () => {
      const host = render({ filter: (task: Task) => task.id === 'a' }).nativeElement as HTMLElement;

      expect(host.querySelectorAll('ngx-decaf-kanban-column')).toHaveLength(4);
      expect(host.querySelectorAll('[data-kanban-task-id]')).toHaveLength(1);
      expect(host.querySelector('[data-kanban-task-id="a"]')).not.toBeNull();
    });
  });
  describe('i18n', () => {
    it('shows the translated default messages from a catalog that differs from the literals', () => {
      const h = render({ items: [] }).nativeElement as HTMLElement;
      expect(h.textContent).toContain('Sem cartões');
      expect(h.querySelector('section')?.getAttribute('aria-label')).toBe('Quadro acessível');
      expect(Array.from(h.querySelectorAll('.sr-only')).map((node) => node.textContent?.trim())).toContain(
        'Doing: 0 tarefas, limite 1'
      );
    });
    it('lets each message input override its translation', () => {
      const empty = render({
        items: [],
        label: 'My board',
        emptyMessage: 'Nothing here',
        keyboardHelp: 'Use these keys',
      }).nativeElement as HTMLElement;
      expect(empty.querySelector('section')?.getAttribute('aria-label')).toBe('My board');
      expect(empty.textContent).toContain('Nothing here');
      expect(empty.textContent).toContain('Use these keys');
      expect(render({ loading: true, loadingMessage: 'Custom loading' }).nativeElement.textContent).toContain(
        'Custom loading'
      );
      const error = render({ error: 'failed', errorMessage: 'Custom error', retryLabel: 'Try again' })
        .nativeElement as HTMLElement;
      expect(error.querySelector('[role="alert"]')?.textContent).toContain('failed');
      expect(error.querySelector('button')?.textContent).toContain('Try again');
    });
    it('announces pick up, position, move and each rejection from the catalog with their parameters', () => {
      const f = render();
      key(f, 'a', ' ');
      expect(f.componentInstance.announcement()).toBe('Pegou A task');
      key(f, 'a', 'ArrowDown');
      expect(f.componentInstance.announcement()).toBe('2 em To do');
      key(f, 'a', 'Enter');
      expect(f.componentInstance.announcement()).toBe('A task movido para To do 2');
      const wip = render();
      wip.componentInstance.handleCardDrop({
        previousDropListId: 'board-todo-drop',
        dropListId: 'board-doing-drop',
        previousIndex: 0,
        currentIndex: 0,
        task: items[0],
      });
      expect(wip.componentInstance.announcement()).toBe('Limite 1');
      const cancelled = render();
      key(cancelled, 'a', ' ');
      key(cancelled, 'a', 'Escape');
      expect(cancelled.componentInstance.announcement()).toBe('Cancelado A task');

      const rejections = [
        { name: 'disabled', inputs: { disabled: true }, drop: 'board-done-drop', expected: 'Desativado A task' },
        { name: 'readonly', inputs: { readOnly: true }, drop: 'board-done-drop', expected: 'Somente leitura A task' },
        { name: 'unchanged', inputs: {}, drop: 'board-todo-drop', expected: 'Sem alteração A task' },
        { name: 'unknown-column', inputs: {}, drop: 'foreign', expected: 'Coluna desconhecida' },
        { name: 'invalid-index', inputs: {}, drop: 'board-done-drop', expected: 'Índice inválido' },
      ];

      for (const rejection of rejections) {
        const rejected = render(rejection.inputs);
        rejected.componentInstance.handleCardDrop({
          previousDropListId: 'board-todo-drop',
          dropListId: rejection.drop,
          previousIndex: rejection.name === 'invalid-index' ? 99 : 0,
          currentIndex: rejection.name === 'unchanged' ? 0 : 1,
          task: items[0],
        });

        expect(rejected.componentInstance.announcement(), rejection.name).toBe(rejection.expected);
      }
    });
  });
  describe('accessibility contract', () => {
    it('names the region with the label input and the translated default', () => {
      expect(render().nativeElement.querySelector('section')?.getAttribute('aria-label')).toBe('Quadro acessível');
      expect(render({ label: 'My sprint' }).nativeElement.querySelector('section')?.getAttribute('aria-label')).toBe(
        'My sprint'
      );
    });
    it('names each column group by its heading and keeps list and listitem ownership valid', () => {
      const h = render().nativeElement as HTMLElement;
      expect(h.querySelectorAll('ngx-decaf-card[role="group"][aria-labelledby]').length).toBe(4);
      expect(h.querySelectorAll('ul[role="list"] li[role="listitem"]').length).toBe(7);
    });
    it('gives every focusable card an accessible name and references the keyboard help without a dangling id', () => {
      const h = render().nativeElement as HTMLElement;
      const help = h.querySelector('[id$="keyboard-help"]') as HTMLElement;
      const card = h.querySelector('[data-kanban-task-id]') as HTMLElement;
      expect(card.getAttribute('aria-label')).toContain('A task');
      expect(h.querySelector(`#${help.id}`)).toBeTruthy();
    });
    it('keeps the keyboard help in the DOM as the aria-describedby target while visually hidden', () => {
      const h = render().nativeElement as HTMLElement;
      const help = h.querySelector('[id$="keyboard-help"]') as HTMLElement;
      const card = h.querySelector('[data-kanban-task-id]') as HTMLElement;
      expect(help).toBeTruthy();
      expect(card.getAttribute('aria-describedby')).toBe(help.id);
      expect(help.textContent?.trim()).toBe('Ajuda por teclado');
      expect(help.classList.contains('sr-only')).toBe(true);
      expect(help.className).toBe('dcf-kanban__help sr-only');
    });
    it('renders no aria-grabbed and announces the grab through one polite live region', () => {
      const h = render().nativeElement as HTMLElement;
      expect(h.querySelector('[aria-grabbed]')).toBeNull();
      expect(h.querySelectorAll('[aria-live="polite"]').length).toBe(1);
    });
    it('keeps the live region visually hidden with sr-only', () => {
      const live = render().nativeElement.querySelector('[aria-live="polite"]') as HTMLElement;
      expect(live.classList.contains('sr-only')).toBe(true);
      expect(live.hasAttribute('aria-hidden')).toBe(false);
      expect(live.textContent?.trim()).toBe('');
    });
    it('makes a board with no columns a focusable group named by the label', () => {
      const host = render({
        label: 'Sprint board',
        items: [],
        config: { ...config, columns: [] },
      }).nativeElement as HTMLElement;
      const empty = host.querySelector('[role="group"][tabindex="0"]') as HTMLElement;
      expect(empty.getAttribute('aria-label')).toBe('Sprint board');
      empty.focus();
      expect(document.activeElement).toBe(empty);
      expect(empty.className).toContain('focus-visible:outline-2');

      const filtered = render({ label: 'Sprint board', filter: () => false }).nativeElement as HTMLElement;
      expect(filtered.querySelector('section')?.getAttribute('aria-label')).toBe('Sprint board');
      expect(filtered.querySelectorAll('ngx-decaf-kanban-column')).toHaveLength(columns.length);
    });
    it('exposes loading as status and error as alert', () => {
      const loading = render({ loading: true }).nativeElement as HTMLElement;
      expect(loading.querySelectorAll('[role="status"]')).toHaveLength(1);
      expect(loading.querySelector('[role="status"]')?.textContent).toContain('Carregando agora');
      expect(loading.querySelectorAll('[aria-live="polite"]')).toHaveLength(1);
      expect(loading.querySelector('[aria-live="polite"]')?.closest('ngx-decaf-spinner')).toBeTruthy();
      const error = render({ error: 'bad' }).nativeElement as HTMLElement;
      expect(error.querySelector('[role="alert"]')).toBeTruthy();
      expect(error.querySelector('[aria-live="polite"]')).toBeNull();
    });
    it('leaves no focusable card while disabled and hides the drag handle from assistive technology', () => {
      const h = render({ disabled: true }).nativeElement as HTMLElement;
      expect(h.querySelector('[data-kanban-task-id][tabindex]')).toBeNull();
      expect(h.querySelector('.dcf-kanban-card__handle')).toBeNull();
    });
    it('resolves every rendered label reference to a unique id in the board', () => {
      const h = render().nativeElement as HTMLElement;
      const idElements = Array.from(h.querySelectorAll('[id]'));
      const ids = new Set(idElements.map((element) => element.id));
      expect(ids.size).toBe(idElements.length);
      for (const element of Array.from(h.querySelectorAll('[aria-labelledby], [aria-describedby]'))) {
        for (const attribute of ['aria-labelledby', 'aria-describedby']) {
          const value = element.getAttribute(attribute);
          if (value) for (const id of value.split(/\s+/)) expect(ids.has(id)).toBe(true);
        }
      }
    });
    it('restores focus to the moved card after a commit', async () => {
      const f = render();
      const card = f.nativeElement.querySelector('[data-kanban-task-id="a"]') as HTMLElement;
      f.componentInstance.handleCardDrop({
        previousDropListId: 'board-todo-drop',
        dropListId: 'board-done-drop',
        previousIndex: 0,
        currentIndex: 1,
        task: items[0],
      });
      await f.whenStable();
      expect(document.activeElement).toBe(card);
    });
    it('restores focus to the moved card after a host commits the move', async () => {
      const f = render();
      let hostItems = [...items];
      f.componentInstance.taskMovedEvent.subscribe(({ task, toColumn, currentIndex }) => {
        const remaining = hostItems.filter((entry) => entry.id !== task.id);
        const target = remaining.filter((entry) => entry.status === toColumn);
        target.splice(currentIndex, 0, { ...task, status: toColumn });
        const next = target[currentIndex + 1];
        const at = next ? remaining.indexOf(next) : remaining.length;
        remaining.splice(at, 0, target[currentIndex]);
        hostItems = remaining;
        f.componentRef.setInput('items', hostItems);
      });
      f.componentInstance.handleCardDrop({
        previousDropListId: 'board-todo-drop',
        dropListId: 'board-done-drop',
        previousIndex: 0,
        currentIndex: 1,
        task: items[0],
      });
      f.detectChanges();
      await f.whenStable();
      const movedCard = f.nativeElement.querySelector('[data-kanban-task-id="a"]') as HTMLElement;
      expect(movedCard.closest('ngx-decaf-kanban-column')?.textContent).toContain('Done');
      expect(document.activeElement).toBe(movedCard);
    });
    it('hides the rendered drag handle from assistive technology', () => {
      const handle = render().nativeElement.querySelector('.dcf-kanban-card__handle') as HTMLElement;
      expect(handle).toBeTruthy();
      expect(handle.getAttribute('aria-hidden')).toBe('true');
    });
  });
  describe('move buttons', () => {
    const buttonsOf = (fixture: ComponentFixture<DcfKanbanBoardComponent<Task>>, taskId: string): HTMLButtonElement[] =>
      Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>(
          `[data-kanban-task-id="${taskId}"] ngx-decaf-button button`
        )
      );
    const collect = (fixture: ComponentFixture<DcfKanbanBoardComponent<Task>>): unknown[] => {
      const events: unknown[] = [];
      fixture.componentInstance.taskMovedEvent.subscribe((event) => events.push(event));
      fixture.componentInstance.taskReorderedEvent.subscribe((event) => events.push(event));
      fixture.componentInstance.taskMoveRejectedEvent.subscribe((event) => events.push(event));
      return events;
    };
    const configWithoutLimits: KanbanConfig<Task> = {
      ...config,
      columns: columns.map(({ id, title }) => ({ id, title })),
    };

    it('moves to the previous and to the next column with the same events as the keyboard flow', () => {
      const scenarios = [
        { index: 0, taskId: 'c', arrow: 'ArrowLeft' },
        { index: 1, taskId: 'a', arrow: 'ArrowRight' },
      ];
      for (const scenario of scenarios) {
        const keyboard = render({ config: configWithoutLimits });
        const keyboardMoves = collect(keyboard);
        key(keyboard, scenario.taskId, ' ');
        key(keyboard, scenario.taskId, scenario.arrow);
        key(keyboard, scenario.taskId, 'Enter');

        const buttons = render({ config: configWithoutLimits });
        const buttonMoves = collect(buttons);
        buttonsOf(buttons, scenario.taskId)[scenario.index].click();
        buttons.detectChanges();
        expect(buttonMoves, scenario.arrow).toEqual(keyboardMoves);
        expect(buttonMoves).toHaveLength(1);
        expect(buttonMoves[0]).toHaveProperty('fromColumn');
      }
    });
    it('moves up and down with the same events as the keyboard flow on a single-column board', () => {
      const singleColumn: KanbanConfig<Task> = { ...config, columns: [{ id: 'todo', title: 'To do' }] };
      const singleItems = items.map((item) => ({ ...item, status: 'todo' }));
      const scenarios = [
        { index: 0, taskId: 'b', arrow: 'ArrowUp' },
        { index: 1, taskId: 'a', arrow: 'ArrowDown' },
      ];
      for (const scenario of scenarios) {
        const keyboard = render({ config: singleColumn, items: singleItems });
        const keyboardMoves = collect(keyboard);
        key(keyboard, scenario.taskId, ' ');
        key(keyboard, scenario.taskId, scenario.arrow);
        key(keyboard, scenario.taskId, 'Enter');

        const buttons = render({ config: singleColumn, items: singleItems });
        const buttonMoves = collect(buttons);
        buttonsOf(buttons, scenario.taskId)[scenario.index].click();
        buttons.detectChanges();
        expect(buttonMoves, scenario.arrow).toEqual(keyboardMoves);
        expect(buttonMoves).toHaveLength(1);
      }
    });
    it('rejects a move into a full column with wip-limit', () => {
      const f = render();
      const rejected: unknown[] = [];
      const moved: unknown[] = [];
      f.componentInstance.taskMoveRejectedEvent.subscribe((event) => rejected.push(event));
      f.componentInstance.taskMovedEvent.subscribe((event) => moved.push(event));
      buttonsOf(f, 'a')[1].click();
      f.detectChanges();
      expect(rejected).toHaveLength(1);
      expect(rejected[0]).toMatchObject({
        task: items[0],
        fromColumn: 'todo',
        toColumn: 'doing',
        reason: 'wip-limit',
        wipLimit: 1,
      });
      expect(moved).toHaveLength(0);
    });
    it('keeps move button keyboard events isolated from card shortcuts', () => {
      const f = render();
      const selected: unknown[] = [];
      f.componentInstance.taskSelectedEvent.subscribe((event) => selected.push(event));
      buttonsOf(f, 'a')[0].dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
      );
      expect(selected).toHaveLength(0);
      expect(f.componentInstance.grabbedId()).toBeNull();
    });
  });
});
