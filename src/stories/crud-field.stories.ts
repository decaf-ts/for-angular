import { signal } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { CategoryModel } from '../app/models/CategoryModel';
import { ValidatorFactory } from '../lib/shared/ValidatorFactory';
import { DcfCrudFieldComponent } from '../lib/components/crud-field/crud-field.component';
import { DcfCrudFormComponent } from '../lib/components/crud-form/crud-form.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import type { CrudFormFieldOptions, InputOption } from '../lib/shared/interfaces';
import type { KeyValue } from '../lib/shared/types';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';
import './setup';

/**
 * @module stories/crud-field
 * @description Storybook stories for DcfCrudFieldComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary Coverage: the args-driven `Default` canvas (every dispatch-relevant input bound and
 * controllable live), the `Types` gallery (all eight dispatch branches side by side: text,
 * pin, password, textarea, radio, select, checkbox and file), the `States` gallery (disabled,
 * read-only and required), one canvas per preserved branch detail — `TextField`, `PasswordField`,
 * `TextareaField`, `RadioField`, `SelectField` (single dropdown),
 * `MultiSelectField` (`multiple: true`), `FileField` (single input) and `FileUploadField`
 * (`multiple: true`) (TICKET-22-09-2026-04) — the `Disabled` state, the `Validation error` edge
 * case (an invalid touched control rendering the translated `errors.minlength` message through
 * the decorator layer's own {@link ValidatorFactory}), the `Validation message` edge case pair
 * (the same invalid email field with and without a string `validationMessage`, proving the
 * message customizes the field's own type validation) and the closing `Dark mode` story, which
 * enters in dark (a story decorator forces `dcf-palette-dark` on mount) and carries the in-canvas
 * theme toggle button. The option-source canvases (TICKET-14-12-2026-15) document every
 * {@link CrudFormFieldOptions} source: `Option sources` (plain array with catalog-translated
 * texts, sync resolver, async resolver and a repository-sourced model-class resolver over the
 * RAM seed), `Options mapper` (the `optionsMapper` input as a function and as a key map over the
 * same raw rows) and `Registry override` (a crud-form `fieldOptions` entry beating the declared
 * options, with a live registry write). Non-catalog canvases bind `translatable: false` so the
 * literal option text renders; the catalog path stays on `Option sources`. The pre-parity
 * option canvases (`Types` gallery radio/select, `RadioField`, `SelectField`, `MultiSelectField`,
 * `Dark mode` select/radio) bind it too: their plain-text options have no catalog keys, so the
 * default translation would render the derived `label.option` keys verbatim.
 * Each canvas wires a fixture FormGroup/FormControl pair built inside the
 * render props (never in `args`): a live FormGroup is circular
 * (`FormGroup -> controls -> FormControl -> _parent`) and Storybook serializes `args` on docs
 * pages, throwing "Converting circular structure to JSON". The forwarded `changeEvent` output —
 * never a `checkedChange` binding, which fires on first render — plus `inputEvent`/`blurEvent`/
 * `focusEvent` are wired with `fn()` for the Actions panel.
 */

/**
 * @description Builds the reactive form state backing a crud-field story.
 * @summary One FormGroup with a single FormControl named after the field, optionally seeded
 * with an initial value, mirroring engine-generated form state.
 * @param {string} name - The control name inside the fixture group.
 * @param {unknown} [initialValue] - Optional seed value for the control.
 * @return {KeyValue} The input bag carrying the `formGroup`/`formControl` pair.
 */
function buildFormState(name: string, initialValue?: unknown): KeyValue {
  const formControl = new FormControl(initialValue ?? null);
  const formGroup = new FormGroup({ [name]: formControl });
  return { formGroup, formControl };
}

/**
 * @description Builds an already-invalid, touched form state for the error-rendering edge case.
 * @summary The control is seeded with a value that fails the `minlength` validator spawned
 * through {@link ValidatorFactory.spawn} (the same factory the decorators feed) and marked
 * touched, so the field mounts straight into the error branch and renders the translated
 * `errors.minlength` message.
 * @param {string} name - The control name inside the fixture group.
 * @param {unknown} initialValue - The failing seed value.
 * @return {KeyValue} The input bag carrying the invalid `formGroup`/`formControl` pair.
 */
