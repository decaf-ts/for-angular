/**
 * @module charts/components/apex/apex-config
 * @description Configuration of the ApexCharts-only chart families (pie, radar, radial, funnel, heatmap, treemap).
 * @summary The ECharts `ChartType` union and `CHART_TYPES` (the family select of the charts page)
 * stay untouched: Apex adds its own families here, next to the bar and line ones it shares with
 * ECharts. This file holds the typed configuration of each Apex-only family, its defaults, its
 * decorated form model and the two lookups the Apex base component uses (`normalizeApexConfig`,
 * `buildApexConfigModel`), which fall back to the shared ECharts registries for bar, line and scatter.
 */

import { model, Model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import { uielement, uimodel } from '@decaf-ts/ui-decorators';
import { buildChartConfigModel, CHART_CONFIG_DEFAULTS, toPlainChartConfig } from '../echarts/chart-config.models';
import type { CartesianChartConfig, ChartConfig, ChartConfigInput, LineChartConfig, PieChartConfig } from '../echarts/chart/theme';

/** Chart families the Apex implementation can render. */
export type ApexChartType =
  | 'bar'
  | 'line'
  | 'pie'
  | 'radar'
  | 'radial'
  | 'scatter'
  | 'funnel'
  | 'heatmap'
  | 'treemap';

/**
 * @description Chart family rendered by the Apex base component.
 * @summary Family wrappers override `chartType` with their own value; this is the
 * base default (mirrors `CHART_DEFAULT_TYPE` of the ECharts family).
 * @const APEX_DEFAULT_TYPE
 * @memberOf module:charts/components/apex/apex-config
 */
export const APEX_DEFAULT_TYPE: ApexChartType = 'bar';

/**
 * @description Configuration accepted by an Apex pie chart.
 * @summary The shared pie fields plus the donut switch; `radius` is an ECharts-only field and is ignored.
 */
export interface ApexPieChartConfig extends PieChartConfig {
  /** Render a donut with the total in its hole instead of a full pie. */
  donut?: boolean;
}

/**
 * @description Configuration accepted by an Apex radar chart.
 * @summary The shared cartesian fields: `xField` names the axes (spokes), `yField` the value.
 */
export interface ApexRadarChartConfig extends CartesianChartConfig {
  /** Fill the polygon of every series. */
  filled?: boolean;
}

/**
 * @description Configuration accepted by an Apex radial chart (ApexCharts `radialBar`).
 * @summary One ring per row: the name field labels it and the value field (0-100) sizes it.
 */
export interface ApexRadialChartConfig {
  /** Optional chart title. */
  title?: string;
  /** Field used for the ring names. */
  nameField?: string;
  /** Field used for the ring values, as a percentage. */
  valueField?: string;
  /** Draw half circle gauges instead of full rings. */
  semi?: boolean;
  /** Whether the legend is rendered. */
  legend?: boolean;
  /** Whether the tooltip is rendered. */
  tooltip?: boolean;
}

/**
 * @description Configuration accepted by an Apex funnel chart.
 * @summary One stage per row, drawn in row order. Every stage carries its own name, so there is no legend.
 */
export interface ApexFunnelChartConfig {
  /** Optional chart title. */
  title?: string;
  /** Field used for the stage names. */
  nameField?: string;
  /** Field used for the stage values. */
  valueField?: string;
  /** Whether the tooltip is rendered. */
  tooltip?: boolean;
}

/**
 * @description Configuration accepted by an Apex heatmap chart.
 * @summary The shared cartesian fields: `xField` names the columns, `seriesField` the rows and `yField`
 * the value that shades the cell. `legend` draws the value scale.
 */
export type ApexHeatmapChartConfig = CartesianChartConfig;

/**
 * @description Configuration accepted by an Apex treemap chart.
 * @summary One tile per row: the name field labels it and the value field sizes it. No legend, as in the funnel.
 */
export interface ApexTreemapChartConfig {
  /** Optional chart title. */
  title?: string;
  /** Field used for the tile names. */
  nameField?: string;
  /** Field used for the tile values. */
  valueField?: string;
  /** Whether the tooltip is rendered. */
  tooltip?: boolean;
}

/** Union of every configuration an Apex chart accepts. */
export type ApexChartConfig =
  | ChartConfig
  | ApexPieChartConfig
  | ApexRadarChartConfig
  | ApexRadialChartConfig
  | ApexFunnelChartConfig
  | ApexHeatmapChartConfig
  | ApexTreemapChartConfig;

/**
 * @description Decorated configuration model for Apex pie charts.
 * @class ApexPieChartConfigModel
 */
@uimodel('ngx-decaf-crud-form', { cols: 2, rows: 1 })
@model()
export class ApexPieChartConfigModel extends Model {
  /** Optional chart title. */
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.title',
    placeholder: 'component.chart.form.placeholder.pie',
  })
  title: string = '';

  /** Field used for slice names. */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.name_field',
    placeholder: 'component.chart.form.placeholder.name_field',
  })
  nameField: string = 'name';

  /** Field used for slice values. */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.value_field',
    placeholder: 'component.chart.form.placeholder.value_field',
  })
  valueField: string = 'value';

  /** Render a donut instead of a full pie. */
  @uielement('ngx-decaf-crud-field', { label: 'component.chart.form.donut', type: 'checkbox' })
  donut: boolean = true;

  /** Whether the legend is rendered. */
  @uielement('ngx-decaf-crud-field', { label: 'component.chart.form.legend', type: 'checkbox' })
  legend: boolean = true;

  /** Whether the tooltip is rendered. */
  @uielement('ngx-decaf-crud-field', { label: 'component.chart.form.tooltip', type: 'checkbox' })
  tooltip: boolean = true;

  constructor(arg: ModelArg<ApexPieChartConfigModel> = {}) {
    super(arg);
  }
}

