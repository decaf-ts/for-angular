import { signal } from '@angular/core';
import { FormControl, FormGroup, ValidatorFn } from '@angular/forms';
import { Validation } from '@decaf-ts/decorator-validation';
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { ValidatorFactory } from '../lib/shared/ValidatorFactory';
import { DcfCrudFormComponent } from '../lib/components/crud-form/crud-form.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import type { CrudFormFieldOptions } from '../lib/shared/interfaces';
import type { KeyValue } from '../lib/shared/types';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/crud-form
 * @description Storybook stories for DcfCrudFormComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary Covers the CRUD form over a DemoModel-shaped field set across every operation: the
 * args-driven `Default` canvas (CREATE mode, controllable live), the preserved per-operation
 * stories `create`, `update`, `read` and `del` (the DELETE branch renders the danger delete
 * button once a `modelId` is bound), the `Helper Text` variant (static string; the input also
 * accepts a `(model) => string` function re-evaluated whenever the bound model changes) and the
 * `States` gallery (the button bar with and without the cancel button). The field definitions
 * mirror DemoModel's decorated contract (`@required`, `@minlength(5)`, `@email`, radio options),
 * and the form controls resolve their validators through the decorator layer's own
 * {@link ValidatorFactory}, so submit blocking behaves exactly like a model-driven form. The
 * parent FormGroup is built inside `render()` props — live FormGroups are circular and would
 * break docs-page serialization (same pattern as the layout and fieldset stories). `submitEvent`
 * and `submitInvalidEvent` are wired with `fn()` for the Actions panel. The closing `Dark mode`
 * story enters in dark (a story decorator forces `dcf-palette-dark` on mount) and carries the
 * in-canvas theme toggle button. The `gap` and `card` galleries render every value of each input and
 * `Fullscreen` wraps the card in the fullscreen container. `Flex mode` renders the row-flex layout
 * next to the default grid, showing the `flexMode` input overriding the model decoration.
 * `Button config` overrides the per-button `expand`/`color`/`fill` props (the delete entry renders
 * its defaults — `danger`/`solid`, `common.delete`, `trash` icon — in the `Delete` story).
 * `Secondary action` renders a configured `buttons.secondary` beside submit with a live
 * `disabledRegistry` toggle gating both actions, and `Field options` writes the handler-writable
 * `fieldOptions` registry for a select field (the write reaches fields rendered with a render
 * session — this canvas is template-mounted, so the select keeps its static options; the joined
 * behavior is proven in `crud-field.component.spec.ts`).
 */

interface DemoField {
  name: string;
  label: string;
  type: string;
  validation: KeyValue;
  options?: { value: string; text: string }[];
}

/**
 * @description Builds the validated FormGroup for the DemoModel-shaped fields.
 * @param {DemoField[]} fields - Field definitions carrying decorator validation keys.
 * @return {FormGroup} The reactive form bound to the crud-form.
 */
function buildDemoFormGroup(fields: DemoField[]): FormGroup {
  return new FormGroup(
    fields.reduce(
      (acc, field) => {
        const validators: ValidatorFn[] = Object.keys(field.validation)
          .filter((key) => Validation.keys().includes(key))
          .map((key) => ValidatorFactory.spawn({ type: field.type, ...field.validation } as never, key));
        return { ...acc, [field.name]: new FormControl(null, validators) };
      },
      {} as Record<string, FormControl>
    )
  );
}

const DEMO_FIELDS: DemoField[] = [
  { name: 'name', label: 'Name', type: 'text', validation: { required: true, minlength: 5 } },
  { name: 'email', label: 'Email', type: 'email', validation: { required: true, email: true } },
  {
    name: 'gender',
    label: 'Gender',
    type: 'radio',
    validation: { required: true },
    options: [
      { value: 'Male', text: 'Male' },
      { value: 'Female', text: 'Female' },
    ],
  },
  { name: 'website', label: 'Website', type: 'url', validation: {} },
];

/** Select-shaped demo field exercising the field-options registry through a story write. */
const REGION_FIELD: DemoField = {
  name: 'region',
  label: 'Region',
  type: 'select',
  validation: {},
  options: [
    { value: 'north', text: 'North' },
    { value: 'south', text: 'South' },
  ],
};

const toChildren = (fields: DemoField[]): KeyValue[] =>
  fields.map(({ name, label, type, validation, options }) => ({
    tag: 'ngx-decaf-crud-field',
    props: { name, path: name, label, type, ...(options ? { options } : {}), ...validation },
  }));

