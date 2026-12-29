/**
 * @module diagrams/components/graph/components/graph-toolbar/theme
 * @description Theme class map and types of the graph editor toolbar.
 */

/**
 * @description Class map of the graph editor toolbar.
 * @summary Every slot is a Tailwind utility string or a `--dcf-control-height` fraction. Light and
 * dark palettes are expressed through `dark:` utilities driven by `html.dcf-palette-dark`; the
 * component carries no stylesheet. Pills, chips and text follow the floating n8n control look:
 * white surface, thin border and soft shadow, with the run affordance as the single filled
 * primary. Buttons never shrink and labels never wrap inside a control, so a narrow canvas makes
 * the clusters wrap as units instead of clipping their labels.
 * @property {string} root - Absolute floating row spanning the canvas; wraps its clusters as units.
 * @property {string} left - Left cluster wrapper (history, zoom, node expansion); wraps its pills.
 * @property {string} right - Right cluster wrapper (status, save, run); right aligned even when wrapped.
 * @property {string} cluster - Floating pill holding one control cluster or a single secondary action.
 * @property {string} divider - Separator inside a cluster.
 * @property {string} zoomLevel - Live zoom percentage readout between the zoom out and zoom in buttons.
 * @property {string} chip - Neutral status chip (engine label).
 * @property {string} invalidChip - Validation status chip (`Invalid (n)`).
 * @property {string} errorChip - Debug failure status chip (`role="alert"`).
 * @property {string} button - Added to every kit button so controls never shrink or wrap their labels.
 * @property {string} menuWrap - Positioning wrapper of the Save split control and its menu.
 * @property {string} menu - Save status menu panel.
 * @property {string} menuItem - Save menu row rendered as a plain button (`role="menuitem"`).
 * @property {string} menuRow - Auto-save menu row (`role="menuitemcheckbox"`) hosting the kit switch.
 * @property {object} buttonTheme - `ngx-decaf-button` theme override: tighter horizontal padding and
 * the `--dcf-control-height` text fraction for the default size so the toolbar fits a narrow canvas.
 * @property {object} spinnerTheme - `ngx-decaf-spinner` theme override sizing the spinner as a `--dcf-control-height` fraction.
 * @property {string} iconSize - Glyph size inside the icon buttons, a `--dcf-control-height` fraction.
 * @interface IGraphToolbarTheme
 * @memberOf module:diagrams/components/graph/components/graph-toolbar/theme
 */
export interface IGraphToolbarTheme {
  readonly root: string;
  readonly left: string;
  readonly right: string;
  readonly cluster: string;
  readonly divider: string;
  readonly zoomLevel: string;
  readonly chip: string;
  readonly invalidChip: string;
  readonly errorChip: string;
  readonly button: string;
  readonly menuWrap: string;
  readonly menu: string;
  readonly menuItem: string;
  readonly menuRow: string;
  readonly buttonTheme: { readonly size: { readonly default: string } };
  readonly spinnerTheme: { readonly size: Readonly<Record<'small' | 'default' | 'large', string>> };
  readonly iconSize: string;
}

/**
 * @description Tailwind class strings used by the graph editor toolbar.
 * @const graphToolbarTheme
 * @type {IGraphToolbarTheme}
 * @memberOf module:diagrams/components/graph/components/graph-toolbar/theme
 */
export const graphToolbarTheme = {
  root: 'pointer-events-none absolute inset-x-4 top-4 z-10 flex flex-wrap items-start gap-2',
  left: 'pointer-events-auto flex max-w-full min-w-0 flex-wrap items-center gap-2',
  right: 'pointer-events-auto ml-auto flex max-w-full min-w-0 flex-wrap items-center justify-end gap-2',
  cluster:
    'inline-flex shrink-0 items-center gap-0.5 rounded-full border border-gray-200 bg-white p-0.5 shadow-theme-xs ' +
    'dark:border-gray-700 dark:bg-gray-900',
  divider: 'mx-0.5 h-[calc(var(--dcf-control-height)*5/9)] w-px bg-gray-200 dark:bg-gray-700',
  zoomLevel:
    'min-w-[calc(var(--dcf-control-height)*7/6)] text-center text-[length:calc(var(--dcf-control-height)*7/18)] ' +
    'font-medium tabular-nums text-gray-500 select-none dark:text-gray-400',
  chip:
    'inline-flex h-(--dcf-control-height) shrink-0 items-center whitespace-nowrap rounded-full border ' +
    'border-gray-200 bg-white px-3 text-[length:calc(var(--dcf-control-height)*7/18)] font-medium text-gray-500 ' +
    'shadow-theme-xs dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400',
  invalidChip:
    'inline-flex h-(--dcf-control-height) shrink-0 items-center whitespace-nowrap rounded-full border ' +
    'border-error-500/40 bg-error-50 px-3 text-[length:calc(var(--dcf-control-height)*7/18)] font-semibold ' +
    'text-error-700 shadow-theme-xs dark:border-error-400/40 dark:bg-error-500/15 dark:text-error-400',
  errorChip:
    'inline-flex h-(--dcf-control-height) max-w-48 shrink-0 items-center truncate rounded-full border ' +
    'border-error-500/40 bg-error-50 px-3 text-[length:calc(var(--dcf-control-height)*7/18)] font-medium ' +
    'text-error-700 shadow-theme-xs dark:border-error-400/40 dark:bg-error-500/15 dark:text-error-400',
  button: 'shrink-0 whitespace-nowrap',
  menuWrap: 'relative inline-flex shrink-0 items-center',
  menu:
    'absolute top-[calc(100%+0.25rem)] right-0 z-30 grid min-w-48 gap-0.5 rounded-xl border border-gray-200 ' +
    'bg-white p-1 shadow-theme-sm dark:border-gray-700 dark:bg-gray-900',
  menuItem:
    'flex min-h-(--dcf-control-height) w-full cursor-pointer items-center rounded-lg px-3 text-left ' +
    'text-[length:calc(var(--dcf-control-height)*7/18)] text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed ' +
    'disabled:opacity-50 dark:text-gray-300 dark:hover:bg-white/[0.03]',
  menuRow:
    'flex min-h-(--dcf-control-height) items-center justify-between gap-3 rounded-lg px-3 ' +
    'text-[length:calc(var(--dcf-control-height)*7/18)] text-gray-700 dark:text-gray-300',
  buttonTheme: {
    size: {
      default: 'h-(--dcf-control-height) px-3 text-[length:calc(var(--dcf-control-height)*7/18)]',
    },
  },
  spinnerTheme: {
    size: {
      small: 'h-[calc(var(--dcf-control-height)*4/9)] w-[calc(var(--dcf-control-height)*4/9)]',
      default: 'h-[calc(var(--dcf-control-height)*5/9)] w-[calc(var(--dcf-control-height)*5/9)]',
      large: 'h-[calc(var(--dcf-control-height)*7/9)] w-[calc(var(--dcf-control-height)*7/9)]',
    },
  },
  iconSize: 'calc(var(--dcf-control-height)*5/9)',
} as const satisfies IGraphToolbarTheme;
