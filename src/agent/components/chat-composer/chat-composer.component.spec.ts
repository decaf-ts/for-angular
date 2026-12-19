import { Component, ElementRef, isSignal, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';

import { DcfChatComposerComponent } from './chat-composer.component';
import { chatComposerTheme } from './theme';

const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
let darkMode: ReturnType<typeof signal<boolean>>;

function compiledRule(className: string): string {
  const selector = `.${className.replaceAll(':', '\\:')}`;
  const start = coreCss.indexOf(selector);
  if (start < 0) throw new Error(`Missing compiled utility ${className}`);
  return coreCss.slice(start, coreCss.indexOf('}', start) + 1);
}

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatComposerComponent> {
  const fixture = TestBed.createComponent(DcfChatComposerComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatComposerComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

@Component({
  standalone: true,
  imports: [DcfChatComposerComponent],
  template: `<ngx-decaf-chat-composer>
    <span chatComposerStart data-slot="start">Attach</span>
    <span chatComposerEnd data-slot="end">Model</span>
    <span data-slot="legacy">Legacy content</span>
  </ngx-decaf-chat-composer>`,
})
class ChatComposerProjectionHostComponent {}

function textareaOf(fixture: ComponentFixture<DcfChatComposerComponent>): HTMLTextAreaElement {
  return element(fixture).querySelector('ngx-decaf-text-area textarea') as HTMLTextAreaElement;
}

function actionButton(fixture: ComponentFixture<DcfChatComposerComponent>, action: string): HTMLButtonElement | null {
  return element(fixture).querySelector(`ngx-decaf-button[data-action="${action}"] button`) as HTMLButtonElement | null;
}

function actionHost(fixture: ComponentFixture<DcfChatComposerComponent>, action: string): HTMLElement | null {
  return element(fixture).querySelector(`ngx-decaf-button[data-action="${action}"]`) as HTMLElement | null;
}

function typeInto(fixture: ComponentFixture<DcfChatComposerComponent>, value: string): void {
  const textarea = textareaOf(fixture);
  textarea.value = value;
  textarea.dispatchEvent(new Event('input'));
  fixture.detectChanges();
}

function keydown(fixture: ComponentFixture<DcfChatComposerComponent>, init: KeyboardEventInit): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    bubbles: true,
    cancelable: true,
    ...init,
  });
  textareaOf(fixture).dispatchEvent(event);
  fixture.detectChanges();
  return event;
}