/**
 * @description Decorated configuration model for Apex radar charts.
 * @class ApexRadarChartConfigModel
 */
@uimodel('ngx-decaf-crud-form', { cols: 2, rows: 1 })
@model()
export class ApexRadarChartConfigModel extends Model {
  /** Optional chart title. */
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.title',
    placeholder: 'component.chart.form.placeholder.radar',
  })
  title: string = '';

  /** Field used for the axes (spokes). */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.x_field',
    placeholder: 'component.chart.form.placeholder.x_field',
  })
  xField: string = 'x';

  /** Field used for the values. */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.y_field',
    placeholder: 'component.chart.form.placeholder.y_field',
  })
  yField: string = 'y';

  /** Optional field used to split the rows into one series each. */
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.series_field',
    placeholder: 'component.chart.form.placeholder.series_field',
  })
  seriesField: string = '';

  /** Fill the polygon of every series. */
  @uielement('ngx-decaf-crud-field', { label: 'component.chart.form.filled', type: 'checkbox' })
  filled: boolean = true;

  /** Whether the legend is rendered. */
  @uielement('ngx-decaf-crud-field', { label: 'component.chart.form.legend', type: 'checkbox' })
  legend: boolean = true;

  /** Whether the tooltip is rendered. */
  @uielement('ngx-decaf-crud-field', { label: 'component.chart.form.tooltip', type: 'checkbox' })
  tooltip: boolean = true;

  constructor(arg: ModelArg<ApexRadarChartConfigModel> = {}) {
    super(arg);
  }
}

/**
 * @description Decorated configuration model for Apex radial charts.
 * @class ApexRadialChartConfigModel
 */
@uimodel('ngx-decaf-crud-form', { cols: 2, rows: 1 })
@model()
export class ApexRadialChartConfigModel extends Model {
  /** Optional chart title. */
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.title',
    placeholder: 'component.chart.form.placeholder.radial',
  })
  title: string = '';

  /** Field used for the ring names. */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.name_field',
    placeholder: 'component.chart.form.placeholder.name_field',
  })
  nameField: string = 'name';

  /** Field used for the ring values (percentage). */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.value_field',
    placeholder: 'component.chart.form.placeholder.value_field',
  })
  valueField: string = 'value';

  /** Draw half circle gauges instead of full rings. */
  @uielement('ngx-decaf-crud-field', { label: 'component.chart.form.semi', type: 'checkbox' })
  semi: boolean = false;

  /** Whether the legend is rendered. */
  @uielement('ngx-decaf-crud-field', { label: 'component.chart.form.legend', type: 'checkbox' })
  legend: boolean = false;

  /** Whether the tooltip is rendered. */
  @uielement('ngx-decaf-crud-field', { label: 'component.chart.form.tooltip', type: 'checkbox' })
  tooltip: boolean = true;

  constructor(arg: ModelArg<ApexRadialChartConfigModel> = {}) {
    super(arg);
  }
}

/**
 * @description Decorated configuration model for Apex funnel charts.
 * @class ApexFunnelChartConfigModel
 */
@uimodel('ngx-decaf-crud-form', { cols: 2, rows: 1 })
@model()
export class ApexFunnelChartConfigModel extends Model {
  /** Optional chart title. */
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.title',
    placeholder: 'component.chart.form.placeholder.funnel',
  })
  title: string = '';

  /** Field used for the stage names. */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.name_field',
    placeholder: 'component.chart.form.placeholder.name_field',
  })
  nameField: string = 'name';

  /** Field used for the stage values. */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.value_field',
    placeholder: 'component.chart.form.placeholder.value_field',
  })
  valueField: string = 'value';

  /** Whether the tooltip is rendered. */
  @uielement('ngx-decaf-crud-field', { label: 'component.chart.form.tooltip', type: 'checkbox' })
  tooltip: boolean = true;

  constructor(arg: ModelArg<ApexFunnelChartConfigModel> = {}) {
    super(arg);
  }
}

/**
 * @description Decorated configuration model for Apex heatmap charts.
 * @class ApexHeatmapChartConfigModel
 */
