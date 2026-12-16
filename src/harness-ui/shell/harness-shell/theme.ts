/**
 * @module harness-ui/shell/harness-shell/theme
 * @description Theme of the harness application shell.
 * @summary Holds the Tailwind class slots rendered by {@link HarnessShellComponent}. Every slot
 * is a plain class string with its `dark:` counterpart in the same string; colors come from the
 * library palette only. There is no off-palette hex, no `color-mix` literal and no alias-variable
 * fallback. The responsive layout is expressed as `max-[1281px]:`, `max-[1025px]:` and
 * `max-[769px]:` utilities: Tailwind's `max-[Npx]` variant is strict (`width < Npx`), so each
 * boundary carries one pixel above it to keep the base stylesheet's inclusive
 * `max-width: 1280px` / `1024px` / `768px` behavior (the desktop layout applies from 1281px up,
 * the three-column layout at exactly 1280px and below). The grid tracks read the literal geometry
 * custom properties `--dcf-harness-shell-rail-width`, `--dcf-harness-shell-sidebar-width`,
 * `--dcf-harness-shell-inspector-width` and `--dcf-harness-shell-topbar-height`.
 */

/**
 * @description Tailwind class slots rendered by the harness application shell.
 * @summary Colors come from the palette; the page surface is `bg-gray-50 dark:bg-gray-950`, the
 * chrome regions `bg-white dark:bg-white/[0.03]`, the borders `border-gray-200
 * dark:border-gray-700` and the text `text-gray-900 dark:text-white`. The `root` slot carries the
 * literal four-column/three-row grid read through the geometry custom properties, with the
 * inclusive 1280px (three columns plus the fixed inspector overlay; the sidebar column reads
 * `var(--dcf-harness-shell-sidebar-width, minmax(220px, 248px))` so the track-collapse slot zeroes
 * it at every width), 1024px (56px rail) and 768px (single column topbar/main/rail) variants.
 * Regions are placed with explicit `[grid-column]`/`[grid-row]`
 * utilities instead of `grid-template-areas`: this Tailwind pipeline drops a `grid-template-areas`
 * arbitrary declaration (the compiled rule is empty), so named areas would leave every region
 * auto-placed. `sidebarTrackHidden` and `inspectorTrackHidden` zero their track through the same
 * custom properties; `inspectorDrawer` repeats the base `inspector` classes without the mobile
 * hide, so the closed and open inspector are mutually exclusive class sets (a variant slot never
 * stacks a display reset with a display state).
 * @property {string} root - Shell root: full-viewport grid, page surface, text colour and the
 * geometry-driven responsive layout.
 * @property {string} sidebarTrackHidden - Sidebar track collapse: zeroes the sidebar width.
 * @property {string} inspectorTrackHidden - Inspector track collapse: zeroes the inspector width.
 * @property {string} rail - Rail region wrapper that hosts the projected rail.
 * @property {string} topbar - Header region treating the projected topbar content.
 * @property {string} sidebar - Labelled sidebar region; hidden below 768px.
 * @property {string} main - Main region with default content projection.
 * @property {string} inspector - Labelled inspector region; fixed overlay at 1280px and below,
 * hidden below 768px.
 * @property {string} inspectorDrawer - Open drawer variant of {@link IHarnessShellTheme.inspector}
 * without the mobile hide.
 * @property {string} dock - Dock region styled as the shell footer; hidden below 768px.
 * @property {string} toggle - Mobile inspector toggle: hidden until 768px, then fixed and 44px.
 * @property {string} close - Drawer close button: hidden until 768px, then absolute over the
 * drawer.
 * @property {string} backdrop - Drawer dismiss layer, rendered only while the drawer is open.
 * @interface IHarnessShellTheme
 * @memberOf module:harness-ui/shell/harness-shell/theme
 */
export interface IHarnessShellTheme {
  readonly root: string;
  readonly sidebarTrackHidden: string;
  readonly inspectorTrackHidden: string;
  readonly rail: string;
  readonly topbar: string;
  readonly sidebar: string;
  readonly main: string;
  readonly inspector: string;
  readonly inspectorDrawer: string;
  readonly dock: string;
  readonly toggle: string;
  readonly close: string;
  readonly backdrop: string;
}

/**
 * @description Theme of the harness application shell.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces
 * that every slot of {@link IHarnessShellTheme} is covered.
 * @const harnessShellTheme
 * @type {IHarnessShellTheme}
 * @memberOf module:harness-ui/shell/harness-shell/theme
 */
