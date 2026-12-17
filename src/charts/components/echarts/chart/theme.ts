/**
 * @module charts/components/echarts/chart/theme
 * @description Chart component theme and public chart types.
 * @summary Holds the Tailwind slots and the public data/configuration shapes used
 * by the chart components, option builders and virtual-dataset helpers.
 */

import type { Model } from '@decaf-ts/decorator-validation';

/**
 * @description Chart families exposed by this entry point.
 * @summary Each family maps to a chart wrapper and a decorated configuration model.
 * @typedef ChartType
 * @memberOf module:charts/components/echarts/chart/theme
 */
export type ChartType = 'line' | 'bar' | 'pie' | 'scatter';

/** Chart family rendered by `ngx-decaf-chart` directly. */
export const CHART_DEFAULT_TYPE: ChartType = 'line';

/** Maximum number of rows included in the screen-reader table. */
// TODO(AD-017): Check this cap with a screen reader in the browser during the second round before finalizing it.
export const CHART_TABLE_ROW_LIMIT = 200;

/**
 * @description Series palette chains used for chart series in light mode.
 * @summary Each entry is a two-step `--dcf-color-*` chain: the shade token first, its base token
 * second. The chart component reads the chain from the host computed style, the first token that
 * resolves wins, and the terminal `var(--dcf-color-…)` expression renders when none does.
 * @const CHART_LIGHT_SERIES_TOKENS
 * @type {ReadonlyArray<readonly [string, string]>}
 * @memberOf module:charts/components/echarts/chart/theme
 */
export const CHART_LIGHT_SERIES_TOKENS = [
  ['--dcf-color-primary-shade', '--dcf-color-primary'],
  ['--dcf-color-secondary-shade', '--dcf-color-secondary'],
  ['--dcf-color-tertiary-shade', '--dcf-color-tertiary'],
  ['--dcf-color-danger-shade', '--dcf-color-danger'],
  ['--dcf-color-medium-shade', '--dcf-color-medium'],
] as const;

/**
 * @description Series palette chains used for chart series in dark mode.
 * @summary Each entry is a two-step `--dcf-color-*` chain: the base token first, its shade token
 * second; danger and warning use their own palette tokens. The terminal `var(--dcf-color-…)`
 * expression renders when no token resolves.
 * @const CHART_DARK_SERIES_TOKENS
 * @type {ReadonlyArray<readonly [string, string]>}
 * @memberOf module:charts/components/echarts/chart/theme
 */
export const CHART_DARK_SERIES_TOKENS = [
  ['--dcf-color-primary', '--dcf-color-primary-shade'],
  ['--dcf-color-secondary', '--dcf-color-secondary-shade'],
  ['--dcf-color-tertiary', '--dcf-color-tertiary-shade'],
  ['--dcf-color-danger', '--dcf-color-danger-shade'],
  ['--dcf-color-warning', '--dcf-color-warning-shade'],
] as const;

/**
 * @description Token chain of the chart text channel.
 * @summary `--dcf-text-color` first, the terminal `--dcf-color-gray-9` palette token last.
 * @const CHART_TEXT_TOKEN_CHAIN
 * @type {readonly [string, string]}
 * @memberOf module:charts/components/echarts/chart/theme
 */
export const CHART_TEXT_TOKEN_CHAIN = ['--dcf-text-color', '--dcf-color-gray-9'] as const;

/**
 * @description Token chain of the chart background channel.
 * @summary `--dcf-background-color` first, the terminal `--dcf-color-gray-1` palette token last.
 * @const CHART_BACKGROUND_TOKEN_CHAIN
 * @type {readonly [string, string]}
 * @memberOf module:charts/components/echarts/chart/theme
 */
export const CHART_BACKGROUND_TOKEN_CHAIN = ['--dcf-background-color', '--dcf-color-gray-1'] as const;

/**
 * @description Token chain of the chart grid and split-line channel.
 * @summary `--dcf-border-color` first, the terminal `--dcf-color-gray-2` palette token last.
 * @const CHART_GRID_TOKEN_CHAIN
 * @type {readonly [string, string]}
 * @memberOf module:charts/components/echarts/chart/theme
 */
export const CHART_GRID_TOKEN_CHAIN = ['--dcf-border-color', '--dcf-color-gray-2'] as const;

/** Distinct chart symbols used to supplement series colour in dense and forced-color views. */
export const CHART_SERIES_SYMBOLS = ['circle', 'rect', 'roundRect', 'triangle', 'diamond', 'pin', 'arrow'] as const;

/** All chart families supported by the entry point. */
export const CHART_TYPES: readonly ChartType[] = ['line', 'bar', 'pie', 'scatter'];

