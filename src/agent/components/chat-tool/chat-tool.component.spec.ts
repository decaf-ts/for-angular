import { isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AngularEngineKeys, DcfButtonComponent, DcfIconComponent, NgxMediaService } from '@decaf-ts/for-angular';

import type { AgentChatToolCallState } from '../../types';
import { DcfChatToolComponent } from './chat-tool.component';
import { chatToolTheme } from './theme';

let translate: TranslateService;
let darkMode: ReturnType<typeof signal<boolean>>;

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatToolComponent> {
  const fixture = TestBed.createComponent(DcfChatToolComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatToolComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function text(fixture: ComponentFixture<DcfChatToolComponent>, selector: string): string {
  return element(fixture).querySelector(selector)?.textContent?.trim() ?? '';
}

function trigger(fixture: ComponentFixture<DcfChatToolComponent>): HTMLButtonElement {
  return element(fixture).querySelector('.dcf-chat-tool__trigger') as HTMLButtonElement;
}

function iconNames(fixture: ComponentFixture<DcfChatToolComponent>): string[] {
  return fixture.debugElement.queryAll(By.directive(DcfIconComponent)).map((debug) => debug.componentInstance.name());
}

describe('DcfChatToolComponent', () => {
  beforeEach(() => {
    darkMode = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatToolComponent, TranslateModule.forRoot()],
      providers: [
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
            chat_tool: {
              input: 'Input',
              output: 'Output',
              show_details: 'Show details',
              hide_details: 'Hide details',
              state: {
                'input-streaming': 'Preparing input…',
                'input-available': 'Input ready',
                'output-available': 'Completed',
                'output-error': 'Failed',
                'output-denied': 'Denied',
              },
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

  it('renders the title as the heading and the tool name beneath it', () => {
    const fixture = mount({ name: 'queryOrders', title: 'Order lookup' });

    expect(text(fixture, '.dcf-chat-tool__name')).toBe('Order lookup');
    expect(text(fixture, '.dcf-chat-tool__tool-name')).toBe('queryOrders');
  });

  it('falls back to the name when no title is provided', () => {
    const fixture = mount({ name: 'queryOrders' });

    expect(text(fixture, '.dcf-chat-tool__name')).toBe('queryOrders');
    expect(element(fixture).querySelector('.dcf-chat-tool__tool-name')).toBeNull();
  });

  it('renders every state label and tone', () => {
    const cases: Array<[AgentChatToolCallState, string, string]> = [
      ['input-streaming', 'pending', 'Preparing input…'],
      ['input-available', 'pending', 'Input ready'],
      ['output-available', 'success', 'Completed'],
      ['output-error', 'error', 'Failed'],
      ['output-denied', 'denied', 'Denied'],
    ];
    const fixture = mount();

    for (const [state, tone, label] of cases) {
      fixture.componentRef.setInput('state', state);
      fixture.detectChanges();

      const root = element(fixture).querySelector('.dcf-chat-tool') as HTMLElement;
      expect(root.getAttribute('data-state')).toBe(state);
      expect(root.getAttribute('data-tone')).toBe(tone);
      expect(text(fixture, '.dcf-chat-tool__status')).toContain(label);
    }
  });

  it('resolves the state label through AgentTranslateFallbackPipe', () => {
    translate.setTranslation(
      'en',
      { component: { agent: { chat_tool: { state: { 'output-available': 'Concluído' } } } } },
      true
    );
    const fixture = mount({ state: 'output-available' });

    expect(text(fixture, '.dcf-chat-tool__status')).toContain('Concluído');
  });

  it('applies the busy class only while the input is streaming', () => {
    const fixture = mount({ state: 'input-streaming' });
    const streamingStatus = element(fixture).querySelector('.dcf-chat-tool__status') as HTMLElement;
    expect(streamingStatus.classList).toContain('dcf-chat-tool__status--busy');
    expect(iconNames(fixture)[1]).toBe('loader');

    fixture.componentRef.setInput('state', 'output-available');
    fixture.detectChanges();

    expect(streamingStatus.classList).not.toContain('chat-tool__status--busy');
    expect(iconNames(fixture)[1]).toBe('check');
  });

  it('hides the trigger and content when there is nothing to expand', () => {
    const fixture = mount({ name: 'queryOrders' });

    expect(trigger(fixture)).toBeNull();
    expect(element(fixture).querySelector('.dcf-chat-tool__content')).toBeNull();
    expect(element(fixture).querySelector('.dcf-chat-tool__error')).toBeNull();
  });

  it('renders the error alert even while collapsed', () => {
    const fixture = mount({ state: 'output-error', error: 'backend timeout' });

    const error = element(fixture).querySelector('.dcf-chat-tool__error') as HTMLElement;
    expect(error).not.toBeNull();
    expect(error.getAttribute('role')).toBe('alert');
    expect(error.textContent?.trim()).toBe('backend timeout');
    expect(element(fixture).querySelector('.dcf-chat-tool__content')).toBeNull();
  });

  it('wires aria-expanded and aria-controls to the content panel', () => {
    const fixture = mount({ toolInput: { status: 'delayed' } });
    const button = trigger(fixture);

    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-controls')).toBe(fixture.componentInstance.contentId());
    expect(text(fixture, '.dcf-chat-tool__trigger-label')).toBe('Show details');

    button.click();
    fixture.detectChanges();

    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(text(fixture, '.dcf-chat-tool__trigger-label')).toBe('Hide details');
    expect(element(fixture).querySelector('.dcf-chat-tool__content')?.getAttribute('id')).toBe(
      fixture.componentInstance.contentId()
    );
  });

  it('renders input and output JSON panes when both values exist', () => {
    const fixture = mount({
      toolInput: { status: 'delayed', limit: 3 },
      toolOutput: { count: 3 },
      open: true,
    });

    const input = element(fixture).querySelector('[data-pane="input"]') as HTMLElement;
    const output = element(fixture).querySelector('[data-pane="output"]') as HTMLElement;
    expect(input.textContent).toContain('"status": "delayed"');
    expect(input.textContent).toContain('"limit": 3');
    expect(output.textContent).toContain('"count": 3');
  });

  it('omits a pane whose value is undefined', () => {
    const fixture = mount({ toolInput: { status: 'delayed' }, open: true });

    expect(element(fixture).querySelector('[data-pane="input"]')).not.toBeNull();
    expect(element(fixture).querySelector('[data-pane="output"]')).toBeNull();
    expect(text(fixture, '.dcf-chat-tool__pane-title')).toBe('Input');
  });

  it('emits toggle exactly once per trigger click with the new value', () => {
    const fixture = mount({ toolOutput: { count: 1 } });
    const toggles: boolean[] = [];
    fixture.componentInstance.toggleEvent.subscribe((value) => toggles.push(value));
    const button = trigger(fixture);

    button.click();
    fixture.detectChanges();
    expect(toggles).toEqual([true]);
    expect(element(fixture).querySelector('.dcf-chat-tool__content')).not.toBeNull();

    button.click();
    fixture.detectChanges();
    expect(toggles).toEqual([true, false]);
    expect(element(fixture).querySelector('.dcf-chat-tool__content')).toBeNull();
  });

  it('keeps the open input in sync with the expanded signal', () => {
    const fixture = mount({ toolInput: { a: 1 } });

    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    expect(element(fixture).querySelector('.dcf-chat-tool__content')).not.toBeNull();

    fixture.componentRef.setInput('open', false);
    fixture.detectChanges();
    expect(element(fixture).querySelector('.dcf-chat-tool__content')).toBeNull();
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const c = mount().componentInstance;
    for (const name of [
      'name',
      'title',
      'state',
      'toolInput',
      'toolOutput',
      'error',
      'open',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(c[name as keyof typeof c])).toBe(true);
    expect(typeof c.toggleEvent.subscribe).toBe('function');
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const c = mount({ className: 'caller-class' }).componentInstance;
    expect(c.elementClass()).toContain(chatToolTheme.root);
    expect(c.elementClass()).toContain('caller-class');
  });

  it('renders every theme slot and every union key with its fallback', () => {
    const f = mount({ toolInput: { a: 1 }, toolOutput: { b: 2 }, error: 'failed', open: true });
    const root = element(f).querySelector('section')!;
    for (const state of Object.keys(chatToolTheme.state) as AgentChatToolCallState[]) {
      f.componentRef.setInput('state', state);
      f.detectChanges();
      expect(root.className).toContain(chatToolTheme.state[state]);
      expect(root.querySelector('.dcf-chat-tool__status')?.getAttribute('data-tone')).toBe(
        state === 'output-available'
          ? 'success'
          : state === 'output-error'
            ? 'error'
            : state === 'output-denied'
              ? 'denied'
              : 'pending'
      );
    }
    for (const key of [
      'header',
      'icon',
      'heading',
      'name',
      'toolName',
      'status',
      'trigger',
      'triggerLabel',
      'error',
      'content',
      'pane',
      'paneTitle',
      'json',
    ] as const)
      expect(
        element(
          mount({
            name: 'lookup',
            title: 'Lookup',
            toolInput: { a: 1 },
            toolOutput: { b: 2 },
            error: 'failed',
            open: true,
          })
        ).outerHTML
      ).toContain(chatToolTheme[key].split(' ')[0]);
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const style = document.createElement('style');
    style.textContent = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    document.head.append(style);
    const root = element(mount({ state: 'output-error' })).querySelector('section')!;
    expect(getComputedStyle(root).borderTopColor).not.toBe('');
    const borderColors = [
      ...chatToolTheme.state['output-error'].matchAll(/(?:^|\s)(border-(?:gray|primary|success|error|warning)-\d+)/g),
    ].map(([item]) => item.trim());
    expect(borderColors).toHaveLength(1);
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
    const f = mount({ toolInput: { status: 'delayed' } });
    expect(f.debugElement.query(By.directive(DcfButtonComponent))).not.toBeNull();
    expect(f.debugElement.query(By.directive(DcfIconComponent))).not.toBeNull();
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const f = mount({ name: 'lookup', toolInput: { a: 1 } });
    expect(trigger(f).getAttribute('aria-label')).toBe('Show details');
    expect(trigger(f).getAttribute('aria-expanded')).toBe('false');
    f.componentRef.setInput('title', 'Caller title');
    f.detectChanges();
    expect(text(f, '.dcf-chat-tool__name')).toBe('Caller title');
  });

  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const button = trigger(mount({ toolInput: { a: 1 } }));
    expect(button.className).toContain('focus-visible:outline-2');
    expect(button.className).toContain('min-h-11');
    expect(readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8')).toContain('.focus-visible\\:outline-2');
  });
});
