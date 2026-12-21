import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfPasswordFieldComponent } from '../lib/components/form-elements/password-field/password-field.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/password-field
 * @description Storybook stories for DcfPasswordFieldComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary Coverage: the args-driven `Default` canvas (label, placeholder, value and the boolean
 * states controllable live), the `Sizes` gallery (`small`/`default`/`large`), the `States` gallery (disabled,
 * read only — including the masked dots branch — error, success, required, hint, the inline clear
 * button, a prefilled value with the eye visibility toggle and the `showToggle` opt-out) and the
 * closing `Dark mode` story — it enters in dark (a story decorator forces `dcf-palette-dark` on
 * mount) and carries the in-canvas theme toggle button. `inputEvent`/`changeEvent`/`blurEvent`/
 * `focusEvent` are wired with `fn()` for the Actions panel. The former per-state stories
 * (`Disabled`, `WithError`, `ReadOnly`) were absorbed into the `States` gallery.
 */
const meta: Meta<DcfPasswordFieldComponent> = {
  title: 'For Angular/Form Elements/Password Field',
  component: DcfPasswordFieldComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      label: 'Password',
      placeholder: 'Enter password',
      value: '',
      size: 'default',
      required: false,
      disabled: false,
      readonly: false,
      error: false,
      success: false,
      hint: '',
      clearInput: false,
      showToggle: true,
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
        description: 'Current password value (pre-fills the field)',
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
        description: 'Disables the input and locks the visibility toggle',
      },
      readonly: {
        control: 'boolean',
        description: 'Switches to the read-only branch (label plus masked dots)',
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
      clearInput: {
        control: 'boolean',
        description: 'Shows the inline clear button while a value is present',
      },
      showToggle: {
        control: 'boolean',
        description: 'Shows the eye/eye-off visibility toggle button',
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfPasswordFieldComponent>;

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
        <ngx-decaf-password-field class="w-64" label="Default" placeholder="Default height" size="default"></ngx-decaf-password-field>
        <ngx-decaf-password-field class="w-64" label="Small" placeholder="Compact height" size="small"></ngx-decaf-password-field>
        <ngx-decaf-password-field class="w-64" label="Large" placeholder="Large height" size="large"></ngx-decaf-password-field>
      </div>
    `,
  }),
};

/**
 * Gallery covering the boolean/state surface side by side: disabled, read-only masked branch,
 * error border with an error hint, success border, the required marker, the inline clear button
 * on a prefilled value, the visibility eye toggle and the `showToggle` opt-out.
 */
export const States: Story = {
  name: 'States',
  render: () => ({
    template: `
      <div class="max-w-md space-y-4 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-password-field label="Disabled" placeholder="Cannot be edited" [disabled]="true"></ngx-decaf-password-field>
        <ngx-decaf-password-field label="Read only" [value]="'secret'" [readonly]="true"></ngx-decaf-password-field>
        <ngx-decaf-password-field label="Error" placeholder="Invalid value" [error]="true" hint="This field is invalid"></ngx-decaf-password-field>
        <ngx-decaf-password-field label="Success" [value]="'valid-secret'" [success]="true"></ngx-decaf-password-field>
        <ngx-decaf-password-field label="Required" placeholder="Required field" [required]="true"></ngx-decaf-password-field>
        <ngx-decaf-password-field label="Clearable" [value]="'clear-me'" [clearInput]="true"></ngx-decaf-password-field>
        <ngx-decaf-password-field label="Without toggle" [value]="'hidden-toggle'" [showToggle]="false"></ngx-decaf-password-field>
      </div>
    `,
  }),
};

/**
 * Dark mode: the password field tokens under the dark palette — default, prefilled, small, hint,
 * error, success, disabled and the read-only masked branch. Enters in dark mode — the story
 * decorator applies `dcf-palette-dark` on mount (the same contract the toolbar global uses) — and
 * the in-canvas theme toggle button flips to light and back inside the story.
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
        <ngx-decaf-password-field label="Default" placeholder="Enter password"></ngx-decaf-password-field>
        <ngx-decaf-password-field label="With value" [value]="'secret-password'"></ngx-decaf-password-field>
        <ngx-decaf-password-field label="Small" placeholder="Compact height" size="small"></ngx-decaf-password-field>
        <ngx-decaf-password-field label="With hint" placeholder="Enter password" hint="Use at least 8 characters"></ngx-decaf-password-field>
        <ngx-decaf-password-field label="Error" placeholder="Invalid value" [error]="true" hint="This field is invalid"></ngx-decaf-password-field>
        <ngx-decaf-password-field label="Success" [value]="'valid-secret'" [success]="true"></ngx-decaf-password-field>
        <ngx-decaf-password-field label="Disabled" placeholder="Cannot be edited" [disabled]="true"></ngx-decaf-password-field>
        <ngx-decaf-password-field label="Read only" [value]="'secret'" [readonly]="true"></ngx-decaf-password-field>
      </div>
    `,
      'Password Field Theme Colors'
    ),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-password-field [theme]="theme"></ngx-decaf-password-field>`,
  }),
};
