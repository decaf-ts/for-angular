import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfRadioComponent } from '../lib/components/form-elements/radio/radio.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * Deterministic option list used by the group stories (content, not engine mocking).
 */
const radioOptions = [
  { value: '1', text: 'Option 1' },
  { value: '2', text: 'Option 2' },
];

/**
 * @module stories/radio
 * @description Storybook stories for DcfRadioComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary Coverage: the args-driven `Default` canvas (the options group with label, size, color,
 * mode, layout inputs and the boolean states controllable live), one gallery per variant union —
 * `Colors` (blue/gray checked and unchecked), `Sizes` (md/sm), `Mode` (default/checkbox/switcher
 * drawn controls), `Label placement`
 * (start/end/fixed/stacked), `Justify` (start/end/space-between) and `Alignment`
 * (start/center/end) — the `States` gallery (checked, disabled, read-only branch, error,
 * required marker, hint/helperText), the `Options group` composed story (disabled option,
 * `allowEmptySelection` click-to-clear, hint) and the `Single box` edge case (the no-options
 * branch bound to `checked`, where `blurEvent`/`focusEvent` fire). `Hover` keeps the original
 * pseudo-state docs note. The closing `Dark mode` story enters in dark (a story decorator forces
 * `dcf-palette-dark` on mount) and carries the in-canvas theme toggle button.
 * `changeEvent`/`blurEvent`/`focusEvent` are wired with `fn()` for the Actions panel.
 * The former per-value stories (`LabelStart`, `JustifyBetween`, `Gray`, `SizeSmall`, `Checked`,
 * `Disabled`, `ReadOnly`, `WithError`) were absorbed into the galleries above. Each rendered
 * instance gets a distinct `name` so same-name native radio groups never couple across groups
 * on the docs page.
 */
