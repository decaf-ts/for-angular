import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  PendingTasks,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { AgentTranslateFallbackPipe } from '@decaf-ts/for-angular';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { FitAddon } from '@xterm/addon-fit';
import type { IDisposable, Terminal } from '@xterm/xterm';
import type { TerminalEmulatorDataEvent, TerminalEmulatorResizeEvent, TerminalEmulatorSnapshot } from '../../types';
import { observeTerminalCursor } from './terminal-cursor';
import { observeImeCommits } from './terminal-ime';
import { TerminalTheme } from './terminal-theme';
import {
  DEFAULT_FONT_SIZE,
  FOCUS_REPORTS,
  INPUT_GESTURES,
  TERMINAL_FONT_STACK,
  TERMINAL_LABEL_FALLBACK,
  TERMINAL_LABEL_KEY,
  TYPED_INPUT_WINDOW_MS,
  terminalEmulatorTheme,
} from './theme';
import type { ITerminalEmulatorInputState, ITerminalEmulatorTheme, TerminalEmulatorCall } from './theme';

type TerminalConstructor = typeof import('@xterm/xterm').Terminal;
type FitAddonConstructor = typeof import('@xterm/addon-fit').FitAddon;

/** Resolved xterm modules returned by the lazy import. */
interface ILoadedXterm {
  readonly Terminal: TerminalConstructor;
  readonly FitAddon: FitAddonConstructor;
}

