import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatIconComponent } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/** @module stories/chat-icon @description Chat icon examples. @summary Covers the sprite glyph set, sizing, labels, loader and palette. */
const meta: Meta<DcfChatIconComponent> = {
  title: 'Components/Agent/Chat Icon',
  component: DcfChatIconComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      name: {
        control: 'select',
        options: [
          'attachment',
          'bot',
          'box',
          'check',
          'chevron-down',
          'chevron-up',
          'copy',
          'download',
          'file',
          'gps',
          'home',
          'image',
          'info',
          'invoice',
          'loader',
          'menu',
          'pencil',
          'refresh',
          'send',
          'sparkles',
          'stop',
          'trash',
          'unchecked',
          'upload',
          'user',
          'vote-down',
          'vote-up',
          'x',
        ],
      },
      size: { control: { type: 'range', min: 12, max: 48, step: 2 } },
      strokeWidth: { control: { type: 'range', min: 1, max: 3, step: 0.25 } },
      title: { control: 'text' },
    },
    args: { name: 'bot', size: 20, strokeWidth: 1.75, title: null },
  }),
};
export default meta;
type Story = StoryObj<DcfChatIconComponent>;

export const Default: Story = {};
export const bot: Story = { args: { name: 'bot' } };
export const user: Story = { args: { name: 'user' } };
export const attachment: Story = { args: { name: 'attachment' } };
export const loader: Story = { args: { name: 'loader', size: 28 } };
export const labelled: Story = { args: { name: 'send', title: 'Send message', size: 24 } };
export const Glyphs: Story = {
  name: 'Glyphs',
  render: () => ({
    template: `<div class="flex flex-wrap items-center gap-4">${['attachment', 'bot', 'box', 'check', 'chevron-down', 'chevron-up', 'copy', 'download', 'file', 'gps', 'home', 'image', 'info', 'invoice', 'loader', 'menu', 'pencil', 'refresh', 'send', 'sparkles', 'stop', 'trash', 'unchecked', 'upload', 'user', 'vote-down', 'vote-up', 'x'].map((name) => `<ngx-decaf-chat-icon name="${name}" />`).join('')}</div>`,
  }),
};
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
  render: () => darkModeTemplate('<ngx-decaf-chat-icon name="bot" [size]="24" />', 'Chat Icon'),
};
