import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfCheckboxComponent } from '../lib/components/form-elements/checkbox/checkbox.component';
import { DcfDatePickerComponent } from '../lib/components/form-elements/date-picker/date-picker.component';
import { DcfFieldErrorComponent } from '../lib/components/form-elements/error-message/error.component';
import { DcfFileInputComponent } from '../lib/components/form-elements/file-input/file-input.component';
import { DcfFolderInputComponent } from '../lib/components/form-elements/folder-input/folder-input.component';
import { DcfInputFieldComponent } from '../lib/components/form-elements/input-field/input-field.component';
import { DcfLabelComponent } from '../lib/components/form-elements/label/label.component';
import { DcfMultiInputComponent } from '../lib/components/form-elements/multi-input/multi-input.component';
import { DcfMultiSelectComponent } from '../lib/components/form-elements/multi-select/multi-select.component';
import { DcfPasswordFieldComponent } from '../lib/components/form-elements/password-field/password-field.component';
import { DcfRadioComponent } from '../lib/components/form-elements/radio/radio.component';
import { DcfRangeComponent } from '../lib/components/form-elements/range/range.component';
import { DcfSelectComponent } from '../lib/components/form-elements/select/select.component';
import { DcfTextAreaComponent } from '../lib/components/form-elements/text-area/text-area.component';
import { DcfTimePickerComponent } from '../lib/components/form-elements/time-picker/time-picker.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * Deterministic option list shared by the selector controls (content, not engine mocking).
 */
const selectOptions = [
  { value: '1', text: 'Option 1' },
  { value: '2', text: 'Option 2' },
  { value: '3', text: 'Option 3' },
];

/**
 * Deterministic option list shared by the checkbox and radio groups.
 */
const choiceOptions = [
  { value: '1', text: 'Option 1' },
  { value: '2', text: 'Option 2' },
];

/**
 * Multi-entry value rendered by the multi-input rows.
 */
const multiInputValue = ['alpha', 'beta'];

/**
 * In-memory folder tree answering the folder input handlers (content, not engine mocking).
 */
const folderHandlers = {
  listFolders: async (path?: string) => {
    const tree: Record<string, { name: string; path: string }[]> = {
      '/projects': [
        { name: 'atlas', path: '/projects/atlas' },
        { name: 'reports', path: '/projects/reports' },
      ],
      '/projects/atlas': [{ name: 'src', path: '/projects/atlas/src' }],
      '/projects/atlas/src': [],
      '/projects/reports': [],
    };
    const listed = path || '/projects';
    return { path: listed, folders: tree[listed] ?? [] };
  },
  pickFolder: async () => ({ name: 'atlas', path: '/projects/atlas' }),
};

/**
 * Renders every form element the library ships, with each variation, in one canvas so the
 * concrete controls can be compared side by side (the text input is the reference control).
 * Layout is a plain grid of labelled sections; no wrapper component is introduced.
 */
