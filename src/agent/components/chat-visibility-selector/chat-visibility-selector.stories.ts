import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatVisibilitySelectorComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatVisibility } from '@decaf-ts/for-angular/agent';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const meta: Meta<DcfChatVisibilitySelectorComponent> = {
  title: 'Libraries/Agent/Chat Visibility Selector',
  component: DcfChatVisibilitySelectorComponent,
  ...getStoryMeta([DcfChatVisibilitySelectorComponent], [], {
    parameters: { dcfFrame: 'default' },
    args: {
      visibility: 'private' as AgentChatVisibility,
      disabled: false,
      optimistic: true,
      ariaLabel: '',
      className: '',
      uid: 'chat-visibility-selector-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};

export default meta;
type Story = StoryObj<DcfChatVisibilitySelectorComponent>;

export const Default: Story = {};

// Upstream story names are kept for direct comparison with the source.
export const privateConversation: Story = {};

export const sharedConversation: Story = { args: { visibility: 'shared' } };

export const disabled: Story = { args: { disabled: true } };

export const DarkMode: Story = {
  ...darkStory(
    `<ngx-decaf-chat-visibility-selector
        [visibility]="visibility"
        [disabled]="disabled"
        [optimistic]="optimistic"
        [ariaLabel]="ariaLabel"
        [className]="className"
        [uid]="uid"
        [locale]="locale"
        [(refreshing)]="refreshing"
        [enableDarkMode]="enableDarkMode"
      />`,
    (args) => args
  ),
  name: 'Dark mode',
};
