/**
 * @module charts/components/chart/chart-options
 * @description Pure ECharts option builders for every supported chart family.
 * @summary Framework-free functions that map a chart configuration plus rows
 * onto an ECharts option object. Keeping this out of the component makes the
 * mapping unit-testable without a DOM or an ECharts instance.
 */

import type { EChartsOption } from 'echarts';
import type {
  BarChartConfig,
  ChartConfig,
  ChartConfigInput,
  ChartRow,
  ChartType,
  LineChartConfig,
  PieChartConfig,
  ScatterChartConfig,
} from './chart/theme';
import { CHART_CONFIG_DEFAULTS, toPlainChartConfig } from './chart-config.models';

/** Default category field when a configuration omits it. */
const DEFAULT_X_FIELD = 'x';
/** Default value field when a configuration omits it. */
const DEFAULT_Y_FIELD = 'y';
/** Default pie name field when a configuration omits it. */
const DEFAULT_NAME_FIELD = 'name';
/** Default pie value field when a configuration omits it. */
const DEFAULT_VALUE_FIELD = 'value';
/** Top offset of the chart title, so it never shares a line with the legend. */
const TITLE_TOP = 4;
/** Top offset of the legend when a title is drawn above it. */
const LEGEND_TOP_UNDER_TITLE = 28;
/** Top offset of the legend without a title. */
const LEGEND_TOP = 24;
/** Top of the plot grid when a title and a legend are drawn above it. */
const GRID_TOP_WITH_TITLE = 76;
/** Top of the plot grid without a title. */
const GRID_TOP_WITHOUT_TITLE = 24;
/** Space under the plot grid: the grid contains the tick labels, the axis name is drawn below them. */
const GRID_BOTTOM = 48;
/** Distance between a horizontal axis and its name, clear of the tick labels. */
const AXIS_NAME_GAP = 30;

/**
 * @description Builds the title of a chart.
 * @summary The title is pinned to the top of the canvas so the legend below it never overlaps it
 * (BUG-23-11-2026-08). Upstream leaves the title at its default height, where it lands on the legend.
 * @param config the chart configuration.
 * @returns the ECharts title, or `undefined` without a title.
 * @memberOf module:charts/lib/charts/chart-options
 */
function chartTitle(config: { title?: string }): { text: string; left: 'center'; top: number } | undefined {
  return config.title ? { text: config.title, left: 'center', top: TITLE_TOP } : undefined;
}

/**
 * @description Top offset of the legend and of the plot grid of a chart.
 * @summary With a title, the legend sits right below it and the grid starts below both. Without a
 * title both keep their original positions.
 * @param config the chart configuration.
 * @returns the legend and grid top offsets.
 * @memberOf module:charts/lib/charts/chart-options
 */
function headerOffsets(config: { title?: string }): { legendTop: number; gridTop: number } {
  return config.title
    ? { legendTop: LEGEND_TOP_UNDER_TITLE, gridTop: GRID_TOP_WITH_TITLE }
    : { legendTop: LEGEND_TOP, gridTop: GRID_TOP_WITHOUT_TITLE };
}

/**
 * @description Builds the legend of a chart.
 * @param config the chart configuration.
 * @param selectedMode whether several series can be hidden at once.
 * @returns the ECharts legend.
 * @memberOf module:charts/lib/charts/chart-options
 */
function chartLegend(config: { title?: string; legend?: boolean }, selectedMode?: boolean): Record<string, unknown> {
  return {
    show: config.legend !== false,
    ...(selectedMode === undefined ? {} : { selectedMode }),
    top: headerOffsets(config).legendTop,
  };
}

/**
 * @description Builds the plot grid of a cartesian chart.
 * @summary `containLabel` keeps the tick labels inside the grid; the bottom room fits the axis name.
 * @param config the chart configuration.
 * @returns the ECharts grid.
 * @memberOf module:charts/lib/charts/chart-options
 */
function chartGrid(config: { title?: string }): Record<string, unknown> {
  return {
    left: 48,
    right: 24,
    top: headerOffsets(config).gridTop,
    bottom: GRID_BOTTOM,
    containLabel: true,
  };
}

/**
 * @description Completes a horizontal axis with its name centered under the tick labels.
 * @summary At the end of the axis the name ran past the right edge of the canvas and was clipped
 * (BUG-23-11-2026-08). A vertical axis keeps its name at the top of the axis.
 * @param axis the axis without its name placement.
 * @returns the axis with `nameLocation` and `nameGap`.
 * @memberOf module:charts/lib/charts/chart-options
 */