function buildInvalidFormState(name: string, initialValue: unknown): KeyValue {
  const formControl = new FormControl(initialValue, [
    ValidatorFactory.spawn({ type: 'text', minlength: 5 } as never, 'minlength'),
  ]);
  formControl.markAsTouched();
  const formGroup = new FormGroup({ [name]: formControl });
  return { formGroup, formControl };
}

/**
 * @description Builds an already-invalid email form state for the validation-message comparison.
 * @summary The control is seeded with a value failing the `type` validator spawned through
 * {@link ValidatorFactory.spawn} (the same factory the decorators feed) and marked touched, so
 * the field mounts straight into the error branch. With a string `validationMessage` and no
 * `subType`, the own-type error carries the custom sentence; without it the translated
 * `errors.email` default renders.
 * @param {string} name - The control name inside the fixture group.
 * @param {string} initialValue - The failing seed value.
 * @param {string} [validationMessage] - Optional custom own-type validation message.
 * @return {KeyValue} The input bag carrying the invalid `formGroup`/`formControl` pair.
 */
function buildEmailFormState(name: string, initialValue: string, validationMessage?: string): KeyValue {
  const formControl = new FormControl(initialValue, [
    ValidatorFactory.spawn({ type: 'email', validationMessage } as never, 'type'),
  ]);
  formControl.markAsTouched();
  const formGroup = new FormGroup({ [name]: formControl });
  return { formGroup, formControl };
}

const SELECT_OPTIONS: InputOption[] = [
  { value: '1', text: 'Option 1' },
  { value: '2', text: 'Option 2' },
  { value: '3', text: 'Option 3' },
];

const ROLE_OPTIONS: InputOption[] = [
  { value: 'admin', text: 'Admin' },
  { value: 'editor', text: 'Editor' },
  { value: 'viewer', text: 'Viewer' },
];

/**
 * Catalog-backed plain-array options: with the `category.period.label` label the derived keys
 * (`category.period.options.all`, …) exist in `src/lib/i18n/data/*.json`, so the texts render
 * translated ("All", "15 Days", …) through the default pipeline.
 */
const PERIOD_OPTIONS: InputOption[] = [
  { value: 'all', text: 'all' },
  { value: 'fifteen', text: 'fifteen' },
  { value: 'month', text: 'month' },
  { value: 'year', text: 'year' },
];

const SYNC_OPTIONS: InputOption[] = [
  { value: 'sync-a', text: 'Sync option A' },
  { value: 'sync-b', text: 'Sync option B' },
  { value: 'sync-c', text: 'Sync option C' },
];

const ASYNC_OPTIONS: InputOption[] = [
  { value: 'async-a', text: 'Async option A' },
  { value: 'async-b', text: 'Async option B' },
  { value: 'async-c', text: 'Async option C' },
];

/**
 * @description Sync resolver source: an inline `() => InputOption[]`.
 * @return {InputOption[]} The static choice list.
 */
function syncOptionsSource(): InputOption[] {
  return SYNC_OPTIONS;
}

/**
 * @description Async resolver source: a `() => Promise<InputOption[]>` settling after a delay.
 * @return {Promise<InputOption[]>} The choice list after a simulated fetch.
 */
function asyncOptionsSource(): Promise<InputOption[]> {
  return new Promise((resolve) => setTimeout(() => resolve(ASYNC_OPTIONS), 400));
}

/**
 * @description Repository-sourced resolver: returns a registered MODEL CLASS.
 * @summary The field queries the class repository (the RAM seed provides `CategoryModel` rows),
 * ordered by `updatedAt | createdAt | pk` descending — first present wins (master parity), so
 * latest records surface first; the {@link categoryOptionsMapper} maps each row to
 * `text = name`, `value = String(id)`, mirroring the demo app's `EmployeeModel` occupation
 * declaration (commit `ae5994a6`).
 * @return {typeof CategoryModel} The registered model class.
 */
function categoryModelSource(): typeof CategoryModel {
  return CategoryModel;
}

/**
 * @description Function-form `optionsMapper`: one raw repository row into an `InputOption`.
 * @param {CategoryModel} category - The seeded category row.
 * @return {InputOption} The mapped option (`text` from the row name, stringified `id` value).
 */
