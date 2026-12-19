import { signal } from '@angular/core';
import { Subject } from 'rxjs';
import type { ChartConfig, ChartRow, ChartType, CurveInterpolation, CurvePoint } from '../../charts/public-api';
import { ChartsHandler } from './ChartsHandler';

const INITIAL_ROWS: ChartRow[] = [
  { category: 'Week 1', value: 18, weight: 4, series: 'Revenue' },
  { category: 'Week 2', value: 26, weight: 6, series: 'Revenue' },
  { category: 'Week 3', value: 21, weight: 5, series: 'Revenue' },
  { category: 'Week 4', value: 34, weight: 8, series: 'Revenue' },
  { category: 'Week 5', value: 30, weight: 7, series: 'Revenue' },
];

function select(label: string, initial: unknown) {
  const value = signal(initial);
  return {
    label: signal(label),
    value,
    changeEvent: new Subject<{ value?: unknown }>(),
    handleSelect: vi.fn((next: unknown) => value.set(next)),
  } as const;
}

function setup() {
  for (const key of [
    'table',
    'familySelect',
    'controls',
    'familyChart',
    'apexChart',
    'apexCharts',
    'curve',
    'curveControls',
    'echartsErrorBadge',
    'apexErrorBadge',
    'apexErrorBadges',
  ] as const)
    (ChartsHandler as unknown as Record<string, unknown>)[key] = undefined;
  ChartsHandler.apexCharts = [];
  ChartsHandler.apexErrorBadges = {};
  ChartsHandler.rows = [];
  ChartsHandler.family = 'line';
  ChartsHandler.smooth = true;
  ChartsHandler.area = false;
  ChartsHandler.stack = false;
  ChartsHandler.legend = true;
  ChartsHandler.tooltip = true;
  ChartsHandler.interpolation = 'monotonic';

  const familySelect = select('chartsPage.type_label', 'line');
  const familySelectValue = familySelect.value;
  const rows = signal<Record<string, unknown>[]>([]);
  const table = {
    rows,
    cellEditEvent: new Subject<unknown>(),
    rowAddedEvent: new Subject<unknown>(),
    rowRemovedEvent: new Subject<unknown>(),
  };
  const chartErrors = new Subject<unknown>();
  const family = signal<ChartType>('line');
  const data = signal<readonly ChartRow[]>([]);
  const chartConfig = signal<ChartConfig>({ xField: 'category', yField: 'value', smooth: true, area: false });
  const familyChart = { family, data, config: chartConfig, chartErrorEvent: chartErrors };
  const apexErrors = new Subject<unknown>();
  const apexOperation = signal<string>('create');
  const apexData = signal<readonly ChartRow[] | undefined>(undefined);
  const apexConfig = signal<Record<string, unknown> | undefined>({ stack: false, horizontal: false });
  const apexChart = { operation: apexOperation, data: apexData, config: apexConfig, chartErrorEvent: apexErrors };
  const apexFamilyCharts = {
    line: {
      operation: signal('create'),
      data: signal<readonly ChartRow[] | undefined>(undefined),
      config: signal<Record<string, unknown> | undefined>({ xField: 'category', smooth: false, area: true }),
      chartErrorEvent: new Subject<unknown>(),
    },
    pie: {
      operation: signal('create'),
      data: signal<readonly ChartRow[] | undefined>(undefined),
      config: signal<Record<string, unknown> | undefined>({ nameField: 'category', donut: true }),
      chartErrorEvent: new Subject<unknown>(),
    },
    radar: {
      operation: signal('create'),
      data: signal<readonly ChartRow[] | undefined>(undefined),
      config: signal<Record<string, unknown> | undefined>({ xField: 'category', filled: true }),
      chartErrorEvent: new Subject<unknown>(),
    },
    radial: {
      operation: signal('create'),
      data: signal<readonly ChartRow[] | undefined>(undefined),
      config: signal<Record<string, unknown> | undefined>({ nameField: 'category', semi: false }),
      chartErrorEvent: new Subject<unknown>(),
    },
  };
  const formulaChangedEvent = new Subject<string>();
  const curveChangedEvent = new Subject<CurvePoint[]>();
  const points = signal<CurvePoint[]>([
    { x: 0, y: 0 },
    { x: 0.25, y: 0.15 },
    { x: 0.5, y: 0.6 },
    { x: 0.75, y: 0.85 },
    { x: 1, y: 1 },
  ]);
  const formula = signal('');
  const interpolation = signal<CurveInterpolation>('monotonic');
  const curve = {
    points,
    formula,
    interpolation,
    curveChangedEvent,
    formulaChangedEvent,
    generateFormula: vi.fn(() => 'generated curve formula'),
  };
  const echartsErrorBadge = {
    content: signal<string | undefined>(''),
    className: signal('dcf-charts-model-echarts-error'),
  };
  const apexErrorBadge = {
    content: signal<string | undefined>(''),
    className: signal('dcf-charts-model-apex-bar-error'),
  };
  const apexFamilyErrorBadges = Object.fromEntries(
    (['line', 'pie', 'radar', 'radial'] as const).map((kind) => [
      kind,
      {
        content: signal<string | undefined>(''),
        className: signal(`dcf-charts-model-apex-${kind}-error`),
      },
    ])
  );
  const controls = {
    family: signal<ChartType>('line'),
    smooth: signal(true),
    area: signal(false),
    stack: signal(false),
    legend: signal(true),
    tooltip: signal(true),
    smoothChangedEvent: new Subject<{ value?: unknown }>(),
    areaChangedEvent: new Subject<{ value?: unknown }>(),
    stackChangedEvent: new Subject<{ value?: unknown }>(),
    legendChangedEvent: new Subject<{ value?: unknown }>(),
    tooltipChangedEvent: new Subject<{ value?: unknown }>(),
  };
  const curveControls = {
    interpolation: signal<CurveInterpolation>('monotonic'),
    formula: signal(''),
    pointsCount: signal(''),
    interpolationChangedEvent: new Subject<{ value?: unknown }>(),
    formulaInputEvent: new Subject<{ value?: unknown }>(),
  };
  const handler = new ChartsHandler();
  const render = (component: unknown) => handler.render.call(component, component);
  void render(table);
  void render(familyChart);
  void render(apexChart);
  for (const chart of Object.values(apexFamilyCharts)) void render(chart);
  void render(curve);
  void render(familySelect);
  void render(controls);
  void render(curveControls);
  void render(echartsErrorBadge);
  void render(apexErrorBadge);
  for (const badge of Object.values(apexFamilyErrorBadges)) void render(badge);
  return {
    handler,
    table,
    familySelect,
    familySelectValue,
    rows,
    family,
    data,
    chartConfig,
    chartErrors,
    apexData,
    apexOperation,
    apexConfig,
    apexErrors,
    apexFamilyCharts,
    curve,
    curveControls,
    echartsErrorBadge,
    apexErrorBadge,
    apexFamilyErrorBadges,
    controls,
  };
}

