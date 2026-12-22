import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfFileInputComponent } from '../lib/components/form-elements/file-input/file-input.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/file-input
 * @description Storybook stories for DcfFileInputComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary Coverage: the args-driven `Default` canvas (label, accept, `valueType`, `maxFileSize`,
 * `multiple`, `selectionPreview` and the boolean states controllable live), the `Selected file`
 * gallery (the chosen state: thumbnail, document icon, disabled, long name), the `Value types` gallery (the
 * `base64`/`files` `valueType` union side by side), the `Constraints` gallery (`accept` filter,
 * `multiple`, `maxFileSize` in megabytes), the `States` gallery (disabled, error, read-only
 * branch, required marker, hint/helperText) and the closing `Dark mode` story — it enters in
 * dark (a story decorator forces `dcf-palette-dark` on mount) and carries the in-canvas theme
 * toggle button. `changeEvent` is wired with `fn()` for the Actions panel — the only output the
 * file input emits. The former per-value stories (`Disabled`, `WithError`, `ReadOnly`) were
 * absorbed into the `States` gallery. Selecting a real file is the only way to exercise the
 * change/validation flow (no static file fixture can drive a native file picker).
 */
/** 1x1 PNG data URL: a chosen image previews as a thumbnail. */
const IMAGE_VALUE =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const DOCUMENT_VALUE = 'data:application/pdf;base64,JVBERi0=';
const LONG_NAME_VALUE = `https://cdn.example.test/files/${'quarterly-report-'.repeat(6)}final.pdf`;

const meta: Meta<DcfFileInputComponent> = {
  title: 'For Angular/Form Elements/File Input',
  component: DcfFileInputComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      label: 'File Input',
      accept: '',
      valueType: 'base64',
      maxFileSize: 1,
      multiple: false,
      selectionPreview: true,
      required: false,
      disabled: false,
      readonly: false,
      error: false,
      hint: '',
      changeEvent: fn(),
    },
    argTypes: {
      label: {
        control: 'text',
        description: 'Label rendered above the input',
      },
      accept: {
        control: 'text',
        description: 'Accepted MIME types/extensions (`*`, `mime/*`, exact mimes or extensions)',
      },
      valueType: {
        control: 'radio',
        options: ['base64', 'files'],
        description: "Serializes the selection as a base64 data URL ('base64') or keeps the native FileList ('files')",
      },
      maxFileSize: {
        control: 'number',
        description: 'Maximum file size in megabytes (converted to bytes on init; 0/undefined skips the check)',
      },
      multiple: {
        control: 'boolean',
        description: 'Allows picking more than one file',
      },
      selectionPreview: {
        control: 'boolean',
        description:
          'Replaces the native input by a preview row with Remove once a file is chosen; false keeps the native input (ignored with `multiple`)',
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
        description: 'Switches to the read-only branch (label plus the current value text)',
      },
      error: {
        control: 'boolean',
        description: 'Applies the error hint palette',
      },
      hint: {
        control: 'text',
        description: 'Helper text under the input (`helperText` is the alias)',
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfFileInputComponent>;

/**
 * Default canvas: all content comes from inputs, so the pure args render drives Controls live.
 */
export const Default: Story = {};

/**
 * The chosen state: one preview row replaces the input, with a thumbnail for an image data URL,
 * an icon for any other file, Remove at the right edge, a disabled variant and a long file name
 * cut with an ellipsis. `selectionPreview` false keeps the native input.
 */
export const SelectedFile: Story = {
  name: 'Selected file',
  render: () => ({
    props: { image: IMAGE_VALUE, document: DOCUMENT_VALUE, longName: LONG_NAME_VALUE },
    template: `
      <div class="max-w-md space-y-6">
        <ngx-decaf-file-input label="Image" [value]="image"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Document" [value]="document"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Disabled" [value]="image" [disabled]="true"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Long name" [value]="longName"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Native input kept" [value]="image" [selectionPreview]="false"></ngx-decaf-file-input>
      </div>
    `,
  }),
};

/**
 * The read view (READ, DELETE and `readonly`): the same row as the chosen state without Remove,
 * for an image data URL and for a document; a path stays text and an empty value shows `-`.
 */
export const ReadView: Story = {
  name: 'Read view',
  render: () => ({
    props: { image: IMAGE_VALUE, document: DOCUMENT_VALUE },
    template: `
      <div class="max-w-md space-y-6">
        <ngx-decaf-file-input label="Image" [value]="image" [readonly]="true"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Document" [value]="document" operation="read"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Path" value="/files/contract.pdf" [readonly]="true"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Empty" [readonly]="true"></ngx-decaf-file-input>
      </div>
    `,
  }),
};

/**
 * Gallery rendering the `valueType` union side by side: base64 serialization (default) versus
 * the native `FileList` control value.
 */
export const ValueTypes: Story = {
  name: 'Value types',
  render: () => ({
    template: `
      <div class="max-w-md space-y-6">
        <ngx-decaf-file-input label="Base64 (default)" valueType="base64" hint="Selection is serialized as a base64 data URL"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Native FileList" valueType="files" hint="The FileList stays as the control value"></ngx-decaf-file-input>
      </div>
    `,
  }),
};

/**
 * Gallery covering the selection constraints: the `accept` filter, `multiple` picks and the
 * `maxFileSize` limit (rejected files surface a validation error on the control).
 */
export const Constraints: Story = {
  name: 'Constraints',
  render: () => ({
    template: `
      <div class="max-w-md space-y-6">
        <ngx-decaf-file-input label="Images only" [accept]="['image/png', 'image/jpeg']" hint="PNG or JPEG only"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Multiple files" [multiple]="true" hint="Pick more than one file"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="5 MB limit" [maxFileSize]="5" hint="Larger files are rejected with a validation error"></ngx-decaf-file-input>
      </div>
    `,
  }),
};

/**
 * Gallery covering the boolean/state surface side by side: disabled input, error hint, the
 * read-only branch (label plus the current value text), the required marker and
 * hint/helperText.
 */
export const States: Story = {
  name: 'States',
  render: () => ({
    template: `
      <div class="max-w-md space-y-4 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-file-input label="Disabled" [disabled]="true"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Error" [error]="true" hint="This field is invalid"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Read only" value="contract.pdf" [readonly]="true"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Required" [required]="true"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="With helper text" helperText="Useful explanation"></ngx-decaf-file-input>
      </div>
    `,
  }),
};

/**
 * Dark mode: the file input tokens under the dark palette — the default input, the accept
 * filter, the disabled state and the read-only branch. Enters in dark mode — the story
 * decorator applies `dcf-palette-dark` on mount (the same contract the toolbar global uses) —
 * and the in-canvas theme toggle button flips to light and back inside the story.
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
    props: { image: IMAGE_VALUE },
    ...darkModeTemplate(
      `
      <div class="space-y-6">
        <ngx-decaf-file-input label="Default" hint="Native picker, base64 serialization"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Selected file" [value]="image"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Images only" [accept]="['image/png', 'image/jpeg']"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Disabled" [disabled]="true"></ngx-decaf-file-input>
        <ngx-decaf-file-input label="Read only" value="contract.pdf" [readonly]="true"></ngx-decaf-file-input>
      </div>
    `,
      'File Input Theme Colors'
    ),
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-file-input [theme]="theme"></ngx-decaf-file-input>`,
  }),
};
