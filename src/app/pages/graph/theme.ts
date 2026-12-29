/**
 * @module app/pages/graph/theme
 * @description Theme class map and types of the graph workflow breadcrumbs.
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
