/**
 * @module app/pages/graph/executions/theme
 * @description Theme class maps and types of the graph workflow execution list page and its run item.
 */

/**
 * @description Class map of the graph workflow execution list page.
 * @summary Every slot is a Tailwind utility string. Light and dark palettes are expressed through
 * `dark:` utilities driven by `html.dcf-palette-dark`; the page carries no stylesheet. Header,
 * error lines and list sit inside one kit card, spaced by the card body rhythm.
 * @property {string} page - Outer page padding wrapper inside `ion-content`.
 * @property {string} header - Header row holding the title block.
 * @property {string} headerText - Title and subtitle block (shrinks on narrow widths).
 * @property {string} error - Inline replay/delete error line.
 * @property {string} list - List root host.
 * @interface IWorkflowExecutionListTheme
 * @memberOf module:app/pages/graph/executions/theme
 */
export interface IWorkflowExecutionListTheme {
  readonly page: string;
  readonly header: string;
  readonly headerText: string;
  readonly error: string;
  readonly list: string;
}

/**
 * @description Tailwind class strings used by the workflow execution list page.
 * @const workflowExecutionListTheme
 * @type {IWorkflowExecutionListTheme}
 * @memberOf module:app/pages/graph/executions/theme
 */
export const workflowExecutionListTheme = {
  page: 'p-4 md:p-6',
  header: 'flex flex-wrap items-start justify-between gap-4',
  headerText: 'min-w-0',
  error: 'text-theme-sm text-error-600 dark:text-error-400',
  list: 'block',
} as const satisfies IWorkflowExecutionListTheme;

/**
 * @description Class map of one workflow execution row (`GraphRunItemComponent`).
 * @summary Every slot is a Tailwind utility string or a `--dcf-control-height` fraction. The row
 * is a thin bordered kit card (`size="blank"`, border on, no shadow) holding the run glyph, the
 * status badge with its small created-at metadata, and the round replay/delete actions. Light and
 * dark palettes use `dark:` utilities driven by `html.dcf-palette-dark`; the component carries no
 * stylesheet.
 * @property {string} row - Inner row layout (padding, gap and alignment inside the card).
 * @property {string} iconWrap - Tinted square container of the run glyph.
 * @property {string} iconSize - Run glyph size, a `--dcf-control-height` fraction.
 * @property {string} content - Status badge and metadata column.
 * @property {string} meta - Small muted created-at metadata line.
 * @property {string} actions - Action cluster holding the round icon buttons.
 * @property {string} actionIconSize - Glyph size inside the round action buttons, a `--dcf-control-height` fraction.
 * @interface IGraphRunItemTheme
 * @memberOf module:app/pages/graph/executions/theme
 */
export interface IGraphRunItemTheme {
  readonly row: string;
  readonly iconWrap: string;
  readonly iconSize: string;
  readonly content: string;
  readonly meta: string;
  readonly actions: string;
  readonly actionIconSize: string;
}

/**
 * @description Tailwind class strings used by the workflow execution row.
 * @const graphRunItemTheme
 * @type {IGraphRunItemTheme}
 * @memberOf module:app/pages/graph/executions/theme
 */
export const graphRunItemTheme = {
  row: 'flex w-full min-w-0 items-center gap-3 px-3 py-2',
  iconWrap:
    'flex size-[calc(var(--dcf-control-height)*8/9)] shrink-0 items-center justify-center rounded-md ' +
    'bg-primary-50 text-primary-500 dark:bg-primary-500/[0.12] dark:text-primary-400',
  iconSize: 'calc(var(--dcf-control-height)*5/9)',
  content: 'flex min-w-0 flex-1 flex-col items-start gap-0.5',
  meta: 'block truncate text-xs text-gray-500 dark:text-gray-400',
  actions: 'flex shrink-0 items-center gap-1',
  actionIconSize: 'calc(var(--dcf-control-height)*5/9)',
} as const satisfies IGraphRunItemTheme;
