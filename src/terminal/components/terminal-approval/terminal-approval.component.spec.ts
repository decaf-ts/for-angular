import { ComponentFixture, TestBed } from '@angular/core/testing';
import { isSignal, signal, type WritableSignal } from '@angular/core';
import { NgxMediaService } from '@decaf-ts/for-angular';
import type { TerminalApprovalDecision, TerminalApprovalPayload } from '../../types';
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

function rows(fixture: ComponentFixture<TerminalApprovalComponent>): HTMLElement[] {
  return Array.from(element(fixture).querySelectorAll('[data-terminal-approval-row]')) as HTMLElement[];
}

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
      imports: [TerminalApprovalComponent],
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

  it('renders every theme slot with the payload present', () => {
    const fixture = mount({ payload: PAYLOAD });

    for (const classes of Object.values(terminalApprovalTheme)) {
      expectSlotRendered(fixture, classes);
    }

    expect(card(fixture)).not.toBeNull();
    expect(rows(fixture)).toHaveLength(5);
    expect(element(fixture).querySelector('[data-terminal-approval-command]')?.textContent?.trim()).toBe(
      'npm run test:fast'
    );
    expect(element(fixture).querySelector('[data-terminal-approval-arguments]')?.textContent?.trim()).toBe(
      JSON.stringify(PAYLOAD.arguments, null, 2)
    );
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

    fixture.componentRef.setInput('payload', {
      toolName: 'shell.exec',
      toolDescription: 'Run a shell command',
    });
    fixture.detectChanges();
    expect(rows(fixture)).toHaveLength(2);
    expect(card(fixture).textContent).toContain('Run a shell command');

    fixture.componentRef.setInput('payload', { toolName: 'shell.exec', arguments: { command: 'ls' } });
    fixture.detectChanges();
    expect(rows(fixture)).toHaveLength(3);
    expect(element(fixture).querySelector('[data-terminal-approval-command]')?.textContent?.trim()).toBe('ls');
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

  it('emits the allow decision exactly once', () => {
    const fixture = mount({ payload: PAYLOAD });
    const decisions: TerminalApprovalDecision[] = [];
    fixture.componentInstance.decideEvent.subscribe((decision) => decisions.push(decision));

    button(fixture, 'Allow once').click();

    expect(decisions).toEqual([{ approved: true }]);
  });

  it('emits the reject decision exactly once', () => {
    const fixture = mount({ payload: PAYLOAD });
    const decisions: TerminalApprovalDecision[] = [];
    fixture.componentInstance.decideEvent.subscribe((decision) => decisions.push(decision));

    button(fixture, 'Reject').click();

    expect(decisions).toEqual([{ approved: false }]);
  });

  it('emits cancel once from the button and once from Escape', () => {
    const fixture = mount({ payload: PAYLOAD });
    let cancellations = 0;
    fixture.componentInstance.cancelEvent.subscribe(() => (cancellations += 1));

    button(fixture, 'Cancel').click();
    expect(cancellations).toBe(1);

    card(fixture).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(cancellations).toBe(2);
  });

  it('blocks every emission while disabled', () => {
    const fixture = mount({ payload: PAYLOAD, disabled: true });
    const decisions: TerminalApprovalDecision[] = [];
    let cancellations = 0;
    fixture.componentInstance.decideEvent.subscribe((decision) => decisions.push(decision));
    fixture.componentInstance.cancelEvent.subscribe(() => (cancellations += 1));

    for (const label of ['Reject', 'Allow once', 'Cancel']) {
      button(fixture, label).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
    card(fixture).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(decisions).toEqual([]);
    expect(cancellations).toBe(0);
    expect(button(fixture, 'Allow once').disabled).toBe(true);
  });

  it('C12: sizes the decision buttons from --dcf-control-height', () => {
    const fixture = mount({ payload: PAYLOAD });
    for (const label of ['Reject', 'Allow once', 'Cancel']) {
      expect(button(fixture, label).classList.contains('h-(--dcf-control-height)')).toBe(true);
    }
  });

  it('C14: sets the chip and term micro labels on the smallest derived scale step', () => {
    const fixture = mount({ payload: PAYLOAD });
    expect(terminalApprovalTheme.chip).toContain('text-xs');
    expect(terminalApprovalTheme.chip).not.toContain('text-[11px]');
    expect(terminalApprovalTheme.term).toContain('text-xs');
    expect(terminalApprovalTheme.term).not.toContain('text-[11px]');
    expectSlotRendered(fixture, terminalApprovalTheme.chip);
    expectSlotRendered(fixture, terminalApprovalTheme.term);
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
});
