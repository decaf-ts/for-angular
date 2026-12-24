import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatMessageComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatMessagePart } from '@decaf-ts/for-angular/agent';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const parts: AgentChatMessagePart[] = [
  { kind: 'text', id: 'part-text', text: 'I checked the order pipeline and reproduced the delay.' },
  {
    kind: 'tool',
    id: 'part-tool',
    name: 'queryOrders',
    status: 'succeeded',
    input: { status: 'delayed', limit: 3 },
    output: { count: 3 },
  },
  {
    kind: 'reasoning',
    id: 'part-reasoning',
    title: 'Why this query',
    open: true,
    content: 'Filtered by status and sorted by creation date.',
  },
  {
    kind: 'code',
    id: 'part-code',
    filename: 'query.ts',
    language: 'ts',
    code: 'const delayed = await orders.limit(3);',
  },
  {
    kind: 'attachment',
    id: 'part-attachment',
    attachment: { id: 'att-1', name: 'orders.csv', mime: 'text/csv', size: 2048 },
  },
];
const meta: Meta<DcfChatMessageComponent> = {
  title: 'Libraries/Agent/Message',
  component: DcfChatMessageComponent,
  ...getStoryMeta([], [], {
    parameters: { dcfFrame: 'default' },
    argTypes: {
      parts: { control: false },
      attachments: { control: false },
      actions: { control: false },
      role: { control: 'select', options: ['user', 'assistant', 'system', 'error'] },
    },
    args: {
      role: 'assistant',
      content: 'The quarterly revenue grew 12%, driven mostly by the EMEA segment.',
      createdAt: '2026-10-25T10:00:04.000Z',
      attachments: [],
      parts: [],
      actions: [],
      streaming: false,
      pending: false,
      avatar: 'default',
      avatarIcon: null,
      roleLabel: null,
      className: '',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatMessageComponent>;
export const Default: Story = {};
export const assistant: Story = {};
export const user: Story = { args: { role: 'user', content: 'How many orders shipped this week?' } };
export const streaming: Story = {
  args: { content: 'The quarterly revenue grew 12%', streaming: true, createdAt: null },
};
export const withNestedParts: Story = { args: { content: '', parts } };
export const withAttachments: Story = {
  args: {
    role: 'user',
    content: 'Please summarize the attached purchase orders.',
    attachments: [
      { id: 'att-1', name: 'orders.csv', mime: 'text/csv', size: 2048 },
      { id: 'att-2', name: 'invoice.pdf', mime: 'application/pdf', size: 120033 },
    ],
  },
};
export const system: Story = {
  args: { role: 'system', content: 'The conversation was restored from a previous session.', createdAt: null },
};
export const error: Story = {
  args: { role: 'error', content: 'The agent backend is not reachable. Reconnect and try again.', createdAt: null },
};
export const pending: Story = { args: { content: '', pending: true, createdAt: null } };
export const DarkMode: Story = {
  ...darkStory(
    '<ngx-decaf-chat-message role="assistant" content="A response rendered with the dark palette."></ngx-decaf-chat-message>'
  ),
  name: 'Dark mode',
};
