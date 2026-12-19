import { ElementRef, isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { of, Subject } from 'rxjs';
import { DcfKanbanCardComponent } from './kanban-card.component';
import { kanbanCardTheme } from './theme';
import type { KanbanConfig } from '../../interfaces';
interface Task {
  id: string;
  title: string;
  status: string;
}
const task = { id: 'a', title: 'A task', status: 'todo' },
  column = { id: 'todo', title: 'To do' };
const config: KanbanConfig<Task> = {
  id: (x) => x.id,
  title: (x) => x.title,
  status: (x) => x.status,
  columns: [column],
};
let activeLanguage = 'en';
let languageChanges: Subject<{ lang: string }>;
function render(inputs: Record<string, unknown> = {}): ComponentFixture<DcfKanbanCardComponent<Task>> {
  TestBed.resetTestingModule();
  activeLanguage = 'en';
  languageChanges = new Subject<{ lang: string }>();
  const translations: Record<string, string> = {
    'component.kanban.card_label': '{{taskTitle}} | {{columnTitle}} | {{position}} of {{count}}{{selected}}',
    'component.kanban.selected': ', selected',
    'component.kanban.drag_handle': 'Move {{taskTitle}} in {{columnTitle}}, position {{position}} of {{count}}',
    'component.kanban.move_up': 'Move {{taskTitle}} up from position {{position}}',
    'component.kanban.move_down': 'Move {{taskTitle}} down from position {{position}}',
    'component.kanban.move_previous': 'Move {{taskTitle}} from position {{position}} to previous column',
    'component.kanban.move_next': 'Move {{taskTitle}} from position {{position}} to next column',
    'component.kanban.move_button': 'Move {{taskTitle}}, position {{position}}',
    'component.kanban.move_menu': 'Move {{taskTitle}}',
  };
  const translateKey = (key: string, params?: Record<string, unknown>): string => {
    const template =
      activeLanguage === 'pt' && key === 'component.kanban.card_label'
        ? 'Cartão {{taskTitle}} / {{columnTitle}} / {{position}} de {{count}}{{selected}}'
        : (translations[key] ?? key);
    return Object.entries(params ?? {}).reduce(
      (text, [name, value]) => text.replaceAll(`{{${name}}}`, String(value)),
      template
    );
  };
  TestBed.configureTestingModule({
    imports: [DcfKanbanCardComponent],
    providers: [
      provideRouter([]),
      {
        provide: NgxMediaService,
        useValue: {
          isDarkModeSignal: signal(false),
          toggleClass: (e: ElementRef<HTMLElement>, c: string, v: boolean) => e.nativeElement.classList.toggle(c, v),
        },
      },
      {
        provide: TranslateService,
        useValue: {
          currentLang: activeLanguage,
          onLangChange: languageChanges,
          onDefaultLangChange: languageChanges,
          onTranslationChange: languageChanges,
          onFallbackLangChange: languageChanges,
          getCurrentLang: () => activeLanguage,
          getFallbackLang: () => 'en',
          get: (key: string, params?: Record<string, unknown>) => of(translateKey(key, params)),
          instant: (key: string, params?: Record<string, unknown>) => translateKey(key, params),
        },
      },
    ],
  });
  const f = TestBed.createComponent(DcfKanbanCardComponent<Task>);
  for (const [k, v] of Object.entries({ task, config, column, index: 0, count: 2, ...inputs }))
    f.componentRef.setInput(k, v);
  f.detectChanges();
  return f;
}
function expectSlotRendered(root: HTMLElement, classes: string, slot: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(root.querySelectorAll<HTMLElement>('*')).some((element) =>
    tokens.every((token) => element.classList.contains(token))
  );
  expect(rendered, `${slot} theme slot renders all of its tokens on one element`).toBe(true);
}
describe('DcfKanbanCardComponent', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });
  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const c = render().componentInstance;
    for (const x of [
      'task',
      'config',
      'column',
      'index',
      'count',
      'selected',
      'grabbed',
      'readOnly',
      'disabled',
      'showHandle',
      'template',
      'helpId',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(c[x as keyof typeof c])).toBe(true);
    expect(typeof c.cardSelectedEvent.subscribe).toBe('function');
    expect(typeof c.cardEditRequestedEvent.subscribe).toBe('function');
    expect(typeof c.cardKeydownEvent.subscribe).toBe('function');
  });
  it('emits cardSelected on click and cardEditRequested on double click unless disabled or readonly', () => {
    const f = render();
    const selected: unknown[] = [],
      edit: unknown[] = [];
    f.componentInstance.cardSelectedEvent.subscribe((e) => selected.push(e));
    f.componentInstance.cardEditRequestedEvent.subscribe((e) => edit.push(e));
    const card = f.nativeElement.querySelector('[role="group"]') as HTMLElement;
    card.click();
    card.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(selected).toHaveLength(1);
    expect(edit).toHaveLength(1);
    const disabled = render({ disabled: true });
    const disabledSelected: unknown[] = [],
      disabledEdit: unknown[] = [];
    disabled.componentInstance.cardSelectedEvent.subscribe((e) => disabledSelected.push(e));
    disabled.componentInstance.cardEditRequestedEvent.subscribe((e) => disabledEdit.push(e));
    const disabledCard = disabled.nativeElement.querySelector('[role="group"]') as HTMLElement;
    disabledCard.click();
    disabledCard.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(disabledSelected).toHaveLength(0);
    expect(disabledEdit).toHaveLength(0);
    const readOnly = render({ readOnly: true });
    const readOnlySelected: unknown[] = [],
      readOnlyEdit: unknown[] = [];
    readOnly.componentInstance.cardSelectedEvent.subscribe((e) => readOnlySelected.push(e));
    readOnly.componentInstance.cardEditRequestedEvent.subscribe((e) => readOnlyEdit.push(e));
    const readOnlyCard = readOnly.nativeElement.querySelector('[role="group"]') as HTMLElement;
    readOnlyCard.click();
    readOnlyCard.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(readOnlySelected).toHaveLength(1);
    expect(readOnlyEdit).toHaveLength(0);
  });
  it('builds the accessible label from the catalog with title, column, position and selected state', () => {
    const h = render({ index: 1, selected: true }).nativeElement as HTMLElement;
    expect(h.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe('A task | To do | 2 of 2, selected');
  });
  it('updates the card accessible name when the app language changes', () => {
    const f = render();
    activeLanguage = 'pt';
    languageChanges.next({ lang: 'pt' });
    f.detectChanges();
    expect(f.nativeElement.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe(
      'Cartão A task / To do / 1 de 2'
    );
  });
  it('removes drag and move controls in read-only and disabled modes', () => {
    for (const state of [{ readOnly: true }, { disabled: true }]) {
      const h = render(state).nativeElement as HTMLElement;
      expect(h.querySelector('.dcf-kanban-card__handle')).toBeNull();
      expect(h.querySelector('.dropdown-toggle')).toBeNull();
      expect(h.querySelector('ngx-decaf-dropdown')).toBeNull();
    }
  });
  it('renders every theme slot including the selected, grabbed, read-only and disabled states', () => {
    const normal = render().nativeElement as HTMLElement;
    expectSlotRendered(normal, kanbanCardTheme.root, 'root');
    expectSlotRendered(normal, kanbanCardTheme.defaultState, 'defaultState');
    expectSlotRendered(normal, kanbanCardTheme.body, 'body');
    expectSlotRendered(normal, kanbanCardTheme.title, 'title');
    expectSlotRendered(normal, kanbanCardTheme.handle, 'handle');
    expectSlotRendered(normal, kanbanCardTheme.moveActions, 'moveActions');
    for (const state of ['selected', 'grabbed', 'readOnly', 'disabled'] as const) {
      expectSlotRendered(
        render(state === 'readOnly' ? { readOnly: true } : { [state]: true }).nativeElement,
        kanbanCardTheme[state],
        state
      );
    }
    expect(kanbanCardTheme.dragPreview).toContain('dcf-kanban-drag-preview');
    expect(kanbanCardTheme.root).toContain('focus-visible');
  });
  it('applies exactly one border, background and text colour utility per state', () => {
    const states = [
      { name: 'defaultState', inputs: {}, forcedBackgrounds: 1 },
      { name: 'selected', inputs: { selected: true }, forcedBackgrounds: 1 },
      { name: 'grabbed', inputs: { grabbed: true }, forcedBackgrounds: 1 },
      { name: 'readOnly', inputs: { readOnly: true }, forcedBackgrounds: 1 },
      { name: 'disabled', inputs: { disabled: true }, forcedBackgrounds: 0 },
    ];
    const variants = [
      { prefix: '', expected: { border: 1, background: 1, text: 1 } },
      { prefix: 'dark:', expected: { border: 1, background: 1, text: 1 } },
    ];

    for (const state of states) {
      const card = render(state.inputs).nativeElement.querySelector('[role="group"]') as HTMLElement;
      const tokens = card.className.split(/\s+/).filter(Boolean);
      const variantExpectations = [
        ...variants,
        {
          prefix: 'forced-colors:',
          expected: { border: 1, background: state.forcedBackgrounds, text: 1 },
        },
      ];

      for (const variant of variantExpectations) {
        const utilities = tokens
          .filter((token) => token.startsWith(variant.prefix))
          .map((token) => token.slice(variant.prefix.length));
        const colors = {
          border: utilities.filter((token) => /^border-(?:gray-|primary-|secondary-light-|\[)/.test(token)),
          background: utilities.filter((token) => /^bg-(?:white$|gray-|primary-|secondary-light-|\[)/.test(token)),
          text: utilities.filter((token) => /^text-(?:gray-|white$|\[)/.test(token)),
        };

        expect(colors.border, `${state.name} ${variant.prefix}border`).toHaveLength(variant.expected.border);
        expect(colors.background, `${state.name} ${variant.prefix}background`).toHaveLength(
          variant.expected.background
        );
        expect(colors.text, `${state.name} ${variant.prefix}text`).toHaveLength(variant.expected.text);
      }
    }
  });
  it('exposes selected and disabled state through current and disabled semantics', () => {
    const selected = render({ selected: true }).nativeElement.querySelector('[role="group"]') as HTMLElement;
    expect(selected.getAttribute('aria-current')).toBe('true');
    const ordinary = render().nativeElement.querySelector('[role="group"]') as HTMLElement;
    expect(ordinary.hasAttribute('aria-current')).toBe(false);
    const disabled = render({ disabled: true }).nativeElement.querySelector('[role="group"]') as HTMLElement;
    expect(disabled.getAttribute('aria-disabled')).toBe('true');
    expect(disabled.hasAttribute('tabindex')).toBe(false);
  });
  it('receives the dark palette class from NgxMediaService', async () => {
    const f = render();
    const media = TestBed.inject(NgxMediaService) as unknown as {
      isDarkModeSignal: ReturnType<typeof signal<boolean>>;
    };
    media.isDarkModeSignal.set(true);
    f.detectChanges();
    await f.whenStable();
    expect(f.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    f.componentRef.setInput('enableDarkMode', false);
    f.detectChanges();
    await f.whenStable();
    expect(f.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
  describe('move buttons', () => {
    function buttons(f: ComponentFixture<DcfKanbanCardComponent<Task>>): HTMLButtonElement[] {
      return Array.from(
        (f.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('ngx-decaf-button button')
      );
    }

    it('renders previous and next buttons on a multi-column board and up and down on a single-column board', () => {
      const multi = render({ columnMoves: true, index: 1 });
      expect(buttons(multi).map((b) => b.getAttribute('aria-label'))).toEqual([
        'Move A task from position 2 to previous column',
        'Move A task from position 2 to next column',
      ]);
      expect(Array.from(multi.nativeElement.querySelectorAll('ngx-decaf-icon')).length).toBeGreaterThanOrEqual(2);
      const single = render({ columnMoves: false, index: 1, count: 3 });
      expect(buttons(single).map((b) => b.getAttribute('aria-label'))).toEqual([
        'Move A task up from position 2',
        'Move A task down from position 2',
      ]);
    });

    it('maps every move action to its arrow icon in the theme', () => {
      expect(kanbanCardTheme.moveIcons).toEqual({
        up: 'arrow-up',
        down: 'arrow-down',
        previous: 'arrow-left',
        next: 'arrow-right',
      });
    });

    it('disables up on the first card and down on the last card, and never disables previous and next', () => {
      const first = render({ columnMoves: false, index: 0, count: 2 });
      expect(buttons(first).map((b) => b.disabled)).toEqual([true, false]);
      const last = render({ columnMoves: false, index: 1, count: 2 });
      expect(buttons(last).map((b) => b.disabled)).toEqual([false, true]);
      const multi = render({ columnMoves: true, index: 0, count: 1 });
      expect(buttons(multi).map((b) => b.disabled)).toEqual([false, false]);
    });

    it('emits cardAction per button and never emits a selection or an edit request, even on double click', () => {
      const f = render({ columnMoves: true });
      const selected: unknown[] = [];
      const edits: unknown[] = [];
      const actions: unknown[] = [];
      f.componentInstance.cardSelectedEvent.subscribe((event) => selected.push(event));
      f.componentInstance.cardEditRequestedEvent.subscribe((event) => edits.push(event));
      f.componentInstance.cardActionEvent.subscribe((event) => actions.push(event));
      const [previous, next] = buttons(f);
      previous.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
      previous.click();
      next.click();
      f.detectChanges();
      expect(actions).toEqual([
        { task, column: 'todo', index: 0, action: 'previous' },
        { task, column: 'todo', index: 0, action: 'next' },
      ]);
      expect(selected).toHaveLength(0);
      expect(edits).toHaveLength(0);
    });
  });
});
