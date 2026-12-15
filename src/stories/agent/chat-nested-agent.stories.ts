import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatNestedAgentComponent } from '@decaf-ts/for-angular/agent';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const meta: Meta<DcfChatNestedAgentComponent> = {
  title: 'Components/Agent/Chat Nested Agent',
  component: DcfChatNestedAgentComponent,
  ...getStoryMeta([], [], {
    args: {
      name: 'Refund sub-agent',
      runId: 'run-nested-42',
      depth: 1,
      ancestry: ['supervisor', 'refunds'],
      text: 'I checked the refund policy and two orders qualify for an automatic refund.',
      streaming: false,
      status: 'success',
      toolErrors: [],
      className: '',
      uid: 'nested-agent-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatNestedAgentComponent>;
export const Default: Story = {};
export const succeeded: Story = {};
export const streaming: Story = {
  args: { status: 'running', streaming: true, text: 'I checked the refund policy and two orders' },
};
export const withToolErrors: Story = {
  args: {
    status: 'failed',
    toolErrors: [
      { id: 'error-1', toolName: 'refundOrders', message: 'The payments service rejected the refund request.' },
      { id: 'error-2', toolName: 'notifyCustomer', message: 'The notification queue is unavailable.' },
    ],
  },
};
export const deeplyNested: Story = {
  args: {
    name: 'Policy verifier',
    runId: 'run-nested-57',
    depth: 4,
    ancestry: ['supervisor', 'refunds', 'policy', 'verify'],
    text: 'The refund falls inside the 30-day window.',
  },
};
export const DarkMode: Story = {
  name: 'Dark mode',
  render: (args) => ({
    props: args,
    template: darkModeTemplate(
      '<ngx-decaf-chat-nested-agent name="Refund sub-agent" status="running" text="Checking refund eligibility" [streaming]="true" />',
      'Nested agent'
    ).template,
  }),
};