const meta: Meta<DcfRadioComponent> = {
  title: 'For Angular/Form Elements/Radio',
  component: DcfRadioComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      label: 'Radio Button',
      name: 'radio-default',
      options: radioOptions,
      size: 'md',
      color: 'blue',
      mode: 'default',
      labelPlacement: 'end',
      justify: 'start',
      alignment: 'center',
      allowEmptySelection: false,
      required: false,
      disabled: false,
      readonly: false,
      error: false,
      hint: '',
      changeEvent: fn(),
      blurEvent: fn(),
      focusEvent: fn(),
    },
    argTypes: {
      label: {
        control: 'text',
        description: 'Group label (or the single radio label when `options` is empty)',
      },
      name: {
        control: 'text',
        description: 'Native radio-group name; keep it distinct per rendered group',
      },
      options: {
        control: 'object',
        description: 'Renders the options group when non-empty; empty renders the single-box branch',
      },
      size: {
        control: 'radio',
        options: ['md', 'sm'],
        description: "Controls the radio control and text sizes ('md' or 'sm').",
      },
      mode: {
        control: 'radio',
        options: ['default', 'checkbox', 'switcher'],
        description:
          "Visual mode of the drawn control: 'default' keeps the radio circle and dot; 'checkbox' renders the checkbox box with the check mark; 'switcher' renders the checkbox toggle switch. Radio behavior never changes.",
      },
      color: {
        control: 'radio',
        options: ['blue', 'gray'],
        description: 'Active palette of the control ring and dot',
      },
      labelPlacement: {
        control: 'radio',
        options: ['start', 'end', 'fixed', 'stacked'],
        description: 'Where the label sits relative to the control',
      },
      justify: {
        control: 'radio',
        options: ['start', 'end', 'space-between'],
        description: 'Main-axis distribution of the control row',
      },
      alignment: {
        control: 'radio',
        options: ['start', 'center', 'end'],
        description: 'Cross-axis alignment of the control row',
      },
      allowEmptySelection: {
        control: 'boolean',
        description: 'If true, clicking the selected option deselects it back to empty',
      },
      required: {
        control: 'boolean',
        description: 'Renders the required marker (also auto-selects the first option on CREATE)',
      },
      disabled: {
        control: 'boolean',
        description: 'Disables the controls and applies disabled styling',
      },
      readonly: {
        control: 'boolean',
        description: 'Switches to the read-only branch (label plus the selected option text)',
      },
      error: {
        control: 'boolean',
        description: 'Applies the error hint palette',
      },
      hint: {
        control: 'text',
        description: 'Helper text under the group (`helperText` is the alias)',
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfRadioComponent>;

/**
 * Default canvas: all content comes from inputs, so the pure args render drives Controls live.
 */
export const Default: Story = {};

/**
 * Gallery rendering the `color` values side by side, checked and unchecked (the same two values
 * drive the control ring and dot palettes).
 */
export const Colors: Story = {
  name: 'Colors',
  render: () => ({
    props: { radioOptions },
    template: `
      <div class="flex flex-wrap items-center gap-8">
        <ngx-decaf-radio name="colors-blue-off" label="Blue, unchecked" [options]="radioOptions" color="blue"></ngx-decaf-radio>
        <ngx-decaf-radio name="colors-blue-on" label="Blue, checked" [options]="radioOptions" color="blue" [value]="'1'"></ngx-decaf-radio>
        <ngx-decaf-radio name="colors-gray-off" label="Gray, unchecked" [options]="radioOptions" color="gray"></ngx-decaf-radio>
        <ngx-decaf-radio name="colors-gray-on" label="Gray, checked" [options]="radioOptions" color="gray" [value]="'1'"></ngx-decaf-radio>
      </div>
    `,
  }),
};

/**
 * Gallery rendering the `size` presets side by side.
 */
export const Sizes: Story = {
  name: 'Sizes',
  render: () => ({
    props: { radioOptions },
    template: `
      <div class="flex flex-wrap items-center gap-8">
        <ngx-decaf-radio name="sizes-md" label="Medium (default)" [options]="radioOptions" size="md" [value]="'1'"></ngx-decaf-radio>
        <ngx-decaf-radio name="sizes-sm" label="Small" [options]="radioOptions" size="sm" [value]="'1'"></ngx-decaf-radio>
      </div>
    `,
  }),
};

/**
 * Gallery rendering the `mode` values side by side: the default radio circle, the checkbox
 * box appearance (with the check mark on the checked option) and the switcher toggle (knob on
 * the checked option). Only the drawn control changes — every instance stays a native radio
 * group with single-choice behavior.
 */
export const Mode: Story = {
  name: 'Mode',
  render: () => ({
    props: { radioOptions },
    template: `
      <div class="max-w-md space-y-4 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-radio name="mode-default" label="Default (radio circle)" [options]="radioOptions" mode="default" [value]="'1'"></ngx-decaf-radio>
        <ngx-decaf-radio name="mode-checkbox" label="Checkbox box appearance" [options]="radioOptions" mode="checkbox" [value]="'1'"></ngx-decaf-radio>
        <ngx-decaf-radio name="mode-switcher" label="Switcher appearance" [options]="radioOptions" mode="switcher" [value]="'1'"></ngx-decaf-radio>
      </div>
    `,
  }),
};

/**
 * Gallery rendering the `labelPlacement` values side by side (`fixed` reserves a fixed-width
 * label; `floating` falls back to the `end` layout, so it is not repeated here).
 */
export const LabelPlacement: Story = {
  name: 'Label placement',
  render: () => ({
    props: { radioOptions },
    template: `
      <div class="max-w-md space-y-4">
        <ngx-decaf-radio name="placement-end" label="End (default)" [options]="radioOptions" labelPlacement="end" [value]="'1'"></ngx-decaf-radio>
        <ngx-decaf-radio name="placement-start" label="Start" [options]="radioOptions" labelPlacement="start" [value]="'1'"></ngx-decaf-radio>
        <ngx-decaf-radio name="placement-fixed" label="Fixed-width label" [options]="radioOptions" labelPlacement="fixed" [value]="'1'"></ngx-decaf-radio>
        <ngx-decaf-radio name="placement-stacked" label="Stacked above" [options]="radioOptions" labelPlacement="stacked" [value]="'1'"></ngx-decaf-radio>
      </div>
    `,
  }),
};

/**
 * Gallery rendering the `justify` values side by side (the bounded row makes `space-between`
 * distinguishable).
 */
export const Justify: Story = {
  name: 'Justify',
  render: () => ({
    props: { radioOptions },
    template: `
      <div class="max-w-md space-y-4 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-radio name="justify-start" label="Justify start (default)" [options]="radioOptions" justify="start"></ngx-decaf-radio>
        <ngx-decaf-radio name="justify-end" label="Justify end" [options]="radioOptions" justify="end"></ngx-decaf-radio>
        <ngx-decaf-radio name="justify-between" label="Space between" [options]="radioOptions" justify="space-between"></ngx-decaf-radio>
      </div>
    `,
  }),
};

/**
 * Gallery rendering the `alignment` values side by side (wrapping labels give the rows uneven
 * heights so the cross-axis difference is visible).
 */
export const Alignment: Story = {
  name: 'Alignment',
  render: () => ({
    props: { radioOptions },
    template: `
      <div class="max-w-sm space-y-4 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-radio name="align-start" label="Align start with a label long enough to wrap onto a second line" [options]="radioOptions" alignment="start"></ngx-decaf-radio>
        <ngx-decaf-radio name="align-center" label="Align center with a label long enough to wrap onto a second line" [options]="radioOptions" alignment="center"></ngx-decaf-radio>
        <ngx-decaf-radio name="align-end" label="Align end with a label long enough to wrap onto a second line" [options]="radioOptions" alignment="end"></ngx-decaf-radio>
      </div>
    `,
  }),
};

/**
 * Gallery covering the boolean/state surface side by side: preselected value, disabled group,
 * the read-only branch (label plus the selected option text), error hint, the required marker
 * (which auto-selects the first option on CREATE) and hint/helperText.
 */
export const States: Story = {
  name: 'States',
  render: () => ({
    props: { radioOptions },
    template: `
      <div class="max-w-md space-y-4 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-radio name="state-checked" label="Checked" [options]="radioOptions" [value]="'1'"></ngx-decaf-radio>
        <ngx-decaf-radio name="state-disabled" label="Disabled" [options]="radioOptions" [disabled]="true"></ngx-decaf-radio>
        <ngx-decaf-radio name="state-readonly" label="Read only" [options]="radioOptions" [value]="'2'" [readonly]="true"></ngx-decaf-radio>
        <ngx-decaf-radio name="state-error" label="Error" [options]="radioOptions" [error]="true" hint="This field is invalid"></ngx-decaf-radio>
        <ngx-decaf-radio name="state-required" label="Required" [options]="radioOptions" [required]="true"></ngx-decaf-radio>
        <ngx-decaf-radio name="state-hint" label="With helper text" [options]="radioOptions" helperText="Useful explanation"></ngx-decaf-radio>
      </div>
    `,
  }),
};

/**
 * Composed content: the options group variations — a disabled option, and `allowEmptySelection`
 * letting a second click on the selected option clear the value.
 */
export const OptionsGroup: Story = {
  name: 'Options group',
  render: () => ({
    template: `
      <div class="max-w-md space-y-6">
        <ngx-decaf-radio
          name="group-disabled-option"
          label="With disabled option"
          [options]="[
            { value: 'a', text: 'Available option' },
            { value: 'b', text: 'Unavailable option', disabled: true }
          ]"
          [value]="'a'"
          hint="One option cannot be picked"
        ></ngx-decaf-radio>
        <ngx-decaf-radio
          name="group-empty-selection"
          label="Deselect allowed"
          [options]="[{ value: 'a', text: 'Click me twice to clear' }]"
          [value]="'a'"
          [allowEmptySelection]="true"
        ></ngx-decaf-radio>
      </div>
    `,
  }),
};

/**
 * Edge case: with no `options` the component renders the single-box branch bound to `checked` —
 * the only branch where `blurEvent`/`focusEvent` fire.
 */
export const SingleBox: Story = {
  name: 'Single box',
  render: () => ({
    template: `
      <div class="max-w-md space-y-4 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-radio name="single-checked" label="Standalone radio, checked" [checked]="true"></ngx-decaf-radio>
        <ngx-decaf-radio name="single-unchecked" label="Standalone radio, unchecked" hint="blur and focus events fire from this branch"></ngx-decaf-radio>
      </div>
    `,
  }),
};

/**
 * Hover pseudo-state — the original docs note is preserved: move the pointer over a radio
 * control to see the ripple effect.
 */
export const Hover: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Hover pseudo-state: move the pointer over a radio control to see the ripple effect — the inner dot scales up to ~3.6x at 8% opacity with a 0.2s cubic-bezier transition, then settles back.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-radio name="hover-demo" [label]="label" [options]="options" [size]="size"></ngx-decaf-radio>`,
  }),
};

/**
 * Dark mode: the radio tokens under the dark palette — both colors checked and unchecked, both
 * sizes, the read-only branch and the standalone box. Enters in dark mode — the story decorator
 * applies `dcf-palette-dark` on mount (the same contract the toolbar global uses) — and the
 * in-canvas theme toggle button flips to light and back inside the story.
 */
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
    props: { radioOptions },
    ...darkModeTemplate(
      `
      <div class="space-y-6">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Colors</h4>
          <div class="flex flex-wrap items-center gap-6">
            <ngx-decaf-radio name="dark-blue-on" label="Blue checked" [options]="radioOptions" color="blue" [value]="'1'"></ngx-decaf-radio>
            <ngx-decaf-radio name="dark-blue-off" label="Blue unchecked" [options]="radioOptions" color="blue"></ngx-decaf-radio>
            <ngx-decaf-radio name="dark-gray-on" label="Gray checked" [options]="radioOptions" color="gray" [value]="'1'"></ngx-decaf-radio>
            <ngx-decaf-radio name="dark-gray-off" label="Gray unchecked" [options]="radioOptions" color="gray"></ngx-decaf-radio>
          </div>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Sizes</h4>
          <div class="flex flex-wrap items-center gap-6">
            <ngx-decaf-radio name="dark-md" label="Medium" [options]="radioOptions" size="md" [value]="'1'"></ngx-decaf-radio>
            <ngx-decaf-radio name="dark-sm" label="Small" [options]="radioOptions" size="sm" [value]="'1'"></ngx-decaf-radio>
          </div>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Read only</h4>
          <div class="flex flex-wrap items-center gap-6">
            <ngx-decaf-radio name="dark-readonly" label="Read only" [options]="radioOptions" [value]="'2'" [readonly]="true"></ngx-decaf-radio>
          </div>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Standalone</h4>
          <ngx-decaf-radio name="dark-single" label="Standalone radio, checked" [checked]="true"></ngx-decaf-radio>
        </div>
      </div>
    `,
      'Radio Theme Colors'
    ),
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-radio [theme]="theme"></ngx-decaf-radio>`,
  }),
};
