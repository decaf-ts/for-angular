import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatMessageEditorComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatMessageView } from '@decaf-ts/for-angular/agent';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const message: AgentChatMessageView = {
  id: 'message-1',
  role: 'user',
  content: 'How many orders shipped this week?',
  attachments: [],
  knowledgeSourceIds: [],
  createdAt: '2026-10-25T10:00:00.000Z',
};
const meta: Meta<DcfChatMessageEditorComponent> = {
  title: 'Libraries/Agent/Chat Message Editor',
  component: DcfChatMessageEditorComponent,
  ...getStoryMeta([], [], {
    parameters: { dcfFrame: 'default' },
    args: {
      message,
      messageId: '',
      initialText: '',
      running: false,
      autoFocus: false,
      saveEvent: fn(),
      cancelEvent: fn(),
      className: '',
      uid: 'editor-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatMessageEditorComponent>;
export const Default: Story = {};
export const editingUserMessage: Story = {};
export const withoutMessage: Story = {
  args: { message: null, initialText: 'Draft text supplied through the initialText input.' },
};
export const disabledWhileRunning: Story = { args: { running: true } };
export const States: Story = { name: 'Editor states', args: { message: null, initialText: 'A draft to edit.' } };
export const DarkMode: Story = {
  ...darkStory('<ngx-decaf-chat-message-editor [message]="message" [autoFocus]="false" />', (args) => ({
    ...args,
    message,
  })),
  name: 'Dark mode',
  args: { message },
};