const meta: Meta<DcfCrudFormComponent> = {
  title: 'For Angular/Crud Form',
  component: DcfCrudFormComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      // a binding that passes undefined overrides an input() default — pin the scalars
      operation: OperationKeys.CREATE,
      children: toChildren(DEMO_FIELDS) as never,
      showCancelButton: true,
      card: 'blank',
      fullscreen: false,
      modelId: '',
      buttons: undefined,
      submitEvent: fn(),
      submitInvalidEvent: fn(),
    },
    argTypes: {
      gap: {
        control: 'select',
        options: ['default', 'small', 'medium', 'large', 'none'],
        description: 'Grid gutter and wrapped-row spacing of the form layout (unset resolves to medium)',
      },
      card: {
        control: 'select',
        options: ['blank', 'small', 'default', 'medium', 'large'],
        description: 'Size preset of the card wrapping the form',
      },
      flexMode: {
        control: 'boolean',
        description: 'Row-flex layout for the form fields; unset resolves to the model decoration (grid)',
      },
      fullscreen: { control: 'boolean', description: 'Wraps the card in a fullscreen container' },
      operation: {
        control: 'radio',
        options: [OperationKeys.CREATE, OperationKeys.READ, OperationKeys.UPDATE, OperationKeys.DELETE],
        description: 'CRUD operation driving the button bar branch',
      },
      showCancelButton: {
        control: 'boolean',
        description: 'Renders the cancel / back button beside the submit action',
      },
    },
    render: (args) => ({
      props: {
        ...args,
        parentForm: buildDemoFormGroup(DEMO_FIELDS),
      },
      template: `
        <div class="mx-auto max-w-2xl rounded-lg bg-white p-6 shadow-theme-xs dark:bg-gray-800">
          <ngx-decaf-crud-form
            [children]="children"
            [operation]="operation"
            [showCancelButton]="showCancelButton"
            [parentForm]="parentForm"
            [helperText]="helperText"
            [modelId]="modelId"
            [buttons]="buttons"
            [gap]="gap"
            [card]="card"
            [flexMode]="flexMode"
            [fullscreen]="fullscreen"
            (submitEvent)="submitEvent($event)"
            (submitInvalidEvent)="submitInvalidEvent()"
          />
        </div>
      `,
    }),
  }),
};

export default meta;
type Story = StoryObj<DcfCrudFormComponent>;

/**
 * Default canvas: CREATE mode over the DemoModel-shaped field set, driven purely by Controls.
 */
export const Default: Story = {};

export const create: Story = {
  args: {
    operation: OperationKeys.CREATE,
    children: toChildren(DEMO_FIELDS) as never,
  },
};

export const update: Story = {
  args: {
    operation: OperationKeys.UPDATE,
    children: toChildren(DEMO_FIELDS) as never,
  },
};

export const helperText: Story = {
  name: 'Helper Text',
  args: {
    operation: OperationKeys.CREATE,
    children: toChildren(DEMO_FIELDS) as never,
    helperText: 'Fields marked with * are required.',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Static string helper text rendered under the form content. The input also accepts a `(model) => string` function re-evaluated whenever the bound model changes.',
      },
    },
  },
};

export const read: Story = {
  args: {
    operation: OperationKeys.READ,
    children: toChildren(DEMO_FIELDS) as never,
  },
};

export const del: Story = {
  name: 'Delete',
  args: {
    operation: OperationKeys.DELETE,
    children: toChildren(DEMO_FIELDS) as never,
    modelId: '1',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Delete branch: back button plus the danger delete button (rendered when a modelId is bound) with its default trash icon and the common.delete label. `buttons.delete` overrides text, icon, iconSlot, expand, color and fill.',
      },
    },
  },
};

/**
 * Per-button configuration: the owner defaults overridden through `expand`, `color` and `fill`
 * (and submit icon) via Controls. The delete entry defaults render in the `Delete` story.
 */
export const buttonConfig: Story = {
  name: 'Button config',
  args: {
    operation: OperationKeys.CREATE,
    children: toChildren(DEMO_FIELDS) as never,
    buttons: {
      submit: { color: 'secondary', fill: 'outline', icon: 'ti-device-floppy' },
      clear: { fill: 'light' },
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          'Overrides `buttons.submit` (secondary/outline + icon) and `buttons.clear` (light fill). Absent props keep the owner defaults: submit primary/solid, clear default/clear, delete danger/solid with the trash icon.',
      },
    },
  },
};