async function flush(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

describe('DcfChatComposerComponent', () => {
  beforeEach(() => {
    darkMode = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatComposerComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: darkMode,
            toggleClass: (elementRef: ElementRef<HTMLElement>, className: string, enabled: boolean) =>
              elementRef.nativeElement.classList.toggle(className, enabled),
          },
        },
      ],
    });
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', {
      component: {
        agent: {
          composer: {
            label: 'Message',
            placeholder: 'Type a message…',
            promptPlaceholder: 'Type your prompt here...',
            send: 'Send',
            stop: 'Stop response',
            hint: 'Enter to send, Shift+Enter for a new line',
            running_hint: 'Agent is responding…',
          },
        },
      },
    });
    translate.setDefaultLang('en');
    translate.use('en');
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    document.head.querySelector('[data-composer-core-css]')?.remove();
  });

  it('renders a labelled textarea and the send action', () => {
    const fixture = mount();
    const textarea = textareaOf(fixture);

    expect(textarea).not.toBeNull();
    expect(textarea.id).toBe(fixture.componentInstance.textareaId());
    expect(textarea.getAttribute('placeholder')).toBe('Type your prompt here...');
    expect(element(fixture).querySelector('label')?.getAttribute('for')).toBe(fixture.componentInstance.textareaId());
    expect(actionButton(fixture, 'send')).not.toBeNull();
    expect(actionButton(fixture, 'stop')).toBeNull();
    expect(element(fixture).querySelector('.chat-composer__hint')?.textContent).toContain('Enter to send');
  });

  it('uses an explicit placeholder when provided', () => {
    const fixture = mount({ placeholder: 'Ask the agent' });

    expect(textareaOf(fixture).getAttribute('placeholder')).toBe('Ask the agent');
  });

  it('emits valueChange and keeps the draft in sync while typing', () => {
    const fixture = mount();
    const changes: string[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    typeInto(fixture, 'Hello there');

    expect(fixture.componentInstance.draft()).toBe('Hello there');
    expect(changes).toEqual(['Hello there']);
    expect(textareaOf(fixture).value).toBe('Hello there');
  });

  it('sends on Enter, clears the draft, and refocuses the textarea', async () => {
    const fixture = mount();
    const sent: string[] = [];
    const changes: string[] = [];
    fixture.componentInstance.sendEvent.subscribe((value) => sent.push(value));
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    typeInto(fixture, '  Summarise the orders  ');
    const event = keydown(fixture, { key: 'Enter' });
    await flush();
    fixture.detectChanges();

    expect(event.defaultPrevented).toBe(true);
    expect(sent).toEqual(['Summarise the orders']);
    expect(fixture.componentInstance.draft()).toBe('');
    expect(changes).toEqual(['  Summarise the orders  ', '']);
    expect(document.activeElement).toBe(textareaOf(fixture));
  });

  it('ignores Enter while an IME composition is active', () => {
    const fixture = mount({ value: 'composing' });
    const sent: string[] = [];
    fixture.componentInstance.sendEvent.subscribe((value) => sent.push(value));

    const event = keydown(fixture, { key: 'Enter', isComposing: true });

    expect(event.defaultPrevented).toBe(false);
    expect(sent).toEqual([]);
  });

  it('does not send Shift+Enter (newline)', () => {
    const fixture = mount();
    const sent: string[] = [];
    fixture.componentInstance.sendEvent.subscribe((value) => sent.push(value));

    typeInto(fixture, 'first line');
    const event = keydown(fixture, { key: 'Enter', shiftKey: true });

    expect(event.defaultPrevented).toBe(false);
    expect(sent).toEqual([]);
  });

  it('does not send blank drafts or while running', () => {
    const blank = mount();
    const blankSent: string[] = [];
    blank.componentInstance.sendEvent.subscribe((value) => blankSent.push(value));
    keydown(blank, { key: 'Enter' });
    expect(blankSent).toEqual([]);

    const running = mount({ value: 'pending', running: true });
    const runningSent: string[] = [];
    running.componentInstance.sendEvent.subscribe((value) => runningSent.push(value));
    keydown(running, { key: 'Enter' });
    expect(runningSent).toEqual([]);
  });

  it('shows a stop action while running and emits stop', () => {
    const fixture = mount({ value: 'In flight', running: true });
    let stops = 0;
    const sent: string[] = [];
    fixture.componentInstance.stopEvent.subscribe(() => (stops += 1));
    fixture.componentInstance.sendEvent.subscribe((value) => sent.push(value));

    expect(actionButton(fixture, 'send')).toBeNull();
    const stop = actionButton(fixture, 'stop');
    expect(stop).not.toBeNull();
    expect(stop?.getAttribute('aria-label')).toBe('Stop response');
    expect(actionHost(fixture, 'stop')?.getAttribute('title')).toBe('Stop response');
    expect(textareaOf(fixture).disabled).toBe(true);

    stop?.click();
    fixture.detectChanges();

    expect(stops).toBe(1);
    expect(sent).toEqual([]);
  });

  it('sends from the icon-only button and exposes its accessible name', () => {
    const fixture = mount({ value: 'click send' });
    const sent: string[] = [];
    fixture.componentInstance.sendEvent.subscribe((value) => sent.push(value));
    const send = actionButton(fixture, 'send');

    expect(send?.getAttribute('aria-label')).toBe('Send');
    expect(actionHost(fixture, 'send')?.getAttribute('title')).toBe('Send');
    expect(send?.querySelector('.sr-only')?.textContent).toContain('Send');
    send?.click();
    fixture.detectChanges();

    expect(sent).toEqual(['click send']);
  });

  it('stops from Enter while running', () => {
    const fixture = mount({ value: 'pending', running: true });
    let stops = 0;
    fixture.componentInstance.stopEvent.subscribe(() => (stops += 1));

    const event = keydown(fixture, { key: 'Enter' });

    expect(event.defaultPrevented).toBe(true);
    expect(stops).toBe(1);
    expect(actionButton(fixture, 'stop')?.getAttribute('aria-label')).toBe('Stop response');
    expect(actionButton(fixture, 'stop')?.querySelector('.sr-only')?.textContent).toContain('Stop response');
  });

  it('projects start and end content into the bottom row and keeps the default slot after it', () => {
    const fixture = TestBed.createComponent(ChatComposerProjectionHostComponent);
    fixture.detectChanges();
    const composer = fixture.nativeElement.querySelector('ngx-decaf-chat-composer') as HTMLElement;
    const row = composer.querySelector('.chat-composer__actions')!;

    expect(row.querySelector('.dcf-chat-composer__start [data-slot=start]')?.textContent).toBe('Attach');
    expect(row.querySelector('.dcf-chat-composer__end [data-slot=end]')?.textContent).toBe('Model');
    const legacy = composer.querySelector('[data-slot=legacy]')!;
    expect(row.compareDocumentPosition(legacy) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('keeps the textarea editable while running when disabledWhileRunning is false', () => {
    const fixture = mount({
      value: 'In flight',
      running: true,
      disabledWhileRunning: false,
    });

    expect(textareaOf(fixture).disabled).toBe(false);
  });

  it('disables the textarea and actions when disabled', () => {
    const fixture = mount({ value: 'Draft', disabled: true });
    let stops = 0;
    fixture.componentInstance.stopEvent.subscribe(() => (stops += 1));

    expect(textareaOf(fixture).disabled).toBe(true);
    expect(actionButton(fixture, 'send')?.disabled).toBe(true);
    fixture.componentInstance.submit();
    expect(stops).toBe(0);
  });

  it('retains the draft when clearOnSend is false', async () => {
    const fixture = mount({ clearOnSend: false, refocusOnSend: false });
    const sent: string[] = [];
    fixture.componentInstance.sendEvent.subscribe((value) => sent.push(value));

    typeInto(fixture, 'keep me');
    fixture.componentInstance.submit();
    await flush();

    expect(sent).toEqual(['keep me']);
    expect(fixture.componentInstance.draft()).toBe('keep me');
    expect(textareaOf(fixture).value).toBe('keep me');
  });

  it('emits slash queries for a leading slash without spaces', () => {
    const fixture = mount();
    const queries: (string | null)[] = [];
    fixture.componentInstance.slashQueryEvent.subscribe((value) => queries.push(value));

    typeInto(fixture, '/sum');
    typeInto(fixture, '/summarise this');
    typeInto(fixture, 'hello');

    expect(queries).toEqual(['sum', null, null]);
  });

  it('accepts a slash command into the draft', async () => {
    const fixture = mount();
    const changes: string[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

    fixture.componentInstance.acceptSlashCommand('/summarise');
    await flush();
    fixture.detectChanges();

    expect(fixture.componentInstance.draft()).toBe('/summarise ');
    expect(changes).toEqual(['/summarise ']);
    expect(document.activeElement).toBe(textareaOf(fixture));
  });

  it('auto-grows the textarea up to maxRows', () => {
    const fixture = mount({ maxRows: 3 });
    const textarea = textareaOf(fixture);
    Object.defineProperty(textarea, 'scrollHeight', {
      configurable: true,
      value: 120,
    });

    fixture.componentInstance.autoGrow();

    expect(textarea.style.height).toBe('66px');
    expect(textarea.style.overflowY).toBe('auto');
  });

  it('switches the hint to the running state while a response is in flight', () => {
    const fixture = mount({ running: true });

    expect(element(fixture).querySelector('.chat-composer__hint')?.textContent).toContain('Agent is responding');
  });

  it('does not refocus after a send when refocusOnSend is false', async () => {
    const fixture = mount({ refocusOnSend: false });
    const other = document.createElement('input');
    document.body.appendChild(other);
    other.focus();
    typeInto(fixture, 'no refocus');

    fixture.componentInstance.submit();
    await flush();

    expect(fixture.componentInstance.draft()).toBe('');
    expect(document.activeElement).toBe(other);
    other.remove();
  });

  it('keeps the textarea scroll-hidden when content fits within maxRows', () => {
    const fixture = mount({ maxRows: 6 });
    const textarea = textareaOf(fixture);
    Object.defineProperty(textarea, 'scrollHeight', {
      configurable: true,
      value: 44,
    });

    fixture.componentInstance.autoGrow();

    expect(textarea.style.height).toBe('44px');
    expect(textarea.style.overflowY).toBe('hidden');
  });

  it('prevents native form submission and sends the draft', () => {
    const fixture = mount({ value: 'form submit' });
    const sent: string[] = [];
    fixture.componentInstance.sendEvent.subscribe((value) => sent.push(value));

    const event = new Event('submit', { bubbles: true, cancelable: true });
    element(fixture).querySelector('form')!.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(sent).toEqual(['form submit']);
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance;
    for (const member of [
      'value',
      'running',
      'disabled',
      'disabledWhileRunning',
      'clearOnSend',
      'refocusOnSend',
      'placeholder',
      'minRows',
      'maxRows',
      'ariaLabel',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
      'className',
    ]) {
      expect(isSignal(component[member as keyof typeof component])).toBe(true);
    }
    for (const member of ['sendEvent', 'stopEvent', 'valueChange', 'slashQueryEvent'] as const)
      expect(typeof component[member].subscribe).toBe('function');
    expect(isSignal(component.elementClass)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount({ className: 'caller-composer custom-width' });
    expect(fixture.componentInstance.elementClass()).toContain(chatComposerTheme.root);
    expect(fixture.componentInstance.elementClass()).toContain('caller-composer custom-width');
    expect(element(fixture).querySelector('.caller-composer')).not.toBeNull();
  });

  it('renders every theme slot and every union key with its fallback', () => {
    const fixture = mount();
    for (const slot of Object.keys(chatComposerTheme) as (keyof typeof chatComposerTheme)[]) {
      fixture.componentRef.setInput('running', slot === 'stop');
      fixture.detectChanges();
      const classes = chatComposerTheme[slot].split(/\s+/).filter(Boolean);
      expect(
        Array.from(element(fixture).querySelectorAll<HTMLElement>('*')).some((node) =>
          classes.every((name) => node.classList.contains(name))
        )
      ).toBe(true);
    }
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const style = document.createElement('style');
    style.dataset['composerCoreCss'] = 'true';
    style.textContent = coreCss;
    document.head.append(style);
    const enabled = mount({ value: 'send' });
    const disabled = mount({ value: 'send', disabled: true });
    expect(actionButton(enabled, 'send')?.classList.contains('bg-gray-900')).toBe(true);
    expect(actionButton(disabled, 'send')?.disabled).toBe(true);
    expect(actionButton(disabled, 'send')?.classList.contains('bg-gray-900')).toBe(true);
    expect(compiledRule('bg-gray-900')).toContain('background-color:');
    expect(coreCss).toContain('--spacing:.25rem');
  });

  it('removes the textarea surface and leaves the focus indicator on the composer box', () => {
    const fixture = mount();
    const textarea = textareaOf(fixture);

    expect(textarea.classList.contains('border-0!')).toBe(true);
    expect(textarea.classList.contains('bg-transparent!')).toBe(true);
    expect(textarea.classList.contains('shadow-none!')).toBe(true);
    expect(textarea.classList.contains('ring-0!')).toBe(true);
    expect(textarea.classList.contains('outline-none!')).toBe(true);
    expect(textarea.classList.contains('focus-visible:border-0!')).toBe(true);
    expect(textarea.classList.contains('focus-visible:ring-0!')).toBe(true);
    expect(textarea.classList.contains('focus-visible:outline-none!')).toBe(true);
    expect(textarea.classList.contains('disabled:border-0!')).toBe(true);
    expect(textarea.classList.contains('focus:ring-0!')).toBe(true);
    expect(element(fixture).querySelector('form')?.className).toContain('focus-within:ring-3');
  });

  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    const fixture = mount();
    darkMode.set(true);
    fixture.detectChanges();
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('renders library components for every control and state', () => {
    const fixture = mount({ running: true });
    expect(element(fixture).querySelector('ngx-decaf-text-area')).not.toBeNull();
    expect(element(fixture).querySelectorAll('ngx-decaf-button')).toHaveLength(1);
    expect(element(fixture).querySelectorAll('button, textarea, input, select')).toHaveLength(2);
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const fixture = mount({ value: 'hello' });
    expect(element(fixture).querySelector('label')?.textContent).toContain('Message');
    expect(textareaOf(fixture).id).toBe(element(fixture).querySelector('label')?.getAttribute('for'));
    expect(actionButton(fixture, 'send')?.getAttribute('aria-label')).toBe('Send');
    fixture.componentRef.setInput('ariaLabel', 'Ask your assistant');
    fixture.detectChanges();
    expect(element(fixture).querySelector('label')?.textContent).toContain('Ask your assistant');
  });

  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const fixture = mount({ value: 'hello' });
    textareaOf(fixture).focus();
    const form = element(fixture).querySelector('form')!;
    expect(form.className).toContain('focus-within:ring-3');
    expect(form.className).toContain('focus-within:border-primary-300');
    expect(actionButton(fixture, 'send')?.className).toContain('h-10');
    expect(actionButton(fixture, 'send')?.className).toContain('w-10');
    expect(actionButton(fixture, 'send')?.className).toContain('focus-visible:ring-3');
    expect(chatComposerTheme.root).toContain('focus-within:ring-primary-500/10');
    expect(chatComposerTheme.send).toContain('focus-visible:ring-primary-500/20');
  });

  describe('@path integration', () => {
    it('does not emit @ queries unless the host enables the picker', () => {
      const fixture = mount();
      const queries: (string | null)[] = [];
      fixture.componentInstance.atQueryEvent.subscribe((value) => queries.push(value));

      typeInto(fixture, '@src');

      expect(queries).toEqual([]);
    });

    it('emits the active @ query and clears it when the token ends', () => {
      const fixture = mount({ atFileEnabled: true });
      const queries: (string | null)[] = [];
      fixture.componentInstance.atQueryEvent.subscribe((value) => queries.push(value));

      typeInto(fixture, '@sr');
      typeInto(fixture, '@sr ');
      typeInto(fixture, 'plain');

      expect(queries).toEqual(['sr', null, null]);
    });

    it('routes navigation keys to the host while an @ token is active', () => {
      const fixture = mount({ atFileEnabled: true });
      const moves: number[] = [];
      const picks: number[] = [];
      const dismissals: number[] = [];
      const sent: string[] = [];
      fixture.componentInstance.atNavigateEvent.subscribe((value) => moves.push(value));
      fixture.componentInstance.atPickEvent.subscribe(() => picks.push(1));
      fixture.componentInstance.atDismissEvent.subscribe(() => dismissals.push(1));
      fixture.componentInstance.sendEvent.subscribe((value) => sent.push(value));

      typeInto(fixture, 'look @sr');

      const down = keydown(fixture, { key: 'ArrowDown' });
      const up = keydown(fixture, { key: 'ArrowUp' });
      const enter = keydown(fixture, { key: 'Enter' });
      const escape = keydown(fixture, { key: 'Escape' });

      expect(moves).toEqual([1, -1]);
      expect(picks).toEqual([1]);
      expect(dismissals).toEqual([1]);
      expect(sent).toEqual([]);
      expect(down.defaultPrevented).toBe(true);
      expect(up.defaultPrevented).toBe(true);
      expect(enter.defaultPrevented).toBe(true);
      expect(escape.defaultPrevented).toBe(true);
      expect(fixture.componentInstance.draft()).toBe('look @sr');
    });

    it('accepts file and directory references over the active token', async () => {
      const fixture = mount({ atFileEnabled: true });
      typeInto(fixture, 'look @sr');

      fixture.componentInstance.acceptAtFileReference('src/index.ts', 'file');
      await flush();
      fixture.detectChanges();
      expect(fixture.componentInstance.draft()).toBe('look @src/index.ts ');

      typeInto(fixture, 'look @sr');
      fixture.componentInstance.acceptAtFileReference('src', 'dir');
      await flush();
      fixture.detectChanges();
      expect(fixture.componentInstance.draft()).toBe('look @src/ ');
    });

    it('removes a referenced token by its range', () => {
      const fixture = mount({ value: 'hello @a.txt' });
      const changes: string[] = [];
      fixture.componentInstance.valueChange.subscribe((value) => changes.push(value));

      fixture.componentInstance.removeAtFileToken(6, 12);

      expect(fixture.componentInstance.draft()).toBe('hello ');
      expect(changes).toEqual(['hello ']);
    });

    it('inserts text at the current selection', () => {
      const fixture = mount({ value: 'ab' });
      const textarea = textareaOf(fixture);
      textarea.value = 'ab';
      textarea.setSelectionRange(1, 1);

      fixture.componentInstance.insertAtCursor('X');

      expect(fixture.componentInstance.draft()).toBe('aXb');
    });

    it('does not open a query for a protected pasted token', () => {
      const fixture = mount({ atFileEnabled: true });
      const queries: (string | null)[] = [];
      fixture.componentInstance.atQueryEvent.subscribe((value) => queries.push(value));

      typeInto(fixture, 'look @\u2060src');

      expect(queries).toEqual([null]);
      expect(fixture.componentInstance.draft()).toBe('look @\u2060src');
    });
  });
});