describe('ChartsHandler', () => {
  it('syncs initial dataset and each edit, add and remove output to both charts', () => {
    const { table, rows, data, apexData, apexOperation, apexFamilyCharts } = setup();
    expect(rows()).toEqual(INITIAL_ROWS);
    expect(data()).toEqual(INITIAL_ROWS);
    expect(apexData()).toEqual(INITIAL_ROWS);
    for (const chart of Object.values(apexFamilyCharts)) expect(chart.data()).toEqual(INITIAL_ROWS);
    expect(apexOperation()).toBe('read');

    rows.set([{ ...INITIAL_ROWS[0], value: 45 }]);
    table.cellEditEvent.next({});
    expect(data()[0]['value']).toBe(45);
    expect(apexData()?.[0]['value']).toBe(45);
    for (const chart of Object.values(apexFamilyCharts)) expect(chart.data()?.[0]['value']).toBe(45);

    rows.set([...rows(), { category: 'Week 6', value: 0, weight: 0, series: 'Revenue' }]);
    table.rowAddedEvent.next({});
    expect(data()).toHaveLength(2);
    rows.set([rows()[0]]);
    table.rowRemovedEvent.next({});
    expect(apexData()).toHaveLength(1);
    for (const chart of Object.values(apexFamilyCharts)) expect(chart.data()).toHaveLength(1);
  });

  it('switches family tag and family config while selector change restores invalid values', () => {
    const { familySelect, family, chartConfig } = setup();
    familySelect.changeEvent.next({ value: 'bar' });
    expect(family()).toBe('bar');
    expect(chartConfig()).toMatchObject({ xField: 'category', yField: 'value', stack: false, horizontal: false });
    familySelect.changeEvent.next({ value: 'pie' });
    expect(chartConfig()).toMatchObject({ nameField: 'category', valueField: 'value', radius: '62%' });
    familySelect.changeEvent.next({ value: 'invalid' });
    expect(family()).toBe('line');
    expect(familySelect.handleSelect).toHaveBeenCalledWith('line');
  });

  it('applies every option output to ECharts and Apex configurations', () => {
    const { controls, chartConfig, apexConfig, apexOperation, apexFamilyCharts } = setup();
    controls.smoothChangedEvent.next({ value: 'false' });
    controls.areaChangedEvent.next({ value: 'false' });
    controls.legendChangedEvent.next({ value: 'false' });
    controls.tooltipChangedEvent.next({ value: 'false' });
    expect(chartConfig()).toMatchObject({ smooth: false, area: false, legend: false, tooltip: false });
    expect(apexConfig()).toMatchObject({ stack: false, legend: false, tooltip: false });
    expect(apexOperation()).toBe('read');
    expect(apexFamilyCharts.line.config()).toMatchObject({ smooth: false, area: true, legend: false, tooltip: false });
    expect(apexFamilyCharts.pie.config()).toMatchObject({ donut: true, legend: false, tooltip: false });
    expect(apexFamilyCharts.radar.config()).toMatchObject({ filled: true, legend: false, tooltip: false });
    expect(apexFamilyCharts.radial.config()).toMatchObject({ semi: false, legend: false, tooltip: false });
    controls.stackChangedEvent.next({ value: 'true' });
    expect(apexConfig()?.['stack']).toBe(true);
  });

  it('syncs family switching into the conditional controls host', () => {
    const { familySelect, family, controls } = setup();
    familySelect.changeEvent.next({ value: 'bar' });
    expect(family()).toBe('bar');
    expect(controls.family()).toBe('bar');
  });

  it('updates interpolation, formula input, and point count from curve outputs', () => {
    const { curveControls, curve } = setup();
    expect(curveControls.formula()).toBe('generated curve formula');
    curveControls.interpolationChangedEvent.next({ value: 'linear' });
    expect(curve.interpolation()).toBe('linear');
    curve.formulaChangedEvent.next('x^2');
    expect(curveControls.formula()).toBe('x^2');
    curve.points.set([
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ]);
    curveChangedNext(
      curve.curveChangedEvent,
      Array.from({ length: 121 }, (_, index) => ({ x: index / 120, y: index / 120 }))
    );
    expect(curveControls.pointsCount()).toContain('2');
    curveControls.formulaInputEvent.next({ value: 'x^3' });
    expect(curve.formula()).toBe('x^3');
  });

  it('reports both chart error outputs', () => {
    const { chartErrors, apexErrors, apexFamilyCharts, echartsErrorBadge, apexErrorBadge, apexFamilyErrorBadges } =
      setup();
    chartErrors.next(new Error('ECharts failed'));
    apexErrors.next(new Error('Apex failed'));
    for (const chart of Object.values(apexFamilyCharts)) chart.chartErrorEvent.next(new Error('Apex family failed'));
    expect(echartsErrorBadge.content()).toBe('chartsPage.chart_error');
    expect(apexErrorBadge.content()).toBe('chartsPage.chart_error');
    for (const badge of Object.values(apexFamilyErrorBadges)) expect(badge.content()).toBe('chartsPage.chart_error');
  });

  it('subscribes once when render runs repeatedly for the same component', async () => {
    const { handler, familySelect } = setup();
    await handler.render.call(familySelect, familySelect);
    await handler.render.call(familySelect, familySelect);
    expect(familySelect.changeEvent.observers).toHaveLength(1);
  });
});

function curveChangedNext(output: Subject<CurvePoint[]>, points: CurvePoint[]): void {
  output.next(points);
}
