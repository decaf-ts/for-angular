/**
 * @module app/models/ChartsPageModel
 * @description Model route for the charts demo.
 * @summary Mirrors the dataset controls, family chart, Apex bar chart and curve editor from the
 * hand-written charts page. {@link ChartsHandler} owns the editable rows and control state.
 */
import { OperationKeys } from '@decaf-ts/db-decorators';
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';

import { HTML5InputTypes, uichild, uielement, uilayout, uilayoutprop, uionrender } from '@decaf-ts/ui-decorators';
import { DcfApexBarChartComponent } from '../../charts/components/apex/bar/apex-bar-chart.component';
import { DcfApexLineChartComponent } from '../../charts/components/apex/line/apex-line-chart.component';
import { DcfApexPieChartComponent } from '../../charts/components/apex/pie/apex-pie-chart.component';
import { DcfApexRadarChartComponent } from '../../charts/components/apex/radar/apex-radar-chart.component';
import { DcfApexRadialChartComponent } from '../../charts/components/apex/radial/apex-radial-chart.component';
import { DcfCurveEditorComponent } from '../../charts/components/echarts/curve-editor/curve-editor.component';
import { curveToLatex } from '../../charts/components/echarts/curve-editor/curve-interpolation';
import type {
  ApexPieChartConfig,
  ApexRadarChartConfig,
  ApexRadialChartConfig,
  BarChartConfig,
  ChartRow,
  ChartType,
  CurvePoint,
  LineChartConfig,
} from '../../charts/public-api';
import { DcfSectionComponent } from '../../lib/components/section/section.component';
import { AppChartControlsComponent } from '../components/chart-controls/chart-controls.component';
import { AppChartCurveControlsComponent } from '../components/chart-curve-controls/chart-curve-controls.component';
import { AppChartFamilyComponent } from '../components/chart-family/chart-family.component';
import { ChartsHandler } from '../handlers/ChartsHandler';
import type { IEditableTableColumn } from '../../lib/components/editable-table/theme';

/** Demo dataset columns. */
const COLUMNS: IEditableTableColumn[] = [
  { key: 'category', labelKey: 'chartsPage.column_category', type: 'text' },
  { key: 'value', labelKey: 'chartsPage.column_value', type: 'number' },
  { key: 'weight', labelKey: 'chartsPage.column_weight', type: 'number' },
  { key: 'series', labelKey: 'chartsPage.column_series', type: 'text' },
];

/** Rows shown at first render and restored when the model route is entered again. */
export const CHARTS_INITIAL_ROWS: ChartRow[] = [
  { category: 'Week 1', value: 18, weight: 4, series: 'Revenue' },
  { category: 'Week 2', value: 26, weight: 6, series: 'Revenue' },
  { category: 'Week 3', value: 21, weight: 5, series: 'Revenue' },
  { category: 'Week 4', value: 34, weight: 8, series: 'Revenue' },
  { category: 'Week 5', value: 30, weight: 7, series: 'Revenue' },
];

/** Initial curve control points. */
export const CHARTS_INITIAL_POINTS: CurvePoint[] = [
  { x: 0, y: 0 },
  { x: 0.25, y: 0.15 },
  { x: 0.5, y: 0.6 },
  { x: 0.75, y: 0.85 },
  { x: 1, y: 1 },
];

/** ECharts family selector choices. */
const FAMILY_OPTIONS = (['line', 'bar', 'pie', 'scatter'] as ChartType[]).map((type) => ({
  value: type,
  text: `chartsPage.type_${type}`,
}));

/** ECharts option switches in the bordered control row. */
@uilayout('ngx-decaf-section', true, 1, { match: false, centered: false, gap: 'small' })
@model()
export class ChartsOptionsModel extends Model {
  constructor(args: ModelArg<ChartsOptionsModel> = {}) {
    super(args);
    this.family = 'line';
  }

  @uielement('ngx-decaf-select', {
    label: 'chartsPage.type_label',
    type: HTML5InputTypes.SELECT,
    options: FAMILY_OPTIONS,
    translatable: true,
    className: 'w-44',
  })
  @uionrender(() => ChartsHandler)
  @uilayoutprop('auto')
  family!: string;

  @uielement('app-chart-controls', { family: 'line', className: 'dcf-flex dcf-flex-middle' })
  @uionrender(() => ChartsHandler)
  @uilayoutprop('auto')
  controls!: AppChartControlsComponent;
}

/** Dataset heading and editable rows beneath the option row. */
@uilayout('ngx-decaf-section', true, 1, { match: false, centered: false, gap: 'small' })
@model()
export class ChartsDataModel extends Model {
  constructor(args: ModelArg<ChartsDataModel> = {}) {
    super(args);
    this.rows = CHARTS_INITIAL_ROWS.map((row) => ({ ...row }));
  }

