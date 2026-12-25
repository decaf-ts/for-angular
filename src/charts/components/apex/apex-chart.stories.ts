import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import {
  DcfApexBarChartComponent,
  DcfApexChartComponent,
  DcfApexLineChartComponent,
  DcfApexPieChartComponent,
  DcfApexRadarChartComponent,
  DcfApexRadialChartComponent,
  DcfApexScatterChartComponent,
  DcfApexFunnelChartComponent,
  DcfApexHeatmapChartComponent,
  DcfApexTreemapChartComponent,
} from '@decaf-ts/for-angular/charts';
import type { ChartConfig } from '@decaf-ts/for-angular/charts';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

/**
 * @module stories/apex-chart
 * @description Storybook examples for the ApexCharts chart family.
 * @summary Line, area, bar, pie/donut, radar, radial, scatter, funnel, heatmap and treemap charts in their TailAdmin-like look, the
 * `colors` input (any CSS color or `var(--token)`; unset uses the design tokens), the
 * configuration form, the lone-point marker cases (several series, first and last point next
 * to a gap, one single point in the whole series) and the dark palette.
 */
const monthly = [
  { month: 'Jan', sales: 180, revenue: 40 },
  { month: 'Feb', sales: 190, revenue: 30 },
  { month: 'Mar', sales: 170, revenue: 50 },
  { month: 'Apr', sales: 160, revenue: 40 },
  { month: 'May', sales: 175, revenue: 55 },
  { month: 'Jun', sales: 165, revenue: 40 },
];

const series = monthly.flatMap((row) => [
  { month: row.month, value: row.sales, kind: 'Sales' },
  { month: row.month, value: row.revenue, kind: 'Revenue' },
]);

/** Two series with gaps at both sides of a point, at the first and last points, and connected pairs. */
const loneRows = [
  { month: 'Jan', value: 42, kind: 'Sales' },
  { month: 'Jan', value: 18, kind: 'Revenue' },
  { month: 'Feb', value: 24, kind: 'Revenue' },
  { month: 'Mar', value: 68, kind: 'Sales' },
  { month: 'Apr', value: 45, kind: 'Revenue' },
  { month: 'May', value: 35, kind: 'Sales' },
  { month: 'Jun', value: 52, kind: 'Revenue' },
];

/** One single point in the whole series (ApexCharts draws no segment for it). */
const singlePointRows = [{ month: 'Jan', value: 40 }];

const devices = [
  { name: 'Desktop', value: 4800 },
  { name: 'Mobile', value: 3300 },
  { name: 'Tablet', value: 1900 },
];

const usage = [
  { name: 'Active', value: 75.55 },
  { name: 'Interview', value: 48 },
  { name: 'Hired', value: 32 },
];

const stages = [
  { name: 'Visits', value: 4800 },
  { name: 'Sign-ups', value: 2100 },
  { name: 'Trials', value: 900 },
  { name: 'Purchases', value: 320 },
];

const visits = [
  { minutes: 2, pages: 3, device: 'Desktop' },
  { minutes: 5, pages: 9, device: 'Desktop' },
  { minutes: 9, pages: 14, device: 'Desktop' },
  { minutes: 1, pages: 2, device: 'Mobile' },
  { minutes: 4, pages: 5, device: 'Mobile' },
  { minutes: 7, pages: 6, device: 'Mobile' },
];

const meta: Meta<DcfApexLineChartComponent> = {
  title: 'Libraries/Charts/Apex',
  component: DcfApexLineChartComponent,
  ...getStoryMeta(
    [
      DcfApexChartComponent,
      DcfApexLineChartComponent,
      DcfApexBarChartComponent,
      DcfApexPieChartComponent,
      DcfApexRadarChartComponent,
      DcfApexRadialChartComponent,
      DcfApexScatterChartComponent,
      DcfApexFunnelChartComponent,
      DcfApexHeatmapChartComponent,
      DcfApexTreemapChartComponent,
    ],
    [],
    {
      parameters: { dcfFrame: 'full' },
      args: {
        operation: 'READ',
        config: { xField: 'month', yField: 'sales' } satisfies ChartConfig,
        data: monthly,
        colors: undefined,
        height: 320,
        className: '',
        configChangedEvent: fn(),
        chartErrorEvent: fn(),
        listenEvent: fn(),
        submitEvent: fn(),
      },
    }
  ),
};
export default meta;

type Story = StoryObj<DcfApexLineChartComponent>;

function chartTemplate(selector: string, args: Story['args']): { props: Story['args']; template: string } {
  return {
    props: args,
    template: `<${selector}
      [operation]="operation" [config]="config" [data]="data" [colors]="colors"
      [height]="height" [className]="className"
      (configChangedEvent)="configChangedEvent($event)" (chartErrorEvent)="chartErrorEvent($event)"
      (listenEvent)="listenEvent($event)" (submitEvent)="submitEvent($event)" />`,
  };
}

