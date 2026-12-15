import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatToolTrackerComponent } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const meta: Meta<DcfChatToolTrackerComponent> = {
  title: 'Components/Agent/Chat Tool Tracker',
  component: DcfChatToolTrackerComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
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
  name: 'Dark mode',
  render: () => ({
    template: darkModeTemplate('<ngx-decaf-chat-tool-tracker status="shipped" />', 'Shipment tracker').template,
  }),
};
