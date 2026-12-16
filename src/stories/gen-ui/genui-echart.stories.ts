import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import * as echarts from 'echarts';
import {
  GenuiAssetLoaderService,
  GenuiEchartComponent,
  type GenuiEChart,
  type GenuiNode,
} from '@decaf-ts/for-angular/gen-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/gen-ui/genui-echart
 * @description Storybook stories for `GenuiEchartComponent` (`ngx-decaf-genui-echart`).
 * @summary Covers the named chart presets (`bar`, `pie`, `funnel`, `gauge`, `radar`, `scatter`,
 * `sankey`, `graph`, `heatmap`, `treemap`, `wordCloud`, `bigline`, `area`, `line`), a raw sanitized
 * `option` node, the localized failure state, instance disposal on destroy through a story toggle,
 * and the closing `Dark mode` story — it enters in dark and carries the in-canvas theme toggle.
 * The ECharts engine is injected through `GenuiAssetLoaderService` so no network asset is fetched.
 */
const echartsLoader = { provide: GenuiAssetLoaderService, useValue: { load: async () => echarts } };
const failingLoader = {
  provide: GenuiAssetLoaderService,
  useValue: { load: async () => Promise.reject(new globalThis.Error('ECharts asset unavailable')) },
};

const DATA = [
  { label: 'Jan', value: 12 },
  { label: 'Feb', value: 19 },
  { label: 'Mar', value: 8 },
  { label: 'Apr', value: 23 },
];

function presetNode(preset: string, title: string): GenuiNode {
  const links = [
    { from: 'Intake', to: 'Review', value: 4 },
    { from: 'Review', to: 'Ship', value: 3 },
  ];
  return {
    type: 'echart',
    title,
    preset,
    data: DATA,
    height: 220,
    ...(preset === 'sankey' || preset === 'graph'
      ? { data: [{ label: 'Intake', value: 4 }, { label: 'Review', value: 4 }, { label: 'Ship', value: 3 }], links }
      : {}),
  } as GenuiNode;
}

const meta: Meta<GenuiEchartComponent> = {
  title: 'Components/Gen UI/Echart',
  component: GenuiEchartComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [echartsLoader], {
    argTypes: {
      node: { control: false },
      state: { control: false },
    },
    args: {
      node: presetNode('bar', 'Monthly sessions') as GenuiNode,
      state: null,
    },
  }),
};
export default meta;
type Story = StoryObj<GenuiEchartComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const title = canvasElement.querySelector('.genui-echart__title') as HTMLElement | null;
    expect(title?.textContent?.trim()).toBe('Monthly sessions');
    const host = canvasElement.querySelector('.genui-echart') as HTMLElement | null;
    expect(host).not.toBeNull();
    expect(host?.getAttribute('role')).toBe('img');
  },
};

export const Presets: Story = {
  name: 'Presets',
  render: () => ({
    props: {
      charts: [
        presetNode('line', 'Line'),
        presetNode('area', 'Area'),
        presetNode('bar', 'Bar'),
        presetNode('pie', 'Pie'),
        presetNode('funnel', 'Funnel'),
        presetNode('gauge', 'Gauge'),
        presetNode('radar', 'Radar'),
        presetNode('scatter', 'Scatter'),
        presetNode('sankey', 'Sankey'),
        presetNode('graph', 'Graph'),
        presetNode('heatmap', 'Heatmap'),
        presetNode('treemap', 'Treemap'),
        presetNode('wordCloud', 'Word cloud'),
        presetNode('bigline', 'Big line'),
      ],
    },
    template: `
      <div class="grid gap-6 md:grid-cols-2">
        @for (node of charts; track node.title) {
          <div>
            <ngx-decaf-genui-echart [node]="node"></ngx-decaf-genui-echart>
          </div>
        }
      </div>
    `,
  }),
};

export const Options: Story = {
  name: 'Options',
  args: {
    node: {
      type: 'echart',
      title: 'Authored raw option',
      height: 220,
      option: {
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: ['Week 1', 'Week 2', 'Week 3', 'Week 4'] },
        yAxis: { type: 'value' },
        series: [{ type: 'line', smooth: true, data: [4, 9, 6, 14] }],
        textStyle: { color: '#3b5bdb' },
      },
    } as GenuiEChart as GenuiNode,
  },
};

export const Error: Story = {
  name: 'Error',
  decorators: [
    applicationConfig({
      providers: [failingLoader],
    }),
  ],
};

export const Dispose: Story = {
  name: 'Dispose',
  render: (args) => ({
    props: { ...args, visible: signal(true) },
    template: `
      <div class="space-y-3">
        <button
          type="button"
          class="rounded border border-gray-300 px-3 py-1 text-sm"
          (click)="visible.set(false)"
        >
          Dispose chart
        </button>
        @if (visible()) {
          <ngx-decaf-genui-echart [node]="node"></ngx-decaf-genui-echart>
        }
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const button = canvasElement.querySelector('button') as HTMLButtonElement | null;
    expect(button).not.toBeNull();
    await userEvent.click(button as HTMLButtonElement);
    await waitFor(() => expect(canvasElement.querySelector('ngx-decaf-genui-echart')).toBeNull());
  },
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
  render: (args) => ({
    ...darkModeTemplate(
      '<ngx-decaf-genui-echart [node]="node" [state]="state"></ngx-decaf-genui-echart>',
      'Gen UI Echart Theme Colors'
    ),
    props: { ...args },
  }),
};
