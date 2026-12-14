import { FormControl, FormGroup } from '@angular/forms';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { ValidatorFactory } from '../lib/shared/ValidatorFactory';
import { DcfCrudFieldComponent } from '../lib/components/crud-field/crud-field.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import type { InputOption } from '../lib/shared/interfaces';
import type { KeyValue } from '../lib/shared/types';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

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
 * theme toggle button. Each canvas wires a fixture FormGroup/FormControl pair built inside the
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
  const formControl = new FormControl(
    initialValue,
    [ValidatorFactory.spawn({ type: 'email', validationMessage } as never, 'type')],
  );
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

const meta: Meta<DcfCrudFieldComponent> = {
  title: 'Components/Crud Field',
  component: DcfCrudFieldComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      // a binding that passes undefined overrides an input() default — pin the scalars
      type: 'text',
      label: 'Field',
      name: 'field',
      placeholder: '',
      multiple: false,
      disabled: false,
      readonly: false,
      switcher: false,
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
