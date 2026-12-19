import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import {
  DcfBarChartComponent,
  DcfChartComponent,
  DcfLineChartComponent,
  DcfPieChartComponent,
  DcfScatterChartComponent,
  VirtualDataset,
} from '@decaf-ts/for-angular/charts';
import type { ChartConfig, VirtualDatasetQuery } from '@decaf-ts/for-angular/charts';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/chart
 * @description Storybook examples for the chart component family.
 * @summary Covers line controls, bar variants, pie and scatter charts,
 * configuration editing, query-backed data, empty results, caller classes and
 * the dark palette.
 */
const sampleData = [
  { month: 'Jan', revenue: 18, region: 'North' },
  { month: 'Feb', revenue: 25, region: 'North' },
  { month: 'Jan', revenue: 12, region: 'South' },
  { month: 'Feb', revenue: 19, region: 'South' },
];

const meta: Meta<DcfLineChartComponent> = {
  title: 'Libraries/Charts',
  component: DcfLineChartComponent,
  ...getStoryMeta(
    [DcfChartComponent, DcfLineChartComponent, DcfBarChartComponent, DcfPieChartComponent, DcfScatterChartComponent],
    [],
    {
      args: {
        operation: 'READ',
        config: {
          title: 'Monthly revenue',
          xField: 'month',
          yField: 'revenue',
          seriesField: 'region',
        } satisfies ChartConfig,
        data: sampleData,
        dataset: undefined,
        datasetQuery: {} satisfies VirtualDatasetQuery,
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

type Story = StoryObj<DcfLineChartComponent>;

function chartTemplate(selector: string, args: Story['args']): { props: Story['args']; template: string } {
  return {
    props: args,
    template: `<${selector}
      [operation]="operation" [config]="config" [data]="data" [dataset]="dataset"
      [datasetQuery]="datasetQuery" [height]="height" [className]="className"
      (configChangedEvent)="configChangedEvent($event)" (chartErrorEvent)="chartErrorEvent($event)"
      (listenEvent)="listenEvent($event)" (submitEvent)="submitEvent($event)" />`,
  };
}

export const Default: Story = {
  render: (args) => chartTemplate('ngx-decaf-line-chart', args),
};

export const Bar: Story = {
  args: { config: { title: 'Monthly revenue', xField: 'month', yField: 'revenue' } },
  render: (args) => chartTemplate('ngx-decaf-bar-chart', args),
};

export const StackedBar: Story = {
  args: {
    config: { title: 'Revenue by region', xField: 'month', yField: 'revenue', seriesField: 'region', stack: true },
  },
  render: (args) => chartTemplate('ngx-decaf-bar-chart', args),
};

export const HorizontalBar: Story = {
  args: { config: { title: 'Revenue by region', xField: 'month', yField: 'revenue', horizontal: true } },
  render: (args) => chartTemplate('ngx-decaf-bar-chart', args),
};

export const Pie: Story = {
  args: {
    data: [
      { category: 'North', total: 43 },
      { category: 'South', total: 31 },
    ],
    config: { title: 'Revenue by region', nameField: 'category', valueField: 'total', radius: '60%' },
  },
  render: (args) => chartTemplate('ngx-decaf-pie-chart', args),
};

export const Scatter: Story = {
  args: { config: { title: 'Monthly values', xField: 'month', yField: 'revenue', symbolSize: 12 } },
  render: (args) => chartTemplate('ngx-decaf-scatter-chart', args),
};

export const Editing: Story = {
  args: { operation: 'UPDATE' },
  render: (args) => chartTemplate('ngx-decaf-line-chart', args),
};

export const VirtualDatasetSource: Story = {
  args: {
    data: undefined,
    dataset: new VirtualDataset({ model: 'ChartStoryRecord', query: { limit: 20 }, load: (() => sampleData) as never }),
    datasetQuery: { limit: 10 },
  },
  render: (args) => chartTemplate('ngx-decaf-line-chart', args),
};

export const EmptyData: Story = {
  args: { data: [] },
  render: (args) => chartTemplate('ngx-decaf-line-chart', args),
};

export const CallerClasses: Story = {
  args: { className: 'max-w-3xl rounded-xl border border-gray-200 p-4 dark:border-gray-700' },
  render: (args) => chartTemplate('ngx-decaf-line-chart', args),
};

export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [
    (Story) => {
      const root = document.documentElement;
      root.classList.add('dcf-palette-dark');
      root.style.colorScheme = 'dark';
      localStorage.setItem('dcf-color-scheme', 'dark');
      return Story();
    },
  ],
  render: (args) => {
    const rendered = chartTemplate('ngx-decaf-line-chart', args);
    return { ...darkModeTemplate(rendered.template), props: rendered.props };
  },
};
