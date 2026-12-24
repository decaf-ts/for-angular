import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatThinkingMessageComponent } from '@decaf-ts/for-angular/agent';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const meta: Meta<DcfChatThinkingMessageComponent> = {
  title: 'Libraries/Agent/Thinking Message',
  component: DcfChatThinkingMessageComponent,
  ...getStoryMeta([], [], {
    parameters: { dcfFrame: 'default' },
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
  ...darkStory(
    '<ngx-decaf-chat-thinking-message label="Searching the knowledge base…"></ngx-decaf-chat-thinking-message>'
  ),
  name: 'Dark mode',
};
