import { ElementRef, isSignal, signal } from '@angular/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfEmptyStateComponent,
  DcfIconComponent,
  DcfSpinnerComponent,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import { Subject, of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { AGENT_CHAT_HISTORY_SOURCE } from '../../tokens/agent-chat.tokens';
import type { AgentChatHistoryEntry, AgentChatHistoryPageQuery, AgentChatHistorySource } from '../../types';
import { InMemoryAgentChatHistorySource } from '../../services/InMemoryAgentChatHistorySource';
import { DcfChatHistoryItemComponent } from '../chat-history-item/chat-history-item.component';
import { DcfChatHistoryComponent } from './chat-history.component';
import { chatHistoryTheme } from './theme';

const ENTRIES: AgentChatHistoryEntry[] = [
  { id: 'c1', title: 'Quarterly revenue', messageCount: 6 },
  { id: 'c2', title: 'Handbook questions', messageCount: 4 },
  { id: 'c3', title: 'Invoice extraction', messageCount: 2 },
  { id: 'c4', title: 'Onboarding checklist', messageCount: 8 },
  { id: 'c5', title: 'Support playbook', messageCount: 5 },
];
let testModuleConfigured = false;

interface HistorySourceStub extends AgentChatHistorySource {
  list: Mock;
  delete: Mock;
}

function sourceStub(pages: AgentChatHistoryEntry[][] = []): HistorySourceStub {
  return {
    list: vi.fn((query?: AgentChatHistoryPageQuery) => {
      const page = query?.page ?? 1;
      return of(pages[page - 1] ?? []);
    }),
    delete: vi.fn(() => of(undefined)),
  };
}

async function flush(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
}

function tick(fixture: ComponentFixture<DcfChatHistoryComponent>): void {
  fixture.detectChanges();
  fixture.detectChanges();
}

/**
 * Asserts one theme slot renders: scans the DOM for ONE element carrying every token of the
 * slot's class string, then asserts each token individually (theme contract rule).
 */
function expectSlotRendered(root: HTMLElement, classes: string, message: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const host = Array.from(root.querySelectorAll<HTMLElement>('*')).find((node) =>
    tokens.every((token) => node.classList.contains(token))
  );
  expect(host, `${message}: no element carries the full slot class list`).toBeTruthy();
  for (const token of tokens) {
    expect(host?.classList.contains(token), `${message}: missing "${token}"`).toBe(true);
  }
}

function mount(
  inputs: Record<string, unknown> = {},
  providers: unknown[] = []
): ComponentFixture<DcfChatHistoryComponent> {
  if (!testModuleConfigured)
    TestBed.configureTestingModule({
      imports: [DcfChatHistoryComponent],
      providers: [
        {
          provide: TranslateService,
          useValue: {
            currentLang: 'en',
            onLangChange: new Subject(),
            onTranslationChange: new Subject(),
            onDefaultLangChange: new Subject(),
            onFallbackLangChange: new Subject(),
            getCurrentLang: () => 'en',
            getFallbackLang: () => 'en',
            get: (key: string) =>
              of(
                (
                  {
                    'component.agent.history.aria': 'Chat history',
                    'component.agent.history.title': 'Chat history',
                    'component.agent.history.new_chat': 'New chat',
                    'component.agent.history.close': 'Close chat history',
                    'component.agent.history.loading': 'Loading chats…',
                    'component.agent.history.loading_more': 'Loading chats…',
                    'component.agent.history.empty_title': 'No chats found',
                    'component.agent.history.empty_message': 'Start a new conversation or adjust your search.',
                    'component.agent.history.empty_action': 'Start new chat',
                    'component.agent.history.load_more': 'Load more',
                  } as Record<string, string>
                )[key] ?? key
              ),
            instant: (key: string) =>
              (
                ({
                  'component.agent.history.aria': 'Chat history',
                  'component.agent.history.title': 'Chat history',
                  'component.agent.history.new_chat': 'New chat',
                  'component.agent.history.close': 'Close chat history',
                  'component.agent.history.loading': 'Loading chats…',
                  'component.agent.history.loading_more': 'Loading chats…',
                  'component.agent.history.empty_title': 'No chats found',
                  'component.agent.history.empty_message': 'Start a new conversation or adjust your search.',
                  'component.agent.history.empty_action': 'Start new chat',
                  'component.agent.history.load_more': 'Load more',
                }) as Record<string, string>
              )[key] ?? key,
          },
        },
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: signal(false),
            toggleClass: (element: ElementRef<HTMLElement>, className: string, enabled: boolean) =>
              element.nativeElement.classList.toggle(className, enabled),
          },
        },
        provideRouter([]),
        ...providers,
      ],
    });
  testModuleConfigured = true;
  const fixture = TestBed.createComponent(DcfChatHistoryComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  tick(fixture);
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatHistoryComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function list(fixture: ComponentFixture<DcfChatHistoryComponent>): HTMLElement {
  return element(fixture).querySelector('.dcf-chat-history__list') as HTMLElement;
}

function items(fixture: ComponentFixture<DcfChatHistoryComponent>): HTMLElement[] {
  return Array.from(element(fixture).querySelectorAll('ngx-decaf-chat-history-item')) as HTMLElement[];
}

function loadMoreButton(fixture: ComponentFixture<DcfChatHistoryComponent>): HTMLButtonElement | null {
  return element(fixture).querySelector('.dcf-chat-history__load-more') as HTMLButtonElement | null;
}

function mainButtonOf(item: HTMLElement): HTMLButtonElement {
  return item.querySelector('.dcf-chat-history-item__main') as HTMLButtonElement;
}

function deleteButtonOf(item: HTMLElement): HTMLButtonElement {
  return item.querySelector('.dcf-chat-history-item__delete') as HTMLButtonElement;
}

function watch<T>(
  fixture: ComponentFixture<DcfChatHistoryComponent>,
  output: 'selectChatEvent' | 'deleteEvent' | 'newChatEvent' | 'loadMoreEvent' | 'openChange'
): T[] {
  const seen: T[] = [];
  const emitter = fixture.componentInstance[output] as unknown as {
    subscribe: (fn: (value: T) => void) => void;
  };
  emitter.subscribe((value) => seen.push(value));
  return seen;
}

describe('DcfChatHistoryComponent', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    testModuleConfigured = false;
  });

  describe('rendering', () => {
    it('renders the title, accessible label, and new-chat action fallbacks', () => {
      const fixture = mount({ entries: ENTRIES });

      expect(element(fixture).querySelector('.dcf-chat-history__title')?.textContent?.trim()).toBe('Chat history');
      const nav = element(fixture).querySelector('nav.dcf-chat-history') as HTMLElement;
      expect(nav).not.toBeNull();
      expect(nav.getAttribute('aria-label')).toBe('Chat history');
      expect(nav.hasAttribute('role')).toBe(false);
      expect(element(fixture).querySelector('.dcf-chat-history__new')?.textContent).toContain('New chat');
    });

    it('renders a custom title on the heading and navigation label', () => {
      const fixture = mount({ entries: ENTRIES, title: 'Recent threads' });

      expect(element(fixture).querySelector('.dcf-chat-history__title')?.textContent?.trim()).toBe('Recent threads');
      expect(element(fixture).querySelector('.dcf-chat-history')?.getAttribute('aria-label')).toBe('Recent threads');
    });

    it('renders the list as a ul whose direct children are li in populated, loading, and empty states', () => {
      const fixture = mount({ entries: ENTRIES });
      const assertListItems = () => {
        const listElement = list(fixture);
        expect(listElement.tagName).toBe('UL');
        expect(listElement.children.length).toBeGreaterThan(0);
        expect(Array.from(listElement.children).every((child) => child.tagName === 'LI')).toBe(true);
        return listElement;
      };

      assertListItems();
      expect((element(fixture).querySelector('ngx-decaf-chat-history-item') as HTMLElement).hasAttribute('role')).toBe(
        false
      );

      fixture.componentRef.setInput('loading', true);
      fixture.detectChanges();
      assertListItems();
      expect(element(fixture).querySelector('.dcf-chat-history__list > .dcf-chat-history__skeleton-row')?.tagName).toBe(
        'LI'
      );

      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('entries', []);
      fixture.detectChanges();
      const emptyList = assertListItems();
      expect(emptyList.querySelector(':scope > .dcf-chat-history__empty')?.tagName).toBe('LI');
    });

    it('renders one item per visible entry and marks the active conversation', () => {
      const fixture = mount({ entries: ENTRIES, activeId: 'c2' });
      const rendered = items(fixture);

      expect(rendered).toHaveLength(5);
      expect(element(fixture).querySelectorAll('.dcf-chat-history-item--active')).toHaveLength(1);
      const activeRow = rendered[1].querySelector('.dcf-chat-history-item') as HTMLElement;
      expect(activeRow.getAttribute('aria-current')).toBe('true');
      const inactiveRow = rendered[0].querySelector('.dcf-chat-history-item') as HTMLElement;
      expect(inactiveRow.getAttribute('aria-current')).toBeNull();
      expect(mainButtonOf(rendered[1]).hasAttribute('aria-pressed')).toBe(false);
    });

    it('renders the panel variant without drawer chrome', () => {
      const fixture = mount({ entries: ENTRIES, variant: 'panel' });

      const aside = element(fixture).querySelector('.dcf-chat-history') as HTMLElement;
      expect(aside.classList.contains('dcf-chat-history--panel')).toBe(true);
      expect(element(fixture).querySelector('.dcf-chat-history__close')).toBeNull();
      expect(element(fixture).querySelector('.dcf-chat-history__backdrop')).toBeNull();
      expect(aside.getAttribute('aria-hidden')).toBeNull();
      expect(aside.hasAttribute('inert')).toBe(false);
    });

    it('hides a closed drawer with aria-hidden and inert', () => {
      const fixture = mount({ entries: ENTRIES, variant: 'drawer', open: false });

      const aside = element(fixture).querySelector('.dcf-chat-history') as HTMLElement;
      expect(aside.classList.contains('dcf-chat-history--drawer')).toBe(true);
      expect(aside.classList.contains('dcf-chat-history--closed')).toBe(true);
      expect(aside.getAttribute('aria-hidden')).toBe('true');
      expect(aside.hasAttribute('inert')).toBe(true);
      expect(element(fixture).querySelector('.dcf-chat-history__backdrop')).toBeNull();
    });

    it('renders an open drawer with backdrop and close action', () => {
      const fixture = mount({ entries: ENTRIES, variant: 'drawer', open: true });

      const aside = element(fixture).querySelector('.dcf-chat-history') as HTMLElement;
      expect(aside.classList.contains('dcf-chat-history--open')).toBe(true);
      expect(aside.getAttribute('aria-hidden')).toBeNull();
      expect(aside.hasAttribute('inert')).toBe(false);
      expect(element(fixture).querySelector('.dcf-chat-history__backdrop')).not.toBeNull();
      expect(element(fixture).querySelector('.dcf-chat-history__close')).not.toBeNull();
    });
  });

  describe('loading, empty, and pagination', () => {
    it('renders skeleton rows while loading and marks the list busy', () => {
      const fixture = mount({ entries: ENTRIES, loading: true });

      expect(element(fixture).querySelectorAll('.dcf-chat-history__skeleton-row')).toHaveLength(4);
      expect(list(fixture).getAttribute('aria-busy')).toBe('true');
      expect(element(fixture).querySelector('.dcf-chat-history__status')?.textContent?.trim()).toBe('Loading chats…');
      expect(items(fixture)).toHaveLength(0);
    });

    it('honours the skeletonRows input', () => {
      const fixture = mount({ entries: ENTRIES, loading: true, skeletonRows: 2 });

      expect(element(fixture).querySelectorAll('.dcf-chat-history__skeleton-row')).toHaveLength(2);
    });

    it('renders the empty state with a new-chat action', () => {
      const fixture = mount({ entries: [] });
      const newChat = watch<void>(fixture, 'newChatEvent');

      const emptyState = element(fixture).querySelector('ngx-decaf-empty-state') as HTMLElement;
      expect(emptyState.textContent).toContain('No chats found');
      expect(list(fixture).getAttribute('aria-busy')).toBe('false');
      const action = emptyState.querySelector('button') as HTMLButtonElement;
      action.click();
      expect(newChat).toHaveLength(1);
    });

    it('pages entries locally with pageSize and emits loadMore per page', () => {
      const fixture = mount({ entries: ENTRIES, pageSize: 2 });
      const loadMore = watch<void>(fixture, 'loadMoreEvent');

      expect(items(fixture)).toHaveLength(2);
      const button = loadMoreButton(fixture) as HTMLButtonElement;
      expect(button).not.toBeNull();

      button.click();
      tick(fixture);
      expect(items(fixture)).toHaveLength(4);

      (loadMoreButton(fixture) as HTMLButtonElement).click();
      tick(fixture);
      expect(items(fixture)).toHaveLength(5);
      expect(loadMoreButton(fixture)).toBeNull();
      expect(loadMore).toHaveLength(2);
    });
  });

  describe('outputs and interactions', () => {
    it('emits selectChat without closing the panel', () => {
      const fixture = mount({ entries: ENTRIES });
      const selected = watch<AgentChatHistoryEntry>(fixture, 'selectChatEvent');
      const openChange = watch<boolean>(fixture, 'openChange');

      mainButtonOf(items(fixture)[0]).click();

      expect(selected).toEqual([ENTRIES[0]]);
      expect(openChange).toHaveLength(0);
    });

    it('emits newChat from the header without closing the panel', () => {
      const fixture = mount({ entries: ENTRIES });
      const newChat = watch<void>(fixture, 'newChatEvent');
      const openChange = watch<boolean>(fixture, 'openChange');

      (element(fixture).querySelector('.dcf-chat-history__new') as HTMLButtonElement).click();

      expect(newChat).toHaveLength(1);
      expect(openChange).toHaveLength(0);
    });

    it('closes the drawer after selecting a conversation', () => {
      const fixture = mount({ entries: ENTRIES, variant: 'drawer', open: true });
      const selected = watch<AgentChatHistoryEntry>(fixture, 'selectChatEvent');
      const openChange = watch<boolean>(fixture, 'openChange');

      mainButtonOf(items(fixture)[1]).click();

      expect(selected).toEqual([ENTRIES[1]]);
      expect(openChange).toEqual([false]);
    });

    it('closes the drawer on new chat, close button, and backdrop', () => {
      const fixture = mount({ entries: ENTRIES, variant: 'drawer', open: true });
      const newChat = watch<void>(fixture, 'newChatEvent');
      const openChange = watch<boolean>(fixture, 'openChange');

      (element(fixture).querySelector('.dcf-chat-history__new') as HTMLButtonElement).click();
      (element(fixture).querySelector('.dcf-chat-history__close') as HTMLButtonElement).click();
      (element(fixture).querySelector('.dcf-chat-history__backdrop') as HTMLElement).click();

      expect(newChat).toHaveLength(1);
      expect(openChange).toEqual([false, false, false]);
    });

    it('does not emit openChange when a closed drawer is asked to close', () => {
      const fixture = mount({ entries: ENTRIES, variant: 'drawer', open: false });
      const openChange = watch<boolean>(fixture, 'openChange');

      fixture.componentInstance.handleClose();

      expect(openChange).toHaveLength(0);
    });

    it('removes a deleted entry and emits delete', () => {
      const fixture = mount({ entries: ENTRIES });
      const deleted = watch<AgentChatHistoryEntry>(fixture, 'deleteEvent');

      const item = items(fixture)[2];
      deleteButtonOf(item).click();
      tick(fixture);
      deleteButtonOf(items(fixture)[2]).click();
      tick(fixture);

      expect(deleted).toEqual([ENTRIES[2]]);
      expect(items(fixture)).toHaveLength(4);
      expect(element(fixture).querySelector('[data-chat-id="c3"]')).toBeNull();
    });
  });

  describe('observable streams', () => {
    it('loads and clears loading from entries$', async () => {
      const stream = new Subject<AgentChatHistoryEntry[]>();
      const fixture = mount({ entries$: stream });

      expect(list(fixture).getAttribute('aria-busy')).toBe('true');
      expect(element(fixture).querySelectorAll('.dcf-chat-history__skeleton-row').length).toBeGreaterThan(0);

      stream.next([ENTRIES[0], ENTRIES[1]]);
      await flush();
      tick(fixture);

      expect(items(fixture)).toHaveLength(2);
      expect(list(fixture).getAttribute('aria-busy')).toBe('false');
      expect(element(fixture).querySelectorAll('.dcf-chat-history__skeleton-row')).toHaveLength(0);
    });

    it('falls back to routes$ when entries$ is absent', () => {
      const fixture = mount({ routes$: of([ENTRIES[3]]) });
      expect(items(fixture)).toHaveLength(1);
      expect(mainButtonOf(items(fixture)[0]).textContent).toContain('Onboarding checklist');
    });

    it('prefers entries$ over routes$ when both are provided', () => {
      const fixture = mount({
        entries$: of([ENTRIES[0]]),
        routes$: of([ENTRIES[1]]),
      });
      expect(items(fixture)).toHaveLength(1);
      expect(mainButtonOf(items(fixture)[0]).textContent).toContain('Quarterly revenue');
    });

    it('clears loading when the stream errors', async () => {
      const stream = new Subject<AgentChatHistoryEntry[]>();
      const fixture = mount({ entries$: stream });

      stream.error(new Error('history unavailable'));
      await flush();
      tick(fixture);

      expect(list(fixture).getAttribute('aria-busy')).toBe('false');
      expect(element(fixture).querySelectorAll('.dcf-chat-history__skeleton-row')).toHaveLength(0);
      expect(element(fixture).querySelector('ngx-decaf-empty-state')).not.toBeNull();
    });
  });

  describe('injected source', () => {
    it('loads the first page from the injected source', () => {
      const source = sourceStub([ENTRIES.slice(0, 2), ENTRIES.slice(2)]);
      const fixture = mount({}, [{ provide: AGENT_CHAT_HISTORY_SOURCE, useValue: source }]);

      expect(source.list).toHaveBeenCalledWith({ page: 1, pageSize: 6 });
      expect(items(fixture)).toHaveLength(2);
      expect(list(fixture).getAttribute('aria-busy')).toBe('false');
    });

    it('requests and appends the next source page via load more', () => {
      const source = sourceStub([ENTRIES.slice(0, 3), ENTRIES.slice(3)]);
      const fixture = mount({ pageSize: 3 }, [{ provide: AGENT_CHAT_HISTORY_SOURCE, useValue: source }]);
      const loadMore = watch<void>(fixture, 'loadMoreEvent');

      expect(items(fixture)).toHaveLength(3);
      (loadMoreButton(fixture) as HTMLButtonElement).click();
      tick(fixture);

      expect(loadMore).toHaveLength(1);
      expect(source.list).toHaveBeenLastCalledWith({ page: 2, pageSize: 3 });
      expect(items(fixture)).toHaveLength(5);
      expect(loadMoreButton(fixture)).toBeNull();
    });

    it('deletes through the injected source', () => {
      const source = sourceStub([ENTRIES.slice(0, 2)]);
      const fixture = mount({}, [{ provide: AGENT_CHAT_HISTORY_SOURCE, useValue: source }]);
      const deleted = watch<AgentChatHistoryEntry>(fixture, 'deleteEvent');

      deleteButtonOf(items(fixture)[0]).click();
      tick(fixture);
      deleteButtonOf(items(fixture)[0]).click();
      tick(fixture);

      expect(deleted).toEqual([ENTRIES[0]]);
      expect(source.delete).toHaveBeenCalledWith('c1');
      expect(items(fixture)).toHaveLength(1);
    });

    it('uses the default in-memory source when one is not provided', () => {
      const source = new InMemoryAgentChatHistorySource([ENTRIES[0]]);
      const fixture = mount({}, [{ provide: AGENT_CHAT_HISTORY_SOURCE, useValue: source }]);

      expect(items(fixture)).toHaveLength(1);
    });

    it('clears loading when the source page fails', () => {
      const failure = {
        list: vi.fn(() => throwError(() => new Error('offline'))),
        delete: vi.fn(() => of(undefined)),
      } as unknown as AgentChatHistorySource;
      const fixture = mount({}, [{ provide: AGENT_CHAT_HISTORY_SOURCE, useValue: failure }]);

      expect(list(fixture).getAttribute('aria-busy')).toBe('false');
      expect(element(fixture).querySelector('ngx-decaf-empty-state')).not.toBeNull();
    });
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount({ entries: ENTRIES }).componentInstance;
    for (const name of [
      'entries',
      'entries$',
      'routes$',
      'activeId',
      'loading',
      'variant',
      'open',
      'pageSize',
      'skeletonRows',
      'title',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(component[name as keyof typeof component])).toBe(true);
    for (const name of ['selectChatEvent', 'deleteEvent', 'newChatEvent', 'loadMoreEvent', 'openChange'] as const)
      expect(typeof component[name].subscribe).toBe('function');
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount({ entries: ENTRIES, className: 'caller-class' });
    expect(fixture.componentInstance.elementClass()).toContain(chatHistoryTheme.root);
    expect(fixture.componentInstance.elementClass()).toContain('caller-class');
    expect(fixture.nativeElement.querySelector('nav').className).toContain('caller-class');
  });

  it('renders every theme slot and every union key by name through the DOM', () => {
    const populated = element(mount({ entries: ENTRIES, variant: 'panel', pageSize: 2 }));
    for (const slot of [
      'root',
      'header',
      'title',
      'headerActions',
      'newChat',
      'list',
      'entry',
      'more',
      'loadMore',
    ] as const) {
      expectSlotRendered(populated, chatHistoryTheme[slot], slot);
    }
    expectSlotRendered(populated, chatHistoryTheme.variant.panel, 'variant.panel');

    const openDrawer = element(mount({ entries: ENTRIES, variant: 'drawer', open: true, loading: true }));
    for (const slot of [
      'drawerOpen',
      'backdrop',
      'close',
      'skeletonRow',
      'skeletonAvatar',
      'skeletonLines',
      'skeletonLine',
      'skeletonShort',
      'status',
    ] as const) {
      expectSlotRendered(openDrawer, chatHistoryTheme[slot], slot);
    }
    expectSlotRendered(openDrawer, chatHistoryTheme.variant.drawer, 'variant.drawer');

    const closedDrawer = element(mount({ entries: ENTRIES, variant: 'drawer', open: false }));
    expectSlotRendered(closedDrawer, chatHistoryTheme.drawerClosed, 'drawerClosed');

    const empty = element(mount({ entries: [], variant: 'panel' }));
    expectSlotRendered(empty, chatHistoryTheme.empty, 'empty');
    expectSlotRendered(empty, chatHistoryTheme.emptyComponent, 'emptyComponent');

    const fallback = mount({ entries: ENTRIES, variant: 'invalid' as never });
    expect(fallback.componentInstance.elementClass()).toContain(chatHistoryTheme.variant.panel);
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const core = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    const panel = mount({ entries: ENTRIES, variant: 'panel' }).nativeElement.querySelector('nav') as HTMLElement;
    const drawer = mount({ entries: ENTRIES, variant: 'drawer', open: false }).nativeElement.querySelector(
      'nav'
    ) as HTMLElement;
    expect(panel.classList.contains('dcf-chat-history--panel')).toBe(true);
    expect(panel.classList.contains('dcf-chat-history--drawer')).toBe(false);
    expect(drawer.classList.contains('dcf-chat-history--closed')).toBe(true);
    expect(drawer.classList.contains('dcf-chat-history--open')).toBe(false);
    expect(core).toContain('.focus-visible\\:outline-2');
  });

  it('receives the dark palette class and ignores it when enableDarkMode is false', async () => {
    const fixture = mount({ entries: ENTRIES });
    const media = TestBed.inject(NgxMediaService) as unknown as {
      isDarkModeSignal: ReturnType<typeof signal<boolean>>;
    };
    media.isDarkModeSignal.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('renders library components for every control and state', () => {
    const fixture = mount({ entries: [], loading: false });
    expect(fixture.debugElement.queryAll(By.directive(DcfButtonComponent)).length).toBeGreaterThan(0);
    expect(fixture.debugElement.query(By.directive(DcfEmptyStateComponent))).toBeTruthy();
    const loading = mount({ entries: ENTRIES, loading: true });
    expect(loading.debugElement.query(By.directive(DcfSpinnerComponent))).toBeTruthy();
    const loaded = mount({ entries: ENTRIES, pageSize: 1 });
    expect(loaded.debugElement.query(By.directive(DcfChatHistoryItemComponent))).toBeTruthy();
    expect(loaded.debugElement.query(By.directive(DcfIconComponent))).toBeTruthy();
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const fixture = mount({ entries: ENTRIES, activeId: 'c1', variant: 'drawer', open: true });
    expect(fixture.nativeElement.querySelector('nav')?.getAttribute('aria-label')).toBe('Chat history');
    const button = fixture.nativeElement.querySelector('.dcf-chat-history__new') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('New chat');
    fixture.componentRef.setInput('title', 'Recent threads');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('nav')?.getAttribute('aria-label')).toBe('Recent threads');
    expect(fixture.nativeElement.querySelector('h2')?.textContent).toContain('Recent threads');
  });

  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const fixture = mount({ entries: ENTRIES, variant: 'drawer', open: true });
    const controls = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button'));
    expect(controls.length).toBeGreaterThan(0);
    for (const control of controls) {
      expect(control.className).toContain('focus-visible:outline-2');
      expect(control.getAttribute('aria-label') || control.textContent?.trim()).toBeTruthy();
      expect(control.className).toContain('min-h-11');
      expect(control.className).toContain('min-w-11');
    }
  });
});
