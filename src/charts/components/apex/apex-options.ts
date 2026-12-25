/**
 * @module charts/components/apex/apex-options
 * @description Pure ApexCharts option builders.
 * @summary Framework-free mapping from a chart configuration plus rows onto an ApexCharts options
 * object, reusing the row grouping helpers of the ECharts builders. The look follows the TailAdmin
 * Angular demo (pill columns rounded at both ends, 2px strokes over a vertical gradient fill on the
 * line family, donut with the total in its hole, light radar polygons, radial gauges); only the
 * look is taken from it, every color comes from the palette.
 */

import type { ApexLegend, ApexOptions } from 'apexcharts';
import { chartCategories, groupChartRows, seriesValues } from '../echarts/chart-options';
import type { BarChartConfig, ChartRow, LineChartConfig, ScatterChartConfig } from '../echarts/chart/theme';
import type {
  ApexChartConfig,
  ApexChartType,
  ApexFunnelChartConfig,
  ApexHeatmapChartConfig,
  ApexPieChartConfig,
  ApexRadarChartConfig,
  ApexRadialChartConfig,
  ApexTreemapChartConfig,
} from './apex-config';

export type { ApexChartType } from './apex-config';

/** Container width, in pixels, below which the x-axis labels are rotated. */
export const APEX_LABEL_ROTATION_WIDTH = 480;

/** Label settings of a category axis. */
export interface IApexAxisLabels {
  /** Rotation of the labels in degrees. */
  readonly rotate: number;
  /** Whether the rotation is applied whatever the space available. */
  readonly rotateAlways?: boolean;
  /** Whether a label that would overlap the previous one is hidden. */
  readonly hideOverlappingLabels: boolean;
}

/**
 * @description Builds the x-axis label settings for the width of the chart container.
 * @summary Below {@link APEX_LABEL_ROTATION_WIDTH} the labels are rotated and never hidden, so
 * they neither collide nor disappear on a narrow container (BUG-23-11-2026-09). From that width on
 * they stay horizontal with the default overlap handling. Upstream sends no label settings and
 * keeps the ApexCharts defaults, which collide and hide labels on narrow containers.
 * @param containerWidth the content width of the chart container in pixels; unknown (or not laid
 * out yet) keeps the labels horizontal.
 * @returns the ApexCharts `xaxis.labels` settings.
 * @memberOf module:charts/components/apex/apex-options
 */
export function apexXAxisLabels(containerWidth?: number): IApexAxisLabels {
  // a zero or negative width belongs to a host that is not laid out yet: unknown, like `undefined`
  if (containerWidth !== undefined && containerWidth > 0 && containerWidth < APEX_LABEL_ROTATION_WIDTH) {
    return { rotate: -45, rotateAlways: true, hideOverlappingLabels: false };
  }
  return { rotate: 0, hideOverlappingLabels: true };
}

/** Type-scale steps resolved from the host's computed `--text-*` values. */
export interface IApexFontSizes {
  /** `--text-xs` step (axis labels). */
  readonly xs: string;
  /** `--text-sm` step (legend and donut labels). */
  readonly sm: string;
  /** `--text-base` step (radial gauge labels). */
  readonly base: string;
  /** `--text-lg` step. */
  readonly lg: string;
  /** `--text-xl` step. */
  readonly xl: string;
}

/** Desktop reference font sizes used when the palette carries no resolved `fontSizes`. */
export const APEX_FONT_SIZE_FALLBACKS: IApexFontSizes = {
  xs: '12px',
  sm: '14px',
  base: '16px',
  lg: '17px',
  xl: '21px',
};

/** Tailwind's fixed `text-2xl` step (24px in both widths) used by the donut value. */
const APEX_DONUT_VALUE_FONT_SIZE = '24px';

/** Radial semi gauge display value: documented display exception with no close derived step. */
const APEX_RADIAL_SEMI_FONT_SIZE = '40px';

/** Radius, in pixels, of the discrete marker drawn for an isolated line point (BUG-25-12-2026-02). */
const APEX_LONE_POINT_MARKER_SIZE = 4;

/** Screen-reader strings ApexCharts reads from the active locale's `a11y` section. */
export interface IApexAccessibilityStrings {
  /** Legend item label template; Apex replaces `{name}` and `{state}`. */
  readonly legendItem: string;
  /** Visible state word used by `legendItem`. */
  readonly visible: string;
  /** Hidden state word used by `legendItem`. */
  readonly hidden: string;
  /** Keyboard zoom-in announcement. */
  readonly zoomedIn: string;
  /** Keyboard zoom-out announcement. */
  readonly zoomedOut: string;
  /** Keyboard zoom-reset announcement. */
  readonly zoomReset: string;
  /** Keyboard pan-left announcement. */
  readonly pannedLeft: string;
  /** Keyboard pan-right announcement. */
  readonly pannedRight: string;
}