  @uichild(ChartsOptionsModel.name, 'ngx-decaf-section', {
    flexMode: true,
    framed: true,
    gap: 'small',
    className: 'flex flex-wrap items-end gap-3 rounded-md border border-gray-200 p-3 dark:border-gray-700 w-full',
  })
  @uilayoutprop('full')
  options?: ChartsOptionsModel;

  @uielement('ngx-decaf-card-title', { ariaLevel: '2', content: 'chartsPage.data_title', translatable: true })
  @uilayoutprop('full')
  dataTitle!: string;

  @uielement('ngx-decaf-editable-table', {
    columns: COLUMNS,
    addRowLabel: 'chartsPage.add_row',
    removeRowLabel: 'chartsPage.remove_row',
    removeColumnLabel: 'chartsPage.remove_column',
    newRowFactory: (rows: readonly ChartRow[]) => ({
      category: `Week ${rows.length + 1}`,
      value: 0,
      weight: 0,
      series: 'Revenue',
    }),
  })
  @uionrender(() => ChartsHandler)
  @uilayoutprop('full')
  rows!: ChartRow[];
}

/** Main ECharts family and error feedback. */
@uilayout('ngx-decaf-section', true, 1, { match: false, centered: false, gap: 'small' })
@model()
export class ChartsEChartsModel extends Model {
  constructor(args: ModelArg<ChartsEChartsModel> = {}) {
    super(args);
  }

  @uielement('ngx-decaf-card-title', { ariaLevel: '2', content: 'chartsPage.chart_title', translatable: true })
  @uilayoutprop('full')
  title!: string;

  @uielement('app-chart-family', { family: 'line', chartHeight: 360 })
  @uionrender(() => ChartsHandler)
  @uilayoutprop('full')
  chart!: AppChartFamilyComponent;

  @uielement('ngx-decaf-badge', {
    color: 'danger',
    size: 'small',
    content: '',
    translatable: false,
    className: 'dcf-charts-model-echarts-error',
  })
  @uionrender(() => ChartsHandler)
  @uilayoutprop('full')
  error!: string;
}

/** Apex bar chart section, fed by the same editable rows. */
@uilayout('ngx-decaf-section', true, 1, { match: false, centered: false, gap: 'small' })
@model()
export class ChartsApexModel extends Model {
  constructor(args: ModelArg<ChartsApexModel> = {}) {
    super(args);
    this.description = 'chartsPage.apex_intro';
  }

  @uielement('ngx-decaf-card-title', { ariaLevel: '2', content: 'chartsPage.apex_title', translatable: true })
  @uilayoutprop('full')
  title!: string;

  @uielement('ngx-decaf-card-description', { content: 'chartsPage.apex_intro', translatable: true })
  @uilayoutprop('full')
  description!: string;

  @uielement('ngx-decaf-apex-bar-chart', {
    operation: OperationKeys.READ,
    height: 360,
    config: {
      xField: 'category',
      yField: 'value',
      seriesField: 'series',
      stack: false,
      horizontal: false,
      legend: true,
      tooltip: true,
    } satisfies BarChartConfig,
  })
  @uionrender(() => ChartsHandler)
  @uilayoutprop('full')
  chart!: DcfApexBarChartComponent;

  @uielement('ngx-decaf-badge', {
    color: 'danger',
    size: 'small',
    content: '',
    className: 'dcf-charts-model-apex-bar-error',
  })
  @uionrender(() => ChartsHandler)
  @uilayoutprop('full')
  error!: string;
}

/** Apex line chart section, fed by the shared editable rows. */
@uilayout('ngx-decaf-section', true, 1, { match: false, centered: false, gap: 'small' })
@model()
export class ChartsApexLineModel extends Model {
  constructor(args: ModelArg<ChartsApexLineModel> = {}) {
    super(args);
    this.description = 'chartsPage.apex_line_intro';
  }

  @uielement('ngx-decaf-card-title', { ariaLevel: '2', content: 'chartsPage.apex_line_title', translatable: true })
  @uilayoutprop('full')
  title!: string;

  @uielement('ngx-decaf-card-description', { content: 'chartsPage.apex_line_intro', translatable: true })
  @uilayoutprop('full')
  description!: string;

  @uielement('ngx-decaf-apex-line-chart', {
    operation: OperationKeys.READ,
    height: 360,
    config: {
      xField: 'category',
      yField: 'value',
      seriesField: 'series',
      smooth: false,
      area: true,
      legend: true,
      tooltip: true,
    } satisfies LineChartConfig,
  })
  @uionrender(() => ChartsHandler)
  @uilayoutprop('full')
  chart!: DcfApexLineChartComponent;

