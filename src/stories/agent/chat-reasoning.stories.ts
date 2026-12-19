import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatReasoningComponent } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const reasoning = `The user asked for delayed orders, so I filtered by status=delayed.\nI sorted by creation date ascending to surface the oldest shipments first.\nThe result set is small enough to return in a single response.`;
const meta: Meta<DcfChatReasoningComponent> = {
  title: 'Libraries/Agent/Chat Reasoning',
  component: DcfChatReasoningComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      title: null,
      content: reasoning,
      open: false,
      streaming: false,
      inline: false,
      meta: null,
      toggleEvent: fn(),
      className: '',
      uid: 'reasoning-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatReasoningComponent>;
export const Default: Story = {};
export const collapsed: Story = {};
export const expanded: Story = { args: { open: true } };
export const streaming: Story = { args: { streaming: true, meta: '0.8s' } };
export const inline: Story = { args: { title: 'Why this query', inline: true, open: true, meta: '3 steps' } };
export const States: Story = {
  name: 'Layout and streaming states',
  render: () => ({
    template:
      '<div class="grid gap-3"><ngx-decaf-chat-reasoning [open]="true" /><ngx-decaf-chat-reasoning [open]="true" [inline]="true" [streaming]="true" /></div>',
  }),
};
export const DarkMode: Story = {
  name: 'Dark mode',
  render: (args) => ({
    props: { ...args, content: reasoning },
    template: darkModeTemplate('<ngx-decaf-chat-reasoning [open]="true" [content]="content" />', 'Reasoning').template,
  }),
  args: { content: reasoning },
};
