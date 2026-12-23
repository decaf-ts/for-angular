import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfDatePickerComponent } from '../lib/components/form-elements/date-picker/date-picker.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/date-picker
 * @description Storybook stories for DcfDatePickerComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary Coverage: the args-driven `Default` canvas (label, placeholder, value, mode and the
 * boolean states controllable live), the `Modes` gallery rendering every Flatpickr selection mode
 * side by side, the `States` gallery (disabled, read-only value branch, error, success, required,
 * hint/helperText and the prefilled value with its inline clear button) and the closing
 * `Dark mode` story — it enters in dark (a story decorator forces `dcf-palette-dark` on mount)
 * and carries the in-canvas theme toggle button. `changeEvent`/`dateChangeEvent` are wired with
 * `fn()` for the Actions panel. The former per-state stories (`Disabled`, `WithError`,
 * `ReadOnly`) were absorbed into the `States` gallery. Note: `defaultDate` is read once on mount
 * by Flatpickr, so it has a Control but no live re-init. The displayed date format and calendar
 * locale follow the app's `TranslateService` language; they are not separate component inputs.
 */
const meta: Meta<DcfDatePickerComponent> = {
  title: 'For Angular/Form Elements/Date Picker',
  component: DcfDatePickerComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      label: 'Date Picker',
      placeholder: 'Pick a date',
      value: '',
      mode: 'single',
      required: false,
      disabled: false,
      readonly: false,
      error: false,
      hint: '',
      changeEvent: fn(),
      dateChangeEvent: fn(),
    },
    argTypes: {
      label: {
        control: 'text',
        description: 'Field label rendered above the input',
      },
      placeholder: {
        control: 'text',
        description: 'Placeholder shown while no date is picked',
      },
      value: {
        control: 'text',
        description: 'Current form value in ISO `Y-m-d`; the editable display is localized',
      },
      mode: {
        control: 'select',
        options: ['single', 'multiple', 'range', 'time'],
        description: 'Flatpickr selection mode (applies on mount)',
      },
      defaultDate: {
        control: 'text',
        description: 'Initial date(s) handed to Flatpickr on mount (read once; no live re-init)',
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
        description: 'Applies the error border palette',
      },
      success: {
        control: 'boolean',
        description: 'Applies the success border palette',
      },
      hint: {
        control: 'text',
        description: 'Helper text under the field (`helperText` is the alias)',
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfDatePickerComponent>;

/**
 * Default canvas: all content comes from inputs, so the pure args render drives Controls live.
 */
export const Default: Story = {};

/**
 * Gallery rendering every Flatpickr `mode` side by side (inline calendars, `static: true`).
 */
export const Modes: Story = {
  name: 'Modes',
  render: () => ({
    template: `
      <div class="grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">single</h4>
          <ngx-decaf-date-picker label="Single date" mode="single"></ngx-decaf-date-picker>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">multiple</h4>
          <ngx-decaf-date-picker label="Multiple dates" mode="multiple"></ngx-decaf-date-picker>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">range</h4>
          <ngx-decaf-date-picker label="Date range" mode="range"></ngx-decaf-date-picker>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">time</h4>
          <ngx-decaf-date-picker label="Time selection" mode="time"></ngx-decaf-date-picker>
        </div>
      </div>
    `,
  }),
};

/**
 * Gallery covering the boolean/state surface side by side: disabled, read-only value branch,
 * error border, success border, the required marker, hint/helperText and the prefilled value
 * with its inline clear button.
 */
export const States: Story = {
  name: 'States',
  render: () => ({
    template: `
      <div class="max-w-md space-y-4 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-date-picker label="Disabled" placeholder="Cannot be edited" [disabled]="true"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="Read only" [value]="'2026-09-17'" [readonly]="true"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="Error" placeholder="Invalid date" [error]="true" hint="This field is invalid"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="Success" [value]="'2026-01-15'" [success]="true"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="Required" placeholder="Required field" [required]="true"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="With helper text" placeholder="Pick a date" helperText="Useful explanation"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="Clearable" [value]="'2026-09-29'" [clearInput]="true"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="disableClear" [value]="'2026-09-29'" [clearInput]="true" [disableClear]="true"></ngx-decaf-date-picker>
      </div>
    `,
  }),
};

/**
 * Dark mode: the date picker tokens under the dark palette — default, prefilled with its clear
 * button, hint, error, success, disabled and the read-only branch. Enters in dark mode — the
 * story decorator applies `dcf-palette-dark` on mount (the same contract the toolbar global
 * uses) — and the in-canvas theme toggle button flips to light and back inside the story.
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
        <ngx-decaf-date-picker label="Default" placeholder="Pick a date"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="Prefilled" [value]="'2026-01-15'" [clearInput]="true"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="With hint" placeholder="Pick a date" hint="Format YYYY-MM-DD"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="Error" placeholder="Invalid date" [error]="true" hint="This field is invalid"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="Success" [value]="'2026-01-15'" [success]="true"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="Disabled" placeholder="Cannot be edited" [disabled]="true"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="Read only" [value]="'2026-09-17'" [readonly]="true"></ngx-decaf-date-picker>
      </div>
    `,
      'Date Picker Theme Colors'
    ),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-date-picker [theme]="theme"></ngx-decaf-date-picker>`,
  }),
};