function categoryOptionsMapper(category: CategoryModel): InputOption {
  return { text: category.name, value: String(category.id) };
}

/** Raw, non-`InputOption` rows shared by both `Options mapper` canvases. */
const RAW_ROWS: KeyValue[] = [
  { id: 1, name: 'North' },
  { id: 2, name: 'South' },
  { id: 3, name: 'Center' },
];

/**
 * @description Function-form `optionsMapper` over {@link RAW_ROWS}.
 * @param {KeyValue} row - The raw row.
 * @return {InputOption} The mapped option.
 */
function rowMapper(row: KeyValue): InputOption {
  return { text: String(row['name']), value: String(row['id']) };
}

/** Key-map-form `optionsMapper` over {@link RAW_ROWS} (row properties through `dataMapper`). */
const ROW_KEY_MAP: KeyValue = { text: 'name', value: 'id' };

/** Declared select field for the `Registry override` canvas: its array loses to the registry. */
const REGION_CHILDREN: KeyValue[] = [
  {
    tag: 'ngx-decaf-crud-field',
    props: {
      name: 'region',
      path: 'region',
      label: 'Region',
      type: 'select',
      placeholder: 'Select a region',
      translatable: false,
      options: [
        { value: 'north', text: 'Declared North' },
        { value: 'south', text: 'Declared South' },
      ],
    },
  },
];

/** Registry options that beat the declared array on the `Registry override` canvas. */
const REGISTRY_REGION_OPTIONS: InputOption[] = [
  { value: 'east', text: 'Registry East' },
  { value: 'west', text: 'Registry West' },
];

const meta: Meta<DcfCrudFieldComponent> = {
  title: 'For Angular/Crud Field',
  component: DcfCrudFieldComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent, DcfCrudFormComponent], [], {
    args: {
      theme: undefined,
      // a binding that passes undefined overrides an input() default — pin the scalars
      type: 'text',
      label: 'Field',
      name: 'field',
      placeholder: '',
      multiple: false,
      disabled: false,
      readonly: false,
      switcher: false,
      translatable: true,
      inputEvent: fn(),
      changeEvent: fn(),
      blurEvent: fn(),
      focusEvent: fn(),
    },
    argTypes: {
      type: {
        control: 'radio',
        options: ['text', 'pin', 'password', 'textarea', 'radio', 'select', 'checkbox', 'file'],
        description: 'Field type driving the dispatch branch',
      },
      multiple: {
        control: 'boolean',
        description: 'Switches select to multi-select and file to file-upload',
      },
      switcher: {
        control: 'boolean',
        description: 'Checkbox only: renders the toggle-switch appearance instead of the box',
      },
      translatable: {
        control: 'boolean',
        description: 'Translates each option text through its label-derived catalog key',
      },
      label: { control: 'text' },
      placeholder: { control: 'text' },
      disabled: { control: 'boolean' },
      readonly: { control: 'boolean' },
      value: {
        control: 'object',
        description: 'Seed value for the fixture form control (plain value, or array for multi-select)',
      },
    },
    render: (args) => {
      const name = String(args.name || 'field');
      const state = buildFormState(name, (args as KeyValue)['value']);
      return {
        props: { ...args, ...state },
        template: `
          <ngx-decaf-crud-field
            [name]="name"
            [type]="type"
            [label]="label"
            [placeholder]="placeholder"
            [options]="options"
            [translatable]="translatable"
            [multiple]="multiple"
            [switcher]="switcher"
            [disabled]="disabled"
            [readonly]="readonly"
            [formGroup]="formGroup"
            [formControl]="formControl"
            (inputEvent)="inputEvent($event)"
            (changeEvent)="changeEvent($event)"
            (blurEvent)="blurEvent($event)"
            (focusEvent)="focusEvent($event)"
          ></ngx-decaf-crud-field>
        `,
      };
    },
  }),
};

export default meta;
type Story = StoryObj<DcfCrudFieldComponent>;

/**
 * Default canvas: the meta render binds every dispatch-relevant input, so the pure args render
 * drives Controls live (change `type` to walk the dispatch branches).
 */
export const Default: Story = {};

