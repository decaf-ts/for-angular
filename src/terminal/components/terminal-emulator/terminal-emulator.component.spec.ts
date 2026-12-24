/**
 * @module terminal/components/terminal-emulator/terminal-emulator.component.spec
 * @description Regression tests for TICKET-21-12-2026-04 — the terminal emulator public contract.
 * @summary Proves the lazy xterm load through the local stub, `write()`/`reset(snapshot)` with
 * pre-ready buffering, the `dataEvent` typed heuristic, clamped/deduplicated `resizeEvent`,
 * `writable` gating, accessible name, Tab/Shift+Tab keyboard exit, the inert unavailable fallback,
 * the theme slots and dark reaction, WCAG axe checks, and the palette/cursor/IME helpers.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { isSignal, signal, type WritableSignal } from '@angular/core';
import { NgxMediaService } from '@decaf-ts/for-angular';
import type { Terminal as XtermTerminal } from '@xterm/xterm';
import axe from 'axe-core';
import { vi } from 'vitest';
import { TerminalEmulatorComponent } from '@decaf-ts/for-angular/terminal';
import type { TerminalEmulatorDataEvent, TerminalEmulatorResizeEvent } from '@decaf-ts/for-angular/terminal';
import { observeTerminalCursor } from './terminal-cursor';
import { observeImeCommits } from './terminal-ime';
import { TerminalTheme } from './terminal-theme';
import { TERMINAL_FONT_STACK, terminalEmulatorTheme } from './theme';
import { FitAddon, Terminal } from './testing/xterm.stub';

/** Asserts that the mounted host has no WCAG A/AA axe violation; jsdom cannot compute colours, so contrast is off. */
async function expectNoAxeViolations(host: HTMLElement): Promise<void> {
  const attached = !document.body.contains(host);
  if (attached) document.body.appendChild(host);
  try {
    const results = await axe.run(host, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(results.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map((node) => node.target) }))).toEqual([]);
  } finally {
    if (attached) host.remove();
  }
}

// `@xterm/xterm` and `@xterm/addon-fit` are optional peer packages: the specs swap both for the
// local stub with the same contract instead of rendering a real emulator.
vi.mock('@xterm/xterm', async () => await import('./testing/xterm.stub'));
vi.mock('@xterm/addon-fit', async () => await import('./testing/xterm.stub'));

let mediaDark: WritableSignal<boolean>;

/** ResizeObserver double that exposes its callback so specs trigger fits by hand. */
class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];
  disconnected = false;

  constructor(private readonly callback: ResizeObserverCallback) {
    FakeResizeObserver.instances.push(this);
  }

  observe(): void {
    // jsdom has no layout; the spec triggers fits explicitly
  }

  unobserve(): void {
    // nothing to release
  }

  disconnect(): void {
    this.disconnected = true;
  }

  trigger(): void {
    this.callback([], this as unknown as ResizeObserver);
  }
}

