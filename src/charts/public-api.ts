/**
 * Public API for the `@decaf-ts/for-angular/charts` secondary entry point.
 *
 * Chart and curve-editing surfaces backed by ECharts and the Cortex compute
 * engine. `echarts`, `apexcharts` and `@cortex-js/compute-engine` are optional
 * peers loaded on demand: install each one only if you use its components.
 */
export * from './components/echarts/curve-editor/curve-editor.component';
export * from './components/echarts/curve-editor/curve-interpolation';
export * from './components/echarts/curve-editor/theme';

export { DcfBarChartComponent } from './components/echarts/bar/bar-chart.component';
export { DcfChartComponent } from './components/echarts/chart/chart.component';
export { DcfLineChartComponent } from './components/echarts/line/line-chart.component';
export { DcfPieChartComponent } from './components/echarts/pie/pie-chart.component';
export { DcfScatterChartComponent } from './components/echarts/scatter/scatter-chart.component';

export { DcfApexChartComponent } from './components/apex/apex-chart/apex-chart.component';
export { DcfApexBarChartComponent } from './components/apex/bar/apex-bar-chart.component';
export { DcfApexLineChartComponent } from './components/apex/line/apex-line-chart.component';
export { DcfApexPieChartComponent } from './components/apex/pie/apex-pie-chart.component';
export { DcfApexRadarChartComponent } from './components/apex/radar/apex-radar-chart.component';
export { DcfApexRadialChartComponent } from './components/apex/radial/apex-radial-chart.component';
export { DcfApexScatterChartComponent } from './components/apex/scatter/apex-scatter-chart.component';
export { DcfApexFunnelChartComponent } from './components/apex/funnel/apex-funnel-chart.component';
export { DcfApexHeatmapChartComponent } from './components/apex/heatmap/apex-heatmap-chart.component';
export { DcfApexTreemapChartComponent } from './components/apex/treemap/apex-treemap-chart.component';
export {
  buildApexBarOptions,
  buildApexFunnelOptions,
  buildApexHeatmapOptions,
  buildApexLineOptions,
  buildApexOptions,
  buildApexPieOptions,
  buildApexRadarOptions,
  buildApexRadialOptions,
  buildApexScatterOptions,
  buildApexTreemapOptions,
} from './components/apex/apex-options';
export type { IApexPalette } from './components/apex/apex-options';
export {
  APEX_CONFIG_DEFAULTS,
  ApexFunnelChartConfigModel,
  ApexHeatmapChartConfigModel,
  ApexPieChartConfigModel,
  ApexRadarChartConfigModel,
  ApexRadialChartConfigModel,
  ApexTreemapChartConfigModel,
  buildApexConfigModel,
  normalizeApexConfig,
} from './components/apex/apex-config';
export type {
  ApexChartConfig,
  ApexChartType,
  ApexFunnelChartConfig,
  ApexHeatmapChartConfig,
  ApexPieChartConfig,
  ApexRadarChartConfig,
  ApexRadialChartConfig,
  ApexTreemapChartConfig,
} from './components/apex/apex-config';

export { ECHART_PRESET_NAMES, buildEChartPresetOption, isEChartPreset } from './components/echarts/echarts-presets';
export type {
  EChartPreset,
  EChartPresetDatum,
  EChartPresetInput,
  EChartPresetLink,
  EChartPresetSeries,
} from './components/echarts/echarts-presets';

export { sanitizeEChartOption } from './components/echarts/echarts-sanitize';

export {
  ECHART_COLOR_CHAINS,
  buildEChartThemeDefaults,
  resolveEChartColorToken,
  resolveEChartThemeColors,
  withEChartThemeDefaults,
} from './components/echarts/echarts-theme';
export type { EChartStyleReader, EChartThemeColors } from './components/echarts/echarts-theme';

export { resolveEChartRuntime } from './components/echarts/echarts-runtime';
export type { EChartsApi, EChartsInstance } from './components/echarts/echarts-runtime';

export { CHART_TYPES, chartTheme } from './components/echarts/chart/theme';
export type {
  BarChartConfig,
  CartesianChartConfig,
  ChartConfig,
  ChartConfigInput,
  ChartDatasetSource,
  ChartRow,
  ChartType,
  IChartTheme,
  LineChartConfig,
  PieChartConfig,
  ScatterChartConfig,
} from './components/echarts/chart/theme';

export {
  BarChartConfigModel,
  CHART_CONFIG_DEFAULTS,
  CHART_CONFIG_MODELS,
  LineChartConfigModel,
  PieChartConfigModel,
  ScatterChartConfigModel,
  buildChartConfigModel,
  chartConfigModelFor,
  toPlainChartConfig,
} from './components/echarts/chart-config.models';
export type { ChartConfigModelConstructor } from './components/echarts/chart-config.models';

export {
  buildChartOption,
  chartCategories,
  chartRowValue,
  groupChartRows,
  normalizeChartConfig,
  seriesValues,
} from './components/echarts/chart-options';

export {
  VirtualDataset,
  VirtualDatasetView,
  applyVirtualDatasetQueryOptions,
  combineVirtualDatasetConditions,
  intersectVirtualDatasetProjection,
  isChartDatasetSource,
  isChartDatasetView,
  mergeVirtualDatasetQuery,
  normalizeVirtualDatasetQuery,
  toChartDatasetSource,
  toChartRows,
} from './components/echarts/virtual-dataset';
export type {
  ChartDatasetBinding,
  ChartDatasetSourceProvider,
  ChartDatasetView,
  VirtualDatasetDescriptor,
  VirtualDatasetLoader,
  VirtualDatasetQuery,
} from './components/echarts/virtual-dataset';
