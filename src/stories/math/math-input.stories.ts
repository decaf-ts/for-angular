import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfMathInputComponent } from '@decaf-ts/for-angular/math';
import { darkModeTemplate, enterDarkMode } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/math-input
 * @description Stories for the MathLive-backed math input component.
 * @summary Ported from the for-angular story. Covers the default two-way bound value, the empty
 * field, the disabled (read-only) field, the `small`/`default`/`large` size gallery, the
 * `error`/`success`/`readonly` state gallery, a caller `className` extension and the dark palette.
 * Deliberate omissions: `uid`, `locale` and `refreshing` are `IDecafComponent` contract members
 * populated by the rendering engine, not user-facing options.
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

export const Sizes: Story = {
  render: (args) => ({
    template: `
      <div class="flex flex-col gap-4 max-w-md">
        <ngx-decaf-math-input [value]="value" size="small" label="Small" />
        <ngx-decaf-math-input [value]="value" size="default" label="Default" />
        <ngx-decaf-math-input [value]="value" size="large" label="Large" />
      </div>
    `,
    props: { ...args },
  }),
};

export const States: Story = {
  render: (args) => ({
    template: `
      <div class="flex flex-col gap-4 max-w-md">
        <ngx-decaf-math-input [value]="value" label="Error" [error]="true" hint="Invalid formula" />
        <ngx-decaf-math-input [value]="value" label="Success" [success]="true" />
        <ngx-decaf-math-input [value]="value" label="Read-only" [readonly]="true" />
      </div>
    `,
    props: { ...args },
  }),
};

export const CallerClasses: Story = {
  name: 'Caller classes',
  args: {
    className: 'max-w-md border border-gray-200 rounded-lg dark:border-gray-700',
  },
};

export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
  render: (args) => ({
    ...darkModeTemplate(`<ngx-decaf-math-input [value]="value" placeholder="Type a formula" />`),
    props: { ...args },
  }),
  args: { value: '\\frac{1}{2} x^{2}' },
};
