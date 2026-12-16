import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfMathInputComponent } from '@decaf-ts/for-angular/math';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/math-input
 * @description Stories for the MathLive-backed math input component.
 * @summary Ported from the for-angular story. Covers the default two-way bound value,
 * the empty field, the disabled (read-only) field, a caller `className` extension and
 * the dark palette.
 */
const meta: Meta<DcfMathInputComponent> = {
  title: 'Libraries/Math/Math Input',
  component: DcfMathInputComponent,
  ...getStoryMeta([DcfMathInputComponent], [], {
    args: {
      value: '\\frac{1}{2} x^{2}',
      placeholder: 'Type a formula',
      disabled: false,
      className: '',
      enableDarkMode: true,
      valueChange: fn(),
    },
  }),
};
export default meta;
type Story = StoryObj<DcfMathInputComponent>;

export const Default: Story = {};

export const Empty: Story = {
  args: {
    value: '',
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
};

export const CallerClasses: Story = {
  name: 'Caller classes',
  args: {
    className: 'max-w-md border border-gray-200 rounded-lg dark:border-gray-700',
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
    ...darkModeTemplate(`<ngx-decaf-math-input [value]="value" placeholder="Type a formula" />`),
    props: args,
  }),
  args: { value: '\\frac{1}{2} x^{2}' },
};
