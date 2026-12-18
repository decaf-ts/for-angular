import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfFieldsetComponent } from '../lib/components/fieldset/fieldset.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import type { KeyValue } from '../lib/shared/types';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/fieldset
 * @description Storybook stories for DcfFieldsetComponent in the standard meta pattern (helper
 * meta built by `getStoryMeta`, no hand-rolled `moduleMetadata`).
 * @summary Covers the edit-mode fieldset with fixture items (add/update/remove through the
 * per-item actions dropdown, drag-and-drop reorder), the borderless state, the single-item
 * mode, the read-only mode (READ renders one read-only block per entry) and the engine-child
 * variant (`name` carries the model child while labels keep resolving from
 * `component.fieldset` — BUG-22-09-2026-06 regression showcase). The children definitions are
 * resolved dynamically by `ngx-decaf-layout` against the `NgxRenderingEngine` registry (global
 * wiring stays in `preview.ts`). The closing `Dark mode` story enters in dark (a story
 * decorator forces `dcf-palette-dark` on mount) and carries the in-canvas theme toggle button
 * over the edit-mode and read-mode canvases. The `flexMode` control renders the item fields in
 * the row-flex layout when set; unset keeps the model decoration (grid).
 *
 * The `parentForm` FormArray is deliberately **not** part of `args`: a live FormArray carries
 * circular references (`FormArray -> controls -> FormGroup -> _parent`) and Storybook
 * serializes `args` for the docs page, which throws "Converting circular structure to JSON".
 * The meta-level `render` builds the form inside its `props` instead — render props are bound
 * directly and never serialized, while the serializable args stay controllable.
 */

/**
 * @description Builds the FormArray state backing a fieldset with the given items.
 * @summary One FormGroup per entry, mirroring what the engine produces for a parent form.
 * @param {KeyValue[]} items - Entries to scaffold.
 * @return {FormArray} The `parentForm` FormArray.
 */
function buildFieldsetFormArray(items: KeyValue[]): FormArray {
  return new FormArray(
    items.map(
      (item) =>
        new FormGroup(
          Object.entries(item).reduce(
            (controls, [key, value]) => {
              controls[key] = new FormControl(value);
              return controls;
            },
            {} as Record<string, FormControl>
          )
        )
    )
  );
}

const items: KeyValue[] = [
  { id: 'u1', name: 'John Doe', email: 'john.doe@example.com' },
  { id: 'u2', name: 'Jane Doe', email: 'jane.doe@example.com' },
];

// Field definitions for each contact entry, resolved dynamically by
// ngx-decaf-layout/ngx-decaf-renderer against the NgxRenderingEngine registry.
const children: KeyValue[] = [
  { tag: 'ngx-decaf-crud-field', props: { name: 'name', path: 'name', label: 'Name', type: 'text', row: 1 } },
  { tag: 'ngx-decaf-crud-field', props: { name: 'email', path: 'email', label: 'Email', type: 'email', row: 1 } },
];

const meta: Meta<DcfFieldsetComponent> = {
  title: 'For Angular/Fieldset',
  component: DcfFieldsetComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      operation: OperationKeys.CREATE,
      name: 'FieldsetComponent',
      title: 'Contacts',
      description: 'Add one or more contacts',
      pk: 'id',
      multiple: true,
      editable: true,
      ordenable: true,
      required: false,
      borders: true,
      children,
      _data: items,
    },
    argTypes: {
      gap: {
        control: 'select',
        options: ['default', 'small', 'medium', 'large', 'none'],
        description: 'Grid gutter and wrapped-row spacing of the form layout (unset resolves to medium)',
      },
      flexMode: {
        control: 'boolean',
        description: 'Row-flex layout for the item fields; unset resolves to the model decoration (grid)',
      },
      operation: {
        control: 'radio',
        options: [OperationKeys.CREATE, OperationKeys.READ, OperationKeys.UPDATE, OperationKeys.DELETE],
        description: 'CRUD operation driving the edit/read branches',
      },
      title: { control: 'text', description: 'Legend title' },
      pk: { control: 'text', description: 'Primary key field for persistence-aware removal' },
      multiple: { control: 'boolean', description: 'Support multiple entries' },
      max: { control: 'number', description: 'Maximum number of entries' },
      borders: { control: 'boolean', description: 'Show the fieldset border' },
    },
    render: (args) => ({
      props: {
        ...args,
        parentForm: buildFieldsetFormArray((args as KeyValue)['_data'] || items),
      },
      template: `
      <ngx-decaf-fieldset
        [operation]="operation"
        [name]="name"
        [title]="title"
        [description]="description"
        [pk]="pk"
        [multiple]="multiple"
        [max]="max"
        [editable]="editable"
        [ordenable]="ordenable"
        [required]="required"
        [borders]="borders"
        [gap]="gap"
        [flexMode]="flexMode"
        [children]="children"
        [_data]="_data"
        [parentForm]="parentForm"
      />
    `,
    }),
  }),
};

