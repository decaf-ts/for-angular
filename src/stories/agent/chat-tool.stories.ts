import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatToolComponent } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const input = { status: 'delayed', limit: 3 };
const output = { count: 3, orders: ['ORD-2026-0114', 'ORD-2026-0117', 'ORD-2026-0121'] };
const meta: Meta<DcfChatToolComponent> = {
  title: 'Libraries/Agent/Chat Tool',
  component: DcfChatToolComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      state: {
        control: 'select',
        options: ['input-streaming', 'input-available', 'output-available', 'output-error', 'output-denied'],
      },
    },
    args: {
      name: 'queryOrders',
      title: null,
      state: 'output-available',
      toolInput: input,
      toolOutput: output,
      error: null,
      open: false,
      toggleEvent: fn(),
      className: '',
      uid: 'tool-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatToolComponent>;
export const Default: Story = {};
export const collapsed: Story = {};
export const expanded: Story = { args: { open: true } };
export const inputStreaming: Story = { args: { state: 'input-streaming', toolOutput: undefined, open: true } };
export const inputAvailable: Story = { args: { state: 'input-available', toolOutput: undefined, open: true } };
export const outputError: Story = {
  args: {
    state: 'output-error',
    toolOutput: undefined,
    error: 'The orders backend timed out after 30 seconds.',
    open: true,
  },
};
export const outputDenied: Story = {
  args: {
    state: 'output-denied',
    toolOutput: undefined,
    error: 'The user denied access to the orders backend.',
    open: true,
  },
};
export const States: Story = {
  name: 'State gallery',
  render: () => ({
    template: `<div class="grid gap-3">${['input-streaming', 'input-available', 'output-available', 'output-error', 'output-denied'].map((state) => `<ngx-decaf-chat-tool name="queryOrders" state="${state}" [toolInput]="{ status: 'delayed' }" />`).join('')}</div>`,
  }),
};
export const DarkMode: Story = {
  name: 'Dark mode',
  render: () => ({
    template: darkModeTemplate(
      '<ngx-decaf-chat-tool name="queryOrders" state="output-error" error="Service timed out" [toolInput]="{ status: \'delayed\' }" [open]="true" />',
      'Chat tool'
    ).template,
  }),
};
