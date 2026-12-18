import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfMultiSelectComponent } from '../lib/components/form-elements/multi-select/multi-select.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * Deterministic option list used across the canvases (content, not engine mocking).
 */
const multiSelectOptions = [
  { value: '1', text: 'Option 1' },
  { value: '2', text: 'Option 2' },
  { value: '3', text: 'Option 3' },
  { value: '4', text: 'Option 4' },
];

/**
 * @module stories/multi-select
 * @description Storybook stories for DcfMultiSelectComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary Coverage: the args-driven `Default` canvas (label, placeholder, options and the
 * boolean states controllable live), the `States` gallery (disabled, read only — the static
 * chips branch — error, required and hint/helperText), the `Selected` story (preselected chips
 * with per-chip removal and the open/close dropdown) and the closing `Dark mode` story — it
 * enters in dark (a story decorator forces `dcf-palette-dark` on mount) and carries the
 * in-canvas theme toggle button. `selectionChangeEvent` plus the inherited
 * `changeEvent`/`openEvent`/`dismissEvent`/`blurEvent`/`focusEvent` are wired with `fn()` for
 * the Actions panel. The former per-state stories (`Disabled`, `WithError`, `ReadOnly`) were
 * absorbed into the `States` gallery. Finding: the inherited `interface`, `interfaceOptions`,
 * `cancelText`, `okText`, `selectedText` and `clearInput` inputs are part of the component API
 * but are not consumed by the current template, so they have no visual story.
 */
const meta: Meta<DcfMultiSelectComponent> = {
  title: 'For Angular/Form Elements/Multi Select',
  component: DcfMultiSelectComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      label: 'Multi Select Options',
      placeholder: 'Choose options',
      options: multiSelectOptions,
      selected: [],
      required: false,
      disabled: false,
      readonly: false,
      error: false,
      hint: '',
      selectionChangeEvent: fn(),
      openEvent: fn(),
      dismissEvent: fn(),
      changeEvent: fn(),
      blurEvent: fn(),
      focusEvent: fn(),
    },
    argTypes: {
      label: {
        control: 'text',
        description: 'Field label rendered above the trigger box',
      },
      placeholder: {
        control: 'text',
        description: 'Trigger text shown while nothing is selected',
      },
      options: {
        control: 'object',
        description: 'Selectable options (`text`/`value` items) listed in the dropdown',
      },
      selected: {
        control: 'object',
        description: 'Array of selected option values rendered as removable chips (applied on mount)',
      },
      required: {
        control: 'boolean',
        description: 'Renders the required marker on the label',
      },
      disabled: {
        control: 'boolean',
        description: 'Disables the trigger, the dropdown and chip removal',
      },
      readonly: {
        control: 'boolean',
        description: 'Switches to the read-only branch (label plus static chips)',
      },
      error: {
        control: 'boolean',
        description: 'Applies the error border palette to the trigger box',
      },
      hint: {
        control: 'text',
        description: 'Helper text under the field',
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfMultiSelectComponent>;

/**
 * Default canvas: all content comes from inputs, so the pure args render drives Controls live.
 */
export const Default: Story = {};

/**
 * Gallery covering the boolean/state surface side by side: disabled trigger, read-only static
 * chips branch, error border, the required marker and helperText.
 */
export const States: Story = {
  name: 'States',
  render: () => ({
    props: { options: multiSelectOptions },
    template: `
      <div class="max-w-md space-y-4 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-multi-select label="Disabled" placeholder="Cannot be edited" [options]="options" [disabled]="true"></ngx-decaf-multi-select>
        <ngx-decaf-multi-select label="Read only" [options]="options" [selected]="['1', '2']" [readonly]="true"></ngx-decaf-multi-select>
        <ngx-decaf-multi-select label="Error" placeholder="Invalid selection" [options]="options" [error]="true"></ngx-decaf-multi-select>
        <ngx-decaf-multi-select label="Required" placeholder="Required field" [options]="options" [required]="true"></ngx-decaf-multi-select>
        <ngx-decaf-multi-select label="With helper text" placeholder="Pick some" [options]="options" helperText="Choose as many as you need"></ngx-decaf-multi-select>
      </div>
    `,
  }),
};

/**
 * Preselected values rendered as removable chips: remove a chip or open the dropdown and toggle
 * options — `selectionChangeEvent` logs every change in the Actions panel.
 */
export const Selected: Story = {
  name: 'Selected',
  args: {
    selected: ['1', '3'],
  },
};

/**
 * Dark mode: the multi-select tokens under the dark palette — default, selected chips, error,
 * disabled and the read-only chips branch. Enters in dark mode — the story decorator applies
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
    props: { options: multiSelectOptions },
    ...darkModeTemplate(
      `
      <div class="space-y-4">
        <ngx-decaf-multi-select label="Default" placeholder="Choose options" [options]="options"></ngx-decaf-multi-select>
        <ngx-decaf-multi-select label="Selected" [options]="options" [selected]="['1', '3']"></ngx-decaf-multi-select>
        <ngx-decaf-multi-select label="Error" placeholder="Invalid selection" [options]="options" [error]="true"></ngx-decaf-multi-select>
        <ngx-decaf-multi-select label="Disabled" placeholder="Cannot be edited" [options]="options" [disabled]="true"></ngx-decaf-multi-select>
        <ngx-decaf-multi-select label="Read only" [options]="options" [selected]="['1', '2']" [readonly]="true"></ngx-decaf-multi-select>
      </div>
    `,
      'Multi Select Theme Colors'
    ),
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-multi-select [theme]="theme"></ngx-decaf-multi-select>`,
  }),
};
