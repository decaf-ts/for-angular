import { FormControl, FormGroup } from '@angular/forms';
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfCronSelectorFieldComponent } from '@decaf-ts/for-angular/cron';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate, enterDarkMode } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/cron-selector-field
 * @description Storybook stories for DcfCronSelectorFieldComponent in the standard meta pattern
 * (real component as the meta target, no host classes, helper-owned shell).
 * @summary Covers the args-driven `Default` canvas (required schedule field, controllable live),
 * the `With value` canvas seeded with a cron expression, the `Describe cron enabled` variant,
 * the `Optional` field with the eye button, the `Read only` operation and the
 * `Limited options` variant (daily and interval presets hidden), the `Always open` variant (a
 * non-collapsable optional field with the builder revealed). The `States` gallery renders
 * the required, optional, read-only and described treatments side by side, and the closing
 * `Dark mode` story enters in dark through `enterDarkMode()` and carries the in-canvas theme
 * toggle button.
 */

function buildFormState(name: string, value = ''): { formGroup: FormGroup; formControl: FormControl } {
  const formGroup = new FormGroup({
    [name]: new FormControl(value),
  });

  return {
    formGroup,
    formControl: formGroup.get(name) as FormControl,
  };
}

const meta: Meta<DcfCronSelectorFieldComponent> = {
  title: 'Libraries/Cron/Cron Selector Field',
  component: DcfCronSelectorFieldComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    render: (args) => {
      const name = String(args.name || 'cronExpression');
      const state = buildFormState(name, String(args['value'] ?? ''));

      return {
        props: {
          ...args,
          formGroup: state.formGroup,
          formControl: state.formControl,
          path: args.path || name,
        },
      };
    },
    args: {
      operation: OperationKeys.CREATE,
      name: 'cronExpression',
      label: 'Schedule',
      value: '',
      allowEmpty: false,
      collapsable: true,
      hideDaily: false,
      hideInterval: false,
      hideWeekly: false,
      describeCron: false,
      required: true,
      multiple: true,
    },
    argTypes: {
      operation: {
        control: 'select',
        options: [OperationKeys.CREATE, OperationKeys.READ, OperationKeys.UPDATE, OperationKeys.DELETE],
        description: 'CRUD operation context (READ renders the read-only view)',
      },
      name: {
        control: 'text',
        description: 'Field name and form control lookup key',
      },
      label: {
        control: 'text',
        description: 'Field label rendered above the builder',
      },
      value: {
        control: 'text',
        description: 'Current cron expression (seeded into the form control)',
      },
      allowEmpty: {
        control: 'boolean',
        description: 'Renders the show-schedule button instead of the builder outright',
      },
      hideDaily: {
        control: 'boolean',
        description: 'Hides the daily-at-hour preset',
      },
      hideInterval: {
        control: 'boolean',
        description: 'Hides the every-minutes and stepped-hour presets',
      },
      hideWeekly: {
        control: 'boolean',
        description: 'Hides the weekdays preset',
      },
      describeCron: {
        control: 'boolean',
        description: 'Describes the schedule in natural language (cronstrue)',
      },
      multiple: {
        control: 'boolean',
        description: 'Enables accumulating several semicolon-joined expressions',
      },
    },
  }),
};
export default meta;
type Story = StoryObj<DcfCronSelectorFieldComponent>;

export const Default: Story = {};

export const WithValue: Story = {
  name: 'With value',
  args: {
    value: '0 9 * * *',
  },
};

export const DescribeCronEnabled: Story = {
  name: 'Describe cron enabled',
  args: {
    describeCron: true,
  },
};

export const Optional: Story = {
  args: {
    allowEmpty: true,
    required: false,
  },
};

export const ReadOnly: Story = {
  name: 'Read only',
  args: {
    operation: OperationKeys.READ,
  },
};

export const LimitedOptions: Story = {
  name: 'Limited options',
  args: {
    hideDaily: true,
    hideInterval: true,
  },
};

