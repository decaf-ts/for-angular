/**
 * @module for-angular/harness-ui/recovery/harness-recovery-card/harness-recovery-card.component.spec
 * @summary Unit and contract coverage for {@link HarnessRecoveryCardComponent} (SAA-4363 /
 * SAA-4390): the empty/null view, the awaiting list with per-row Resume/Dismiss, every row status,
 * the crash-loop note plus effective policy chip, a failed row's diagnostic, the selection limit
 * and its `recovery-more` note, earlier run acknowledgement, the `resume|ask|off` policy chip, and
 * the busy lockout. Every query goes through the data-testid/role contract, and the 25 `theme.ts`
 * slots, the `IDecafComponent` surface and the dark palette reaction are asserted through the DOM.
 */
import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgxMediaService } from '@decaf-ts/for-angular';

import { HarnessRecoveryCardComponent } from './harness-recovery-card.component';
import type {
  SessionAutoResumeEarlierRun,
  SessionAutoResumeItem,
  SessionAutoResumePolicy,
  SessionAutoResumeStatus,
  SessionAutoResumeView,
} from '../harness-recovery.types';
import { harnessRecoveryCardTheme } from './theme';

function item(
  sessionId: string,
  status: SessionAutoResumeStatus,
  overrides: Partial<SessionAutoResumeItem> = {}
): SessionAutoResumeItem {
  return { sessionId, status, ...overrides };
}

function view(overrides: Partial<SessionAutoResumeView> = {}): SessionAutoResumeView {
  return {
    previousRun: 'settled',
    policy: 'ask',
    unsettledPolicy: 'ask',
    selectionLimit: 10,
    items: [],
    earlierRuns: [],
    ...overrides,
  };
}

