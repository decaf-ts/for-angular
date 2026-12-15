import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { HarnessRecoverableGroupComponent, type SessionAutoResumeItem } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/harness-recoverable-group
 * @description Storybook stories for `HarnessRecoverableGroupComponent` (`ngx-decaf-harness-recoverable-group`).
 * @summary Covers the undecided session list, the sessionId fallback for untitled items, long
 * titles, the empty state (renders nothing), the openSession output, and the closing `Dark mode`
 * story.
 */

const ITEMS: SessionAutoResumeItem[] = [
  { sessionId: 'sess-1', title: 'Refactor auth middleware', status: 'awaiting-decision' },
  { sessionId: 'sess-2', status: 'awaiting-decision' },
  {
    sessionId: 'sess-3',
    title: 'Migrate legacy backlog tasks to the new board columns and integrations',
    status: 'awaiting-decision',
  },
];

const meta: Meta<HarnessRecoverableGroupComponent> = {
  title: 'Components/Harness/Recoverable Group',
  component: HarnessRecoverableGroupComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      items: { control: false },
    },
    args: {
      items: ITEMS,
      openSession: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessRecoverableGroupComponent>;

export const Default: Story = {};

export const Empty: Story = {
  name: 'Empty',
  args: { items: [] },
};

export const Untitled: Story = {
  name: 'Untitled',
  args: {
    items: [
      { sessionId: 'sess-untitled-1', status: 'awaiting-decision' },
      { sessionId: 'sess-untitled-2', title: '   ', status: 'awaiting-decision' },
    ],
  },
};

export const LongContent: Story = {
  name: 'Long content',
  args: {
    items: [
      {
        sessionId: 'sess-long',
        title: 'Investigate the intermittent failure in the workspace indexing pipeline across large repositories',
        status: 'awaiting-decision',
      },
    ],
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
      '<ngx-decaf-harness-recoverable-group [items]="items"></ngx-decaf-harness-recoverable-group>',
      'Recoverable Group Theme Colors'
    ).template,
  }),
};
