import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfCronBuilderComponent } from './cron-builder.component';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const meta: Meta<DcfCronBuilderComponent> = {
  title: 'Libraries/Cron/Cron Builder',
  component: DcfCronBuilderComponent,
  ...getStoryMeta([], [], {
    parameters: { dcfFrame: 'default' },
    args: {
      cron: '0 9 * * *',
      label: 'Schedule',
      isReadOnlyOperation: false,
      fields: ['minute', 'hour', 'day', 'month', 'weekday'],
      value: '0 9 * * *',
      describeCron: true,
      disabled: false,
      hideDaily: false,
      hideInterval: false,
      hideWeekly: false,
      multiple: false,
      changeEvent: fn(),
    },
    argTypes: {
      cron: { control: 'text', description: 'Initial cron expression parsed into the editor' },
      label: { control: 'text', description: 'Label used by the read-only view' },
      isReadOnlyOperation: { control: 'boolean', description: 'Shows the read-only schedule view' },
      fields: {
        control: 'check',
        options: ['minute', 'hour', 'day', 'month', 'weekday'],
        description: 'Raw cron fields shown in the editor',
      },
      value: { control: 'text', description: 'Generated cron expression; supports two-way binding' },
      describeCron: { control: 'boolean', description: 'Shows a localized natural-language description' },
      disabled: { control: 'boolean', description: 'Disables editor controls' },
      hideDaily: { control: 'boolean', description: 'Hides the daily preset' },
      hideInterval: { control: 'boolean', description: 'Hides interval presets' },
      hideWeekly: { control: 'boolean', description: 'Hides the weekday preset' },
      multiple: { control: 'boolean', description: 'Allows accumulating semicolon-separated expressions' },
      changeEvent: { control: false },
      formControl: { control: false },
      handlers: { control: false },
      events: { control: false },
      displayedSchedule: { control: false },
      className: { control: false },
      uid: { control: false },
      enableDarkMode: { control: false },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfCronBuilderComponent>;

export const Default: Story = {};

export const MultipleExpressions: Story = {
  args: { multiple: true, value: '0 9 * * *;30 8 * * 1-5' },
};

export const LimitedPresets: Story = {
  args: { hideDaily: true, hideInterval: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const ReadOnly: Story = {
  args: { isReadOnlyOperation: true, label: 'Medication schedule' },
};

export const DarkMode: Story = {
  ...darkStory('<ngx-decaf-cron-builder [value]="value" [describeCron]="describeCron" />', (args) => args),
  name: 'Dark mode',
};