function earlierRun(runId: string, overrides: Partial<SessionAutoResumeEarlierRun> = {}): SessionAutoResumeEarlierRun {
  return { runId, startedAt: 1, items: [], ...overrides };
}

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<HarnessRecoveryCardComponent> {
  const fixture = TestBed.createComponent(HarnessRecoveryCardComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<HarnessRecoveryCardComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function byTestId<T extends HTMLElement = HTMLElement>(
  fixture: ComponentFixture<HarnessRecoveryCardComponent>,
  testId: string
): T | null {
  return root(fixture).querySelector(`[data-testid="${testId}"]`);
}

function rows(fixture: ComponentFixture<HarnessRecoveryCardComponent>): HTMLElement[] {
  const list = byTestId(fixture, 'recovery-row-list');
  return list ? (Array.from(list.children) as HTMLElement[]) : [];
}

function row(fixture: ComponentFixture<HarnessRecoveryCardComponent>, sessionId: string): HTMLElement | null {
  return byTestId(fixture, `recovery-row-${sessionId}`);
}

function rowPart(target: HTMLElement, part: 'title' | 'meta' | 'error' | 'crash-note'): HTMLElement | null {
  return target.querySelector(`[data-testid="recovery-row-${part}"]`);
}

function normalize(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function text(fixture: ComponentFixture<HarnessRecoveryCardComponent>): string {
  return normalize(root(fixture).textContent);
}

function expectSlotRendered(fixture: ComponentFixture<HarnessRecoveryCardComponent>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(root(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

let mediaDark: WritableSignal<boolean>;

/** Media-service stub: records the dark signal and toggles the class on the host. */
function mediaProvider(): { provide: unknown; useValue: unknown } {
  mediaDark = signal(false);
  return {
    provide: NgxMediaService,
    useValue: {
      isDarkModeSignal: mediaDark,
      toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
        host.nativeElement.classList.toggle(name, enabled),
    },
  };
}

describe('HarnessRecoveryCardComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessRecoveryCardComponent],
      providers: [mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders nothing while the view is null', () => {
    const fixture = mount({ view: null });

    expect(byTestId(fixture, 'recovery-card')).toBeNull();
  });

  it('renders nothing for an empty view', () => {
    const fixture = mount({ view: view() });

    expect(byTestId(fixture, 'recovery-card')).toBeNull();
    expect(text(fixture)).toBe('');
  });

  it('renders the awaiting list with title and per-row Resume/Dismiss', () => {
    const fixture = mount({
      view: view({
        items: [item('s-1', 'awaiting-decision', { title: 'Crashed deploy' }), item('s-2', 'awaiting-decision')],
      }),
    });

    const card = byTestId(fixture, 'recovery-card');
    expect(card).not.toBeNull();
    expect(card!.getAttribute('role')).toBe('region');
    expect(card!.getAttribute('aria-busy')).toBe('false');

    const title = byTestId(fixture, 'recovery-title');
    expect(normalize(title?.textContent)).toBe('Some sessions were interrupted');
    const labelledBy = card!.getAttribute('aria-labelledby');
    expect(labelledBy).toBeTruthy();
    expect(root(fixture).querySelector(`#${labelledBy}`)).not.toBeNull();

    expect(rows(fixture)).toHaveLength(2);

    const first = row(fixture, 's-1')!;
    expect(first.getAttribute('data-status')).toBe('awaiting-decision');
    expect(normalize(rowPart(first, 'title')?.textContent)).toBe('Crashed deploy');
    expect(normalize(rowPart(first, 'meta')?.textContent)).toBe('interrupted turn');
    expect(byTestId(fixture, 'recovery-resume-s-1')).not.toBeNull();
    expect(byTestId(fixture, 'recovery-dismiss-s-1')).not.toBeNull();

    const second = row(fixture, 's-2')!;
    expect(normalize(rowPart(second, 'title')?.textContent)).toBe('s-2');
    expect(byTestId(fixture, 'recovery-resume-s-2')).not.toBeNull();

    expect(byTestId(fixture, 'recovery-resume-all')).not.toBeNull();
    expect(byTestId(fixture, 'recovery-dismiss-all')).not.toBeNull();

    for (const slot of [
      'root',
      'header',
      'icon',
      'heading',
      'title',
      'subtitle',
      'policy',
      'list',
      'row',
      'rowMain',
      'rowTitle',
      'rowMeta',
      'rowActions',
      'button',
      'buttonPrimary',
      'actions',
    ] as const) {
      expectSlotRendered(fixture, harnessRecoveryCardTheme[slot]);
    }

    const other = mount({ view: view({ items: [item('s-9', 'awaiting-decision')] }) });
    expect(byTestId(other, 'recovery-title')!.id).not.toBe(title!.id);
  });

  it('falls back to the session id when the title is blank', () => {
    const fixture = mount({
      view: view({
        items: [item('session-blank', 'awaiting-decision', { title: '   ' })],
      }),
    });

    const target = row(fixture, 'session-blank')!;
    expect(normalize(rowPart(target, 'title')?.textContent)).toBe('session-blank');
  });

  it('shows the crash-loop note, row note, and effective (unsettled) policy chip', () => {
    const fixture = mount({
      view: view({
        previousRun: 'unsettled',
        policy: 'resume',
        unsettledPolicy: 'ask',
        items: [item('s-1', 'awaiting-decision', { title: 'Crashy' })],
      }),
    });

    const card = byTestId(fixture, 'recovery-card')!;
    expect(card.getAttribute('data-previous-run')).toBe('unsettled');
    expect(card.getAttribute('data-policy')).toBe('ask');

    const crash = byTestId(fixture, 'recovery-crash-loop');
    expect(crash).not.toBeNull();
    expect(normalize(crash!.textContent)).toContain('crash loop');

    const note = byTestId(fixture, 'recovery-row-crash-note');
    expect(note).not.toBeNull();
    expect(normalize(note!.textContent)).toBe('auto-resume paused');

    const chip = byTestId(fixture, 'recovery-policy-chip');
    expect(chip).not.toBeNull();
    expect(normalize(chip!.textContent)).toBe('policy: ask');

    expectSlotRendered(fixture, harnessRecoveryCardTheme.crash);
    expectSlotRendered(fixture, harnessRecoveryCardTheme.rowNote);
  });

  it('does not show the crash-loop note for a settled process', () => {
    const fixture = mount({
      view: view({
        previousRun: 'settled',
        policy: 'resume',
        items: [item('s-1', 'awaiting-decision')],
      }),
    });

    expect(byTestId(fixture, 'recovery-crash-loop')).toBeNull();
    expect(byTestId(fixture, 'recovery-row-crash-note')).toBeNull();
    expect(normalize(byTestId(fixture, 'recovery-policy-chip')?.textContent)).toBe('policy: resume');
  });

  it("renders a failed row's diagnostic and only the clear action", () => {
    const fixture = mount({
      view: view({
        items: [
          item('s-fail', 'failed', {
            title: 'Broken',
            error: 'model refused the continuation',
            errorCode: 'llm',
          }),
        ],
      }),
    });

    const target = row(fixture, 's-fail')!;
    expect(target.getAttribute('data-status')).toBe('failed');
    expect(normalize(rowPart(target, 'meta')?.textContent)).toBe('Could not resume');
    expect(normalize(rowPart(target, 'error')?.textContent)).toBe('model refused the continuation');
    expect(byTestId(fixture, 'recovery-resume-s-fail')).toBeNull();
    expect(byTestId(fixture, 'recovery-dismiss-s-fail')).toBeNull();
    expect(byTestId(fixture, 'recovery-clear-s-fail')).not.toBeNull();
    expectSlotRendered(fixture, harnessRecoveryCardTheme.rowError);
  });

  it('treats queued and resuming rows as progress-only', () => {
    const fixture = mount({
      view: view({
        items: [item('s-queued', 'queued'), item('s-resuming', 'resuming')],
      }),
    });

    for (const id of ['s-queued', 's-resuming']) {
      const target = row(fixture, id)!;
      expect(target.querySelectorAll('button')).toHaveLength(0);
    }
    expect(byTestId(fixture, 'recovery-resume-all')).toBeNull();
    expect(byTestId(fixture, 'recovery-dismiss-all')).toBeNull();
  });

  it('offers only the clear action on a resumed row', () => {
    const fixture = mount({
      view: view({ items: [item('s-done', 'resumed', { title: 'Done' })] }),
    });

    const target = row(fixture, 's-done')!;
    expect(target.getAttribute('data-status')).toBe('resumed');
    expect(normalize(rowPart(target, 'meta')?.textContent)).toBe('Resumed');
    expect(byTestId(fixture, 'recovery-clear-s-done')).not.toBeNull();
    expect(byTestId(fixture, 'recovery-resume-s-done')).toBeNull();
    expect(byTestId(fixture, 'recovery-dismiss-s-done')).toBeNull();
  });

  it('hides undecided rows beyond selectionLimit behind recovery-more', () => {
    const fixture = mount({
      view: view({
        selectionLimit: 2,
        items: [
          item('s-1', 'awaiting-decision'),
          item('s-2', 'awaiting-decision'),
          item('s-3', 'awaiting-decision'),
          item('s-q', 'queued'),
        ],
      }),
    });

    expect(rows(fixture)).toHaveLength(3);
    expect(row(fixture, 's-3')).toBeNull();
    expect(row(fixture, 's-q')).not.toBeNull();
    const more = byTestId(fixture, 'recovery-more');
    expect(more).not.toBeNull();
    expect(normalize(more!.textContent)).toBe('+1 more sessions need a decision');
    expectSlotRendered(fixture, harnessRecoveryCardTheme.more);
  });

  // A negative `selectionLimit` means no cap (row cap only): no recovery-more note.
  it('treats a negative selectionLimit as no cap (no recovery-more)', () => {
    const fixture = mount({
      view: view({
        selectionLimit: -1,
        items: [item('s-1', 'awaiting-decision'), item('s-2', 'awaiting-decision'), item('s-3', 'awaiting-decision')],
      }),
    });

    expect(rows(fixture)).toHaveLength(3);
    expect(byTestId(fixture, 'recovery-more')).toBeNull();
  });

  it('renders earlier runs when there are no current candidates and acknowledges one', () => {
    const fixture = mount({
      view: view({
        items: [],
        earlierRuns: [
          earlierRun('run-1', {
            items: [
              { sessionId: 'old-1', status: 'resumed' },
              { sessionId: 'old-2', status: 'failed', error: 'gone' },
            ],
          }),
        ],
      }),
    });

    expect(normalize(byTestId(fixture, 'recovery-title')?.textContent)).toBe('Earlier recovery runs');
    const earlier = byTestId(fixture, 'recovery-earlier');
    expect(earlier).not.toBeNull();
    expect(byTestId(fixture, 'recovery-earlier-run-1')).not.toBeNull();

    const acknowledged: string[] = [];
    fixture.componentInstance.acknowledgeRequested.subscribe((runId) => acknowledged.push(runId));
    byTestId(fixture, 'recovery-ack-run-1')!.click();
    fixture.detectChanges();

    expect(acknowledged).toEqual(['run-1']);
    expectSlotRendered(fixture, harnessRecoveryCardTheme.earlier);
    expectSlotRendered(fixture, harnessRecoveryCardTheme.earlierTitle);
    expectSlotRendered(fixture, harnessRecoveryCardTheme.earlierRun);
    expectSlotRendered(fixture, harnessRecoveryCardTheme.earlierMeta);
  });

  it('emits the right session id or void for every action', () => {
    const fixture = mount({
      view: view({
        items: [item('s-1', 'awaiting-decision'), item('s-2', 'awaiting-decision')],
        earlierRuns: [earlierRun('run-1')],
      }),
    });

    const resumes: string[] = [];
    const dismisses: string[] = [];
    let resumeAll = 0;
    let dismissAll = 0;
    const acknowledged: string[] = [];
    fixture.componentInstance.resumeRequested.subscribe((id) => resumes.push(id));
    fixture.componentInstance.dismissRequested.subscribe((id) => dismisses.push(id));
    fixture.componentInstance.resumeAllRequested.subscribe(() => resumeAll++);
    fixture.componentInstance.dismissAllRequested.subscribe(() => dismissAll++);
    fixture.componentInstance.acknowledgeRequested.subscribe((id) => acknowledged.push(id));

    byTestId(fixture, 'recovery-resume-s-1')!.click();
    byTestId(fixture, 'recovery-dismiss-s-2')!.click();
    byTestId(fixture, 'recovery-resume-all')!.click();
    byTestId(fixture, 'recovery-dismiss-all')!.click();
    byTestId(fixture, 'recovery-ack-run-1')!.click();

    expect(resumes).toEqual(['s-1']);
    expect(dismisses).toEqual(['s-2']);
    expect(resumeAll).toBe(1);
    expect(dismissAll).toBe(1);
    expect(acknowledged).toEqual(['run-1']);
  });

  it('disables every action and emits nothing while busy', () => {
    const fixture = mount({
      busy: true,
      error: 'Could not reach the recovery service.',
      view: view({
        items: [item('s-1', 'awaiting-decision')],
        earlierRuns: [earlierRun('run-1')],
      }),
    });

    let emitted = 0;
    fixture.componentInstance.resumeRequested.subscribe(() => emitted++);
    fixture.componentInstance.dismissRequested.subscribe(() => emitted++);
    fixture.componentInstance.resumeAllRequested.subscribe(() => emitted++);
    fixture.componentInstance.dismissAllRequested.subscribe(() => emitted++);
    fixture.componentInstance.acknowledgeRequested.subscribe(() => emitted++);

    const card = byTestId(fixture, 'recovery-card')!;
    expect(card.getAttribute('aria-busy')).toBe('true');

    const alert = byTestId(fixture, 'recovery-error');
    expect(alert).not.toBeNull();
    expect(alert!.getAttribute('role')).toBe('alert');
    expect(normalize(alert!.textContent)).toBe('Could not reach the recovery service.');
    expectSlotRendered(fixture, harnessRecoveryCardTheme.error);

    const buttons = Array.from(root(fixture).querySelectorAll<HTMLButtonElement>('button'));
    expect(buttons.length).toBeGreaterThan(0);
    for (const button of buttons) {
      expect(button.disabled).toBe(true);
      button.click();
    }

    fixture.componentInstance.onResume('s-1');
    fixture.componentInstance.onDismiss('s-1');
    fixture.componentInstance.onResumeAll();
    fixture.componentInstance.onDismissAll();
    fixture.componentInstance.onAcknowledge('run-1');

    expect(emitted).toBe(0);
  });

  it('reflects the settled resume/ask/off policy in the chip', () => {
    const policies: SessionAutoResumePolicy[] = ['resume', 'ask', 'off'];
    let fixture: ComponentFixture<HarnessRecoveryCardComponent> | undefined;
    for (const policy of policies) {
      fixture = mount({
        view: view({
          previousRun: 'settled',
          policy,
          items: [item('s-1', 'awaiting-decision')],
        }),
      });

      const card = byTestId(fixture, 'recovery-card')!;
      expect(card.getAttribute('data-policy')).toBe(policy);
      expect(normalize(byTestId(fixture, 'recovery-policy-chip')?.textContent)).toBe(`policy: ${policy}`);
    }

    const component = fixture!.componentInstance;
    for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
      expect(isSignal(component[name]), name).toBe(true);
    }
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-harness-recovery-card-/);
    expect(component.elementClass()).toContain(harnessRecoveryCardTheme.root);
    fixture!.componentRef.setInput('className', 'caller-class');
    fixture!.detectChanges();
    expect(byTestId(fixture!, 'recovery-card')!.classList.contains('caller-class')).toBe(true);

    const host = root(fixture!);
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
    mediaDark.set(true);
    fixture!.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(true);
    fixture!.componentRef.setInput('enableDarkMode', false);
    fixture!.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
  });
});
