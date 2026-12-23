import type { Meta, StoryObj } from '@storybook/angular-vite';
import { IonCard, IonCardContent, IonContent } from '@ionic/angular';
import { fn } from 'storybook/test';
import { DcfSelectComponent } from '../lib/components/form-elements/select/select.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * Deterministic option lists used across the galleries (content, not engine mocking).
 */
const selectOptions = [
  { value: '1', text: 'Option 1' },
  { value: '2', text: 'Option 2' },
  { value: '3', text: 'Option 3' },
  { value: '4', text: 'Option 4' },
];

/**
 * Twelve deterministic options for the >10 modal pseudo-interface gallery (content only).
 */
const manyOptions = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), text: `Option ${i + 1}` }));

/**
 * Forty deterministic options: well past the six-option search threshold and tall enough for the
 * panel's `max-h-60` vertical scroll (content only).
 */
const scrollOptions = Array.from({ length: 40 }, (_, i) => ({ value: i + 1, text: `Country ${i + 1}` }));

/**
 * Opens the first combobox of the canvas so the panel is visible without interaction.
 * @param {{ canvasElement: HTMLElement }} context - The story play context.
 * @return {void}
 */
const openFirst = ({ canvasElement }: { canvasElement: HTMLElement }): void => {
  (canvasElement.querySelector('[role="combobox"]') as HTMLElement | null)?.click();
};

/**
 * @module stories/select
 * @description Storybook stories for DcfSelectComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary Coverage: the args-driven `Default` canvas (label, placeholder, value, options and the
 * boolean states controllable live), the `Open` and `Searchable` stories (the custom combobox panel
 * open, with and without the search box, via a `play` click), `Scroll` (40 options, `max-h-60`
 * scrolling), `No clipping` (the top-layer panel inside overflow:hidden, ion-card and ion-content), the `States` gallery (disabled, read only — the static
 * selected-label branch — error, success, required, hint/helperText and the prefilled value with
 * its clear button), the `Edge cases` gallery (empty options, a disabled option and long option
 * labels), the `Ionic (native=false)` gallery (the ion-select branch states: default, prefilled,
 * error, success, disabled and hint), the `Ionic interfaces` gallery (popover with few options,
 * explicit `alert` and `action-sheet`, the >10-options modal pseudo-interface and the ≤1-option
 * popover fallback) and the closing `Dark mode` story — it enters in dark (a story decorator
 * forces `dcf-palette-dark` on mount) and carries the in-canvas theme toggle button, rendering
 * both branches.
 * `changeEvent`/`blurEvent`/`focusEvent`/`openEvent`/`cancelEvent`/`dismissEvent` are wired with
 * `fn()` for the Actions panel. The former per-state stories (`Disabled`, `WithError`,
 * `ReadOnly`) were absorbed into the `States` gallery.
 */