@uimodel('ngx-decaf-crud-form', { cols: 2, rows: 1 })
@model()
export class ApexHeatmapChartConfigModel extends Model {
  /** Optional chart title. */
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.title',
    placeholder: 'component.chart.form.placeholder.heatmap',
  })
  title: string = '';

  /** Field used for the columns. */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.x_field',
    placeholder: 'component.chart.form.placeholder.x_field',
  })
  xField: string = 'x';

  /** Field used for the cell values. */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.value_field',
    placeholder: 'component.chart.form.placeholder.value_field',
  })
  yField: string = 'y';

  /** Optional field used for the rows, one per value. */
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.series_field',
    placeholder: 'component.chart.form.placeholder.series_field',
  })
  seriesField: string = '';

  /** Whether the legend is rendered. */
  @uielement('ngx-decaf-crud-field', { label: 'component.chart.form.legend', type: 'checkbox' })
  legend: boolean = true;

  /** Whether the tooltip is rendered. */
  @uielement('ngx-decaf-crud-field', { label: 'component.chart.form.tooltip', type: 'checkbox' })
  tooltip: boolean = true;

  constructor(arg: ModelArg<ApexHeatmapChartConfigModel> = {}) {
    super(arg);
  }
}

/**
 * @description Decorated configuration model for Apex treemap charts.
 * @class ApexTreemapChartConfigModel
 */
@uimodel('ngx-decaf-crud-form', { cols: 2, rows: 1 })
@model()
export class ApexTreemapChartConfigModel extends Model {
  /** Optional chart title. */
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.title',
    placeholder: 'component.chart.form.placeholder.treemap',
  })
  title: string = '';

  /** Field used for the tile names. */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.name_field',
    placeholder: 'component.chart.form.placeholder.name_field',
  })
  nameField: string = 'name';

  /** Field used for the tile values. */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'component.chart.form.value_field',
    placeholder: 'component.chart.form.placeholder.value_field',
  })
  valueField: string = 'value';

  /** Whether the tooltip is rendered. */
  @uielement('ngx-decaf-crud-field', { label: 'component.chart.form.tooltip', type: 'checkbox' })
  tooltip: boolean = true;

  constructor(arg: ModelArg<ApexTreemapChartConfigModel> = {}) {
    super(arg);
  }
}

/** Defaults of the Apex-only families; bar, line and scatter reuse `CHART_CONFIG_DEFAULTS`. */
export const APEX_CONFIG_DEFAULTS: {
  pie: ApexPieChartConfig;
  radar: ApexRadarChartConfig;
  radial: ApexRadialChartConfig;
  funnel: ApexFunnelChartConfig;
  heatmap: ApexHeatmapChartConfig;
  treemap: ApexTreemapChartConfig;
} = {
  pie: { title: '', nameField: 'name', valueField: 'value', donut: true, legend: true, tooltip: true },
  radar: { title: '', xField: 'x', yField: 'y', seriesField: '', filled: true, legend: true, tooltip: true },
  radial: { title: '', nameField: 'name', valueField: 'value', semi: false, legend: false, tooltip: true },
  funnel: { title: '', nameField: 'name', valueField: 'value', tooltip: true },
  heatmap: { title: '', xField: 'x', yField: 'y', seriesField: '', legend: true, tooltip: true },
  treemap: { title: '', nameField: 'name', valueField: 'value', tooltip: true },
};

/** Form models of the Apex-only families. */
const APEX_CONFIG_MODELS = {
  pie: ApexPieChartConfigModel,
  radar: ApexRadarChartConfigModel,
  radial: ApexRadialChartConfigModel,
  funnel: ApexFunnelChartConfigModel,
  heatmap: ApexHeatmapChartConfigModel,
  treemap: ApexTreemapChartConfigModel,
} as const;

/**
 * @description Merges a configuration input with the defaults of an Apex family.
 * @summary The Apex line family draws as an area chart by default (ApexCharts fills under a line
 * only for `type: 'area'`, F1); the shared `CHART_CONFIG_DEFAULTS.line.area` stays `false` for the
 * ECharts family and an explicit `area: false` still wins here.
 * @param type the Apex chart family.
 * @param config the configuration input.
 * @returns the normalised plain configuration.
 */
export function normalizeApexConfig(type: ApexChartType, config?: ChartConfigInput): ApexChartConfig {
  const defaults =
    type === 'bar' || type === 'line' || type === 'scatter' ? CHART_CONFIG_DEFAULTS[type] : APEX_CONFIG_DEFAULTS[type];
  const lineDefault: Partial<LineChartConfig> = type === 'line' ? { area: true } : {};
  return { ...defaults, ...lineDefault, ...toPlainChartConfig(config) };
}

/**
 * @description Builds the decorated configuration model instance of an Apex family.
 * @summary The line form starts from the same `area: true` default the chart resolves, so saving
 * the form untouched keeps the area fill.
 * @param type the Apex chart family.
 * @param config the current configuration input.
 * @returns the configuration model instance for the create/update form.
 */
export function buildApexConfigModel(type: ApexChartType, config?: ChartConfigInput): Model {
  if (type === 'line') return buildChartConfigModel(type, { area: true, ...toPlainChartConfig(config) });
  if (type === 'bar' || type === 'scatter') return buildChartConfigModel(type, config);
  return new APEX_CONFIG_MODELS[type]({ ...APEX_CONFIG_DEFAULTS[type], ...toPlainChartConfig(config) });
}
