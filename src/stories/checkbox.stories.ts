import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfCheckboxComponent } from '../lib/components/form-elements/checkbox/checkbox.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * Deterministic option list used by the options-group galleries (content, not engine mocking).
 */
const groupOptions = [
  { value: 'email', text: 'Email notification' },
  { value: 'sms', text: 'SMS notification' },
  { value: 'push', text: 'Push notification' },
];

/**
 * @module stories/checkbox
 * @description Storybook stories for DcfCheckboxComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary Coverage: the args-driven `Default` canvas (label, checked, layout inputs and the
 * boolean states controllable live), one gallery per variant union — `Colors` (blue/gray active
 * palette on the box), `Label placement` (start/end/fixed/stacked), `Justify` (start/end/
 * space-between) and `Alignment` (start/center/end) — the `Switches` gallery (the `switcher`
 * variant: blue/gray track, checked/unchecked, disabled), the `States` gallery (disabled, error,
 * read-only badge yes/no, read-only switch badge enabled/disabled, indeterminate, required,
 * hint/helperText) and the `Options group` story (the composed group form with preselected
 * values, a disabled option and a hint). The closing `Dark mode` story enters in dark (a story
 * decorator forces `dcf-palette-dark` on mount) and carries the in-canvas theme toggle button.
 * `changeEvent`/`inputEvent`/`blurEvent`/`focusEvent` are wired with `fn()` for the Actions
 * panel — `changeEvent`, never the `checkedChange` model output, which fires on first render.
 * The former per-value stories (`LabelStart`, `JustifyBetween`, `Stacked`, `GrayBox`, `Switch`,
 * `SwitchBlue`, `SwitchGray`, `SwitchDisabled`, `Disabled`, `WithError`, `ReadOnly`,
 * `ReadOnlySwitch`) were absorbed into the galleries above.
 */
