import { FormArray, FormControl, FormGroup, ValidatorFn } from '@angular/forms';
import { Validation } from '@decaf-ts/decorator-validation';
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { ValidatorFactory } from '../lib/shared/ValidatorFactory';
import { DcfCrudWizardComponent } from '../lib/components/crud-wizard/crud-wizard.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import type { KeyValue } from '../lib/shared/types';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/crud-wizard
 * @description Storybook stories for DcfCrudWizardComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary Covers the metadata-driven multi-step wizard: the args-driven `Default` canvas (three
 * paginated steps with the step indicator, controllable live), the `States` gallery (paginated
 * versus sectioned side by side), the preserved `wizard`, `Start page two` and `Sectioned`
 * stories (custom start page and the non-paginated sectioned mode), and the closing `Dark mode`
 * story, which enters in dark (a story decorator forces `dcf-palette-dark` on mount) and carries
 * the in-canvas theme toggle button. Per-page validation is driven by the decorator validation
 * keys (`required`, `email`, `minlength` — the same keys `@required()`/`@email()`/`@minlength()`
 * emit into field metadata, resolved into real validators through the decorator layer's own
 * {@link ValidatorFactory}). The `parentForm` FormArray (one FormGroup per wizard page) is built
 * inside `render()` props — live FormGroups are circular and would break docs-page serialization
 * (same pattern as the layout and fieldset stories). `page` stays nested in each child's props
 * and `pages` on the wizard root, exactly as the component contract expects (LESSONS L-056:
 * echoing `multiple`/`pages` into renderer root props creates a FormArray root that crashes
 * registration — only the wizard, which page-indexes its children, tolerates it).
 * `notifyOnInvalidSubmit` is deliberately omitted from dedicated stories: it only fires when the
 * wizard is a modal child (`isModalChild`), which the standalone canvas cannot express.
 * `submitEvent` is wired with `fn()` for the Actions panel. The `flexMode` control renders the
 * wizard fields in the row-flex layout when set; unset keeps the model decoration (grid).
 */

interface WizardField {
  name: string;
  label: string;
  type: string;
  page: number;
  /** Decorator validation keys (`required`, `email`, `minlength`, ...) with their argument values. */
  validation: KeyValue;
}

/**
 * @description Builds the parent FormArray with one validated FormGroup per wizard page.
 * @summary Resolves each field's validation keys through {@link ValidatorFactory.spawn} — the
 * same factory the decorators feed — so every page group carries real validators and the wizard
 * per-page gate blocks navigation exactly like a model-driven form.
 * @param {WizardField[][]} pages - Field definitions grouped by page.
 * @return {FormArray} The `parentForm` for the wizard pages.
 */
function buildParentForm(pages: WizardField[][]): FormArray {
  return new FormArray(
    pages.map(
      (fields) =>
        new FormGroup(
          fields.reduce(
            (acc, field) => {
              const validators: ValidatorFn[] = Object.keys(field.validation)
                .filter((key) => Validation.keys().includes(key))
                .map((key) => ValidatorFactory.spawn(field.validation as never, key));
              return { ...acc, [field.name]: new FormControl(null, validators) };
            },
            {} as Record<string, FormControl>
          )
        )
    )
  );
}

/**
 * @description Builds a flat FormGroup with every field validated, for the sectioned mode.
 * @param {WizardField[]} fields - Field definitions across all sections.
 * @return {FormGroup} The `parentForm` for the sectioned wizard.
 */
function buildFlatFormGroup(fields: WizardField[]): FormGroup {
  return new FormGroup(
    fields.reduce(
      (acc, field) => {
        const validators: ValidatorFn[] = Object.keys(field.validation)
          .filter((key) => Validation.keys().includes(key))
          .map((key) => ValidatorFactory.spawn(field.validation as never, key));
        return { ...acc, [field.name]: new FormControl(null, validators) };
      },
      {} as Record<string, FormControl>
    )
  );
}

const wizardField = (name: string, label: string, type: string, page: number, validation: KeyValue): WizardField => ({
  name,
  label,
  type,
  page,
  validation,
});

const ACCOUNT_FIELDS: WizardField[] = [
  wizardField('name', 'Name', 'text', 1, { required: true, minlength: 5 }),
  wizardField('email', 'Email', 'email', 1, { required: true, email: true }),
];

