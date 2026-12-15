import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatAgentStepComponent } from '@decaf-ts/for-angular/agent';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const meta: Meta<DcfChatAgentStepComponent> = {
  title: 'Components/Agent/Chat Agent Step',
  component: DcfChatAgentStepComponent,
  ...getStoryMeta([], [], {
    args: {
      name: 'Research agent',
      agentId: 'agent-research',
      status: 'success',
      stepInput: { question: 'Which orders are delayed?' },
      stepOutput: { answer: '3 orders are delayed.' },
      error: null,
      className: '',
      uid: 'agent-step-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatAgentStepComponent>;

export const Default: Story = {};
export const succeeded: Story = {};
export const running: Story = { args: { status: 'running', stepOutput: undefined } };
export const failed: Story = {
  args: { status: 'failed', stepOutput: undefined, error: 'The research agent could not reach the orders service.' },
};
export const suspended: Story = { args: { status: 'suspended', stepOutput: undefined } };
export const waiting: Story = { args: { status: 'waiting', stepInput: undefined, stepOutput: undefined } };
export const Statuses: Story = {
  name: 'Status variants',
  render: (args) => ({
    props: args,
    template: `<div class="grid gap-3">${['running', 'success', 'failed', 'suspended', 'waiting'].map((status) => `<ngx-decaf-chat-agent-step name="Research agent" status="${status}" />`).join('')}</div>`,
  }),
};
export const DarkMode: Story = {
  name: 'Dark mode',
  render: (args) => ({
    props: args,
    template: darkModeTemplate('<ngx-decaf-chat-agent-step name="Research agent" status="running" />', 'Agent step')
      .template,
  }),
};
