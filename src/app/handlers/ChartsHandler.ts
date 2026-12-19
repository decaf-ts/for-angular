/**
 * @module app/handlers/ChartsHandler
 * @description Handler for the model-driven charts demo.
 * @summary Owns dataset synchronization, chart settings, error feedback and curve control updates.
 */
import { TranslateService } from '@ngx-translate/core';
import type { ChartConfig, ChartRow, ChartType, CurveInterpolation, CurvePoint } from '../../charts/public-api';
import { CHARTS_INITIAL_POINTS, CHARTS_INITIAL_ROWS } from '../models/ChartsPageModel';
import { NgxEventHandler } from 'src/lib/handlers';
import { NgxRenderingEngine } from 'src/lib/engine';

interface IWritable<T> {
  (): T;
  set(value: T): void;
}

interface IOutput<T> {
  subscribe(listener: (value: T) => void): unknown;
}

interface ISelect {
  label: IWritable<string>;
  value: IWritable<unknown>;
  changeEvent: IOutput<{ value?: unknown }>;
  handleSelect(value: unknown, event?: Event): void;
}

interface IChartControls {
  family: IWritable<ChartType>;
  smooth: IWritable<boolean>;
  area: IWritable<boolean>;
  stack: IWritable<boolean>;
  legend: IWritable<boolean>;
  tooltip: IWritable<boolean>;
  smoothChangedEvent: IOutput<{ value?: unknown }>;
  areaChangedEvent: IOutput<{ value?: unknown }>;
  stackChangedEvent: IOutput<{ value?: unknown }>;
  legendChangedEvent: IOutput<{ value?: unknown }>;
  tooltipChangedEvent: IOutput<{ value?: unknown }>;
}

interface IEditableTable {
  rows: IWritable<Record<string, unknown>[]>;
  cellEditEvent: IOutput<unknown>;
  rowAddedEvent: IOutput<unknown>;
  rowRemovedEvent: IOutput<unknown>;
}

interface IFamilyChart {
  family: IWritable<ChartType>;
  data: IWritable<readonly ChartRow[]>;
  config: IWritable<ChartConfig>;
  chartErrorEvent: IOutput<unknown>;
}

interface IApexChart {
  kind: ApexKind;
  operation: IWritable<string>;
  data: IWritable<readonly ChartRow[] | undefined>;
  config: IWritable<Record<string, unknown> | undefined>;
  chartErrorEvent: IOutput<unknown>;
}

interface ICurveEditor {
  interpolation: IWritable<CurveInterpolation>;
  points: IWritable<CurvePoint[]>;
  formula: IWritable<string>;
  curveChangedEvent: IOutput<CurvePoint[]>;
  formulaChangedEvent: IOutput<string>;
  generateFormula(): string;
}

interface ICurveControls {
  interpolation: IWritable<CurveInterpolation>;
  formula: IWritable<string>;
  pointsCount: IWritable<string>;
  interpolationChangedEvent: IOutput<{ value?: unknown }>;
  formulaInputEvent: IOutput<{ value?: unknown }>;
}

interface IBadge {
  content: IWritable<string | undefined>;
  className: IWritable<string>;
}

type ApexKind = 'bar' | 'line' | 'pie' | 'radar' | 'radial';

const LABELS = {
  family: 'chartsPage.type_label',
  smooth: 'chartsPage.smooth_label',
  area: 'chartsPage.area_label',
  stack: 'chartsPage.stack_label',
  legend: 'chartsPage.legend_label',
  tooltip: 'chartsPage.tooltip_label',
} as const;

function isFamily(value: unknown): value is ChartType {
  return value === 'line' || value === 'bar' || value === 'pie' || value === 'scatter';
}

function isInterpolation(value: unknown): value is CurveInterpolation {
  return value === 'linear' || value === 'monotonic';
}

function translate(key: string, params?: Record<string, unknown>): string {
  const injector = NgxRenderingEngine.environment;
  const service = injector && !injector.destroyed ? injector.get(TranslateService, { optional: true }) : undefined;
  if (service) return String(service.instant(key, params));
  if (key === 'chartsPage.points_count') return `${params?.['count'] ?? 0} control points`;
  return key;
}