/**
 * A configured `buttons.secondary` action beside submit, with a live `disabledRegistry` toggle
 * gating BOTH the submit and the secondary action (the handler-controlled disabled contract).
 */
export const secondaryAction: Story = {
  name: 'Secondary action',
  render: () => {
    const disabled = signal<Partial<Record<'submit' | 'secondary', boolean>>>({});
    return {
      props: {
        children: toChildren(DEMO_FIELDS) as never,
        parentForm: buildDemoFormGroup(DEMO_FIELDS),
        createOperation: OperationKeys.CREATE,
        secondaryButtons: {
          submit: { label: 'Save' },
          secondary: { text: 'Save as draft', event: 'saveDraft', color: 'secondary' },
        },
        disabled,
        submitEvent: fn(),
        submitInvalidEvent: fn(),
      },
      template: `
        <div class="mx-auto max-w-2xl rounded-lg bg-white p-6 shadow-theme-xs dark:bg-gray-800">
          <ngx-decaf-crud-form
            [children]="children"
            [operation]="createOperation"
            [parentForm]="parentForm"
            [buttons]="secondaryButtons"
            [(disabledRegistry)]="disabled"
            (submitEvent)="submitEvent($event)"
            (submitInvalidEvent)="submitInvalidEvent()"
          />
          <button
            type="button"
            class="mt-4 cursor-pointer rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700"
            (click)="disabled.set(disabled().submit ? {} : { submit: true, secondary: true })"
          >
            Toggle disabled registry (submit + secondary)
          </button>
        </div>
      `,
    };
  },
  parameters: {
    docs: {
      description: {
        story:
          '`buttons.secondary` renders one extra button beside submit in the CREATE/UPDATE bar only; clicking it dispatches the `saveDraft` event key through the same channel as the delete action. The story button writes the runtime `disabledRegistry`, which gates both actions until reset.',
      },
    },
  },
};

/**
 * The handler-writable `fieldOptions` registry: the story button writes loaded options for the
 * select field. The registry travels through a render session's globals, so the write reaches
 * session-rendered fields; this template-mounted canvas keeps the static options and documents
 * the API shape (the joined behavior is proven in `crud-field.component.spec.ts`).
 */
export const fieldOptions: Story = {
  name: 'Field options',
  render: () => {
    const registry = signal<Record<string, CrudFormFieldOptions>>({});
    return {
      props: {
        children: toChildren([...DEMO_FIELDS, REGION_FIELD]) as never,
        parentForm: buildDemoFormGroup([...DEMO_FIELDS, REGION_FIELD]),
        createOperation: OperationKeys.CREATE,
        registry,
      },
      template: `
        <div class="mx-auto max-w-2xl rounded-lg bg-white p-6 shadow-theme-xs dark:bg-gray-800">
          <ngx-decaf-crud-form
            [children]="children"
            [operation]="createOperation"
            [parentForm]="parentForm"
            [(fieldOptions)]="registry"
          />
          <button
            type="button"
            class="mt-4 cursor-pointer rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700"
            (click)="registry.set({ region: [{ text: 'Loaded East', value: 'east' }, { text: 'Loaded West', value: 'west' }] })"
          >
            Write registry options for region
          </button>
        </div>
      `,
    };
  },
  parameters: {
    docs: {
      description: {
        story:
          '`fieldOptions` maps a field name to an options array or a `() => Promise<InputOption[]>` resolver the field re-invokes when a handler writes a new function reference. Fields join through the render session globals, so template-mounted usage keeps the static options.',
      },
    },
  },
};

/**
 * Gallery covering the boolean state side by side: the button bar with and without the
 * cancel / back button.
 */
export const States: Story = {
  name: 'States',
  render: () => ({
    props: {
      children: toChildren(DEMO_FIELDS) as never,
      withCancelForm: buildDemoFormGroup(DEMO_FIELDS),
      withoutCancelForm: buildDemoFormGroup(DEMO_FIELDS),
      createOperation: OperationKeys.CREATE,
    },
    template: `
      <div class="grid gap-6 xl:grid-cols-2">
        <div class="rounded-lg bg-white p-6 shadow-theme-xs dark:bg-gray-800">
          <h4 class="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">with cancel button</h4>
          <ngx-decaf-crud-form
            [children]="children"
            [operation]="createOperation"
            [showCancelButton]="true"
            [parentForm]="withCancelForm"
          />
        </div>
        <div class="rounded-lg bg-white p-6 shadow-theme-xs dark:bg-gray-800">
          <h4 class="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">without cancel button</h4>
          <ngx-decaf-crud-form
            [children]="children"
            [operation]="createOperation"
            [showCancelButton]="false"
            [parentForm]="withoutCancelForm"
          />
        </div>
      </div>
    `,
  }),
};

