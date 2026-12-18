import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfTextAreaComponent } from '../lib/components/form-elements/text-area/text-area.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/text-area
 * @description Storybook stories for DcfTextAreaComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary Coverage: the args-driven `Default` canvas (label, placeholder, value, rows and the
 * boolean states controllable live), the `Rows` gallery, the `States` gallery (disabled, read
 * only, error, success, required, hint/helperText and the inline clear button) and the closing
 * `Dark mode` story — it enters in dark (a story decorator forces `dcf-palette-dark` on mount)
 * and carries the in-canvas theme toggle button. `inputEvent`/`changeEvent`/`blurEvent`/
 * `focusEvent` are wired with `fn()` for the Actions panel. The former per-state stories
 * (`Disabled`, `WithError`, `ReadOnly`) were absorbed into the `States` gallery.
 */
const meta: Meta<DcfTextAreaComponent> = {
  title: 'For Angular/Form Elements/Text Area',
  component: DcfTextAreaComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      label: 'Text Area',
      placeholder: 'Enter details...',
      value: '',
      rows: 3,
      autoGrow: true,
      required: false,
      disabled: false,
      readonly: false,
      error: false,
      success: false,
      hint: '',
      clearInput: false,
      inputEvent: fn(),
      changeEvent: fn(),
      blurEvent: fn(),
      focusEvent: fn(),
    },
    argTypes: {
      label: {
        control: 'text',
        description: 'Field label rendered above the textarea',
      },
      placeholder: {
        control: 'text',
        description: 'Placeholder shown while the textarea is empty',
      },
      value: {
        control: 'text',
        description: 'Current textarea value (pre-fills the field)',
      },
      rows: {
        control: 'number',
        description: 'Number of visible text lines',
      },
      autoGrow: {
        control: 'boolean',
        description: 'Whether the textarea automatically expands as content grows',
      },
      required: {
        control: 'boolean',
        description: 'Renders the required marker on the label',
      },
      disabled: {
        control: 'boolean',
        description: 'Disables the textarea and applies disabled styling',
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
      clearInput: {
        control: 'boolean',
        description: 'Shows the inline clear button while a value is present',
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfTextAreaComponent>;

/**
 * Default canvas: all content comes from inputs, so the pure args render drives Controls live.
 */
export const Default: Story = {};

/**
 * Gallery rendering the `rows` presets side by side.
 */
export const Rows: Story = {
  name: 'Rows',
  render: () => ({
    template: `
      <div class="max-w-md space-y-4">
        <ngx-decaf-text-area label="Compact" placeholder="Two rows" [rows]="2"></ngx-decaf-text-area>
        <ngx-decaf-text-area label="Default" placeholder="Three rows" [rows]="3"></ngx-decaf-text-area>
        <ngx-decaf-text-area label="Tall" placeholder="Six rows" [rows]="6"></ngx-decaf-text-area>
      </div>
    `,
  }),
};

/**
 * Gallery covering the boolean/state surface side by side: disabled, read-only (value branch),
 * error border with an error hint, success border with a `helperText` fallback, the required
 * marker and the inline clear button.
 */
export const States: Story = {
  name: 'States',
  render: () => ({
    template: `
      <div class="max-w-md space-y-4 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-text-area label="Disabled" placeholder="Cannot be edited" [disabled]="true"></ngx-decaf-text-area>
        <ngx-decaf-text-area label="Read only" [value]="'Prefilled read-only content'" [readonly]="true"></ngx-decaf-text-area>
        <ngx-decaf-text-area label="Error" placeholder="Invalid value" [error]="true" hint="This field is invalid"></ngx-decaf-text-area>
        <ngx-decaf-text-area label="Success" [value]="'Valid content'" [success]="true" helperText="Looks good"></ngx-decaf-text-area>
        <ngx-decaf-text-area label="Required" placeholder="Required field" [required]="true"></ngx-decaf-text-area>
        <ngx-decaf-text-area label="Clearable" [value]="'Clear me with the button'" [clearInput]="true"></ngx-decaf-text-area>
      </div>
    `,
  }),
};

/**
 * Dark mode: the text area tokens under the dark palette — default, hint, error, success,
 * disabled and read-only branches. Enters in dark mode — the story decorator applies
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
  render: () =>
    darkModeTemplate(
      `
      <div class="space-y-4">
        <ngx-decaf-text-area label="Default" placeholder="Enter details..."></ngx-decaf-text-area>
        <ngx-decaf-text-area label="With hint" placeholder="Enter details..." hint="Write at least 10 characters"></ngx-decaf-text-area>
        <ngx-decaf-text-area label="Error" placeholder="Invalid value" [error]="true" hint="This field is invalid"></ngx-decaf-text-area>
        <ngx-decaf-text-area label="Success" [value]="'Valid content'" [success]="true"></ngx-decaf-text-area>
        <ngx-decaf-text-area label="Disabled" placeholder="Cannot be edited" [disabled]="true"></ngx-decaf-text-area>
        <ngx-decaf-text-area label="Read only" [value]="'Prefilled read-only content'" [readonly]="true"></ngx-decaf-text-area>
      </div>
    `,
      'Text Area Theme Colors'
    ),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-text-area [theme]="theme"></ngx-decaf-text-area>`,
  }),
};
