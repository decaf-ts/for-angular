import { FormControl, FormGroup } from '@angular/forms';
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfFileUploadComponent } from '../lib/components/file-upload/file-upload.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import type { KeyValue } from '../lib/shared/types';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/file-upload
 * @description Storybook stories for DcfFileUploadComponent and its variants, in the standard
 * meta pattern (helper meta built by `getStoryMeta`, no hand-rolled `moduleMetadata`).
 * @summary Covers the CREATE-mode picker/drop area with a fixture FormGroup, the multiple
 * (and directory-mode) variants, a documents accept list and the READ mode rendering a
 * restored serialized value. `changeEvent` is wired with `fn()` for the Actions panel — the
 * only output the component contract adds over the field-directive chain. The closing
 * `Dark mode` story enters in dark (a story decorator forces `dcf-palette-dark` on mount) and
 * carries the in-canvas theme toggle button over the CREATE-mode drop area.
 *
 * Like the fieldset stories, the live `formGroup`/`formControl` pair is **not** part of
 * `args`: a FormGroup is circular (`FormGroup -> controls -> FormControl -> _parent`) and
 * Storybook serializes `args` on the docs page, throwing "Converting circular structure to
 * JSON". Each story builds the form inside its `render()` props — render props are bound
 * directly and never serialized — while the serializable args stay controllable.
 */

/**
 * @description Builds the reactive form state backing a file-upload field.
 * @summary One FormGroup with a single FormControl named after the field, mirroring what the
 * engine produces for a model file property.
 * @param {string} name - The control name inside the fixture group.
 * @return {KeyValue} The input bag carrying the `formGroup`/`formControl` pair.
 */
function buildFormState(name: string): KeyValue {
  const formControl = new FormControl(null);
  const formGroup = new FormGroup({ [name]: formControl });
  return { formGroup, formControl };
}

// 1x1 transparent PNG data URL used to showcase a restored value in READ mode.
const RESTORED_IMAGE =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const RESTORED_XML = `data:text/xml;base64,${btoa('<note><to>You</to><from>Me</from></note>')}`;

/**
 * @description Bindings shared by every canvas that mounts the real file-upload element.
 * @summary One source of truth for the input bindings so the meta render and the dark mode
 * story stay in sync.
 */
const uploadBindingsTemplate = `
  <ngx-decaf-file-upload
    [operation]="operation"
    [valueType]="valueType"
    [buttonLabel]="buttonLabel"
    [size]="size"
    [position]="position"
    [accept]="accept"
    [showIcon]="showIcon"
    [enableDirectoryMode]="enableDirectoryMode"
    [maxFileSize]="maxFileSize"
    [required]="required"
    [multiple]="multiple"
    [name]="name"
    [formGroup]="formGroup"
    [formControl]="formControl"
    [value]="value"
    (changeEvent)="changeEvent($event)"
  />
`;

const meta: Meta<DcfFileUploadComponent> = {
  title: 'For Angular/File Upload',
  component: DcfFileUploadComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      operation: OperationKeys.CREATE,
      valueType: 'base64',
      buttonLabel: 'Choose file',
      size: 'large',
      position: 'center',
      accept: 'image/*',
      showIcon: true,
      enableDirectoryMode: false,
      maxFileSize: 1,
      required: false,
      multiple: false,
      name: 'file',
      changeEvent: fn(),
    },
    argTypes: {
      operation: {
        control: 'radio',
        options: [OperationKeys.CREATE, OperationKeys.READ, OperationKeys.UPDATE, OperationKeys.DELETE],
        description: 'CRUD operation driving the edit/read branches',
      },
      valueType: {
        control: 'radio',
        options: ['base64', 'files'],
        description: 'Serialization of the form value: base64 data URLs or file records',
      },
      multiple: { control: 'boolean', description: 'Allow multiple files in the selection' },
      enableDirectoryMode: { control: 'boolean', description: 'Select whole directories (forces multiple)' },
      accept: { control: 'text', description: 'Comma-separated accept list' },
      maxFileSize: { control: 'number', description: 'Maximum file size in MB' },
      buttonLabel: { control: 'text', description: 'Custom select button label' },
    },
    render: (args) => {
      const fieldName = args.name || 'file';
      const form = buildFormState(fieldName as string);
      return {
        props: { ...args, formGroup: form['formGroup'], formControl: form['formControl'] },
        template: uploadBindingsTemplate,
      };
    },
  }),
};

export default meta;
type Story = StoryObj<DcfFileUploadComponent>;

export const Default: Story = {};

export const Multiple: Story = {
  args: {
    multiple: true,
    buttonLabel: 'Choose files',
    name: 'files',
  },
};

/**
 * Engine-field variant: the `name` input carries the model field name (as the rendering
 * engine passes it), while the translated labels keep resolving from `component.file_upload`
 * (BUG-22-09-2026-06 regression showcase).
 */
export const EngineField: Story = {
  args: {
    name: 'avatar',
    buttonLabel: undefined,
  },
};

export const Documents: Story = {
  args: {
    accept: '.pdf,.doc,.docx',
    buttonLabel: 'Choose document',
    name: 'document',
  },
};

export const DirectoryMode: Story = {
  args: {
    enableDirectoryMode: true,
    buttonLabel: 'Choose folder',
    name: 'folder',
  },
};

export const ReadOnly: Story = {
  args: {
    operation: OperationKeys.READ,
    value: JSON.stringify([RESTORED_IMAGE, RESTORED_XML]),
  },
};

export const ReadOnlySingleImage: Story = {
  args: {
    operation: OperationKeys.READ,
    value: JSON.stringify([RESTORED_IMAGE]),
  },
};

/**
 * Dark mode: the CREATE-mode drop area (accepted types + maximum size hints) under the dark
 * palette. Enters in dark mode — the story decorator applies `dcf-palette-dark` on mount (the
 * same contract the toolbar global uses) — and the in-canvas theme toggle button flips to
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
  render: () => {
    const form = buildFormState('file');
    return {
      props: {
        operation: OperationKeys.CREATE,
        valueType: 'base64',
        buttonLabel: 'Choose file',
        size: 'large',
        position: 'center',
        accept: 'image/*',
        showIcon: true,
        enableDirectoryMode: false,
        maxFileSize: 1,
        required: false,
        multiple: false,
        name: 'file',
        changeEvent: fn(),
        formGroup: form['formGroup'],
        formControl: form['formControl'],
      },
      ...darkModeTemplate(uploadBindingsTemplate, 'File Upload Theme Colors'),
    };
  },
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-file-upload [theme]="theme"></ngx-decaf-file-upload>`,
  }),
};
