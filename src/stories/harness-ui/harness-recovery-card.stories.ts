import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import {
  HarnessRecoveryCardComponent,
  type SessionAutoResumeEarlierRun,
  type SessionAutoResumeItem,
  type SessionAutoResumeView,
} from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/harness-recovery-card
 * @description Storybook stories for `HarnessRecoveryCardComponent` (`ngx-decaf-harness-recovery-card`).
 * @summary Covers every row status (`awaiting-decision`, `queued`, `resuming`, `resumed`,
 * `failed`), the crash-loop note and unsettled policy, the selection limit note, earlier run
 * acknowledgement, the busy lockout, an error alert, the empty view, the resume/dismiss/resumeAll/
 * dismissAll/acknowledge outputs, and the closing `Dark mode` story.
 */

const ITEMS: SessionAutoResumeItem[] = [
  { sessionId: 'sess-1', title: 'Refactor the workspace picker', status: 'awaiting-decision' },
  { sessionId: 'sess-2', title: 'Investigate failing eval suite', status: 'awaiting-decision' },
  { sessionId: 'sess-3', title: 'Indexing workspace', status: 'queued' },
  { sessionId: 'sess-4', title: 'Updating project settings', status: 'resuming' },
  { sessionId: 'sess-5', title: 'Summarise release notes', status: 'resumed' },
  {
    sessionId: 'sess-6',
    title: 'Migrate legacy workflow',
    status: 'failed',
    error: 'Provider quota exceeded',
    errorCode: 'quota',
  },
];

const VIEW: SessionAutoResumeView = {
  previousRun: 'settled',
  policy: 'ask',
  unsettledPolicy: 'ask',
  selectionLimit: 10,
  items: ITEMS,
  earlierRuns: [],
};

const EARLIER_RUNS: SessionAutoResumeEarlierRun[] = [
  {
    runId: 'run-older',
    startedAt: 1699999999999,
    items: [
      { sessionId: 'sess-old-1', title: 'Old session recovered', status: 'resumed' },
      { sessionId: 'sess-old-2', title: 'Old session interrupted', status: 'failed', error: 'Interrupted twice' },
    ],
  },
];

const meta: Meta<HarnessRecoveryCardComponent> = {
  title: 'Components/Harness/Recovery Card',
  component: HarnessRecoveryCardComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      view: { control: false },
    },
    args: {
      view: VIEW,
      busy: false,
      error: null,
      resumeRequested: fn(),
      dismissRequested: fn(),
      resumeAllRequested: fn(),
      dismissAllRequested: fn(),
      acknowledgeRequested: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessRecoveryCardComponent>;

export const Default: Story = {};

export const CrashLoop: Story = {
  name: 'Crash loop',
  args: {
    view: { ...VIEW, previousRun: 'unsettled', unsettledPolicy: 'resume' },
  },
};

export const SelectionLimit: Story = {
  name: 'Selection limit',
  args: {
    view: { ...VIEW, selectionLimit: 1 },
  },
};

export const EarlierRuns: Story = {
  name: 'Earlier runs',
  args: {
    view: { ...VIEW, items: [], earlierRuns: EARLIER_RUNS },
  },
};

export const Busy: Story = {
  name: 'Busy',
  args: { busy: true },
};

export const Error: Story = {
  name: 'Error',
  args: { error: 'Could not reach the recovery service.' },
};

export const Empty: Story = {
  name: 'Empty',
  args: {
    view: { ...VIEW, items: [], earlierRuns: [] },
  },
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
      '<ngx-decaf-harness-recovery-card [view]="view" [busy]="busy" [error]="error"></ngx-decaf-harness-recovery-card>',
      'Recovery Card Theme Colors'
    ).template,
  }),
};
