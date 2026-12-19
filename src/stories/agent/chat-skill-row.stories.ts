import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatSkillRowComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatToolPartStatus } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const INSTRUCTIONS = [
  '## Release summary',
  '',
  '1. Read the diff for the current branch.',
  '2. Group the changes by package.',
  '3. Report breaking changes first.',
].join('\n');

/**
 * @module stories/agent/chat-skill-row
 * @description Storybook stories for `DcfChatSkillRowComponent` in the standard meta pattern.
 * @summary Covers the collapsed disclosure, the expanded instructions disclosure, the failed
 * state with its error summary, every tool status in the `Statuses` gallery, the output-less
 * non-expandable row, long content, the `toggleEvent` output wired with `fn()` and the closing
 * `Dark mode` story — it enters in dark and carries the in-canvas theme toggle.
 */
const meta: Meta<DcfChatSkillRowComponent> = {
  title: 'Libraries/Agent/Chat Skill Row',
  component: DcfChatSkillRowComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      status: {
        control: 'select',
        options: ['queued', 'running', 'succeeded', 'failed'] as AgentChatToolPartStatus[],
      },
      toolInput: { control: 'object' },
      toolOutput: { control: 'object' },
      error: { control: 'text' },
      open: { control: 'boolean' },
    },
    args: {
      name: 'skill',
      status: 'succeeded',
      toolInput: { name: 'summarize-release' },
      toolOutput: INSTRUCTIONS,
      error: null,
      open: false,
      toggleEvent: fn(),
      className: '',
      uid: 'chat-skill-row-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatSkillRowComponent>;

export const Default: Story = {};

export const Statuses: Story = {
  name: 'Statuses',
  render: () => ({
    props: {
      toolInput: { name: 'review-changes' },
      toolOutput: 'Check the changed files for regressions before merging.',
    },
    template: `
      <div class="max-w-2xl space-y-3">
        <ngx-decaf-chat-skill-row status="queued" name="skill" [toolInput]="toolInput" [toolOutput]="toolOutput" />
        <ngx-decaf-chat-skill-row status="running" name="skill" [toolInput]="toolInput" [toolOutput]="toolOutput" />
        <ngx-decaf-chat-skill-row status="succeeded" name="skill" [toolInput]="toolInput" [toolOutput]="toolOutput" />
        <ngx-decaf-chat-skill-row status="failed" name="skill" [toolInput]="toolInput" [toolOutput]="toolOutput" error="Skill timeout after 30s" />
      </div>
    `,
  }),
};

export const Expanded: Story = {
  name: 'Expanded',
  args: { open: true },
};

export const Error: Story = {
  name: 'Error',
  args: {
    status: 'failed',
    error: 'Skill execution failed: timeout after 30s\nAdditional detail below the first line.',
    toolOutput: null,
  },
};

export const NoOutput: Story = {
  name: 'No output',
  args: {
    status: 'succeeded',
    toolInput: null,
    toolOutput: null,
  },
};

export const LongContent: Story = {
  name: 'Long content',
  args: {
    toolInput: {
      name: 'summarize-release-notes-and-breaking-changes-across-every-published-package',
    },
    open: true,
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
  render: () => ({
    props: {
      instructions: INSTRUCTIONS,
      errorText: 'Skill execution failed: timeout after 30s',
    },
    ...darkModeTemplate(
      `
      <div class="max-w-2xl space-y-3">
        <ngx-decaf-chat-skill-row status="succeeded" [toolInput]="{ name: 'summarize-release' }" [toolOutput]="instructions" />
        <ngx-decaf-chat-skill-row status="failed" [toolInput]="{ name: 'review-changes' }" [toolOutput]="instructions" [error]="errorText" />
        <ngx-decaf-chat-skill-row status="running" [toolInput]="{ name: 'review-changes' }" [toolOutput]="instructions" [open]="true" />
      </div>
      `,
      'Chat Skill Row Theme Colors'
    ),
  }),
};