function horizontalNamedAxis(axis: { type: string; name: string }): Record<string, unknown> {
  return { ...axis, nameLocation: 'middle', nameGap: AXIS_NAME_GAP };
}

/**
 * @description Merges a configuration input with the family defaults.
 * @param type the chart family.
 * @param config the configuration input.
 * @returns the normalised plain configuration.
 * @memberOf module:charts/lib/charts/chart-options
 */
export function normalizeChartConfig(type: ChartType, config?: ChartConfigInput): ChartConfig {
  return {
    ...CHART_CONFIG_DEFAULTS[type],
    ...toPlainChartConfig(config),
  };
}

/**
 * @description Reads a column from a row, coercing it to a string key.
 * @param row the row.
 * @param field the column name.
 * @returns the row value or `undefined`.
 * @memberOf module:charts/lib/charts/chart-options
 */
export function chartRowValue(row: ChartRow, field: string): unknown {
  return row[field];
}

/**
 * @description Groups rows by a series field.
 * @summary When no series field is configured a single unnamed group is
 * returned; otherwise distinct values become named groups, preserving their
 * first-seen order.
 * @param rows the rows to group.
 * @param seriesField the optional grouping field.
 * @returns the grouped rows.
 * @memberOf module:charts/lib/charts/chart-options
 */
export function groupChartRows(rows: readonly ChartRow[], seriesField?: string): { name?: string; rows: ChartRow[] }[] {
  if (!seriesField) return [{ rows: [...rows] }];

  const groups = new Map<string, ChartRow[]>();
  for (const row of rows) {
    const key = String(row[seriesField] ?? '');
    const group = groups.get(key);
    if (group) group.push(row);
    else groups.set(key, [row]);
  }
  return [...groups.entries()].map(([name, groupRows]) => ({ name, rows: groupRows }));
}

/**
 * @description Collects the distinct category values across every row.
 * @param rows the rows to scan.
 * @param field the category field.
 * @returns the distinct category values in first-seen order.
 * @memberOf module:charts/lib/charts/chart-options
 */
export function chartCategories(rows: readonly ChartRow[], field: string): unknown[] {
  const seen = new Set<string>();
  const categories: unknown[] = [];
  for (const row of rows) {
    const value = row[field];
    const key = String(value);
    if (!seen.has(key)) {
      seen.add(key);
      categories.push(value);
    }
  }
  return categories;
}

/**
 * @description Aligns one series group with the shared category axis.
 * @summary Missing categories become `null` so grouped series stay aligned
 * instead of collapsing different categories together.
 * @param rows the rows of one series group.
 * @param categoryField the category field.
 * @param valueField the value field.
 * @param categories the shared categories.
 * @returns one value per category.
 * @memberOf module:charts/lib/charts/chart-options
 */
export function seriesValues(
  rows: readonly ChartRow[],
  categoryField: string,
  valueField: string,
  categories: readonly unknown[]
): unknown[] {
  const byCategory = new Map<string, unknown>();
  for (const row of rows) byCategory.set(String(row[categoryField]), row[valueField]);
  return categories.map((category) => byCategory.get(String(category)) ?? null);
}

/**
 * @description Builds the shared cartesian axes and grid for a configuration.
 * @param config the cartesian configuration.
 * @param horizontal whether the category axis is vertical (bar charts).
 * @returns the axis/grid fragment of the ECharts option.
 * @memberOf module:charts/lib/charts/chart-options
 */
function cartesianFragments(
  config: BarChartConfig,
  horizontal: boolean
): {
  grid: Record<string, unknown>;
  xAxis: Record<string, unknown>;
  yAxis: Record<string, unknown>;
} {
  const xField = config.xField || DEFAULT_X_FIELD;
  const categoryAxis = { type: 'category', name: xField };
  const valueAxis = { type: 'value' };
  return {
    grid: chartGrid(config),
    xAxis: horizontal ? valueAxis : horizontalNamedAxis(categoryAxis),
    yAxis: horizontal ? categoryAxis : valueAxis,
  };
}

/**
 * @description Builds the ECharts option for a line chart.
 * @param config the line configuration.
 * @param rows the rows to render.
 * @returns the ECharts option.
 * @memberOf module:charts/lib/charts/chart-options
 */
function buildLineOption(config: LineChartConfig, rows: readonly ChartRow[]): EChartsOption {
  const xField = config.xField || DEFAULT_X_FIELD;
  const yField = config.yField || DEFAULT_Y_FIELD;
  const groups = groupChartRows(rows, config.seriesField || undefined);
  const categories = chartCategories(rows, xField);
  const fragments = cartesianFragments(config, false);

  return {
    ...fragments,
    xAxis: { ...fragments.xAxis, data: categories },
    title: chartTitle(config),
    tooltip: config.tooltip === false ? undefined : { trigger: 'axis' },
    legend: chartLegend(config, true),
    series: groups.map((group) => ({
      type: 'line',
      name: group.name ?? yField,
      smooth: config.smooth === true,
      showSymbol: rows.length <= 32,
      areaStyle: config.area === true ? {} : undefined,
      data: seriesValues(group.rows, xField, yField, categories),
    })),
  } as EChartsOption;
}

