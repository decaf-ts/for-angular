import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatSuggestedActionsComponent } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const prompts = [
  'How many orders shipped last week?',
  'Summarise the open incidents.',
  'Draft a customer follow-up email.',
  'Which invoices are overdue?',
];
const meta: Meta<DcfChatSuggestedActionsComponent> = {
  title: 'Libraries/Agent/Suggested Actions',
  component: DcfChatSuggestedActionsComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      suggestions: prompts,
      empty: true,
      title: null,
      disabled: false,
      selectEvent: fn(),
      className: '',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatSuggestedActionsComponent>;
export const Default: Story = {};
export const defaultState: Story = {};
export const customTitle: Story = { args: { title: 'Start with one of these' } };
export const conversationStarted: Story = { args: { empty: false } };
export const DarkMode: Story = {
  name: 'Dark mode',
  render: () =>
    darkModeTemplate(
      "<ngx-decaf-chat-suggested-actions [suggestions]=\"['Summarise open incidents', 'Find delayed orders']\"></ngx-decaf-chat-suggested-actions>",
      'Agent Suggested Actions Theme Colors'
    ),
};
