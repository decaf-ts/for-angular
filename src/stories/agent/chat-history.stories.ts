import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatHistoryComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatHistoryEntry } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/** @module stories/chat-history
 * @description Agent chat history panel and drawer story set.
 * @summary Preserves the six upstream list, active, pagination, drawer, loading and empty stories; includes Controls and dark mode.
 */
const HISTORY: AgentChatHistoryEntry[] = [
  {
    id: 'chat-quarterly',
    title: 'Quarterly revenue review',
    preview: 'How did EMEA perform last quarter?',
    updatedAt: '2026-10-25T10:30:00.000Z',
    messageCount: 6,
    visibility: 'private',
  },
  {
    id: 'chat-handbook',
    title: 'Employee handbook questions',
    preview: 'What is the remote work policy?',
    updatedAt: '2026-10-24T16:10:00.000Z',
    messageCount: 4,
    visibility: 'shared',
    sharedWith: ['Ada Lovelace', 'Linus Torvalds'],
  },
  {
    id: 'chat-invoices',
    title: 'Invoice extraction',
    preview: 'Extract the totals from these three invoices.',
    updatedAt: '2026-10-23T09:05:00.000Z',
    messageCount: 2,
    visibility: 'public',
  },
  {
    id: 'chat-onboarding',
    title: 'Onboarding checklist',
    preview: 'Draft the first-week checklist for the new designer.',
    updatedAt: '2026-10-22T13:45:00.000Z',
    messageCount: 8,
    visibility: 'private',
  },
  {
    id: 'chat-support',
    title: 'Support escalation playbook',
    preview: 'Summarize the escalation steps for P1 incidents.',
    updatedAt: '2026-10-21T08:20:00.000Z',
    messageCount: 5,
    visibility: 'shared',
    sharedWith: ['Grace Hopper'],
  },
];
const meta: Meta<DcfChatHistoryComponent> = {
  title: 'Libraries/Agent/Chat History',
  component: DcfChatHistoryComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      entries: HISTORY,
      entries$: null,
      routes$: null,
      activeId: 'chat-quarterly',
      loading: false,
      variant: 'panel',
      open: true,
      pageSize: 6,
      skeletonRows: 4,
      title: null,
      selectChatEvent: fn(),
      deleteEvent: fn(),
      newChatEvent: fn(),
      loadMoreEvent: fn(),
      openChange: fn(),
    },
    argTypes: {
      entries$: { control: false },
      routes$: { control: false },
      variant: { control: 'inline-radio', options: ['panel', 'drawer'] },
      pageSize: { control: { type: 'number', min: 1, max: 20 } },
      skeletonRows: { control: { type: 'number', min: 1, max: 10 } },
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatHistoryComponent>;

export const Default: Story = {};
export const conversationList: Story = {};
export const activeConversation: Story = { args: { activeId: 'chat-handbook' } };
export const paginated: Story = { args: { pageSize: 2 } };
export const drawerOpen: Story = { args: { variant: 'drawer', open: true } };
export const loading: Story = { args: { loading: true } };
export const empty: Story = { args: { entries: [], activeId: null } };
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
  render: () =>
    darkModeTemplate(
      `<ngx-decaf-chat-history [entries]="[{id:'dark-a', title:'Operations review', preview:'Review the release notes.', messageCount:3, visibility:'private'}, {id:'dark-b', title:'Support plan', preview:'Prepare a response.', messageCount:2, visibility:'shared'}]" [activeId]="'dark-a'" />`,
      'Chat history theme colors'
    ),
};