export const Line: Story = {
  render: (args) => chartTemplate('ngx-decaf-apex-line-chart', args),
};

/**
 * Lone points in a line chart with two series: first and last points next to a gap, points
 * gapped at both sides, and the connected Jan–Feb Revenue pair left without markers.
 */
export const LonePoints: Story = {
  name: 'Lone points',
  args: {
    config: { xField: 'month', yField: 'value', seriesField: 'kind' },
    data: loneRows,
  },
  render: (args) => chartTemplate('ngx-decaf-apex-line-chart', args),
};

/** One single point in the whole series. */
export const SinglePoint: Story = {
  name: 'Single point',
  args: {
    config: { xField: 'month', yField: 'value' },
    data: singlePointRows,
  },
  render: (args) => chartTemplate('ngx-decaf-apex-line-chart', args),
};

export const SmoothArea: Story = {
  args: { config: { xField: 'month', yField: 'value', seriesField: 'kind', smooth: true, area: true }, data: series },
  render: (args) => chartTemplate('ngx-decaf-apex-line-chart', args),
};

export const Bar: Story = {
  args: { config: { xField: 'month', yField: 'sales' } },
  render: (args) => chartTemplate('ngx-decaf-apex-bar-chart', args),
};

export const StackedBar: Story = {
  args: { config: { xField: 'month', yField: 'value', seriesField: 'kind', stack: true }, data: series },
  render: (args) => chartTemplate('ngx-decaf-apex-bar-chart', args),
};

export const Donut: Story = {
  args: { config: { nameField: 'name', valueField: 'value' }, data: devices },
  render: (args) => chartTemplate('ngx-decaf-apex-pie-chart', args),
};

export const Pie: Story = {
  args: { config: { nameField: 'name', valueField: 'value', donut: false } as ChartConfig, data: devices },
  render: (args) => chartTemplate('ngx-decaf-apex-pie-chart', args),
};

export const Radar: Story = {
  args: { config: { xField: 'month', yField: 'value', seriesField: 'kind' }, data: series },
  render: (args) => chartTemplate('ngx-decaf-apex-radar-chart', args),
};

export const Radial: Story = {
  args: { config: { nameField: 'name', valueField: 'value' }, data: usage.slice(0, 1) },
  render: (args) => chartTemplate('ngx-decaf-apex-radial-chart', args),
};

export const RadialRings: Story = {
  args: { config: { nameField: 'name', valueField: 'value' }, data: usage },
  render: (args) => chartTemplate('ngx-decaf-apex-radial-chart', args),
};

export const SemiRadial: Story = {
  args: { config: { nameField: 'name', valueField: 'value', semi: true } as ChartConfig, data: usage.slice(0, 1) },
  render: (args) => chartTemplate('ngx-decaf-apex-radial-chart', args),
};

export const Scatter: Story = {
  args: { config: { xField: 'minutes', yField: 'pages', seriesField: 'device' }, data: visits },
  render: (args) => chartTemplate('ngx-decaf-apex-scatter-chart', args),
};

export const Funnel: Story = {
  args: { config: { nameField: 'name', valueField: 'value' }, data: stages },
  render: (args) => chartTemplate('ngx-decaf-apex-funnel-chart', args),
};

export const Heatmap: Story = {
  args: { config: { xField: 'month', yField: 'value', seriesField: 'kind' }, data: series },
  render: (args) => chartTemplate('ngx-decaf-apex-heatmap-chart', args),
};

export const Treemap: Story = {
  args: { config: { nameField: 'name', valueField: 'value' }, data: devices },
  render: (args) => chartTemplate('ngx-decaf-apex-treemap-chart', args),
};

export const CustomColors: Story = {
  name: 'Custom colors',
  args: {
    colors: ['#465fff', 'var(--dcf-color-danger)'],
    config: { xField: 'month', yField: 'value', seriesField: 'kind', area: true },
    data: series,
  },
  render: (args) => chartTemplate('ngx-decaf-apex-line-chart', args),
};

export const EditingRadar: Story = {
  args: { operation: 'UPDATE', config: { xField: 'month', yField: 'value', seriesField: 'kind' }, data: series },
  render: (args) => chartTemplate('ngx-decaf-apex-radar-chart', args),
};

export const EditingRadial: Story = {
  args: { operation: 'UPDATE', config: { nameField: 'name', valueField: 'value' }, data: usage },
  render: (args) => chartTemplate('ngx-decaf-apex-radial-chart', args),
};

export const DarkMode: Story = {
  ...darkStory(''),
  name: 'Dark mode',
  render: (args) => chartTemplate('ngx-decaf-apex-pie-chart', args),
  args: { config: { nameField: 'name', valueField: 'value' }, data: devices },
};
