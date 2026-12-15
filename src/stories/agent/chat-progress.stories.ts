import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatProgressComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatProgressEvent } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/chat-progress
 * @description Stories for the latest agent run progress state.
 * @summary Covers running, done, indeterminate, empty and dark palette states.
 */
const runningEvents: AgentChatProgressEvent[] = [
  { id: 'event-1', label: 'Reading knowledge base…', value: 2, total: 10, message: '2 of 10 documents indexed.' },
  { id: 'event-2', label: 'Reading knowledge base…', value: 7, total: 10, message: '7 of 10 documents indexed.' },
];
const doneEvents: AgentChatProgressEvent[] = [
  ...runningEvents,
  {
    id: 'event-3',
    label: 'Knowledge base ready',
    value: 10,
    total: 10,
    done: true,
    message: 'The assistant can now answer from all 10 documents.',
  },
];

const meta: Meta<DcfChatProgressComponent> = {
  title: 'Components/Agent/Progress',
  component: DcfChatProgressComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], { args: { events: runningEvents } }),
};
export default meta;
type Story = StoryObj<DcfChatProgressComponent>;

export const Default: Story = {};
export const running: Story = {};
export const done: Story = { args: { events: doneEvents } };
export const indeterminate: Story = {
  args: {
    events: [{ id: 'event-spinner', label: 'Thinking…', message: 'The agent is still working on your request.' }],
  },
};
export const empty: Story = { args: { events: [] } };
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
      "<ngx-decaf-chat-progress [events]=\"[{ id: 'dark-event', label: 'Building answer', value: 7, total: 10 }]\"></ngx-decaf-chat-progress>",
      'Agent Progress Theme Colors'
    ),
};
