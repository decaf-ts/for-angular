// `echarts` is aliased to a test stub in `vitest.config.ts`; the BUG reproduction below needs the
// real engine, so it imports the full build through a subpath the alias does not match.
import * as echarts from 'echarts/index.js';
import type { EChartsOption } from 'echarts';
import { sanitizeEChartOption } from './echarts-sanitize';
import { ECHART_PRESET_NAMES, buildEChartPresetOption, isEChartPreset } from './echarts-presets';
import type { EChartPresetInput } from './echarts-presets';

type Option = Record<string, unknown>;
type Datum = { label: string; value?: unknown };

const DATA: Datum[] = [
  { label: 'Jan', value: 12 },
  { label: 'Feb', value: 19 },
  { label: 'Mar', value: 8 },
];
const LINKS = [
  { from: 'Jan', to: 'Feb', value: 4 },
  { from: 'Feb', to: 'Mar', value: 3 },
];

/**
 * The `buildOption` switch as it lived in `genui-echart.component.ts` before the option layer
 * moved here, kept verbatim as the parity reference for the twelve presets that worked.
 */
function legacyBuildOption(node: EChartPresetInput): Option {
  const raw = node as unknown as {
    option?: Record<string, unknown>;
    preset?: string;
    data?: readonly Datum[];
    series?: { label: string; data: readonly Datum[] }[];
    links?: { from: string; to: string; value?: number }[];
  };
  if (raw.option !== undefined) return sanitizeEChartOption(raw.option);
  const preset = raw.preset ?? 'bar';
  const data = (raw.data ?? []).filter((datum) => datum !== null && typeof datum === 'object');
  const labels = data.map((datum) => datum.label);
  const values = data.map((datum) => (typeof datum.value === 'number' ? datum.value : 0));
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
      const series = raw.series ?? [];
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
        series: [{ type: 'sankey', data: labels.map((name) => ({ name })), links: raw.links ?? [] }],
      };
    case 'graph':
      return {
        tooltip,
        series: [{ type: 'graph', layout: 'force', data: labels.map((name) => ({ name })), links: raw.links ?? [] }],
      };
    case 'heatmap':
    case 'treemap':
    case 'wordCloud':
      return {
        tooltip,
        series: [
          {
            type: preset === 'treemap' ? 'treemap' : 'bar',
            data: data.map((datum) => ({ name: datum.label, value: datum.value })),
          },
        ],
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

const WORKING_PRESETS = ['bar', 'line', 'area', 'bigline', 'pie', 'scatter', 'funnel', 'gauge', 'radar', 'sankey', 'graph', 'treemap'] as const;

function nodeFor(preset: string): EChartPresetInput {
  return {
    preset,
    data: DATA,
    links: LINKS,
    series: [
      { label: 'North', data: DATA },
      { label: 'South', data: DATA },
    ],
  };
}

describe('ECHART_PRESET_NAMES', () => {
  it('lists exactly the fourteen supported presets', () => {
    expect(ECHART_PRESET_NAMES).toEqual([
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
    ]);
  });

  it('narrows known names only', () => {
    expect(isEChartPreset('heatmap')).toBe(true);
    expect(isEChartPreset('wordCloud')).toBe(true);
    expect(isEChartPreset('bubble')).toBe(false);
    expect(isEChartPreset(undefined)).toBe(false);
  });
});

describe('buildEChartPresetOption parity with the previous gen-ui switch', () => {
  for (const preset of WORKING_PRESETS) {
    it(`keeps the ${preset} option graph identical`, () => {
      const node = nodeFor(preset);
      expect(buildEChartPresetOption(node)).toEqual(legacyBuildOption(node));
    });
  }

  it('keeps the empty-data graph identical for every working preset', () => {
    for (const preset of WORKING_PRESETS) {
      const node: EChartPresetInput = { preset, data: [] };
      expect(buildEChartPresetOption(node), preset).toEqual(legacyBuildOption(node));
    }
  });
});

describe('buildEChartPresetOption preset shapes', () => {
  it('emits the funnel, gauge, radar, sankey, graph and treemap series types', () => {
    const seriesType = (preset: string): unknown =>
      ((buildEChartPresetOption(nodeFor(preset))['series'] as Option[])[0] ?? {})['type'];

    expect(seriesType('funnel')).toBe('funnel');
    expect(seriesType('gauge')).toBe('gauge');
    expect(seriesType('radar')).toBe('radar');
    expect(seriesType('sankey')).toBe('sankey');
    expect(seriesType('graph')).toBe('graph');
    expect(seriesType('treemap')).toBe('treemap');

    const radar = buildEChartPresetOption(nodeFor('radar'));
    expect((radar['radar'] as { indicator: unknown[] }).indicator).toHaveLength(DATA.length);

    for (const preset of ['sankey', 'graph']) {
      const series = (buildEChartPresetOption(nodeFor(preset))['series'] as Option[])[0] as Option;
      expect(series['links']).toEqual(LINKS);
      expect(series['data']).toEqual(DATA.map((datum) => ({ name: datum.label })));
    }
    expect(((buildEChartPresetOption(nodeFor('graph'))['series'] as Option[])[0] as Option)['layout']).toBe('force');
  });

  it('gives heatmap category axes, a visualMap and [xIndex, 0, value] data', () => {
    const option = buildEChartPresetOption({ preset: 'heatmap', data: DATA });
    const xAxis = option['xAxis'] as { type: string; data: string[] };
    const yAxis = option['yAxis'] as { type: string; data: string[] };
    const series = (option['series'] as Option[])[0] as Option;

    expect(xAxis.type).toBe('category');
    expect(xAxis.data).toEqual(['Jan', 'Feb', 'Mar']);
    expect(yAxis.type).toBe('category');
    expect(yAxis.data).toHaveLength(1);
    expect(option['visualMap']).toMatchObject({ min: 0, max: 19, calculable: true });
    expect(series['type']).toBe('heatmap');
    expect(series['data']).toEqual([
      [0, 0, 12],
      [1, 0, 19],
      [2, 0, 8],
    ]);
  });

  it('gives wordCloud a single axis-less series with { name, value } data', () => {
    const option = buildEChartPresetOption({ preset: 'wordCloud', data: DATA });
    const series = (option['series'] as Option[])[0] as Option;

    expect(option).not.toHaveProperty('xAxis');
    expect(option).not.toHaveProperty('yAxis');
    expect(option['series']).toHaveLength(1);
    expect(series['type']).toBe('wordCloud');
    expect(series['data']).toEqual([
      { name: 'Jan', value: 12 },
      { name: 'Feb', value: 19 },
      { name: 'Mar', value: 8 },
    ]);
  });
});

describe('buildEChartPresetOption input precedence', () => {
  it('lets a raw option win over the preset and sanitizes it', () => {
    const option = buildEChartPresetOption({
      preset: 'pie',
      data: DATA,
      option: { onclick: 'alert(1)', xAxis: { data: ['Jan'] }, background: 'url(https://evil.example/x.png)' },
    });

    expect(option).not.toHaveProperty('series');
    expect(option).not.toHaveProperty('onclick');
    expect(option['tooltip']).toEqual({ renderMode: 'richText' });
    expect(option['background']).not.toContain('url(');
    expect(option['xAxis']).toEqual({ data: ['Jan'] });
  });

  it('treats a null option as a supplied option and sanitizes it', () => {
    const option = buildEChartPresetOption({ preset: 'pie', data: DATA, option: null });

    expect(option).toEqual(legacyBuildOption({ preset: 'pie', data: DATA, option: null }));
    expect(option).toEqual({ tooltip: { renderMode: 'richText' } });
  });

  it('falls back to the bar shape for an unknown or missing preset', () => {
    const bar = buildEChartPresetOption({ preset: 'bar', data: DATA });

    expect(buildEChartPresetOption({ preset: 'bubble', data: DATA })).toEqual(bar);
    expect(buildEChartPresetOption({ data: DATA })).toEqual(bar);
    expect(buildEChartPresetOption()).toEqual(legacyBuildOption({ data: [] }));
    expect(buildEChartPresetOption(null)).toEqual(legacyBuildOption({ data: [] }));
  });

  it('drops non-object data entries and non-numeric values', () => {
    const option = buildEChartPresetOption({
      preset: 'bar',
      data: [null, 'nope', { label: 'Jan', value: '12' }, { label: 'Feb', value: 4 }] as never,
    });

    expect((option['xAxis'] as { data: string[] }).data).toEqual(['Jan', 'Feb']);
    expect(((option['series'] as Option[])[0] as Option)['data']).toEqual([0, 4]);
  });
});

describe('BUG-16-12-2026-02 - heatmap and wordCloud render without cartesian axes', () => {
  let chart: { setOption(option: EChartsOption): void; renderToSVGString(): string; dispose(): void };

  beforeEach(() => {
    chart = echarts.init(null, null, { renderer: 'svg', ssr: true }) as unknown as typeof chart;
  });

  afterEach(() => {
    chart.dispose();
  });

  it('reproduces the previous failure: the old axis-less bar series throws', () => {
    const broken = legacyBuildOption({ preset: 'heatmap', data: DATA });
    expect(((broken['series'] as Option[])[0] as Option)['type']).toBe('bar');
    expect(() => chart.setOption(broken as EChartsOption)).toThrow(
      /xAxis "0" not found|Cannot read properties of undefined \(reading 'get'\)/
    );
  });

  it('renders the corrected heatmap option', () => {
    expect(() => chart.setOption(buildEChartPresetOption({ preset: 'heatmap', data: DATA }) as EChartsOption)).not.toThrow();
    expect(chart.renderToSVGString()).toContain('<svg');
  });

  it('accepts the corrected wordCloud option instead of throwing', () => {
    expect(() =>
      chart.setOption(buildEChartPresetOption({ preset: 'wordCloud', data: DATA }) as EChartsOption)
    ).not.toThrow();
  });
});