const meta: Meta<DcfCheckboxComponent> = {
  title: 'For Angular/Form Elements/Checkbox',
  component: DcfCheckboxComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      label: 'Check me',
      checked: false,
      indeterminate: false,
      switcher: false,
      color: 'blue',
      labelPlacement: 'end',
      justify: 'start',
      alignment: 'center',
      required: false,
      disabled: false,
      readonly: false,
      error: false,
      hint: '',
      changeEvent: fn(),
      inputEvent: fn(),
      blurEvent: fn(),
      focusEvent: fn(),
    },
    argTypes: {
      label: {
        control: 'text',
        description: 'Label rendered beside (or above) the control',
      },
      checked: {
        control: 'boolean',
        description: 'Checked state of the box/switch',
      },
      indeterminate: {
        control: 'boolean',
        description: 'Draws the minus mark (takes precedence over the check mark)',
      },
      switcher: {
        control: 'boolean',
        description: 'Render the checkbox with a switch appearance',
      },
      color: {
        control: 'radio',
        options: ['blue', 'gray'],
        description: 'Active palette: switch track (switcher) or checked box',
      },
      labelPlacement: {
        control: 'radio',
        options: ['start', 'end', 'fixed', 'stacked'],
        description: 'Where the label sits relative to the control (`floating` falls back to `end`)',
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
      options: {
        control: 'object',
        description: 'Renders the group form when non-empty (`text`/`value` items, optional `disabled`)',
      },
      required: {
        control: 'boolean',
        description: 'Renders the required marker on the label',
      },
      disabled: {
        control: 'boolean',
        description: 'Disables the control and applies disabled styling',
      },
      readonly: {
        control: 'boolean',
        description: 'Switches to the read-only branch (label plus a yes/no or enabled/disabled badge)',
      },
      error: {
        control: 'boolean',
        description: 'Applies the error hint palette',
      },
      hint: {
        control: 'text',
        description: 'Helper text under the control (`helperText` is the alias)',
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfCheckboxComponent>;

/**
 * Default canvas: all content comes from inputs, so the pure args render drives Controls live.
 */
export const Default: Story = {};

/**
 * Gallery rendering the `color` values side by side on the checked box palette (the same two
 * values drive the switch track in the `Switches` gallery).
 */
export const Colors: Story = {
  name: 'Colors',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-6">
        <ngx-decaf-checkbox label="Blue checked" color="blue" [checked]="true"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Gray checked" color="gray" [checked]="true"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Blue unchecked" color="blue"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Gray unchecked" color="gray"></ngx-decaf-checkbox>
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
    template: `
      <div class="max-w-md space-y-4">
        <ngx-decaf-checkbox label="End (default)" labelPlacement="end"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Start" labelPlacement="start"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Fixed-width label" labelPlacement="fixed"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Stacked above" labelPlacement="stacked"></ngx-decaf-checkbox>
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
    template: `
      <div class="max-w-md space-y-4 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-checkbox label="Justify start (default)" justify="start"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Justify end" justify="end"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Space between" justify="space-between"></ngx-decaf-checkbox>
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
    template: `
      <div class="max-w-sm space-y-4 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-checkbox label="Align start with a label long enough to wrap onto a second line" alignment="start"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Align center with a label long enough to wrap onto a second line" alignment="center"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Align end with a label long enough to wrap onto a second line" alignment="end"></ngx-decaf-checkbox>
      </div>
    `,
  }),
};

/**
 * Gallery covering the switcher variant side by side: both `color` tracks, checked and
 * unchecked, and the disabled switch.
 */
export const Switches: Story = {
  name: 'Switches',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-6">
        <ngx-decaf-checkbox label="Blue off" [switcher]="true"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Blue on" [switcher]="true" [checked]="true"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Gray off" [switcher]="true" color="gray"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Gray on" [switcher]="true" color="gray" [checked]="true"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Disabled" [switcher]="true" [checked]="true" [disabled]="true"></ngx-decaf-checkbox>
      </div>
    `,
  }),
};

/**
 * Gallery covering the boolean/state surface side by side: disabled box, error hint, read-only
 * badge branches (yes/no for the box, enabled/disabled for the switch), indeterminate, the
 * required marker and hint/helperText.
 */
export const States: Story = {
  name: 'States',
  render: () => ({
    template: `
      <div class="max-w-md space-y-4 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-checkbox label="Disabled" [disabled]="true"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Error" [error]="true" hint="This field is invalid"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Read only, checked" [checked]="true" [readonly]="true"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Read only, unchecked" [readonly]="true"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Read-only switch" [switcher]="true" [checked]="true" [readonly]="true"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Indeterminate" [checked]="true" [indeterminate]="true"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Required" [required]="true"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="With helper text" helperText="Useful explanation"></ngx-decaf-checkbox>
      </div>
    `,
  }),
};

/**
 * Composed content: the options group form — a preselected value, a disabled option, a hint and
 * the required marker on the group label.
 */
export const OptionsGroup: Story = {
  name: 'Options group',
  render: () => ({
    props: { groupOptions },
    template: `
      <div class="max-w-md space-y-6">
        <ngx-decaf-checkbox
          label="Notification channels"
          [options]="groupOptions"
          [value]="['email']"
        ></ngx-decaf-checkbox>
        <ngx-decaf-checkbox
          label="With disabled option"
          [options]="[
            { value: 'a', text: 'Available option' },
            { value: 'b', text: 'Unavailable option', disabled: true },
            { value: 'c', text: 'Another available option' }
          ]"
          hint="One option cannot be picked"
        ></ngx-decaf-checkbox>
        <ngx-decaf-checkbox
          label="Required group"
          [options]="groupOptions"
          [required]="true"
        ></ngx-decaf-checkbox>
      </div>
    `,
  }),
};

/**
 * Dark mode: the checkbox tokens under the dark palette — box colors, switch tracks, the
 * read-only badges and the options group. Enters in dark mode — the story decorator applies
 * `dcf-palette-dark` on mount (the same contract the toolbar global uses) — and the in-canvas
 * theme toggle button flips to light and back inside the story.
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
    props: { groupOptions },
    ...darkModeTemplate(
      `
      <div class="space-y-6">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Boxes</h4>
          <div class="flex flex-wrap items-center gap-6">
            <ngx-decaf-checkbox label="Blue checked" color="blue" [checked]="true"></ngx-decaf-checkbox>
            <ngx-decaf-checkbox label="Blue unchecked" color="blue"></ngx-decaf-checkbox>
            <ngx-decaf-checkbox label="Gray checked" color="gray" [checked]="true"></ngx-decaf-checkbox>
            <ngx-decaf-checkbox label="Indeterminate" [checked]="true" [indeterminate]="true"></ngx-decaf-checkbox>
          </div>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Switches</h4>
          <div class="flex flex-wrap items-center gap-6">
            <ngx-decaf-checkbox label="Blue on" [switcher]="true" [checked]="true"></ngx-decaf-checkbox>
            <ngx-decaf-checkbox label="Blue off" [switcher]="true"></ngx-decaf-checkbox>
            <ngx-decaf-checkbox label="Gray on" [switcher]="true" color="gray" [checked]="true"></ngx-decaf-checkbox>
            <ngx-decaf-checkbox label="Disabled" [switcher]="true" [disabled]="true"></ngx-decaf-checkbox>
          </div>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Read only</h4>
          <div class="flex flex-wrap items-center gap-6">
            <ngx-decaf-checkbox label="Badge yes" [checked]="true" [readonly]="true"></ngx-decaf-checkbox>
            <ngx-decaf-checkbox label="Badge enabled" [switcher]="true" [checked]="true" [readonly]="true"></ngx-decaf-checkbox>
          </div>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Options group</h4>
          <ngx-decaf-checkbox
            label="Notification channels"
            [options]="groupOptions"
            [value]="['push']"
            hint="One option cannot be picked"
          ></ngx-decaf-checkbox>
        </div>
      </div>
    `,
      'Checkbox Theme Colors'
    ),
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-checkbox [theme]="theme"></ngx-decaf-checkbox>`,
  }),
};
