import { ComponentFixture, TestBed } from '@angular/core/testing';
import { isSignal, signal, type WritableSignal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { NgxMediaService } from '@decaf-ts/for-angular';
import type { TerminalQuestionItem, TerminalQuestionResult } from '../../types';
import { TerminalQuestionComponent } from './terminal-question.component';
import { terminalQuestionTheme } from './theme';
import { badgeTheme } from '../../../lib/components/badge/theme';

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
    options: [{ label: 'Unit', description: 'Fast unit checks' }, { label: 'End to end' }],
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

function rows(fixture: ComponentFixture<TerminalQuestionComponent>, index: number): HTMLElement[] {
  return Array.from(groups(fixture)[index].querySelectorAll('[data-terminal-question-option]')) as HTMLElement[];
}

/** Clickable control of an option row: the inner kit button (single) or the checkbox input (multi). */
function control(row: HTMLElement): HTMLElement {
  return (row.querySelector('button') ?? row.querySelector('input[type="checkbox"]')) as HTMLElement;
}

function answerRow(fixture: ComponentFixture<TerminalQuestionComponent>, index: number): HTMLElement {
  return groups(fixture)[index].querySelector('[data-terminal-question-input]') as HTMLElement;
}

function answerInput(fixture: ComponentFixture<TerminalQuestionComponent>, index: number): HTMLInputElement {
  return answerRow(fixture, index).querySelector('input') as HTMLInputElement;
}

function type(input: HTMLInputElement, value: string): void {
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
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
      imports: [TerminalQuestionComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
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

  it('renders the header badge with the neutral outline classes', () => {
    const badge = element(mount({ questions: QUESTIONS })).querySelector('ngx-decaf-badge span') as HTMLElement;

    for (const token of badgeTheme.color.outline.light.split(' ')) expect(badge.classList).toContain(token);
    expect(badge.className).not.toContain('undefined');
  });

  it('renders every current theme slot, and no removed one', () => {
    const fixture = mount({ questions: QUESTIONS });
    fixture.componentInstance.toggle(1, 'Unit', true);
    fixture.componentInstance.toggle(0, 'Staging', false);
    fixture.detectChanges();

    expect(Object.keys(terminalQuestionTheme).sort()).toEqual(
      [
        'actions',
        'badge',
        'error',
        'field',
        'footer',
        'group',
        'header',
        'hint',
        'number',
        'numberAnswer',
        'option',
        'optionBody',
        'optionCheckbox',
        'optionCheckboxText',
        'optionDescription',
        'optionDescriptionIndented',
        'optionLabel',
        'optionSelected',
        'options',
        'optionsPanel',
        'prompt',
        'root',
      ].sort()
    );

    for (const [slot, classes] of Object.entries(terminalQuestionTheme)) {
      if (slot === 'error') continue;
      expectSlotRendered(fixture, classes);
    }

    submit(fixture);
    fixture.detectChanges();
    expect(element(fixture).querySelector('[data-terminal-question-error]')).not.toBeNull();
    expectSlotRendered(fixture, terminalQuestionTheme.error);
  });

  it('renders the flat numbered rows: kit button (single), kit checkbox (multi), free-text row last', () => {
    const fixture = mount({ questions: QUESTIONS });

    expect(rows(fixture, 0)).toHaveLength(2);
    expect(rows(fixture, 0).every((row) => row.tagName === 'NGX-DECAF-BUTTON')).toBe(true);
    expect(rows(fixture, 0).every((row) => row.querySelector('input[type="radio"]') === null)).toBe(true);
    expect(rows(fixture, 1)).toHaveLength(2);
    expect(rows(fixture, 1).every((row) => row.querySelector('ngx-decaf-checkbox') !== null)).toBe(true);
    expect(rows(fixture, 2)).toHaveLength(0);

    const numbers = (index: number): string[] =>
      Array.from(groups(fixture)[index].querySelectorAll('[aria-hidden="true"]'))
        .map((node) => node.textContent?.trim() ?? '')
        .filter((text) => /^\d+\.$/.test(text));
    expect(numbers(0)).toEqual(['1.', '2.', '3.']);
    expect(numbers(1)).toEqual(['1.', '2.', '3.']);
    expect(numbers(2)).toEqual(['1.']);

    expect(rows(fixture, 0)[0].textContent).toContain('Staging');
    expect(rows(fixture, 0)[0].textContent).toContain('Ephemeral environment');
  });

  it('renders the header badge and the question text per question', () => {
    const fixture = mount({ questions: QUESTIONS });
    const first = groups(fixture)[0];

    expect(first.querySelector('ngx-decaf-badge')?.textContent?.trim()).toBe('Deploy target');
    // the kit badge must be a registered component: an unknown element renders no inner markup (NG0304)
    expect(first.querySelector('ngx-decaf-badge span'), 'ngx-decaf-badge rendered by the kit').not.toBeNull();
    expect(first.querySelector(`.${terminalQuestionTheme.prompt.split(' ')[0]}`)?.textContent?.trim()).toBe(
      'Where should the build be deployed?'
    );

    fixture.componentRef.setInput('questions', [{ question: 'No header?' }]);
    fixture.detectChanges();
    expect(groups(fixture)[0].querySelector('ngx-decaf-badge')).toBeNull();
  });

  it('C12: every row is at least one control tall, the option list scrolls to about half the window, and the answer row sits outside it', () => {
    const fixture = mount({ questions: QUESTIONS });
    const minHeight = 'min-h-(--dcf-control-height)';

    expect(terminalQuestionTheme.option.split(/\s+/)).toContain(minHeight);
    const rowClasses = [
      ...rows(fixture, 0).map((row) => (row.querySelector('button') as HTMLElement).classList),
      ...rows(fixture, 1).map((row) => row.classList),
      answerRow(fixture, 0).classList,
    ];
    expect(rowClasses).toHaveLength(5);
    for (const classList of rowClasses) expect(classList.contains(minHeight)).toBe(true);

    const panel = groups(fixture)[0].querySelector('[role="group"]') as HTMLElement;
    const list = groups(fixture)[0].querySelector('[data-terminal-question-options]') as HTMLElement;
    expect(list.classList.contains('overflow-y-auto')).toBe(true);
    expect(terminalQuestionTheme.options).toContain('max-h-[45dvh]');
    expect(list.className).toContain('max-h-[45dvh]');
    expect(panel.classList.contains('overflow-y-auto')).toBe(false);
    expect(list.contains(answerRow(fixture, 0))).toBe(false);
    expect(panel.contains(answerRow(fixture, 0))).toBe(true);
    expect(list.contains(rows(fixture, 0)[0])).toBe(true);
  });

  it('stacks the label and the whole description in a column, number at the top, single and multi', () => {
    const fixture = mount({ questions: QUESTIONS });
    const body = terminalQuestionTheme.optionBody.split(/\s+/);

    const single = rows(fixture, 0)[0].querySelector('button') as HTMLElement;
    expect(single.classList.contains('items-start')).toBe(true);
    expect(single.classList.contains('items-center')).toBe(false);
    const singleNumber = single.querySelector('[aria-hidden="true"]') as HTMLElement;
    expect(singleNumber.classList.contains('shrink-0')).toBe(true);
    const singleBody = singleNumber.nextElementSibling as HTMLElement;
    for (const token of body) expect(singleBody.classList.contains(token)).toBe(true);
    const singleLabel = singleBody.querySelector('.terminal-question__option-label') as HTMLElement;
    const singleDescription = singleBody.querySelector('.terminal-question__option-description') as HTMLElement;
    expect(singleLabel.parentElement).toBe(singleBody);
    expect(singleDescription.parentElement).toBe(singleBody);
    expect(singleLabel.textContent?.trim()).toBe('Staging');
    expect(singleDescription.textContent?.trim()).toBe('Ephemeral environment');

    const multi = rows(fixture, 1)[0];
    const multiNumber = multi.querySelector('[aria-hidden="true"]') as HTMLElement;
    const multiBody = multiNumber.nextElementSibling as HTMLElement;
    for (const token of body) expect(multiBody.classList.contains(token)).toBe(true);
    const checkbox = multiBody.querySelector('ngx-decaf-checkbox') as HTMLElement;
    const multiDescription = multiBody.querySelector('.terminal-question__option-description') as HTMLElement;
    expect(checkbox.parentElement).toBe(multiBody);
    expect(multiDescription.parentElement).toBe(multiBody);
    expect(multiDescription.classList.contains('pl-[calc(var(--dcf-control-height)*5/9+0.5rem)]')).toBe(true);
    const checkboxLabel = checkbox.querySelector('label') as HTMLElement;
    for (const token of terminalQuestionTheme.optionCheckbox.split(/\s+/)) {
      expect(checkboxLabel.classList.contains(token), token).toBe(true);
    }
  });

  it('sets the kit type tokens on every text part and aligns the rows on one left line', () => {
    const fixture = mount({ questions: QUESTIONS });
    const classOf = (node: Element | null): string[] => Array.from(node?.classList ?? []);
    const expectTokens = (node: Element | null, slot: string, tokens: string[]): void => {
      const list = classOf(node);
      for (const token of tokens) expect(list, `${slot} missing ${token}`).toContain(token);
    };

    const first = groups(fixture)[0];
    const badge = first.querySelector('ngx-decaf-badge span');
    expectTokens(badge, 'badge', terminalQuestionTheme.badge.split(/\s+/));
    expect(classOf(badge)).not.toContain('text-sm');
    expectTokens(first.querySelector('.terminal-question__prompt'), 'prompt', ['text-sm', 'font-semibold']);

    const single = rows(fixture, 0)[0].querySelector('button') as HTMLElement;
    expectTokens(single.querySelector('[aria-hidden="true"]'), 'number', ['text-sm']);
    expectTokens(single.querySelector('.terminal-question__option-label'), 'optionLabel', ['text-sm', 'font-semibold']);
    expectTokens(single.querySelector('.terminal-question__option-description'), 'optionDescription', ['text-sm']);

    const multi = rows(fixture, 1)[0];
    expectTokens(multi.querySelector('ngx-decaf-checkbox label > span'), 'optionCheckboxText', ['text-sm', 'font-semibold']);

    const answerNumber = answerRow(fixture, 0).querySelector('[aria-hidden="true"]');
    expectTokens(answerNumber, 'numberAnswer', ['text-sm', 'self-center']);

    expectTokens(element(fixture).querySelector('.terminal-question__hint'), 'hint', ['text-xs']);
    submit(fixture);
    fixture.detectChanges();
    expectTokens(element(fixture).querySelector('[data-terminal-question-error]'), 'error', ['text-xs', 'font-semibold']);

    expectTokens(first.querySelector('.terminal-question__header'), 'header', ['flex-col', 'px-2']);
    expectTokens(single, 'option', ['px-2', 'py-2']);
    expectTokens(answerRow(fixture, 0), 'option', ['px-2', 'py-2']);
    expectTokens(element(fixture).querySelector('.terminal-question__footer'), 'footer', ['gap-x-3', 'gap-y-2', 'px-2']);
    expectTokens(element(fixture).querySelector('[data-terminal-question-error]'), 'error', ['px-2']);
    expect(terminalQuestionTheme.root.split(/\s+/)).toContain('gap-4');
    expect(terminalQuestionTheme.group.split(/\s+/)).toContain('gap-3');
    expect(terminalQuestionTheme.optionsPanel.split(/\s+/)).toContain('gap-3');
    expect(terminalQuestionTheme.options.split(/\s+/)).toContain('gap-2');
    expect(terminalQuestionTheme.optionBody.split(/\s+/)).toContain('gap-1');
  });

  it('never truncates or hides overflow: descriptions and labels wrap and break long words', () => {
    const fixture = mount({ questions: QUESTIONS });
    const slots: string[] = Object.values(terminalQuestionTheme);

    expect(terminalQuestionTheme.optionDescription).toContain('break-words');
    expect(terminalQuestionTheme.optionLabel).toContain('break-words');
    expect(terminalQuestionTheme.root).toContain('min-w-0');
    for (const slot of slots) {
      expect(slot).not.toContain('truncate');
      expect(slot).not.toContain('overflow-x-hidden');
    }
    const description = rows(fixture, 0)[0].querySelector('.terminal-question__option-description') as HTMLElement;
    expect(description.classList.contains('truncate')).toBe(false);
    expect(description.classList.contains('break-words')).toBe(true);
  });

  it('marks the selected row with the important selected classes and aria-pressed (single)', () => {
    const fixture = mount({ questions: QUESTIONS });
    const selected = terminalQuestionTheme.optionSelected.split(/\s+/);
    const inner = (): HTMLElement[] => rows(fixture, 0).map((row) => row.querySelector('button') as HTMLElement);

    expect(selected).toContain('text-primary-600!');
    expect(inner().every((node) => node.getAttribute('aria-pressed') === 'false')).toBe(true);
    expect(inner().every((node) => selected.every((token) => !node.classList.contains(token)))).toBe(true);

    inner()[1].click();
    fixture.detectChanges();

    expect(inner()[1].getAttribute('aria-pressed')).toBe('true');
    expect(inner()[0].getAttribute('aria-pressed')).toBe('false');
    expect(selected.every((token) => inner()[1].classList.contains(token))).toBe(true);
    expect(selected.some((token) => inner()[0].classList.contains(token))).toBe(false);
  });

  it('marks the selected row with the selected classes and a checked box (multi)', () => {
    const fixture = mount({ questions: QUESTIONS });
    const selected = terminalQuestionTheme.optionSelected.split(/\s+/);

    control(rows(fixture, 1)[0]).click();
    fixture.detectChanges();

    expect(selected.every((token) => rows(fixture, 1)[0].classList.contains(token))).toBe(true);
    expect(selected.some((token) => rows(fixture, 1)[1].classList.contains(token))).toBe(false);
    expect((rows(fixture, 1)[0].querySelector('input[type="checkbox"]') as HTMLInputElement).checked).toBe(true);
  });

  it('single-select click only selects: it replaces the selection and never submits', () => {
    const fixture = mount({ questions: [QUESTIONS[0]] });
    const results: TerminalQuestionResult[] = [];
    fixture.componentInstance.answeredEvent.subscribe((result) => results.push(result));

    control(rows(fixture, 0)[0]).click();
    expect(fixture.componentInstance.selectionAt(0)).toEqual(['Staging']);

    control(rows(fixture, 0)[1]).click();
    expect(fixture.componentInstance.selectionAt(0)).toEqual(['Production']);
    expect(results).toEqual([]);
  });

  it('toggles the labels of a multi-select question from the checkbox and from the row', () => {
    const fixture = mount({ questions: QUESTIONS });

    control(rows(fixture, 1)[0]).click();
    control(rows(fixture, 1)[1]).click();
    expect(fixture.componentInstance.selectionAt(1)).toEqual(['Unit', 'End to end']);

    // click on the row itself (outside the checkbox), e.g. on the number
    (rows(fixture, 1)[0].querySelector('[aria-hidden="true"]') as HTMLElement).click();
    expect(fixture.componentInstance.selectionAt(1)).toEqual(['End to end']);
  });

  it('keeps the free-text row always present, borderless, with a placeholder, and stores text per question', () => {
    const fixture = mount({ questions: QUESTIONS });

    for (const index of [0, 1, 2]) {
      expect(answerRow(fixture, index)).not.toBeNull();
      expect(answerInput(fixture, index).placeholder).toBe('Enter your answer…');
    }
    expect(terminalQuestionTheme.field).toContain('[&_input]:border-0');
    expect(answerRow(fixture, 0).querySelector('ngx-decaf-input')?.classList.contains('[&_input]:border-0')).toBe(true);

    type(answerInput(fixture, 0), 'Custom target');

    expect(fixture.componentInstance.customAt(0)).toBe('Custom target');
    expect(fixture.componentInstance.customAt(1)).toBe('');
  });

  it('focuses the free-text input when its row is clicked', () => {
    const fixture = mount({ questions: QUESTIONS });

    answerRow(fixture, 0).click();

    expect(document.activeElement).toBe(answerInput(fixture, 0));
  });

  it('submits when Enter is pressed in the free-text input', () => {
    const fixture = mount({ questions: [{ header: 'Token', question: 'Deploy token' }] });
    const results: TerminalQuestionResult[] = [];
    fixture.componentInstance.answeredEvent.subscribe((result) => results.push(result));
    const input = answerInput(fixture, 0);

    type(input, 'abc');
    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    input.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(results).toEqual([{ answers: [{ selected: [], custom: 'abc' }] }]);
  });

  it('moves focus between the rows with the arrow keys', () => {
    const fixture = mount({ questions: [QUESTIONS[0]] });
    const [first, second] = rows(fixture, 0).map((row) => row.querySelector('button') as HTMLButtonElement);
    const press = (target: HTMLElement, key: string): KeyboardEvent => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      target.dispatchEvent(event);
      return event;
    };

    first.focus();
    expect(press(first, 'ArrowDown').defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(second);

    press(second, 'ArrowDown');
    expect(document.activeElement).toBe(answerInput(fixture, 0));

    press(answerInput(fixture, 0), 'ArrowUp');
    expect(document.activeElement).toBe(second);

    press(second, 'ArrowUp');
    expect(document.activeElement).toBe(first);

    // no wrap past the first row: the key is left alone
    expect(press(first, 'ArrowUp').defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(first);
  });

  it('renders the footer: hint left, Dismiss before Submit on the right', () => {
    const fixture = mount({ questions: QUESTIONS });
    const actions = element(fixture).querySelector(`[role="group"][aria-label="Question actions"]`) as HTMLElement;
    const labels = Array.from(actions.querySelectorAll('button')).map((node) => node.textContent?.trim());

    expect(labels).toEqual(['Dismiss', 'Submit']);
    expect(actions.classList.contains('justify-end')).toBe(true);
    expect(actions.classList.contains('ml-auto')).toBe(true);
    expect(terminalQuestionTheme.footer).toContain('flex-wrap');
    expect(terminalQuestionTheme.footer).not.toContain('justify-between');
    expect(button(fixture, 'Submit').type).toBe('submit');
    expect(button(fixture, 'Dismiss').type).toBe('button');
    expect(element(fixture).textContent).toContain('Use Tab / arrow keys to choose');
    expect(element(fixture).querySelector('button[type="radio"], input[type="radio"]')).toBeNull();
  });

  it('emits cancel from Dismiss and from Escape', () => {
    const fixture = mount({ questions: QUESTIONS });
    let cancellations = 0;
    fixture.componentInstance.cancelEvent.subscribe(() => (cancellations += 1));

    button(fixture, 'Dismiss').click();
    expect(cancellations).toBe(1);

    form(fixture).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(cancellations).toBe(2);
  });

  it('sets invalid and emits nothing when a question is unanswered', () => {
    const fixture = mount({ questions: QUESTIONS });
    const results: TerminalQuestionResult[] = [];
    fixture.componentInstance.answeredEvent.subscribe((result) => results.push(result));

    submit(fixture);

    expect(fixture.componentInstance.invalid()).toBe(true);
    expect(results).toEqual([]);

    control(rows(fixture, 0)[0]).click();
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

    control(rows(fixture, 0)[1]).click();
    type(answerInput(fixture, 1), '  secret-token  ');

    const event = submit(fixture);

    expect(event.defaultPrevented).toBe(true);
    expect(results).toEqual([{ answers: [{ selected: ['Production'] }, { selected: [], custom: 'secret-token' }] }]);
  });

  it('resets selections, custom texts and invalid when the questions change', () => {
    const fixture = mount({ questions: QUESTIONS });
    control(rows(fixture, 0)[0]).click();
    type(answerInput(fixture, 2), 'token');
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

    control(rows(fixture, 0)[0]).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    control(rows(fixture, 1)[0]).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(fixture.componentInstance.selectionAt(0)).toEqual([]);
    expect(fixture.componentInstance.selectionAt(1)).toEqual([]);

    type(answerInput(fixture, 0), 'blocked');
    expect(fixture.componentInstance.customAt(0)).toBe('');

    submit(fixture);
    answerInput(fixture, 0).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(results).toEqual([]);

    button(fixture, 'Dismiss').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(cancellations).toBe(0);
    expect(button(fixture, 'Submit').disabled).toBe(true);
    expect(answerInput(fixture, 0).disabled).toBe(true);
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

  it('derives every id and name from the instance uid, with no dangling references', () => {
    const first = mount({ questions: QUESTIONS });
    const second = mount({ questions: QUESTIONS });

    const inspect = (fixture: ComponentFixture<TerminalQuestionComponent>) => {
      const ids = Array.from(element(fixture).querySelectorAll<HTMLElement>('[id]')).map((node) => node.id);
      const refs = Array.from(element(fixture).querySelectorAll('[for],[aria-describedby],[aria-labelledby]')).flatMap(
        (node) =>
          [node.getAttribute('for'), node.getAttribute('aria-describedby'), node.getAttribute('aria-labelledby')]
            .filter((value): value is string => !!value)
            .flatMap((value) => value.split(/\s+/))
      );
      const names = Array.from(element(fixture).querySelectorAll<HTMLInputElement>('input[name]')).map(
        (input) => input.name
      );
      return { ids, refs, names };
    };

    const a = inspect(first);
    const b = inspect(second);
    const uidA = first.componentInstance.uid();
    const uidB = second.componentInstance.uid();

    expect(uidA).not.toBe(uidB);
    expect(a.names.length).toBeGreaterThan(0);
    expect(a.names.every((name) => name.startsWith(uidA))).toBe(true);
    expect(b.names.every((name) => name.startsWith(uidB))).toBe(true);
    expect(a.refs.every((id) => a.ids.includes(id))).toBe(true);
    expect(b.refs.every((id) => b.ids.includes(id))).toBe(true);
    expect(first.componentInstance.questionName(0)).toBe(`${uidA}-q0`);
    expect(first.componentInstance.questionId(1, 'custom')).toBe(`${uidA}-q1-custom`);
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

  it('theme input overrides one slot and keeps every other slot at its default', () => {
    const fixture = mount({ theme: { root: 'theme-override-root' } });
    const host = form(fixture);
    expect(host.classList.contains('theme-override-root')).toBe(true);
    expect(host.classList.contains(terminalQuestionTheme.root.split(' ')[0])).toBe(false);
    fixture.componentRef.setInput('theme', undefined);
    fixture.detectChanges();
    expect(host.classList.contains('theme-override-root')).toBe(false);
    for (const token of terminalQuestionTheme.root.split(/\s+/).filter(Boolean)) {
      expect(host.classList.contains(token), token).toBe(true);
    }
  });
});