/** Drives every state path used by `/features/charts`. */
export class ChartsHandler extends NgxEventHandler {
  static table?: IEditableTable;
  static familySelect?: ISelect;
  static controls?: IChartControls;
  static familyChart?: IFamilyChart;
  static apexChart?: IApexChart;
  static apexCharts: IApexChart[] = [];
  static curve?: ICurveEditor;
  static curveControls?: ICurveControls;
  static formula = '';
  static echartsErrorBadge?: IBadge;
  static apexErrorBadge?: IBadge;
  static apexErrorBadges: Partial<Record<ApexKind, IBadge>> = {};
  static rows: ChartRow[] = [];
  static family: ChartType = 'line';
  static smooth = true;
  static area = false;
  static stack = false;
  static legend = true;
  static tooltip = true;
  static interpolation: CurveInterpolation = 'monotonic';
  static readonly wired = new WeakSet<object>();

  /** Captures a hosted control and subscribes once to each output used by the page. */
  override async render(component: unknown): Promise<void> {
    const target = component as Record<string, unknown>;
    if (target['rows'] && target['cellEditEvent'] && target['rowAddedEvent']) {
      const table = target as unknown as IEditableTable;
      ChartsHandler.table = table;
      ChartsHandler.apexCharts = [];
      ChartsHandler.apexChart = undefined;
      ChartsHandler.apexErrorBadges = {};
      ChartsHandler.apexErrorBadge = undefined;
      ChartsHandler.rows = CHARTS_INITIAL_ROWS.map((row) => ({ ...row }));
      table.rows.set(ChartsHandler.rows);
      ChartsHandler.wire(table, () => {
        table.cellEditEvent.subscribe(() => ChartsHandler.syncRows());
        table.rowAddedEvent.subscribe(() => ChartsHandler.syncRows());
        table.rowRemovedEvent.subscribe(() => ChartsHandler.syncRows());
      });
      ChartsHandler.syncRows();
    } else if (target['family'] && target['chartErrorEvent'] && target['data']) {
      const chart = target as unknown as IFamilyChart;
      ChartsHandler.familyChart = chart;
      chart.family.set(ChartsHandler.family);
      ChartsHandler.syncRows();
      ChartsHandler.syncEchartsConfig();
      ChartsHandler.wire(chart, () => chart.chartErrorEvent.subscribe((error) => ChartsHandler.setError('echarts', error)));
    } else if (target['chartErrorEvent'] && target['data'] && target['config']) {
      const chart = target as unknown as IApexChart;
      chart.kind = ChartsHandler.apexKind(chart.config());
      if (!ChartsHandler.apexCharts.includes(chart)) ChartsHandler.apexCharts.push(chart);
      if (chart.kind === 'bar') ChartsHandler.apexChart = chart;
      chart.operation.set('read');
      ChartsHandler.syncRows();
      ChartsHandler.syncApexConfig(chart);
      ChartsHandler.wire(chart, () => chart.chartErrorEvent.subscribe((error) => ChartsHandler.setError(chart.kind, error)));
    } else if (target['curveChangedEvent'] && target['formulaChangedEvent'] && target['interpolation']) {
      const curve = target as unknown as ICurveEditor;
      ChartsHandler.curve = curve;
      ChartsHandler.wire(curve, () => {
        curve.curveChangedEvent.subscribe(() => ChartsHandler.syncPointsCount());
        curve.formulaChangedEvent.subscribe((formula) => {
          ChartsHandler.formula = formula;
          ChartsHandler.curveControls?.formula.set(formula);
        });
      });
      curve.points.set(CHARTS_INITIAL_POINTS.map((point) => ({ ...point })));
      curve.interpolation.set(ChartsHandler.interpolation);
      ChartsHandler.formula = curve.generateFormula();
      curve.formula.set(ChartsHandler.formula);
      ChartsHandler.curveControls?.formula.set(ChartsHandler.formula);
      ChartsHandler.syncPointsCount();
    } else if (target['interpolationChangedEvent'] && target['formulaInputEvent'] && target['pointsCount']) {
      const controls = target as unknown as ICurveControls;
      ChartsHandler.curveControls = controls;
      controls.interpolation.set(ChartsHandler.interpolation);
      controls.formula.set(ChartsHandler.curve?.formula() || ChartsHandler.formula || controls.formula());
      ChartsHandler.syncPointsCount();
      ChartsHandler.wire(controls, () => {
        controls.interpolationChangedEvent.subscribe(({ value }) => ChartsHandler.handleInterpolation(value));
        controls.formulaInputEvent.subscribe(({ value }) => {
          ChartsHandler.formula = String(value ?? '');
          ChartsHandler.curve?.formula.set(ChartsHandler.formula);
        });
      });
    } else if (target['changeEvent'] && target['label']) {
      const select = target as unknown as ISelect;
      const label = select.label();
      if (label === LABELS.family) {
        ChartsHandler.familySelect = select;
        select.handleSelect(ChartsHandler.family);
        ChartsHandler.wire(select, () =>
          select.changeEvent.subscribe(({ value }) => ChartsHandler.handleFamily(value))
        );
      }
    } else if (target['smoothChangedEvent'] && target['areaChangedEvent'] && target['stackChangedEvent']) {
      const controls = target as unknown as IChartControls;
      ChartsHandler.controls = controls;
      controls.family.set(ChartsHandler.family);
      controls.smooth.set(ChartsHandler.smooth);
      controls.area.set(ChartsHandler.area);
      controls.stack.set(ChartsHandler.stack);
      controls.legend.set(ChartsHandler.legend);
      controls.tooltip.set(ChartsHandler.tooltip);
      ChartsHandler.wire(controls, () => {
        controls.smoothChangedEvent.subscribe(({ value }) => ChartsHandler.handleCheckbox(LABELS.smooth, value));
        controls.areaChangedEvent.subscribe(({ value }) => ChartsHandler.handleCheckbox(LABELS.area, value));
        controls.stackChangedEvent.subscribe(({ value }) => ChartsHandler.handleCheckbox(LABELS.stack, value));
        controls.legendChangedEvent.subscribe(({ value }) => ChartsHandler.handleCheckbox(LABELS.legend, value));
        controls.tooltipChangedEvent.subscribe(({ value }) => ChartsHandler.handleCheckbox(LABELS.tooltip, value));
      });
    } else if (target['content'] && target['className']) {
      const badge = target as unknown as IBadge;
      const classes = badge.className();
      if (classes.includes('dcf-charts-model-echarts-error')) ChartsHandler.echartsErrorBadge = badge;
      else if (classes.includes('dcf-charts-model-apex-bar-error')) {
        ChartsHandler.apexErrorBadge = badge;
        ChartsHandler.apexErrorBadges.bar = badge;
      } else {
        const kind = (['line', 'pie', 'radar', 'radial'] as const).find((family) =>
          classes.includes(`dcf-charts-model-apex-${family}-error`)
        );
        if (kind) ChartsHandler.apexErrorBadges[kind] = badge;
      }
    }
    ChartsHandler.syncPointsCount();
  }

