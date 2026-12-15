import type { Meta, StoryObj } from '@storybook/angular-vite';
import { HarnessPlanTableComponent, type HarnessPlanStep } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/harness-plan-table
 * @description Storybook stories for `HarnessPlanTableComponent` (`ngx-decaf-harness-plan-table`).
 * @summary Covers the three step lifecycle states (`completed`, `in_progress`, `pending`), the
 * empty plan state, a long plan, and the closing `Dark mode` story.
 */

const STEPS: HarnessPlanStep[] = [
  { id: 'plan-0', label: 'Inspect the workspace', status: 'completed' },
  { id: 'plan-1', label: 'Apply the patch', status: 'in_progress' },
  { id: 'plan-2', label: 'Run the checks', status: 'pending' },
];

const LONG_STEPS: HarnessPlanStep[] = [
  ...STEPS,
  { id: 'plan-3', label: 'Review the diff for regressions and missing documentation', status: 'pending' },
  { id: 'plan-4', label: 'Run the scoped test suite', status: 'pending' },
  { id: 'plan-5', label: 'Write the completion report', status: 'pending' },
];

const meta: Meta<HarnessPlanTableComponent> = {
  title: 'Components/Harness/Plan Table',
  component: HarnessPlanTableComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      steps: { control: false },
    },
    args: {
      steps: STEPS,
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessPlanTableComponent>;

export const Default: Story = {};

export const Empty: Story = {
  name: 'Empty',
  args: { steps: [] },
};

export const LongContent: Story = {
  name: 'Long content',
  args: { steps: LONG_STEPS },
};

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
  render: (args) => ({
    props: args,
    template: darkModeTemplate(
      '<ngx-decaf-harness-plan-table [steps]="steps"></ngx-decaf-harness-plan-table>',
      'Plan Table Theme Colors'
    ).template,
  }),
};
