import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatConversationComponent, DcfChatMessageComponent } from '@decaf-ts/for-angular/agent';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const meta: Meta<DcfChatConversationComponent> = {
  title: 'Libraries/Agent/Chat Conversation',
  component: DcfChatConversationComponent,
  ...getStoryMeta([DcfChatMessageComponent], [], {
    args: {
      messages: [],
      running: false,
      autoscroll: true,
      downloadFilename: 'conversation.md',
      downloadTitle: null,
      downloadText: null,
      downloadEnabled: true,
      emptyMessage: null,
      showEmptyMessage: true,
      scrollThreshold: 48,
      downloadEvent: fn(),
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatConversationComponent>;

export const Default: Story = {};
export const conversation: Story = {
  args: { messages: [{ id: 'm1', role: 'assistant', content: 'The deployment completed successfully.' }] as never },
};
export const empty: Story = {};
export const running: Story = { args: { running: true } };
export const DarkMode: Story = {
  ...darkStory(
    "<div class=\"w-full h-[calc(100vh-6rem)]\"><ngx-decaf-chat-conversation [messages]=\"[{ id: 'm1', role: 'assistant', content: 'A response in the dark palette.' }]\" /></div>",
    {},
    { frame: false }
  ),
  name: 'Dark mode',
};
