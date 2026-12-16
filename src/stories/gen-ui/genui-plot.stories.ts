import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import { GenuiPlotComponent, type GenuiNode, type GenuiPlot } from '@decaf-ts/for-angular/gen-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/gen-ui/genui-plot
 * @description Storybook stories for `GenuiPlotComponent` (`ngx-decaf-genui-plot`).
 * @summary Covers the sampled multi-series plot with the default x bounds, a gallery of every series
 * kind (`line`, `area`, `scatter`), custom `xMin`/`xMax`/`yMin`/`yMax` axes, series `params`, long
 * legend labels, the localized `plot.failed` fallback for an empty series list and for an expression
 * that fails to compile, and the closing `Dark mode` story — it enters in dark and carries the
 * in-canvas theme toggle.
 */
const plot: GenuiPlot = {
  type: 'plot',
  title: 'Waveforms',
  series: [
    { expr: 'sin(x)', label: 'sin(x)', kind: 'line' },
    { expr: 'cos(x)', label: 'cos(x)', kind: 'area', color: '#22a06b' },
    { expr: '0.5 * sin(2 * x)', label: '0.5 · sin(2x)', kind: 'scatter', color: '#e8590c' },
  ],
};

const meta: Meta<GenuiPlotComponent> = {
  title: 'Components/Gen UI/Plot',
  component: GenuiPlotComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      node: { control: false },
    },
    args: {
      node: plot as GenuiNode,
    },
  }),
};
export default meta;
type Story = StoryObj<GenuiPlotComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const figure = canvasElement.querySelector('figure.genui-plot') as HTMLElement | null;
    expect(figure).not.toBeNull();
    expect(figure?.querySelector('figcaption')?.textContent?.trim()).toBe('Waveforms');
    const svg = figure?.querySelector('svg[role="img"]');
    expect(svg?.getAttribute('aria-label')).toBe('Waveforms');
    expect(figure?.querySelectorAll('ul.genui-legend li')).toHaveLength(3);
    expect((figure?.querySelectorAll('svg path').length ?? 0)).toBeGreaterThan(0);
    expect((figure?.querySelectorAll('svg circle').length ?? 0)).toBeGreaterThan(0);
  },
};

export const SeriesKinds: Story = {
  name: 'Series kinds',
  render: () => {
    const kinds = ['line', 'area', 'scatter'] as const;
    return {
      props: {
        plots: kinds.map((kind) => ({
          kind,
          node: {
            type: 'plot',
            title: `${kind[0].toUpperCase()}${kind.slice(1)} series`,
            series: [{ expr: 'sin(x)', label: `${kind} · sin(x)`, kind }],
          } as GenuiPlot,
        })),
      },
      template: `
        <div class="grid gap-6 md:grid-cols-3">
          @for (entry of plots; track entry.kind) {
            <div>
              <ngx-decaf-genui-plot [node]="entry.node"></ngx-decaf-genui-plot>
            </div>
          }
        </div>
      `,
    };
  },
};

export const Axes: Story = {
  name: 'Custom axes',
  args: {
    node: {
      type: 'plot',
      title: 'Parabola bounds',
      xMin: -3,
      xMax: 3,
      yMin: 0,
      yMax: 9,
      series: [{ expr: 'x * x', label: 'x²', kind: 'line' }],
    } as GenuiPlot as GenuiNode,
  },
};

export const Params: Story = {
  name: 'Expression params',
  args: {
    node: {
      type: 'plot',
      title: 'Amplitude parameter',
      series: [
        {
          expr: 'a * sin(x)',
          label: 'a · sin(x)',
          kind: 'line',
          params: [{ name: 'a', value: 2, min: 0, max: 4, step: 0.5 }],
        },
      ],
    } as GenuiPlot as GenuiNode,
  },
};

export const LongLabels: Story = {
  name: 'Long labels',
  args: {
    node: {
      type: 'plot',
      title: 'Long labels and bilingual text',
      series: [
        { expr: 'sin(x)', label: 'Amplitude of the primary orchestration wave', kind: 'line' },
        { expr: 'cos(x)', label: 'Ondulação secundária de referência', kind: 'area', color: '#9c36b5' },
      ],
    } as GenuiPlot as GenuiNode,
  },
};

export const Empty: Story = {
  name: 'Empty',
  args: {
    node: {
      type: 'plot',
      title: 'No series yet',
      series: [],
    } as GenuiPlot as GenuiNode,
  },
};

export const Failure: Story = {
  name: 'Failure',
  args: {
    node: {
      type: 'plot',
      title: 'Invalid expression',
      series: [{ expr: 'sin(', label: 'broken' }],
    } as GenuiPlot as GenuiNode,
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
      '<ngx-decaf-genui-plot [node]="node"></ngx-decaf-genui-plot>',
      'Gen UI Plot Theme Colors'
    ),
    props: { ...args },
  }),
};