/**
 * @description Interactive terminal emulator rendered with xterm
 * @summary Thin Angular adapter over xterm: output and state arrive through inputs and the
 * `write`/`reset` methods, typed data and grid size changes leave through `dataEvent` and
 * `resizeEvent`; the host wires them to its PTY transport. `@xterm/xterm` and `@xterm/addon-fit`
 * are required by consumers of the `/terminal` entry (optional peers at package level so other
 * entries do not need them) and loaded lazily on first render (only type imports are static); a
 * failed runtime import never throws and leaves the host inert with the translated
 * `agent.terminal.emulator.unavailable` copy. The palette, cursor contrast and IME commit behavior
 * live in their own helper files; every visual class comes from {@link terminalEmulatorTheme} and
 * the host palette follows {@link NgxMediaService}.
 * @class TerminalEmulatorComponent
 * @category Terminal
 * @example
 * ```html
 * <ngx-decaf-terminal-emulator
 *   #terminal
 *   [writable]="writable()"
 *   [maxCols]="120"
 *   (dataEvent)="sendInput($event)"
 *   (resizeEvent)="resizePty($event)"
 * />
 * ```
 * ```ts
 * terminal.write(streamChunk);
 * terminal.reset({ screen: snapshot, cols: 120, rows: 40 });
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-terminal-emulator',
  templateUrl: './terminal-emulator.component.html',
  styleUrl: './terminal-emulator.component.scss',
  imports: [AgentTranslateFallbackPipe],
  standalone: true,
  // xterm renders its DOM outside Angular templates, so emulated encapsulation would scope the
  // vendor CSS away from `.xterm*` nodes. None keeps xterm.css global; the stylesheet scopes its
  // own rules by the component tag and the `data-terminal-emulator*` attributes.
  encapsulation: ViewEncapsulation.None,
})
export class TerminalEmulatorComponent implements IDecafComponent, AfterViewInit, OnDestroy {
  /** Theme slots of the terminal emulator. */
  readonly theme: ITerminalEmulatorTheme = terminalEmulatorTheme;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly translate = inject(TranslateService, { optional: true });
  private readonly pendingTasks = inject(PendingTasks);
  private readonly screen = viewChild<ElementRef<HTMLElement>>('screen');

  /** Whether the user may type into the terminal; false disables stdin and skips focus. */
  readonly writable = input(true);

  /** Scrollback line limit passed to xterm; clamped to zero when negative. */
  readonly scrollback = input(1000);

  /** Maximum columns the fitted grid is clamped to; omitted when undefined. */
  readonly maxCols = input<number | undefined>(undefined);

  /** Maximum rows the fitted grid is clamped to; omitted when undefined. */
  readonly maxRows = input<number | undefined>(undefined);

  /** Explicit accessible name of the terminal textarea; empty uses the translated fallback. */
  readonly ariaLabel = input('');

  /** Explicit monospaced font family; empty uses the screen node's computed font. */
  readonly fontFamily = input('');

  /** Explicit font size in pixels; undefined uses the screen node's computed font size. */
  readonly fontSize = input<number | undefined>(undefined);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');

  /** Unique component instance id. */
  readonly uid = input(`dcf-terminal-emulator-${generateRandomValue()}`);

  /** Application locale; re-resolves the accessible name fallback. */
  readonly locale = model('');

  /** Whether the component is refreshing. */
  readonly refreshing = model(false);

  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Emits user input data together with the typed heuristic flag. */
  readonly dataEvent = output<TerminalEmulatorDataEvent>();

  /** Emits the fitted grid size whenever it actually changes. */
  readonly resizeEvent = output<TerminalEmulatorResizeEvent>();

  /** Whether xterm could not be loaded; the host stays inert and shows the unavailable copy. */
  readonly unavailable = signal(false);

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  private terminal?: Terminal;
  private fit?: FitAddon;
  private palette?: TerminalTheme;
  private cursorObserver?: IDisposable;
  private imeObserver?: IDisposable;
  private inputSubscription?: IDisposable;
  private resizeObserver?: ResizeObserver;
  private loadPromise: Promise<ILoadedXterm | null> | null = null;
  private readonly pendingCalls: TerminalEmulatorCall[] = [];
  private destroyed = false;
  private gestureAt = Number.NEGATIVE_INFINITY;
  private lastMaxCols: number | undefined;
  private lastMaxRows: number | undefined;

  private readonly handleGesture = (): void => {
    this.gestureAt = performance.now();
  };

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => {
        this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark);
        this.refreshPalette();
      });
    });

    effect(() => {
      const writable = this.writable();
      untracked(() => this.applyWritable(writable));
    });

    effect(() => {
      const state: ITerminalEmulatorInputState = {
        fontFamily: this.fontFamily(),
        fontSize: this.fontSize(),
        scrollback: this.scrollback(),
        ariaLabel: this.ariaLabel(),
        locale: this.locale(),
      };
      const maxCols = this.maxCols();
      const maxRows = this.maxRows();
      untracked(() => this.applyInputs(state, maxCols, maxRows));
    });
  }

  /**
   * @description Loads xterm lazily and opens the emulator on the screen node
   * @summary Wrapped in {@link PendingTasks} so tests and SSR wait for the optional package.
   * A failed import sets {@link unavailable} and leaves the component inert.
   * @return {Promise<void>} Resolves when the load attempt settles.
   */
  async ngAfterViewInit(): Promise<void> {
    const done = this.pendingTasks.add();
    try {
      await this.openEmulator();
    } finally {
      done();
    }
  }

  /**
   * @description Tears down the emulator, observers and listeners
   * @summary Marks the instance destroyed first, so late async continuations become no-ops, then
   * disposes gesture listeners, resize observer, IME, data, cursor, palette and finally xterm.
   * Pending buffered calls are discarded.
   * @return {void}
   */
  ngOnDestroy(): void {
    this.destroyed = true;
    this.loadPromise = null;
    this.pendingCalls.length = 0;
    const node = this.screen()?.nativeElement;
    if (node) {
      for (const type of INPUT_GESTURES) node.removeEventListener(type, this.handleGesture, { capture: true });
    }
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    this.imeObserver?.dispose();
    this.imeObserver = undefined;
    this.inputSubscription?.dispose();
    this.inputSubscription = undefined;
    this.cursorObserver?.dispose();
    this.cursorObserver = undefined;
    this.palette?.dispose();
    this.palette = undefined;
    this.terminal?.dispose();
    this.terminal = undefined;
    this.fit = undefined;
  }

  /**
   * @description Append streamed terminal output
   * @summary Calls made before xterm has finished loading are buffered and flushed in call order
   * once the emulator opens; calls after destroy or with xterm unavailable are no-ops.
   * @param {string} data - Output data to write into the terminal.
   * @return {void}
   */
  write(data: string): void {
    if (this.destroyed || !data) return;
    if (this.terminal) {
      this.terminal.write(data);
      return;
    }
    if (!this.unavailable()) this.pendingCalls.push({ kind: 'write', data });
  }

  /**
   * @description Clear the screen and optionally restore a snapshot
   * @summary Clears the emulator with `reset()` and, when a snapshot is given, resizes to its
   * `cols`/`rows` and writes its `screen`. Calls before xterm is ready are buffered in call order;
   * calls after destroy or with xterm unavailable are no-ops.
   * @param {TerminalEmulatorSnapshot} [snapshot] - Screen, column and row state to restore.
   * @return {void}
   */
  reset(snapshot?: TerminalEmulatorSnapshot): void {
    if (this.destroyed) return;
    if (this.terminal) {
      this.applyReset(this.terminal, snapshot);
      return;
    }
    if (!this.unavailable()) this.pendingCalls.push({ kind: 'reset', snapshot });
  }

  private async openEmulator(): Promise<void> {
    const loaded = await this.loadXterm();
    if (this.destroyed) return;
    if (!loaded) {
      this.unavailable.set(true);
      this.pendingCalls.length = 0;
      return;
    }
    const node = this.screen()?.nativeElement;
    if (!node) return;
    const style = getComputedStyle(node);
    const xterm = new loaded.Terminal({
      minimumContrastRatio: 4.5,
      cursorBlink: true,
      fontSize: this.fontSize() ?? parseFontSize(style.fontSize),
      fontFamily: this.fontFamily() || style.fontFamily || TERMINAL_FONT_STACK,
      scrollback: normalizeScrollback(this.scrollback()),
    });
    const fit = new loaded.FitAddon();
    xterm.loadAddon(fit);
    xterm.open(node);
    const palette = new TerminalTheme(xterm);
    palette.update(style.backgroundColor, style.color);
    xterm.textarea?.setAttribute('aria-label', this.resolvedLabel());
    xterm.attachCustomKeyEventHandler((event) => event.key !== 'Tab');
    xterm.options.disableStdin = !this.writable();
    this.terminal = xterm;
    this.fit = fit;
    this.palette = palette;
    this.cursorObserver = observeTerminalCursor(xterm, node, () => palette.cursor);
    for (const type of INPUT_GESTURES)
      node.addEventListener(type, this.handleGesture, { capture: true, passive: true });
    this.inputSubscription = xterm.onData((data) => this.emitData(data));
    this.imeObserver = observeImeCommits(xterm, node);
    this.flushPendingCalls();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.fitScreen());
      this.resizeObserver.observe(node);
    }
    this.fitScreen();
    if (this.writable()) xterm.focus();
  }

  /**
   * @description Lazily imports xterm and FitAddon at most once per component lifetime
   * @summary The import promise is memoized, cleared on failure so a retry works, and cleared on
   * destroy. A rejected import resolves to `null` instead of throwing.
   * @return {Promise<ILoadedXterm | null>} The loaded modules, or `null` when unavailable.
   */
  private async loadXterm(): Promise<ILoadedXterm | null> {
    if (!this.loadPromise) {
      this.loadPromise = this.importXterm().catch(() => null);
    }
    const loaded = await this.loadPromise;
    if (!loaded) this.loadPromise = null;
    return loaded;
  }

  /**
   * @description Dynamically imports the two optional xterm packages
   * @summary Kept in its own method so test doubles can stub the import.
   * @return {Promise<ILoadedXterm>} The dynamic import promise.
   */
  private async importXterm(): Promise<ILoadedXterm> {
    const [xterm, fit] = await Promise.all([import('@xterm/xterm'), import('@xterm/addon-fit')]);
    return { Terminal: xterm.Terminal, FitAddon: fit.FitAddon };
  }

  private flushPendingCalls(): void {
    const terminal = this.terminal;
    if (!terminal) return;
    const calls = this.pendingCalls.splice(0, this.pendingCalls.length);
    for (const call of calls) {
      if (call.kind === 'write') terminal.write(call.data);
      else this.applyReset(terminal, call.snapshot);
    }
  }

  private applyReset(terminal: Terminal, snapshot?: TerminalEmulatorSnapshot): void {
    terminal.reset();
    if (!snapshot) return;
    if (snapshot.cols > 0 && snapshot.rows > 0) terminal.resize(Math.floor(snapshot.cols), Math.floor(snapshot.rows));
    terminal.write(snapshot.screen);
  }

  private emitData(data: string): void {
    const typed = performance.now() - this.gestureAt < TYPED_INPUT_WINDOW_MS && !FOCUS_REPORTS.has(data);
    this.dataEvent.emit({ data, typed });
  }

  private applyWritable(writable: boolean): void {
    const terminal = this.terminal;
    if (!terminal) return;
    terminal.options.disableStdin = !writable;
    this.fitScreen();
  }

  private applyInputs(
    state: ITerminalEmulatorInputState,
    maxCols: number | undefined,
    maxRows: number | undefined
  ): void {
    const terminal = this.terminal;
    if (!terminal) return;
    const node = this.screen()?.nativeElement;
    const style = node ? getComputedStyle(node) : undefined;
    const fontFamily = state.fontFamily || style?.fontFamily || TERMINAL_FONT_STACK;
    const fontSize = state.fontSize ?? parseFontSize(style?.fontSize ?? '');
    const scrollback = normalizeScrollback(state.scrollback);
    let remeasure = false;
    if (terminal.options.fontFamily !== fontFamily) {
      terminal.options.fontFamily = fontFamily;
      remeasure = true;
    }
    if (terminal.options.fontSize !== fontSize) {
      terminal.options.fontSize = fontSize;
      remeasure = true;
    }
    if (terminal.options.scrollback !== scrollback) terminal.options.scrollback = scrollback;
    const label = this.resolvedLabel(state.ariaLabel);
    if (terminal.textarea && terminal.textarea.getAttribute('aria-label') !== label) {
      terminal.textarea.setAttribute('aria-label', label);
    }
    const limitsChanged = maxCols !== this.lastMaxCols || maxRows !== this.lastMaxRows;
    this.lastMaxCols = maxCols;
    this.lastMaxRows = maxRows;
    if (remeasure || limitsChanged) this.fitScreen();
  }

  private fitScreen(): void {
    const terminal = this.terminal;
    const fit = this.fit;
    const node = this.screen()?.nativeElement;
    if (!terminal || !fit || !node) return;
    // Read-only terminals still fit the container and report the grid: `writable` only disables
    // stdin and skips focus, it never freezes the geometry.
    if (node.clientWidth === 0 || node.clientHeight === 0) return;
    const dimensions = fit.proposeDimensions();
    if (!dimensions) return;
    const maxCols = normalizeLimit(this.maxCols());
    const maxRows = normalizeLimit(this.maxRows());
    const cols = maxCols === undefined ? dimensions.cols : Math.min(dimensions.cols, maxCols);
    const rows = maxRows === undefined ? dimensions.rows : Math.min(dimensions.rows, maxRows);
    if (cols < 2 || rows < 1) return;
    if (terminal.cols === cols && terminal.rows === rows) return;
    terminal.resize(cols, rows);
    this.resizeEvent.emit({ cols, rows });
  }

  private refreshPalette(): void {
    const palette = this.palette;
    const node = this.screen()?.nativeElement;
    if (!palette || !node) return;
    const style = getComputedStyle(node);
    palette.update(style.backgroundColor, style.color);
  }

  private resolvedLabel(explicit?: string): string {
    const value = explicit ?? this.ariaLabel();
    if (value) return value;
    const translated = this.translate?.instant(TERMINAL_LABEL_KEY);
    return translated && translated !== TERMINAL_LABEL_KEY ? translated : TERMINAL_LABEL_FALLBACK;
  }
}

function normalizeScrollback(value: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

function normalizeLimit(value: number | undefined): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : undefined;
}

function parseFontSize(value: string): number {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_FONT_SIZE;
}