/**
 * @description A single row rendered by a chart.
 * @summary Plain records and model instances are normalized to this shape before rendering.
 * @typedef ChartRow
 * @memberOf module:charts/components/echarts/chart/theme
 */
export type ChartRow = Record<string, unknown>;

/**
 * @description Fields shared by every cartesian chart configuration.
 * @summary Line, bar and scatter configurations extend this shape; pie charts use slice fields.
 * @typedef CartesianChartConfig
 * @memberOf module:charts/components/echarts/chart/theme
 */
export interface CartesianChartConfig {
  /** Optional chart title. */
  title?: string;
  /** Field used for the horizontal/category axis. */
  xField?: string;
  /** Field used for the value axis. */
  yField?: string;
  /** Optional field whose distinct values become one series each. */
  seriesField?: string;
  /** Whether the legend is rendered. */
  legend?: boolean;
  /** Whether the tooltip is rendered. */
  tooltip?: boolean;
}

/**
 * @description Configuration accepted by a line chart.
 * @summary Adds line smoothing and area fill to the shared cartesian fields.
 * @typedef LineChartConfig
 * @memberOf module:charts/components/echarts/chart/theme
 */
export interface LineChartConfig extends CartesianChartConfig {
  /** Render the line with monotone cubic smoothing. */
  smooth?: boolean;
  /** Fill the area below the line. */
  area?: boolean;
}

/**
 * @description Configuration accepted by a bar chart.
 * @summary Adds stacking and horizontal orientation to the shared cartesian fields.
 * @typedef BarChartConfig
 * @memberOf module:charts/components/echarts/chart/theme
 */
export interface BarChartConfig extends CartesianChartConfig {
  /** Stack series on top of each other. */
  stack?: boolean;
  /** Swap the category and value axes. */
  horizontal?: boolean;
}

/**
 * @description Configuration accepted by a scatter chart.
 * @summary Adds the rendered symbol size to the shared cartesian fields.
 * @typedef ScatterChartConfig
 * @memberOf module:charts/components/echarts/chart/theme
 */
export interface ScatterChartConfig extends CartesianChartConfig {
  /** Rendered symbol size in pixels. */
  symbolSize?: number;
}

/**
 * @description Configuration accepted by a pie chart.
 * @summary Maps slice name and value fields plus an ECharts radius expression.
 * @typedef PieChartConfig
 * @memberOf module:charts/components/echarts/chart/theme
 */
export interface PieChartConfig {
  /** Optional chart title. */
  title?: string;
  /** Field used for slice names. */
  nameField?: string;
  /** Field used for slice values. */
  valueField?: string;
  /** ECharts radius expression (for example `'60%'`). */
  radius?: string;
  /** Whether the legend is rendered. */
  legend?: boolean;
  /** Whether the tooltip is rendered. */
  tooltip?: boolean;
}

/**
 * @description Union of every chart configuration.
 * @summary Lets callers and option builders accept the family-specific shape.
 * @typedef ChartConfig
 * @memberOf module:charts/components/echarts/chart/theme
 */
export type ChartConfig = LineChartConfig | BarChartConfig | PieChartConfig | ScatterChartConfig;

/**
 * @description Accepted value for the chart configuration model.
 * @summary A plain config, decorated model instance, or no supplied config.
 * @typedef ChartConfigInput
 * @memberOf module:charts/components/echarts/chart/theme
 */
export type ChartConfigInput = ChartConfig | Model | null | undefined;

/**
 * @description Serializable source produced from dataset rows.
 * @summary Mirrors the source and dimensions fields used by ECharts dataset options.
 * @typedef ChartDatasetSource
 * @memberOf module:charts/components/echarts/chart/theme
 */
export interface ChartDatasetSource {
  /** Rows keyed by dimension name. */
  source: ChartRow[];
  /** Dimension names discovered on the first row. */
  dimensions: string[];
}

/** Tailwind class slots rendered by the chart component template. */
export interface IChartTheme {
  readonly root: string;
  readonly form: string;
  readonly canvas: string;
  readonly tableWrapper: string;
  readonly table: string;
  readonly caption: string;
  readonly emptyText: string;
}

/** Tailwind theme contract for the chart component. */
export const chartTheme = {
  root: 'dcf-chart flex min-h-40 min-w-0 w-full flex-col gap-4 text-gray-900 dark:text-white',
  form: 'dcf-chart__form block w-full flex-none',
  canvas: 'dcf-chart__canvas block min-h-40 min-w-0 w-full flex-1',
  tableWrapper: 'dcf-chart__table-wrapper sr-only',
  table: 'dcf-chart__table',
  caption: 'dcf-chart__caption',
  emptyText: 'dcf-chart__empty text-gray-700 dark:text-gray-300',
} as const satisfies IChartTheme;