  private static wire(target: object, subscribe: () => void): void {
    if (ChartsHandler.wired.has(target)) return;
    ChartsHandler.wired.add(target);
    subscribe();
  }

  private static syncRows(): void {
    const tableRows = ChartsHandler.table?.rows();
    if (tableRows) ChartsHandler.rows = tableRows as ChartRow[];
    ChartsHandler.familyChart?.data.set(ChartsHandler.rows);
    for (const chart of ChartsHandler.apexCharts) chart.data.set(ChartsHandler.rows);
  }

  private static apexKind(config: Record<string, unknown> | undefined): ApexKind {
    if (config && 'donut' in config) return 'pie';
    if (config && 'filled' in config) return 'radar';
    if (config && 'semi' in config) return 'radial';
    if (config && 'stack' in config) return 'bar';
    return 'line';
  }

  private static syncEchartsConfig(): void {
    const common = { seriesField: 'series', legend: ChartsHandler.legend, tooltip: ChartsHandler.tooltip };
    let config: ChartConfig;
    switch (ChartsHandler.family) {
      case 'bar':
        config = { ...common, xField: 'category', yField: 'value', stack: ChartsHandler.stack, horizontal: false };
        break;
      case 'pie':
        config = {
          nameField: 'category',
          valueField: 'value',
          radius: '62%',
          legend: ChartsHandler.legend,
          tooltip: ChartsHandler.tooltip,
        };
        break;
      case 'scatter':
        config = { ...common, xField: 'value', yField: 'weight', symbolSize: 14 };
        break;
      default:
        config = {
          ...common,
          xField: 'category',
          yField: 'value',
          smooth: ChartsHandler.smooth,
          area: ChartsHandler.area,
        };
    }
    ChartsHandler.familyChart?.config.set(config);
  }