const meta: Meta<DcfSelectComponent> = {
  title: 'For Angular/Form Elements/Select',
  component: DcfSelectComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      label: 'Select Options',
      placeholder: 'Choose an option',
      value: '',
      options: selectOptions,
      native: true,
      controlled: false,
      ariaDescribedBy: '',
      required: false,
      disabled: false,
      readonly: false,
      error: false,
      success: false,
      hint: '',
      clearInput: false,
      disableClear: false,
      changeEvent: fn(),
      blurEvent: fn(),
      focusEvent: fn(),
      openEvent: fn(),
      cancelEvent: fn(),
      dismissEvent: fn(),
    },
    argTypes: {
      label: {
        control: 'text',
        description: 'Field label rendered above the select',
      },
      placeholder: {
        control: 'text',
        description: 'Text shown in the trigger while no value is selected',
      },
      value: {
        control: 'text',
        description: 'Currently selected option value (pre-selects the option)',
      },
      options: {
        control: 'object',
        description: 'Selectable options (`text`/`value` items, optional `disabled`)',
      },
      native: {
        control: 'boolean',
        description:
          'Renders the custom combobox dropdown when true (default; search box above 6 options); false renders the ion-select branch',
      },
      controlled: {
        control: 'boolean',
        description: 'Keeps the host value rendered after a user change until the host updates it',
      },
      ariaDescribedBy: {
        control: 'text',
        description: 'Space-separated ids of additional description text',
      },
      required: {
        control: 'boolean',
        description: 'Renders the required marker on the label',
      },
      disabled: {
        control: 'boolean',
        description: 'Disables the select and applies disabled styling',
      },
      readonly: {
        control: 'boolean',
        description: 'Switches to the read-only branch (label plus static selected text)',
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
        description: 'Shows the inline clear button while a value is present',
      },
      interface: {
        control: 'select',
        options: ['popover', 'alert', 'action-sheet', 'modal'],
        description:
          'ion-select overlay interface (ion branch; >10 options upgrade popover to the modal pseudo-interface, ≤1 option forces popover)',
      },
      cancelText: {
        control: 'text',
        description: 'ion-select overlay cancel label (ion branch only)',
      },
      okText: {
        control: 'text',
        description: 'ion-select overlay confirm label (ion branch only)',
      },
      selectedText: {
        control: 'text',
        description: 'ion-select overlay selected label override (ion branch only)',
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfSelectComponent>;

/**
 * Default canvas: all content comes from inputs, so the pure args render drives Controls live.
 */
export const Default: Story = {};

/**
 * The combobox panel open (opened by a `play` click): active row highlighted, selected row with its
 * check. Six options or fewer render no search box.
 */
export const Open: Story = {
  name: 'Open',
  render: () => ({
    props: { options: selectOptions },
    template: `
      <div class="min-h-64 max-w-md">
        <ngx-decaf-select label="Open panel" placeholder="Choose an option" [options]="options" [value]="'2'"></ngx-decaf-select>
      </div>
    `,
  }),
  play: openFirst,
};

/**
 * More than six options: the panel shows the search box (focused on open) and filters
 * case-insensitively; an empty result shows the translated "no results" row.
 */
export const Searchable: Story = {
  name: 'Searchable (more than 6 options)',
  render: () => ({
    props: { options: manyOptions },
    template: `
      <div class="min-h-80 max-w-md">
        <ngx-decaf-select label="Searchable" placeholder="Choose an option" [options]="options"></ngx-decaf-select>
      </div>
    `,
  }),
  play: openFirst,
};

/**
 * Top-layer panel: the open panel (`[dcfOverlayPanel]`) is not clipped by an `overflow: hidden`
 * box, an `ion-card` or a short `ion-content`; the last box sits near the bottom so the panel
 * flips above. Opened by a `play` click on the first combobox.
 */
export const NoClipping: Story = {
  name: 'No clipping (overflow, ion-card, ion-content)',
  render: () => ({
    props: { options: selectOptions },
    moduleMetadata: { imports: [IonCard, IonCardContent, IonContent] },
    template: `
      <div class="max-w-md space-y-4">
        <div class="h-24 overflow-hidden rounded-lg border border-gray-200 p-3 dark:border-gray-700">
          <ngx-decaf-select label="Inside overflow:hidden" placeholder="Choose an option" [options]="options"></ngx-decaf-select>
        </div>
        <ion-card class="m-0">
          <ion-card-content>
            <ngx-decaf-select label="Inside ion-card" placeholder="Choose an option" [options]="options"></ngx-decaf-select>
          </ion-card-content>
        </ion-card>
        <div class="h-40 rounded-lg border border-gray-200 dark:border-gray-700">
          <ion-content class="h-full">
            <div class="p-3">
              <ngx-decaf-select label="Inside ion-content" placeholder="Choose an option" [options]="options"></ngx-decaf-select>
            </div>
          </ion-content>
        </div>
      </div>
    `,
  }),
  play: openFirst,
};

/** Forty options: the option list keeps `max-h-60` and scrolls; the keyboard-active row stays in view. */
export const Scroll: Story = {
  name: 'Scroll (many options)',
  render: () => ({
    props: { options: scrollOptions },
    template: `
      <div class="min-h-96 max-w-md">
        <ngx-decaf-select label="Many options" placeholder="Choose a country" [options]="options" [value]="25"></ngx-decaf-select>
      </div>
    `,
  }),
  play: openFirst,
};

/**
 * Gallery covering the boolean/state surface side by side: disabled, read-only static branch,
 * error border with an error hint, success border, the required marker, helperText fallback and
 * the prefilled value with its inline clear button.
 */
export const States: Story = {
  name: 'States',
  render: () => ({
    props: { options: selectOptions },
    template: `
      <div class="max-w-md space-y-4 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-select label="Disabled" placeholder="Cannot be edited" [options]="options" [disabled]="true"></ngx-decaf-select>
        <ngx-decaf-select label="Read only" [options]="options" [value]="'2'" [readonly]="true"></ngx-decaf-select>
        <ngx-decaf-select label="Error" placeholder="Invalid selection" [options]="options" [error]="true" hint="This field is invalid"></ngx-decaf-select>
        <ngx-decaf-select label="Success" [options]="options" [value]="'1'" [success]="true"></ngx-decaf-select>
        <ngx-decaf-select label="Required" placeholder="Required field" [options]="options" [required]="true"></ngx-decaf-select>
        <ngx-decaf-select label="With helper text" placeholder="Pick one" [options]="options" helperText="Useful explanation"></ngx-decaf-select>
        <ngx-decaf-select label="Clearable" [options]="options" [value]="'3'" [clearInput]="true"></ngx-decaf-select>
      </div>
    `,
  }),
};

/** Controlled select: the host signal owns the selected value and accepts each requested change. */
export const Controlled: Story = {
  name: 'Controlled select',
  render: () => ({
    props: { options: selectOptions, selected: '1', changeEvent: fn() },
    template: `
      <div class="max-w-md space-y-2">
        <ngx-decaf-select label="Host-controlled value" [options]="options" [controlled]="true" [(value)]="selected" (changeEvent)="selected = $event.value; changeEvent($event)"></ngx-decaf-select>
        <p class="text-sm text-gray-600 dark:text-gray-300">Host value: {{ selected }}</p>
      </div>
    `,
  }),
};

/**
 * Edge cases: an empty options list (placeholder only), an option with the `disabled` flag and
 * long option labels.
 */
export const EdgeCases: Story = {
  name: 'Edge cases',
  render: () => ({
    props: { manyOptions },
    template: `
      <div class="max-w-md space-y-4">
        <ngx-decaf-select label="No options" placeholder="Nothing to pick" [options]="[]"></ngx-decaf-select>
        <ngx-decaf-select
          label="Disabled option"
          placeholder="Second option cannot be picked"
          [options]="[
            { value: '1', text: 'Available option' },
            { value: '2', text: 'Unavailable option', disabled: true },
            { value: '3', text: 'Another available option' }
          ]"
        ></ngx-decaf-select>
        <ngx-decaf-select label="More than 6 options (search box)" placeholder="Click to open" [options]="manyOptions"></ngx-decaf-select>
        <ngx-decaf-select
          label="Long labels"
          placeholder="Pick one"
          [options]="[
            { value: '1', text: 'A remarkably long option label that keeps going and going' },
            { value: '2', text: 'Short' }
          ]"
        ></ngx-decaf-select>
      </div>
    `,
  }),
};

/**
 * The ion-select branch (`[native]="false"`): default with placeholder, prefilled, error with
 * hint, success, disabled — the shared skin lives in the ionic.scss overrides.
 */
export const IonicBranch: Story = {
  name: 'Ionic (native=false)',
  render: () => ({
    props: { options: selectOptions },
    template: `
      <div class="max-w-md space-y-4 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-select label="Default" placeholder="Choose an option" [native]="false" [options]="options"></ngx-decaf-select>
        <ngx-decaf-select label="Prefilled" [native]="false" [options]="options" [value]="'2'"></ngx-decaf-select>
        <ngx-decaf-select label="Error" placeholder="Invalid selection" [native]="false" [options]="options" [error]="true" hint="This field is invalid"></ngx-decaf-select>
        <ngx-decaf-select label="Success" [native]="false" [options]="options" [value]="'1'" [success]="true"></ngx-decaf-select>
        <ngx-decaf-select label="Disabled" placeholder="Cannot be edited" [native]="false" [options]="options" [disabled]="true"></ngx-decaf-select>
        <ngx-decaf-select label="With helper text" placeholder="Pick one" [native]="false" [options]="options" helperText="Useful explanation"></ngx-decaf-select>
        <ngx-decaf-select label="Clearable (start, with divider)" [native]="false" [options]="options" [value]="'3'" [clearInput]="true"></ngx-decaf-select>
      </div>
    `,
  }),
};

/**
 * `disableClear` on both branches: the custom panel and the ion-select never render the clear button, even with
 * `clearInput` and a value; the first row of each pair shows the button at the start with its divider.
 */
export const DisableClear: Story = {
  name: 'Disable clear',
  render: () => ({
    props: { options: selectOptions },
    template: `
      <div class="max-w-md space-y-4 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-select label="Custom, clear shown" [options]="options" [value]="'3'" [clearInput]="true"></ngx-decaf-select>
        <ngx-decaf-select label="Custom, disableClear" [options]="options" [value]="'3'" [clearInput]="true" [disableClear]="true"></ngx-decaf-select>
        <ngx-decaf-select label="Ionic, clear shown" [native]="false" [options]="options" [value]="'3'" [clearInput]="true"></ngx-decaf-select>
        <ngx-decaf-select label="Ionic, disableClear" [native]="false" [options]="options" [value]="'3'" [clearInput]="true" [disableClear]="true"></ngx-decaf-select>
      </div>
    `,
  }),
};

/**
 * Interface resolution on the ion branch: the default popover (few options), the explicit
 * `alert` and `action-sheet` interfaces, the >10-options modal pseudo-interface (the click opens
 * the options modal instead of the ion-select overlay) and the ≤1-option popover fallback.
 */
export const IonicInterfaces: Story = {
  name: 'Ionic interfaces',
  render: () => ({
    props: { options: selectOptions, manyOptions },
    template: `
      <div class="max-w-md space-y-4">
        <ngx-decaf-select label="Popover (default, few options)" placeholder="Choose an option" [native]="false" [options]="options"></ngx-decaf-select>
        <ngx-decaf-select label="Alert interface" placeholder="Choose an option" [native]="false" [options]="options" [interface]="'alert'"></ngx-decaf-select>
        <ngx-decaf-select label="Action sheet interface" placeholder="Choose an option" [native]="false" [options]="options" [interface]="'action-sheet'"></ngx-decaf-select>
        <ngx-decaf-select label="12 options — modal pseudo-interface" placeholder="Opens the options modal" [native]="false" [options]="manyOptions"></ngx-decaf-select>
        <ngx-decaf-select label="Single option — forced popover" placeholder="Only one choice" [native]="false" [options]="[{ value: '1', text: 'Option 1' }]"></ngx-decaf-select>
      </div>
    `,
  }),
};

/**
 * Dark mode: the select tokens under the dark palette — default, prefilled with its clear
 * button, hint, error, success, disabled and the read-only branch, on both render branches.
 * Enters in dark mode — the story decorator applies `dcf-palette-dark` on mount (the same
 * contract the toolbar global uses) — and the in-canvas theme toggle button flips to light and
 * back inside the story.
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
    props: { options: selectOptions, manyOptions },
    ...darkModeTemplate(
      `
      <div class="space-y-4">
        <ngx-decaf-select label="Default" placeholder="Choose an option" [options]="options"></ngx-decaf-select>
        <ngx-decaf-select label="Prefilled" [options]="options" [value]="'2'"></ngx-decaf-select>
        <ngx-decaf-select label="With hint" placeholder="Choose an option" [options]="options" hint="Pick the closest match"></ngx-decaf-select>
        <ngx-decaf-select label="Error" placeholder="Invalid selection" [options]="options" [error]="true" hint="This field is invalid"></ngx-decaf-select>
        <ngx-decaf-select label="Success" [options]="options" [value]="'1'" [success]="true"></ngx-decaf-select>
        <ngx-decaf-select label="Disabled" placeholder="Cannot be edited" [options]="options" [disabled]="true"></ngx-decaf-select>
        <ngx-decaf-select label="Read only" [options]="options" [value]="'2'" [readonly]="true"></ngx-decaf-select>
        <div class="pt-2 text-sm font-semibold text-gray-500 dark:text-gray-400">Ionic branch (native=false)</div>
        <ngx-decaf-select label="Default" placeholder="Choose an option" [native]="false" [options]="options"></ngx-decaf-select>
        <ngx-decaf-select label="Prefilled" [native]="false" [options]="options" [value]="'2'"></ngx-decaf-select>
        <ngx-decaf-select label="Error" placeholder="Invalid selection" [native]="false" [options]="options" [error]="true" hint="This field is invalid"></ngx-decaf-select>
        <ngx-decaf-select label="Success" [native]="false" [options]="options" [value]="'1'" [success]="true"></ngx-decaf-select>
        <ngx-decaf-select label="Disabled" placeholder="Cannot be edited" [native]="false" [options]="options" [disabled]="true"></ngx-decaf-select>
        <ngx-decaf-select label="12 options — modal" placeholder="Opens the options modal" [native]="false" [options]="manyOptions"></ngx-decaf-select>
      </div>
    `,
      'Select Theme Colors'
    ),
  }),
};

/** Dark palette with the combobox panel open and the search box visible. */
export const DarkOpen: Story = {
  name: 'Dark mode (open)',
  decorators: DarkMode.decorators,
  render: () => ({
    props: { options: manyOptions },
    template: `
      <div class="min-h-80 max-w-md">
        <ngx-decaf-select label="Searchable" placeholder="Choose an option" [options]="options" [value]="'3'"></ngx-decaf-select>
      </div>
    `,
  }),
  play: openFirst,
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-select [theme]="theme"></ngx-decaf-select>`,
  }),
};
