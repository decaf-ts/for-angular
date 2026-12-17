/**
 * @module charts/components/echarts/echarts-presets
 * @description Preset option builders for the ECharts families the GenUI chart node uses.
 * @summary Expands a named preset (`bar`, `line`, `area`, `bigline`, `pie`, `scatter`,
 * `funnel`, `gauge`, `radar`, `sankey`, `graph`, `heatmap`, `treemap`, `wordCloud`) or a raw
 * `option` into a ready ECharts option. The twelve presets that predate this module keep their
 * option graph byte for byte; `heatmap` gets the category axes and `visualMap` ECharts requires,
 * and `wordCloud` gets its axis-less series.
 */
import { sanitizeEChartOption } from './echarts-sanitize';

/**
 * @description Preset names understood by {@link buildEChartPresetOption}
 * @constant
 * @type {ReadonlyArray<string>}
 * @memberOf module:charts/components/echarts/echarts-presets
 */
export const ECHART_PRESET_NAMES = [
  'bar',
  'line',
  'area',
  'bigline',
  'pie',
  'scatter',
  'funnel',
  'gauge',
  'radar',
  'sankey',
  'graph',
  'heatmap',
  'treemap',
  'wordCloud',
] as const;

/**
 * @description A preset name
 * @typedef {string} EChartPreset
 * @memberOf module:charts/components/echarts/echarts-presets
 */
export type EChartPreset = (typeof ECHART_PRESET_NAMES)[number];

/**
 * @description One preset data point
 * @summary `value` is kept loose because callers may hold unresolved refs; only finite numbers
 * count as a value and everything else becomes `0`, which is the mapping the GenUI node relies on.
 * @property {string} label Category label.
 * @property {unknown} [value] Numeric value or an unresolved ref.
 * @property {string} [color] Explicit color override.
 * @interface EChartPresetDatum
 * @memberOf module:charts/components/echarts/echarts-presets
 */
export interface EChartPresetDatum {
  label: string;
  value?: unknown;
  color?: string;
}

/**
 * @description A named data series for grouped presets
 * @property {string} label Series label.
 * @property {string} [color] Series color.
 * @property {EChartPresetDatum[]} data Series points.
 * @interface EChartPresetSeries
 * @memberOf module:charts/components/echarts/echarts-presets
 */
export interface EChartPresetSeries {
  label: string;
  color?: string;
  data: readonly EChartPresetDatum[];
}

/**
 * @description A directed link for the `sankey` and `graph` presets
 * @property {string} from Source node name.
 * @property {string} to Target node name.
 * @property {number} [value] Link weight.
 * @interface EChartPresetLink
 * @memberOf module:charts/components/echarts/echarts-presets
 */
export interface EChartPresetLink {
  from: string;
  to: string;
  value?: number;
}

/**
 * @description Input of {@link buildEChartPresetOption}
 * @property {string} [preset] Preset name; unknown names fall back to `bar`.
 * @property {EChartPresetDatum[]} [data] Preset data.
 * @property {EChartPresetSeries[]} [series] Grouped series (used by `radar`).
 * @property {EChartPresetLink[]} [links] Links (used by `sankey` and `graph`).
 * @property {Record<string, unknown>} [option] Raw option; wins over the preset and is sanitized.
 * @interface EChartPresetInput
 * @memberOf module:charts/components/echarts/echarts-presets
 */
export interface EChartPresetInput {
  preset?: string | null;
  data?: readonly EChartPresetDatum[] | null;
  series?: readonly EChartPresetSeries[] | null;
  links?: readonly EChartPresetLink[] | null;
  option?: Record<string, unknown> | null;
}

/**
 * @description Narrow a value to a known preset name
 * @param {unknown} value Candidate preset name.
 * @returns {boolean} `true` when the value is one of {@link ECHART_PRESET_NAMES}.
 * @function
 * @memberOf module:charts/components/echarts/echarts-presets
 */
export function isEChartPreset(value: unknown): value is EChartPreset {
  return typeof value === 'string' && (ECHART_PRESET_NAMES as readonly string[]).includes(value);
}