  private static syncApexConfig(chart?: IApexChart): void {
    const charts = chart ? [chart] : ChartsHandler.apexCharts;
    for (const target of charts) {
      const shared = { legend: ChartsHandler.legend, tooltip: ChartsHandler.tooltip };
      let config: Record<string, unknown>;
      switch (target.kind) {
        case 'line':
          config = {
            ...shared,
            xField: 'category',
            yField: 'value',
            seriesField: 'series',
            smooth: false,
            area: true,
          };
          break;
        case 'pie':
          config = { ...shared, nameField: 'category', valueField: 'value', donut: true };
          break;
        case 'radar':
          config = {
            ...shared,
            xField: 'category',
            yField: 'value',
            seriesField: 'series',
            filled: true,
          };
          break;
        case 'radial':
          config = { ...shared, nameField: 'category', valueField: 'value', semi: false };
          break;
        default:
          config = {
            ...shared,
            xField: 'category',
            yField: 'value',
            seriesField: 'series',
            stack: ChartsHandler.stack,
            horizontal: false,
          };
      }
      target.config.set(config);
    }
  }

  private static handleFamily(value: unknown): void {
    ChartsHandler.family = isFamily(value) ? value : 'line';
    ChartsHandler.familyChart?.family.set(ChartsHandler.family);
    ChartsHandler.controls?.family.set(ChartsHandler.family);
    ChartsHandler.syncEchartsConfig();
    if (value !== ChartsHandler.family) ChartsHandler.familySelect?.handleSelect(ChartsHandler.family);
  }

  private static handleInterpolation(value: unknown): void {
    ChartsHandler.interpolation = isInterpolation(value) ? value : 'monotonic';
    ChartsHandler.curve?.interpolation.set(ChartsHandler.interpolation);
    ChartsHandler.curveControls?.interpolation.set(ChartsHandler.interpolation);
  }

  private static handleCheckbox(label: string, value: unknown): void {
    const checked = value === 'true' || value === true;
    if (label === LABELS.smooth) ChartsHandler.smooth = checked;
    else if (label === LABELS.area) ChartsHandler.area = checked;
    else if (label === LABELS.stack) ChartsHandler.stack = checked;
    else if (label === LABELS.legend) ChartsHandler.legend = checked;
    else if (label === LABELS.tooltip) ChartsHandler.tooltip = checked;
    ChartsHandler.controls?.smooth.set(ChartsHandler.smooth);
    ChartsHandler.controls?.area.set(ChartsHandler.area);
    ChartsHandler.controls?.stack.set(ChartsHandler.stack);
    ChartsHandler.controls?.legend.set(ChartsHandler.legend);
    ChartsHandler.controls?.tooltip.set(ChartsHandler.tooltip);
    ChartsHandler.syncEchartsConfig();
    ChartsHandler.syncApexConfig();
  }

  private static syncPointsCount(): void {
    const count = ChartsHandler.curve?.points().length ?? 5;
    ChartsHandler.curveControls?.pointsCount.set(translate('chartsPage.points_count', { count }));
  }

  private static setError(chart: 'echarts' | ApexKind, error: unknown): void {
    const badge = chart === 'echarts' ? ChartsHandler.echartsErrorBadge : ChartsHandler.apexErrorBadges[chart];
    badge?.content.set(error ? translate('chartsPage.chart_error') : '');
  }
}
