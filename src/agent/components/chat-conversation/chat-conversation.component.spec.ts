import { Component, Input } from '@angular/core';
import { ElementRef, isSignal, signal } from '@angular/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { Subject, of } from 'rxjs';
import { AngularEngineKeys, DcfButtonComponent, DcfIconComponent, NgxMediaService } from '@decaf-ts/for-angular';

import type { AgentChatMessageView, AgentChatTranscriptDownload } from '../../types';
import { DcfChatConversationComponent } from './chat-conversation.component';
import { chatConversationTheme } from './theme';

const urlApi = URL as unknown as {
  createObjectURL?: (blob: Blob) => string;
  revokeObjectURL?: (url: string) => void;
};

const originalCreateObjectURL = urlApi.createObjectURL;
const originalRevokeObjectURL = urlApi.revokeObjectURL;

@Component({
  standalone: true,
  imports: [DcfChatConversationComponent],
  template: `
    <ngx-decaf-chat-conversation [messages]="messages" [emptyMessage]="emptyMessage">
      <p class="custom-empty" chatConversationEmpty>Custom empty slot</p>
    </ngx-decaf-chat-conversation>
  `,
})
class ChatConversationHostComponent {
  @Input() messages: AgentChatMessageView[] = [];
  emptyMessage: string | null = null;
}

function message(id: string, role: AgentChatMessageView['role'] = 'user', content = 'Hello'): AgentChatMessageView {
  return {
    id,
    role,
    content,
    attachments: [],
    knowledgeSourceIds: [],
    createdAt: '2026-10-25T10:00:00.000Z',
  };
}

function mount(): ComponentFixture<DcfChatConversationComponent> {
  const fixture = TestBed.createComponent(DcfChatConversationComponent);
  fixture.detectChanges();
  return fixture;
}

