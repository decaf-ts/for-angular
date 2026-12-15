import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatVisibilitySelectorComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatVisibility } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '@decaf-ts/for-angular';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const meta: Meta<DcfChatVisibilitySelectorComponent> = {
  title: 'Components/Agent/Chat Visibility Selector',
  component: DcfChatVisibilitySelectorComponent,
  ...getStoryMeta([DcfChatVisibilitySelectorComponent, DcfThemeToggleButtonComponent], [], {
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
    ...darkModeTemplate(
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
      'Chat visibility selector'
    ),
  }),
};
