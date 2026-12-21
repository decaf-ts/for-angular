/**
 * Regression tests for DECAF-895 (G15 / SAA-3830) — terminal surface
 * undefined interactions payload.
 *
 * `TerminalSurfaceComponent` used to call `.filter` directly on
 * `this.interactions()`. When the host page handed it a non-array value
 * (`undefined`, `null`, or a malformed payload) the computed threw a
 * `TypeError` during change detection and the surface failed to render.
 *
 * The guard normalizes a non-array input to `[]` inside `pending`, so mounting
 * with `interactions = undefined` must not throw, `pending()`/`pendingCount()`
 * stay empty, and the empty state renders.
 */
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { isSignal, signal, type WritableSignal } from '@angular/core';
import { NgxMediaService } from '@decaf-ts/for-angular';

import { TerminalSurfaceComponent } from '@decaf-ts/for-angular/terminal';
import type {
  TerminalAnswerSubmission,
  TerminalCancelRequest,
  TerminalInteractionSnapshot,
} from '@decaf-ts/for-angular/terminal';
import { terminalSurfaceTheme } from './theme';

let mediaDark: WritableSignal<boolean>;

const QUESTION_PAYLOAD = {
  questions: [
    {
      header: 'Deploy target',
      question: 'Where should the build be deployed?',
      options: [{ label: 'Staging' }],
    },
  ],
};

const APPROVAL_PAYLOAD = {
  toolName: 'shell.exec',
  toolDescription: 'Run a shell command in the workspace',
  arguments: { command: 'npm run test:fast' },
  reason: 'Command execution requires approval',
};

function snapshot(
  id: string,
  kind: 'question' | 'approval',
  payload: Record<string, unknown>,
  status: TerminalInteractionSnapshot['status'] = 'pending'
): TerminalInteractionSnapshot {
  return {
    id,
    sessionId: 'session-1',
    kind,
    status,
    payload,
    createdAt: 1,
    updatedAt: 1,
  } as TerminalInteractionSnapshot;
}

function question(id = 'q-1', payload: Record<string, unknown> = QUESTION_PAYLOAD): TerminalInteractionSnapshot {
  return snapshot(id, 'question', payload);
}

