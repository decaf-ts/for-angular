import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatToolTrackerComponent } from '@decaf-ts/for-angular/agent';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const meta: Meta<DcfChatToolTrackerComponent> = {
  title: 'Libraries/Agent/Chat Tool Tracker',
  component: DcfChatToolTrackerComponent,
  ...getStoryMeta([], [], {
    parameters: { dcfFrame: 'default' },
    argTypes: {
      status: { control: 'select', options: ['ordered', 'shipped', 'delivered', 'cancelled'] },
      progress: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    },
    args: {
      status: 'shipped',
      progress: null,
      label: null,
      description: null,
      className: '',
      uid: 'tracker-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatToolTrackerComponent>;
export const Default: Story = {};
export const ordered: Story = { args: { status: 'ordered' } };
export const shipped: Story = {};
export const delivered: Story = { args: { status: 'delivered' } };
export const cancelled: Story = { args: { status: 'cancelled' } };
export const customProgress: Story = {
  args: {
    progress: 88,
    label: '88% · Arriving tomorrow',
    description: 'The parcel reached the local distribution centre.',
  },
};
export const Statuses: Story = {
  name: 'Status gallery',
  render: () => ({
    template: `<div class="grid gap-4">${['ordered', 'shipped', 'delivered', 'cancelled'].map((status) => `<ngx-decaf-chat-tool-tracker status="${status}" />`).join('')}</div>`,
  }),
};
export const DarkMode: Story = {
  ...darkStory('<ngx-decaf-chat-tool-tracker status="shipped" />'),
  name: 'Dark mode',
};