const PROFILE_FIELDS: WizardField[] = [
  wizardField('address', 'Address', 'text', 2, { required: true }),
  wizardField('city', 'City', 'text', 2, { required: true }),
];

const REVIEW_FIELDS: WizardField[] = [wizardField('bio', 'Bio', 'text', 3, { minlength: 10 })];

const PAGE_DEFS = [
  { title: 'Account', description: 'Your login credentials' },
  { title: 'Profile', description: 'Where you live' },
  { title: 'Review', description: 'Tell us about yourself' },
];

const ALL_FIELDS: WizardField[] = [...ACCOUNT_FIELDS, ...PROFILE_FIELDS, ...REVIEW_FIELDS];

const toChildren = (fields: WizardField[]): KeyValue[] =>
  fields.map(
    ({ name, label, type, page, validation }) =>
      ({
        tag: 'ngx-decaf-crud-field',
        props: { name, path: name, label, type, page, ...validation },
      }) as KeyValue
  );

const meta: Meta<DcfCrudWizardComponent> = {
  title: 'For Angular/Crud Wizard',
  component: DcfCrudWizardComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      // a binding that passes undefined overrides an input() default — pin the scalars
      paginated: true,
      notifyOnInvalidSubmit: false,
      startPage: 1,
      operation: OperationKeys.CREATE,
      children: toChildren(ALL_FIELDS) as never,
      pages: PAGE_DEFS as never,
      submitEvent: fn(),
    },
    argTypes: {
      gap: {
        control: 'select',
        options: ['default', 'small', 'medium', 'large', 'none'],
        description: 'Grid gutter and wrapped-row spacing of the form layout (unset resolves to medium)',
      },
      flexMode: {
        control: 'boolean',
        description: 'Row-flex layout for the wizard fields; unset resolves to the model decoration (grid)',
      },
      operation: {
        control: 'select',
        options: [OperationKeys.CREATE, OperationKeys.READ, OperationKeys.UPDATE, OperationKeys.DELETE],
        description: 'CRUD operation context for the wizard submission',
      },
      paginated: {
        control: 'boolean',
        description: 'Validates one page FormGroup at a time (FormArray) instead of a single flat group',
      },
      startPage: {
        control: 'number',
        description: '1-based page the wizard opens on',
      },
      notifyOnInvalidSubmit: {
        control: 'boolean',
        description: 'Emits the validation-error submit event on invalid submits (modal children only)',
      },
    },
    render: (args) => ({
      props: {
        ...args,
        // paginated mode validates one page FormGroup at a time (FormArray); sectioned mode
        // validates a single flat FormGroup with every control
        parentForm:
          args.paginated === false
            ? buildFlatFormGroup([...ACCOUNT_FIELDS, ...PROFILE_FIELDS])
            : buildParentForm([ACCOUNT_FIELDS, PROFILE_FIELDS, REVIEW_FIELDS]),
      },
      template: `
        <div class="mx-auto max-w-2xl rounded-lg bg-white p-6 shadow-theme-xs dark:bg-gray-800">
          <ngx-decaf-crud-wizard
            [children]="children"
            [pages]="pages"
            [startPage]="startPage"
            [paginated]="paginated"
            [operation]="operation"
            [parentForm]="parentForm"
            [gap]="gap"
            [flexMode]="flexMode"
            (submitEvent)="submitEvent($event)"
          />
        </div>
      `,
    }),
  }),
};

export default meta;
type Story = StoryObj<DcfCrudWizardComponent>;

/**
 * Default canvas: the three-page paginated wizard with the step indicator, driven purely by
 * Controls (flip `paginated` to switch the validation mode live).
 */
export const Default: Story = {};

/**
 * Gallery covering the `paginated` boolean side by side: one page FormGroup validated at a time
 * (FormArray) versus the sectioned mode validating a single flat group across all sections.
 */