/**
 * Gallery rendering every `type` dispatch branch side by side: text, password, textarea, radio,
 * select, checkbox and file — each with its own fixture form state.
 */
export const Types: Story = {
  name: 'Types',
  render: () => {
    const states = {
      text: buildFormState('galleryText'),
      pin: buildFormState('galleryPin'),
      password: buildFormState('galleryPassword'),
      textarea: buildFormState('galleryTextarea'),
      radio: buildFormState('galleryRadio', 'viewer'),
      select: buildFormState('gallerySelect'),
      checkbox: buildFormState('galleryCheckbox'),
      file: buildFormState('galleryFile'),
    };
    return {
      props: { ...states, roleOptions: ROLE_OPTIONS, selectOptions: SELECT_OPTIONS },
      template: `
        <div class="grid max-w-3xl gap-6 sm:grid-cols-2">
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">text</h4>
            <ngx-decaf-crud-field
              type="text"
              label="Username"
              name="galleryText"
              placeholder="Enter your username"
              [formGroup]="text.formGroup"
              [formControl]="text.formControl"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">password</h4>
            <ngx-decaf-crud-field
              type="password"
              label="Password"
              name="galleryPassword"
              placeholder="Enter your password"
              [formGroup]="password.formGroup"
              [formControl]="password.formControl"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">pin</h4>
            <ngx-decaf-crud-field
              type="pin"
              label="PIN"
              name="galleryPin"
              [formGroup]="pin.formGroup"
              [formControl]="pin.formControl"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">textarea</h4>
            <ngx-decaf-crud-field
              type="textarea"
              label="Description"
              name="galleryTextarea"
              placeholder="Enter a description"
              [formGroup]="textarea.formGroup"
              [formControl]="textarea.formControl"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">radio</h4>
            <ngx-decaf-crud-field
              type="radio"
              label="Role"
              name="galleryRadio"
              [translatable]="false"
              [options]="roleOptions"
              [formGroup]="radio.formGroup"
              [formControl]="radio.formControl"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">select</h4>
            <ngx-decaf-crud-field
              type="select"
              label="Priority"
              name="gallerySelect"
              placeholder="Select a priority"
              [translatable]="false"
              [options]="selectOptions"
              [formGroup]="select.formGroup"
              [formControl]="select.formControl"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">checkbox</h4>
            <ngx-decaf-crud-field
              type="checkbox"
              label="Notify me"
              name="galleryCheckbox"
              [formGroup]="checkbox.formGroup"
              [formControl]="checkbox.formControl"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">file</h4>
            <ngx-decaf-crud-field
              type="file"
              label="Attachment"
              name="galleryFile"
              [formGroup]="file.formGroup"
              [formControl]="file.formControl"
            />
          </div>
        </div>
      `,
    };
  },
};

/**
 * Gallery covering the boolean states side by side: disabled interaction, read-only display and
 * the required marker.
 */
export const States: Story = {
  name: 'States',
  render: () => {
    const states = {
      disabledField: buildFormState('disabledField'),
      readonlyField: buildFormState('readonlyField'),
      requiredField: buildFormState('requiredField'),
    };
    return {
      props: states,
      template: `
        <div class="max-w-sm space-y-6 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">disabled</h4>
            <ngx-decaf-crud-field
              type="text"
              label="Disabled field"
              name="disabledField"
              placeholder="Disabled field"
              [disabled]="true"
              [formGroup]="disabledField.formGroup"
              [formControl]="disabledField.formControl"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">read only</h4>
            <ngx-decaf-crud-field
              type="text"
              label="Read-only field"
              name="readonlyField"
              placeholder="Read-only field"
              [readonly]="true"
              [formGroup]="readonlyField.formGroup"
              [formControl]="readonlyField.formControl"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">required</h4>
            <ngx-decaf-crud-field
              type="text"
              label="Required field"
              name="requiredField"
              placeholder="Required field"
              [required]="true"
              [formGroup]="requiredField.formGroup"
              [formControl]="requiredField.formControl"
            />
          </div>
        </div>
      `,
    };
  },
};

export const TextField: Story = {
  args: {
    type: 'text',
    label: 'Username',
    name: 'username',
    placeholder: 'Enter your username',
  },
};

