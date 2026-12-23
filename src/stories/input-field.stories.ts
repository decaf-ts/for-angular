import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfInputFieldComponent } from '../lib/components/form-elements/input-field/input-field.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/input-field
 * @description Storybook stories for DcfInputFieldComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary Coverage: the args-driven `Default` canvas (label, placeholder, value, type, size and
 * the boolean states controllable live), the `Sizes` gallery (`small`/`default`/`large`), the `Types` gallery
 * (text, email, number with min/max/step, password), the `States` gallery (disabled, read only —
 * including the password dots branch — error, success, required, hint and the inline clear
 * button of the browser date and time picker types) and the closing `Dark mode` story — it enters in dark (a story decorator forces
 * `dcf-palette-dark` on mount) and carries the in-canvas theme toggle button.
 * `inputEvent`/`changeEvent`/`blurEvent`/`focusEvent` are wired with `fn()` for the Actions
 * panel. The former per-state stories (`Disabled`, `WithError`, `ReadOnly`) were absorbed into
 * the `States` gallery.
 */
const meta: Meta<DcfInputFieldComponent> = {
  title: 'For Angular/Form Elements/Input Field',
  component: DcfInputFieldComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      label: 'Input Field',
      placeholder: 'Enter text...',
      value: '',
      type: 'text',
      size: 'default',
      required: false,
      disabled: false,
      readonly: false,
      error: false,
      success: false,
      hint: '',
      clearInput: false,
      disableClear: false,
      inputEvent: fn(),
      changeEvent: fn(),
      blurEvent: fn(),
      focusEvent: fn(),
    },
    argTypes: {
      label: {
        control: 'text',
        description: 'Field label rendered above the input',
      },
      placeholder: {
        control: 'text',
        description: 'Placeholder shown while the input is empty',
      },
      value: {
        control: 'text',
        description: 'Current input value (pre-fills the field)',
      },
      type: {
        control: 'select',
        options: ['text', 'email', 'password', 'number', 'search', 'tel', 'url'],
        description: 'HTML input type (number values are parsed on input)',
      },
      size: {
        control: 'inline-radio',
        options: ['small', 'default', 'large'],
        description: 'Control height preset (`default` = `--dcf-control-height`, `small` -0.5rem, `large` +0.75rem)',
      },
      required: {
        control: 'boolean',
        description: 'Renders the required marker on the label',
      },
      disabled: {
        control: 'boolean',
        description: 'Disables the input and applies disabled styling',
      },
      readonly: {
        control: 'boolean',
        description: 'Switches to the read-only branch (label plus static value text)',
      },
      error: {
        control: 'boolean',
        description: 'Applies the error border and error hint palette',
      },
      success: {
        control: 'boolean',
        description: 'Applies the success border palette',
      },
      hint: {
        control: 'text',
        description: 'Helper text under the field (turns error-colored when `error` is set)',
      },
      disableClear: {
        control: 'boolean',
        description: 'Never renders the clear button; wins over `clearInput`, the value and the required state',
      },
      clearInput: {
        control: 'boolean',
        description:
          'Shows the inline clear button on the browser date and time picker types only; no effect on typed inputs',
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfInputFieldComponent>;

/**
 * Default canvas: all content comes from inputs, so the pure args render drives Controls live.
 */
export const Default: Story = {};

/**
 * Gallery rendering all `size` presets side by side.
 */
export const Sizes: Story = {
  name: 'Sizes',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-end gap-4">
        <ngx-decaf-input class="w-64" label="Default" placeholder="Default height" size="default"></ngx-decaf-input>
        <ngx-decaf-input class="w-64" label="Small" placeholder="Compact height" size="small"></ngx-decaf-input>
        <ngx-decaf-input class="w-64" label="Large" placeholder="Large height" size="large"></ngx-decaf-input>
      </div>
    `,
  }),
};

/**
 * Gallery rendering the main `type` values side by side, including the numeric min/max/step
 * constraints.
 */
export const Types: Story = {
  name: 'Types',
  render: () => ({
    template: `
      <div class="max-w-md space-y-4">
        <ngx-decaf-input label="Text" type="text" placeholder="Plain text"></ngx-decaf-input>
        <ngx-decaf-input label="Email" type="email" placeholder="name@example.com"></ngx-decaf-input>
        <ngx-decaf-input label="Number" type="number" placeholder="0" [min]="'0'" [max]="'10'" [step]="1"></ngx-decaf-input>
        <ngx-decaf-input label="Password" type="password" placeholder="Secret"></ngx-decaf-input>
      </div>
    `,
  }),
};

/**
 * Gallery covering the boolean/state surface side by side: disabled, read-only (value branch,
 * including the password dots variant), error border with an error hint, success border, the
 * required marker and the inline clear button on a browser date field.
 */
export const States: Story = {
  name: 'States',
  render: () => ({
    template: `
      <div class="max-w-md space-y-4 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-input label="Disabled" placeholder="Cannot be edited" [disabled]="true"></ngx-decaf-input>
        <ngx-decaf-input label="Read only" [value]="'Prefilled read-only content'" [readonly]="true"></ngx-decaf-input>
        <ngx-decaf-input label="Read only password" type="password" [value]="'secret'" [readonly]="true"></ngx-decaf-input>
        <ngx-decaf-input label="Error" placeholder="Invalid value" [error]="true" hint="This field is invalid"></ngx-decaf-input>
        <ngx-decaf-input label="Success" [value]="'Valid content'" [success]="true"></ngx-decaf-input>
        <ngx-decaf-input label="Required" placeholder="Required field" [required]="true"></ngx-decaf-input>
        <ngx-decaf-input label="Clearable (date)" type="date" [value]="'2026-12-22'" [clearInput]="true"></ngx-decaf-input>
      </div>
    `,
  }),
};

/**
 * `disableClear`: the clear button sits at the start of the field with a divider; with `disableClear` it never
 * renders, even with `clearInput` and a value.
 */
export const DisableClear: Story = {
  name: 'Disable clear',
  render: () => ({
    template: `
      <div class="max-w-md space-y-4 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-input label="Clear shown (start, with divider)" type="date" [value]="'2026-12-22'" [clearInput]="true"></ngx-decaf-input>
        <ngx-decaf-input label="disableClear" type="date" [value]="'2026-12-22'" [clearInput]="true" [disableClear]="true"></ngx-decaf-input>
      </div>
    `,
  }),
};

/**
 * Dark mode: the input field tokens under the dark palette — both sizes, the main types and the
 * state branches. Enters in dark mode — the story decorator applies `dcf-palette-dark` on mount
 * (the same contract the toolbar global uses) — and the in-canvas theme toggle button flips to
 * light and back inside the story.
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
  render: () =>
    darkModeTemplate(
      `
      <div class="space-y-4">
        <ngx-decaf-input label="Default" placeholder="Enter text..."></ngx-decaf-input>
        <ngx-decaf-input label="Small" placeholder="Compact height" size="small"></ngx-decaf-input>
        <ngx-decaf-input label="Email" type="email" placeholder="name@example.com"></ngx-decaf-input>
        <ngx-decaf-input label="Number" type="number" placeholder="0"></ngx-decaf-input>
        <ngx-decaf-input label="Password" type="password" placeholder="Secret"></ngx-decaf-input>
        <ngx-decaf-input label="With hint" placeholder="Enter text..." hint="Use at least 8 characters"></ngx-decaf-input>
        <ngx-decaf-input label="Error" placeholder="Invalid value" [error]="true" hint="This field is invalid"></ngx-decaf-input>
        <ngx-decaf-input label="Success" [value]="'Valid content'" [success]="true"></ngx-decaf-input>
        <ngx-decaf-input label="Disabled" placeholder="Cannot be edited" [disabled]="true"></ngx-decaf-input>
        <ngx-decaf-input label="Read only" [value]="'Prefilled read-only content'" [readonly]="true"></ngx-decaf-input>
      </div>
    `,
      'Input Field Theme Colors'
    ),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-input [theme]="theme"></ngx-decaf-input>`,
  }),
};
