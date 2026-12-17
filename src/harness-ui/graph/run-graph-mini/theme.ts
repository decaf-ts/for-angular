/**
 * @module harness-ui/graph/run-graph-mini/theme
 * @description Tailwind class slots of the compact run graph miniature.
 * @summary Holds the class strings rendered by {@link RunGraphMini}. Every slot is
 * a plain Tailwind class string; a class that changes between palettes carries its
 * `dark:` counterpart in the same string, and every colour comes from the library
 * palette. There is no off-palette hex, no `color-mix` literal and no
 * project-authored colour fallback.
 */

/**
 * @description Tailwind class slots rendered by the miniature.
 * @summary Colours come from the palette (`gray-*`, `white`, `primary-*`,
 * `error-*`); muted text uses the AA-safe `text-gray-500 dark:text-gray-400`
 * pairing, surfaces `bg-white dark:bg-white/[0.03]` and borders
 * `border-gray-200 dark:border-gray-700`. The two edge slots are picked by the
 * edge kind; the dash pattern itself is the SVG-native `stroke-dasharray`
 * attribute, which Tailwind has no utility for.
 * @property {string} root - Root layout column, text colour and `dcf-` hook class.
 * @property {string} title - Visible section title.
 * @property {string} state - Muted loading and empty status line.
 * @property {string} stateError - Error line in the danger tone.
 * @property {string} viewport - Scroll cap, surface, border, focus ring and hook.
 * @property {string} svg - Full-width block SVG.
 * @property {string} edge - Solid dependency edge stroke.
 * @property {string} edgeDepends - Dashed `depends` edge stroke.
 * @property {string} node - Node group and its rectangle paint.
 * @property {string} nodeTitle - Primary node title text.
 * @property {string} nodeStatus - Muted node status text.
 * @interface IHarnessRunGraphMiniTheme
 * @memberOf module:harness-ui/graph/run-graph-mini/theme
 */
export interface IHarnessRunGraphMiniTheme {
  readonly root: string;
  readonly title: string;
  readonly state: string;
  readonly stateError: string;
  readonly viewport: string;
  readonly svg: string;
  readonly edge: string;
  readonly edgeDepends: string;
  readonly node: string;
  readonly nodeTitle: string;
  readonly nodeStatus: string;
}

/** @description Tailwind classes consumed by the miniature template. @const harnessRunGraphMiniTheme @type {IHarnessRunGraphMiniTheme} */
export const harnessRunGraphMiniTheme = {
  root: 'dcf-harness-run-graph-mini flex flex-col gap-2 text-gray-900 dark:text-white',
  title: 'dcf-harness-run-graph-mini__title m-0 text-[0.9rem] font-semibold',
  state: 'dcf-harness-run-graph-mini__state m-0 text-[0.82rem] text-gray-500 dark:text-gray-400',
  stateError: 'dcf-harness-run-graph-mini__state-error m-0 text-[0.82rem] text-error-600 dark:text-error-400',
  viewport:
    'dcf-harness-run-graph-mini__viewport max-h-[220px] overflow-auto rounded-[0.625rem] border border-gray-200 bg-white focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:border-gray-700 dark:bg-white/[0.03] dark:focus-visible:outline-primary-400',
  svg: 'dcf-harness-run-graph-mini__svg block h-auto w-full',
  edge: 'dcf-harness-run-graph-mini__edge fill-none stroke-gray-400 stroke-[1.5] dark:stroke-gray-500',
  edgeDepends: 'dcf-harness-run-graph-mini__edge-depends fill-none stroke-gray-500 stroke-[1.5] dark:stroke-gray-400',
  node:
    'dcf-harness-run-graph-mini__node [&>rect]:fill-white [&>rect]:stroke-gray-300 [&>rect]:stroke-[1.25] dark:[&>rect]:fill-gray-900 dark:[&>rect]:stroke-gray-600',
  nodeTitle: 'dcf-harness-run-graph-mini__node-title fill-gray-900 text-[11px] dark:fill-white',
  nodeStatus: 'dcf-harness-run-graph-mini__node-status fill-gray-500 text-[10px] dark:fill-gray-400',
} as const satisfies IHarnessRunGraphMiniTheme;