export const PasswordField: Story = {
  args: {
    type: 'password',
    label: 'Password',
    name: 'password',
    placeholder: 'Enter your password',
  },
};

export const TextareaField: Story = {
  args: {
    type: 'textarea',
    label: 'Description',
    name: 'description',
    placeholder: 'Enter a description',
  },
};

export const RadioField: Story = {
  args: {
    type: 'radio',
    label: 'Role',
    name: 'role',
    translatable: false,
    options: ROLE_OPTIONS,
    value: 'viewer',
  },
};

/**
 * Single-value select branch: `type: 'select'` without `multiple` delegates to
 * `ngx-decaf-select` (TICKET-22-09-2026-04).
 */
export const SelectField: Story = {
  args: {
    type: 'select',
    label: 'Priority',
    name: 'priority',
    placeholder: 'Select a priority',
    translatable: false,
    options: SELECT_OPTIONS,
  },
};

/**
 * Multi-value select branch: `type: 'select'` with `multiple: true` delegates to
 * `ngx-decaf-multi-select` (TICKET-22-09-2026-04).
 */
export const MultiSelectField: Story = {
  args: {
    type: 'select',
    multiple: true,
    label: 'Tags',
    name: 'tags',
    placeholder: 'Select tags',
    translatable: false,
    options: SELECT_OPTIONS,
    value: ['1'],
  },
};

/**
 * Single-file branch: `type: 'file'` without `multiple` delegates to
 * `ngx-decaf-file-input` (TICKET-22-09-2026-04).
 */
export const FileField: Story = {
  args: {
    type: 'file',
    label: 'Attachment',
    name: 'attachment',
  },
};

/**
 * Multiple-file branch: `type: 'file'` with `multiple: true` delegates to
 * `ngx-decaf-file-upload` (TICKET-22-09-2026-04).
 */
export const FileUploadField: Story = {
  args: {
    type: 'file',
    multiple: true,
    label: 'Documents',
    name: 'documents',
  },
};

export const Disabled: Story = {
  args: {
    type: 'text',
    label: 'Username',
    name: 'username',
    placeholder: 'Disabled field',
    disabled: true,
  },
};

/**
 * Edge case: an already-invalid touched control mounts the field straight into the error branch —
 * the `ngx-decaf-field-error` message is translated through the i18n catalog (`errors.minlength`).
 */
export const ValidationError: Story = {
  name: 'Validation error',
  render: () => {
    const state = buildInvalidFormState('shortUsername', 'abc');
    return {
      props: state,
      template: `
        <div class="max-w-sm">
          <ngx-decaf-crud-field
            type="text"
            label="Username"
            name="shortUsername"
            [minlength]="5"
            [formGroup]="formGroup"
            [formControl]="formControl"
          />
        </div>
      `,
    };
  },
};

/**
 * Edge case pair: the same invalid email field with and without a string `validationMessage`.
 * Without one, the own-type error renders the translated `errors.email` default; with one (and
 * no `subType`), the custom sentence replaces it — the message belongs to the field's OWN type
 * validation and never leaks into required/min/max/pattern (other validators keep their own
 * messages).
 */
export const ValidationMessage: Story = {
  name: 'Validation message',
  render: () => {
    const states = {
      defaultEmail: buildEmailFormState('defaultEmail', 'not-an-email'),
      customEmail: buildEmailFormState('customEmail', 'not-an-email', 'Please enter a valid work email'),
    };
    return {
      props: states,
      template: `
        <div class="grid max-w-3xl gap-6 sm:grid-cols-2">
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">default message</h4>
            <ngx-decaf-crud-field
              type="email"
              label="Work email"
              name="defaultEmail"
              placeholder="you@company.com"
              [formGroup]="defaultEmail.formGroup"
              [formControl]="defaultEmail.formControl"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">validationMessage</h4>
            <ngx-decaf-crud-field
              type="email"
              label="Work email"
              name="customEmail"
              placeholder="you@company.com"
              [formGroup]="customEmail.formGroup"
              [formControl]="customEmail.formControl"
            />
          </div>
        </div>
      `,
    };
  },
};