export default meta;
type Story = StoryObj<DcfFieldsetComponent>;

export const Default: Story = {};

/**
 * Borderless state: the fieldset content card renders without the outer border treatment.
 */
export const WithoutBorders: Story = {
  name: 'Without borders',
  args: {
    borders: false,
  },
};

export const SingleItem: Story = {
  args: {
    multiple: false,
    _data: [items[0]],
  },
};

export const ReadOnly: Story = {
  args: {
    operation: OperationKeys.READ,
    editable: false,
    ordenable: false,
  },
};

/**
 * Engine-child variant: the `name` input carries the model child name (as the rendering
 * engine passes it), while the action labels keep resolving from `component.fieldset`
 * (BUG-22-09-2026-06 regression showcase).
 */
export const EngineChild: Story = {
  args: {
    name: 'user',
    title: 'User',
    description: undefined,
  },
};

/** Every `gap` value side by side. Single-entry mode keeps the fields, and so the spacing, on screen. */
export const Gaps: Story = {
  render: () => {
    const gaps = ['default', 'small', 'medium', 'large', 'none'];
    return {
      props: {
        gaps,
        forms: gaps.map(() => buildFieldsetFormArray([items[0]])),
        children,
        entries: [items[0]],
        createOperation: OperationKeys.CREATE,
      },
      template: `
        <div class="grid gap-6 xl:grid-cols-2">
          @for (gap of gaps; track gap) {
            <div>
              <h4 class="mb-4 text-sm font-medium text-gray-700 dark:text-gray-300">{{ gap }}</h4>
              <ngx-decaf-fieldset
                [operation]="createOperation"
                name="FieldsetComponent"
                title="Contacts"
                pk="id"
                [multiple]="false"
                [borders]="true"
                [gap]="gap"
                [children]="children"
                [_data]="entries"
                [parentForm]="forms[$index]"
              />
            </div>
          }
        </div>
      `,
    };
  },
};

/**
 * Dark mode: the edit-mode fieldset (item rows with reorder and per-item actions) and the
 * read-mode blocks under the dark palette. Enters in dark mode — the story decorator applies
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
    props: {
      children,
      items,
      parentForm: buildFieldsetFormArray(items),
      createOperation: OperationKeys.CREATE,
      readOperation: OperationKeys.READ,
    },
    ...darkModeTemplate(
      `
      <div class="space-y-6">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Edit mode — item rows, reorder and actions</h4>
          <ngx-decaf-fieldset
            [operation]="createOperation"
            name="FieldsetComponent"
            title="Contacts"
            description="Add one or more contacts"
            pk="id"
            [multiple]="true"
            [editable]="true"
            [ordenable]="true"
            [borders]="true"
            [children]="children"
            [_data]="items"
            [parentForm]="parentForm"
          />
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Read mode</h4>
          <ngx-decaf-fieldset
            [operation]="readOperation"
            name="FieldsetComponent"
            title="Contacts"
            pk="id"
            [multiple]="true"
            [editable]="false"
            [ordenable]="false"
            [borders]="true"
            [children]="children"
            [_data]="items"
          />
        </div>
      </div>
    `,
      'Fieldset Theme Colors'
    ),
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-fieldset [theme]="theme"></ngx-decaf-fieldset>`,
  }),
};