function approval(id = 'a-1', payload: Record<string, unknown> = APPROVAL_PAYLOAD): TerminalInteractionSnapshot {
  return snapshot(id, 'approval', payload);
}

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<TerminalSurfaceComponent> {
  const fixture = TestBed.createComponent(TerminalSurfaceComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<TerminalSurfaceComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function normalize(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function pendingInMemory(): TerminalInteractionSnapshot {
  return {
    id: 'interaction-1',
    sessionId: 'session-1',
    kind: 'question',
    status: 'pending',
    payload: { questions: [{ question: 'Continue?' }] },
    createdAt: 1,
    updatedAt: 1,
  } as TerminalInteractionSnapshot;
}

function expectSlotRendered(fixture: ComponentFixture<TerminalSurfaceComponent>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(root(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

function railItems(fixture: ComponentFixture<TerminalSurfaceComponent>): HTMLButtonElement[] {
  return Array.from(root(fixture).querySelectorAll('[data-terminal-surface-item]')) as HTMLButtonElement[];
}

function button(fixture: ComponentFixture<TerminalSurfaceComponent>, label: string): HTMLButtonElement {
  const match = Array.from(root(fixture).querySelectorAll('button')).find(
    (candidate) => normalize(candidate.textContent) === label
  );
  return match as HTMLButtonElement;
}

function submitQuestion(fixture: ComponentFixture<TerminalSurfaceComponent>): void {
  const form = root(fixture).querySelector('form') as HTMLFormElement;
  form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
}

describe('TerminalSurfaceComponent', () => {
  beforeEach(() => {
    mediaDark = signal(false);
    TestBed.configureTestingModule({
      imports: [TerminalSurfaceComponent],
      providers: [
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: mediaDark,
            toggleClass: (host: { nativeElement: HTMLElement }, name: string, enabled: boolean) =>
              host.nativeElement.classList.toggle(name, enabled),
          },
        },
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('mounts with interactions = undefined without throwing', () => {
    expect(() => mount({ interactions: undefined })).not.toThrow();
  });

  it('renders the empty state when interactions = undefined', () => {
    const fixture = mount({ interactions: undefined });

    expect(fixture.componentInstance.pending()).toEqual([]);
    expect(fixture.componentInstance.pendingCount()).toBe(0);

    const empty = root(fixture).querySelector('.terminal-surface__empty');
    expect(empty).not.toBeNull();
    expect(normalize(empty?.textContent)).toContain('No pending questions or approvals.');
    expect(root(fixture).querySelector('.terminal-surface__list')).toBeNull();
  });

  it('treats a non-array payload as empty without throwing', () => {
    const fixture = mount({ interactions: null });

    expect(fixture.componentInstance.pending()).toEqual([]);
    expect(fixture.componentInstance.pendingCount()).toBe(0);
    expect(root(fixture).querySelector('.terminal-surface__empty')).not.toBeNull();
  });

  it('still filters settled interactions out of a real array', () => {
    const pending = pendingInMemory();
    const settled = {
      ...pendingInMemory(),
      id: 'interaction-2',
      status: 'answered',
    } as TerminalInteractionSnapshot;

    const fixture = mount({ interactions: [pending, settled] });

    expect(fixture.componentInstance.pending()).toEqual([pending]);
    expect(fixture.componentInstance.pendingCount()).toBe(1);
    expect(root(fixture).querySelector('.terminal-surface__empty')).toBeNull();
  });

  it('renders every theme slot through the DOM', () => {
    const fixture = mount({ interactions: [question(), approval()], activeId: 'q-1' });
    expect(terminalSurfaceTheme.itemKind).toContain('text-xs');
    expect(terminalSurfaceTheme.itemKind).not.toContain('text-[11px]');

    expectSlotRendered(fixture, terminalSurfaceTheme.root);
    expectSlotRendered(fixture, terminalSurfaceTheme.header);
    expectSlotRendered(fixture, terminalSurfaceTheme.heading);
    expectSlotRendered(fixture, terminalSurfaceTheme.title);
    expectSlotRendered(fixture, terminalSurfaceTheme.count);
    expectSlotRendered(fixture, terminalSurfaceTheme.countValue);
    expectSlotRendered(fixture, terminalSurfaceTheme.body);
    expectSlotRendered(fixture, terminalSurfaceTheme.rail);
    expectSlotRendered(fixture, terminalSurfaceTheme.list);
    expectSlotRendered(fixture, terminalSurfaceTheme.listItem);
    expectSlotRendered(fixture, terminalSurfaceTheme.item);
    expectSlotRendered(fixture, terminalSurfaceTheme.itemActive);
    expectSlotRendered(fixture, terminalSurfaceTheme.itemKind);
    expectSlotRendered(fixture, terminalSurfaceTheme.itemLabel);
    expectSlotRendered(fixture, terminalSurfaceTheme.detail);
    expect(railItems(fixture)).toHaveLength(2);
    expect(root(fixture).querySelector('[data-terminal-surface]')).not.toBeNull();
    expect(root(fixture).querySelector('[data-terminal-surface-detail]')).not.toBeNull();

    const empty = mount({ interactions: [] });

    expectSlotRendered(empty, terminalSurfaceTheme.empty);
    expectSlotRendered(empty, terminalSurfaceTheme.emptyTitle);
    expectSlotRendered(empty, terminalSurfaceTheme.emptyHint);
    expectSlotRendered(empty, terminalSurfaceTheme.selectPrompt);

    expect(
      [
        'root',
        'header',
        'heading',
        'title',
        'count',
        'countValue',
        'body',
        'rail',
        'list',
        'listItem',
        'item',
        'itemActive',
        'itemKind',
        'itemLabel',
        'empty',
        'emptyTitle',
        'emptyHint',
        'detail',
        'selectPrompt',
      ].sort()
    ).toEqual(Object.keys(terminalSurfaceTheme).sort());
  });

  it('exposes the IDecafComponent surface', () => {
    const fixture = mount({ interactions: [question()], className: 'caller-class' });
    const instance = fixture.componentInstance;

    expect(isSignal(instance.interactions)).toBe(true);
    expect(isSignal(instance.className)).toBe(true);
    expect(isSignal(instance.uid)).toBe(true);
    expect(isSignal(instance.locale)).toBe(true);
    expect(isSignal(instance.refreshing)).toBe(true);
    expect(isSignal(instance.enableDarkMode)).toBe(true);
    expect(instance.uid()).toMatch(/^dcf-terminal-surface-/);
    expect(instance.enableDarkMode()).toBe(true);
    expect(root(fixture).querySelector('.terminal-surface')?.classList.contains('caller-class')).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    const fixture = mount({ interactions: [question()] });

    mediaDark.set(true);
    fixture.detectChanges();
    expect(root(fixture).classList.contains('dcf-palette-dark')).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(root(fixture).classList.contains('dcf-palette-dark')).toBe(false);
  });

  it('resolves the active interaction from the requested id, else the first pending row', () => {
    const fixture = mount({ interactions: [question(), approval()], activeId: 'a-1' });
    expect(fixture.componentInstance.active()?.id).toBe('a-1');

    fixture.componentRef.setInput('activeId', 'missing-id');
    fixture.detectChanges();
    expect(fixture.componentInstance.active()?.id).toBe('q-1');

    fixture.componentRef.setInput('activeId', null);
    fixture.detectChanges();
    expect(fixture.componentInstance.active()?.id).toBe('q-1');

    fixture.componentRef.setInput('interactions', [
      snapshot('q-1', 'question', QUESTION_PAYLOAD, 'answered'),
      snapshot('a-1', 'approval', APPROVAL_PAYLOAD, 'approved'),
    ]);
    fixture.detectChanges();
    expect(fixture.componentInstance.active()).toBeNull();
  });

  it('falls back from the tool name and the question header to the interaction id', () => {
    const fixture = mount({ interactions: [approval('a-1')] });
    expect(railItems(fixture)[0].textContent).toContain('shell.exec');

    fixture.componentRef.setInput('interactions', [approval('a-2', { toolDescription: 'No tool name' })]);
    fixture.detectChanges();
    expect(railItems(fixture)[0].textContent).toContain('a-2');

    fixture.componentRef.setInput('interactions', [question('q-2')]);
    fixture.detectChanges();
    expect(railItems(fixture)[0].textContent).toContain('Deploy target');

    fixture.componentRef.setInput('interactions', [question('q-3', { questions: [{ question: 'Only text?' }] })]);
    fixture.detectChanges();
    expect(railItems(fixture)[0].textContent).toContain('Only text?');

    fixture.componentRef.setInput('interactions', [question('q-4', { questions: [{}] })]);
    fixture.detectChanges();
    expect(railItems(fixture)[0].textContent).toContain('q-4');
  });

  it('emits the selected interaction id when a rail item is clicked', () => {
    const fixture = mount({ interactions: [question(), approval()] });
    const selections: string[] = [];
    fixture.componentInstance.selectEvent.subscribe((id) => selections.push(id));

    railItems(fixture)[1].click();

    expect(selections).toEqual(['a-1']);
  });

  it('emits the collected answers of the active question', () => {
    const fixture = mount({ interactions: [question()] });
    const answers: TerminalAnswerSubmission[] = [];
    fixture.componentInstance.answerEvent.subscribe((submission) => answers.push(submission));

    const option = root(fixture).querySelector('input[type="radio"]') as HTMLInputElement;
    option.dispatchEvent(new Event('change'));
    submitQuestion(fixture);

    expect(answers).toEqual([{ id: 'q-1', answer: { answers: [{ selected: ['Staging'] }] } }]);
  });

  it('emits the decision of the active approval', () => {
    const fixture = mount({ interactions: [approval()] });
    const answers: TerminalAnswerSubmission[] = [];
    fixture.componentInstance.answerEvent.subscribe((submission) => answers.push(submission));

    button(fixture, 'Allow once').click();

    expect(answers).toEqual([{ id: 'a-1', answer: { approved: true } }]);
  });

  it('emits a cancellation for the active interaction', () => {
    const fixture = mount({ interactions: [approval()] });
    const cancellations: TerminalCancelRequest[] = [];
    fixture.componentInstance.cancelEvent.subscribe((request) => cancellations.push(request));

    button(fixture, 'Cancel').click();

    expect(cancellations).toEqual([{ id: 'a-1' }]);
  });

  it('blocks the question answer, the approval decision and the cancel while disabled', () => {
    const approvalFixture = mount({ interactions: [approval()], disabled: true });
    const answers: TerminalAnswerSubmission[] = [];
    const cancellations: TerminalCancelRequest[] = [];
    approvalFixture.componentInstance.answerEvent.subscribe((submission) => answers.push(submission));
    approvalFixture.componentInstance.cancelEvent.subscribe((request) => cancellations.push(request));

    button(approvalFixture, 'Allow once').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    button(approvalFixture, 'Cancel').dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(answers).toEqual([]);
    expect(cancellations).toEqual([]);

    const questionFixture = mount({ interactions: [question()], disabled: true });
    questionFixture.componentInstance.answerEvent.subscribe((submission) => answers.push(submission));

    const option = root(questionFixture).querySelector('input[type="radio"]') as HTMLInputElement;
    option.dispatchEvent(new Event('change'));
    submitQuestion(questionFixture);

    expect(answers).toEqual([]);
    expect(button(questionFixture, 'Submit answer').disabled).toBe(true);
  });
});
