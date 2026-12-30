/**
 * @module for-angular/graph/components/graph-logs-widget/theme
 * @description Theme class map and types of the graph run log console.
 * @summary Every slot is a Tailwind utility string or a `--dcf-control-height` fraction. Light and
 * dark palettes are expressed through `dark:` utilities driven by `html.dcf-palette-dark`; the
 * component stylesheet carries no visual rules. The console surface follows the kit terminal block
 * (`ngx-decaf-terminal-emulator` screen slot): monospaced text on a bordered, rounded surface.
 */

/**
 * @description Severity tone of a streamed run log line.
 * @summary Drives the badge and message colour slots of an entry row: `debug` is the neutral
 * baseline, `info` uses the primary palette, `warn` the warning palette and `error` the error
 * palette.
 * @typeDef GraphLogsTone
 * @memberOf module:for-angular/graph/components/graph-logs-widget/theme
 */
export type GraphLogsTone = 'debug' | 'info' | 'warn' | 'error';

/**
 * @description Tone of a run-lifecycle line.
 * @summary `default` keeps the row baseline; the other members reuse the streamed entry tones so
 * lifecycle and streamed lines share one palette.
 * @typeDef GraphLogsLifecycleTone
 * @memberOf module:for-angular/graph/components/graph-logs-widget/theme
 */
export type GraphLogsLifecycleTone = 'default' | 'info' | 'warn' | 'error';

/**
 * @description Class map of the graph run log console.
 * @summary `row` cells separate columns with 1px borders; the drawer animates between `0fr` and
 * `1fr` grid rows. Every colour utility carries its `dark:` counterpart in the same string.
 * @property {string} root - Console surface in the canvas column: bordered rounding, palette, monospaced type and shadow.
 * @property {string} borderActive - Top-border highlight painted while the resize handle is hovered, focused or dragged; the primary-400 dark step keeps the edge visible on the dark console surface.
 * @property {string} resizeHandle - Top-edge resize hit area (focusable separator).
 * @property {string} header - Top bar holding the collapse toggle, title, counters and actions; its height is the control height.
 * @property {string} title - Console title, uppercase muted small caps style.
 * @property {string} count - Warnings/errors counter line.
 * @property {string} actions - Right-aligned group holding the filter presets and actions (or the open handle).
 * @property {string} filters - Filter preset group inside the actions row.
 * @property {string} drawer - Collapsible drawer wrapper animating its grid row height and opacity; fills the console height below the header.
 * @property {string} drawerOpen - Raised drawer state: expanded row and full opacity.
 * @property {string} drawerClosed - Lowered drawer state: collapsed row and transparent.
 * @property {string} bodyScroll - Grid child that lets the drawer collapse to zero height.
 * @property {string} body - Scrollable console body filling the drawer height.
 * @property {string} list - Streamed entries list, no marker or padding.
 * @property {string} lifecycleList - Run-lifecycle list; its bottom border separates it from streamed entries.
 * @property {string} row - One console row: flex cells, top border between rows and a hover wash.
 * @property {string} badgeCell - Level/lifecycle badge column with its right divider.
 * @property {string} timeCell - Timestamp column with its right divider.
 * @property {string} nodeCell - Node id column with its right divider and overflow clipping.
 * @property {string} messageCell - Message column that takes the remaining width and truncates.
 * @property {string} payloadCell - Payload column with its left divider and width cap.
 * @property {string} badge - Badge pill base: rounded uppercase caption geometry.
 * @property {Readonly<Record<GraphLogsTone, string>>} badgeTone - Badge colours per severity tone.
 * @property {Readonly<Record<GraphLogsTone, string>>} messageTone - Message text colours per severity tone.
 * @property {Readonly<Record<GraphLogsLifecycleTone, string>>} lifecycleBadgeTone - Lifecycle badge colours per tone.
 * @property {Readonly<Record<GraphLogsLifecycleTone, string>>} lifecycleMessageTone - Lifecycle message colours per tone.
 * @property {string} time - Tabular timestamp text.
 * @property {string} node - Node id text.
 * @property {string} payload - Payload code text.
 * @property {string} empty - Empty-state line.
 * @property {string} iconSize - Glyph size inside the console controls, a `--dcf-control-height` fraction.
 * @interface IGraphLogsWidgetTheme
 * @memberOf module:for-angular/graph/components/graph-logs-widget/theme
 */
export interface IGraphLogsWidgetTheme {
  readonly root: string;
  readonly borderActive: string;
  readonly resizeHandle: string;
  readonly header: string;
  readonly title: string;
  readonly count: string;
  readonly actions: string;
  readonly filters: string;
  readonly drawer: string;
  readonly drawerOpen: string;
  readonly drawerClosed: string;
  readonly bodyScroll: string;
  readonly body: string;
  readonly list: string;
  readonly lifecycleList: string;
  readonly row: string;
  readonly badgeCell: string;
  readonly timeCell: string;
  readonly nodeCell: string;
  readonly messageCell: string;
  readonly payloadCell: string;
  readonly badge: string;
  readonly badgeTone: Readonly<Record<GraphLogsTone, string>>;
  readonly messageTone: Readonly<Record<GraphLogsTone, string>>;
  readonly lifecycleBadgeTone: Readonly<Record<GraphLogsLifecycleTone, string>>;
  readonly lifecycleMessageTone: Readonly<Record<GraphLogsLifecycleTone, string>>;
  readonly time: string;
  readonly node: string;
  readonly payload: string;
  readonly empty: string;
  readonly iconSize: string;
}

