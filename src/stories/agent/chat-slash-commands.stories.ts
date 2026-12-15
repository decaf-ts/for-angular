import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatSlashCommandsComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatSlashCommand } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '@decaf-ts/for-angular';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/chat-slash-commands
 * @description Storybook stories for the composer slash-command list.
 */
const COMMANDS: AgentChatSlashCommand[] = [
  { name: 'summarise', description: 'Summarise the conversation' },
  { name: 'search', description: 'Search the knowledge base' },
  { name: 'draft', description: 'Draft an email from the thread' },
  { name: 'sum', aliases: ['total'], description: 'Sum a numeric column' },
];

const meta: Meta<DcfChatSlashCommandsComponent> = {
  title: 'Components/Agent/Chat Slash Commands',
  component: DcfChatSlashCommandsComponent,
  ...getStoryMeta([DcfChatSlashCommandsComponent, DcfThemeToggleButtonComponent], [], {
    args: {
      commands: COMMANDS,
      query: '',
      open: true,
      ariaLabel: '',
      className: '',
      uid: 'chat-slash-commands-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};

export default meta;
type Story = StoryObj<DcfChatSlashCommandsComponent>;

export const Default: Story = {};

// Upstream story names are kept for direct comparison with the source.
export const defaultState: Story = {};

export const filtered: Story = { args: { query: 's' } };

export const emptyResults: Story = { args: { query: 'zzz' } };

export const closed: Story = { args: { open: false } };

export const DarkMode: Story = {
  name: 'Dark mode',
  render: (args) => ({
    props: args,
    ...darkModeTemplate(
      `<ngx-decaf-chat-slash-commands
        [commands]="commands"
        [query]="query"
        [open]="open"
        [ariaLabel]="ariaLabel"
        [className]="className"
        [uid]="uid"
        [locale]="locale"
        [(refreshing)]="refreshing"
        [enableDarkMode]="enableDarkMode"
      />`,
      'Chat slash commands'
    ),
  }),
};
