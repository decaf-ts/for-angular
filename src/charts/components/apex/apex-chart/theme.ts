/**
 * @module charts/components/apex/apex-chart/theme
 * @description Theme of the ApexCharts chart components.
 * @summary Family-owned copy of the chart presentation: the seven Tailwind slots rendered by the
 * Apex chart template and the palette fallbacks used when the design tokens do not resolve. The
 * class strings are the byte-identical values of the ECharts `chartTheme` at the port, so the Apex
 * family can evolve its look without re-skinning on every ECharts change. The shared
 * {@link IChartTheme} interface is reused instead of declaring a local one; only the class map and
 * the fallbacks belong to this family.
 */

import type { IChartTheme } from '../../echarts/chart/theme';

/**
 * @description Light-mode text fallback of the chart palette.
 * @summary Resolved when `--dcf-text-color` does not resolve or `enableDarkMode` is false. A system
 * colour keyword, matching the forced-colors vocabulary the ECharts chart already uses.
 * @const APEX_TEXT_FALLBACK_LIGHT
 * @type {string}
 * @memberOf module:charts/components/apex/apex-chart/theme
 */
export const APEX_TEXT_FALLBACK_LIGHT = 'CanvasText';

/**
 * @description Dark-mode text fallback of the chart palette.
 * @summary Resolved when `--dcf-text-color` does not resolve while the dark palette is active.
 * @const APEX_TEXT_FALLBACK_DARK
 * @type {string}
 * @memberOf module:charts/components/apex/apex-chart/theme
 */
export const APEX_TEXT_FALLBACK_DARK = '#ffffff';

/**
 * @description Grid and border fallback of the chart palette.
 * @summary Resolved when `--dcf-border-color` does not resolve or `enableDarkMode` is false. A
 * system colour keyword, matching the forced-colors vocabulary the ECharts chart already uses.
 * @const APEX_GRID_FALLBACK
 * @type {string}
 * @memberOf module:charts/components/apex/apex-chart/theme
 */
export const APEX_GRID_FALLBACK = 'GrayText';

/**
 * @description Tailwind class slots rendered by the Apex chart component template.
 * @summary Same seven slots and class strings as the ECharts `chartTheme` at the port. Every slot
 * is referenced by the Apex component or its template: `root` by `elementClass`, the other six by
 * the template bindings.
 * @property {string} root - Root container classes, joined with the caller classes.
 * @property {string} form - Container of the configuration renderer form.
 * @property {string} canvas - Chart canvas element classes.
 * @property {string} tableWrapper - Visually hidden wrapper of the accessible data table.
 * @property {string} table - Accessible data table classes.
 * @property {string} caption - Accessible table caption classes.
 * @property {string} emptyText - Empty-state classes shown after a completed empty or failed load.
 * @const apexChartTheme
 * @type {IChartTheme}
 * @memberOf module:charts/components/apex/apex-chart/theme
 */
export const apexChartTheme = {
  root: 'dcf-chart flex min-h-40 min-w-0 w-full flex-col gap-4 text-gray-900 dark:text-white',
  form: 'dcf-chart__form block w-full flex-none',
  canvas: 'dcf-chart__canvas block min-h-40 min-w-0 w-full flex-1',
  tableWrapper: 'dcf-chart__table-wrapper sr-only',
  table: 'dcf-chart__table',
  caption: 'dcf-chart__caption',
  emptyText: 'dcf-chart__empty text-gray-700 dark:text-gray-300',
} as const satisfies IChartTheme;