function providers(): unknown[] {
  const strings: Record<string, string> = {
    'component.agent.conversation.aria': 'Conversation',
    'component.agent.conversation.empty': 'Start the conversation by sending a message.',
    'component.agent.conversation.scroll_to_bottom': 'Scroll to the newest message',
    'component.agent.conversation.download': 'Download transcript',
  };
  return [
    {
      provide: TranslateService,
      useValue: {
        currentLang: 'en',
        onLangChange: new Subject(),
        onTranslationChange: new Subject(),
        onDefaultLangChange: new Subject(),
        onFallbackLangChange: new Subject(),
        get: (key: string) => of(strings[key] ?? key),
        instant: (key: string) => strings[key] ?? key,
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
  ];
}

function element(fixture: ComponentFixture<DcfChatConversationComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function transcriptOf(fixture: ComponentFixture<DcfChatConversationComponent>): HTMLElement {
  return element(fixture).querySelector('.dcf-chat-conversation__transcript') as HTMLElement;
}

/**
 * Asserts one theme slot renders: scans the DOM for ONE element carrying every token of the
 * slot's class string, then asserts each token individually (theme contract rule).
 */
function expectSlotRendered(root: HTMLElement, classes: string, message: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const host = Array.from(root.querySelectorAll('*')).find((node) =>
    tokens.every((token) => node.classList.contains(token))
  );
  expect(host, `${message}: no element carries the full slot class list`).toBeTruthy();
  for (const token of tokens) {
    expect((host as HTMLElement).classList.contains(token), `${message}: missing "${token}"`).toBe(true);
  }
}

describe('DcfChatConversationComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [DcfChatConversationComponent], providers: providers() });
  });

  afterEach(() => {
    urlApi.createObjectURL = originalCreateObjectURL;
    urlApi.revokeObjectURL = originalRevokeObjectURL;
    TestBed.resetTestingModule();
  });

  it('renders an aria-live log and reflects the running state in aria-busy', () => {
    const fixture = mount();
    const transcript = transcriptOf(fixture);

    expect(transcript.getAttribute('role')).toBe('log');
    expect(transcript.getAttribute('aria-live')).toBe('polite');
    expect(transcript.getAttribute('aria-relevant')).toBe('additions');
    expect(transcript.getAttribute('aria-busy')).not.toBe('true');

    fixture.componentRef.setInput('running', true);
    fixture.detectChanges(false);
    expect(transcript.getAttribute('aria-busy')).toBe('true');
  });

  it('renders the default empty message when there are no messages', () => {
    const fixture = mount();

    expect(element(fixture).querySelector('.dcf-chat-conversation__empty')).not.toBeNull();
    expect(element(fixture).querySelector('.dcf-chat-conversation__empty-message')?.textContent?.trim()).toBe(
      'Start the conversation by sending a message.'
    );
  });

  it('honours the emptyMessage override', () => {
    const fixture = mount();
    fixture.componentRef.setInput('emptyMessage', 'Nothing here yet');
    fixture.detectChanges();

    expect(element(fixture).querySelector('.dcf-chat-conversation__empty-message')?.textContent?.trim()).toBe(
      'Nothing here yet'
    );
  });

  it('suppresses the default empty text with showEmptyMessage=false', () => {
    const fixture = mount();
    fixture.componentRef.setInput('showEmptyMessage', false);
    fixture.detectChanges();

    expect(element(fixture).querySelector('.dcf-chat-conversation__empty')).not.toBeNull();
    expect(element(fixture).querySelector('.dcf-chat-conversation__empty-message')).toBeNull();
  });

  it('projects a custom empty slot and hides the empty state once messages exist', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [ChatConversationHostComponent], providers: providers() });
    const fixture = TestBed.createComponent(ChatConversationHostComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.custom-empty')?.textContent?.trim()).toBe('Custom empty slot');

    fixture.componentRef.setInput('messages', [message('m-1')]);
    fixture.detectChanges(false);

    expect(fixture.nativeElement.querySelector('.dcf-chat-conversation__empty')).toBeNull();
  });

  it('autoscrolls the transcript when messages arrive', () => {
    const fixture = mount();
    const transcript = transcriptOf(fixture);
    let scrollTop = 0;
    Object.defineProperty(transcript, 'scrollHeight', {
      value: 640,
      configurable: true,
    });
    Object.defineProperty(transcript, 'clientHeight', {
      value: 200,
      configurable: true,
    });
    Object.defineProperty(transcript, 'scrollTop', {
      get: () => scrollTop,
      set: (value: number) => {
        scrollTop = value;
      },
      configurable: true,
    });

    fixture.componentRef.setInput('messages', [message('m-1')]);
    fixture.detectChanges();
    fixture.detectChanges();

    expect(scrollTop).toBe(640);
  });

  it('shows the scroll-to-bottom button when scrolled up and scrolls down on click', () => {
    const fixture = mount();
    const transcript = transcriptOf(fixture);
    let scrollTop = 100;
    Object.defineProperty(transcript, 'scrollHeight', {
      value: 1000,
      configurable: true,
    });
    Object.defineProperty(transcript, 'clientHeight', {
      value: 200,
      configurable: true,
    });
    Object.defineProperty(transcript, 'scrollTop', {
      get: () => scrollTop,
      set: (value: number) => {
        scrollTop = value;
      },
      configurable: true,
    });

    transcript.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();

    const button = element(fixture).querySelector('.dcf-chat-conversation__scroll') as HTMLButtonElement;
    expect(button).not.toBeNull();
    expect(button.getAttribute('aria-label')).toBe('Scroll to the newest message');

    button.click();
    fixture.detectChanges();

    expect(scrollTop).toBe(1000);
    expect(element(fixture).querySelector('.dcf-chat-conversation__scroll')).toBeNull();
  });

  it('emits a markdown transcript with the configured filename and title', () => {
    const fixture = mount();
    fixture.componentRef.setInput('messages', [
      message('m-1', 'user', 'Hello'),
      message('m-2', 'assistant', 'Hi there'),
    ]);
    fixture.componentRef.setInput('downloadFilename', 'session.md');
    fixture.componentRef.setInput('downloadTitle', 'Session');
    fixture.detectChanges();

    const downloads: AgentChatTranscriptDownload[] = [];
    fixture.componentInstance.downloadEvent.subscribe((event) => downloads.push(event));

    fixture.componentInstance.handleDownloadTranscript();

    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toBe('session.md');
    expect(downloads[0].markdown).toContain('# Session');
    expect(downloads[0].markdown).toContain('## User');
    expect(downloads[0].markdown).toContain('Hello');
    expect(downloads[0].markdown).toContain('## Assistant');
    expect(downloads[0].markdown).toContain('Hi there');
  });

  it('prefers downloadText over the generated transcript', () => {
    const fixture = mount();
    fixture.componentRef.setInput('messages', [message('m-1')]);
    fixture.componentRef.setInput('downloadText', 'custom transcript');
    fixture.detectChanges();

    const downloads: AgentChatTranscriptDownload[] = [];
    fixture.componentInstance.downloadEvent.subscribe((event) => downloads.push(event));

    fixture.componentInstance.handleDownloadTranscript();

    expect(downloads[0].markdown).toBe('custom transcript');
  });

  it('creates and revokes an object URL when the browser supports it', () => {
    const createObjectURL = vi.fn(() => 'blob:mock');
    const revokeObjectURL = vi.fn();
    urlApi.createObjectURL = createObjectURL;
    urlApi.revokeObjectURL = revokeObjectURL;
    const anchorClick = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);

    const fixture = mount();
    fixture.componentRef.setInput('messages', [message('m-1')]);
    fixture.componentRef.setInput('downloadFilename', 'session.md');
    fixture.detectChanges();

    fixture.componentInstance.handleDownloadTranscript();

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect((createObjectURL.mock.calls[0] as unknown as [Blob])[0]).toBeInstanceOf(Blob);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock');
    expect(anchorClick).toHaveBeenCalledTimes(1);

    anchorClick.mockRestore();
  });

  it('hides the download toolbar when downloadEnabled is false', () => {
    const fixture = mount();
    fixture.componentRef.setInput('downloadEnabled', false);
    fixture.detectChanges();

    expect(element(fixture).querySelector('.dcf-chat-conversation__toolbar')).toBeNull();
    expect(element(fixture).querySelector('.dcf-chat-conversation__download')).toBeNull();
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance;
    for (const name of [
      'messages',
      'running',
      'autoscroll',
      'downloadFilename',
      'downloadTitle',
      'downloadText',
      'downloadEnabled',
      'emptyMessage',
      'showEmptyMessage',
      'scrollThreshold',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(component[name as keyof typeof component])).toBe(true);
    expect(typeof component.downloadEvent.subscribe).toBe('function');
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount();
    fixture.componentRef.setInput('className', 'caller-class');
    fixture.detectChanges();
    expect(fixture.componentInstance.elementClass()).toContain(chatConversationTheme.root);
    expect(fixture.componentInstance.elementClass()).toContain('caller-class');
    expect(element(fixture).querySelector('section')?.className).toContain('caller-class');
  });

  it('renders every theme slot by name through the DOM', () => {
    const fixture = mount();
    const host = element(fixture);
    for (const slot of ['root', 'transcript', 'empty', 'emptyMessage', 'toolbar', 'download'] as const) {
      expectSlotRendered(host, chatConversationTheme[slot], slot);
    }
    fixture.componentInstance.scrolledUp.set(true);
    fixture.detectChanges();
    expectSlotRendered(host, chatConversationTheme.scroll, 'scroll');
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const core = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    const fixture = mount();
    const transcript = transcriptOf(fixture);
    expect(transcript.className).toContain('focus-visible:outline-2');
    expect(core).toContain('.focus-visible\\:outline-2');
    expect(chatConversationTheme.root).toContain('bg-white');
    expect(core).toContain('.bg-white');
    expect(chatConversationTheme.transcript).toContain('motion-reduce:scroll-auto');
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
    const fixture = mount();
    fixture.componentInstance.scrolledUp.set(true);
    fixture.detectChanges();
    expect(fixture.debugElement.queryAll(By.directive(DcfButtonComponent))).toHaveLength(2);
    expect(fixture.debugElement.queryAll(By.directive(DcfIconComponent))).toHaveLength(2);
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const fixture = mount();
    expect(element(fixture).querySelector('section')?.getAttribute('aria-label')).toBe('Conversation');
    expect(element(fixture).querySelector('.dcf-chat-conversation__empty-message')?.textContent?.trim()).toBe(
      'Start the conversation by sending a message.'
    );
    fixture.componentRef.setInput('emptyMessage', 'Caller message');
    fixture.detectChanges();
    expect(element(fixture).querySelector('.dcf-chat-conversation__empty-message')?.textContent?.trim()).toBe(
      'Caller message'
    );
    fixture.componentInstance.scrolledUp.set(true);
    fixture.detectChanges();
    expect(
      (element(fixture).querySelector('.dcf-chat-conversation__scroll') as HTMLButtonElement).getAttribute('aria-label')
    ).toBe('Scroll to the newest message');
  });

  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const fixture = mount();
    fixture.componentInstance.scrolledUp.set(true);
    fixture.detectChanges();
    const controls = Array.from(element(fixture).querySelectorAll<HTMLButtonElement>('button'));
    expect(controls).toHaveLength(2);
    for (const control of controls) {
      expect(control.className).toContain('focus-visible:outline-2');
      expect(control.getAttribute('aria-label') || control.textContent?.trim()).toBeTruthy();
      expect(control.className).toContain('min-h-11');
      expect(control.className).toContain('min-w-11');
    }
  });
});
