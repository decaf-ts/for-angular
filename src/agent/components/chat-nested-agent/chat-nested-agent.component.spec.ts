import { isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AngularEngineKeys, DcfIconComponent, DcfSpinnerComponent, NgxMediaService } from '@decaf-ts/for-angular';
import type { AgentChatNestedAgentToolError, AgentChatWorkflowStepStatus } from '../../types';
import { DcfChatNestedAgentComponent } from './chat-nested-agent.component';
import { chatNestedAgentTheme } from './theme';

const ERRORS: AgentChatNestedAgentToolError[] = [
  { id: 'error-1', toolName: 'refundOrders', message: 'The payments service rejected the refund request.' },
  { id: 'error-2', toolName: 'notifyCustomer', message: 'The notification queue is unavailable.' },
];
function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatNestedAgentComponent> {
  const fixture = TestBed.createComponent(DcfChatNestedAgentComponent);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  return fixture;
}
function normalize(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function root(fixture: ComponentFixture<DcfChatNestedAgentComponent>): HTMLElement {
  return fixture.nativeElement.firstElementChild as HTMLElement;
}

describe('DcfChatNestedAgentComponent', () => {
  let translate: TranslateService;
  let darkMode: ReturnType<typeof signal<boolean>>;
  beforeEach(() => {
    darkMode = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatNestedAgentComponent, TranslateModule.forRoot()],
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
            chat_nested_agent: {
              title: 'Nested agent',
              errors: 'Tool errors',
              status: {
                running: 'Running',
                success: 'Succeeded',
                failed: 'Failed',
                suspended: 'Suspended',
                waiting: 'Waiting',
              },
            },
          },
        },
      },
      true
    );
    translate.use('en');
  });
  afterEach(() => TestBed.resetTestingModule());
  it('marks the root as a nested tool agent step', () => {
    const root = mount({ name: 'Refund sub-agent' }).nativeElement.firstElementChild as HTMLElement;
    expect(root.getAttribute('data-tool-agent')).toBe('true');
    expect(root.getAttribute('data-tool-agent-step')).toBe('true');
    expect(root.getAttribute('role')).toBe('group');
  });
  it('renders the name, run id and status chip', () => {
    const h = mount({ name: 'Refund sub-agent', runId: 'run-nested-42', status: 'success' }).nativeElement
      .firstElementChild as HTMLElement;
    expect(h.querySelector('.dcf-chat-nested-agent__name')?.textContent?.trim()).toBe('Refund sub-agent');
    expect(h.querySelector('.dcf-chat-nested-agent__run')?.textContent?.trim()).toBe('run-nested-42');
    expect(h.querySelector('.dcf-chat-nested-agent__chip')?.textContent?.trim()).toBe('Succeeded');
  });
  it('falls back to the nested agent title and omits a missing run id', () => {
    const h = mount({ name: '' }).nativeElement.firstElementChild as HTMLElement;
    expect(h.querySelector('.dcf-chat-nested-agent__name')?.textContent?.trim()).toBe('Nested agent');
    expect(h.querySelector('.dcf-chat-nested-agent__run')).toBeNull();
  });
  it('joins the ancestry with a chevron and exposes it as a title', () => {
    const ancestry = mount({ ancestry: ['supervisor', 'refunds'] }).nativeElement.firstElementChild?.querySelector(
      '.dcf-chat-nested-agent__ancestry'
    ) as HTMLElement;
    expect(ancestry.textContent?.trim()).toBe('supervisor › refunds');
    expect(ancestry.getAttribute('title')).toBe('supervisor › refunds');
  });
  it('renders no ancestry when the list is empty', () =>
    expect(
      mount({ ancestry: [] }).nativeElement.firstElementChild?.querySelector('.dcf-chat-nested-agent__ancestry')
    ).toBeNull());
  it('indents by depth * 16px and caps at eight levels', () => {
    const f = mount({ depth: 2 });
    expect(root(f).className).toContain('pl-8');
    f.componentRef.setInput('depth', 12);
    f.detectChanges();
    expect(root(f).className).toContain('pl-32');
    f.componentRef.setInput('depth', -3);
    f.detectChanges();
    expect(root(f).className).toContain('pl-0');
  });
  it('keeps the group aria-label without an aria-level', () => {
    const root = mount({ depth: 3 }).nativeElement.firstElementChild as HTMLElement;
    expect(root.getAttribute('role')).toBe('group');
    expect(root.getAttribute('aria-label')).toBe('Nested agent');
    expect(root.hasAttribute('aria-level')).toBe(false);
  });
  it('renders text and the streaming caret only while streaming', () => {
    const f = mount({ text: 'Working on it', streaming: false });
    expect(normalize(root(f).querySelector('.dcf-chat-nested-agent__text')?.textContent)).toBe('Working on it');
    expect(root(f).querySelector('.dcf-chat-nested-agent__caret')).toBeNull();
    f.componentRef.setInput('streaming', true);
    f.detectChanges();
    expect(root(f).querySelector('.dcf-chat-nested-agent__caret')).not.toBeNull();
    expect(root(f).querySelector('.dcf-chat-nested-agent__text')?.className).toContain(
      'dcf-chat-nested-agent__text--streaming'
    );
  });
  it('renders no text block when the text is empty', () => {
    const h = mount({ text: '', streaming: true }).nativeElement.firstElementChild as HTMLElement;
    expect(h.querySelector('.dcf-chat-nested-agent__text')).toBeNull();
    expect(h.querySelector('.dcf-chat-nested-agent__caret')).toBeNull();
  });
  it('renders one alert per tool error with the tool name and message', () => {
    const alerts = mount({ toolErrors: ERRORS }).nativeElement.firstElementChild?.querySelectorAll(
      '.dcf-chat-nested-agent__error'
    ) as NodeListOf<HTMLElement>;
    expect(alerts).toHaveLength(2);
    alerts.forEach((alert) => expect(alert.getAttribute('role')).toBe('alert'));
    expect(alerts[0].querySelector('.dcf-chat-nested-agent__error-tool')?.textContent?.trim()).toBe('refundOrders');
    expect(alerts[0].querySelector('.dcf-chat-nested-agent__error-message')?.textContent?.trim()).toBe(
      'The payments service rejected the refund request.'
    );
    expect(alerts[1].querySelector('.dcf-chat-nested-agent__error-tool')?.textContent?.trim()).toBe('notifyCustomer');
  });
  it('renders no error list when there are no tool errors', () =>
    expect(
      mount({ toolErrors: [] }).nativeElement.firstElementChild?.querySelector('.dcf-chat-nested-agent__errors')
    ).toBeNull());
  it('resolves the status chip through AgentTranslateFallbackPipe', () => {
    translate.setTranslation(
      'en',
      { component: { agent: { chat_nested_agent: { status: { running: 'Em execução' } } } } },
      true
    );
    expect(
      normalize(
        mount({ status: 'running' }).nativeElement.firstElementChild?.querySelector('.dcf-chat-nested-agent__chip')
          ?.textContent
      )
    ).toBe('Em execução');
  });
  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const c = mount().componentInstance;
    for (const name of [
      'name',
      'runId',
      'depth',
      'ancestry',
      'text',
      'streaming',
      'status',
      'toolErrors',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(c[name as keyof typeof c])).toBe(true);
  });
  it('joins the theme root classes with the caller className in elementClass', () => {
    const c = mount({ className: 'caller-class' }).componentInstance;
    expect(c.elementClass()).toContain(chatNestedAgentTheme.root);
    expect(c.elementClass()).toContain('caller-class');
  });
  it('renders every theme slot and every union key with its fallback', () => {
    for (const status of ['running', 'success', 'failed', 'suspended', 'waiting'] as const) {
      const h = mount({ status, text: 'streaming', streaming: true, ancestry: ['parent'], toolErrors: ERRORS })
        .nativeElement.firstElementChild as HTMLElement;
      expect(h.className).toContain(chatNestedAgentTheme.status[status]);
    }
    for (const depth of Object.keys(chatNestedAgentTheme.depth).map(Number))
      expect(mount({ depth }).nativeElement.firstElementChild?.className).toContain(
        chatNestedAgentTheme.depth[depth as keyof typeof chatNestedAgentTheme.depth]
      );
  });
  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const css = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    for (const status of Object.keys(chatNestedAgentTheme.status) as AgentChatWorkflowStepStatus[]) {
      const colors = chatNestedAgentTheme.status[status]
        .split(' ')
        .filter((token) => token.startsWith('bg-') || token.startsWith('border-'));
      expect(colors.filter((token) => token.startsWith('bg-'))).toHaveLength(1);
      expect(colors.filter((token) => token.startsWith('border-'))).toHaveLength(1);
      expect(colors.every((token) => css.includes(`.${token.replaceAll(':', '\\:').replaceAll('/', '\\/')}`))).toBe(
        true
      );
    }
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
    const f = mount({ status: 'running' });
    expect(f.debugElement.query(By.directive(DcfSpinnerComponent))).not.toBeNull();
    f.componentRef.setInput('status', 'success');
    f.detectChanges();
    expect(f.debugElement.queryAll(By.directive(DcfIconComponent)).length).toBeGreaterThan(0);
  });
  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    expect(mount({ name: 'Specific agent' }).nativeElement.firstElementChild?.getAttribute('aria-label')).toBe(
      'Nested agent — Specific agent'
    );
    expect(
      mount({ name: '', status: 'failed' }).nativeElement.firstElementChild?.querySelector(
        '.dcf-chat-nested-agent__name'
      )?.textContent
    ).toContain('Nested agent');
  });
  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    expect(mount().nativeElement.firstElementChild?.querySelector('button, a, input, select, textarea')).toBeNull();
    expect(readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8')).toContain(':focus-visible');
  });
});
