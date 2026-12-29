import { ComponentFixture, TestBed } from '@angular/core/testing';
import { isSignal, signal, type WritableSignal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { NgxMediaService } from '@decaf-ts/for-angular';
import type { TerminalApprovalDecision, TerminalApprovalChoice, TerminalApprovalPayload } from '../../types';
import { TerminalApprovalComponent } from './terminal-approval.component';
import { terminalApprovalTheme } from './theme';

let mediaDark: WritableSignal<boolean>;

const PAYLOAD: TerminalApprovalPayload = {
  toolName: 'shell.exec',
  toolDescription: 'Run a shell command in the workspace',
  arguments: { command: 'npm run test:fast', timeout: 600 },
  reason: 'Command execution requires approval',
};

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<TerminalApprovalComponent> {
  const fixture = TestBed.createComponent(TerminalApprovalComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<TerminalApprovalComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function card(fixture: ComponentFixture<TerminalApprovalComponent>): HTMLElement {
  return element(fixture).querySelector('[data-terminal-approval]') as HTMLElement;
}

function button(fixture: ComponentFixture<TerminalApprovalComponent>, label: string): HTMLButtonElement {
  const match = Array.from(element(fixture).querySelectorAll('button')).find(
    (candidate) => candidate.textContent?.trim() === label
  );
  return match as HTMLButtonElement;
}

/** Block rows (command or tool name, description, reason). */
function rows(fixture: ComponentFixture<TerminalApprovalComponent>): HTMLElement[] {
  return Array.from(element(fixture).querySelectorAll('[data-terminal-approval-row]')) as HTMLElement[];
}

/** Radio rows of the choice list (the free-text row is separate). */
function options(fixture: ComponentFixture<TerminalApprovalComponent>): HTMLElement[] {
  return Array.from(element(fixture).querySelectorAll('[data-terminal-approval-option]')) as HTMLElement[];
}

function insteadRow(fixture: ComponentFixture<TerminalApprovalComponent>): HTMLElement {
  return element(fixture).querySelector('[data-terminal-approval-input]') as HTMLElement;
}

function insteadInput(fixture: ComponentFixture<TerminalApprovalComponent>): HTMLInputElement {
  return insteadRow(fixture).querySelector('input') as HTMLInputElement;
}

function type(input: HTMLInputElement, value: string): void {
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

function confirmButton(fixture: ComponentFixture<TerminalApprovalComponent>): HTMLButtonElement {
  return button(fixture, 'Confirm');
}

function choicesTrigger(fixture: ComponentFixture<TerminalApprovalComponent>): HTMLButtonElement {
  return element(fixture).querySelector('[data-terminal-approval-choices] button') as HTMLButtonElement;
}

function choicesItems(fixture: ComponentFixture<TerminalApprovalComponent>): HTMLButtonElement[] {
  return Array.from(element(fixture).querySelectorAll('[role="menuitemradio"]')) as HTMLButtonElement[];
}

const CHOICES: TerminalApprovalChoice[] = [
  { value: 'auto', label: 'Auto edit', icon: 'edit', tone: 'primary' },
  { value: 'plan', label: 'Plan mode' },
  { value: 'yolo', label: 'Bypass', tone: 'warning' },
  { value: 'lock', label: 'Locked', tone: 'danger' },
];

function expectSlotRendered(fixture: ComponentFixture<TerminalApprovalComponent>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(element(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

describe('TerminalApprovalComponent', () => {
  beforeEach(() => {
    mediaDark = signal(false);
    TestBed.configureTestingModule({
      imports: [TerminalApprovalComponent, TranslateModule.forRoot()],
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

  it('renders every current theme slot, and no removed one', () => {
    const fixture = mount({ payload: { ...PAYLOAD, choices: CHOICES } });
    choicesTrigger(fixture).click();
    fixture.detectChanges();
    insteadRow(fixture).click();
    type(insteadInput(fixture), 'x');
    fixture.detectChanges();

    expect(Object.keys(terminalApprovalTheme).sort()).toEqual(
      [
        'actions',
        'arguments',
        'block',
        'blockLine',
        'blockMuted',
        'field',
        'footer',
        'hint',
        'choiceItem',
        'number',
        'option',
        'optionDescription',
        'optionLabel',
        'optionSelected',
        'options',
        'panel',
        'prompt',
        'root',
        'select',
        'status',
        'title',
        'tone',
        'trigger',
      ].sort()
    );
    expect(Object.keys(terminalApprovalTheme.tone).sort()).toEqual(['danger', 'default', 'primary', 'warning']);

    for (const [slot, classes] of Object.entries(terminalApprovalTheme)) {
      if (slot === 'tone') continue;
      expectSlotRendered(fixture, classes as string);
    }
    expectSlotRendered(fixture, terminalApprovalTheme.optionSelected);
  });

  it('sets the kit type tokens on every text part', () => {
    const fixture = mount({ payload: { ...PAYLOAD, choices: CHOICES } });
    const classOf = (node: Element | null): string[] => Array.from(node?.classList ?? []);
    const expectTokens = (node: Element | null, slot: string, tokens: string[]): void => {
      const list = classOf(node);
      for (const token of tokens) expect(list, `${slot} missing ${token}`).toContain(token);
    };
    const el = element(fixture);

    expectTokens(el.querySelector('h3'), 'title', ['text-sm', 'font-semibold']);
    expectTokens(el.querySelector('[role="status"]'), 'status', ['text-xs']);
    expectTokens(el.querySelector('[data-terminal-approval-command]')?.closest('p') ?? null, 'blockLine', ['text-sm']);
    for (const muted of Array.from(el.querySelectorAll(`.${terminalApprovalTheme.blockMuted.split(' ')[0]}`))) {
      expectTokens(muted, 'blockMuted', ['text-sm']);
    }
    expectTokens(el.querySelector('[data-terminal-approval-arguments]'), 'arguments', ['text-xs']);
    expectTokens(el.querySelector(`.${terminalApprovalTheme.number.split(' ')[0]}`), 'number', ['text-sm']);
    expectTokens(el.querySelector(`.${terminalApprovalTheme.optionLabel.split(' ')[0]}`), 'optionLabel', [
      'text-sm',
      'font-semibold',
    ]);
    expectTokens(el.querySelector(`.${terminalApprovalTheme.optionDescription.split(' ')[0]}`), 'optionDescription', [
      'text-sm',
    ]);
    expectTokens(choicesTrigger(fixture), 'trigger', ['text-sm']);
    expectTokens(el.querySelector(`.${terminalApprovalTheme.hint.split(' ')[0]}`), 'hint', ['text-xs']);
  });

  it('applies the tone slot of each choice to its trigger and menu item', () => {
    const fixture = mount({ payload: { ...PAYLOAD, choices: CHOICES } });
    const tone = (name: keyof typeof terminalApprovalTheme.tone): string[] =>
      terminalApprovalTheme.tone[name].split(/\s+/);
    const has = (node: Element, tokens: string[]): boolean => tokens.every((token) => node.classList.contains(token));

    choicesTrigger(fixture).click();
    fixture.detectChanges();

    expect(has(choicesTrigger(fixture), tone('primary'))).toBe(true);
    const items = choicesItems(fixture);
    expect(items).toHaveLength(4);
    expect(has(items[0], tone('primary'))).toBe(true);
    expect(has(items[1], tone('default'))).toBe(true);
    expect(has(items[2], tone('warning'))).toBe(true);
    expect(has(items[3], tone('danger'))).toBe(true);
    expect(has(items[2], tone('danger'))).toBe(false);
  });

  it('renders the title, status line and the command block with the $ prefix', () => {
    const fixture = mount({ payload: PAYLOAD });

    expect(card(fixture).querySelector('h3')?.textContent?.trim()).toBe('Permission required');
    expect(card(fixture).getAttribute('aria-label')).toBe('Permission required');
    expect(card(fixture).querySelector('[role="status"]')?.textContent?.trim()).toBe('Awaiting approval');
    const command = element(fixture).querySelector('[data-terminal-approval-command]') as HTMLElement;
    expect(command.textContent?.trim()).toBe('$ npm run test:fast');
    expect(command.querySelector('span')?.textContent).toBe('$ ');
    expect(element(fixture).querySelector('[data-terminal-approval-arguments]')?.textContent?.trim()).toBe(
      JSON.stringify(PAYLOAD.arguments, null, 2)
    );
    expect(rows(fixture)).toHaveLength(3);
  });

  it('falls back to "Unknown tool" and gates the optional rows', () => {
    const fixture = mount({ payload: { toolName: '' } });

    expect(card(fixture).textContent).toContain('Unknown tool');
    expect(rows(fixture)).toHaveLength(1);
    expect(element(fixture).querySelector('[data-terminal-approval-command]')).toBeNull();
    expect(element(fixture).querySelector('[data-terminal-approval-arguments]')).toBeNull();
  });

  it('renders the description, reason and command rows only when their value exists', () => {
    const fixture = mount({ payload: { toolName: 'shell.exec' } });
    expect(rows(fixture)).toHaveLength(1);
    expect(card(fixture).textContent).toContain('shell.exec');

    fixture.componentRef.setInput('payload', { toolName: 'shell.exec', toolDescription: 'Run a shell command' });
    fixture.detectChanges();
    expect(rows(fixture)).toHaveLength(2);
    expect(card(fixture).textContent).toContain('Run a shell command');

    fixture.componentRef.setInput('payload', { toolName: 'shell.exec', arguments: { command: 'ls' } });
    fixture.detectChanges();
    expect(rows(fixture)).toHaveLength(1);
    expect(element(fixture).querySelector('[data-terminal-approval-command]')?.textContent?.trim()).toBe('$ ls');
    expect(element(fixture).querySelector('[data-terminal-approval-arguments]')).not.toBeNull();

    fixture.componentRef.setInput('payload', { toolName: 'shell.exec', arguments: {} });
    fixture.detectChanges();
    expect(rows(fixture)).toHaveLength(1);
    expect(element(fixture).querySelector('[data-terminal-approval-arguments]')).toBeNull();
  });

  it('lets the host reason override the payload reason', () => {
    const fixture = mount({ payload: PAYLOAD, reason: 'Host supplied reason' });

    expect(card(fixture).textContent).toContain('Host supplied reason');
    expect(card(fixture).textContent).not.toContain('Command execution requires approval');
  });

  it('renders the numbered rows without choices: Allow, Always allow, Deny, free text', () => {
    const fixture = mount({ payload: PAYLOAD });
    const labels = options(fixture).map((row) =>
      row.querySelector(`.${terminalApprovalTheme.optionLabel.split(' ')[0]}`)?.textContent?.trim()
    );

    expect(labels).toEqual(['Allow', 'Always allow this command', 'Deny']);
    expect(options(fixture).map((row) => row.querySelector('[aria-hidden="true"]')?.textContent?.trim())).toEqual([
      '1.',
      '2.',
      '3.',
    ]);
    expect(insteadRow(fixture).querySelector('[aria-hidden="true"]')?.textContent?.trim()).toBe('4.');
    expect(insteadInput(fixture).placeholder).toBe('Tell the model what to do instead…');
    expect(element(fixture).querySelector('[data-terminal-approval-choices]')).toBeNull();
    expect(element(fixture).querySelector('ngx-decaf-dropdown')).toBeNull();
  });

  it('renders the "Allow and switch to" row with the choices dropdown when choices exist', () => {
    const fixture = mount({ payload: { ...PAYLOAD, choices: CHOICES } });

    expect(options(fixture)).toHaveLength(4);
    expect(options(fixture)[2].textContent).toContain('Allow and switch to');
    expect(options(fixture).map((row) => row.querySelector('[aria-hidden="true"]')?.textContent?.trim())).toEqual([
      '1.',
      '2.',
      '3.',
      '4.',
    ]);
    expect(insteadRow(fixture).querySelector('[aria-hidden="true"]')?.textContent?.trim()).toBe('5.');
    expect(element(fixture).querySelector('ngx-decaf-dropdown')).not.toBeNull();
    expect(choicesTrigger(fixture).textContent).toContain('Auto edit');
    expect(choicesTrigger(fixture).getAttribute('aria-haspopup')).toBe('menu');
    expect(choicesTrigger(fixture).getAttribute('aria-expanded')).toBe('false');
    expect(choicesItems(fixture)).toHaveLength(0);
  });

  it('opens the choices menu without selecting nothing else, then picks a choice and selects its row', () => {
    const fixture = mount({ payload: { ...PAYLOAD, choices: CHOICES, defaultChoice: 'plan' } });
    expect(choicesTrigger(fixture).textContent).toContain('Plan mode');

    choicesTrigger(fixture).click();
    fixture.detectChanges();
    expect(choicesTrigger(fixture).getAttribute('aria-expanded')).toBe('true');
    expect(fixture.componentInstance.choice()).toBe('choices');
    expect(choicesItems(fixture).map((item) => item.getAttribute('aria-checked'))).toEqual([
      'false',
      'true',
      'false',
      'false',
    ]);

    choicesItems(fixture)[2].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedChoice()).toBe('yolo');
    expect(fixture.componentInstance.choicesOpen()).toBe(false);
    expect(choicesTrigger(fixture).textContent).toContain('Bypass');
    expect(options(fixture)[2].getAttribute('aria-checked')).toBe('true');
  });

  it('selects Deny by default and marks only the selected row', () => {
    const fixture = mount({ payload: PAYLOAD });
    const selected = terminalApprovalTheme.optionSelected.split(/\s+/);
    const isMarked = (row: HTMLElement): boolean => selected.every((token) => row.classList.contains(token));

    expect(options(fixture).map((row) => row.getAttribute('aria-checked'))).toEqual(['false', 'false', 'true']);
    expect(options(fixture).map(isMarked)).toEqual([false, false, true]);

    options(fixture)[1].click();
    fixture.detectChanges();
    expect(options(fixture).map((row) => row.getAttribute('aria-checked'))).toEqual(['false', 'true', 'false']);
    expect(options(fixture).map(isMarked)).toEqual([false, true, false]);
  });

  it('C12: every row is at least one control tall', () => {
    const fixture = mount({ payload: { ...PAYLOAD, choices: CHOICES } });
    const minHeight = 'min-h-(--dcf-control-height)';

    expect(terminalApprovalTheme.option.split(/\s+/)).toContain(minHeight);
    for (const row of [...options(fixture), insteadRow(fixture)]) {
      expect(row.classList.contains(minHeight)).toBe(true);
    }
  });

  it('has a single Confirm action: no Allow once, Reject or Cancel button', () => {
    const fixture = mount({ payload: PAYLOAD });
    const actions = element(fixture).querySelector('[role="group"][aria-label="Approval actions"]') as HTMLElement;

    expect(Array.from(actions.querySelectorAll('button')).map((node) => node.textContent?.trim())).toEqual(['Confirm']);
    expect(actions.classList.contains('justify-end')).toBe(true);
    for (const label of ['Allow once', 'Reject', 'Cancel']) expect(button(fixture, label)).toBeUndefined();
  });

  it('maps every choice to its decision on Confirm', () => {
    const fixture = mount({ payload: { ...PAYLOAD, choices: CHOICES } });
    const decisions: TerminalApprovalDecision[] = [];
    fixture.componentInstance.decideEvent.subscribe((decision) => decisions.push(decision));

    confirmButton(fixture).click();
    options(fixture)[0].click();
    confirmButton(fixture).click();
    options(fixture)[1].click();
    confirmButton(fixture).click();
    choicesTrigger(fixture).click();
    fixture.detectChanges();
    choicesItems(fixture)[3].click();
    fixture.detectChanges();
    confirmButton(fixture).click();
    insteadRow(fixture).click();
    type(insteadInput(fixture), '  use pnpm  ');
    confirmButton(fixture).click();

    expect(decisions).toEqual([
      { approved: false },
      { approved: true },
      { approved: true, always: true },
      { approved: true, choice: 'lock' },
      { approved: false, instead: 'use pnpm' },
    ]);
  });

  it('emits a plain deny when the free-text row is selected but blank', () => {
    const fixture = mount({ payload: PAYLOAD });
    const decisions: TerminalApprovalDecision[] = [];
    fixture.componentInstance.decideEvent.subscribe((decision) => decisions.push(decision));

    type(insteadInput(fixture), '   ');
    expect(fixture.componentInstance.choice()).toBe('instead');
    confirmButton(fixture).click();

    expect(decisions).toEqual([{ approved: false }]);
  });

  it('confirms with Enter on a row and on the free-text input; Space only selects', () => {
    const fixture = mount({ payload: PAYLOAD });
    const decisions: TerminalApprovalDecision[] = [];
    fixture.componentInstance.decideEvent.subscribe((decision) => decisions.push(decision));
    const key = (target: HTMLElement, name: string): void => {
      target.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
    };

    key(options(fixture)[0], ' ');
    expect(fixture.componentInstance.choice()).toBe('allow');
    expect(decisions).toEqual([]);

    key(options(fixture)[1], 'Enter');
    expect(decisions).toEqual([{ approved: true, always: true }]);

    type(insteadInput(fixture), 'other');
    key(insteadInput(fixture), 'Enter');
    expect(decisions).toEqual([
      { approved: true, always: true },
      { approved: false, instead: 'other' },
    ]);
  });

  it('moves focus between rows with the arrow keys and focuses the input on row click', () => {
    const fixture = mount({ payload: PAYLOAD });
    const press = (target: HTMLElement, key: string): void => {
      target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    };
    const [allow, always, deny] = options(fixture);

    allow.focus();
    press(allow, 'ArrowDown');
    expect(document.activeElement).toBe(always);
    press(always, 'ArrowUp');
    expect(document.activeElement).toBe(allow);
    deny.focus();
    press(deny, 'ArrowDown');
    expect(document.activeElement).toBe(insteadInput(fixture));

    deny.focus();
    insteadRow(fixture).click();
    expect(document.activeElement).toBe(insteadInput(fixture));
  });

  it('emits cancel from Escape only', () => {
    const fixture = mount({ payload: PAYLOAD });
    let cancellations = 0;
    fixture.componentInstance.cancelEvent.subscribe(() => (cancellations += 1));

    card(fixture).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(cancellations).toBe(1);
  });

  it('blocks every emission and selection while disabled', () => {
    const fixture = mount({ payload: { ...PAYLOAD, choices: CHOICES }, disabled: true });
    const decisions: TerminalApprovalDecision[] = [];
    let cancellations = 0;
    fixture.componentInstance.decideEvent.subscribe((decision) => decisions.push(decision));
    fixture.componentInstance.cancelEvent.subscribe(() => (cancellations += 1));

    options(fixture)[0].click();
    expect(fixture.componentInstance.choice()).toBe('deny');
    confirmButton(fixture).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    card(fixture).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(decisions).toEqual([]);
    expect(cancellations).toBe(0);
    expect(confirmButton(fixture).disabled).toBe(true);
    expect(choicesTrigger(fixture).disabled).toBe(true);
    expect(insteadInput(fixture).disabled).toBe(true);
  });

  it('resets the choice, free text and choice when the payload changes', () => {
    const fixture = mount({ payload: { ...PAYLOAD, choices: CHOICES, defaultChoice: 'lock' } });
    expect(fixture.componentInstance.selectedChoice()).toBe('lock');
    options(fixture)[0].click();
    type(insteadInput(fixture), 'text');

    fixture.componentRef.setInput('payload', { ...PAYLOAD, choices: CHOICES });
    fixture.detectChanges();

    expect(fixture.componentInstance.choice()).toBe('deny');
    expect(fixture.componentInstance.instead()).toBe('');
    expect(fixture.componentInstance.selectedChoice()).toBe('auto');
  });

  it('exposes the IDecafComponent surface', () => {
    const fixture = mount({ payload: PAYLOAD, className: 'caller-class' });
    const instance = fixture.componentInstance;

    expect(isSignal(instance.payload)).toBe(true);
    expect(isSignal(instance.className)).toBe(true);
    expect(isSignal(instance.uid)).toBe(true);
    expect(isSignal(instance.locale)).toBe(true);
    expect(isSignal(instance.refreshing)).toBe(true);
    expect(isSignal(instance.enableDarkMode)).toBe(true);
    expect(instance.uid()).toMatch(/^dcf-terminal-approval-/);
    expect(instance.enableDarkMode()).toBe(true);
    expect(card(fixture).classList.contains('caller-class')).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    const fixture = mount({ payload: PAYLOAD });

    mediaDark.set(true);
    fixture.detectChanges();
    expect(element(fixture).classList.contains('dcf-palette-dark')).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(element(fixture).classList.contains('dcf-palette-dark')).toBe(false);
  });

  it('theme input overrides one slot and keeps every other slot at its default', () => {
    const fixture = mount({ theme: { root: 'theme-override-root' } });
    const host = card(fixture);
    expect(host.classList.contains('theme-override-root')).toBe(true);
    expect(host.classList.contains(terminalApprovalTheme.root.split(' ')[0])).toBe(false);
    fixture.componentRef.setInput('theme', undefined);
    fixture.detectChanges();
    expect(host.classList.contains('theme-override-root')).toBe(false);
    for (const token of terminalApprovalTheme.root.split(/\s+/).filter(Boolean)) {
      expect(host.classList.contains(token), token).toBe(true);
    }
  });

  it('disableAlways hides the always row and renumbers the rows below it', () => {
    const numbers = (fixture: ComponentFixture<TerminalApprovalComponent>) =>
      [...options(fixture), insteadRow(fixture)].map((row) =>
        row.querySelector(`.${terminalApprovalTheme.number.split(' ')[0]}`)?.textContent?.trim()
      );
    const plain = mount({ payload: { ...PAYLOAD, disableAlways: true } });
    expect(options(plain)).toHaveLength(2);
    expect(element(plain).textContent).not.toContain('Always allow');
    expect(numbers(plain)).toEqual(['1.', '2.', '3.']);

    const withChoices = mount({ payload: { ...PAYLOAD, choices: CHOICES, disableAlways: true } });
    expect(numbers(withChoices)).toEqual(['1.', '2.', '3.', '4.']);

    const standard = mount({ payload: { ...PAYLOAD, choices: CHOICES } });
    expect(numbers(standard)).toEqual(['1.', '2.', '3.', '4.', '5.']);
  });

  it('choicesLabel replaces the default row-3 label and is optional', () => {
    const custom = mount({ payload: { ...PAYLOAD, choices: CHOICES, choicesLabel: 'Allow and use' } });
    expect(element(custom).textContent).toContain('Allow and use');
    expect(element(custom).textContent).not.toContain('Allow and switch to');
    const standard = mount({ payload: { ...PAYLOAD, choices: CHOICES } });
    expect(element(standard).textContent).toContain('Allow and switch to');
    const none = mount({ payload: { ...PAYLOAD, choicesLabel: 'Allow and use' } });
    expect(element(none).querySelector('[data-terminal-approval-choices]')).toBeNull();
    expect(element(none).textContent).not.toContain('Allow and use');
  });
});
