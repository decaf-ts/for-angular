import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatApprovalComponent } from '@decaf-ts/for-angular/agent';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const payload = { tool: 'refundOrder', orderId: 'ORD-2026-0114', amount: '€149.00', reason: 'Item arrived damaged' };
const meta: Meta<DcfChatApprovalComponent> = {
  title: 'Components/Agent/Chat Approval',
  component: DcfChatApprovalComponent,
  ...getStoryMeta([], [], {
    args: {
      runId: 'run-approval-7',
      toolName: 'refundOrder',
      payload,
      resumeData: undefined,
      rejectReason: null,
      status: 'pending',
      disabled: false,
      className: '',
      uid: 'approval-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatApprovalComponent>;
export const Default: Story = {};
export const pending: Story = {};
export const approved: Story = { args: { status: 'approved' } };
export const rejected: Story = { args: { status: 'rejected', rejectReason: 'Refund exceeds the policy limit.' } };
export const customResumeData: Story = { args: { resumeData: { approvedAmount: '€99.00', approvedBy: 'agent-chat' } } };
export const disabled: Story = { args: { disabled: true } };
export const withoutPayload: Story = { args: { payload: undefined } };
export const DarkMode: Story = {
  name: 'Dark mode',
  render: (args) => ({
    props: args,
    template: darkModeTemplate(
      '<ngx-decaf-chat-approval runId="run-approval-7" toolName="refundOrder" [payload]="payload" />',
      'Approval'
    ).template,
  }),
};