/**
 * @description Translated accessibility labels consumed by the Apex option builders.
 * @summary One optional typed seam carries the chart accessible description, the Apex locale
 * name and the translated `a11y` strings for the labels ApexCharts emits (the SVG label/`desc`
 * and the legend item labels and keyboard announcements).
 * @interface IApexAccessibilityLabels
 * @memberOf module:charts/components/apex/apex-options
 */
export interface IApexAccessibilityLabels {
  /** Chart accessible description, used for the SVG label and `desc`. */
  readonly description: string;
  /** Apex locale name (for example `en` or `pt`); empty or absent keeps Apex's default locale data. */
  readonly localeName?: string;
  /** Screen-reader strings set on the chart's Apex locale. */
  readonly a11y: IApexAccessibilityStrings;
}

/**
 * @description Maps the accessibility localization onto the ApexCharts `chart` option fields.
 * @summary Sets the chart accessible description and, when a locale name is given, registers an
 * Apex locale carrying the translated `a11y` strings as the default locale. ApexCharts merges
 * the partial locale over its bundled `en` catalog and deep-merges `chart.accessibility` over its
 * defaults, so accessibility, announcements and keyboard navigation stay enabled.
 * @param accessibility the translated accessibility labels; absent leaves Apex defaults untouched.
 * @returns the `chart` fields to spread into the family options.
 * @memberOf module:charts/components/apex/apex-options
 */
function apexChartLocalization(accessibility?: IApexAccessibilityLabels): Partial<NonNullable<ApexOptions['chart']>> {
  if (!accessibility) return {};
  const chart: Partial<NonNullable<ApexOptions['chart']>> = {
    accessibility: { description: accessibility.description },
  };
  if (accessibility.localeName) {
    chart.locales = [{ name: accessibility.localeName, options: { a11y: { ...accessibility.a11y } } }];
    chart.defaultLocale = accessibility.localeName;
  }
  return chart;
}

/** Colors and font resolved from the active palette, handed to the builders. */
export interface IApexPalette {
  /** Series colors in order. */
  readonly colors: readonly string[];
  /** Text color of axes, legend and tooltip. */
  readonly text: string;
  /** Grid line color. */
  readonly grid: string;
  /** Apex theme mode. */
  readonly mode: 'light' | 'dark';
  /** Font family inherited from the host. */
  readonly fontFamily: string;
  /** Type-scale steps resolved from the host's computed `--text-*` values; absent keeps the desktop fallbacks. */
  readonly fontSizes?: IApexFontSizes;
}

/** Resolves a palette type-scale step, falling back to the desktop reference value. */
function apexFont(palette: IApexPalette, step: keyof IApexFontSizes): string {
  return palette.fontSizes?.[step] ?? APEX_FONT_SIZE_FALLBACKS[step];
}

/**
 * @description Formats an axis tick compactly: `0`, `5`, `20K`.
 * @param value the tick value.
 * @returns the label.
 * @memberOf module:charts/components/apex/apex-options
 */
export function apexCompact(value: number): string {
  if (value === 0) return '0';
  return Math.abs(value) >= 1000 ? `${Math.round(value / 1000)}K` : String(value);
}

/**
 * @description Formats the total in the donut hole: `12.5K`, `13K`, `950`.
 * @summary Keeps one decimal for a fractional thousand, where {@link apexCompact} rounds it away;
 * whole thousands and values below one thousand read as in the reference.
 * @param value the sum of the slices.
 * @returns the label.
 * @memberOf module:charts/components/apex/apex-options
 */
function apexDonutTotal(value: number): string {
  if (value === 0) return '0';
  return Math.abs(value) >= 1000 ? `${Math.round(value / 100) / 10}K` : String(value);
}

/**
 * @description Repeats the palette so there is one color per series or slice.
 * @param colors the palette colors.
 * @param count the number of series or slices.
 * @returns exactly `count` colors, cycling through the palette.
 * @memberOf module:charts/components/apex/apex-options
 */
export function apexCycleColors(colors: readonly string[], count: number): string[] {
  return Array.from({ length: Math.max(count, 1) }, (_, index) => colors[index % colors.length]);
}

/** Legend look shared by every family: round 5px markers and the demo spacing. */
function apexLegend(
  show: boolean,
  position: 'top' | 'bottom',
  horizontalAlign: 'left' | 'center',
  palette: IApexPalette
): ApexLegend {
  return {
    show,
    position,
    horizontalAlign,
    fontSize: apexFont(palette, 'sm'),
    markers: { size: 5, shape: 'circle', strokeWidth: 0, offsetX: -2 },
    itemMargin: { horizontal: 10, vertical: 0 },
  };
}

