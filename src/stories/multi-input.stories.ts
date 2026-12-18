import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfMultiInputComponent } from '../lib/components/form-elements/multi-input/multi-input.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/multi-input
 * @description Storybook stories for DcfMultiInputComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary Coverage: the args-driven `Default` canvas (label, placeholder, prefilled values,
 * `max`, `ordenable` and the boolean states controllable live), the `Types` gallery (text,
 * email and number rows), the `States` gallery (disabled, read only, error with hint, required,
 * non-ordenable) and the closing `Dark mode` story — it enters in dark (a story decorator forces
 * `dcf-palette-dark` on mount) and carries the in-canvas theme toggle button.
 * `inputEvent`/`changeEvent` are wired with `fn()` for the Actions panel; the committed array is
 * also visible live through the value model.
 */
const meta: Meta<DcfMultiInputComponent> = {
  title: 'For Angular/Form Elements/Multi Input',
  component: DcfMultiInputComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      label: 'Tags',
      placeholder: 'Enter a value',
      value: ['alpha', 'beta'],
      type: 'text',
      maxItems: undefined,
      ordenable: true,
      required: false,
      disabled: false,
      readonly: false,
      error: false,
      hint: '',
      inputEvent: fn(),
      changeEvent: fn(),
    },
    argTypes: {
      label: {
        control: 'text',
        description: 'Field label rendered above the rows',
      },
      placeholder: {
        control: 'text',
        description: 'Placeholder forwarded to every row input',
      },
      value: {
        control: 'object',
        description: 'Committed payload array (blank rows filtered out, numbers parsed for type=number)',
      },
      type: {
        control: 'select',
        options: ['text', 'email', 'number', 'search', 'tel', 'url'],
        description: 'HTML input type forwarded to every row (number parses values)',
      },
      maxItems: {
        control: 'number',
        description: 'Row cap: hides the add button and flips the counter at the limit',
      },
      ordenable: {
        control: 'boolean',
        description: 'Renders the drag handle (with ArrowUp/ArrowDown keyboard support)',
      },
      required: {
        control: 'boolean',
        description: 'Renders the required marker on the label',
      },
      disabled: {
        control: 'boolean',
        description: 'Disables the row inputs and hides add/remove/reorder',
      },
      readonly: {
        control: 'boolean',
        description: 'Switches to the read-only branch (one line per value)',
      },
      error: {
        control: 'boolean',
        description: 'Applies the error border and error hint palette',
      },
      hint: {
        control: 'text',
        description: 'Helper text under the rows (turns error-colored when `error` is set)',
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfMultiInputComponent>;

/**
 * Default canvas: all content comes from inputs, so the pure args render drives Controls live.
 */
export const Default: Story = {};

/**
 * Gallery rendering the `type` surface side by side: text, email and numeric rows (numbers
 * commit parsed values into the payload).
 */
export const Types: Story = {
  name: 'Types',
  render: () => ({
    template: `
      <div class="max-w-md space-y-6">
        <ngx-decaf-multi-input label="Text" placeholder="Plain text" [value]="['alpha', 'beta']"></ngx-decaf-multi-input>
        <ngx-decaf-multi-input label="Email" type="email" placeholder="name@example.com" [value]="['a@b.com']"></ngx-decaf-multi-input>
        <ngx-decaf-multi-input label="Numbers" type="number" placeholder="0" [value]="[10, 20]"></ngx-decaf-multi-input>
      </div>
    `,
  }),
};

/**
 * Gallery covering the `max` cap: an uncapped list, a capped one below the limit (pending
 * counter) and a `max=1` single-row variant without the add button.
 */
export const Max: Story = {
  name: 'Max',
  render: () => ({
    template: `
      <div class="max-w-md space-y-6">
        <ngx-decaf-multi-input label="Uncapped" placeholder="Add as many as you need"></ngx-decaf-multi-input>
        <ngx-decaf-multi-input label="Capped at 3" placeholder="Enter a value" [maxItems]="3" [value]="['one']"></ngx-decaf-multi-input>
        <ngx-decaf-multi-input label="Single value (max=1)" placeholder="Only one entry" [maxItems]="1"></ngx-decaf-multi-input>
      </div>
    `,
  }),
};

/**
 * Gallery covering the boolean/state surface side by side: disabled, read-only branch, error
 * border with an error hint, the required marker and a non-ordenable list.
 */
export const States: Story = {
  name: 'States',
  render: () => ({
    template: `
      <div class="max-w-md space-y-6 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-multi-input label="Disabled" [value]="['alpha', 'beta']" [disabled]="true"></ngx-decaf-multi-input>
        <ngx-decaf-multi-input label="Read only" [value]="['alpha', 'beta']" [readonly]="true"></ngx-decaf-multi-input>
        <ngx-decaf-multi-input label="Error" placeholder="Invalid value" [error]="true" hint="This field is invalid"></ngx-decaf-multi-input>
        <ngx-decaf-multi-input label="Required" placeholder="Required field" [required]="true"></ngx-decaf-multi-input>
        <ngx-decaf-multi-input label="Fixed order" [value]="['first', 'second']" [ordenable]="false"></ngx-decaf-multi-input>
      </div>
    `,
  }),
};

/**
 * Dark mode: the multi-input tokens under the dark palette — the default list, a numeric list,
 * the capped counter, the read-only branch and the state branches. Enters in dark mode — the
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
      <div class="space-y-6">
        <ngx-decaf-multi-input label="Tags" placeholder="Enter a value" [value]="['alpha', 'beta']"></ngx-decaf-multi-input>
        <ngx-decaf-multi-input label="Numbers" type="number" placeholder="0" [value]="[10, 20]"></ngx-decaf-multi-input>
        <ngx-decaf-multi-input label="Capped at 3" placeholder="Enter a value" [maxItems]="3" [value]="['one']"></ngx-decaf-multi-input>
        <ngx-decaf-multi-input label="Read only" [value]="['alpha', 'beta']" [readonly]="true"></ngx-decaf-multi-input>
        <ngx-decaf-multi-input label="Error" placeholder="Invalid value" [error]="true" hint="This field is invalid"></ngx-decaf-multi-input>
        <ngx-decaf-multi-input label="Disabled" [value]="['alpha', 'beta']" [disabled]="true"></ngx-decaf-multi-input>
      </div>
    `,
      'Multi Input Theme Colors'
    ),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-multi-input [theme]="theme"></ngx-decaf-multi-input>`,
  }),
};
