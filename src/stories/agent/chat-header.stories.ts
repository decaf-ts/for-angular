import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatHeaderComponent } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/** @module stories/chat-header
 * @description Agent chat header story set.
 * @summary Covers upstream default, namespace, telemetry-open, and no-actions stories, every output, and dark mode.
 */
const meta: Meta<DcfChatHeaderComponent> = {
  title: 'Libraries/Agent/Chat Header',
  component: DcfChatHeaderComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      titleKey: 'component.agent.header.title',
      titleFallback: '',
      namespaces: [],
      showHistory: true,
      showKnowledgeBase: true,
      historyOpen: false,
      knowledgeOpen: false,
      telemetryOpen: false,
      selectedKnowledgeCount: 0,
      historyToggleEvent: fn(),
      knowledgeBaseOpenEvent: fn(),
      telemetryToggleEvent: fn(),
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatHeaderComponent>;

export const Default: Story = {};
export const defaultState: Story = { name: 'Default' };
export const namespaces: Story = {
  args: {
    namespaces: ['tenant:acme', 'project:chat-demo', 'role:analyst'],
    historyOpen: false,
    selectedKnowledgeCount: 2,
  },
};
export const telemetryOpen: Story = { args: { namespaces: ['tenant:acme'], telemetryOpen: true } };
export const noActions: Story = { args: { showHistory: false, showKnowledgeBase: false, telemetryOpen: true } };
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
      '<ngx-decaf-chat-header [namespaces]="[\'tenant:acme\', \'role:analyst\']" [historyOpen]="true" [knowledgeOpen]="true" [telemetryOpen]="true" [selectedKnowledgeCount]="2" />',
      'Chat header theme colors'
    ),
};