  @uielement('ngx-decaf-badge', {
    color: 'danger',
    size: 'small',
    content: '',
    className: 'dcf-charts-model-apex-line-error',
  })
  @uionrender(() => ChartsHandler)
  @uilayoutprop('full')
  error!: string;
}

/** Apex pie chart section, fed by the shared editable rows. */
@uilayout('ngx-decaf-section', true, 1, { match: false, centered: false, gap: 'small' })
@model()
export class ChartsApexPieModel extends Model {
  constructor(args: ModelArg<ChartsApexPieModel> = {}) {
    super(args);
    this.description = 'chartsPage.apex_pie_intro';
  }

  @uielement('ngx-decaf-card-title', { ariaLevel: '2', content: 'chartsPage.apex_pie_title', translatable: true })
  @uilayoutprop('full')
  title!: string;

  @uielement('ngx-decaf-card-description', { content: 'chartsPage.apex_pie_intro', translatable: true })
  @uilayoutprop('full')
  description!: string;

  @uielement('ngx-decaf-apex-pie-chart', {
    operation: OperationKeys.READ,
    height: 360,
    config: {
      nameField: 'category',
      valueField: 'value',
      donut: true,
      legend: true,
      tooltip: true,
    } satisfies ApexPieChartConfig,
  })
  @uionrender(() => ChartsHandler)
  @uilayoutprop('full')
  chart!: DcfApexPieChartComponent;

  @uielement('ngx-decaf-badge', {
    color: 'danger',
    size: 'small',
    content: '',
    className: 'dcf-charts-model-apex-pie-error',
  })
  @uionrender(() => ChartsHandler)
  @uilayoutprop('full')
  error!: string;
}

/** Apex radar chart section, fed by the shared editable rows. */
@uilayout('ngx-decaf-section', true, 1, { match: false, centered: false, gap: 'small' })
@model()
export class ChartsApexRadarModel extends Model {
  constructor(args: ModelArg<ChartsApexRadarModel> = {}) {
    super(args);
    this.description = 'chartsPage.apex_radar_intro';
  }

  @uielement('ngx-decaf-card-title', { ariaLevel: '2', content: 'chartsPage.apex_radar_title', translatable: true })
  @uilayoutprop('full')
  title!: string;

  @uielement('ngx-decaf-card-description', { content: 'chartsPage.apex_radar_intro', translatable: true })
  @uilayoutprop('full')
  description!: string;

  @uielement('ngx-decaf-apex-radar-chart', {
    operation: OperationKeys.READ,
    height: 360,
    config: {
      xField: 'category',
      yField: 'value',
      seriesField: 'series',
      filled: true,
      legend: true,
      tooltip: true,
    } satisfies ApexRadarChartConfig,
  })
  @uionrender(() => ChartsHandler)
  @uilayoutprop('full')
  chart!: DcfApexRadarChartComponent;

  @uielement('ngx-decaf-badge', {
    color: 'danger',
    size: 'small',
    content: '',
    className: 'dcf-charts-model-apex-radar-error',
  })
  @uionrender(() => ChartsHandler)
  @uilayoutprop('full')
  error!: string;
}

/** Apex radial chart section, fed by the shared editable rows. */
@uilayout('ngx-decaf-section', true, 1, { match: false, centered: false, gap: 'small' })
@model()
export class ChartsApexRadialModel extends Model {
  constructor(args: ModelArg<ChartsApexRadialModel> = {}) {
    super(args);
    this.description = 'chartsPage.apex_radial_intro';
  }

  @uielement('ngx-decaf-card-title', { ariaLevel: '2', content: 'chartsPage.apex_radial_title', translatable: true })
  @uilayoutprop('full')
  title!: string;

  @uielement('ngx-decaf-card-description', { content: 'chartsPage.apex_radial_intro', translatable: true })
  @uilayoutprop('full')
  description!: string;

  @uielement('ngx-decaf-apex-radial-chart', {
    operation: OperationKeys.READ,
    height: 360,
    config: {
      nameField: 'category',
      valueField: 'value',
      semi: false,
      legend: true,
      tooltip: true,
    } satisfies ApexRadialChartConfig,
  })
  @uionrender(() => ChartsHandler)
  @uilayoutprop('full')
  chart!: DcfApexRadialChartComponent;

  @uielement('ngx-decaf-badge', {
    color: 'danger',
    size: 'small',
    content: '',
    className: 'dcf-charts-model-apex-radial-error',
  })
  @uionrender(() => ChartsHandler)
  @uilayoutprop('full')
  error!: string;
}

