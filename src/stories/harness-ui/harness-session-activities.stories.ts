import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import {
  HarnessSessionActivitiesComponent,
  type HarnessSessionActivitySection,
} from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/harness-session-activities
 * @description Storybook stories for `HarnessSessionActivitiesComponent` (`ngx-decaf-harness-session-activities`).
 * @summary Covers multiple collapsible sections, every item status (`attention`, `running`,
 * `waiting`, `done`, `failed`, `canceled`, `inactive`), an uncounted section, empty/disabled
 * sections treating as no content, the collapsed toggle interaction, and the closing `Dark mode`
 * story.
 */

const SECTIONS: HarnessSessionActivitySection[] = [
  {
    key: 'local:work',
    id: 'work',
    label: 'Work',
    order: 100,
    items: [
      {
        id: 'index',
        status: 'running',
        text: 'Indexing workspace',
        detail: '1,204 of 3,400 files',
        time: '2m ago',
      },
      {
        id: 'approve',
        status: 'attention',
        text: 'Tests need approval',
        detail: '2 failing specs',
        time: 1700000000000,
      },
    ],
  },
  {
    key: 'tools:tools',
    id: 'tools',
    pluginId: 'tools',
    label: 'Tools',
    order: 200,
    items: [
      { id: 'search', status: 'done', text: 'Search for risk handlers', time: 'just now' },
      {
        id: 'typecheck',
        status: 'failed',
        text: 'Type-check pipeline',
        detail: 'TS2345 in src/app.ts',
        time: 'just now',
      },
    ],
  },
];

const ALL_STATUSES: HarnessSessionActivitySection[] = [
  {
    key: 'local:statuses',
    id: 'statuses',
    label: 'All statuses',
    items: [
      { id: 's-attention', status: 'attention', text: 'Approval required', detail: 'Blocked on user input' },
      { id: 's-running', status: 'running', text: 'Running task', detail: 'Streaming output' },
      { id: 's-waiting', status: 'waiting', text: 'Waiting in queue', detail: 'Slot 2 of 3' },
      { id: 's-done', status: 'done', text: 'Completed step', detail: 'Finished cleanly' },
      { id: 's-failed', status: 'failed', text: 'Failed step', detail: 'Exit code 1' },
      { id: 's-canceled', status: 'canceled', text: 'Canceled step', detail: 'Stopped by user' },
      { id: 's-inactive', status: 'inactive', text: 'Inactive plugin', detail: 'Nothing in flight', time: null },
    ],
  },
];

const UNCOUNTED: HarnessSessionActivitySection[] = [
  {
    key: 'local:background',
    id: 'background',
    label: 'Background',
    uncounted: true,
    items: [{ id: 'bg-1', status: 'running', text: 'Warming caches' }],
  },
];

const HIDDEN: HarnessSessionActivitySection[] = [
  { key: 'local:empty', id: 'empty', label: 'Empty', items: [] },
  { key: 'local:disabled', id: 'disabled', label: 'Disabled', enabled: false, items: [{ id: 'x', status: 'done', text: 'Hidden' }] },
];

const meta: Meta<HarnessSessionActivitiesComponent> = {
  title: 'Components/Harness/Session Activities',
  component: HarnessSessionActivitiesComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      sections: { control: false },
    },
    args: {
      sections: SECTIONS,
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessSessionActivitiesComponent>;

export const Default: Story = {};

export const Statuses: Story = {
  name: 'Statuses',
  args: { sections: ALL_STATUSES },
};

export const Uncounted: Story = {
  name: 'Uncounted',
  args: { sections: UNCOUNTED },
};

export const Empty: Story = {
  name: 'Empty',
  args: { sections: [] },
};

export const HiddenSections: Story = {
  name: 'Hidden sections',
  args: { sections: HIDDEN },
};

export const Collapsed: Story = {
  name: 'Collapsed',
  play: async ({ canvasElement }) => {
    const toggle = canvasElement.querySelector('[data-testid="session-activities-toggle"]') as HTMLElement;
    await userEvent.click(toggle);
    await waitFor(() => expect(toggle.getAttribute('aria-expanded')).toBe('false'));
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
      '<ngx-decaf-harness-session-activities [sections]="sections"></ngx-decaf-harness-session-activities>',
      'Session Activities Theme Colors'
    ).template,
  }),
};