/**
 * @description Tailwind class strings used by the graph run log console.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link IGraphLogsWidgetTheme} is covered.
 * @const graphLogsWidgetTheme
 * @type {IGraphLogsWidgetTheme}
 * @memberOf module:for-angular/graph/components/graph-logs-widget/theme
 */
export const graphLogsWidgetTheme = {
  root:
    'relative flex shrink-0 flex-col overflow-hidden rounded-sm border border-gray-200 bg-white ' +
    'font-mono! text-sm leading-5 text-gray-900 shadow-theme-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100',
  borderActive: 'border-t-primary-500 dark:border-t-primary-400',
  resizeHandle:
    'absolute inset-x-0 top-0 z-10 h-2 cursor-row-resize touch-none select-none bg-transparent focus-visible:outline-hidden',
  header:
    'flex min-h-(--dcf-control-height) shrink-0 items-center gap-2 border-b border-gray-200 px-2 dark:border-gray-700',
  title: 'select-none text-xs font-semibold uppercase tracking-[0.08em] text-gray-500 dark:text-gray-400',
  count: 'select-none whitespace-nowrap text-xs text-gray-500 dark:text-gray-400',
  actions: 'ml-auto flex items-center gap-1',
  filters: 'flex items-center gap-1',
  drawer:
    'grid min-h-0 flex-1 overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none',
  drawerOpen: 'grid-rows-[1fr] opacity-100',
  drawerClosed: 'grid-rows-[0fr] opacity-0',
  bodyScroll: 'min-h-0 overflow-hidden',
  body: 'h-full overflow-auto',
  list: 'm-0 list-none p-0',
  lifecycleList: 'm-0 list-none border-b border-gray-200 p-0 dark:border-gray-700',
  row:
    'flex items-stretch border-t border-gray-200 first:border-t-0 hover:bg-gray-50 ' +
    'dark:border-gray-700 dark:hover:bg-white/[0.04]',
  badgeCell:
    'flex w-36 shrink-0 items-center justify-center border-r border-gray-200 px-2 py-1 dark:border-gray-700',
  timeCell:
    'flex w-20 shrink-0 items-center justify-center border-r border-gray-200 px-2 py-1 tabular-nums ' +
    'select-none dark:border-gray-700',
  nodeCell:
    'flex w-32 shrink-0 items-center overflow-hidden border-r border-gray-200 px-2 py-1 dark:border-gray-700',
  messageCell: 'block min-w-0 flex-1 truncate px-2 py-1',
  payloadCell:
    'flex max-w-56 shrink-0 items-center overflow-hidden border-l border-gray-200 px-2 py-1 dark:border-gray-700',
  badge:
    'inline-flex max-w-full items-center justify-center truncate rounded px-1.5 py-0.5 text-xs ' +
    'leading-4 font-semibold tracking-[0.04em]',
  badgeTone: {
    debug: 'bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-300',
    info: 'bg-primary-50 text-primary-700 dark:bg-primary-500/20 dark:text-primary-300',
    warn: 'bg-warning-50 text-warning-800 dark:bg-warning-500/20 dark:text-warning-300',
    error: 'bg-error-50 text-error-700 dark:bg-error-500/20 dark:text-error-300',
  },
  messageTone: {
    debug: '',
    info: '',
    warn: 'text-warning-800 dark:text-warning-300',
    error: 'text-error-700 dark:text-error-300',
  },
  lifecycleBadgeTone: {
    default: 'text-gray-600 dark:text-gray-300',
    info: 'bg-primary-50 text-primary-700 dark:bg-primary-500/20 dark:text-primary-300',
    warn: 'bg-warning-50 text-warning-800 dark:bg-warning-500/20 dark:text-warning-300',
    error: 'bg-error-50 text-error-700 dark:bg-error-500/20 dark:text-error-300',
  },
  lifecycleMessageTone: {
    default: '',
    info: '',
    warn: 'text-warning-800 dark:text-warning-300',
    error: 'text-error-700 dark:text-error-300',
  },
  time: 'text-xs text-gray-500 dark:text-gray-400',
  node: 'min-w-0 truncate text-xs text-primary-600 select-none dark:text-primary-300',
  payload: 'block min-w-0 truncate text-xs text-success-700 dark:text-success-400',
  empty: 'm-0 px-3 py-3 text-gray-500 dark:text-gray-400',
  iconSize: 'calc(var(--dcf-control-height)*4/9)',
} as const satisfies IGraphLogsWidgetTheme;

/**
 * @description Minimum raised console height in pixels.
 * @const GRAPH_LOGS_MIN_HEIGHT
 * @type {number}
 * @memberOf module:for-angular/graph/components/graph-logs-widget/theme
 */
export const GRAPH_LOGS_MIN_HEIGHT = 96;

/**
 * @description Maximum raised console height in pixels.
 * @const GRAPH_LOGS_MAX_HEIGHT
 * @type {number}
 * @memberOf module:for-angular/graph/components/graph-logs-widget/theme
 */
export const GRAPH_LOGS_MAX_HEIGHT = 640;

/**
 * @description Default raised console height in pixels.
 * @const GRAPH_LOGS_DEFAULT_HEIGHT
 * @type {number}
 * @memberOf module:for-angular/graph/components/graph-logs-widget/theme
 */
export const GRAPH_LOGS_DEFAULT_HEIGHT = 96;

/**
 * @description Height change in pixels per resize key press.
 * @const GRAPH_LOGS_RESIZE_STEP
 * @type {number}
 * @memberOf module:for-angular/graph/components/graph-logs-widget/theme
 */
export const GRAPH_LOGS_RESIZE_STEP = 16;