/**
 * @description Builds the ApexCharts options of a bar chart.
 * @summary Reference columns are pills rounded at both ends; the legend is hidden for a single
 * series, drawn top-left for several, and an explicit `legend` flag always wins.
 * @param config the bar configuration.
 * @param rows the rows to render.
 * @param palette the resolved palette.
 * @param height the chart height in pixels.
 * @param containerWidth the content width of the chart container in pixels; it drives the x-axis
 * label settings, and an unknown width keeps the labels horizontal.
 * @param accessibility the translated accessibility labels; absent leaves Apex defaults untouched.
 * @returns the ApexCharts options.
 * @memberOf module:charts/components/apex/apex-options
 */
export function buildApexBarOptions(
  config: BarChartConfig,
  rows: readonly ChartRow[],
  palette: IApexPalette,
  height: number | string,
  containerWidth?: number,
  accessibility?: IApexAccessibilityLabels
): ApexOptions {
  const xField = config.xField || 'x';
  const yField = config.yField || 'y';
  const categories = chartCategories(rows, xField);
  const groups = groupChartRows(rows, config.seriesField || undefined);
  // the reference draws no legend for a single series; an explicit `legend` flag always wins
  const showLegend = config.legend === false ? false : config.legend === true || groups.length > 1;
  return {
    series: groups.map((group) => ({
      name: group.name ?? yField,
      data: seriesValues(group.rows, xField, yField, categories) as (number | null)[],
    })),
    chart: {
      type: 'bar',
      height,
      fontFamily: palette.fontFamily,
      foreColor: palette.text,
      background: 'transparent',
      ...apexChartLocalization(accessibility),
      stacked: config.stack === true,
      toolbar: { show: false },
    },
    theme: { mode: palette.mode },
    colors: [...palette.colors],
    title: config.title ? { text: config.title, align: 'center' } : undefined,
    plotOptions: {
      bar: {
        horizontal: config.horizontal === true,
        columnWidth: '39%',
        borderRadius: 8,
        borderRadiusApplication: 'around',
      },
    },
    dataLabels: { enabled: false },
    // the transparent stroke spaces grouped columns; on a stack it would cut a gap into every column
    stroke: config.stack === true ? { show: false } : { show: true, width: 4, colors: ['transparent'] },
    xaxis: {
      categories: categories.map(String),
      // the categories sit on the y-axis of a horizontal bar chart: its x-axis labels are values
      labels:
        config.horizontal === true
          ? { formatter: (value: string) => apexCompact(Number(value)), style: { fontSize: apexFont(palette, 'xs') } }
          : { ...apexXAxisLabels(containerWidth), style: { fontSize: apexFont(palette, 'xs') } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      title: { text: undefined },
      // the value axis of a horizontal bar chart is the x-axis, so its labels are left alone here
      labels: config.horizontal === true ? undefined : { formatter: apexCompact, style: { fontSize: apexFont(palette, 'xs') } },
    },
    legend: apexLegend(showLegend, 'top', 'left', palette),
    grid: { borderColor: palette.grid, strokeDashArray: 0, yaxis: { lines: { show: true } } },
    fill: { opacity: 1 },
    tooltip: { enabled: config.tooltip !== false, theme: palette.mode, x: { show: false } },
  };
}

/**
 * @description Discrete marker entries for isolated line points.
 * @summary A point with no non-null neighbor on either side (a gap at both sides, the first
 * or last point next to a gap, or the only point of the series) draws no line segment, and the
 * builder's `markers.size: 0` leaves ApexCharts' implicit null dot at 1px radius (or invisible
 * at the chart edges). One discrete marker per such point gives it a visible dot in its series
 * color while every other point keeps `markers.size: 0`. Out-of-range neighbors count as gaps.
 * @param series the grouped series data (null for missing categories).
 * @param colors the resolved color of each series, by index.
 * @returns the `markers.discrete` entries (empty when no point is isolated).
 * @memberOf module:charts/components/apex/apex-options
 */
function apexLonePointMarkers(
  series: readonly { data: readonly (number | null)[] }[],
  colors: readonly string[]
): NonNullable<NonNullable<ApexOptions['markers']>['discrete']> {
  const markers: NonNullable<NonNullable<ApexOptions['markers']>['discrete']> = [];
  series.forEach((entry, seriesIndex) => {
    entry.data.forEach((value, dataPointIndex) => {
      if (value === null || value === undefined) return;
      const previous = dataPointIndex > 0 ? entry.data[dataPointIndex - 1] : null;
      const next = dataPointIndex < entry.data.length - 1 ? entry.data[dataPointIndex + 1] : null;
      if ((previous !== null && previous !== undefined) || (next !== null && next !== undefined)) return;
      markers.push({
        seriesIndex,
        dataPointIndex,
        size: APEX_LONE_POINT_MARKER_SIZE,
        fillColor: colors[seriesIndex],
        strokeColor: colors[seriesIndex],
      });
    });
  });
  return markers;
}

/**
 * @description Builds the ApexCharts options of a line chart.
 * @summary Follows the tailwind-angular `line-chart-one` reference and draws as an area chart
 * (`chart.type: 'area'`): a solid 2px line over a vertical light gradient, the only shape
 * ApexCharts fills under the stroke. Hidden markers, hidden toolbar and only horizontal grid
 * lines. `area: false` keeps a plain solid line with no fill; the legend stays hidden unless
 * `legend: true` is set. `smooth` selects the smooth curve, a straight one otherwise.
 * @param config the line configuration.
 * @param rows the rows to render.
 * @param palette the resolved palette.
 * @param height the chart height in pixels.
 * @param containerWidth the content width of the chart container in pixels; it drives the x-axis
 * label settings, and an unknown width keeps the labels horizontal.
 * @param accessibility the translated accessibility labels; absent leaves Apex defaults untouched.
 * @returns the ApexCharts options.
 * @memberOf module:charts/components/apex/apex-options
 */
export function buildApexLineOptions(
  config: LineChartConfig,
  rows: readonly ChartRow[],
  palette: IApexPalette,
  height: number | string,
  containerWidth?: number,
  accessibility?: IApexAccessibilityLabels
): ApexOptions {
  const xField = config.xField || 'x';
  const yField = config.yField || 'y';
  const categories = chartCategories(rows, xField);
  const groups = groupChartRows(rows, config.seriesField || undefined);
  const lineSeries = groups.map((group) => ({
    name: group.name ?? yField,
    data: seriesValues(group.rows, xField, yField, categories) as (number | null)[],
  }));
  // ApexCharts fills under a line only when the chart type is 'area'; `area: false` opts out to a plain line
  const area = config.area !== false;
  return {
    series: lineSeries,
    chart: {
      type: area ? 'area' : 'line',
      height,
      fontFamily: palette.fontFamily,
      foreColor: palette.text,
      background: 'transparent',
      ...apexChartLocalization(accessibility),
      toolbar: { show: false },
    },
    theme: { mode: palette.mode },
    colors: [...palette.colors],
    title: config.title ? { text: config.title, align: 'center' } : undefined,
    stroke: { curve: config.smooth === true ? 'smooth' : 'straight', width: 2 },
    // `type: 'solid'` is explicit so a live switch from area to line drops the merged gradient
    fill: area ? { type: 'gradient', gradient: { type: 'vertical', opacityFrom: 0.2, opacityTo: 0 } } : { type: 'solid', opacity: 1 },
    markers: {
      size: 0,
      colors: ['#ffffff'],
      strokeColors: [...palette.colors],
      strokeWidth: 2,
      hover: { size: 5 },
      discrete: apexLonePointMarkers(lineSeries, apexCycleColors(palette.colors, lineSeries.length)),
    },
    dataLabels: { enabled: false },
    xaxis: {
      type: 'category',
      categories: categories.map(String),
      labels: { ...apexXAxisLabels(containerWidth), style: { fontSize: apexFont(palette, 'xs') } },
      axisBorder: { show: false },
      axisTicks: { show: false },
      tooltip: { enabled: false },
    },
    yaxis: { title: { text: undefined }, labels: { formatter: apexCompact, style: { fontSize: apexFont(palette, 'xs') } } },
    legend: apexLegend(config.legend === true, 'top', 'left', palette),
    grid: {
      position: 'back',
      borderColor: palette.grid,
      strokeDashArray: 0,
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    tooltip: { enabled: config.tooltip !== false, theme: palette.mode, shared: true, intersect: false },
  };
}

/**
 * @description Builds the ApexCharts options of a pie chart.
 * @summary A donut (default) with the total of the slices in its hole, or a full pie. The hole is
 * 65% of the outer diameter and the total keeps one decimal for a fractional thousand. One slice
 * per row; the slice colors cycle through the palette.
 * @param config the pie configuration.
 * @param rows the rows to render.
 * @param palette the resolved palette.
 * @param height the chart height in pixels.
 * @param totalLabel the caption under the total in the donut hole.
 * @param accessibility the translated accessibility labels; absent leaves Apex defaults untouched.
 * @returns the ApexCharts options.
 * @memberOf module:charts/components/apex/apex-options
 */
export function buildApexPieOptions(
  config: ApexPieChartConfig,
  rows: readonly ChartRow[],
  palette: IApexPalette,
  height: number | string,
  totalLabel = 'Total',
  accessibility?: IApexAccessibilityLabels
): ApexOptions {
  const nameField = config.nameField || 'name';
  const valueField = config.valueField || 'value';
  const donut = config.donut !== false;
  const total = (w: { globals: { seriesTotals: number[] } }): string =>
    apexDonutTotal(w.globals.seriesTotals.reduce((sum, value) => sum + value, 0));
  return {
    series: rows.map((row) => Number(row[valueField]) || 0),
    labels: rows.map((row) => String(row[nameField] ?? '')),
    chart: {
      type: donut ? 'donut' : 'pie',
      height,
      fontFamily: palette.fontFamily,
      foreColor: palette.text,
      background: 'transparent',
      ...apexChartLocalization(accessibility),
    },
    theme: { mode: palette.mode },
    colors: apexCycleColors(palette.colors, rows.length),
    title: config.title ? { text: config.title, align: 'center' } : undefined,
    plotOptions: {
      pie: {
        expandOnClick: false,
        // a plain pie carries no hole, so no total label either
        donut: donut
          ? {
              size: '65%',
              background: 'transparent',
              labels: {
                show: true,
                name: { show: true, offsetY: 20, fontSize: apexFont(palette, 'sm'), fontWeight: '400', color: palette.text },
                value: {
                  show: true,
                  offsetY: -14,
                  fontSize: APEX_DONUT_VALUE_FONT_SIZE,
                  fontWeight: '600',
                  color: palette.text,
                  formatter: (value: string) => apexCompact(Number(value)),
                },
                total: {
                  show: true,
                  showAlways: true,
                  label: totalLabel,
                  fontSize: apexFont(palette, 'sm'),
                  fontWeight: '400',
                  color: palette.text,
                  formatter: total,
                },
              },
            }
          : {},
      },
    },
    states: { hover: { filter: { type: 'none' } }, active: { filter: { type: 'none' } } },
    dataLabels: { enabled: false },
    stroke: { show: false, width: 0 },
    legend: apexLegend(config.legend !== false, 'bottom', 'center', palette),
    tooltip: { enabled: config.tooltip !== false, theme: palette.mode, fillSeriesColor: false },
  };
}

/**
 * @description Builds the ApexCharts options of a radar chart.
 * @summary Light polygons, 2px strokes, small markers and a translucent fill, one series per
 * `seriesField` value over shared axes.
 * @param config the radar configuration.
 * @param rows the rows to render.
 * @param palette the resolved palette.
 * @param height the chart height in pixels.
 * @param accessibility the translated accessibility labels; absent leaves Apex defaults untouched.
 * @returns the ApexCharts options.
 * @memberOf module:charts/components/apex/apex-options
 */
export function buildApexRadarOptions(
  config: ApexRadarChartConfig,
  rows: readonly ChartRow[],
  palette: IApexPalette,
  height: number | string,
  accessibility?: IApexAccessibilityLabels
): ApexOptions {
  const xField = config.xField || 'x';
  const yField = config.yField || 'y';
  const categories = chartCategories(rows, xField);
  const groups = groupChartRows(rows, config.seriesField || undefined);
  const colors = apexCycleColors(palette.colors, groups.length);
  return {
    series: groups.map((group) => ({
      name: group.name ?? yField,
      data: seriesValues(group.rows, xField, yField, categories) as (number | null)[],
    })),
    labels: categories.map(String),
    chart: {
      type: 'radar',
      height,
      fontFamily: palette.fontFamily,
      foreColor: palette.text,
      background: 'transparent',
      ...apexChartLocalization(accessibility),
      toolbar: { show: false },
    },
    theme: { mode: palette.mode },
    colors,
    title: config.title ? { text: config.title, align: 'center' } : undefined,
    fill: { opacity: config.filled === false ? 0 : 0.15 },
    stroke: { show: true, width: 2, colors },
    markers: { size: 3, colors, strokeWidth: 0 },
    dataLabels: { enabled: false },
    plotOptions: {
      radar: {
        polygons: { strokeColors: palette.grid, connectorColors: palette.grid, fill: { colors: ['transparent'] } },
      },
    },
    yaxis: {
      show: true,
      min: 0,
      labels: {
        style: { fontSize: apexFont(palette, 'xs') },
        formatter: (value: number) => (value === 0 ? '' : apexCompact(value)),
      },
    },
    xaxis: { labels: { style: { fontSize: apexFont(palette, 'xs') } } },
    legend: apexLegend(config.legend !== false, 'bottom', 'center', palette),
    tooltip: { enabled: config.tooltip !== false, theme: palette.mode },
  };
}

/**
 * @description Builds the ApexCharts options of a radial chart (`radialBar`).
 * @summary One ring per row sized by its percentage, over a full-width track. `semi` draws half
 * circle gauges with the value in the middle; otherwise full rings with the name above the value.
 * @param config the radial configuration.
 * @param rows the rows to render.
 * @param palette the resolved palette.
 * @param height the chart height in pixels.
 * @param totalLabel the caption of the total shown in the middle when there are several rings.
 * @param accessibility the translated accessibility labels; absent leaves Apex defaults untouched.
 * @returns the ApexCharts options.
 * @memberOf module:charts/components/apex/apex-options
 */
export function buildApexRadialOptions(
  config: ApexRadialChartConfig,
  rows: readonly ChartRow[],
  palette: IApexPalette,
  height: number | string,
  totalLabel = 'Total',
  accessibility?: IApexAccessibilityLabels
): ApexOptions {
  const nameField = config.nameField || 'name';
  const valueField = config.valueField || 'value';
  const semi = config.semi === true;
  const percent = (value: number): string => `${value}%`;
  return {
    series: rows.map((row) => Number(row[valueField]) || 0),
    labels: rows.map((row) => String(row[nameField] ?? '')),
    chart: {
      type: 'radialBar',
      height,
      fontFamily: palette.fontFamily,
      foreColor: palette.text,
      background: 'transparent',
      ...apexChartLocalization(accessibility),
      toolbar: { show: false },
    },
    theme: { mode: palette.mode },
    colors: apexCycleColors(palette.colors, rows.length),
    title: config.title ? { text: config.title, align: 'center' } : undefined,
    plotOptions: {
      radialBar: {
        startAngle: semi ? -90 : 0,
        endAngle: semi ? 90 : 360,
        hollow: { size: semi ? '82%' : '70%', background: 'transparent' },
        track: { background: palette.grid, strokeWidth: '100%' },
        dataLabels: {
          show: true,
          name: { show: !semi, fontSize: apexFont(palette, 'base'), fontWeight: '700', color: palette.text, offsetY: -8 },
          value: {
            show: true,
            fontSize: semi ? APEX_RADIAL_SEMI_FONT_SIZE : apexFont(palette, 'base'),
            fontWeight: semi ? '600' : '400',
            color: palette.text,
            offsetY: semi ? -30 : 8,
            formatter: (value: number) => percent(value),
          },
          total: {
            show: rows.length > 1,
            label: totalLabel,
            color: palette.text,
            formatter: (w: { globals: { seriesTotals: number[] } }) =>
              percent(
                Math.round(
                  (w.globals.seriesTotals.reduce((sum, value) => sum + value, 0) / w.globals.seriesTotals.length) * 100
                ) / 100
              ),
          },
        },
      },
    },
    stroke: { lineCap: semi ? 'round' : 'butt' },
    legend: apexLegend(config.legend === true, 'bottom', 'center', palette),
    tooltip: { enabled: config.tooltip !== false, theme: palette.mode },
  };
}

/** Fill opacity of the marks that carry their label inside: the text color stays readable over any series color. */
const APEX_LABELED_FILL_OPACITY = 0.3;

/** Marker shape per series, so scatter series differ by more than color. */
const APEX_SCATTER_SHAPES: ('circle' | 'square' | 'triangle' | 'diamond')[] = ['circle', 'square', 'triangle', 'diamond'];

/** Reads a number; `undefined` for a missing or unreadable value, which `Number(null)` would turn into zero. */
function apexNumber(value: unknown): number | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

/**
 * @description Builds the ApexCharts options of a scatter chart.
 * @summary One point per row. When every x value is a number the axis is numeric; otherwise each
 * distinct value takes one position in row order, so repeated values keep all their points. A row
 * without a numeric y draws no point. Series differ by color and marker shape.
 * @param config the scatter configuration; `symbolSize` is the marker diameter in pixels.
 * @param rows the rows to render.
 * @param palette the resolved palette.
 * @param height the chart height in pixels.
 * @param containerWidth the content width of the chart container in pixels, see {@link apexXAxisLabels}.
 * @param accessibility the translated accessibility labels; absent leaves Apex defaults untouched.
 * @returns the ApexCharts options.
 * @memberOf module:charts/components/apex/apex-options
 */
export function buildApexScatterOptions(
  config: ScatterChartConfig,
  rows: readonly ChartRow[],
  palette: IApexPalette,
  height: number | string,
  containerWidth?: number,
  accessibility?: IApexAccessibilityLabels
): ApexOptions {
  const xField = config.xField || 'x';
  const yField = config.yField || 'y';
  const groups = groupChartRows(rows, config.seriesField || undefined);
  const numeric = rows.every((row) => apexNumber(row[xField]) !== undefined);
  const categories = numeric ? [] : chartCategories(rows, xField).map(String);
  const positions = new Map(categories.map((category, index) => [category, index + 1]));
  const label = (value: string | number): string => categories[Number(value) - 1] ?? '';
  return {
    series: groups.map((group) => ({
      name: group.name ?? yField,
      data: group.rows.flatMap((row) => {
        const x = numeric ? apexNumber(row[xField]) : positions.get(String(row[xField]));
        const y = apexNumber(row[yField]);
        return x === undefined || y === undefined ? [] : [{ x, y }];
      }),
    })),
    chart: {
      type: 'scatter',
      height,
      fontFamily: palette.fontFamily,
      foreColor: palette.text,
      background: 'transparent',
      ...apexChartLocalization(accessibility),
      toolbar: { show: false },
      zoom: { enabled: false },
    },
    theme: { mode: palette.mode },
    colors: apexCycleColors(palette.colors, groups.length),
    title: config.title ? { text: config.title, align: 'center' } : undefined,
    markers: { size: (config.symbolSize ?? 10) / 2, shape: APEX_SCATTER_SHAPES, strokeWidth: 0 },
    dataLabels: { enabled: false },
    xaxis: {
      type: 'numeric',
      // one tick per category, with an empty position at both ends
      ...(numeric ? {} : { min: 0, max: categories.length + 1, tickAmount: categories.length + 1 }),
      labels: {
        ...apexXAxisLabels(containerWidth),
        ...(numeric ? {} : { formatter: label }),
        style: { fontSize: apexFont(palette, 'xs') },
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
      tooltip: { enabled: false },
    },
    yaxis: { labels: { formatter: apexCompact, style: { fontSize: apexFont(palette, 'xs') } } },
    legend: apexLegend(config.legend !== false, 'top', 'left', palette),
    grid: { borderColor: palette.grid, strokeDashArray: 0, yaxis: { lines: { show: true } } },
    tooltip: {
      enabled: config.tooltip !== false,
      theme: palette.mode,
      shared: false,
      intersect: true,
      ...(numeric ? {} : { x: { formatter: label } }),
    },
  };
}

/**
 * @description Builds the ApexCharts options of a funnel chart.
 * @summary Centered bars, one per row in row order, with the stage name and value inside. ApexCharts draws
 * a funnel as a horizontal bar with `isFunnel`; that form is used because it goes through `updateOptions`
 * unchanged.
 * @param config the funnel configuration.
 * @param rows the rows to render.
 * @param palette the resolved palette.
 * @param height the chart height in pixels.
 * @param accessibility the translated accessibility labels; absent leaves Apex defaults untouched.
 * @returns the ApexCharts options.
 * @memberOf module:charts/components/apex/apex-options
 */
export function buildApexFunnelOptions(
  config: ApexFunnelChartConfig,
  rows: readonly ChartRow[],
  palette: IApexPalette,
  height: number | string,
  accessibility?: IApexAccessibilityLabels
): ApexOptions {
  const valueField = config.valueField || 'value';
  const names = rows.map((row) => String(row[config.nameField || 'name'] ?? ''));
  return {
    series: [{ name: valueField, data: rows.map((row) => apexNumber(row[valueField]) ?? 0) }],
    chart: {
      type: 'bar',
      height,
      fontFamily: palette.fontFamily,
      foreColor: palette.text,
      background: 'transparent',
      ...apexChartLocalization(accessibility),
      toolbar: { show: false },
    },
    theme: { mode: palette.mode },
    colors: apexCycleColors(palette.colors, rows.length),
    title: config.title ? { text: config.title, align: 'center' } : undefined,
    plotOptions: { bar: { horizontal: true, isFunnel: true, distributed: true, barHeight: '80%', borderRadius: 4 } },
    fill: { opacity: APEX_LABELED_FILL_OPACITY },
    stroke: { show: true, width: 1, colors: [palette.text] },
    dataLabels: {
      enabled: true,
      formatter: (value, options) => `${names[options?.dataPointIndex ?? -1] ?? ''}: ${value}`,
      style: { fontSize: apexFont(palette, 'xs'), colors: [palette.text] },
      dropShadow: { enabled: false },
    },
    xaxis: { categories: names },
    legend: { show: false },
    grid: { show: false },
    tooltip: { enabled: config.tooltip !== false, theme: palette.mode },
  };
}

/**
 * @description Builds the ApexCharts options of a heatmap chart.
 * @summary One row per `seriesField` value over shared columns. Every row takes the first series color, so
 * the shade alone tells the value; `legend` draws the value scale under the chart.
 * @param config the heatmap configuration.
 * @param rows the rows to render.
 * @param palette the resolved palette.
 * @param height the chart height in pixels.
 * @param containerWidth the content width of the chart container in pixels, see {@link apexXAxisLabels}.
 * @param accessibility the translated accessibility labels; absent leaves Apex defaults untouched.
 * @returns the ApexCharts options.
 * @memberOf module:charts/components/apex/apex-options
 */
export function buildApexHeatmapOptions(
  config: ApexHeatmapChartConfig,
  rows: readonly ChartRow[],
  palette: IApexPalette,
  height: number | string,
  containerWidth?: number,
  accessibility?: IApexAccessibilityLabels
): ApexOptions {
  const xField = config.xField || 'x';
  const yField = config.yField || 'y';
  const categories = chartCategories(rows, xField);
  const groups = groupChartRows(rows, config.seriesField || undefined);
  return {
    series: groups.map((group) => ({
      name: group.name ?? yField,
      data: seriesValues(group.rows, xField, yField, categories).map((value, index) => ({
        x: String(categories[index]),
        y: apexNumber(value) ?? null,
      })),
    })),
    chart: {
      type: 'heatmap',
      height,
      fontFamily: palette.fontFamily,
      foreColor: palette.text,
      background: 'transparent',
      ...apexChartLocalization(accessibility),
      toolbar: { show: false },
    },
    theme: { mode: palette.mode },
    colors: apexCycleColors(palette.colors.slice(0, 1), groups.length),
    title: config.title ? { text: config.title, align: 'center' } : undefined,
    plotOptions: {
      heatmap: {
        radius: 2,
        enableShades: true,
        shadeIntensity: 0.5,
        colorScale: { gradientLegend: { enabled: config.legend !== false && rows.length > 0 } },
      },
    },
    stroke: { show: true, width: 1, colors: [palette.grid] },
    dataLabels: { enabled: false },
    xaxis: {
      type: 'category',
      labels: { ...apexXAxisLabels(containerWidth), style: { fontSize: apexFont(palette, 'xs') } },
      axisBorder: { show: false },
      axisTicks: { show: false },
      tooltip: { enabled: false },
    },
    yaxis: { labels: { style: { fontSize: apexFont(palette, 'xs') } } },
    legend: apexLegend(config.legend !== false, 'bottom', 'center', palette),
    tooltip: { enabled: config.tooltip !== false, theme: palette.mode },
  };
}

/**
 * @description Builds the ApexCharts options of a treemap chart.
 * @summary One tile per row, sized by its value and named inside; the tile colors cycle through the palette.
 * @param config the treemap configuration.
 * @param rows the rows to render.
 * @param palette the resolved palette.
 * @param height the chart height in pixels.
 * @param accessibility the translated accessibility labels; absent leaves Apex defaults untouched.
 * @returns the ApexCharts options.
 * @memberOf module:charts/components/apex/apex-options
 */
export function buildApexTreemapOptions(
  config: ApexTreemapChartConfig,
  rows: readonly ChartRow[],
  palette: IApexPalette,
  height: number | string,
  accessibility?: IApexAccessibilityLabels
): ApexOptions {
  const nameField = config.nameField || 'name';
  const valueField = config.valueField || 'value';
  return {
    series: [
      {
        name: valueField,
        data: rows.map((row) => ({ x: String(row[nameField] ?? ''), y: apexNumber(row[valueField]) ?? 0 })),
      },
    ],
    chart: {
      type: 'treemap',
      height,
      fontFamily: palette.fontFamily,
      foreColor: palette.text,
      background: 'transparent',
      ...apexChartLocalization(accessibility),
      toolbar: { show: false },
    },
    theme: { mode: palette.mode },
    colors: apexCycleColors(palette.colors, rows.length),
    title: config.title ? { text: config.title, align: 'center' } : undefined,
    plotOptions: {
      treemap: { distributed: true, enableShades: false, borderRadius: 4, dataLabels: { format: 'truncate' } },
    },
    fill: { opacity: APEX_LABELED_FILL_OPACITY },
    stroke: { show: true, width: 1, colors: [palette.text] },
    dataLabels: {
      enabled: true,
      style: { fontSize: apexFont(palette, 'sm'), colors: [palette.text] },
      dropShadow: { enabled: false },
    },
    legend: { show: false },
    tooltip: { enabled: config.tooltip !== false, theme: palette.mode },
  };
}

/**
 * @description Builds the ApexCharts options for a chart family.
 * @param type the chart family.
 * @param config the family configuration.
 * @param rows the rows to render.
 * @param palette the resolved palette.
 * @param height the chart height in pixels.
 * @param containerWidth the content width of the chart container in pixels; it drives the x-axis
 * label settings of the cartesian families, and an unknown width keeps the labels horizontal.
 * @param totalLabel the translated caption of the total of the pie and radial families.
 * @param accessibility the translated accessibility labels; absent leaves Apex defaults untouched.
 * @returns the ApexCharts options.
 * @memberOf module:charts/components/apex/apex-options
 */
export function buildApexOptions(
  type: ApexChartType,
  config: ApexChartConfig,
  rows: readonly ChartRow[],
  palette: IApexPalette,
  height: number | string,
  containerWidth?: number,
  totalLabel?: string,
  accessibility?: IApexAccessibilityLabels
): ApexOptions {
  switch (type) {
    case 'line':
      return buildApexLineOptions(config as LineChartConfig, rows, palette, height, containerWidth, accessibility);
    case 'bar':
      return buildApexBarOptions(config as BarChartConfig, rows, palette, height, containerWidth, accessibility);
    case 'pie':
      return buildApexPieOptions(config as ApexPieChartConfig, rows, palette, height, totalLabel, accessibility);
    case 'radar':
      return buildApexRadarOptions(config as ApexRadarChartConfig, rows, palette, height, accessibility);
    case 'radial':
      return buildApexRadialOptions(config as ApexRadialChartConfig, rows, palette, height, totalLabel, accessibility);
    case 'scatter':
      return buildApexScatterOptions(config as ScatterChartConfig, rows, palette, height, containerWidth, accessibility);
    case 'funnel':
      return buildApexFunnelOptions(config as ApexFunnelChartConfig, rows, palette, height, accessibility);
    case 'heatmap':
      return buildApexHeatmapOptions(config as ApexHeatmapChartConfig, rows, palette, height, containerWidth, accessibility);
    case 'treemap':
      return buildApexTreemapOptions(config as ApexTreemapChartConfig, rows, palette, height, accessibility);
  }
}
