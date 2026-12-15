import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatConversationComponent, DcfChatMessageComponent } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const meta: Meta<DcfChatConversationComponent> = {
  title: 'Components/Agent/Chat Conversation',
  component: DcfChatConversationComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent, DcfChatMessageComponent], [], {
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
      download: fn(),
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
      "<ngx-decaf-chat-conversation [messages]=\"[{ id: 'm1', role: 'assistant', content: 'A response in the dark palette.' }]\" />",
      'Transcript surface, focus ring, and download action'
    ),
};
