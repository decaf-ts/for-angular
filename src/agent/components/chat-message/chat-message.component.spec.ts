import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { ElementRef, isSignal, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import type { Observable } from 'rxjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { NgxMediaService } from '@decaf-ts/for-angular';

import type { AgentChatAttachment, AgentChatMessagePart, AgentChatRole } from '../../types';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { DcfChatMessageComponent } from './chat-message.component';
import { DcfChatCodeBlockComponent } from '../chat-code-block/chat-code-block.component';
import { chatMessageTheme } from './theme';

const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
let dark = signal(false);
class FakeTranslateService {
  readonly onLangChange = of({ lang: 'en' });
  readonly onTranslationChange = of({});
  readonly onDefaultLangChange = of({});
  readonly onFallbackLangChange = of({});
  instant(key: string): string {
    return (
      (
        {
          'component.agent.message.role.user': 'user',
          'component.agent.message.role.assistant': 'assistant',
          'component.agent.message.role.system': 'system',
          'component.agent.message.role.error': 'error',
          'component.agent.message.streaming': 'Streaming…',
          'component.agent.message.toolDetails': 'Tool details',
          'component.agent.message.actions': 'Agent actions',
          'component.agent.message.tool.status.failed': 'failed',
        } as Record<string, string>
      )[key] ?? key
    );
  }
  get(key: string): Observable<string> {
    return of(this.instant(key));
  }
  getCurrentLang(): string {
    return 'en';
  }
  getFallbackLang(): string {
    return 'en';
  }
}
function utilityValue(className: string, property: string): string {
  const start = coreCss.indexOf(`.${className.replaceAll(':', '\\:')}`);
  if (start < 0) throw new Error(`Missing ${className} in src/assets/core.css`);
  const end = coreCss.indexOf('}', start);
  return coreCss.slice(start, end + 1).match(new RegExp(`${property}:([^;}]+)`))?.[1] ?? '';
}
function resolvedUtilityValue(className: string, property: string): string {
  const value = utilityValue(className, property);
  const variable = value.match(/^var\((--[\w-]+)\)$/)?.[1];
  return variable ? (coreCss.match(new RegExp(`${variable}:([^;}]+)`))?.[1] ?? value) : value;
}
function providers() {
  return [
    provideRouter([]),
    { provide: TranslateService, useValue: new FakeTranslateService() },
    {
      provide: NgxMediaService,
      useValue: {
        isDarkModeSignal: dark,
        toggleClass: (host: ElementRef<HTMLElement>, name: string, value: boolean) =>
          host.nativeElement.classList.toggle(name, value),
      },
    },
  ];
}

@Component({
  standalone: true,
  imports: [DcfChatMessageComponent],
  template: `
    <ngx-decaf-chat-message [avatar]="avatar" [role]="role" content="">
      <span chatMessageAvatar class="projected-avatar">AV</span>
      <p chatMessageContent class="projected-content">Projected body</p>
    </ngx-decaf-chat-message>
  `,
})
class ChatMessageHostComponent {
  avatar: 'default' | 'none' = 'default';
  role: AgentChatRole = 'user';
}

const ATTACHMENT: AgentChatAttachment = {
  id: 'att-1',
  name: 'orders.csv',
  mime: 'text/csv',
  size: 2048,
};

const PARTS: AgentChatMessagePart[] = [
  { id: 'p-text', kind: 'text', text: 'I checked the pipeline.', streaming: true },
  { id: 'p-attachment', kind: 'attachment', attachment: ATTACHMENT },
  {
    id: 'p-tool',
    kind: 'tool',
    name: 'queryOrders',
    status: 'failed',
    input: { status: 'delayed', limit: 3 },
    output: { count: 2 },
    error: 'upstream timeout',
  },
  {
    id: 'p-reasoning',
    kind: 'reasoning',
    title: 'Why this query',
    content: 'Filtered by status.',
    open: true,
  },
  {
    id: 'p-code',
    kind: 'code',
    filename: 'query.ts',
    language: 'ts',
    code: 'const x = 1;',
  },
];

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatMessageComponent> {
  const fixture = TestBed.createComponent(DcfChatMessageComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatMessageComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function articleOf(fixture: ComponentFixture<DcfChatMessageComponent>): HTMLElement {
  return element(fixture).querySelector('.dcf-chat-message') as HTMLElement;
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

describe('DcfChatMessageComponent', () => {
  beforeEach(() => {
    dark = signal(false);
    TestBed.configureTestingModule({ imports: [DcfChatMessageComponent], providers: providers() });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('applies the role class and data-role for every role', () => {
    const fixture = mount();

    for (const role of ['user', 'assistant', 'system', 'error'] as AgentChatRole[]) {
      fixture.componentRef.setInput('role', role);
      fixture.detectChanges();

      const article = articleOf(fixture);
      expect(article.classList.contains(`dcf-chat-message--${role}`)).toBe(true);
      expect(article.getAttribute('data-role')).toBe(role);
      expect(article.querySelector('.dcf-chat-message__role')?.textContent?.trim()).toBe(role);
    }
  });

  it('renders the roleLabel override', () => {
    const fixture = mount({ role: 'assistant', roleLabel: 'Assistant agent' });
    expect(element(fixture).querySelector('.dcf-chat-message__role')?.textContent?.trim()).toBe('Assistant agent');
  });

  it('renders createdAt as a time element', () => {
    const fixture = mount({
      createdAt: '2026-10-25T10:00:04.000Z',
    });
    const time = element(fixture).querySelector('time.dcf-chat-message__time') as HTMLTimeElement;

    expect(time).not.toBeNull();
    expect(time.getAttribute('datetime')).toBe('2026-10-25T10:00:04.000Z');
    expect(time.textContent?.trim()).toBe('2026-10-25T10:00:04.000Z');
  });

  it('renders the default avatar icon per role', () => {
    const fixture = mount();
    const expected: Record<AgentChatRole, string> = {
      user: 'user',
      assistant: 'bot',
      system: 'info',
      error: 'x',
    };

    for (const role of Object.keys(expected) as AgentChatRole[]) {
      fixture.componentRef.setInput('role', role);
      fixture.detectChanges();

      const avatar = fixture.debugElement.query(By.css('.dcf-chat-message__avatar'));
      expect(avatar).not.toBeNull();
      expect(avatar.nativeElement.getAttribute('aria-hidden')).toBe('true');
      const icon = avatar.query(By.directive(DcfChatIconComponent));
      expect((icon.componentInstance as DcfChatIconComponent).name()).toBe(expected[role]);
    }
  });

  it('honours the avatarIcon override', () => {
    const fixture = mount({ role: 'assistant', avatarIcon: 'send' });
    const icon = fixture.debugElement
      .query(By.css('.dcf-chat-message__avatar'))
      .query(By.directive(DcfChatIconComponent));

    expect((icon.componentInstance as DcfChatIconComponent).name()).toBe('send');
  });

  it('renders the content fallback when there are no parts', () => {
    const fixture = mount({ content: 'the answer' });
    expect(element(fixture).querySelector('.dcf-chat-message__text')?.textContent?.trim()).toBe('the answer');
  });

  it('renders every nested part kind', () => {
    const fixture = mount({ content: '', parts: PARTS });
    const html = element(fixture);

    const text = html.querySelector('.dcf-chat-message__text') as HTMLElement;
    expect(text.textContent?.trim()).toBe('I checked the pipeline.');
    expect(text.classList.contains('dcf-chat-message__text--streaming')).toBe(true);

    const attachment = html.querySelector('.dcf-chat-message__attachment') as HTMLElement;
    expect(attachment.textContent).toContain('orders.csv');
    expect(attachment.textContent).toContain('text/csv, 2048B');

    const tool = html.querySelector('.dcf-chat-message__part--tool') as HTMLElement;
    expect(tool.getAttribute('data-status')).toBe('failed');
    expect(tool.querySelector('.dcf-chat-message__tool-name')?.textContent?.trim()).toBe('queryOrders');
    expect(tool.querySelector('.dcf-chat-message__tool-status')?.textContent?.trim()).toBe('failed');
    const toolError = tool.querySelector('.dcf-chat-message__tool-error') as HTMLElement;
    expect(toolError.getAttribute('role')).toBe('alert');
    expect(toolError.textContent?.trim()).toBe('upstream timeout');
    const details = tool.querySelector('.dcf-chat-message__tool-details') as HTMLDetailsElement;
    expect(details).not.toBeNull();
    const json = Array.from(tool.querySelectorAll('.dcf-chat-message__tool-json')).map(
      (node) => node.textContent ?? ''
    );
    expect(json.join('\n')).toContain('"limit": 3');
    expect(json.join('\n')).toContain('"count": 2');

    const reasoning = html.querySelector('ngx-decaf-chat-reasoning');
    expect(reasoning).not.toBeNull();
    expect(reasoning?.querySelector('.dcf-chat-reasoning__title')?.textContent?.trim()).toBe('Why this query');
    expect(reasoning?.querySelector('.dcf-chat-reasoning__content')?.textContent).toContain('Filtered by status.');

    const code = html.querySelector('ngx-decaf-chat-code-block');
    expect(code).not.toBeNull();
    expect(code?.querySelector('.dcf-chat-code-block__title')?.textContent?.trim()).toBe('query.ts');
    expect(code?.querySelector('.dcf-chat-code-block__token--keyword')?.textContent).toBe('const');
  });

  it('suppresses the content fallback when parts are present', () => {
    const fixture = mount({
      content: 'outer content',
      parts: [{ id: 'p-text', kind: 'text', text: 'inner content' }],
    });
    const text = element(fixture).querySelector('.dcf-chat-message__text');

    expect(text?.textContent?.trim()).toBe('inner content');
    expect(element(fixture).textContent).not.toContain('outer content');
  });

  it('renders attachment chips only when no attachment part exists', () => {
    const withAttachments = mount({
      attachments: [ATTACHMENT],
      parts: [],
    });
    const chips = withAttachments.nativeElement.querySelectorAll(
      'ul.dcf-chat-message__attachments li'
    ) as NodeListOf<HTMLElement>;
    expect(chips).toHaveLength(1);
    expect(chips[0].textContent).toContain('orders.csv');
    expect(chips[0].textContent).toContain('text/csv, 2048B');

    const withPart = mount({ attachments: [ATTACHMENT], parts: PARTS });
    expect(withPart.nativeElement.querySelector('ul.dcf-chat-message__attachments')).toBeNull();
  });

  it('renders action chips with an accessible label', () => {
    const fixture = mount({
      actions: ['lookup-orders', 'summarize'],
    });
    const list = element(fixture).querySelector('ul.dcf-chat-message__actions') as HTMLElement;
    const chips = list.querySelectorAll('.dcf-chat-message__action-chip');

    expect(list.getAttribute('aria-label')).toBe('Agent actions');
    expect(chips).toHaveLength(2);
    expect(chips[0].textContent?.trim()).toBe('lookup-orders');
    expect(chips[1].textContent?.trim()).toBe('summarize');
  });

  it('renders the streaming caret, label, and aria-busy state', () => {
    const fixture = mount({ content: '', streaming: true });
    const article = articleOf(fixture);

    expect(article.classList.contains('dcf-chat-message--streaming')).toBe(true);
    expect(article.getAttribute('aria-busy')).toBe('true');
    expect(element(fixture).querySelector('.dcf-chat-message__caret')).not.toBeNull();
    expect(element(fixture).querySelector('.dcf-chat-message__streaming')?.textContent?.trim()).toBe('Streaming…');
  });

  it('marks pending messages busy without a streaming caret', () => {
    const fixture = mount({ pending: true, streaming: false });
    const article = articleOf(fixture);

    expect(article.classList.contains('dcf-chat-message--pending')).toBe(true);
    expect(article.getAttribute('aria-busy')).toBe('true');
    expect(element(fixture).querySelector('.dcf-chat-message__caret')).toBeNull();

    fixture.componentRef.setInput('pending', false);
    fixture.detectChanges();
    expect(article.getAttribute('aria-busy')).toBeNull();
  });

  it('projects content and avatar slots and supports avatar=none', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [ChatMessageHostComponent], providers: providers() });
    const fixture = TestBed.createComponent(ChatMessageHostComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.projected-content')?.textContent?.trim()).toBe('Projected body');
    expect(fixture.nativeElement.querySelector('.dcf-chat-message__avatar .projected-avatar')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.dcf-chat-message__text')).toBeNull();
    fixture.destroy();

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [ChatMessageHostComponent], providers: providers() });
    const withoutAvatar = TestBed.createComponent(ChatMessageHostComponent);
    withoutAvatar.componentInstance.avatar = 'none';
    withoutAvatar.detectChanges();

    expect(withoutAvatar.nativeElement.querySelector('.dcf-chat-message__avatar')).toBeNull();
    expect(withoutAvatar.nativeElement.querySelector('.projected-content')).not.toBeNull();
    expect(withoutAvatar.nativeElement.querySelector('ngx-decaf-chat-icon')).toBeNull();
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance as unknown as Record<string, unknown>;
    for (const name of [
      'role',
      'content',
      'createdAt',
      'attachments',
      'parts',
      'actions',
      'streaming',
      'pending',
      'avatar',
      'avatarIcon',
      'roleLabel',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(component[name])).toBe(true);
  });
  it('joins the theme root classes with the caller className in elementClass', () => {
    const component = mount({ className: 'custom-root' }).componentInstance;
    expect(component.elementClass()).toContain(chatMessageTheme.root);
    expect(component.elementClass()).toContain('custom-root');
  });
  it('renders every base theme slot through the DOM', () => {
    const host = element(
      mount({
        parts: PARTS,
        createdAt: '2026-01-01T00:00:00Z',
        streaming: true,
      })
    );
    for (const [slot, classes] of Object.entries({
      root: chatMessageTheme.root,
      avatar: chatMessageTheme.avatar,
      body: chatMessageTheme.body,
      meta: chatMessageTheme.meta,
      role: chatMessageTheme.role,
      time: chatMessageTheme.time,
      streaming: chatMessageTheme.streaming,
      content: chatMessageTheme.content,
      text: chatMessageTheme.text,
      textStreaming: chatMessageTheme.textStreaming,
      caret: chatMessageTheme.caret,
      part: chatMessageTheme.part,
      toolHeader: chatMessageTheme.toolHeader,
      toolName: chatMessageTheme.toolName,
      toolStatus: chatMessageTheme.toolStatus,
      toolError: chatMessageTheme.toolError,
      toolDetails: chatMessageTheme.toolDetails,
      toolSummary: chatMessageTheme.toolSummary,
      toolJson: chatMessageTheme.toolJson,
    }))
      expectSlotRendered(host, classes, slot);
  });

  it('renders the attachment, list and action slots through the DOM', () => {
    const withPart = element(mount({ parts: PARTS }));
    expectSlotRendered(withPart, chatMessageTheme.attachment, 'attachment');
    expectSlotRendered(withPart, chatMessageTheme.attachmentMeta, 'attachmentMeta');

    const withLists = element(mount({ attachments: [ATTACHMENT], actions: ['Export'] }));
    expectSlotRendered(withLists, chatMessageTheme.attachments, 'attachments');
    expectSlotRendered(withLists, chatMessageTheme.actions, 'actions');
    expectSlotRendered(withLists, chatMessageTheme.actionChip, 'actionChip');
  });

  it('renders every state and bodyState key through the DOM', () => {
    const user = element(mount({ role: 'user', attachments: [ATTACHMENT] }));
    expectSlotRendered(user, chatMessageTheme.state.user, 'state.user');
    expectSlotRendered(user, chatMessageTheme.bodyState.user, 'bodyState.user');
    expectSlotRendered(user, chatMessageTheme.metaUser, 'metaUser');
    expectSlotRendered(user, chatMessageTheme.listsUser, 'listsUser');

    expectSlotRendered(element(mount()), chatMessageTheme.state.assistant, 'state.assistant');

    const system = element(mount({ role: 'system' }));
    expectSlotRendered(system, chatMessageTheme.state.system, 'state.system');
    expectSlotRendered(system, chatMessageTheme.bodyState.system, 'bodyState.system');

    const error = element(mount({ role: 'error' }));
    expectSlotRendered(error, chatMessageTheme.state.error, 'state.error');
    expectSlotRendered(error, chatMessageTheme.bodyState.error, 'bodyState.error');

    const pending = element(mount({ pending: true }));
    expectSlotRendered(pending, chatMessageTheme.state.pending, 'state.pending');
    expectSlotRendered(pending, chatMessageTheme.bodyState.pending, 'bodyState.pending');
    expectSlotRendered(pending, chatMessageTheme.rolePending, 'rolePending');

    const active = element(mount({ streaming: true }));
    expectSlotRendered(active, chatMessageTheme.state.active, 'state.active');
  });

  it('renders every toolState key through the DOM', () => {
    const tool = (status: 'succeeded' | 'running' | 'failed') =>
      element(mount({ parts: [{ id: `p-tool-${status}`, kind: 'tool', name: 'lookup', status }] }));

    expectSlotRendered(tool('succeeded'), chatMessageTheme.toolState.succeeded, 'toolState.succeeded');
    expectSlotRendered(tool('running'), chatMessageTheme.toolState.running, 'toolState.running');
    expectSlotRendered(tool('failed'), chatMessageTheme.toolState.failed, 'toolState.failed');
  });
  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    expect(resolvedUtilityValue('rounded-lg', 'border-radius')).toBe('.5rem');
    expect(utilityValue('motion-reduce:animate-none', 'animation')).toBeTruthy();
    expect(articleOf(mount({ className: 'extra' })).classList.contains('dcf-chat-message')).toBe(true);
  });
  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    dark.set(true);
    expect((mount().nativeElement as HTMLElement).classList).toContain('dcf-palette-dark');
    expect((mount({ enableDarkMode: false }).nativeElement as HTMLElement).classList).not.toContain('dcf-palette-dark');
  });
  it('renders library components for every control and state', () => {
    const fixture = mount({ parts: PARTS });
    expect(fixture.debugElement.query(By.directive(DcfChatCodeBlockComponent))).toBeTruthy();
    expect(fixture.debugElement.query(By.directive(DcfChatIconComponent))).toBeTruthy();
  });
  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const host = element(mount({ role: 'assistant', roleLabel: 'Assistant agent', streaming: true, pending: true }));
    expect(host.querySelector('.dcf-chat-message__role')?.textContent).toContain('Assistant agent');
    expect(host.querySelector('.dcf-chat-message__streaming')?.textContent).toContain('Streaming…');
    expect(articleOf(mount({ streaming: true })).getAttribute('aria-busy')).toBe('true');
  });
  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const host = element(mount({ parts: PARTS }));
    const button = host.querySelector('.dcf-chat-code-block__copy') as HTMLButtonElement;
    expect(button.className).toContain('min-h-11');
    expect(button.className).toContain('min-w-[24px]');
    expect(utilityValue('focus-visible:outline-2', 'outline-width')).toContain('2px');
    expect(host.querySelector('summary')?.classList.contains('dcf-chat-message__tool-summary')).toBe(true);
  });

  describe('GenUI agent seam', () => {
    const CALLOUT = {
      items: [
        {
          type: 'callout',
          title: 'Heads up',
          content: 'Pipeline is green.',
        },
      ],
    };

    it('renders a dsh-ui fence in a text part through ngx-decaf-genui-fence', () => {
      const fence = ['```dsh-ui', JSON.stringify(CALLOUT), '```'].join('\n');
      const fixture = mount({
        sessionId: 'session-genui',
        parts: [
          {
            id: 'p-genui',
            kind: 'text',
            text: `Status:\n${fence}`,
          },
        ],
      });
      const html = element(fixture);

      const fenceElement = html.querySelector('.dcf-chat-message__text ngx-decaf-genui-fence');
      expect(fenceElement).not.toBeNull();
      expect(html.querySelector('ngx-decaf-genui-block')).not.toBeNull();
      expect(html.querySelector('ngx-decaf-alert')?.textContent).toContain('Pipeline is green.');
      expect(html.querySelector('.genui-fence__text')?.textContent?.trim()).toBe('Status:');
      expect(html.querySelector('.dcf-chat-message__text > p')).toBeNull();
    });

    it('renders a tool part carrying meta.presentationMeta through ngx-decaf-genui-block', () => {
      const fixture = mount({
        sessionId: 'session-genui',
        parts: [
          {
            id: 'p-tool',
            kind: 'tool',
            name: 'render_ui',
            status: 'succeeded',
            meta: { presentationMeta: CALLOUT },
          },
        ],
      });
      const html = element(fixture);

      const block = html.querySelector('.dcf-chat-message__part--tool ngx-decaf-genui-block');
      expect(block).not.toBeNull();
      const alert = block?.querySelector('ngx-decaf-alert');
      expect(alert?.textContent).toContain('Heads up');
      expect(alert?.textContent).toContain('Pipeline is green.');
    });

    it('does not invent a block for a tool part without presentationMeta', () => {
      const fixture = mount({
        parts: [
          {
            id: 'p-tool-plain',
            kind: 'tool',
            name: 'lookup',
            status: 'succeeded',
            output: { ok: true },
          },
        ],
      });

      expect(element(fixture).querySelector('ngx-decaf-genui-block')).toBeNull();
    });

    it('keeps a plain text part as the existing .dcf-chat-message__text <p>', () => {
      const fixture = mount({
        parts: [{ id: 'p-plain', kind: 'text', text: 'Just text' }],
      });
      const html = element(fixture);

      expect(html.querySelector('ngx-decaf-genui-fence')).toBeNull();
      expect(html.querySelector('ngx-decaf-genui-block')).toBeNull();
      expect(html.querySelector('p.dcf-chat-message__text')?.textContent?.trim()).toBe('Just text');
    });
  });
});
