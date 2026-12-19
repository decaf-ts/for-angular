import { isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { provideRouter } from '@angular/router';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfEmptyStateComponent,
  DcfIconComponent,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { AgentChatApprovalDenial, AgentChatApprovalResume, AgentChatApprovalStatus } from '../../types';
import { DcfChatApprovalComponent } from './chat-approval.component';
import { chatApprovalTheme } from './theme';

const PAYLOAD = { tool: 'refundOrder', orderId: 'ORD-2026-0114', amount: '€149.00' };
function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatApprovalComponent> {
  const fixture = TestBed.createComponent(DcfChatApprovalComponent);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  return fixture;
}
function buttons(f: ComponentFixture<DcfChatApprovalComponent>): HTMLButtonElement[] {
  return Array.from(root(f).querySelectorAll('ngx-decaf-button button')) as HTMLButtonElement[];
}
function normalize(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function root(fixture: ComponentFixture<DcfChatApprovalComponent>): HTMLElement {
  return fixture.nativeElement.firstElementChild as HTMLElement;
}

describe('DcfChatApprovalComponent', () => {
  let translate: TranslateService;
  let darkMode: ReturnType<typeof signal<boolean>>;
  beforeEach(() => {
    darkMode = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatApprovalComponent, TranslateModule.forRoot()],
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
            chat_approval: {
              title: 'Approval required',
              run: 'Run',
              payload: 'Suspended payload',
              empty_payload: 'No payload was provided.',
              actions: 'Approval actions',
              approve: 'Approve',
              reject: 'Reject',
              status: { pending: 'Awaiting approval', approved: 'Approved', rejected: 'Rejected' },
            },
          },
        },
      },
      true
    );
    translate.use('en');
  });
  afterEach(() => TestBed.resetTestingModule());
  it('marks the root as a suspended tool call and renders the run id', () => {
    const h = mount({ runId: 'run-approval-7' }).nativeElement.firstElementChild as HTMLElement;
    expect(h.getAttribute('data-tool-call-suspended')).toBe('true');
    expect(h.querySelector('.dcf-chat-approval__run-id')?.textContent?.trim()).toBe('run-approval-7');
  });
  it('renders the tool name and the payload JSON', () => {
    const h = mount({ toolName: 'refundOrder', payload: PAYLOAD }).nativeElement.firstElementChild as HTMLElement;
    expect(h.querySelector('.dcf-chat-approval__tool')?.textContent?.trim()).toBe('refundOrder');
    expect(h.querySelector('pre')?.textContent).toContain('"orderId": "ORD-2026-0114"');
  });
  it('uses descending h3/h4 headings and an accessible scrollable payload', () => {
    const h = mount({ payload: PAYLOAD }).nativeElement.firstElementChild as HTMLElement;
    expect(h.querySelector('.dcf-chat-approval__title')?.tagName).toBe('H3');
    expect(h.querySelector('.dcf-chat-approval__payload-title')?.tagName).toBe('H4');
    const json = h.querySelector('pre') as HTMLElement;
    expect(json.getAttribute('tabindex')).toBe('0');
    expect(json.getAttribute('aria-label')).toBe('Suspended payload');
  });
  it('renders the empty payload state when no payload is provided', () => {
    const f = mount();
    expect(root(f).querySelector('pre')).toBeNull();
    expect(normalize(root(f).querySelector('.dcf-chat-approval__empty-payload')?.textContent)).toBe(
      'No payload was provided.'
    );
  });
  it('approves with the payload as resumeData by default', () => {
    const f = mount({ runId: 'run-approval-7', payload: PAYLOAD });
    const events: AgentChatApprovalResume[] = [];
    f.componentInstance.approveEvent.subscribe((value) => events.push(value));
    buttons(f)[0].click();
    expect(events).toEqual([{ type: 'resume', runId: 'run-approval-7', resumeData: PAYLOAD }]);
  });
  it('lets an explicit resumeData override the payload on approve', () => {
    const override = { approvedAmount: '€99.00' };
    const f = mount({ runId: 'run-approval-7', payload: PAYLOAD, resumeData: override });
    const events: AgentChatApprovalResume[] = [];
    f.componentInstance.approveEvent.subscribe((value) => events.push(value));
    buttons(f)[0].click();
    expect(events[0].resumeData).toBe(override);
  });
  it('rejects with the reason only when one is provided', () => {
    const f = mount({ runId: 'run-approval-7' });
    const events: AgentChatApprovalDenial[] = [];
    f.componentInstance.rejectEvent.subscribe((value) => events.push(value));
    buttons(f)[1].click();
    expect(events[0]).toEqual({ type: 'deny', runId: 'run-approval-7' });
    expect('reason' in events[0]).toBe(false);
    f.componentRef.setInput('rejectReason', 'Exceeds the policy limit.');
    f.detectChanges();
    buttons(f)[1].click();
    expect(events[1]).toEqual({ type: 'deny', runId: 'run-approval-7', reason: 'Exceeds the policy limit.' });
  });
  it('does not emit and disables both buttons once decided', () => {
    const f = mount({ runId: 'run-approval-7', payload: PAYLOAD });
    const approvals: AgentChatApprovalResume[] = [];
    const rejections: AgentChatApprovalDenial[] = [];
    f.componentInstance.approveEvent.subscribe((value) => approvals.push(value));
    f.componentInstance.rejectEvent.subscribe((value) => rejections.push(value));
    for (const status of ['approved', 'rejected'] as AgentChatApprovalStatus[]) {
      f.componentRef.setInput('status', status);
      f.detectChanges();
      expect(buttons(f).every((button) => button.disabled)).toBe(true);
      buttons(f)[0].click();
      buttons(f)[1].click();
    }
    expect(approvals).toEqual([]);
    expect(rejections).toEqual([]);
  });
  it('does not emit and disables both buttons when disabled', () => {
    const f = mount({ runId: 'run-approval-7', disabled: true });
    const approvals: AgentChatApprovalResume[] = [];
    const rejections: AgentChatApprovalDenial[] = [];
    f.componentInstance.approveEvent.subscribe((value) => approvals.push(value));
    f.componentInstance.rejectEvent.subscribe((value) => rejections.push(value));
    expect(buttons(f).every((button) => button.disabled)).toBe(true);
    buttons(f)[0].click();
    buttons(f)[1].click();
    expect(approvals).toEqual([]);
    expect(rejections).toEqual([]);
  });
  it('renders the status chip for all three states', () => {
    const cases: Array<[AgentChatApprovalStatus, string]> = [
      ['pending', 'Awaiting approval'],
      ['approved', 'Approved'],
      ['rejected', 'Rejected'],
    ];
    const f = mount();
    for (const [status, label] of cases) {
      f.componentRef.setInput('status', status);
      f.detectChanges();
      expect(root(f).getAttribute('data-status')).toBe(status);
      expect(normalize(root(f).querySelector('.dcf-chat-approval__chip')?.textContent)).toBe(label);
    }
  });
  it('renders the approve and reject button labels', () =>
    expect(buttons(mount()).map((button) => normalize(button.textContent))).toEqual(['Approve', 'Reject']));
  it('resolves the action labels through AgentTranslateFallbackPipe', () => {
    translate.setTranslation(
      'en',
      { component: { agent: { chat_approval: { approve: 'Aprovar', reject: 'Rejeitar' } } } },
      true
    );
    expect(buttons(mount()).map((button) => normalize(button.textContent))).toEqual(['Aprovar', 'Rejeitar']);
  });
  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const c = mount().componentInstance;
    for (const name of [
      'runId',
      'toolName',
      'payload',
      'resumeData',
      'rejectReason',
      'status',
      'disabled',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(c[name as keyof typeof c])).toBe(true);
    expect(typeof c.approveEvent.subscribe).toBe('function');
    expect(typeof c.rejectEvent.subscribe).toBe('function');
  });
  it('joins the theme root classes with the caller className in elementClass', () => {
    const c = mount({ className: 'caller-class' }).componentInstance;
    expect(c.elementClass()).toContain(chatApprovalTheme.root);
    expect(c.elementClass()).toContain('caller-class');
  });
  it('renders every theme slot and every union key with its fallback', () => {
    for (const status of ['pending', 'approved', 'rejected'] as const) {
      const componentRoot = root(mount({ status, payload: PAYLOAD }));
      expect(componentRoot.className).toContain(chatApprovalTheme.status[status]);
      expect(componentRoot.innerHTML).toContain(chatApprovalTheme.statusChip[status]);
    }
    for (const key of [
      'header',
      'heading',
      'title',
      'tool',
      'chip',
      'run',
      'runId',
      'payload',
      'json',
      'actions',
    ] as const)
      expect(root(mount({ payload: PAYLOAD, toolName: 'refundOrder' })).outerHTML).toContain(
        chatApprovalTheme[key].split(' ')[0]
      );
    expect(root(mount()).innerHTML).toContain(chatApprovalTheme.emptyPayload);
  });
  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const css = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    for (const status of ['pending', 'approved', 'rejected'] as const) {
      const classes = chatApprovalTheme.status[status].split(' ');
      expect(classes.filter((item) => item.startsWith('border-') && item !== 'border')).toHaveLength(1);
      expect(classes.filter((item) => item.startsWith('bg-')).length).toBeGreaterThan(0);
      for (const utility of classes.filter((item) => item.startsWith('border-') || item.startsWith('bg-'))) {
        expect(css).toContain(`.${utility.replaceAll(':', '\\:').replaceAll('/', '\\/')}`);
      }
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
    const f = mount({ payload: PAYLOAD });
    expect(f.debugElement.queryAll(By.directive(DcfButtonComponent))).toHaveLength(2);
    expect(f.debugElement.query(By.directive(DcfIconComponent))).not.toBeNull();
    expect(mount().debugElement.query(By.directive(DcfEmptyStateComponent))).not.toBeNull();
  });
  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const f = mount();
    expect(root(f).getAttribute('aria-label')).toBe('Approval required');
    expect(buttons(f).map((button) => button.getAttribute('aria-label'))).toEqual(['Approve', 'Reject']);
    expect(
      mount({ toolName: 'callerTool' }).nativeElement.firstElementChild?.querySelector('.dcf-chat-approval__tool')
        ?.textContent
    ).toBe('callerTool');
  });
  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const f = mount({ payload: PAYLOAD });
    for (const button of buttons(f)) {
      expect(button.className).toContain('focus-visible:outline-2');
      expect(button.className).toContain('min-h-11');
    }
    expect((root(f).querySelector('pre') as HTMLElement).className).toContain('focus-visible:outline-2');
    expect(readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8')).toContain('.focus-visible\\:outline-2');
  });
});
