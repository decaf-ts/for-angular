/**
 * @module app/pages/graph/theme
 * @description Theme class maps and types of the graph editor page, the workflow create modal and
 * the workflow breadcrumbs.
 */

/**
 * @description Class map of the graph workflow breadcrumbs.
 * @summary Every slot is a Tailwind utility string or a `--dcf-control-height` fraction. Light and
 * dark palettes are expressed through `dark:` utilities driven by `html.dcf-palette-dark`; the
 * component stylesheet carries no visual rules.
 * @property {string} root - Breadcrumb landmark wrapper (flex row that wraps on narrow widths).
 * @property {string} list - Ordered list holding the steps.
 * @property {string} item - One step row (step content plus its trailing chevron).
 * @property {string} link - Navigable step anchor.
 * @property {string} step - Non-navigable step label.
 * @property {string} separator - Chevron between steps.
 * @property {string} separatorSize - Chevron glyph size, a `--dcf-control-height` fraction.
 * @property {string} current - Current workflow name (trailing step).
 * @property {string} renameGroup - In-place rename editor row.
 * @property {string} renameInput - Width host of the rename input.
 * @property {string} actionIconSize - Glyph size inside the round action buttons, a `--dcf-control-height` fraction.
 * @interface IAppGraphBreadcrumbsTheme
 * @memberOf module:app/pages/graph/theme
 */
export interface IAppGraphBreadcrumbsTheme {
  readonly root: string;
  readonly list: string;
  readonly item: string;
  readonly link: string;
  readonly step: string;
  readonly separator: string;
  readonly separatorSize: string;
  readonly current: string;
  readonly renameGroup: string;
  readonly renameInput: string;
  readonly actionIconSize: string;
}

/**
 * @description Tailwind class strings used by the graph workflow breadcrumbs.
 * @const appGraphBreadcrumbsTheme
 * @type {IAppGraphBreadcrumbsTheme}
 * @memberOf module:app/pages/graph/theme
 */
export const appGraphBreadcrumbsTheme = {
  root: 'flex flex-wrap items-center gap-1 px-3 py-1 text-sm',
  list: 'm-0 flex flex-wrap items-center gap-1 p-0 list-none',
  item: 'inline-flex items-center gap-1',
  link:
    'rounded px-1 py-0.5 text-gray-500 transition-colors hover:text-gray-900 focus-visible:outline-2 ' +
    'focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:text-gray-400 ' +
    'dark:hover:text-white dark:focus-visible:outline-primary-300',
  step: 'px-1 py-0.5 text-gray-500 dark:text-gray-400',
  separator: 'shrink-0 text-gray-500 dark:text-gray-400',
  separatorSize: 'calc(var(--dcf-control-height)*7/18)',
  current: 'px-1 py-0.5 font-semibold text-gray-900 dark:text-white',
  renameGroup: 'inline-flex items-center gap-1',
  renameInput: 'w-64',
  actionIconSize: 'calc(var(--dcf-control-height)*5/9)',
} as const satisfies IAppGraphBreadcrumbsTheme;

/**
 * @description Class map of the graph editor page shell.
 * @summary The page fills the routed viewport as a flex column: the top row holds the breadcrumb
 * trail on the left and the Save split control on the far right, and the renderer takes the
 * remaining height without scrolling. Below 1100px the column falls back to normal document flow
 * so the renderer can stack its inspector dock under the canvas. Light and dark palettes come
 * from the kit components inside the page; the page itself carries no visual rules.
 * @property {string} root - Page column filling the viewport (block flow on narrow screens).
 * @property {string} topRow - Top row hosting the breadcrumb trail and the Save split control; wraps as units instead of overlapping at narrow widths.
 * @property {string} breadcrumbs - Host sizing of the breadcrumb trail (fixed-height row that never shrinks).
 * @property {string} renderer - Host sizing of the graph renderer (fills the remaining height).
 * @property {string} menuWrap - Far-right positioning wrapper of the Save split control and its options menu.
 * @property {string} actions - Plain inline row holding the kit Save button and its options chevron (no custom pill surface).
 * @property {string} button - Added to the Save kit button so its label never shrinks or wraps beside the chevron.
 * @property {string} menu - Save options menu panel (Save now + Auto-save switch), matching the kit dropdown skin.
 * @property {string} menuItem - Save menu row rendered as a plain button (`role="menuitem"`), matching the kit dropdown item.
 * @property {string} menuRow - Auto-save menu row (`role="menuitemcheckbox"`) hosting the kit switch, matching the kit dropdown item.
 * @property {string} iconSize - Glyph size inside the Save options chevron, a `--dcf-control-height` fraction.
 * @interface IAppGraphPageTheme
 * @memberOf module:app/pages/graph/theme
 */
export interface IAppGraphPageTheme {
  readonly root: string;
  readonly topRow: string;
  readonly breadcrumbs: string;
  readonly renderer: string;
  readonly menuWrap: string;
  readonly actions: string;
  readonly button: string;
  readonly menu: string;
  readonly menuItem: string;
  readonly menuRow: string;
  readonly iconSize: string;
}

/**
 * @description Tailwind class strings used by the graph editor page shell.
 * @const appGraphPageTheme
 * @type {IAppGraphPageTheme}
 * @memberOf module:app/pages/graph/theme
 */
export const appGraphPageTheme = {
  root: 'flex h-full min-h-0 flex-col p-0 max-[1100px]:block max-[1100px]:h-auto',
  topRow: 'flex shrink-0 flex-wrap items-center gap-2',
  breadcrumbs: 'shrink-0',
  renderer: 'block min-h-0 w-full flex-1',
  menuWrap: 'relative ml-auto inline-flex shrink-0 items-center',
  actions: 'inline-flex shrink-0 items-center gap-1',
  button: 'shrink-0 whitespace-nowrap',
  menu:
    'absolute top-full right-0 z-40 mt-2 grid min-w-48 overflow-hidden rounded-xl border border-gray-200 ' +
    'bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800',
  menuItem:
    'block min-h-(--dcf-control-height) w-full cursor-pointer px-4 py-2 text-left text-sm text-gray-700 ' +
    'hover:bg-gray-100 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-50 ' +
    'dark:text-gray-300 dark:hover:bg-white/5 dark:hover:text-gray-300',
  menuRow:
    'flex min-h-(--dcf-control-height) items-center justify-between gap-3 px-4 py-2 text-sm text-gray-700 ' +
    'dark:text-gray-300',
  iconSize: 'calc(var(--dcf-control-height)*5/9)',
} as const satisfies IAppGraphPageTheme;

/**
 * @description Class map of the graph workflow create modal.
 * @summary The modal shell is the kit `ngx-decaf-modal`; the component only keeps the overlay host
 * hooks (`graph-workflow-create-modal` for the modal's own tests and `gx-editor` for the editor
 * dark ion-token scope). No visual rules live here.
 * @property {string} className - Host classes appended to the kit modal overlay.
 * @interface IAppGraphWorkflowCreateModalTheme
 * @memberOf module:app/pages/graph/theme
 */
export interface IAppGraphWorkflowCreateModalTheme {
  readonly className: string;
}

/**
 * @description Host classes used by the graph workflow create modal.
 * @const appGraphWorkflowCreateModalTheme
 * @type {IAppGraphWorkflowCreateModalTheme}
 * @memberOf module:app/pages/graph/theme
 */
export const appGraphWorkflowCreateModalTheme = {
  className: 'graph-workflow-create-modal gx-editor',
} as const satisfies IAppGraphWorkflowCreateModalTheme;
