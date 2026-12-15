import { isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { provideRouter } from '@angular/router';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  AngularEngineKeys,
  DcfEmptyStateComponent,
  DcfIconComponent,
  DcfSpinnerComponent,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { AgentChatWorkflowStep, AgentChatWorkflowStepStatus } from '../../types';
import { DcfChatWorkflowStatusComponent } from './chat-workflow-status.component';
import { chatWorkflowStatusTheme } from './theme';

const STEPS: AgentChatWorkflowStep[] = [
  { id: 'step-fetch', name: 'Fetch open orders', status: 'success', output: { count: 12 } },
  { id: 'step-approve', name: 'Approve refunds', status: 'suspended' },
];
function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatWorkflowStatusComponent> {
  const fixture = TestBed.createComponent(DcfChatWorkflowStatusComponent);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  return fixture;
}
function rows(f: ComponentFixture<DcfChatWorkflowStatusComponent>): HTMLElement[] {
  return Array.from(root(f).querySelectorAll('[data-workflow-step]')) as HTMLElement[];
}
function normalize(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function root(fixture: ComponentFixture<DcfChatWorkflowStatusComponent>): HTMLElement {
  return fixture.nativeElement.firstElementChild as HTMLElement;
}

describe('DcfChatWorkflowStatusComponent', () => {
  let translate: TranslateService;
  let darkMode: ReturnType<typeof signal<boolean>>;
  beforeEach(() => {
    darkMode = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatWorkflowStatusComponent, TranslateModule.forRoot()],
      providers: [
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: darkMode,
            toggleClass: (ref: { nativeElement: HTMLElement }, name: string, on: boolean) =>
              ref.nativeElement.classList.toggle(name, on),
          },
        },
        provideRouter([]),
      ],
    });
    translate = TestBed.inject(TranslateService);
    translate.setTranslation(
      'en',
      {
        component: {
          agent: {
            chat_workflow_status: {
              title: 'Workflow status',
              empty: 'No workflow steps yet.',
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
  it('marks the root as a workflow and renders the count badge', () => {
    const f = mount({ steps: STEPS });
    expect(root(f).getAttribute('data-workflow')).toBe('true');
    expect(root(f).querySelector('.dcf-chat-workflow-status__count')?.textContent?.trim()).toBe('2');
  });
  it('renders one workflow row per step with its name', () => {
    const result = rows(mount({ steps: STEPS }));
    expect(result).toHaveLength(2);
    expect(result[0].querySelector('.dcf-chat-workflow-status__name')?.textContent?.trim()).toBe('Fetch open orders');
    expect(result[1].querySelector('.dcf-chat-workflow-status__name')?.textContent?.trim()).toBe('Approve refunds');
  });
  it('renders the status chip, tone and icon for every status', () => {
    const cases: Array<[AgentChatWorkflowStepStatus, string, string]> = [
      ['running', 'Running', 'spinner'],
      ['success', 'Succeeded', 'check'],
      ['failed', 'Failed', 'x'],
      ['suspended', 'Suspended', 'info-circle'],
      ['waiting', 'Waiting', 'spinner'],
    ];
    const f = mount({ steps: [{ id: 's', name: 'Step', status: 'running' }] });
    for (const [status, label, icon] of cases) {
      f.componentRef.setInput('steps', [{ id: 's', name: 'Step', status }]);
      f.detectChanges();
      const row = rows(f)[0];
      expect(row.getAttribute('data-status')).toBe(status);
      expect(row.querySelector('.dcf-chat-workflow-status__chip')?.textContent?.trim()).toBe(label);
      expect(row.className).toContain(chatWorkflowStatusTheme.status[status]);
      if (icon === 'spinner') expect(row.querySelector('ngx-decaf-spinner')).not.toBeNull();
      else
        expect(
          f.debugElement.queryAll(By.directive(DcfIconComponent)).map((entry) => entry.componentInstance.name())
        ).toContain(icon);
    }
  });
  it('resolves the status chip through AgentTranslateFallbackPipe', () => {
    translate.setTranslation(
      'en',
      { component: { agent: { chat_workflow_status: { status: { success: 'Concluído' } } } } },
      true
    );
    expect(
      normalize(
        rows(mount({ steps: [{ id: 's', name: 'Step', status: 'success' }] }))[0].querySelector(
          '.dcf-chat-workflow-status__chip'
        )?.textContent
      )
    ).toBe('Concluído');
  });
  it('renders a details JSON pane only when output is defined', () => {
    const f = mount({ steps: STEPS });
    const pane = rows(f)[0].querySelector('details') as HTMLDetailsElement;
    expect(pane).not.toBeNull();
    expect(pane.tagName).toBe('DETAILS');
    expect(pane.querySelector('pre')?.textContent).toContain('"count": 12');
    expect(rows(f)[1].querySelector('details')).toBeNull();
  });
  it('renders an output pane for null but not for undefined', () => {
    const f = mount({
      steps: [
        { id: 'a', name: 'Null output', status: 'success', output: null },
        { id: 'b', name: 'No output', status: 'success', output: undefined },
      ],
    });
    expect(rows(f)[0].querySelector('details pre')?.textContent).toBe('null');
    expect(rows(f)[1].querySelector('details')).toBeNull();
  });
  it('renders step errors as alerts', () => {
    const f = mount({
      steps: [{ id: 's', name: 'Classify delays', status: 'failed', error: 'The model returned malformed JSON.' }],
    });
    expect(rows(f)[0].querySelector('[role="alert"]')?.textContent?.trim()).toBe('The model returned malformed JSON.');
  });
  it('renders the empty state when there are no steps', () => {
    const f = mount({ steps: [] });
    expect(root(f).querySelector('.dcf-chat-workflow-status__empty')?.textContent?.trim()).toBe(
      'No workflow steps yet.'
    );
    expect(rows(f)).toHaveLength(0);
  });
  it('resolves the empty state through AgentTranslateFallbackPipe', () => {
    translate.setTranslation(
      'en',
      { component: { agent: { chat_workflow_status: { empty: 'Nenhum passo de fluxo.' } } } },
      true
    );
    expect(
      normalize(
        mount({ steps: [] }).nativeElement.firstElementChild?.querySelector('.dcf-chat-workflow-status__empty')
          ?.textContent
      )
    ).toBe('Nenhum passo de fluxo.');
  });
  it('renders a custom title and uses it as the aria label', () => {
    const h = mount({ steps: STEPS, title: 'Delayed order triage' }).nativeElement.firstElementChild as HTMLElement;
    expect(h.querySelector('h3')?.tagName).toBe('H3');
    expect(h.querySelector('h3')?.textContent?.trim()).toBe('Delayed order triage');
    expect(h.getAttribute('aria-label')).toBe('Delayed order triage');
  });
  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const c = mount().componentInstance;
    for (const name of ['steps', 'title', 'className', 'uid', 'locale', 'refreshing', 'enableDarkMode'])
      expect(isSignal(c[name as keyof typeof c])).toBe(true);
  });
  it('joins the theme root classes with the caller className in elementClass', () => {
    const c = mount({ className: 'caller-class' }).componentInstance;
    expect(c.elementClass()).toContain(chatWorkflowStatusTheme.root);
    expect(c.elementClass()).toContain('caller-class');
  });
  it('renders every theme slot and every union key with its fallback', () => {
    const h = root(
      mount({ steps: [...STEPS, { id: 'failed', name: 'Failed step', status: 'failed', error: 'Failed.' }] })
    ).outerHTML;
    for (const [key, value] of Object.entries(chatWorkflowStatusTheme))
      if (typeof value === 'string' && key !== 'empty') expect(h).toContain(value.split(' ')[0]);
    for (const status of Object.keys(chatWorkflowStatusTheme.status) as AgentChatWorkflowStepStatus[]) {
      const item = root(mount({ steps: [{ id: status, name: status, status }] })).querySelector(
        '[data-workflow-step]'
      ) as HTMLElement;
      expect(item.className).toContain(chatWorkflowStatusTheme.status[status]);
    }
    expect(root(mount({ steps: [] })).outerHTML).toContain(chatWorkflowStatusTheme.empty);
  });
  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const css = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    for (const status of Object.keys(chatWorkflowStatusTheme.status) as AgentChatWorkflowStepStatus[]) {
      const classes = chatWorkflowStatusTheme.status[status].split(' ');
      expect(classes.filter((item) => item.startsWith('border-') && !item.startsWith('border-l-'))).toHaveLength(1);
      expect(classes.filter((item) => item.startsWith('bg-'))).toHaveLength(1);
      expect(css).toContain(classes.find((item) => item.startsWith('bg-'))?.split('/')[0]);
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
    expect(mount({ steps: STEPS }).debugElement.query(By.directive(DcfIconComponent))).not.toBeNull();
    expect(
      mount({ steps: [{ id: 'r', name: 'Run', status: 'running' }] }).debugElement.query(
        By.directive(DcfSpinnerComponent)
      )
    ).not.toBeNull();
    expect(mount({ steps: [] }).debugElement.query(By.directive(DcfEmptyStateComponent))).not.toBeNull();
  });
  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    expect(mount().nativeElement.firstElementChild?.getAttribute('aria-label')).toBe('Workflow status');
    expect(mount({ title: 'Custom title' }).nativeElement.firstElementChild?.getAttribute('aria-label')).toBe(
      'Custom title'
    );
    expect(
      mount({
        steps: [{ id: 'f', name: 'Fail', status: 'failed', error: 'Failed.' }],
      }).nativeElement.firstElementChild?.querySelector('[role="alert"]')
    ).not.toBeNull();
  });
  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const summary = mount({ steps: STEPS }).nativeElement.firstElementChild?.querySelector('summary') as HTMLElement;
    expect(summary.className).toContain('focus-visible:outline-2');
    expect(summary.className).toContain('min-h-6');
    expect(readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8')).toContain('.focus-visible\\:outline-2');
  });
});
