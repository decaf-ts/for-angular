import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatNotificationComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatNotification } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/** @module stories/chat-notification
 * @description Agent notification stack stories.
 * @summary Covers severity variants, stacked and single notifications, auto-dismiss, non-dismissible state, and dark mode.
 */
const STACK: AgentChatNotification[] = [
  {
    id: 'rate-limit',
    severity: 'warning',
    title: 'Slow down',
    message: 'You have reached the rate limit. Retry in a few seconds.',
    autoDismissMs: 0,
  },
  {
    id: 'stream-error',
    severity: 'error',
    message: 'The response stream ended unexpectedly.',
    autoDismissMs: 0,
    actionLabel: 'Retry',
  },
];
const meta: Meta<DcfChatNotificationComponent> = {
  title: 'Libraries/Agent/Chat Notification',
  component: DcfChatNotificationComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: { notifications: STACK, autoDismissMs: 0, dismissible: true, dismissedEvent: fn(), actionEvent: fn() },
    argTypes: {
      notifications: { control: 'object' },
      autoDismissMs: { control: 'number' },
      dismissible: { control: 'boolean' },
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatNotificationComponent>;

export const Default: Story = {};
export const stacked: Story = {};
export const singleInfo: Story = {
  args: {
    notifications: [{ id: 'info', severity: 'info', message: 'Structured output mode is active.', autoDismissMs: 0 }],
  },
};
export const success: Story = {
  args: {
    notifications: [
      {
        id: 'saved',
        severity: 'success',
        title: 'Artifact saved',
        message: 'Version 4 is now available in the artifact panel.',
        autoDismissMs: 0,
      },
    ],
  },
};
export const autoDismiss: Story = {
  args: {
    autoDismissMs: 4000,
    notifications: [{ id: 'auto', severity: 'info', message: 'This notification dismisses after four seconds.' }],
  },
};
export const nonDismissible: Story = {
  args: {
    dismissible: false,
    notifications: [
      { id: 'fixed', severity: 'warning', message: 'Streaming is temporarily unavailable.', autoDismissMs: 0 },
    ],
  },
};
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [
    (Story) => {
      const root = document.documentElement;
      root.classList.add('dcf-palette-dark');
      root.style.colorScheme = 'dark';
      localStorage.setItem('dcf-color-scheme', 'dark');
      return Story();
    },
  ],
  render: () =>
    darkModeTemplate(
      `<ngx-decaf-chat-notification [notifications]="[{id: 'dark-info', severity: 'info', title: 'Ready', message: 'Ready for a response.', autoDismissMs: 0}, {id: 'dark-error', severity: 'error', message: 'Connection interrupted.', autoDismissMs: 0}]" />`,
      'Chat notification theme colors'
    ),
};