export const States: Story = {
  name: 'States',
  render: () => ({
    props: {
      paginatedChildren: toChildren([...ACCOUNT_FIELDS, ...PROFILE_FIELDS]) as never,
      paginatedPages: [PAGE_DEFS[0], PAGE_DEFS[1]] as never,
      paginatedForm: buildParentForm([ACCOUNT_FIELDS, PROFILE_FIELDS]),
      sectionedChildren: toChildren([...ACCOUNT_FIELDS, ...PROFILE_FIELDS]) as never,
      sectionedPages: [
        { title: 'Account', description: 'Your login credentials', items: toChildren(ACCOUNT_FIELDS) },
        { title: 'Profile', description: 'Where you live', items: toChildren(PROFILE_FIELDS) },
      ] as never,
      sectionedForm: buildFlatFormGroup([...ACCOUNT_FIELDS, ...PROFILE_FIELDS]),
      createOperation: OperationKeys.CREATE,
    },
    template: `
      <div class="grid gap-6 xl:grid-cols-2">
        <div class="rounded-lg bg-white p-6 shadow-theme-xs dark:bg-gray-800">
          <h4 class="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">paginated — one page group at a time</h4>
          <ngx-decaf-crud-wizard
            [children]="paginatedChildren"
            [pages]="paginatedPages"
            [startPage]="1"
            [paginated]="true"
            [operation]="createOperation"
            [parentForm]="paginatedForm"
          />
        </div>
        <div class="rounded-lg bg-white p-6 shadow-theme-xs dark:bg-gray-800">
          <h4 class="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">sectioned — single flat group</h4>
          <ngx-decaf-crud-wizard
            [children]="sectionedChildren"
            [pages]="sectionedPages"
            [paginated]="false"
            [operation]="createOperation"
            [parentForm]="sectionedForm"
          />
        </div>
      </div>
    `,
  }),
};

export const wizard: Story = {
  args: {
    children: toChildren(ALL_FIELDS) as never,
    pages: PAGE_DEFS as never,
  },
};

export const startPageTwo: Story = {
  name: 'Start page two',
  args: {
    children: toChildren(ALL_FIELDS) as never,
    pages: PAGE_DEFS as never,
    startPage: 2,
  },
};

export const sectioned: Story = {
  args: {
    paginated: false,
    children: toChildren([...ACCOUNT_FIELDS, ...PROFILE_FIELDS]) as never,
    pages: [
      { title: 'Account', description: 'Your login credentials', items: toChildren(ACCOUNT_FIELDS) },
      { title: 'Profile', description: 'Where you live', items: toChildren(PROFILE_FIELDS) },
    ] as never,
  },
};

/** Every `gap` value side by side. */
export const Gaps: Story = {
  render: () => {
    const gaps = ['default', 'small', 'medium', 'large', 'none'];
    return {
      props: {
        gaps,
        forms: gaps.map(() => buildParentForm([ACCOUNT_FIELDS, PROFILE_FIELDS])),
        children: toChildren([...ACCOUNT_FIELDS, ...PROFILE_FIELDS]),
        pages: [PAGE_DEFS[0], PAGE_DEFS[1]],
        createOperation: OperationKeys.CREATE,
      },
      template: `
        <div class="grid gap-6 xl:grid-cols-2">
          @for (gap of gaps; track gap) {
            <div class="rounded-lg bg-white p-6 shadow-theme-xs dark:bg-gray-800">
              <h4 class="mb-4 text-sm font-medium text-gray-700 dark:text-gray-300">{{ gap }}</h4>
              <ngx-decaf-crud-wizard
                [children]="children"
                [pages]="pages"
                [startPage]="1"
                [paginated]="true"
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

/**
 * Dark mode: the paginated wizard (step indicator over the Account page) under the dark palette.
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
    props: {
      children: toChildren(ALL_FIELDS) as never,
      pages: PAGE_DEFS as never,
      parentForm: buildParentForm([ACCOUNT_FIELDS, PROFILE_FIELDS, REVIEW_FIELDS]),
      createOperation: OperationKeys.CREATE,
    },
    ...darkModeTemplate(
      `
      <ngx-decaf-crud-wizard
        [children]="children"
        [pages]="pages"
        [startPage]="1"
        [paginated]="true"
        [operation]="createOperation"
        [parentForm]="parentForm"
      />
    `,
      'Crud Wizard Theme Colors'
    ),
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-crud-wizard [theme]="theme"></ngx-decaf-crud-wizard>`,
  }),
};