const galleryTemplate = `
  <div class="space-y-8">
    <section class="space-y-4">
      <h3 class="text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">Text input (reference)</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ngx-decaf-input label="Text default" placeholder="Enter text"></ngx-decaf-input>
        <ngx-decaf-input label="Text small" size="small" placeholder="Small"></ngx-decaf-input>
        <ngx-decaf-input label="Text large" size="large" placeholder="Large"></ngx-decaf-input>
        <ngx-decaf-input label="Number" type="number" placeholder="0"></ngx-decaf-input>
        <ngx-decaf-input label="Email" type="email" placeholder="name@example.com"></ngx-decaf-input>
        <ngx-decaf-input label="Password type" type="password" placeholder="Secret"></ngx-decaf-input>
        <ngx-decaf-input label="Disabled" placeholder="Disabled" [disabled]="true"></ngx-decaf-input>
        <ngx-decaf-input label="Read only" [value]="'Read-only value'" [readonly]="true"></ngx-decaf-input>
        <ngx-decaf-input label="Error" placeholder="Invalid" [error]="true" hint="Invalid value"></ngx-decaf-input>
        <ngx-decaf-input label="Success" [value]="'Valid'" [success]="true"></ngx-decaf-input>
      </div>
    </section>

    <section class="space-y-4">
      <h3 class="text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">Text area</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ngx-decaf-text-area label="Default" placeholder="Enter details"></ngx-decaf-text-area>
        <ngx-decaf-text-area label="Rows 5" [rows]="5" placeholder="Five rows"></ngx-decaf-text-area>
        <ngx-decaf-text-area label="Disabled" placeholder="Disabled" [disabled]="true"></ngx-decaf-text-area>
        <ngx-decaf-text-area label="Read only" [value]="'Read-only value'" [readonly]="true"></ngx-decaf-text-area>
        <ngx-decaf-text-area label="Error" placeholder="Invalid" [error]="true" hint="Invalid value"></ngx-decaf-text-area>
        <ngx-decaf-text-area label="Success" [value]="'Valid'" [success]="true"></ngx-decaf-text-area>
      </div>
    </section>

    <section class="space-y-4">
      <h3 class="text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">Select</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ngx-decaf-select label="Combobox" placeholder="Choose" [options]="selectOptions"></ngx-decaf-select>
        <ngx-decaf-select label="Combobox selected" [options]="selectOptions" [value]="'2'"></ngx-decaf-select>
        <ngx-decaf-select label="Ion popover" placeholder="Choose" [options]="selectOptions" [native]="false" interface="popover"></ngx-decaf-select>
        <ngx-decaf-select label="Ion action-sheet" placeholder="Choose" [options]="selectOptions" [native]="false" interface="action-sheet"></ngx-decaf-select>
        <ngx-decaf-select label="Ion alert" placeholder="Choose" [options]="selectOptions" [native]="false" interface="alert"></ngx-decaf-select>
        <ngx-decaf-select label="Disabled" [options]="selectOptions" [disabled]="true"></ngx-decaf-select>
        <ngx-decaf-select label="Read only" [options]="selectOptions" [value]="'1'" [readonly]="true"></ngx-decaf-select>
        <ngx-decaf-select label="Error" [options]="selectOptions" [error]="true" hint="Invalid value"></ngx-decaf-select>
        <ngx-decaf-select label="Success" [options]="selectOptions" [value]="'1'" [success]="true"></ngx-decaf-select>
      </div>
    </section>

    <section class="space-y-4">
      <h3 class="text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">Multi select</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ngx-decaf-multi-select label="Default" placeholder="Choose options" [options]="selectOptions"></ngx-decaf-multi-select>
        <ngx-decaf-multi-select label="Selected" [options]="selectOptions" [selected]="['1', '3']"></ngx-decaf-multi-select>
        <ngx-decaf-multi-select label="Disabled" [options]="selectOptions" [disabled]="true"></ngx-decaf-multi-select>
        <ngx-decaf-multi-select label="Read only" [options]="selectOptions" [selected]="['1']" [readonly]="true"></ngx-decaf-multi-select>
        <ngx-decaf-multi-select label="Error" [options]="selectOptions" [error]="true" hint="Invalid value"></ngx-decaf-multi-select>
      </div>
    </section>

    <section class="space-y-4">
      <h3 class="text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">Checkbox</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ngx-decaf-checkbox label="Default unchecked"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Checked" [checked]="true"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Indeterminate" [indeterminate]="true"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Switcher" [switcher]="true" [checked]="true"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Gray" color="gray" [checked]="true"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Disabled" [disabled]="true"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Read only" [readonly]="true" [checked]="true"></ngx-decaf-checkbox>
        <ngx-decaf-checkbox label="Error" [error]="true" hint="Invalid value"></ngx-decaf-checkbox>
      </div>
    </section>

    <section class="space-y-4">
      <h3 class="text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">Radio</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ngx-decaf-radio label="Default" name="radio-gallery-default" [options]="choiceOptions"></ngx-decaf-radio>
        <ngx-decaf-radio label="Small" size="sm" name="radio-gallery-small" [options]="choiceOptions"></ngx-decaf-radio>
        <ngx-decaf-radio label="Gray" color="gray" name="radio-gallery-gray" [options]="choiceOptions"></ngx-decaf-radio>
        <ngx-decaf-radio label="Inline" name="radio-gallery-inline" [options]="choiceOptions" [inline]="true"></ngx-decaf-radio>
        <ngx-decaf-radio label="Checkbox mode" mode="checkbox" name="radio-gallery-checkbox" [options]="choiceOptions"></ngx-decaf-radio>
        <ngx-decaf-radio label="Switcher mode" mode="switcher" name="radio-gallery-switcher" [options]="choiceOptions"></ngx-decaf-radio>
        <ngx-decaf-radio label="Disabled" name="radio-gallery-disabled" [options]="choiceOptions" [disabled]="true"></ngx-decaf-radio>
        <ngx-decaf-radio label="Read only" name="radio-gallery-readonly" [options]="choiceOptions" [readonly]="true"></ngx-decaf-radio>
        <ngx-decaf-radio label="Error" name="radio-gallery-error" [options]="choiceOptions" [error]="true" hint="Invalid value"></ngx-decaf-radio>
      </div>
    </section>

    <section class="space-y-4">
      <h3 class="text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">Range</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ngx-decaf-range label="Default" [value]="50"></ngx-decaf-range>
        <ngx-decaf-range label="Small" size="small" [value]="50"></ngx-decaf-range>
        <ngx-decaf-range label="Large" size="large" [value]="50"></ngx-decaf-range>
        <ngx-decaf-range label="With value" [value]="50" [showValue]="true" valueSuffix="%"></ngx-decaf-range>
        <ngx-decaf-range label="Disabled" [value]="50" [disabled]="true"></ngx-decaf-range>
      </div>
    </section>

    <section class="space-y-4">
      <h3 class="text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">Date picker</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ngx-decaf-date-picker label="Single" placeholder="Pick a date" mode="single"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="Multiple" placeholder="Pick dates" mode="multiple"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="Range" placeholder="Pick a range" mode="range"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="Time mode" placeholder="Pick a time" mode="time"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="Disabled" placeholder="Disabled" [disabled]="true"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="Read only" [value]="'2026-12-10'" [readonly]="true"></ngx-decaf-date-picker>
        <ngx-decaf-date-picker label="Error" placeholder="Invalid" [error]="true" hint="Invalid value"></ngx-decaf-date-picker>
      </div>
    </section>

    <section class="space-y-4">
      <h3 class="text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">Time picker</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ngx-decaf-time-picker label="Default" placeholder="Pick a time"></ngx-decaf-time-picker>
        <ngx-decaf-time-picker label="Disabled" placeholder="Disabled" [disabled]="true"></ngx-decaf-time-picker>
        <ngx-decaf-time-picker label="Read only" [value]="'10:30'" [readonly]="true"></ngx-decaf-time-picker>
        <ngx-decaf-time-picker label="Error" placeholder="Invalid" [error]="true" hint="Invalid value"></ngx-decaf-time-picker>
      </div>
    </section>

    <section class="space-y-4">
      <h3 class="text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">File input</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ngx-decaf-file-input label="Base64" accept="image/*" valueType="base64"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Files" accept="image/*" valueType="files" [multiple]="true"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Disabled" [disabled]="true"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Error" [error]="true" hint="Invalid value"></ngx-decaf-file-input>
      </div>
    </section>

    <section class="space-y-4">
      <h3 class="text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">Folder input</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ngx-decaf-folder-input label="Plain typed path" placeholder="Enter a folder path" [browse]="false"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="With tree and chooser" value="/projects/atlas" [startPath]="'/projects'" [handlers]="folderHandlers"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="Disabled" value="/projects" [disabled]="true"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="Read only" [value]="'/projects/atlas'" [readonly]="true"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="Error" [error]="true" hint="Invalid value"></ngx-decaf-folder-input>
      </div>
    </section>

    <section class="space-y-4">
      <h3 class="text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">Password field</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ngx-decaf-password-field label="Default" placeholder="Enter password"></ngx-decaf-password-field>
        <ngx-decaf-password-field label="No toggle" placeholder="Enter password" [showToggle]="false"></ngx-decaf-password-field>
        <ngx-decaf-password-field label="Disabled" placeholder="Disabled" [disabled]="true"></ngx-decaf-password-field>
        <ngx-decaf-password-field label="Read only" [value]="'secret'" [readonly]="true"></ngx-decaf-password-field>
        <ngx-decaf-password-field label="Error" placeholder="Invalid" [error]="true" hint="Invalid value"></ngx-decaf-password-field>
        <ngx-decaf-password-field label="Success" [value]="'Valid'" [success]="true"></ngx-decaf-password-field>
      </div>
    </section>

    <section class="space-y-4">
      <h3 class="text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">Multi input</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ngx-decaf-multi-input label="Default" placeholder="Enter a value" [value]="multiInputValue"></ngx-decaf-multi-input>
        <ngx-decaf-multi-input label="Not ordenable" placeholder="Enter a value" [value]="multiInputValue" [ordenable]="false"></ngx-decaf-multi-input>
        <ngx-decaf-multi-input label="Disabled" placeholder="Disabled" [value]="multiInputValue" [disabled]="true"></ngx-decaf-multi-input>
        <ngx-decaf-multi-input label="Read only" [value]="multiInputValue" [readonly]="true"></ngx-decaf-multi-input>
        <ngx-decaf-multi-input label="Error" placeholder="Invalid" [value]="multiInputValue" [error]="true" hint="Invalid value"></ngx-decaf-multi-input>
      </div>
    </section>

    <section class="space-y-4">
      <h3 class="text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">Label and error message</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ngx-decaf-label label="Plain label"></ngx-decaf-label>
        <ngx-decaf-label label="Required label" [required]="true"></ngx-decaf-label>
        <ngx-decaf-field-error error="This field is invalid"></ngx-decaf-field-error>
        <ngx-decaf-field-error error="Custom styled error" className="text-xs"></ngx-decaf-field-error>
      </div>
    </section>
  </div>
`;

