import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatSuggestedActionsComponent } from '@decaf-ts/for-angular/agent';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const prompts = [
  'How many orders shipped last week?',
  'Summarise the open incidents.',
  'Draft a customer follow-up email.',
  'Which invoices are overdue?',
];
const meta: Meta<DcfChatSuggestedActionsComponent> = {
  title: 'Libraries/Agent/Suggested Actions',
  component: DcfChatSuggestedActionsComponent,
  ...getStoryMeta([], [], {
    parameters: { dcfFrame: 'default' },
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
  ...darkStory(
    "<ngx-decaf-chat-suggested-actions [suggestions]=\"['Summarise open incidents', 'Find delayed orders']\"></ngx-decaf-chat-suggested-actions>"
  ),
  name: 'Dark mode',
};
