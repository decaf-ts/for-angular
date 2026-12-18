import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfRangeComponent } from '../lib/components/form-elements/range/range.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/range
 * @description Storybook examples for the native DcfRangeComponent.
 * @summary Covers default control props, all size variants, disabled styling, and the dark palette.
 */
const meta: Meta<DcfRangeComponent> = {
  title: 'For Angular/Form Elements/Range',
  component: DcfRangeComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      label: 'Volume',
      value: 50,
      min: 0,
      max: 100,
      step: 1,
      size: 'default',
      disabled: false,
      inputEvent: fn(),
      changeEvent: fn(),
    },
    argTypes: {
      size: { control: 'radio', options: ['small', 'default', 'large'] },
      value: { control: { type: 'number' } },
      min: { control: { type: 'number' } },
      max: { control: { type: 'number' } },
      step: { control: { type: 'number' } },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfRangeComponent>;

/** Default range slider with live Controls. */
export const Default: Story = {};

/** Track heights in the supported small/default/large sizes. */
export const Sizes: Story = {
  name: 'Sizes',
  render: () => ({
    template: `
      <div class="max-w-md space-y-6">
        <ngx-decaf-range label="Small" size="small" [value]="25"></ngx-decaf-range>
        <ngx-decaf-range label="Default" size="default" [value]="50"></ngx-decaf-range>
        <ngx-decaf-range label="Large" size="large" [value]="75"></ngx-decaf-range>
      </div>
    `,
  }),
};

/** Native disabled semantics and muted track state. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Dark palette colors with the in-canvas theme toggle. */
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
  render: () => ({
    ...darkModeTemplate(
      `
      <div class="max-w-md space-y-6">
        <ngx-decaf-range label="Volume" [value]="65"></ngx-decaf-range>
        <ngx-decaf-range label="Disabled" [value]="35" [disabled]="true"></ngx-decaf-range>
      </div>
    `,
      'Range Slider Dark Mode'
    ),
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-range [theme]="theme"></ngx-decaf-range>`,
  }),
};