/**
 * Error prefix: the same invalid email field with the default `* ` prefix and with `errorPrefix`
 * set to an empty string. The empty prefix renders the bare translated `errors.email` message,
 * proving the prefix is a consumer-configurable input and not a hard-coded string.
 */
export const ErrorPrefix: Story = {
  name: 'Error prefix',
  render: () => {
    const states = {
      defaultPrefix: buildEmailFormState('defaultPrefix', 'not-an-email'),
      emptyPrefix: buildEmailFormState('emptyPrefix', 'not-an-email'),
    };
    return {
      props: states,
      template: `
        <div class="grid max-w-3xl gap-6 sm:grid-cols-2">
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">default prefix</h4>
            <ngx-decaf-crud-field
              type="email"
              label="Work email"
              name="defaultPrefix"
              placeholder="you@company.com"
              [formGroup]="defaultPrefix.formGroup"
              [formControl]="defaultPrefix.formControl"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">errorPrefix empty</h4>
            <ngx-decaf-crud-field
              type="email"
              label="Work email"
              name="emptyPrefix"
              placeholder="you@company.com"
              errorPrefix=""
              [formGroup]="emptyPrefix.formGroup"
              [formControl]="emptyPrefix.formControl"
            />
          </div>
        </div>
      `,
    };
  },
};

/**
 * Gallery documenting every {@link CrudFormFieldOptions} source side by side (TICKET-14-12-2026-15):
 * a PLAIN ARRAY whose texts resolve through the `category.period.options` catalog keys under the
 * `category.period.label` label (the translation default), a SYNC resolver returning an array, an
 * ASYNC resolver settling after a short delay, and a MODEL-CLASS resolver whose repository (the
 * RAM seed's `CategoryModel` rows) is queried through the `optionsMapper` function. The three
 * non-catalog canvases bind `translatable: false` so the literal option text renders.
 */
export const OptionSources: Story = {
  name: 'Option sources',
  render: () => {
    const states = {
      arrayField: buildFormState('arrayField', 'fifteen'),
      syncField: buildFormState('syncField'),
      asyncField: buildFormState('asyncField'),
      modelField: buildFormState('modelField'),
    };
    return {
      props: {
        ...states,
        periodOptions: PERIOD_OPTIONS,
        syncOptionsSource,
        asyncOptionsSource,
        categoryModelSource,
        categoryOptionsMapper,
      },
      template: `
        <div class="grid max-w-5xl gap-6 sm:grid-cols-2">
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">plain array (catalog keys)</h4>
            <ngx-decaf-crud-field
              type="select"
              label="category.period.label"
              name="arrayField"
              placeholder="Select a period"
              [options]="periodOptions"
              [formGroup]="arrayField.formGroup"
              [formControl]="arrayField.formControl"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">sync function</h4>
            <ngx-decaf-crud-field
              type="select"
              label="Sync choices"
              name="syncField"
              placeholder="Select a choice"
              [translatable]="false"
              [options]="syncOptionsSource"
              [formGroup]="syncField.formGroup"
              [formControl]="syncField.formControl"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">async function (Promise)</h4>
            <ngx-decaf-crud-field
              type="select"
              label="Async choices"
              name="asyncField"
              placeholder="Select a choice"
              [translatable]="false"
              [options]="asyncOptionsSource"
              [formGroup]="asyncField.formGroup"
              [formControl]="asyncField.formControl"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">model class (repository)</h4>
            <ngx-decaf-crud-field
              type="select"
              label="Job category"
              name="modelField"
              placeholder="Select a category"
              [translatable]="false"
              [options]="categoryModelSource"
              [optionsMapper]="categoryOptionsMapper"
              [formGroup]="modelField.formGroup"
              [formControl]="modelField.formControl"
            />
          </div>
        </div>
      `,
    };
  },
};

/**
 * Gallery documenting the `optionsMapper` input over the SAME raw rows (`{ id, name }` objects,
 * not `InputOption`s): as a FUNCTION mapping one row per call, and as a KEY MAP
 * (`{ text: 'name', value: 'id' }`) resolved through the shared `dataMapper`. Translation is off
 * so the literal row names render.
 */
