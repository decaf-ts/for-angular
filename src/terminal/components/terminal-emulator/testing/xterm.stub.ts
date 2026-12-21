/**
 * @module terminal/components/terminal-emulator/testing/xterm.stub
 * @description Test double of `@xterm/xterm` and `@xterm/addon-fit` for the terminal emulator
 * specs. Not exported by the entry point.
 * @summary The specs replace both optional packages with this file through `vi.mock`, drive the
 * data/render events and OSC handlers by hand, and read the recorded options, calls and writes.
 */

/** Disposable returned by the stub listeners and OSC handlers. */
export interface IStubDisposable {
  dispose(): void;
}

/** Theme bag written into `options.theme` by the palette helpers. */
export interface IStubTheme {
  foreground?: string;
  background?: string;
  cursor?: string;
  cursorAccent?: string;
  selectionBackground?: string;
  selectionForeground?: string;
  selectionInactiveBackground?: string;
  red?: string;
  extendedAnsi?: string[];
  [key: string]: string | string[] | undefined;
}

/** Options bag of the stub terminal. */
export interface IStubTerminalOptions {
  minimumContrastRatio?: number;
  cursorBlink?: boolean;
  fontSize?: number;
  fontFamily?: string;
  scrollback?: number;
  disableStdin?: boolean;
  theme?: IStubTheme;
}

/** One recorded emulator call, in call order. */
export type StubTerminalCall =
  | { type: 'write'; data: string }
  | { type: 'reset' }
  | { type: 'resize'; cols: number; rows: number }
  | { type: 'input'; text: string; wasUserInput: boolean };

/**
 * @description Stand-in for the xterm `Terminal` class
 * @summary Records every option, call and listener so specs can assert the component contract
 * without a real DOM renderer.
 * @class Terminal
 * @memberOf module:terminal/components/terminal-emulator/testing/xterm.stub
 */
export class Terminal {
  /** Every instance created, in creation order. */
  static instances: Terminal[] = [];

  /** Live terminal options (constructor options plus later mutations). */
  options: IStubTerminalOptions;
  /** Current grid columns. */
  cols = 80;
  /** Current grid rows. */
  rows = 24;
  /** Data written since the last reset. */
  writes: string[] = [];
  /** Every call in call order. */
  calls: StubTerminalCall[] = [];
  /** Text forwarded through `input()`. */
  inputs: { text: string; wasUserInput: boolean }[] = [];
  /** Host node passed to `open()`. */
  openedWith: HTMLElement | null = null;
  /** Hidden textarea created by `open()`. */
  textarea: HTMLTextAreaElement | undefined;
  /** Number of `focus()` calls. */
  focused = 0;
  /** Whether `dispose()` was called. */
  disposed = false;
  /** Addons passed to `loadAddon()`. */
  addons: unknown[] = [];
  /** Key handler registered through `attachCustomKeyEventHandler()`. */
  keyHandler: ((event: KeyboardEvent) => boolean) | null = null;
  /** Last OSC handler registered per code. */
  readonly oscHandlers = new Map<number, (data: string) => boolean | Promise<boolean>>();
  /** Parser object exposing `registerOscHandler`, mirroring xterm's terminal parser. */
  readonly parser = {
    registerOscHandler: (ident: number, callback: (data: string) => boolean | Promise<boolean>): IStubDisposable => {
      this.oscHandlers.set(ident, callback);
      return {
        dispose: () => {
          if (this.oscHandlers.get(ident) === callback) this.oscHandlers.delete(ident);
        },
      };
    },
  };
  private readonly dataListeners = new Set<(data: string) => void>();
  private readonly renderListeners = new Set<() => void>();
  private resetCount = 0;

  constructor(options: IStubTerminalOptions = {}) {
    this.options = { ...options };
    Terminal.instances.push(this);
  }

  /** Registers an addon. */
  loadAddon(addon: unknown): void {
    this.addons.push(addon);
  }

  /** Opens the terminal on a host node and creates the hidden textarea. */
  open(parent: HTMLElement): void {
    this.openedWith = parent;
    const textarea = document.createElement('textarea');
    textarea.className = 'xterm-helper-textarea';
    parent.appendChild(textarea);
    this.textarea = textarea;
  }

  /** Records a write and invokes the optional callback. */
  write(data: string, callback?: () => void): void {
    this.writes.push(data);
    this.calls.push({ type: 'write', data });
    callback?.();
  }

  /** Clears the written screen. */
  reset(): void {
    this.resetCount += 1;
    this.writes = [];
    this.calls.push({ type: 'reset' });
  }

  /** Changes the grid size and records it. */
  resize(cols: number, rows: number): void {
    this.cols = cols;
    this.rows = rows;
    this.calls.push({ type: 'resize', cols, rows });
  }

  /** Records forwarded input. */
  input(text: string, wasUserInput = false): void {
    this.inputs.push({ text, wasUserInput });
    this.calls.push({ type: 'input', text, wasUserInput });
  }

  /** Counts a focus request. */
  focus(): void {
    this.focused += 1;
  }

  /** Marks the terminal disposed. */
  dispose(): void {
    this.disposed = true;
  }

  /** Stores the custom key handler. */
  attachCustomKeyEventHandler(handler: (event: KeyboardEvent) => boolean): void {
    this.keyHandler = handler;
  }

  /** Subscribes to data events. */
  onData(listener: (data: string) => void): IStubDisposable {
    this.dataListeners.add(listener);
    return { dispose: () => this.dataListeners.delete(listener) };
  }

  /** Subscribes to render events. */
  onRender(listener: () => void): IStubDisposable {
    this.renderListeners.add(listener);
    return { dispose: () => this.renderListeners.delete(listener) };
  }

  /** Emits data to every registered listener. */
  emitData(data: string): void {
    for (const listener of [...this.dataListeners]) listener(data);
  }

  /** Emits a render event to every registered listener. */
  emitRender(): void {
    for (const listener of [...this.renderListeners]) listener();
  }

  /** Runs the OSC handler registered for a code, when any. */
  triggerOsc(code: number, data: string): boolean | Promise<boolean> | undefined {
    return this.oscHandlers.get(code)?.(data);
  }

  /** Number of `reset()` calls. */
  get resets(): number {
    return this.resetCount;
  }
}

/**
 * @description Stand-in for the `@xterm/addon-fit` `FitAddon` class
 * @summary Returns the dimensions the spec assigns and records attachment.
 * @class FitAddon
 * @memberOf module:terminal/components/terminal-emulator/testing/xterm.stub
 */
export class FitAddon {
  /** Every instance created, in creation order. */
  static instances: FitAddon[] = [];

  /** Grid size proposed by the next `proposeDimensions()` call. */
  dimensions: { cols: number; rows: number } | undefined;
  /** Terminal passed to `activate()`. */
  activated: unknown;
  /** Number of `fit()` calls. */
  fits = 0;

  constructor() {
    FitAddon.instances.push(this);
  }

  /** Records the terminal the addon is activated for. */
  activate(terminal: unknown): void {
    this.activated = terminal;
  }

  /** No-op disposal. */
  dispose(): void {
    // nothing to release in the stub
  }

  /** Counts a fit call. */
  fit(): void {
    this.fits += 1;
  }

  /** Returns the configured dimensions. */
  proposeDimensions(): { cols: number; rows: number } | undefined {
    return this.dimensions;
  }
}