/**
 * @module stories/form-elements-gallery
 * @description Cross-component Storybook canvas that renders every form element shipped under
 * `src/lib/components/form-elements` with its variations, so the concrete controls can be
 * visually audited side by side against the text input reference.
 * @summary Coverage: input field (sizes, types and states), text area (rows and states), select
 * (combobox, ion-select interfaces, states), multi select, checkbox (checked, indeterminate,
 * switcher, color, states), radio (sizes, colors, modes, states), range (sizes, value label,
 * disabled), date picker (modes and states), time picker, file input (value types and states),
 * folder input (typed, with tree, states), password field (toggle and states), multi input
 * (rows and states), label and field error. The
 * `DarkMode` story renders the same canvas under the dark palette with the in-canvas toggle.
 */
const meta: Meta<DcfInputFieldComponent> = {
  title: 'For Angular/Form Elements/Gallery',
  component: DcfInputFieldComponent,
  ...getStoryMeta(
    [
      DcfInputFieldComponent,
      DcfTextAreaComponent,
      DcfSelectComponent,
      DcfMultiSelectComponent,
      DcfCheckboxComponent,
      DcfRadioComponent,
      DcfRangeComponent,
      DcfDatePickerComponent,
      DcfTimePickerComponent,
      DcfFileInputComponent,
      DcfFolderInputComponent,
      DcfPasswordFieldComponent,
      DcfMultiInputComponent,
      DcfLabelComponent,
      DcfFieldErrorComponent,
      DcfThemeToggleButtonComponent,
    ],
    [],
    {
      parameters: { dcfFrame: 'default' },
      args: {
        label: 'Text default',
        placeholder: 'Enter text',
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
        inputEvent: fn(),
        changeEvent: fn(),
        blurEvent: fn(),
        focusEvent: fn(),
      },
    }
  ),
};

export default meta;
type Story = StoryObj<DcfInputFieldComponent>;

/**
 * Every form element and variation of the library in one canvas (light or dark depending on the
 * Storybook toolbar theme).
 */
export const Gallery: Story = {
  name: 'All form elements',
  render: () => ({
    props: { selectOptions, choiceOptions, multiInputValue, folderHandlers },
    template: galleryTemplate,
  }),
};

/**
 * The same gallery entering in dark mode: the story decorator applies `dcf-palette-dark` on
 * mount (the same contract the toolbar global uses) and the in-canvas button flips to light and
 * back.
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
    ...darkModeTemplate(galleryTemplate, 'Gallery', { subtitle: 'Dark mode' }),
    props: { selectOptions, choiceOptions, multiInputValue, folderHandlers },
  }),
};
