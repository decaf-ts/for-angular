/**
 * @module diagrams/components/graph/components/graph-toolbar/theme
 * @description Theme class map and types of the graph editor toolbar.
 */

/**
 * @description Class map of the graph editor toolbar.
 * @summary Every slot is a Tailwind utility string or a `--dcf-control-height` fraction. Light and
 * dark palettes are expressed through `dark:` utilities driven by `html.dcf-palette-dark`; the
 * component carries no stylesheet. Clusters follow the floating n8n control look: white surface,
 * thin border, soft shadow and the kit surface radius (`rounded-lg`); the engine label chip is flat
 * inside its cluster (no own border, surface or radius), while the invalid and error status chips
 * keep their own surface and radius. The run affordance is the single filled primary, centered on
 * the canvas box on the same top row as the history and node-expansion clusters. Buttons never
 * shrink and labels never wrap inside a control, so a narrow canvas makes the clusters wrap as
 * units instead of clipping their labels.
 * @property {string} root - Absolute floating row spanning the canvas; wraps its clusters as units.
 * @property {string} left - Left cluster wrapper (history, node expansion); wraps its clusters.
 * @property {string} center - Centered Start/Cancel slot, absolutely centered on the canvas box's horizontal axis.
 * @property {string} right - Right cluster wrapper (status, edit, retry); right aligned even when wrapped.
 * @property {string} cluster - Floating rounded container holding one control cluster or a single secondary action.
 * @property {string} divider - Separator inside a cluster.
 * @property {string} chip - Flat neutral status chip (engine label) living inside its cluster surface; it keeps the control height and the tight horizontal padding but carries no own border, surface or radius.
 * @property {string} invalidChip - Validation status chip (`Invalid (n)`).
 * @property {string} errorChip - Debug failure status chip (`role="alert"`).
 * @property {string} button - Added to every kit button so controls never shrink or wrap their labels.
 * @property {object} buttonTheme - `ngx-decaf-button` theme override: tighter horizontal padding and
 * the `--dcf-control-height` text fraction for the default size so the toolbar fits a narrow canvas.
 * @property {object} clusterButtonTheme - `ngx-decaf-button` theme override for buttons inside a `cluster`:
 * same size override as `buttonTheme`, plus a concentric `rounded-md` corner (and the matching round
 * variant keeping its square geometry) so hover/active backgrounds follow the cluster's inner radius.
 * @property {string} iconSize - Glyph size inside the icon buttons, a `--dcf-control-height` fraction.
 * @interface IGraphToolbarTheme
 * @memberOf module:diagrams/components/graph/components/graph-toolbar/theme
 */
export interface IGraphToolbarTheme {
  readonly root: string;
  readonly left: string;
  readonly center: string;
  readonly right: string;
  readonly cluster: string;
  readonly divider: string;
  readonly chip: string;
  readonly invalidChip: string;
  readonly errorChip: string;
  readonly button: string;
  readonly buttonTheme: { readonly size: { readonly default: string } };
  readonly clusterButtonTheme: {
    readonly size: { readonly default: string };
    readonly shape: { readonly round: string; readonly default: string };
  };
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
  center: 'pointer-events-auto absolute top-0 left-1/2 inline-flex -translate-x-1/2 items-center',
  right: 'pointer-events-auto ml-auto flex max-w-full min-w-0 flex-wrap items-center justify-end gap-2',
  cluster:
    'inline-flex shrink-0 items-center gap-0.5 rounded-lg border border-gray-200 bg-white p-0.5 shadow-theme-xs ' +
    'dark:border-gray-700 dark:bg-gray-900',
  divider: 'mx-0.5 h-[calc(var(--dcf-control-height)*5/9)] w-px bg-gray-200 dark:bg-gray-700',
  chip:
    'inline-flex h-(--dcf-control-height) shrink-0 items-center whitespace-nowrap px-3 ' +
    'text-[length:calc(var(--dcf-control-height)*7/18)] font-medium text-gray-500 dark:text-gray-400',
  invalidChip:
    'inline-flex h-(--dcf-control-height) shrink-0 items-center whitespace-nowrap rounded-lg border ' +
    'border-error-500/40 bg-error-50 px-3 text-[length:calc(var(--dcf-control-height)*7/18)] font-semibold ' +
    'text-error-700 shadow-theme-xs dark:border-error-400/40 dark:bg-error-500/15 dark:text-error-400',
  errorChip:
    'inline-flex h-(--dcf-control-height) max-w-48 shrink-0 items-center truncate rounded-lg border ' +
    'border-error-500/40 bg-error-50 px-3 text-[length:calc(var(--dcf-control-height)*7/18)] font-medium ' +
    'text-error-700 shadow-theme-xs dark:border-error-400/40 dark:bg-error-500/15 dark:text-error-400',
  button: 'shrink-0 whitespace-nowrap',
  buttonTheme: {
    size: {
      default: 'h-(--dcf-control-height) px-3 text-[length:calc(var(--dcf-control-height)*7/18)]',
    },
  },
  clusterButtonTheme: {
    size: {
      default: 'h-(--dcf-control-height) px-3 text-[length:calc(var(--dcf-control-height)*7/18)]',
    },
    shape: {
      round: 'rounded-md w-(--dcf-control-height) h-(--dcf-control-height) p-0 text-sm',
      default: 'rounded-md',
    },
  },
  iconSize: 'calc(var(--dcf-control-height)*5/9)',
} as const satisfies IGraphToolbarTheme;
