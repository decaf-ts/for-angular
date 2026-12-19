import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatMessageActionsComponent } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const meta: Meta<DcfChatMessageActionsComponent> = {
  title: 'Libraries/Agent/Message Actions',
  component: DcfChatMessageActionsComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: { role: { control: 'select', options: ['user', 'assistant', 'system', 'error'] } },
    args: {
      messageId: 'message-1',
      role: 'assistant',
      copyText: 'The quarterly revenue grew 12%.',
      running: false,
      persistent: true,
      copyEvent: fn(),
      voteChange: fn(),
      editEvent: fn(),
      deleteMessageEvent: fn(),
      className: '',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatMessageActionsComponent>;
export const Default: Story = {};
export const assistant: Story = {};
export const user: Story = { args: { role: 'user' } };
export const disabledWhileRunning: Story = { args: { running: true } };
export const hoverOnly: Story = { args: { persistent: false } };
export const DarkMode: Story = {
  name: 'Dark mode',
  render: () =>
    darkModeTemplate(
      '<ngx-decaf-chat-message-actions role="assistant" messageId="message-1" copyText="Example response"></ngx-decaf-chat-message-actions>',
      'Agent Message Actions Theme Colors'
    ),
};