function root(fixture: ComponentFixture<TerminalEmulatorComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function screenOf(fixture: ComponentFixture<TerminalEmulatorComponent>): HTMLElement {
  return root(fixture).querySelector('[data-terminal-emulator-screen]') as HTMLElement;
}

function expectSlotRendered(fixture: ComponentFixture<TerminalEmulatorComponent>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(root(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<TerminalEmulatorComponent> {
  const fixture = TestBed.createComponent(TerminalEmulatorComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

async function mountReady(inputs: Record<string, unknown> = {}): Promise<{
  fixture: ComponentFixture<TerminalEmulatorComponent>;
  terminal: Terminal;
  fit: FitAddon;
  screen: HTMLElement;
}> {
  const fixture = mount(inputs);
  await vi.waitFor(() => {
    fixture.detectChanges();
    expect(Terminal.instances.length).toBe(1);
    expect(Terminal.instances[0].openedWith).not.toBeNull();
  });
  return { fixture, terminal: Terminal.instances[0], fit: FitAddon.instances[0], screen: screenOf(fixture) };
}

/** Casts the stub terminal to the xterm type the helpers accept. */
function asXterm(terminal: Terminal): XtermTerminal {
  return terminal as unknown as XtermTerminal;
}

function setScreenSize(screen: HTMLElement, width: number, height: number): void {
  Object.defineProperty(screen, 'clientWidth', { value: width, configurable: true });
  Object.defineProperty(screen, 'clientHeight', { value: height, configurable: true });
}

describe('TerminalEmulatorComponent', () => {
  beforeEach(() => {
    mediaDark = signal(false);
    Terminal.instances = [];
    FitAddon.instances = [];
    FakeResizeObserver.instances = [];
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    TestBed.configureTestingModule({
      imports: [TerminalEmulatorComponent],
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
    vi.unstubAllGlobals();
    TestBed.resetTestingModule();
  });

  it('renders every theme slot through the DOM and covers the theme interface', async () => {
    const { fixture } = await mountReady();
    expectSlotRendered(fixture, terminalEmulatorTheme.root);
    expectSlotRendered(fixture, terminalEmulatorTheme.screen);
    expect(['root', 'screen', 'unavailable'].sort()).toEqual(Object.keys(terminalEmulatorTheme).sort());
    expect(root(fixture).querySelector('[data-terminal-emulator]')).not.toBeNull();
    expect(root(fixture).querySelector('[data-terminal-emulator-screen]')).not.toBeNull();
  });

  it('exposes the IDecafComponent surface and follows the media dark palette', async () => {
    const { fixture, terminal, screen } = await mountReady({ className: 'caller-class' });
    const instance = fixture.componentInstance;

    expect(isSignal(instance.writable)).toBe(true);
    expect(isSignal(instance.scrollback)).toBe(true);
    expect(isSignal(instance.maxCols)).toBe(true);
    expect(isSignal(instance.maxRows)).toBe(true);
    expect(isSignal(instance.ariaLabel)).toBe(true);
    expect(isSignal(instance.fontFamily)).toBe(true);
    expect(isSignal(instance.fontSize)).toBe(true);
    expect(isSignal(instance.className)).toBe(true);
    expect(isSignal(instance.uid)).toBe(true);
    expect(isSignal(instance.locale)).toBe(true);
    expect(isSignal(instance.refreshing)).toBe(true);
    expect(isSignal(instance.enableDarkMode)).toBe(true);
    expect(instance.uid()).toMatch(/^dcf-terminal-emulator-/);
    expect(instance.enableDarkMode()).toBe(true);
    expect(root(fixture).querySelector('[data-terminal-emulator]')?.classList.contains('caller-class')).toBe(true);
    expect(root(fixture).classList.contains('dcf-palette-dark')).toBe(false);

    screen.style.backgroundColor = 'rgb(10, 20, 30)';
    mediaDark.set(true);
    fixture.detectChanges();
    expect(root(fixture).classList.contains('dcf-palette-dark')).toBe(true);
    expect(terminal.options.theme?.background).toBe('rgb(10, 20, 30)');

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(root(fixture).classList.contains('dcf-palette-dark')).toBe(false);
  });

  it('loads xterm lazily, opens it on the screen node and configures the emulator', async () => {
    const { terminal, fit, screen } = await mountReady();

    expect(terminal.openedWith).toBe(screen);
    expect(terminal.addons).toEqual([fit]);
    expect(terminal.options.minimumContrastRatio).toBe(4.5);
    expect(terminal.options.cursorBlink).toBe(true);
    expect(terminal.options.scrollback).toBe(1000);
    expect(terminal.options.disableStdin).toBe(false);
    expect(terminal.options.fontFamily).toBe(TERMINAL_FONT_STACK);
    expect(terminal.focused).toBe(1);
    expect(terminal.textarea?.getAttribute('aria-label')).toBe('Terminal');
  });

  it('releases Tab and Shift+Tab to the browser and keeps every other key for xterm', async () => {
    const { terminal } = await mountReady();

    expect(terminal.keyHandler).not.toBeNull();
    expect(terminal.keyHandler?.(new KeyboardEvent('keydown', { key: 'Tab' }))).toBe(false);
    expect(terminal.keyHandler?.(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true }))).toBe(false);
    expect(terminal.keyHandler?.(new KeyboardEvent('keydown', { key: 'a' }))).toBe(true);
    expect(terminal.keyHandler?.(new KeyboardEvent('keydown', { key: 'Escape' }))).toBe(true);
  });

  it('applies the font, scrollback and accessible-name inputs and clamps negative scrollback', async () => {
    const { fixture, terminal } = await mountReady({
      fontFamily: 'Fira Code',
      fontSize: 15,
      scrollback: -5,
      ariaLabel: 'Build shell',
    });

    expect(terminal.options.fontFamily).toBe('Fira Code');
    expect(terminal.options.fontSize).toBe(15);
    expect(terminal.options.scrollback).toBe(0);
    expect(terminal.textarea?.getAttribute('aria-label')).toBe('Build shell');

    fixture.componentRef.setInput('ariaLabel', '');
    fixture.componentRef.setInput('fontFamily', '');
    fixture.detectChanges();
    expect(terminal.textarea?.getAttribute('aria-label')).toBe('Terminal');
    expect(terminal.options.fontFamily).toBe(TERMINAL_FONT_STACK);
  });

  it('disables stdin and skips focus when writable is false, and re-enables stdin when it turns true', async () => {
    const { fixture, terminal } = await mountReady({ writable: false });

    expect(terminal.options.disableStdin).toBe(true);
    expect(terminal.focused).toBe(0);

    fixture.componentRef.setInput('writable', true);
    fixture.detectChanges();
    expect(terminal.options.disableStdin).toBe(false);
  });

  it('writes streamed output once the emulator is open', async () => {
    const { fixture, terminal } = await mountReady();

    fixture.componentInstance.write('hello');
    expect(terminal.writes).toEqual(['hello']);
  });

  it('buffers write and reset calls made before xterm loads and flushes them in call order', async () => {
    const fixture = mount();
    const instance = fixture.componentInstance;
    expect(Terminal.instances.length).toBe(0);

    instance.write('first');
    instance.reset({ screen: 'snapshot-screen', cols: 100, rows: 30 });
    instance.write('second');

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(Terminal.instances.length).toBe(1);
      expect(Terminal.instances[0].openedWith).not.toBeNull();
    });
    const terminal = Terminal.instances[0];
    expect(terminal.calls).toEqual([
      { type: 'write', data: 'first' },
      { type: 'reset' },
      { type: 'resize', cols: 100, rows: 30 },
      { type: 'write', data: 'snapshot-screen' },
      { type: 'write', data: 'second' },
    ]);
  });

  it('resets the screen and restores the snapshot size and screen when given', async () => {
    const { fixture, terminal } = await mountReady();
    terminal.calls.length = 0;

    fixture.componentInstance.reset({ screen: 'restored', cols: 90, rows: 25 });
    expect(terminal.calls).toEqual([
      { type: 'reset' },
      { type: 'resize', cols: 90, rows: 25 },
      { type: 'write', data: 'restored' },
    ]);

    terminal.calls.length = 0;
    fixture.componentInstance.reset();
    expect(terminal.calls).toEqual([{ type: 'reset' }]);
  });

  it('disposes the emulator on destroy and ignores calls made after it', async () => {
    const { fixture, terminal } = await mountReady();

    fixture.destroy();
    expect(terminal.disposed).toBe(true);
    expect(FakeResizeObserver.instances[0]?.disconnected).toBe(true);
    expect(() => {
      fixture.componentInstance.write('late');
      fixture.componentInstance.reset({ screen: 'late', cols: 80, rows: 24 });
    }).not.toThrow();
    expect(terminal.writes).toEqual([]);
    expect(terminal.calls).toEqual([]);
  });

  it('emits dataEvent with the 250 ms typed heuristic and filters focus reports', async () => {
    const { fixture, terminal, screen } = await mountReady();
    const events: TerminalEmulatorDataEvent[] = [];
    fixture.componentInstance.dataEvent.subscribe((event) => events.push(event));
    const now = vi.spyOn(performance, 'now').mockReturnValue(1000);

    terminal.emitData('ls\r');
    expect(events.at(-1)).toEqual({ data: 'ls\r', typed: false });

    now.mockReturnValue(1100);
    screen.dispatchEvent(new KeyboardEvent('keydown'));
    now.mockReturnValue(1150);
    terminal.emitData('a');
    expect(events.at(-1)).toEqual({ data: 'a', typed: true });

    now.mockReturnValue(1200);
    terminal.emitData('\x1b[I');
    expect(events.at(-1)).toEqual({ data: '\x1b[I', typed: false });

    now.mockReturnValue(1400);
    terminal.emitData('b');
    expect(events.at(-1)).toEqual({ data: 'b', typed: false });
    now.mockRestore();
  });

  it('emits resizeEvent clamped to the limits, deduplicated, and ignores grids below the minimum', async () => {
    const { fixture, terminal, fit, screen } = await mountReady({ maxCols: 140, maxRows: 40 });
    setScreenSize(screen, 800, 400);
    const events: TerminalEmulatorResizeEvent[] = [];
    fixture.componentInstance.resizeEvent.subscribe((event) => events.push(event));

    fit.dimensions = { cols: 160, rows: 50 };
    FakeResizeObserver.instances[0].trigger();
    expect(events).toEqual([{ cols: 140, rows: 40 }]);
    expect(terminal.calls.at(-1)).toEqual({ type: 'resize', cols: 140, rows: 40 });

    FakeResizeObserver.instances[0].trigger();
    expect(events).toEqual([{ cols: 140, rows: 40 }]);

    fit.dimensions = { cols: 100, rows: 30 };
    FakeResizeObserver.instances[0].trigger();
    expect(events).toEqual([
      { cols: 140, rows: 40 },
      { cols: 100, rows: 30 },
    ]);

    fit.dimensions = { cols: 1, rows: 0 };
    FakeResizeObserver.instances[0].trigger();
    expect(events).toHaveLength(2);
  });

  it('fits the grid and emits resizeEvent in read-only mode (writable false)', async () => {
    const { fixture, terminal, fit, screen } = await mountReady({ writable: false });
    setScreenSize(screen, 768, 288);
    const events: TerminalEmulatorResizeEvent[] = [];
    fixture.componentInstance.resizeEvent.subscribe((event) => events.push(event));

    fit.dimensions = { cols: 120, rows: 32 };
    FakeResizeObserver.instances[0].trigger();

    expect(terminal.options.disableStdin).toBe(true);
    expect(terminal.focused).toBe(0);
    expect(events).toEqual([{ cols: 120, rows: 32 }]);
    expect(terminal.calls.at(-1)).toEqual({ type: 'resize', cols: 120, rows: 32 });

    // Turning writable back off after an interactive mount keeps the grid fitted too.
    fixture.componentRef.setInput('writable', true);
    fixture.detectChanges();
    fit.dimensions = { cols: 100, rows: 28 };
    FakeResizeObserver.instances[0].trigger();
    fixture.componentRef.setInput('writable', false);
    fixture.detectChanges();
    fit.dimensions = { cols: 90, rows: 26 };
    FakeResizeObserver.instances[0].trigger();
    expect(events).toEqual([
      { cols: 120, rows: 32 },
      { cols: 100, rows: 28 },
      { cols: 90, rows: 26 },
    ]);
  });

  it('stays inert with the translated unavailable copy when the xterm import fails', async () => {
    const fixture = TestBed.createComponent(TerminalEmulatorComponent);
    const instance = fixture.componentInstance;
    const importSpy = vi
      .spyOn(instance as unknown as { importXterm(): Promise<unknown> }, 'importXterm')
      .mockRejectedValue(new Error('xterm is not installed'));

    fixture.detectChanges();
    instance.write('buffered then dropped');
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(instance.unavailable()).toBe(true);
    });

    expect(importSpy).toHaveBeenCalledTimes(1);
    const message = root(fixture).querySelector('[data-terminal-emulator-unavailable]');
    expect(message?.getAttribute('role')).toBe('status');
    expect(message?.textContent).toContain('Terminal emulator unavailable.');
    expect(root(fixture).querySelector('.xterm-helper-textarea')).toBeNull();
    expect(Terminal.instances).toHaveLength(0);
    expectSlotRendered(fixture, terminalEmulatorTheme.unavailable);
    expect(() => {
      instance.write('ignored');
      instance.reset({ screen: 'ignored', cols: 80, rows: 24 });
    }).not.toThrow();
    importSpy.mockRestore();
  });

  it('passes axe WCAG A/AA checks in light and dark palettes and keeps no focusable aria-hidden element', async () => {
    const { fixture } = await mountReady({ ariaLabel: 'Build shell' });

    await expectNoAxeViolations(root(fixture));
    expect(root(fixture).querySelector('textarea')?.getAttribute('aria-label')).toBe('Build shell');

    mediaDark.set(true);
    fixture.detectChanges();
    await expectNoAxeViolations(root(fixture));

    const focusableHidden = Array.from(root(fixture).querySelectorAll('[aria-hidden="true"]')).filter(
      (element) =>
        element.hasAttribute('tabindex') || ['A', 'BUTTON', 'INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName)
    );
    expect(focusableHidden).toEqual([]);
  });
});

describe('TerminalTheme', () => {
  it('applies base defaults and layers OSC 4/10/12 overrides without dropping application entries', () => {
    const terminal = new Terminal();
    const palette = new TerminalTheme(asXterm(terminal));
    palette.update('rgb(1, 2, 3)', 'rgb(250, 250, 250)');
    expect(terminal.options.theme).toMatchObject({
      background: 'rgb(1, 2, 3)',
      foreground: 'rgb(250, 250, 250)',
      cursor: 'rgb(250, 250, 250)',
      cursorAccent: 'rgb(1, 2, 3)',
      selectionBackground: 'rgb(250, 250, 250)',
      selectionForeground: 'rgb(1, 2, 3)',
      selectionInactiveBackground: 'rgb(250, 250, 250)',
    });

    terminal.triggerOsc(4, '1;rgb:ff/00/00;200;#102030');
    terminal.triggerOsc(104, '250');
    expect(terminal.options.theme?.red).toBe('#ff0000');
    expect(terminal.options.theme?.extendedAnsi?.[200 - 16]).toBe('#102030');
    expect(terminal.options.theme?.background).toBe('rgb(1, 2, 3)');

    terminal.triggerOsc(12, 'rgb:00/80/ff');
    terminal.triggerOsc(111, '');
    expect(terminal.options.theme?.cursor).toBe('#0080ff');
    expect(palette.cursor).toBe('#0080ff');

    terminal.triggerOsc(104, '');
    expect(terminal.options.theme?.red).toBeUndefined();
    terminal.triggerOsc(112, '');
    expect(palette.cursor).toBe('rgb(250, 250, 250)');
    palette.dispose();
  });
});

describe('observeTerminalCursor', () => {
  it('writes contrast-aware cursor custom properties on render and restores the cursor class', () => {
    const terminal = new Terminal();
    const node = document.createElement('div');
    const scrollable = document.createElement('div');
    scrollable.className = 'xterm-scrollable-element';
    scrollable.style.backgroundColor = 'rgb(0, 0, 0)';
    const cursor = document.createElement('span');
    cursor.className = 'xterm-cursor';
    cursor.style.color = 'rgb(255, 255, 255)';
    cursor.style.backgroundColor = 'rgb(0, 0, 0)';
    node.append(scrollable, cursor);
    document.body.appendChild(node);

    const disposable = observeTerminalCursor(asXterm(terminal), node, () => 'rgb(255, 255, 0)');
    terminal.emitRender();
    expect(cursor.classList.contains('xterm-cursor')).toBe(true);
    expect(node.style.getPropertyValue('--terminal-cursor')).toBe('rgb(255, 255, 0)');
    expect(node.style.getPropertyValue('--terminal-cursor-accent')).toBe('#000000');
    expect(node.style.getPropertyValue('--terminal-cursor-cell-background')).toBe('rgb(0, 0, 0)');
    expect(node.style.getPropertyValue('--terminal-cursor-cell-foreground')).toBe('rgb(255, 255, 255)');

    disposable.dispose();
    node.remove();
  });
});

describe('observeImeCommits', () => {
  function compositionKey(): KeyboardEvent {
    const event = new KeyboardEvent('keydown');
    Object.defineProperty(event, 'keyCode', { value: 229 });
    return event;
  }

  it('forwards an IME commit that the emulator did not send', () => {
    vi.useFakeTimers();
    try {
      const terminal = new Terminal();
      const container = document.createElement('div');
      const disposable = observeImeCommits(asXterm(terminal), container);

      container.dispatchEvent(compositionKey());
      container.dispatchEvent(new InputEvent('input', { data: 'あ', inputType: 'insertText' }));
      vi.runAllTimers();

      expect(terminal.inputs).toEqual([{ text: 'あ', wasUserInput: true }]);
      disposable.dispose();
    } finally {
      vi.useRealTimers();
    }
  });

  it('does not repeat text the emulator already delivered after the composition key', () => {
    vi.useFakeTimers();
    try {
      const terminal = new Terminal();
      const container = document.createElement('div');
      const disposable = observeImeCommits(asXterm(terminal), container);

      container.dispatchEvent(compositionKey());
      container.dispatchEvent(new InputEvent('input', { data: 'あ', inputType: 'insertText' }));
      terminal.emitData('あ');
      vi.runAllTimers();

      expect(terminal.inputs).toEqual([]);
      disposable.dispose();
    } finally {
      vi.useRealTimers();
    }
  });

  it('ignores commits that do not follow a composition key', () => {
    vi.useFakeTimers();
    try {
      const terminal = new Terminal();
      const container = document.createElement('div');
      const disposable = observeImeCommits(asXterm(terminal), container);

      container.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
      container.dispatchEvent(new InputEvent('input', { data: 'a', inputType: 'insertText' }));
      vi.runAllTimers();

      expect(terminal.inputs).toEqual([]);
      disposable.dispose();
    } finally {
      vi.useRealTimers();
    }
  });
});
