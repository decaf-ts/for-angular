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
 * @property {string} cluster - Floating pill holding the Save button and its options chevron.
 * @property {string} button - Added to the Save kit buttons so labels never shrink or wrap.
 * @property {string} menu - Save options menu panel (Save now + Auto-save switch).
 * @property {string} menuItem - Save menu row rendered as a plain button (`role="menuitem"`).
 * @property {string} menuRow - Auto-save menu row (`role="menuitemcheckbox"`) hosting the kit switch.
 * @property {object} buttonTheme - `ngx-decaf-button` theme override: tighter horizontal padding and
 * the `--dcf-control-height` text fraction for the default size.
 * @property {object} spinnerTheme - `ngx-decaf-spinner` theme override sizing the saving spinner as a `--dcf-control-height` fraction.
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
  readonly cluster: string;
  readonly button: string;
  readonly menu: string;
  readonly menuItem: string;
  readonly menuRow: string;
  readonly buttonTheme: { readonly size: { readonly default: string } };
  readonly spinnerTheme: { readonly size: Readonly<Record<'small' | 'default' | 'large', string>> };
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
  cluster:
    'inline-flex shrink-0 items-center gap-0.5 rounded-full border border-gray-200 bg-white p-0.5 shadow-theme-xs ' +
    'dark:border-gray-700 dark:bg-gray-900',
  button: 'shrink-0 whitespace-nowrap',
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
