import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatToolOrdersComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatOrder } from '@decaf-ts/for-angular/agent';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const orders: AgentChatOrder[] = [
  { id: 'ORD-2026-0114', name: 'Studio Monitor Headphones', date: '2026-10-02', icon: 'receipt', status: 'delayed' },
  { id: 'ORD-2026-0117', name: 'Mechanical Keyboard — TKL', date: '2026-10-05', icon: 'box', status: 'in transit' },
  { id: 'ORD-2026-0121', name: 'USB-C Docking Station', date: '2026-10-09', icon: 'box', status: 'delivered' },
];

const meta: Meta<DcfChatToolOrdersComponent> = {
  title: 'Libraries/Agent/Chat Tool Orders',
  component: DcfChatToolOrdersComponent,
  ...getStoryMeta([], [], {
    parameters: { dcfFrame: 'default' },
    args: {
      orders,
      title: null,
      className: '',
      uid: 'tool-orders-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
      orderSelectEvent: fn(),
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatToolOrdersComponent>;

export const Default: Story = {};
export const defaultState: Story = { name: 'Default', args: { orders, title: null } };
export const customTitle: Story = { args: { orders: orders.slice(0, 2), title: 'Delayed orders' } };
export const empty: Story = { args: { orders: [], title: null } };
export const DarkMode: Story = {
  ...darkStory(`<ngx-decaf-chat-tool-orders [orders]="orders" />`, (args) => args),
  name: 'Dark mode',
  args: { orders },
};
