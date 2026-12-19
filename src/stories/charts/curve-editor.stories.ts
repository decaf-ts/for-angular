import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfCurveEditorComponent } from '@decaf-ts/for-angular/charts';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/curve-editor
 * @description Stories for the ECharts-backed curve editor.
 * @summary Covers the default monotonic editor, linear interpolation, the
 * formula-driven (points from LaTeX) flow, unlocked endpoints, custom x/y ranges,
 * the empty edge case and the dark palette. Every input (`points`, `formula`,
 * `interpolation`, `xRange`, `yRange`, `lockEndpoints`, `height`, `className`) and
 * every output (`pointAddedEvent`, `pointRemovedEvent`, `pointMovedEvent`, `curveChangedEvent`,
 * `formulaChangedEvent`) is exercised through Meta args and Controls.
 */
const meta: Meta<DcfCurveEditorComponent> = {
  title: 'Libraries/Charts/Curve Editor',
  component: DcfCurveEditorComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      points: [
        { x: 0, y: 0 },
        { x: 0.25, y: 0.1 },
        { x: 0.5, y: 0.6 },
        { x: 0.75, y: 0.9 },
        { x: 1, y: 1 },
      ],
      formula: '',
      interpolation: 'monotonic',
      xRange: [0, 1],
      yRange: [0, 1],
      lockEndpoints: true,
      height: 320,
      className: '',
      pointAddedEvent: fn(),
      pointRemovedEvent: fn(),
      pointMovedEvent: fn(),
      curveChangedEvent: fn(),
      formulaChangedEvent: fn(),
    },
    argTypes: {
      interpolation: { control: 'inline-radio', options: ['monotonic', 'linear'] },
      height: { control: { type: 'range', min: 200, max: 640, step: 20 } },
    },
  }),
};
export default meta;
type Story = StoryObj<DcfCurveEditorComponent>;

export const Default: Story = {};

export const Linear: Story = {
  name: 'Linear',
  args: {
    interpolation: 'linear',
  },
};

export const FormulaDriven: Story = {
  name: 'Formula driven',
  args: {
    points: [],
    formula: 'x^2',
  },
};

export const UnlockedEndpoints: Story = {
  name: 'Unlocked endpoints',
  args: {
    lockEndpoints: false,
  },
};

export const CustomRanges: Story = {
  name: 'Custom ranges',
  args: {
    points: [
      { x: -1, y: -1 },
      { x: 0, y: 0 },
      { x: 2, y: 4 },
    ],
    xRange: [-1, 2],
    yRange: [-1, 4],
  },
};

export const Empty: Story = {
  name: 'Empty',
  args: {
    points: [],
    formula: '',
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
    ...darkModeTemplate('<ngx-decaf-curve-editor />', 'Curve Editor'),
    props: args,
  }),
  args: {
    lockEndpoints: false,
  },
};