/** Every `gap` value side by side. */
export const Gaps: Story = {
  render: () => {
    const gaps = ['default', 'small', 'medium', 'large', 'none'];
    return {
      props: {
        gaps,
        forms: gaps.map(() => buildDemoFormGroup(DEMO_FIELDS)),
        children: toChildren(DEMO_FIELDS),
        createOperation: OperationKeys.CREATE,
      },
      template: `
        <div class="grid gap-6 xl:grid-cols-2">
          @for (gap of gaps; track gap) {
            <div class="rounded-lg bg-white p-6 shadow-theme-xs dark:bg-gray-800">
              <h4 class="mb-4 text-sm font-medium text-gray-700 dark:text-gray-300">{{ gap }}</h4>
              <ngx-decaf-crud-form
                [children]="children"
                [operation]="createOperation"
                [parentForm]="forms[$index]"
                [gap]="gap"
              />
            </div>
          }
        </div>
      `,
    };
  },
};

/** Every `card` size preset wrapping the form. */
export const CardSizes: Story = {
  name: 'Card sizes',
  render: () => {
    const sizes = ['blank', 'small', 'default', 'medium', 'large'];
    return {
      props: {
        sizes,
        forms: sizes.map(() => buildDemoFormGroup(DEMO_FIELDS)),
        children: toChildren(DEMO_FIELDS),
        createOperation: OperationKeys.CREATE,
      },
      template: `
        <div class="space-y-8">
          @for (size of sizes; track size) {
            <div>
              <h4 class="mb-4 text-sm font-medium text-gray-700 dark:text-gray-300">{{ size }}</h4>
              <ngx-decaf-crud-form
                [children]="children"
                [operation]="createOperation"
                [parentForm]="forms[$index]"
                [card]="size"
              />
            </div>
          }
        </div>
      `,
    };
  },
};

/**
 * Layout mode side by side: the default grid (`flexMode` unset, resolved from the model
 * decoration) next to the row-flex layout (`flexMode: true`). An explicit input value wins over
 * the decoration.
 */
export const FlexMode: Story = {
  name: 'Flex mode',
  render: () => ({
    props: {
      children: toChildren(DEMO_FIELDS),
      gridForm: buildDemoFormGroup(DEMO_FIELDS),
      flexForm: buildDemoFormGroup(DEMO_FIELDS),
      createOperation: OperationKeys.CREATE,
    },
    template: `
      <div class="grid gap-6 xl:grid-cols-2">
        <div class="rounded-lg bg-white p-6 shadow-theme-xs dark:bg-gray-800">
          <h4 class="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">grid (flexMode unset)</h4>
          <ngx-decaf-crud-form
            [children]="children"
            [operation]="createOperation"
            [parentForm]="gridForm"
          />
        </div>
        <div class="rounded-lg bg-white p-6 shadow-theme-xs dark:bg-gray-800">
          <h4 class="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">flex (flexMode true)</h4>
          <ngx-decaf-crud-form
            [children]="children"
            [operation]="createOperation"
            [parentForm]="flexForm"
            [flexMode]="true"
          />
        </div>
      </div>
    `,
  }),
};

/** The card inside a fullscreen container. */
export const Fullscreen: Story = {
  args: { fullscreen: true, card: 'default' },
};

/**
 * Dark mode: the CREATE form with helper text under the dark palette. Enters in dark mode — the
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
  render: () => ({
    props: {
      children: toChildren(DEMO_FIELDS) as never,
      parentForm: buildDemoFormGroup(DEMO_FIELDS),
      createOperation: OperationKeys.CREATE,
    },
    ...darkModeTemplate(
      `
      <ngx-decaf-crud-form
        [children]="children"
        [operation]="createOperation"
        [showCancelButton]="true"
        [parentForm]="parentForm"
        [helperText]="'Fields marked with * are required.'"
      />
    `,
      'Crud Form Theme Colors'
    ),
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-crud-form [theme]="theme"></ngx-decaf-crud-form>`,
  }),
};