function numericValues(data: readonly EChartPresetDatum[]): number[] {
  return data.map((datum) => (typeof datum.value === 'number' ? datum.value : 0));
}

/**
 * @description Build the ECharts option for a preset input
 * @summary A raw `option` wins over the preset and reaches the engine sanitized — a `null` option
 * counts as supplied and sanitizes to the rich-text tooltip stub; an unknown or missing preset
 * falls back to the `bar` shape. Non-object data entries are dropped, matching the GenUI node
 * contract.
 * @param {EChartPresetInput} [input] Preset input.
 * @returns {Record<string, unknown>} An ECharts option.
 * @function
 * @memberOf module:charts/components/echarts/echarts-presets
 */
export function buildEChartPresetOption(input?: EChartPresetInput | null): Record<string, unknown> {
  const node = input ?? {};
  if (node.option !== undefined) return sanitizeEChartOption(node.option);
  const preset: EChartPreset = isEChartPreset(node.preset) ? node.preset : 'bar';
  const data = (node.data ?? []).filter(
    (datum): datum is EChartPresetDatum => datum !== null && typeof datum === 'object'
  );
  const labels = data.map((datum) => datum.label);
  const values = numericValues(data);
  const tooltip = { renderMode: 'richText' };
  switch (preset) {
    case 'pie':
      return {
        tooltip,
        series: [
          { type: 'pie', radius: '62%', data: data.map((datum) => ({ name: datum.label, value: datum.value })) },
        ],
      };
    case 'funnel':
      return {
        tooltip,
        series: [{ type: 'funnel', data: data.map((datum) => ({ name: datum.label, value: datum.value })) }],
      };
    case 'gauge':
      return {
        tooltip,
        series: [
          { type: 'gauge', max: Math.max(100, ...values), data: [{ value: values[0] ?? 0, name: labels[0] ?? '' }] },
        ],
      };
    case 'radar': {
      const series = node.series ?? [];
      return {
        tooltip,
        radar: { indicator: labels.map((name) => ({ name, max: Math.max(1, ...values) })) },
        series: [
          {
            type: 'radar',
            data: (series.length > 0 ? series : [{ label: 'Series', data }]).map((entry) => ({
              name: entry.label,
              value: entry.data.map((datum) => datum.value),
            })),
          },
        ],
      };
    }
    case 'scatter':
      return {
        tooltip,
        xAxis: { type: 'category', data: labels },
        yAxis: { type: 'value' },
        series: [{ type: 'scatter', data: values }],
      };
    case 'sankey':
      return {
        tooltip,
        series: [{ type: 'sankey', data: labels.map((name) => ({ name })), links: node.links ?? [] }],
      };
    case 'graph':
      return {
        tooltip,
        series: [
          { type: 'graph', layout: 'force', data: labels.map((name) => ({ name })), links: node.links ?? [] },
        ],
      };
    case 'heatmap':
      return {
        tooltip,
        xAxis: { type: 'category', data: labels },
        yAxis: { type: 'category', data: [''] },
        visualMap: { min: 0, max: Math.max(1, ...values), calculable: true },
        series: [{ type: 'heatmap', data: values.map((value, index) => [index, 0, value]) }],
      };
    case 'treemap':
      return {
        tooltip,
        series: [{ type: 'treemap', data: data.map((datum) => ({ name: datum.label, value: datum.value })) }],
      };
    case 'wordCloud':
      return {
        tooltip,
        series: [{ type: 'wordCloud', data: data.map((datum) => ({ name: datum.label, value: datum.value })) }],
      };
    case 'bigline':
    case 'area':
    case 'line':
      return {
        tooltip,
        xAxis: { type: 'category', data: labels },
        yAxis: { type: 'value' },
        series: [{ type: 'line', smooth: true, ...(preset === 'area' ? { areaStyle: {} } : {}), data: values }],
      };
    case 'bar':
    default:
      return {
        tooltip,
        xAxis: { type: 'category', data: labels },
        yAxis: { type: 'value' },
        series: [{ type: 'bar', data: values }],
      };
  }
}