export const harnessShellTheme = {
  root: 'dcf-harness-shell grid h-dvh max-h-dvh bg-gray-50 text-gray-900 [grid-template-columns:var(--dcf-harness-shell-rail-width,64px)_var(--dcf-harness-shell-sidebar-width,264px)_minmax(0,1fr)_var(--dcf-harness-shell-inspector-width,336px)] [grid-template-rows:var(--dcf-harness-shell-topbar-height,52px)_minmax(0,1fr)_auto] max-[1281px]:[grid-template-columns:var(--dcf-harness-shell-rail-width,64px)_var(--dcf-harness-shell-sidebar-width,minmax(220px,248px))_minmax(0,1fr)] max-[1025px]:[--dcf-harness-shell-rail-width:56px] max-[769px]:[grid-template-columns:minmax(0,1fr)] dark:bg-gray-950 dark:text-white',
  sidebarTrackHidden: 'dcf-harness-shell--sidebar-track-hidden [--dcf-harness-shell-sidebar-width:0px]',
  inspectorTrackHidden: 'dcf-harness-shell--inspector-track-hidden [--dcf-harness-shell-inspector-width:0px]',
  rail: 'dcf-harness-shell__rail flex min-h-0 min-w-0 overflow-hidden [grid-column:1] [grid-row:1/4] max-[769px]:[grid-row:3] max-[769px]:border-t max-[769px]:border-gray-200 dark:max-[769px]:border-gray-700',
  topbar:
    'dcf-harness-shell__topbar flex min-w-0 items-center gap-2 border-b border-gray-200 bg-white px-3 [grid-column:2/5] [grid-row:1] max-[1281px]:[grid-column:2/4] max-[769px]:[grid-column:1] dark:border-gray-700 dark:bg-white/[0.03]',
  sidebar:
    'dcf-harness-shell__sidebar min-h-0 min-w-0 overflow-y-auto border-r border-gray-200 bg-white [grid-column:2] [grid-row:2] max-[769px]:hidden dark:border-gray-700 dark:bg-white/[0.03]',
  main: 'dcf-harness-shell__main min-h-0 min-w-0 overflow-auto [grid-column:3] [grid-row:2] max-[769px]:[grid-column:1]',
  inspector:
    'dcf-harness-shell__inspector min-h-0 min-w-0 overflow-y-auto border-l border-gray-200 bg-white [grid-column:4] [grid-row:2] max-[1281px]:fixed max-[1281px]:inset-y-0 max-[1281px]:end-0 max-[1281px]:z-[1000] max-[1281px]:w-[min(var(--dcf-harness-shell-inspector-width,336px),92vw)] max-[1281px]:shadow-2xl max-[769px]:hidden dark:border-gray-700 dark:bg-white/[0.03]',
  inspectorDrawer:
    'dcf-harness-shell__inspector dcf-harness-shell__inspector--drawer min-h-0 min-w-0 overflow-y-auto border-l border-gray-200 bg-white [grid-column:4] [grid-row:2] max-[1281px]:fixed max-[1281px]:inset-y-0 max-[1281px]:end-0 max-[1281px]:z-[1000] max-[1281px]:w-[min(var(--dcf-harness-shell-inspector-width,336px),92vw)] max-[1281px]:shadow-2xl dark:border-gray-700 dark:bg-white/[0.03]',
  dock: 'dcf-harness-shell__dock max-h-[40vh] min-w-0 overflow-auto border-t border-gray-200 bg-white [grid-column:2/5] [grid-row:3] max-[1281px]:[grid-column:2/4] max-[769px]:hidden dark:border-gray-700 dark:bg-white/[0.03]',
  toggle:
    'dcf-harness-shell__inspector-toggle hidden size-11 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white font-[inherit] text-lg text-gray-900 shadow-2xl focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 max-[769px]:fixed max-[769px]:end-3 max-[769px]:z-[1001] max-[769px]:inline-flex max-[769px]:top-[calc(var(--dcf-harness-shell-topbar-height,52px)+0.5rem)] dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus-visible:outline-primary-400',
  close:
    'dcf-harness-shell__inspector-close hidden size-8 cursor-pointer items-center justify-center rounded-lg border border-gray-200 bg-transparent font-[inherit] text-gray-500 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 max-[769px]:absolute max-[769px]:end-2 max-[769px]:top-2 max-[769px]:z-[1] max-[769px]:inline-flex dark:border-gray-700 dark:text-gray-400 dark:focus-visible:outline-primary-400',
  backdrop: 'dcf-harness-shell__inspector-backdrop hidden fixed inset-0 z-[999] bg-black/40 max-[769px]:block',
} as const satisfies IHarnessShellTheme;
