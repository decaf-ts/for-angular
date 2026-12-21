import { ComponentFixture, TestBed } from '@angular/core/testing';
import { isSignal, signal, type WritableSignal } from '@angular/core';
import { NgxMediaService } from '@decaf-ts/for-angular';
import type { TerminalQuestionItem, TerminalQuestionResult } from '../../types';
import { TerminalQuestionComponent } from './terminal-question.component';
import { terminalQuestionTheme } from './theme';

let mediaDark: WritableSignal<boolean>;

const QUESTIONS: TerminalQuestionItem[] = [
  {
    header: 'Deploy target',
    question: 'Where should the build be deployed?',
    options: [{ label: 'Staging', description: 'Ephemeral environment' }, { label: 'Production' }],
  },
  {
    header: 'Test suites',
    question: 'Which suites should run before the merge?',
    multiSelect: true,
    options: [{ label: 'Unit' }, { label: 'End to end' }],
  },
  {
    header: 'Deploy token',
    question: 'Token for the target cluster',
    secret: true,
  },
];

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<TerminalQuestionComponent> {
  const fixture = TestBed.createComponent(TerminalQuestionComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<TerminalQuestionComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function form(fixture: ComponentFixture<TerminalQuestionComponent>): HTMLFormElement {
  return element(fixture).querySelector('[data-terminal-question]') as HTMLFormElement;
}

function groups(fixture: ComponentFixture<TerminalQuestionComponent>): HTMLElement[] {
  return Array.from(element(fixture).querySelectorAll('[data-terminal-question-group]')) as HTMLElement[];
}

function optionInputs(fixture: ComponentFixture<TerminalQuestionComponent>, index: number): HTMLInputElement[] {
  return Array.from(
    groups(fixture)[index].querySelectorAll('input[type="radio"], input[type="checkbox"]')
  ) as HTMLInputElement[];
}

function answerInput(fixture: ComponentFixture<TerminalQuestionComponent>, index: number): HTMLInputElement {
  return groups(fixture)[index].querySelector('[data-terminal-question-input]') as HTMLInputElement;
}

function buttons(fixture: ComponentFixture<TerminalQuestionComponent>): HTMLButtonElement[] {
  return Array.from(element(fixture).querySelectorAll('button')) as HTMLButtonElement[];
}

function button(fixture: ComponentFixture<TerminalQuestionComponent>, label: string): HTMLButtonElement {
  return buttons(fixture).find((candidate) => candidate.textContent?.trim() === label) as HTMLButtonElement;
}

function submit(fixture: ComponentFixture<TerminalQuestionComponent>): Event {
  const event = new Event('submit', { cancelable: true, bubbles: true });
  form(fixture).dispatchEvent(event);
  return event;
}

function expectSlotRendered(fixture: ComponentFixture<TerminalQuestionComponent>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(element(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

describe('TerminalQuestionComponent', () => {
  beforeEach(() => {
    mediaDark = signal(false);
    TestBed.configureTestingModule({
      imports: [TerminalQuestionComponent],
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

  it('renders every theme slot, including the option and error states', () => {
    const fixture = mount({ questions: QUESTIONS });

    for (const [slot, classes] of Object.entries(terminalQuestionTheme)) {
      if (slot === 'error') continue;
      expectSlotRendered(fixture, classes);
    }

    expect(element(fixture).querySelectorAll('[data-terminal-question-option]')).toHaveLength(4);
    expect(element(fixture).querySelectorAll('[data-terminal-question-input]')).toHaveLength(3);

    submit(fixture);
    fixture.detectChanges();
    expect(element(fixture).querySelector('[data-terminal-question-error]')).not.toBeNull();
    expectSlotRendered(fixture, terminalQuestionTheme.error);
  });

  it('C12: sizes the answer input and action buttons from --dcf-control-height', () => {
    const fixture = mount({ questions: QUESTIONS });
    expect(answerInput(fixture, 2).classList.contains('h-(--dcf-control-height)')).toBe(true);
    for (const label of ['Submit answer', 'Cancel']) {
      expect(button(fixture, label).classList.contains('h-(--dcf-control-height)')).toBe(true);
    }
  });

  it('replaces the selection of a single-select question', () => {
    const fixture = mount({ questions: QUESTIONS });
    const inputs = optionInputs(fixture, 0);

    inputs[0].click();
    expect(fixture.componentInstance.selectionAt(0)).toEqual(['Staging']);

    inputs[1].click();
    expect(fixture.componentInstance.selectionAt(0)).toEqual(['Production']);
  });

  it('toggles the labels of a multi-select question', () => {
    const fixture = mount({ questions: QUESTIONS });
    const inputs = optionInputs(fixture, 1);

    inputs[0].click();
    inputs[1].click();
    expect(fixture.componentInstance.selectionAt(1)).toEqual(['Unit', 'End to end']);

    inputs[0].click();
    expect(fixture.componentInstance.selectionAt(1)).toEqual(['End to end']);
  });

  it('stores the custom text per question', () => {
    const fixture = mount({ questions: QUESTIONS });
    const input = answerInput(fixture, 0);

    input.value = 'Custom target';
    input.dispatchEvent(new Event('input'));

    expect(fixture.componentInstance.customAt(0)).toBe('Custom target');
    expect(fixture.componentInstance.customAt(1)).toBe('');
  });

  it('sets invalid and emits nothing when a question is unanswered', () => {
    const fixture = mount({ questions: QUESTIONS });
    const results: TerminalQuestionResult[] = [];
    fixture.componentInstance.answeredEvent.subscribe((result) => results.push(result));

    submit(fixture);

    expect(fixture.componentInstance.invalid()).toBe(true);
    expect(results).toEqual([]);

    optionInputs(fixture, 0)[0].click();
    expect(fixture.componentInstance.invalid()).toBe(false);
  });

  it('prevents the default and emits one ordered result with the custom text trimmed', () => {
    const questions: TerminalQuestionItem[] = [
      { header: 'Target', question: 'Where?', options: [{ label: 'Staging' }, { label: 'Production' }] },
      { header: 'Token', question: 'Deploy token' },
    ];
    const fixture = mount({ questions });
    const results: TerminalQuestionResult[] = [];
    fixture.componentInstance.answeredEvent.subscribe((result) => results.push(result));

    optionInputs(fixture, 0)[1].click();
    const input = answerInput(fixture, 1);
    input.value = '  secret-token  ';
    input.dispatchEvent(new Event('input'));

    const event = submit(fixture);

    expect(event.defaultPrevented).toBe(true);
    expect(results).toEqual([{ answers: [{ selected: ['Production'] }, { selected: [], custom: 'secret-token' }] }]);
  });

  it('resets selections, custom texts and invalid when the questions change', () => {
    const fixture = mount({ questions: QUESTIONS });
    optionInputs(fixture, 0)[0].click();
    const input = answerInput(fixture, 2);
    input.value = 'token';
    input.dispatchEvent(new Event('input'));
    submit(fixture);
    expect(fixture.componentInstance.invalid()).toBe(true);

    fixture.componentRef.setInput('questions', [{ header: 'New', question: 'Anything else?' }]);
    fixture.detectChanges();

    expect(fixture.componentInstance.selectionAt(0)).toEqual([]);
    expect(fixture.componentInstance.customAt(0)).toBe('');
    expect(fixture.componentInstance.invalid()).toBe(false);
  });

  it('blocks toggles, custom input, submit and cancel while disabled', () => {
    const fixture = mount({ questions: QUESTIONS, disabled: true });
    const results: TerminalQuestionResult[] = [];
    let cancellations = 0;
    fixture.componentInstance.answeredEvent.subscribe((result) => results.push(result));
    fixture.componentInstance.cancelEvent.subscribe(() => (cancellations += 1));

    optionInputs(fixture, 0)[0].dispatchEvent(new Event('change'));
    expect(fixture.componentInstance.selectionAt(0)).toEqual([]);

    const input = answerInput(fixture, 0);
    input.value = 'blocked';
    input.dispatchEvent(new Event('input'));
    expect(fixture.componentInstance.customAt(0)).toBe('');

    submit(fixture);
    expect(results).toEqual([]);

    button(fixture, 'Cancel').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(cancellations).toBe(0);
    expect(button(fixture, 'Submit answer').disabled).toBe(true);
  });

  it('renders a password input with new-password autocomplete for a secret question', () => {
    const fixture = mount({ questions: QUESTIONS });

    const secret = answerInput(fixture, 2);
    expect(secret.type).toBe('password');
    expect(secret.getAttribute('autocomplete')).toBe('new-password');

    const plain = answerInput(fixture, 0);
    expect(plain.type).toBe('text');
    expect(plain.getAttribute('autocomplete')).toBe('off');
  });

  it('derives every id and group name from the instance uid', () => {
    const first = mount({ questions: QUESTIONS });
    const second = mount({ questions: QUESTIONS });

    const inspect = (fixture: ComponentFixture<TerminalQuestionComponent>) => {
      const ids = Array.from(element(fixture).querySelectorAll<HTMLElement>('[id]')).map((node) => node.id);
      const fors = Array.from(element(fixture).querySelectorAll('label[for]')).map((label) =>
        label.getAttribute('for')
      );
      const names = groups(fixture).map(
        (group) =>
          new Set(
            Array.from(group.querySelectorAll<HTMLInputElement>('input[type="radio"], input[type="checkbox"]')).map(
              (input) => input.name
            )
          ).size
      );
      return { ids, fors, names };
    };

    const a = inspect(first);
    const b = inspect(second);
    const uidA = first.componentInstance.uid();
    const uidB = second.componentInstance.uid();

    expect(uidA).not.toBe(uidB);
    expect(a.ids.length).toBeGreaterThan(0);
    expect(a.ids.every((id) => id.startsWith(uidA))).toBe(true);
    expect(b.ids.every((id) => id.startsWith(uidB))).toBe(true);
    expect(a.ids.some((id) => id.startsWith('terminal-question-'))).toBe(false);
    expect(a.fors.every((id) => id !== null && a.ids.includes(id))).toBe(true);
    expect(b.fors.every((id) => id !== null && b.ids.includes(id))).toBe(true);
    expect(a.names[0]).toBe(1);
    expect(a.names[1]).toBe(1);
    expect(b.names[0]).toBe(1);
    expect(b.names[1]).toBe(1);

    const nameA = optionInputs(first, 0)[0].name;
    const nameB = optionInputs(second, 0)[0].name;
    expect(nameA).toBe(first.componentInstance.questionName(0));
    expect(nameA).not.toBe(nameB);
  });

  it('exposes the IDecafComponent surface', () => {
    const fixture = mount({ questions: QUESTIONS, className: 'caller-class' });
    const instance = fixture.componentInstance;

    expect(isSignal(instance.questions)).toBe(true);
    expect(isSignal(instance.className)).toBe(true);
    expect(isSignal(instance.uid)).toBe(true);
    expect(isSignal(instance.locale)).toBe(true);
    expect(isSignal(instance.refreshing)).toBe(true);
    expect(isSignal(instance.enableDarkMode)).toBe(true);
    expect(instance.uid()).toMatch(/^dcf-terminal-question-/);
    expect(instance.enableDarkMode()).toBe(true);
    expect(form(fixture).classList.contains('caller-class')).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    const fixture = mount({ questions: QUESTIONS });

    mediaDark.set(true);
    fixture.detectChanges();
    expect(element(fixture).classList.contains('dcf-palette-dark')).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(element(fixture).classList.contains('dcf-palette-dark')).toBe(false);
  });
});
