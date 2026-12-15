import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { HarnessDecisionsComponent, type HarnessDecision } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/harness-decisions
 * @description Storybook stories for `HarnessDecisionsComponent` (`ngx-decaf-harness-decisions`).
 * @summary Covers the `question` and `approval` decision kinds, every card status (`pending`,
 * `answered`, `approved`, `rejected`, `cancelled`), the choose/discuss outputs, the empty state,
 * long options, and the closing `Dark mode` story.
 */

const QUESTION: HarnessDecision = {
  id: 'decision-q1',
  kind: 'question',
  header: 'Target environment',
  question: 'Which environment should the harness deploy to?',
  options: [
    { label: 'Staging', consequence: 'Safe rehearsal target.', estimate: '~2 min' },
    { label: 'Production', consequence: 'Serves live traffic.', estimate: '~5 min' },
    { label: 'Dry run', consequence: 'No deployment, report only.' },
  ],
  recommendation: 'Staging',
  status: 'pending',
  createdAt: 1700000000000,
};

const APPROVAL: HarnessDecision = {
  id: 'decision-a1',
  kind: 'approval',
  header: 'Shell command',
  question: 'Allow running the full test suite?',
  options: [
    { label: 'Approve', consequence: 'Runs npm test on the workspace.', estimate: '~6 min' },
    { label: 'Reject', consequence: 'Skips the suite and continues.' },
  ],
  recommendation: 'Approve',
  status: 'pending',
  createdAt: 1700000001000,
};

const STATES: HarnessDecision[] = [
  QUESTION,
  { ...APPROVAL, status: 'approved', chosen: 'Approve', decidedBy: 'operator' },
  {
    id: 'decision-d1',
    kind: 'question',
    header: 'Storage',
    question: 'Where should artifacts be stored?',
    options: [{ label: 'Local', consequence: 'Only this machine.' }, { label: 'Remote', consequence: 'Shared bucket.' }],
    chosen: 'Local',
    status: 'answered',
    decidedBy: 'operator',
  },
  {
    id: 'decision-r1',
    kind: 'approval',
    header: 'Release',
    question: 'Publish the release?',
    options: [{ label: 'Approve' }, { label: 'Reject' }],
    chosen: 'Reject',
    status: 'rejected',
    decidedBy: 'operator',
  },
  {
    id: 'decision-c1',
    kind: 'question',
    header: 'Migration',
    question: 'Run the migration now?',
    options: [{ label: 'Now' }, { label: 'Later' }],
    status: 'cancelled',
  },
];

const LONG_DECISION: HarnessDecision = {
  id: 'decision-long',
  kind: 'question',
  header: 'Rollout strategy',
  question:
    'The rollout touches twelve services and two shared databases. Should the harness keep the staged rollout or switch to a single cutover window?',
  options: [
    { label: 'Staged rollout with monitoring checkpoints between each batch', consequence: 'Slower, but each batch can be paused independently.', estimate: '~40 min' },
    { label: 'Single cutover window with rollback prepared', consequence: 'Faster, with a larger blast radius.', estimate: '~15 min' },
  ],
  recommendation: 'Staged rollout with monitoring checkpoints between each batch',
  status: 'pending',
};

const meta: Meta<HarnessDecisionsComponent> = {
  title: 'Components/Harness/Decisions',
  component: HarnessDecisionsComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      decisions: { control: false },
    },
    args: {
      decisions: [QUESTION],
      choose: fn(),
      discuss: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessDecisionsComponent>;

export const Default: Story = {};

export const Approval: Story = {
  name: 'Approval',
  args: { decisions: [APPROVAL] },
};

export const States: Story = {
  name: 'States',
  args: { decisions: STATES },
};

export const Empty: Story = {
  name: 'Empty',
  args: { decisions: [] },
};

export const LongContent: Story = {
  name: 'Long content',
  args: { decisions: [LONG_DECISION] },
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
      '<ngx-decaf-harness-decisions [decisions]="decisions"></ngx-decaf-harness-decisions>',
      'Decisions Theme Colors'
    ).template,
  }),
};