/**
 * Gallery covering the boolean/state surface side by side: the required field with the builder
 * revealed, the optional field collapsed behind the eye button, the read-only operation
 * view and the natural-language description.
 */
export const States: Story = {
  name: 'States',
  render: (args) => {
    const required = buildFormState('requiredSchedule', '0 9 * * 1-5');
    const optional = buildFormState('optionalSchedule', '');
    const readOnly = buildFormState('readOnlySchedule', '0 9 * * 1-5');
    const described = buildFormState('describedSchedule', '15 14 1 * *');

    return {
      props: { ...args, required, optional, readOnly, described },
      template: `
        <div class="max-w-2xl space-y-6 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
          <div>
            <p class="mb-2 text-sm font-semibold text-gray-900 dark:text-white">Required (builder revealed)</p>
            <ngx-decaf-cron-selector-field
              label="Required schedule"
              [formGroup]="required.formGroup"
              [formControl]="required.formControl"
              [path]="'requiredSchedule'"
            />
          </div>
          <div>
            <p class="mb-2 text-sm font-semibold text-gray-900 dark:text-white">Optional (eye button)</p>
            <ngx-decaf-cron-selector-field
              label="Optional schedule"
              [allowEmpty]="true"
              [required]="false"
              [formGroup]="optional.formGroup"
              [formControl]="optional.formControl"
              [path]="'optionalSchedule'"
            />
          </div>
          <div>
            <p class="mb-2 text-sm font-semibold text-gray-900 dark:text-white">Read only</p>
            <ngx-decaf-cron-selector-field
              label="Read-only schedule"
              [operation]="'read'"
              [formGroup]="readOnly.formGroup"
              [formControl]="readOnly.formControl"
              [path]="'readOnlySchedule'"
            />
          </div>
          <div>
            <p class="mb-2 text-sm font-semibold text-gray-900 dark:text-white">Describe cron</p>
            <ngx-decaf-cron-selector-field
              label="Described schedule"
              [describeCron]="true"
              [formGroup]="described.formGroup"
              [formControl]="described.formControl"
              [path]="'describedSchedule'"
            />
          </div>
        </div>
      `,
    };
  },
};

/**
 * Always open: a non-collapsable optional field — the builder is revealed outright and the clear
 * action stays available for the seeded value.
 */
export const AlwaysOpen: Story = {
  args: {
    ...buildFormState('cronExpression', '0 9 * * *'),
    value: '0 9 * * *',
    required: false,
    allowEmpty: true,
    collapsable: false,
  },
};

/**
 * Dark mode: the field treatments under the dark palette — the required builder, the natural
 * language description and the read-only view. Enters in dark mode — the story decorator applies
 * `dcf-palette-dark` on mount (the same contract the toolbar global uses) — and the in-canvas
 * theme toggle button flips to light and back inside the story.
 */
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
  render: (args) => {
    const required = buildFormState('darkSchedule', '0 9 * * 1-5');
    const described = buildFormState('darkDescribedSchedule', '15 14 1 * *');
    const readOnly = buildFormState('darkReadOnlySchedule', '0 9 * * 1-5');

    return {
      props: { ...args, required, described, readOnly },
      template: darkModeTemplate(
        `
        <div class="space-y-6">
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">required builder</h4>
            <ngx-decaf-cron-selector-field
              label="Required schedule"
              [formGroup]="required.formGroup"
              [formControl]="required.formControl"
              [path]="'darkSchedule'"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">describe cron</h4>
            <ngx-decaf-cron-selector-field
              label="Described schedule"
              [describeCron]="true"
              [formGroup]="described.formGroup"
              [formControl]="described.formControl"
              [path]="'darkDescribedSchedule'"
            />
          </div>
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">read only</h4>
            <ngx-decaf-cron-selector-field
              label="Read-only schedule"
              [operation]="'read'"
              [formGroup]="readOnly.formGroup"
              [formControl]="readOnly.formControl"
              [path]="'darkReadOnlySchedule'"
            />
          </div>
        </div>
      `,
        'Cron Selector Field Theme Colors'
      ).template,
    };
  },
};

