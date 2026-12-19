import { isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfIconComponent,
  DcfTextAreaComponent,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { vi } from 'vitest';
import type { GraphRunEventEnvelope } from '@decaf-ts/as-graph/shared';
import { GraphExecutionEventType } from '@decaf-ts/as-graph/shared';

import type { UIMessageChunk } from 'ai';

import { AgentChatService } from '../../services/AgentChatService';
import { AGENT_CHAT_TRANSPORT } from '../../tokens/agent-chat.tokens';
import type {
  AgentChatMessageEdit,
  AgentChatMessageView,
  AgentChatSdkTransport,
  AgentChatUIMessage,
} from '../../types';
import { DcfChatMessageEditorComponent } from './chat-message-editor.component';
import { chatMessageEditorTheme } from './theme';

let translate: TranslateService;
let darkMode: ReturnType<typeof signal<boolean>>;

const MESSAGE: AgentChatMessageView = {
  id: 'message-1',
  role: 'user',
  content: 'How many orders shipped?',
  attachments: [],
  knowledgeSourceIds: [],
  createdAt: '2026-10-25T10:00:00.000Z',
};

async function flush(ticks = 60): Promise<void> {
  for (let index = 0; index < ticks; index += 1) {
    await Promise.resolve();
  }
  // The installed `ai` SDK schedules part of the send path on a macrotask.
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
}

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatMessageEditorComponent> {
  translate = TestBed.inject(TranslateService);
  translate.setTranslation(
    'en',
    {
      component: {
        agent: {
          chat_message_editor: {
            label: 'Edit message',
            placeholder: 'Update your message…',
            save: 'Save',
            cancel: 'Cancel',
          },
        },
      },
    },
    true
  );
  translate.use('en');
  const fixture = TestBed.createComponent(DcfChatMessageEditorComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatMessageEditorComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function textareaOf(fixture: ComponentFixture<DcfChatMessageEditorComponent>): HTMLTextAreaElement {
  return element(fixture).querySelector('ngx-decaf-text-area textarea') as HTMLTextAreaElement;
}

function saveButtonOf(fixture: ComponentFixture<DcfChatMessageEditorComponent>): HTMLButtonElement {
  return element(fixture).querySelector('.dcf-chat-message-editor__button--save') as HTMLButtonElement;
}

function cancelButtonOf(fixture: ComponentFixture<DcfChatMessageEditorComponent>): HTMLButtonElement {
  return element(fixture).querySelectorAll('.dcf-chat-message-editor__button')[1] as HTMLButtonElement;
}

function typeInto(fixture: ComponentFixture<DcfChatMessageEditorComponent>, value: string): void {
  const textarea = textareaOf(fixture);
  textarea.value = value;
  textarea.dispatchEvent(new Event('input'));
  fixture.detectChanges();
}

function submit(fixture: ComponentFixture<DcfChatMessageEditorComponent>): void {
  element(fixture)
    .querySelector('.dcf-chat-message-editor')!
    .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}

function terminalEnvelope(runId: string): GraphRunEventEnvelope {
  return {
    runId,
    workflowId: 'wf-1',
    sequence: 1,
    type: GraphExecutionEventType.WORKFLOW_COMPLETED,
    timestamp: '2026-10-25T10:00:00.000Z',
  } as GraphRunEventEnvelope;
}

describe('DcfChatMessageEditorComponent', () => {
  beforeEach(() => {
    darkMode = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatMessageEditorComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: darkMode,
            toggleClass: (ref: { nativeElement: HTMLElement }, name: string, on: boolean) =>
              ref.nativeElement.classList.toggle(name, on),
          },
        },
      ],
    });
    translate = TestBed.inject(TranslateService);
    translate.setTranslation(
      'en',
      {
        component: {
          agent: {
            chat_message_editor: {
              label: 'Edit message',
              placeholder: 'Update your message…',
              save: 'Save',
              cancel: 'Cancel',
            },
          },
        },
      },
      true
    );
    translate.use('en');
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('prefills the textarea from message.content', () => {
    const fixture = mount({ message: MESSAGE });
    expect(textareaOf(fixture).value).toBe('How many orders shipped?');
  });

  it('prefills the textarea from initialText when no message is supplied', () => {
    const fixture = mount({ message: null, initialText: 'Draft text' });
    expect(textareaOf(fixture).value).toBe('Draft text');
  });

  it('associates the label with the textarea and exposes the placeholder', () => {
    const fixture = mount({ message: MESSAGE });
    const textarea = textareaOf(fixture);
    const label = element(fixture).querySelector('ngx-decaf-label label') as HTMLLabelElement;

    expect(label.getAttribute('for')).toBe(textarea.id);
    expect(textarea.id).toBe(fixture.componentInstance.textareaId());
    expect(textarea.getAttribute('placeholder')).toBe('Update your message…');
  });

  it('disables save for blank text and while running', () => {
    const blank = mount({ message: null, initialText: '   ' });
    expect(saveButtonOf(blank).disabled).toBe(true);

    const ready = mount({ message: MESSAGE });
    expect(saveButtonOf(ready).disabled).toBe(false);

    ready.componentRef.setInput('running', true);
    ready.detectChanges();
    expect(saveButtonOf(ready).disabled).toBe(true);
    expect(textareaOf(ready).disabled).toBe(true);
  });

  it('emits the edited payload on save', async () => {
    const fixture = mount({ message: MESSAGE });
    const saves: AgentChatMessageEdit[] = [];
    fixture.componentInstance.saveEvent.subscribe((edit) => saves.push(edit));

    typeInto(fixture, '  revised question  ');
    submit(fixture);
    await flush();
    fixture.detectChanges();

    expect(saves).toEqual([{ messageId: 'message-1', text: 'revised question' }]);
  });

  it('restores the original text and emits cancel', () => {
    const fixture = mount({ message: MESSAGE });
    const cancels: string[] = [];
    fixture.componentInstance.cancelEvent.subscribe((id) => cancels.push(id));

    typeInto(fixture, 'changed');
    cancelButtonOf(fixture).click();
    fixture.detectChanges();

    expect(textareaOf(fixture).value).toBe('How many orders shipped?');
    expect(cancels).toEqual(['message-1']);
  });

  it('cancels on Escape', () => {
    const fixture = mount({ message: MESSAGE });
    const cancels: string[] = [];
    fixture.componentInstance.cancelEvent.subscribe((id) => cancels.push(id));

    typeInto(fixture, 'changed');
    textareaOf(fixture).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(cancels).toEqual(['message-1']);
    expect(textareaOf(fixture).value).toBe('How many orders shipped?');
  });

  it('saves on Ctrl+Enter and Cmd+Enter', async () => {
    const fixture = mount({ message: MESSAGE });
    const saves: AgentChatMessageEdit[] = [];
    fixture.componentInstance.saveEvent.subscribe((edit) => saves.push(edit));

    typeInto(fixture, 'ctrl save');
    textareaOf(fixture).dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        ctrlKey: true,
        bubbles: true,
      })
    );
    await flush();
    fixture.detectChanges();

    typeInto(fixture, 'meta save');
    textareaOf(fixture).dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        metaKey: true,
        bubbles: true,
      })
    );
    await flush();
    fixture.detectChanges();

    expect(saves.map((edit) => edit.text)).toEqual(['ctrl save', 'meta save']);
  });

  it('surfaces the rejection when the chat service rejects the edit', async () => {
    TestBed.resetTestingModule();
    const editMessage = vi.fn().mockRejectedValue(new Error('edit rejected'));
    TestBed.configureTestingModule({
      imports: [DcfChatMessageEditorComponent, TranslateModule.forRoot()],
      providers: [provideRouter([]), { provide: AgentChatService, useValue: { editMessage } }],
    });

    const fixture = mount({ message: MESSAGE });
    const saves: AgentChatMessageEdit[] = [];
    fixture.componentInstance.saveEvent.subscribe((edit) => saves.push(edit));

    typeInto(fixture, 'cannot save');
    submit(fixture);
    await flush();
    await flush();
    fixture.detectChanges();

    const error = element(fixture).querySelector('.dcf-chat-message-editor__error') as HTMLElement;
    expect(editMessage).toHaveBeenCalledWith('message-1', 'cannot save');
    expect(error).not.toBeNull();
    expect(error.getAttribute('role')).toBe('alert');
    expect(error.textContent?.trim()).toBe('edit rejected');
    expect(saves).toEqual([]);
  });

  it('truncates and re-sends through the real chat service', async () => {
    TestBed.resetTestingModule();
    let runSequence = 0;
    const sendMessages = vi.fn((options: { messages: AgentChatUIMessage[] }) => {
      const runId = `run-${++runSequence}`;
      const messageId = `${runId}:assistant`;
      const chunks: UIMessageChunk[] = [
        { type: 'start', messageId },
        { type: 'text-start', id: `${messageId}:text` },
        {
          type: 'text-delta',
          id: `${messageId}:text`,
          delta: `answer ${runSequence}`,
        },
        { type: 'text-end', id: `${messageId}:text` },
        { type: 'finish', finishReason: 'stop' },
      ];
      return Promise.resolve(
        new ReadableStream<UIMessageChunk>({
          start(controller) {
            for (const chunk of chunks) controller.enqueue(chunk);
            controller.close();
          },
        })
      );
    });
    const transport = {
      resumeStreamIsReplay: true,
      sendMessages,
      reconnectToStream: vi.fn().mockResolvedValue(null),
      cancel: vi.fn().mockResolvedValue(undefined),
      close: vi.fn(),
    } as unknown as AgentChatSdkTransport;

    TestBed.configureTestingModule({
      imports: [DcfChatMessageEditorComponent, TranslateModule.forRoot()],
      providers: [provideRouter([]), AgentChatService, { provide: AGENT_CHAT_TRANSPORT, useValue: transport }],
    });

    const service = TestBed.inject(AgentChatService);
    await service.send('first question');
    await flush();
    await service.send('second question');
    await flush();

    const users = service.messages().filter((message) => message.role === 'user');
    expect(users.map((message) => message.content)).toEqual(['first question', 'second question']);

    const target = users[0];
    const fixture = mount({ message: target });
    const saves: AgentChatMessageEdit[] = [];
    fixture.componentInstance.saveEvent.subscribe((edit) => saves.push(edit));

    typeInto(fixture, 'revised question');
    submit(fixture);
    await flush();
    fixture.detectChanges();

    expect(sendMessages).toHaveBeenCalledTimes(3);
    const request = sendMessages.mock.calls[2][0];
    const lastUser = [...request.messages].reverse().find((message) => message.role === 'user');
    expect(
      lastUser?.parts
        .filter((part): part is { type: 'text'; text: string } => part.type === 'text')
        .map((part) => part.text)
        .join('')
    ).toBe('revised question');
    expect(
      service
        .messages()
        .filter((message) => message.role === 'user')
        .map((message) => message.content)
    ).toEqual(['revised question']);
    expect(service.messages().some((message) => message.content === 'answer 1')).toBe(false);
    expect(saves).toEqual([{ messageId: target.id, text: 'revised question' }]);
  });

  it('does not autofocus the textarea when autoFocus is false', () => {
    const fixture = mount({ message: MESSAGE, autoFocus: false });
    expect(document.activeElement).not.toBe(textareaOf(fixture));
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const c = mount().componentInstance;
    for (const name of [
      'message',
      'messageId',
      'initialText',
      'running',
      'autoFocus',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(c[name as keyof typeof c])).toBe(true);
    expect(typeof c.saveEvent.subscribe).toBe('function');
    expect(typeof c.cancelEvent.subscribe).toBe('function');
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const c = mount({ className: 'caller-class' }).componentInstance;
    expect(c.elementClass()).toContain(chatMessageEditorTheme.root);
    expect(c.elementClass()).toContain('caller-class');
  });

  it('renders every theme slot and every union key with its fallback', () => {
    const f = mount({ message: MESSAGE });
    f.componentInstance.error.set('Failed');
    f.detectChanges();
    const root = element(f).querySelector('form')!;
    for (const key of ['root', 'input', 'actions', 'save', 'cancel'] as const)
      expect(root.outerHTML).toContain(chatMessageEditorTheme[key].split(' ')[0]);
    expect(element(f).outerHTML).toContain(chatMessageEditorTheme.error.split(' ')[0]);
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const style = document.createElement('style');
    style.textContent = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    document.head.append(style);
    const button = saveButtonOf(mount({ message: MESSAGE }));
    expect(getComputedStyle(button).backgroundColor).not.toBe('');
    expect(button.className).toContain('bg-primary-600');
    style.remove();
  });

  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    const f = mount();
    darkMode.set(true);
    f.detectChanges();
    expect(f.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    f.componentRef.setInput('enableDarkMode', false);
    f.detectChanges();
    expect(f.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('renders library components for every control and state', () => {
    const f = mount({ message: MESSAGE });
    expect(f.debugElement.query(By.directive(DcfTextAreaComponent))).not.toBeNull();
    expect(f.debugElement.queryAll(By.directive(DcfButtonComponent))).toHaveLength(2);
    // save check, cancel x, and the text-area clear mark (a sprite ngx-decaf-icon since the
    // form-element icons stopped using the unloaded ti-* webfont)
    expect(f.debugElement.queryAll(By.directive(DcfIconComponent))).toHaveLength(3);
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const f = mount({ message: MESSAGE });
    expect(textareaOf(f).getAttribute('placeholder')).toBe('Update your message…');
    expect(saveButtonOf(f).getAttribute('aria-label')).toBe('Save');
    f.componentRef.setInput('running', true);
    f.detectChanges();
    expect(saveButtonOf(f).disabled).toBe(true);
  });

  it('shows a visible focus indicator and a 24 by 24 target on every interactive element', () => {
    const f = mount({ message: MESSAGE });
    for (const button of Array.from(element(f).querySelectorAll('button.dcf-chat-message-editor__button'))) {
      expect(button.className).toContain('focus-visible:outline-2');
      expect(button.className).toContain('min-h-11');
    }
    const clear = element(f).querySelector('ngx-decaf-text-area button');
    if (clear) {
      expect(clear.className).toContain('focus-visible:outline-2');
      // The clear affordance is a centred 28px square (one icon size per role, 2026-12-10).
      expect(clear.className).toContain('size-7');
      expect(clear.className).toContain('inline-flex');
      expect(clear.className).toContain('p-0');
    }
    // Text-like field indicator (TICKET-10-12-2026-01): strong focus border + ring glow;
    // focus:outline-hidden keeps a transparent outline for forced-colors only.
    const textarea = textareaOf(f);
    expect(textarea.className).toContain('focus:outline-hidden');
    expect(textarea.className).toContain('focus:ring-3');
    expect(textarea.className).toContain('focus:border-primary-500');
    expect(textarea.className).toContain('dark:focus:border-primary-300');
    expect(textarea.className).not.toContain('focus-visible:outline-2');
  });
});