export const OptionsMapper: Story = {
  name: 'Options mapper',
  render: () => {
    const states = {
      fnField: buildFormState('fnField'),
      mapField: buildFormState('mapField'),
    };
    return {
      props: { ...states, rawRows: RAW_ROWS, rowMapper, rowKeyMap: ROW_KEY_MAP },
      template: `
        <div class="grid max-w-3xl gap-6 sm:grid-cols-2">
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">function mapper</h4>
            <ngx-decaf-crud-field
              type="select"
              label="Region (function)"
              name="fnField"
              placeholder="Select a region"
              [translatable]="false"
              [options]="rawRows"
              [optionsMapper]="rowMapper"
              [formGroup]="fnField.formGroup"
              [formControl]="fnField.formControl"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">key map mapper</h4>
            <ngx-decaf-crud-field
              type="select"
              label="Region (key map)"
              name="mapField"
              placeholder="Select a region"
              [translatable]="false"
              [options]="rawRows"
              [optionsMapper]="rowKeyMap"
              [formGroup]="mapField.formGroup"
              [formControl]="mapField.formControl"
            />
          </div>
        </div>
      `,
    };
  },
};

/**
 * The crud-form `fieldOptions` registry overriding a declared source (TICKET-14-12-2026-15): the
 * `region` field declares a static array, but the registry entry joined by its `name()` wins once
 * resolved (`registryEntry ?? options`), so "Registry East/West" render instead of the declared
 * "North/South". The story button writes a NEW array into the registry signal — the published
 * reference is stable, so the swap re-resolves without re-materializing the form.
 */
export const RegistryOverride: Story = {
  name: 'Registry override',
  render: () => {
    const registry = signal<Record<string, CrudFormFieldOptions>>({
      region: REGISTRY_REGION_OPTIONS,
    });
    const parentForm = new FormGroup({ region: new FormControl(null) });
    return {
      props: {
        children: REGION_CHILDREN,
        registry,
        parentForm,
        createOperation: OperationKeys.CREATE,
      },
      template: `
        <div class="mx-auto max-w-md rounded-lg bg-white p-6 shadow-theme-xs dark:bg-gray-800">
          <ngx-decaf-crud-form
            [children]="children"
            [operation]="createOperation"
            [parentForm]="parentForm"
            [(fieldOptions)]="registry"
          />
          <button
            type="button"
            class="mt-4 cursor-pointer rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700"
            (click)="registry.set({ region: [{ value: 'loaded', text: 'Loaded by registry write' }] })"
          >
            Write new registry options
          </button>
        </div>
      `,
    };
  },
};

/**
 * Dark mode: representative dispatch branches (text, password, select and radio) under the dark
 * palette. Enters in dark mode — the story decorator applies `dcf-palette-dark` on mount (the same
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
  render: () => {
    const states = {
      text: buildFormState('darkText'),
      password: buildFormState('darkPassword'),
      select: buildFormState('darkSelect'),
      radio: buildFormState('darkRadio', 'editor'),
    };
    return {
      props: { ...states, roleOptions: ROLE_OPTIONS, selectOptions: SELECT_OPTIONS },
      ...darkModeTemplate(
        `
        <div class="max-w-xl space-y-6">
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">text</h4>
            <ngx-decaf-crud-field
              type="text"
              label="Username"
              name="darkText"
              placeholder="Enter your username"
              [formGroup]="text.formGroup"
              [formControl]="text.formControl"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">password</h4>
            <ngx-decaf-crud-field
              type="password"
              label="Password"
              name="darkPassword"
              placeholder="Enter your password"
              [formGroup]="password.formGroup"
              [formControl]="password.formControl"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">select</h4>
            <ngx-decaf-crud-field
              type="select"
              label="Priority"
              name="darkSelect"
              placeholder="Select a priority"
              [translatable]="false"
              [options]="selectOptions"
              [formGroup]="select.formGroup"
              [formControl]="select.formControl"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">radio</h4>
            <ngx-decaf-crud-field
              type="radio"
              label="Role"
              name="darkRadio"
              [translatable]="false"
              [options]="roleOptions"
              [formGroup]="radio.formGroup"
              [formControl]="radio.formControl"
            />
          </div>
        </div>
      `,
        'Crud Field Theme Colors'
      ),
    };
  },
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-crud-field [theme]="theme"></ngx-decaf-crud-field>`,
  }),
};
