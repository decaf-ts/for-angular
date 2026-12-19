import { ElementRef, isSignal, signal } from '@angular/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { By } from '@angular/platform-browser';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Subject, of } from 'rxjs';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfIconComponent,
  DcfSpinnerComponent,
  NgxMediaService,
} from '@decaf-ts/for-angular';

import type { AgentChatHistoryEntry } from '../../types';
import { DcfChatHistoryItemComponent } from './chat-history-item.component';
import { chatHistoryItemTheme } from './theme';

const ENTRY: AgentChatHistoryEntry = {
  id: 'c1',
  title: 'Quarterly revenue review',
  preview: 'How did EMEA perform last quarter?',
  updatedAt: '2026-10-25T10:30:00.000Z',
  messageCount: 6,
  visibility: 'private',
};
let testModuleConfigured = false;

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatHistoryItemComponent> {
  const langChange = new Subject<{ lang: string }>();
  const strings: Record<string, string> = {
    'component.agent.history_item.untitled': 'Untitled chat',
    'component.agent.history_item.message': 'message',
    'component.agent.history_item.messages': 'messages',
    'component.agent.history_item.visibility.private': 'Private',
    'component.agent.history_item.visibility.shared': 'Shared',
    'component.agent.history_item.visibility.public': 'Public',
    'component.agent.history_item.delete': 'Delete chat',
    'component.agent.history_item.deleting': 'Deleting chat',
    'component.agent.history_item.confirm': 'Delete this chat?',
    'component.agent.history_item.confirm_delete': 'Delete',
    'component.agent.history_item.cancel': 'Cancel',
  };
  if (!testModuleConfigured)
    TestBed.configureTestingModule({
      imports: [DcfChatHistoryItemComponent],
      providers: [
        {
          provide: TranslateService,
          useValue: {
            currentLang: 'en',
            onLangChange: langChange,
            onTranslationChange: langChange,
            onDefaultLangChange: langChange,
            onFallbackLangChange: langChange,
            get: (key: string) => of(strings[key] ?? key),
            instant: (key: string) => strings[key] ?? key,
          },
        },
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: signal(false),
            toggleClass: (e: ElementRef<HTMLElement>, c: string, v: boolean) => e.nativeElement.classList.toggle(c, v),
          },
        },
      ],
    });
  testModuleConfigured = true;
  const fixture = TestBed.createComponent(DcfChatHistoryItemComponent);
  fixture.componentRef.setInput('entry', ENTRY);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatHistoryItemComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function normalize(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function articleOf(fixture: ComponentFixture<DcfChatHistoryItemComponent>): HTMLElement {
  return element(fixture).querySelector('.dcf-chat-history-item') as HTMLElement;
}

function mainOf(fixture: ComponentFixture<DcfChatHistoryItemComponent>): HTMLButtonElement {
  return element(fixture).querySelector('.dcf-chat-history-item__main') as HTMLButtonElement;
}

function deleteOf(fixture: ComponentFixture<DcfChatHistoryItemComponent>): HTMLButtonElement {
  return element(fixture).querySelector('.dcf-chat-history-item__delete') as HTMLButtonElement;
}

function confirmOf(fixture: ComponentFixture<DcfChatHistoryItemComponent>): HTMLElement | null {
  return element(fixture).querySelector('.dcf-chat-history-item__confirm');
}

function confirmButtonOf(fixture: ComponentFixture<DcfChatHistoryItemComponent>, label: string): HTMLButtonElement {
  const buttons = Array.from(
    element(fixture).querySelectorAll('.dcf-chat-history-item__confirm-delete, .dcf-chat-history-item__cancel')
  ) as HTMLButtonElement[];
  const button = buttons.find((candidate) => candidate.textContent?.trim() === label);
  return button as HTMLButtonElement;
}

function iconNames(fixture: ComponentFixture<DcfChatHistoryItemComponent>): string[] {
  return fixture.debugElement
    .queryAll(By.directive(DcfIconComponent))
    .map((debug) => (debug.componentInstance as DcfIconComponent).name());
}

function watch<T>(
  fixture: ComponentFixture<DcfChatHistoryItemComponent>,
  output: 'openEvent' | 'deleteEvent' | 'confirmChangeEvent'
): T[] {
  const seen: T[] = [];
  const emitter = fixture.componentInstance[output] as unknown as {
    subscribe: (fn: (value: T) => void) => void;
  };
  emitter.subscribe((value) => seen.push(value));
  return seen;
}

describe('DcfChatHistoryItemComponent', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    testModuleConfigured = false;
  });

  describe('rendering', () => {
    it('renders the title, preview, time, count, and visibility', () => {
      const fixture = mount();

      expect(element(fixture).querySelector('.dcf-chat-history-item__title')?.textContent?.trim()).toBe(
        'Quarterly revenue review'
      );
      expect(element(fixture).querySelector('.dcf-chat-history-item__preview')?.textContent?.trim()).toBe(
        'How did EMEA perform last quarter?'
      );

      const time = element(fixture).querySelector('time.dcf-chat-history-item__time');
      expect(time?.getAttribute('datetime')).toBe(ENTRY.updatedAt);
      expect(time?.textContent?.trim().length).toBeGreaterThan(0);

      expect(element(fixture).querySelector('.dcf-chat-history-item__count')?.textContent).toContain('6 messages');

      const visibility = element(fixture).querySelector('.dcf-chat-history-item__visibility') as HTMLElement;
      expect(visibility.getAttribute('data-visibility')).toBe('private');
      expect(visibility.textContent).toContain('Private');
      expect(visibility.querySelector('.dcf-chat-history-item__visibility-dot')).not.toBeNull();
      expect(visibility.getAttribute('title')).toBeNull();
    });

    it('falls back to the preview when the title is blank', () => {
      const fixture = mount({ entry: { ...ENTRY, title: '' } });

      expect(element(fixture).querySelector('.dcf-chat-history-item__title')?.textContent?.trim()).toBe(ENTRY.preview);
      expect(element(fixture).querySelector('.dcf-chat-history-item__preview')).toBeNull();
    });

    it('falls back to the untitled label when title and preview are blank', () => {
      const fixture = mount({ entry: { ...ENTRY, title: '', preview: '' } });

      expect(element(fixture).querySelector('.dcf-chat-history-item__title')?.textContent?.trim()).toBe(
        'Untitled chat'
      );
      expect(element(fixture).querySelector('.dcf-chat-history-item__preview')).toBeNull();
    });

    it('hides the preview when it duplicates the title', () => {
      const fixture = mount({
        entry: { ...ENTRY, title: 'Same text', preview: 'Same text' },
      });

      expect(element(fixture).querySelector('.dcf-chat-history-item__preview')).toBeNull();
    });

    it('pluralizes the message count', () => {
      const fixture = mount({ entry: { ...ENTRY, messageCount: 1 } });

      expect(element(fixture).querySelector('.dcf-chat-history-item__count')?.textContent).toContain('1 message');
      expect(element(fixture).querySelector('.dcf-chat-history-item__count')?.textContent).not.toContain('messages');
    });

    it('marks shared visibility and lists the shared names in the title', () => {
      const fixture = mount({
        entry: {
          ...ENTRY,
          visibility: 'shared',
          sharedWith: ['ada@example.com', 'linus@example.com'],
        },
      });
      const visibility = element(fixture).querySelector('.dcf-chat-history-item__visibility') as HTMLElement;

      expect(visibility.getAttribute('data-visibility')).toBe('shared');
      expect(visibility.textContent).toContain('Shared');
      expect(visibility.getAttribute('title')).toBe('ada@example.com, linus@example.com');
    });

    it('renders public visibility', () => {
      const fixture = mount({ entry: { ...ENTRY, visibility: 'public' } });

      expect(element(fixture).querySelector('.dcf-chat-history-item__visibility')?.textContent).toContain('Public');
    });

    it('applies the active class and aria-current when active', () => {
      const fixture = mount({ active: true });

      expect(articleOf(fixture).classList.contains('dcf-chat-history-item--active')).toBe(true);
      expect(articleOf(fixture).getAttribute('aria-current')).toBe('true');
      expect(mainOf(fixture).hasAttribute('aria-pressed')).toBe(false);
      expect(mainOf(fixture).hasAttribute('aria-label')).toBe(false);
      expect(normalize(mainOf(fixture).textContent)).toContain('Quarterly revenue review');
      expect(normalize(mainOf(fixture).textContent)).toContain('How did EMEA perform last quarter?');
    });

    it('omits active chrome when inactive', () => {
      const fixture = mount({ active: false });

      expect(articleOf(fixture).classList.contains('dcf-chat-history-item--active')).toBe(false);
      expect(articleOf(fixture).getAttribute('aria-current')).toBeNull();
    });
  });

  describe('outputs', () => {
    it('emits open with the entry when the row is clicked', () => {
      const fixture = mount();
      const opened = watch<AgentChatHistoryEntry>(fixture, 'openEvent');

      mainOf(fixture).click();

      expect(opened).toEqual([ENTRY]);
    });

    it('requires inline confirmation before emitting delete', () => {
      const fixture = mount();
      const deleted = watch<AgentChatHistoryEntry>(fixture, 'deleteEvent');
      const confirmChange = watch<boolean>(fixture, 'confirmChangeEvent');

      deleteOf(fixture).click();
      fixture.detectChanges();

      const dialog = confirmOf(fixture) as HTMLElement;
      expect(dialog).not.toBeNull();
      expect(dialog.getAttribute('role')).toBe('alertdialog');
      expect(dialog.getAttribute('aria-label')).toBe('Delete this chat?');
      expect(confirmButtonOf(fixture, 'Delete')).toBeDefined();
      expect(confirmButtonOf(fixture, 'Cancel')).toBeDefined();
      expect(confirmChange).toEqual([true]);
      expect(deleted).toHaveLength(0);
    });

    it('confirms the delete from the inline dialog', () => {
      const fixture = mount();
      const deleted = watch<AgentChatHistoryEntry>(fixture, 'deleteEvent');
      const confirmChange = watch<boolean>(fixture, 'confirmChangeEvent');

      deleteOf(fixture).click();
      fixture.detectChanges();
      confirmButtonOf(fixture, 'Delete').click();
      fixture.detectChanges();

      expect(deleted).toEqual([ENTRY]);
      expect(confirmChange).toEqual([true, false]);
      expect(confirmOf(fixture)).toBeNull();
    });

    it('confirms the delete on a second delete click', () => {
      const fixture = mount();
      const deleted = watch<AgentChatHistoryEntry>(fixture, 'deleteEvent');
      const confirmChange = watch<boolean>(fixture, 'confirmChangeEvent');

      deleteOf(fixture).click();
      fixture.detectChanges();
      const second = deleteOf(fixture);
      expect(second.getAttribute('aria-label')).toBe('Delete chat: Quarterly revenue review');
      second.click();
      fixture.detectChanges();

      expect(deleted).toEqual([ENTRY]);
      expect(confirmChange).toEqual([true, false]);
      expect(confirmOf(fixture)).toBeNull();
    });

    it('cancels the pending delete', () => {
      const fixture = mount();
      const deleted = watch<AgentChatHistoryEntry>(fixture, 'deleteEvent');
      const confirmChange = watch<boolean>(fixture, 'confirmChangeEvent');

      deleteOf(fixture).click();
      fixture.detectChanges();
      confirmButtonOf(fixture, 'Cancel').click();
      fixture.detectChanges();

      expect(deleted).toHaveLength(0);
      expect(confirmChange).toEqual([true, false]);
      expect(confirmOf(fixture)).toBeNull();
    });

    it('cancels instead of opening when the row is clicked while confirming', () => {
      const fixture = mount();
      const opened = watch<AgentChatHistoryEntry>(fixture, 'openEvent');
      const confirmChange = watch<boolean>(fixture, 'confirmChangeEvent');

      deleteOf(fixture).click();
      fixture.detectChanges();
      mainOf(fixture).click();
      fixture.detectChanges();

      expect(opened).toHaveLength(0);
      expect(confirmChange).toEqual([true, false]);
      expect(confirmOf(fixture)).toBeNull();
    });

    it('deletes immediately when confirmDelete is false', () => {
      const fixture = mount({ confirmDelete: false });
      const deleted = watch<AgentChatHistoryEntry>(fixture, 'deleteEvent');
      const confirmChange = watch<boolean>(fixture, 'confirmChangeEvent');

      deleteOf(fixture).click();
      fixture.detectChanges();

      expect(deleted).toEqual([ENTRY]);
      expect(confirmChange).toHaveLength(0);
      expect(confirmOf(fixture)).toBeNull();
    });
  });

  describe('deleting state', () => {
    it('disables the delete button and swaps in the loader', () => {
      const fixture = mount({ deleting: true });

      expect(deleteOf(fixture).disabled).toBe(true);
      expect(fixture.debugElement.query(By.directive(DcfSpinnerComponent))).toBeTruthy();
    });

    it('ignores delete and confirm calls while deleting', () => {
      const fixture = mount({ deleting: true });
      const deleted = watch<AgentChatHistoryEntry>(fixture, 'deleteEvent');

      fixture.componentInstance.handleDelete();
      fixture.componentInstance.handleConfirm();
      fixture.detectChanges();

      expect(deleted).toHaveLength(0);
      expect(confirmOf(fixture)).toBeNull();
    });
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance;
    for (const name of [
      'entry',
      'active',
      'confirmDelete',
      'deleting',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ]) {
      expect(isSignal(component[name as keyof typeof component])).toBe(true);
    }
    for (const name of ['openEvent', 'deleteEvent', 'confirmChangeEvent'] as const)
      expect(typeof component[name].subscribe).toBe('function');
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount({ className: 'caller-class' });
    expect(fixture.componentInstance.elementClass()).toContain(chatHistoryItemTheme.root);
    expect(fixture.componentInstance.elementClass()).toContain('caller-class');
  });

  it('renders every theme slot and every union key with its fallback', () => {
    const fixture = mount({ deleting: true });
    const root = element(fixture);
    const observed = [root.innerHTML];
    fixture.componentRef.setInput('active', true);
    fixture.detectChanges();
    observed.push(root.innerHTML);
    fixture.componentRef.setInput('active', false);
    fixture.componentInstance.confirming.set(true);
    fixture.detectChanges();
    observed.push(root.innerHTML);
    for (const classes of Object.values(chatHistoryItemTheme)) {
      const tokens = classes.split(/\s+/).filter(Boolean);
      expect(
        observed.some((html) => tokens.every((token) => html.includes(token))),
        classes
      ).toBe(true);
    }
    for (const visibility of ['private', 'shared', 'public'] as const) {
      fixture.componentRef.setInput('entry', { ...ENTRY, visibility });
      fixture.detectChanges();
      expect(root.querySelector(`[data-visibility="${visibility}"]`)).toBeTruthy();
    }
    expect(chatHistoryItemTheme.defaultState).toContain('border-transparent');
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const core = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    const fixture = mount();
    const article = element(fixture).querySelector('article') as HTMLElement;
    const base = article.className;
    fixture.componentRef.setInput('active', true);
    fixture.detectChanges();
    const active = article.className;
    fixture.componentRef.setInput('active', false);
    fixture.componentInstance.confirming.set(true);
    fixture.detectChanges();
    const confirming = article.className;
    const borders = (classes: string) => classes.split(/\s+/).filter((token: string) => token.startsWith('border-'));
    expect(borders(base)).toEqual(['border-transparent']);
    expect(borders(active)).toEqual(['border-primary-500']);
    expect(borders(confirming)).toEqual(['border-gray-400']);
    for (const token of ['border-transparent', 'border-primary-500', 'border-gray-400'])
      expect(core).toContain(`.${token}`);
  });

  it('receives the dark palette class and ignores it when enableDarkMode is false', async () => {
    const fixture = mount();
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
    const fixture = mount({ deleting: true });
    fixture.componentInstance.confirming.set(true);
    fixture.detectChanges();
    expect(fixture.debugElement.queryAll(By.directive(DcfButtonComponent)).length).toBeGreaterThanOrEqual(2);
    expect(fixture.debugElement.query(By.directive(DcfSpinnerComponent))).toBeTruthy();
    expect(fixture.debugElement.query(By.directive(DcfIconComponent))).toBeTruthy();
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const fixture = mount({ active: true });
    expect(articleOf(fixture).getAttribute('aria-current')).toBe('true');
    expect(deleteOf(fixture).getAttribute('aria-label')).toBe('Delete chat: Quarterly revenue review');
    fixture.componentRef.setInput('entry', { ...ENTRY, title: 'Caller title' });
    fixture.detectChanges();
    expect(deleteOf(fixture).getAttribute('aria-label')).toBe('Delete chat: Caller title');
  });

  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const fixture = mount();
    const controls = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button'));
    expect(controls.length).toBeGreaterThanOrEqual(2);
    for (const control of controls) {
      expect(control.className).toContain('focus-visible:outline-2');
      expect(control.getAttribute('aria-label') || normalize(control.textContent)).toBeTruthy();
      expect(control.className).toMatch(/min-(?:h|w)-(?:11|\[24px\])/);
    }
  });
});
