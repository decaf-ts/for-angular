import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatWorkflowStatusComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatWorkflowStep } from '@decaf-ts/for-angular/agent';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const steps: AgentChatWorkflowStep[] = [
  { id: 'step-fetch', name: 'Fetch open orders', status: 'success', output: { count: 12 } },
  { id: 'step-notify', name: 'Notify customers', status: 'running', output: { queued: 3 } },
  { id: 'step-approve', name: 'Approve refunds', status: 'suspended' },
  { id: 'step-report', name: 'Write summary', status: 'waiting' },
];
const failedSteps: AgentChatWorkflowStep[] = [
  { id: 'step-fetch', name: 'Fetch open orders', status: 'success', output: { count: 12 } },
  {
    id: 'step-classify',
    name: 'Classify delays',
    status: 'failed',
    error: 'The classification model returned malformed JSON.',
  },
];
const meta: Meta<DcfChatWorkflowStatusComponent> = {
  title: 'Components/Agent/Chat Workflow Status',
  component: DcfChatWorkflowStatusComponent,
  ...getStoryMeta([], [], {
    args: {
      steps,
      title: null,
      className: '',
      uid: 'workflow-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatWorkflowStatusComponent>;
export const Default: Story = {};
export const defaultState: Story = { name: 'Default' };
export const failed: Story = { args: { steps: failedSteps, title: 'Delayed order triage' } };
export const empty: Story = { args: { steps: [], title: null } };
export const DarkMode: Story = {
  name: 'Dark mode',
  render: (args) => ({
    props: args,
    template: darkModeTemplate('<ngx-decaf-chat-workflow-status [steps]="steps" />', 'Workflow status').template,
  }),
};
