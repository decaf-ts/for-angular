import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatThinkingMessageComponent } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const meta: Meta<DcfChatThinkingMessageComponent> = {
  title: 'Components/Agent/Thinking Message',
  component: DcfChatThinkingMessageComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      lines: { control: { type: 'range', min: 1, max: 6, step: 1 } },
      label: { control: 'text' },
      avatarIcon: { control: 'text' },
    },
    args: {
      label: null,
      lines: 2,
      animated: true,
      showAvatar: true,
      avatarIcon: 'bot',
      className: '',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatThinkingMessageComponent>;

export const Default: Story = {};
export const typing: Story = {};
export const singleLine: Story = { args: { lines: 1 } };
export const labelled: Story = { args: { label: 'Searching the knowledge base…', lines: 3 } };
export const reducedMotion: Story = { args: { animated: false, avatarIcon: 'loader' } };
export const DarkMode: Story = {
  name: 'Dark mode',
  render: () =>
    darkModeTemplate(
      '<ngx-decaf-chat-thinking-message label="Searching the knowledge base…"></ngx-decaf-chat-thinking-message>',
      'Agent Thinking Message Theme Colors'
    ),
};
