/**
 * @module terminal/components/terminal-emulator/theme
 * @description Theme and constants of the terminal emulator component.
 * @summary Holds the class slots rendered by {@link TerminalEmulatorComponent} and the constants
 * shared by its emulator lifecycle. Every slot is a plain Tailwind class string with its `dark:`
 * counterparts in the same string, so light and dark never drift apart. The screen slot carries the
 * background, foreground and font the xterm palette and cell metrics read from the computed style
 * of the screen node.
 */
import type { TerminalEmulatorSnapshot } from '../../types';

/**
 * @description Tailwind class slots rendered by the terminal emulator.
 * @summary New component: no legacy hook classes, selectors are the `data-terminal-emulator*`
 * attributes. The `screen` slot owns the palette and font tokens the emulator derives its xterm
 * theme and cell metrics from.
 * @property {string} root - Root column: full height of its container, may shrink.
 * @property {string} screen - Screen container hosting xterm: surface, border, rounding, padding,
 * monospaced type (important utility: the global `*` font rule in `variables.scss` is unlayered
 * and beats layered utilities) and the palette/font tokens the xterm theme reads.
 * @property {string} unavailable - Non-focusable status line shown when xterm cannot be loaded.
 * @interface ITerminalEmulatorTheme
 * @memberOf module:terminal/components/terminal-emulator/theme
 */
export interface ITerminalEmulatorTheme {
  readonly root: string;
  readonly screen: string;
  readonly unavailable: string;
}

/**
 * @description Theme of the terminal emulator.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link ITerminalEmulatorTheme} is covered.
 * @const terminalEmulatorTheme
 * @type {ITerminalEmulatorTheme}
 * @memberOf module:terminal/components/terminal-emulator/theme
 */
export const terminalEmulatorTheme = {
  root: 'flex h-full min-h-0 min-w-0 flex-col',
  screen:
    'min-h-48 w-full min-w-0 flex-1 overflow-hidden rounded-lg border border-gray-200 bg-white p-2 font-mono! text-sm leading-5 text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100',
  unavailable:
    'm-0 rounded-md border border-dashed border-gray-300 px-3 py-2 text-sm leading-5 text-gray-500 dark:border-gray-700 dark:text-gray-400',
} as const satisfies ITerminalEmulatorTheme;

/**
 * @description Inputs read by the emulator options effect
 * @summary Captures the signal values that drive xterm options and the accessible name so the
 * effect can apply them inside `untracked`.
 * @property {string} fontFamily - Explicit font family input, or empty to use the screen node font.
 * @property {number | undefined} fontSize - Explicit font size in pixels, or undefined.
 * @property {number} scrollback - Scrollback line limit requested by the host.
 * @property {string} ariaLabel - Explicit accessible name, or empty for the translated fallback.
 * @property {string} locale - Application locale, read so a language change re-resolves the label.
 * @interface ITerminalEmulatorInputState
 * @memberOf module:terminal/components/terminal-emulator/theme
 */
export interface ITerminalEmulatorInputState {
  readonly fontFamily: string;
  readonly fontSize: number | undefined;
  readonly scrollback: number;
  readonly ariaLabel: string;
  readonly locale: string;
}

/**
 * @description One buffered emulator call
 * @summary Recorded while the lazy xterm import is pending and flushed in call order once the
 * emulator is open.
 * @typedef {{ readonly kind: 'write'; readonly data: string } | { readonly kind: 'reset'; readonly snapshot?: TerminalEmulatorSnapshot }} TerminalEmulatorCall
 * @memberOf module:terminal/components/terminal-emulator/theme
 */
export type TerminalEmulatorCall =
  | { readonly kind: 'write'; readonly data: string }
  | { readonly kind: 'reset'; readonly snapshot?: TerminalEmulatorSnapshot };

/**
 * @description Time window after a user gesture during which emulator data counts as typed
 * @summary xterm.js reports the person's input and terminal-protocol replies through the same data
 * event, so input that follows a person's gesture within this window counts as typed.
 * @const TYPED_INPUT_WINDOW_MS
 * @type {number}
 * @memberOf module:terminal/components/terminal-emulator/theme
 */
export const TYPED_INPUT_WINDOW_MS = 250;

/**
 * @description DOM events that mark a user input gesture on the screen node
 * @summary Scrolling is not a gesture: xterm turns the wheel into arrow keys on the alternate
 * screen, and reading must not take over.
 * @const INPUT_GESTURES
 * @type {readonly string[]}
 * @memberOf module:terminal/components/terminal-emulator/theme
 */
export const INPUT_GESTURES = [
  'keydown',
  'beforeinput',
  'paste',
  'compositionend',
  'drop',
  'mousedown',
  'touchstart',
] as const;

/**
 * @description Focus-in and focus-out reports (DECSET 1004) sent when a click focuses the screen
 * @summary These sequences are never counted as typed data.
 * @const FOCUS_REPORTS
 * @type {ReadonlySet<string>}
 * @memberOf module:terminal/components/terminal-emulator/theme
 */
export const FOCUS_REPORTS: ReadonlySet<string> = new Set(['\x1b[I', '\x1b[O']);

/**
 * @description Built-in monospaced stack used when neither the input nor the screen node sets a font
 * @const TERMINAL_FONT_STACK
 * @type {string}
 * @memberOf module:terminal/components/terminal-emulator/theme
 */
export const TERMINAL_FONT_STACK = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

/**
 * @description Fallback xterm font size in pixels when no size input or computed size is available
 * @const DEFAULT_FONT_SIZE
 * @type {number}
 * @memberOf module:terminal/components/terminal-emulator/theme
 */
export const DEFAULT_FONT_SIZE = 13;

/**
 * @description Translation key of the emulator accessible name fallback
 * @const TERMINAL_LABEL_KEY
 * @type {string}
 * @memberOf module:terminal/components/terminal-emulator/theme
 */
export const TERMINAL_LABEL_KEY = 'agent.terminal.emulator.label';

/**
 * @description English fallback of the emulator accessible name
 * @const TERMINAL_LABEL_FALLBACK
 * @type {string}
 * @memberOf module:terminal/components/terminal-emulator/theme
 */
export const TERMINAL_LABEL_FALLBACK = 'Terminal';
