/**
 * @module app/pages/graph/list/theme
 * @description Theme class maps and types of the graph workflow list page and its row item.
 */

/**
 * @description Class map of the graph workflow list page.
 * @summary Every slot is a Tailwind utility string. Light and dark palettes are expressed through
 * `dark:` utilities driven by `html.dcf-palette-dark`; the page carries no stylesheet. Header,
 * failure banner, engine filter and list sit inside one kit card, spaced by the card body rhythm.
 * @property {string} page - Outer page padding wrapper inside `ion-content`.
 * @property {string} header - Header row holding the title block and the create action.
 * @property {string} headerText - Title and subtitle block (shrinks on narrow widths).
 * @property {string} createButton - Create action wrapper so it never shrinks beside the title.
 * @property {string} failure - Capability failure alert row (`role="alert"`).
 * @property {string} failureMessage - Failure explanation text inside the alert row.
 * @property {string} engineFilter - Engine selector width wrapper.
 * @property {string} engineSelect - Full-width host of the kit select control.
 * @property {string} list - List root host.
 * @interface IWorkflowListTheme
 * @memberOf module:app/pages/graph/list/theme
 */
export interface IWorkflowListTheme {
  readonly page: string;
  readonly header: string;
  readonly headerText: string;
  readonly createButton: string;
  readonly failure: string;
  readonly failureMessage: string;
  readonly engineFilter: string;
  readonly engineSelect: string;
  readonly list: string;
}

/**
 * @description Tailwind class strings used by the workflow list page.
 * @const workflowListTheme
 * @type {IWorkflowListTheme}
 * @memberOf module:app/pages/graph/list/theme
 */
export const workflowListTheme = {
  page: 'p-4 md:p-6',
  header: 'flex flex-wrap items-start justify-between gap-4',
  headerText: 'min-w-0',
  createButton: 'shrink-0',
  failure:
    'flex flex-wrap items-center justify-between gap-3 rounded-lg border border-error-500/40 bg-error-50 ' +
    'px-3 py-2 text-theme-sm text-error-700 dark:border-error-400/40 dark:bg-error-500/15 dark:text-error-400',
  failureMessage: 'min-w-0',
  engineFilter: 'w-full max-w-64',
  engineSelect: 'block w-full',
  list: 'block',
} as const satisfies IWorkflowListTheme;

/**
 * @description Class map of one workflow list row (`GraphWorkflowItemComponent`).
 * @summary Every slot is a Tailwind utility string or a `--dcf-control-height` fraction. The row
 * is a thin bordered kit card (`size="blank"`, border on, no shadow) holding the clickable open
 * region and the three round icon actions. Light and dark palettes use `dark:` utilities driven
 * by `html.dcf-palette-dark`; the component carries no stylesheet.
 * @property {string} row - Inner row layout (padding, gap and alignment inside the card).
 * @property {string} open - Clickable open region filling the row (native reset plus focus ring).
 * @property {string} iconWrap - Tinted square container of the workflow glyph.
 * @property {string} iconSize - Workflow glyph size, a `--dcf-control-height` fraction.
 * @property {string} content - Name and metadata column.
 * @property {string} name - Workflow display name (single-line, ellipsis on overflow).
 * @property {string} meta - Small muted last-updated metadata line.
 * @property {string} actions - Action cluster holding the round icon buttons.
 * @property {string} actionIconSize - Glyph size inside the round action buttons, a `--dcf-control-height` fraction.
 * @interface IGraphWorkflowItemTheme
 * @memberOf module:app/pages/graph/list/theme
 */
export interface IGraphWorkflowItemTheme {
  readonly row: string;
  readonly open: string;
  readonly iconWrap: string;
  readonly iconSize: string;
  readonly content: string;
  readonly name: string;
  readonly meta: string;
  readonly actions: string;
  readonly actionIconSize: string;
}

/**
 * @description Tailwind class strings used by the workflow list row.
 * @const graphWorkflowItemTheme
 * @type {IGraphWorkflowItemTheme}
 * @memberOf module:app/pages/graph/list/theme
 */
export const graphWorkflowItemTheme = {
  row: 'flex w-full min-w-0 items-center gap-3 px-3 py-2',
  open:
    'flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md border-0 bg-transparent p-0 text-left ' +
    'text-inherit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 ' +
    'dark:focus-visible:outline-primary-300',
  iconWrap:
    'flex size-[calc(var(--dcf-control-height)*8/9)] shrink-0 items-center justify-center rounded-md ' +
    'bg-primary-50 text-primary-500 dark:bg-primary-500/[0.12] dark:text-primary-400',
  iconSize: 'calc(var(--dcf-control-height)*5/9)',
  content: 'flex min-w-0 flex-1 flex-col',
  name: 'block truncate text-[length:calc(var(--dcf-control-height)*7/18)] font-semibold text-gray-900 dark:text-white',
  meta: 'block truncate text-xs text-gray-500 dark:text-gray-400',
  actions: 'flex shrink-0 items-center gap-1',
  actionIconSize: 'calc(var(--dcf-control-height)*5/9)',
} as const satisfies IGraphWorkflowItemTheme;
