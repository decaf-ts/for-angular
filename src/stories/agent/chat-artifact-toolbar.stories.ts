import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatArtifactToolbarComponent, DEFAULT_AGENT_CHAT_ARTIFACT_TOOLS } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/** @module stories/chat-artifact-toolbar @description Artifact kind toolbar stories. @summary Covers default tools, selected states, disabled and custom tool entries. */
const meta: Meta<DcfChatArtifactToolbarComponent> = {
  title: 'Libraries/Agent/Artifact Toolbar',
  component: DcfChatArtifactToolbarComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      tools: { control: 'object' },
      selected: { control: 'select', options: ['text', 'code', 'image', 'sheet', null] },
      disabled: { control: 'boolean' },
    },
    args: { tools: DEFAULT_AGENT_CHAT_ARTIFACT_TOOLS, selected: 'text', disabled: false, toolSelectedEvent: fn() },
  }),
};
export default meta;
type Story = StoryObj<DcfChatArtifactToolbarComponent>;

export const Default: Story = {};
export const allTools: Story = {};
export const codeSelected: Story = { args: { selected: 'code' } };
export const imageSelected: Story = { args: { selected: 'image' } };
export const disabled: Story = { args: { disabled: true } };
export const customTools: Story = {
  args: {
    tools: [
      { kind: 'text', labelKey: 'component.agent.artifact_toolbar.text' },
      { kind: 'code', labelKey: 'component.agent.artifact_toolbar.code', disabled: true },
      { kind: 'sheet', labelKey: 'component.agent.artifact_toolbar.sheet' },
    ],
    selected: null,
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
  render: () => darkModeTemplate('<ngx-decaf-chat-artifact-toolbar />', 'Artifact Toolbar'),
};