/**
 * @description Builds the ECharts option for a bar chart.
 * @param config the bar configuration.
 * @param rows the rows to render.
 * @returns the ECharts option.
 * @memberOf module:charts/lib/charts/chart-options
 */
function buildBarOption(config: BarChartConfig, rows: readonly ChartRow[]): EChartsOption {
  const xField = config.xField || DEFAULT_X_FIELD;
  const yField = config.yField || DEFAULT_Y_FIELD;
  const horizontal = config.horizontal === true;
  const groups = groupChartRows(rows, config.seriesField || undefined);
  const categories = chartCategories(rows, xField);
  const fragments = cartesianFragments(config, horizontal);

  return {
    ...fragments,
    ...(horizontal
      ? { yAxis: { ...fragments.yAxis, data: categories } }
      : { xAxis: { ...fragments.xAxis, data: categories } }),
    title: chartTitle(config),
    tooltip: config.tooltip === false ? undefined : { trigger: 'axis' },
    legend: chartLegend(config),
    series: groups.map((group) => ({
      type: 'bar',
      name: group.name ?? yField,
      stack: config.stack === true ? 'total' : undefined,
      data: seriesValues(group.rows, xField, yField, categories),
    })),
  } as EChartsOption;
}

/**
 * @description Builds the ECharts option for a scatter chart.
 * @param config the scatter configuration.
 * @param rows the rows to render.
 * @returns the ECharts option.
 * @memberOf module:charts/lib/charts/chart-options
 */
function buildScatterOption(config: ScatterChartConfig, rows: readonly ChartRow[]): EChartsOption {
  const xField = config.xField || DEFAULT_X_FIELD;
  const yField = config.yField || DEFAULT_Y_FIELD;
  const groups = groupChartRows(rows, config.seriesField || undefined);

  return {
    grid: chartGrid(config),
    xAxis: horizontalNamedAxis({ type: 'value', name: xField }),
    yAxis: { type: 'value', name: yField },
    title: chartTitle(config),
    tooltip: config.tooltip === false ? undefined : { trigger: 'item' },
    legend: chartLegend(config),
    series: groups.map((group) => ({
      type: 'scatter',
      name: group.name ?? yField,
      symbolSize: config.symbolSize ?? 10,
      data: group.rows.map((row) => [row[xField], row[yField]]),
    })),
  } as EChartsOption;
}

/**
 * @description Builds the ECharts option for a pie chart.
 * @param config the pie configuration.
 * @param rows the rows to render.
 * @returns the ECharts option.
 * @memberOf module:charts/lib/charts/chart-options
 */
function buildPieOption(config: PieChartConfig, rows: readonly ChartRow[]): EChartsOption {
  const nameField = config.nameField || DEFAULT_NAME_FIELD;
  const valueField = config.valueField || DEFAULT_VALUE_FIELD;

  return {
    title: chartTitle(config),
    tooltip: config.tooltip === false ? undefined : { trigger: 'item' },
    legend: chartLegend(config),
    series: [
      {
        type: 'pie',
        radius: config.radius || '60%',
        data: rows.map((row, index) => ({
          name: String(row[nameField] ?? index),
          value: Number(row[valueField] ?? 0),
        })),
      },
    ],
  } as EChartsOption;
}

/**
 * @description Builds the ECharts option for a chart family.
 * @summary The function is pure and deterministic: identical config and rows
 * always produce the same option graph.
 * @param type the chart family.
 * @param config the configuration input.
 * @param rows the rows to render.
 * @returns the ECharts option.
 * @memberOf module:charts/lib/charts/chart-options
 */
export function buildChartOption(
  type: ChartType,
  config: ChartConfigInput,
  rows: readonly ChartRow[] = []
): EChartsOption {
  const normalized = normalizeChartConfig(type, config);

  switch (type) {
    case 'bar':
      return buildBarOption(normalized as BarChartConfig, rows);
    case 'pie':
      return buildPieOption(normalized as PieChartConfig, rows);
    case 'scatter':
      return buildScatterOption(normalized as ScatterChartConfig, rows);
    case 'line':
    default:
      return buildLineOption(normalized as LineChartConfig, rows);
  }
}