/** Curve editor heading and interactive chart. */
@uilayout('ngx-decaf-section', true, 1, { match: false, centered: false, gap: 'small' })
@model()
export class ChartsCurveModel extends Model {
  constructor(args: ModelArg<ChartsCurveModel> = {}) {
    super(args);
    this.description = 'chartsPage.curve_intro';
    this.points = CHARTS_INITIAL_POINTS.map((point) => ({ ...point }));
  }

  @uielement('ngx-decaf-card-title', { ariaLevel: '2', content: 'chartsPage.curve_title', translatable: true })
  @uilayoutprop('full')
  title!: string;

  @uielement('ngx-decaf-card-description', { content: 'chartsPage.curve_intro', translatable: true })
  @uilayoutprop('full')
  description!: string;

  @uielement('app-chart-curve-controls', {
    interpolation: 'monotonic',
    formula: curveToLatex(CHARTS_INITIAL_POINTS, 'monotonic'),
  })
  @uionrender(() => ChartsHandler)
  @uilayoutprop('full')
  controls!: AppChartCurveControlsComponent;

  @uielement('ngx-decaf-curve-editor', {
    xRange: [0, 1],
    yRange: [0, 1],
    height: 280,
  })
  @uionrender(() => ChartsHandler)
  @uilayoutprop('full')
  points!: CurvePoint[];
}

/** Root model with the four visual blocks from the charts demo card. */
@uilayout('ngx-decaf-section', true, 1, { match: false, centered: false, gap: 'small' })
@model()
export class ChartsPageModel extends Model {
  constructor(args: ModelArg<ChartsPageModel> = {}) {
    super(args);
    this.intro = 'chartsPage.intro';
  }

  /**
   * @description Components this route renders by tag that are not served at boot: the app chart
   * components and the library components outside the boot barrel (`section`, the `src/charts` Apex
   * charts and the curve editor). The rendering engine does not read this property; the reference
   * keeps each component's import alive, so evaluating this module runs its `@Dynamic()` and
   * registers its selector. Removing it lets TypeScript drop the import, and the component never
   * loads.
   */
  static ngxProviders = [
    DcfSectionComponent,
    DcfApexBarChartComponent,
    DcfApexLineChartComponent,
    DcfApexPieChartComponent,
    DcfApexRadarChartComponent,
    DcfApexRadialChartComponent,
    DcfCurveEditorComponent,
    AppChartFamilyComponent,
    AppChartControlsComponent,
    AppChartCurveControlsComponent,
  ];

  @uielement('ngx-decaf-card-description', { content: 'chartsPage.intro', translatable: true })
  @uilayoutprop('full')
  intro!: string;

  @uichild(ChartsDataModel.name, 'ngx-decaf-section', { flexMode: true, gap: 'small', className: 'w-full' })
  @uilayoutprop('full')
  dataBlock?: ChartsDataModel;

  @uichild(ChartsEChartsModel.name, 'ngx-decaf-section', { flexMode: true, gap: 'small', className: 'w-full' })
  @uilayoutprop('full')
  echartBlock?: ChartsEChartsModel;

  @uichild(ChartsApexModel.name, 'ngx-decaf-section', {
    flexMode: true,
    gap: 'small',
    className: 'w-full',
    operation: OperationKeys.READ,
  })
  @uilayoutprop('full')
  apexBlock?: ChartsApexModel;

  @uichild(ChartsApexLineModel.name, 'ngx-decaf-section', {
    flexMode: true,
    gap: 'small',
    className: 'w-full',
    operation: OperationKeys.READ,
  })
  @uilayoutprop('full')
  apexLineBlock?: ChartsApexLineModel;

  @uichild(ChartsApexPieModel.name, 'ngx-decaf-section', {
    flexMode: true,
    gap: 'small',
    className: 'w-full',
    operation: OperationKeys.READ,
  })
  @uilayoutprop('full')
  apexPieBlock?: ChartsApexPieModel;

  @uichild(ChartsApexRadarModel.name, 'ngx-decaf-section', {
    flexMode: true,
    gap: 'small',
    className: 'w-full',
    operation: OperationKeys.READ,
  })
  @uilayoutprop('full')
  apexRadarBlock?: ChartsApexRadarModel;

  @uichild(ChartsApexRadialModel.name, 'ngx-decaf-section', {
    flexMode: true,
    gap: 'small',
    className: 'w-full',
    operation: OperationKeys.READ,
  })
  @uilayoutprop('full')
  apexRadialBlock?: ChartsApexRadialModel;

  @uichild(ChartsCurveModel.name, 'ngx-decaf-section', {
    flexMode: true,
    gap: 'small',
    className: 'flex flex-col gap-4 w-full',
  })
  @uilayoutprop('full')
  curveBlock?: ChartsCurveModel;
}
