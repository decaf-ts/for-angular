import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatHistoryItemComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatHistoryEntry } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/** @module stories/chat-history-item
 * @description Conversation history item controls and state stories.
 * @summary Covers the upstream conversation, active, shared, public, preview-only, immediate-delete and deleting stories, plus dark mode.
 */
const ENTRY: AgentChatHistoryEntry = {
  id: 'chat-quarterly',
  title: 'Quarterly revenue review',
  preview: 'How did EMEA perform last quarter?',
  updatedAt: '2026-10-25T10:30:00.000Z',
  messageCount: 6,
  visibility: 'private',
};
const meta: Meta<DcfChatHistoryItemComponent> = {
  title: 'Libraries/Agent/Chat History Item',
  component: DcfChatHistoryItemComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      entry: ENTRY,
      active: false,
      confirmDelete: true,
      deleting: false,
      openEvent: fn(),
      deleteEvent: fn(),
      confirmChangeEvent: fn(),
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatHistoryItemComponent>;

export const Default: Story = {};
export const Conversation: Story = { name: 'Conversation' };
export const ActiveConversation: Story = { name: 'Active conversation', args: { active: true } };
export const SharedConversation: Story = {
  name: 'Shared conversation',
  args: { entry: { ...ENTRY, visibility: 'shared', sharedWith: ['Ada Lovelace', 'Linus Torvalds'] } },
};
export const PublicConversation: Story = {
  name: 'Public conversation',
  args: { entry: { ...ENTRY, visibility: 'public' } },
};
export const PreviewOnly: Story = {
  name: 'Preview only',
  args: {
    entry: {
      id: 'chat-preview',
      title: '',
      preview: 'First user message becomes the conversation title.',
      messageCount: 1,
      visibility: 'private',
    },
  },
};
export const DeleteWithoutConfirmation: Story = { name: 'Delete without confirmation', args: { confirmDelete: false } };
export const Deleting: Story = { name: 'Deleting', args: { deleting: true } };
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
    props: { entry: ENTRY },
    ...darkModeTemplate(
      '<ngx-decaf-chat-history-item [entry]="entry" [active]="true" />',
      'Chat history item theme colors'
    ),
  }),
};
