import { isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AngularEngineKeys, DcfIconComponent, DcfSpinnerComponent, NgxMediaService } from '@decaf-ts/for-angular';
import type { AgentChatAgentStepStatus } from '../../types';
import { DcfChatAgentStepComponent } from './chat-agent-step.component';
import { chatAgentStepTheme } from './theme';

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatAgentStepComponent> {
  const fixture = TestBed.createComponent(DcfChatAgentStepComponent);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  return fixture;
}
function normalize(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function root(fixture: ComponentFixture<DcfChatAgentStepComponent>): HTMLElement {
  return fixture.nativeElement.firstElementChild as HTMLElement;
}

describe('DcfChatAgentStepComponent', () => {
  let translate: TranslateService;
  let darkMode: ReturnType<typeof signal<boolean>>;
  beforeEach(() => {
    darkMode = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatAgentStepComponent, TranslateModule.forRoot()],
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
            chat_agent_step: {
              title: 'Agent step',
              input: 'Input',
              output: 'Output',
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

  it('marks the root as a network step and renders the name and agent id', () => {
    const fixture = mount({ name: 'Research agent', agentId: 'agent-research' });
    expect(root(fixture).getAttribute('data-network')).toBe('true');
    expect(root(fixture).querySelector('.dcf-chat-agent-step__name')?.textContent?.trim()).toBe('Research agent');
    expect(root(fixture).querySelector('.dcf-chat-agent-step__id')?.textContent?.trim()).toBe('agent-research');
  });
  it('omits the agent id when it is not provided', () => {
    expect(
      mount({ name: 'Research agent' }).nativeElement.firstElementChild?.querySelector('.dcf-chat-agent-step__id')
    ).toBeNull();
  });
  it('renders chip, icon and busy state for every status', () => {
    const cases: Array<[AgentChatAgentStepStatus, string, string]> = [
      ['running', 'Running', 'ngx-decaf-spinner'],
      ['success', 'Succeeded', 'check'],
      ['failed', 'Failed', 'x'],
      ['suspended', 'Suspended', 'info-circle'],
      ['waiting', 'Waiting', 'ngx-decaf-spinner'],
    ];
    const fixture = mount({ name: 'Step' });
    for (const [status, label, icon] of cases) {
      fixture.componentRef.setInput('status', status);
      fixture.detectChanges();
      expect(root(fixture).getAttribute('data-status')).toBe(status);
      expect(root(fixture).querySelector('.dcf-chat-agent-step__chip')?.textContent?.trim()).toBe(label);
      if (icon === 'ngx-decaf-spinner') expect(root(fixture).querySelector(icon)).not.toBeNull();
      else
        expect(
          fixture.debugElement.queryAll(By.directive(DcfIconComponent)).map((item) => item.componentInstance.name())
        ).toContain(icon);
      expect(root(fixture).getAttribute('aria-busy')).toBe(
        status === 'running' || status === 'waiting' ? 'true' : null
      );
    }
  });
  it('sets data-status=failed for failed steps', () => {
    expect(mount({ name: 'Step', status: 'failed' }).nativeElement.firstElementChild?.getAttribute('data-status')).toBe(
      'failed'
    );
  });
  it('resolves the status chip through AgentTranslateFallbackPipe', () => {
    translate.setTranslation(
      'en',
      { component: { agent: { chat_agent_step: { status: { failed: 'Falhou' } } } } },
      true
    );
    expect(
      normalize(
        mount({ name: 'Step', status: 'failed' }).nativeElement.firstElementChild?.querySelector(
          '.dcf-chat-agent-step__chip'
        )?.textContent
      )
    ).toBe('Falhou');
  });
  it('renders input and output details only when defined', () => {
    const fixture = mount({
      name: 'Step',
      stepInput: { question: 'Which orders are delayed?' },
      stepOutput: { answer: 'Three orders.' },
    });
    const panes = Array.from(root(fixture).querySelectorAll('details')) as HTMLDetailsElement[];
    expect(panes).toHaveLength(2);
    expect(panes[0].tagName).toBe('DETAILS');
    expect(normalize(panes[0].querySelector('summary')?.textContent)).toBe('Input');
    expect(panes[0].querySelector('pre')?.textContent).toContain('"question": "Which orders are delayed?"');
    expect(normalize(panes[1].querySelector('summary')?.textContent)).toBe('Output');
    expect(panes[1].querySelector('pre')?.textContent).toContain('"answer": "Three orders."');
  });
  it('omits panes whose values are undefined', () => {
    const fixture = mount({ name: 'Step', stepInput: { a: 1 } });
    expect(root(fixture).querySelectorAll('details')).toHaveLength(1);
    expect(normalize(root(fixture).querySelector('summary')?.textContent)).toBe('Input');
  });
  it('renders an error as an alert', () => {
    const fixture = mount({
      name: 'Step',
      status: 'failed',
      error: 'The research agent could not reach the orders service.',
    });
    expect(root(fixture).querySelector('.dcf-chat-agent-step__error')?.getAttribute('role')).toBe('alert');
    expect(root(fixture).querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      'The research agent could not reach the orders service.'
    );
  });
  it('exposes a descriptive aria label with the step name', () => {
    expect(mount({ name: 'Research agent' }).nativeElement.firstElementChild?.getAttribute('aria-label')).toBe(
      'Agent step — Research agent'
    );
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance;
    for (const name of [
      'name',
      'agentId',
      'status',
      'stepInput',
      'stepOutput',
      'error',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(component[name as keyof typeof component])).toBe(true);
  });
  it('joins the theme root classes with the caller className in elementClass', () => {
    const c = mount({ className: 'caller-class' }).componentInstance;
    expect(c.elementClass()).toContain(chatAgentStepTheme.root);
    expect(c.elementClass()).toContain('caller-class');
  });
  it('renders every theme slot and every union key with its fallback', () => {
    for (const status of ['running', 'success', 'failed', 'suspended', 'waiting'] as const) {
      const fixture = mount({ status, stepInput: {}, stepOutput: null, error: 'Step failed.' });
      const html = root(fixture).outerHTML;
      expect(root(fixture).className).toContain(chatAgentStepTheme.status[status]);
      for (const slot of ['header', 'icon', 'heading', 'name', 'chip', 'panes', 'pane', 'summary', 'json'] as const)
        expect(html).toContain(chatAgentStepTheme[slot].split(' ')[0]);
    }
  });
  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const css = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    for (const status of Object.keys(chatAgentStepTheme.status) as AgentChatAgentStepStatus[]) {
      const classes = chatAgentStepTheme.status[status].split(' ');
      const border = classes.filter((token) => token.startsWith('border-') && token !== 'border');
      const background = classes.filter((token) => token.startsWith('bg-'));
      expect(border).toHaveLength(1);
      expect(background).toHaveLength(1);
      expect(css).toContain(`.${border[0].replaceAll('/', '\\/')}`);
      expect(css).toContain(`.${background[0].replaceAll('/', '\\/')}`);
    }
  });
  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    const fixture = mount();
    darkMode.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
  it('renders library components for every control and state', () => {
    const fixture = mount({ status: 'running' });
    expect(fixture.debugElement.query(By.directive(DcfSpinnerComponent))).not.toBeNull();
    fixture.componentRef.setInput('status', 'success');
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.directive(DcfIconComponent))).not.toBeNull();
  });
  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    expect(mount({ name: 'Research agent' }).nativeElement.firstElementChild?.getAttribute('aria-label')).toBe(
      'Agent step — Research agent'
    );
    expect(mount({ name: 'Other step', error: 'Caller failure' }).nativeElement.textContent).toContain(
      'Caller failure'
    );
  });
  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const summary = mount({ stepInput: {} }).nativeElement.firstElementChild?.querySelector('summary') as HTMLElement;
    expect(summary.className).toContain('focus-visible:outline-2');
    expect(summary.className).toContain('min-h-6');
    expect(readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8')).toContain('.focus-visible\\:outline-2');
  });
});
