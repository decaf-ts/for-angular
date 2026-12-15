import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import {
  HarnessBlockInspector,
  type AgentProfileView,
  type WorkflowBlock,
} from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { agentProfileView } from '../../harness-ui/testing/harness-fixtures';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/harness-block-inspector
 * @description Storybook stories for `HarnessBlockInspector` (`ngx-decaf-harness-block-inspector`).
 * @summary Covers the empty inspector, the `llm` block with prompt/model/routing/execution fields,
 * the `agent` block with agent selection, `command`, `branch`, `human` and `notify` blocks, a
 * gallery of all nine block kinds, the `change` and `remove` outputs, and the closing `Dark mode`
 * story.
 */

const AGENTS: AgentProfileView[] = [
  agentProfileView({ id: 'agent-1', name: 'Orchestrator' }),
  agentProfileView({ id: 'agent-2', name: 'Reviewer' }),
];

const LLM_BLOCK: WorkflowBlock = {
  id: 'llm-summarise',
  kind: 'llm',
  label: 'Summarise findings',
  prompt: 'Summarise the workspace inspection into three bullets.',
  model: 'deepseek-chat',
  cheapModel: 'deepseek-mini',
  fallbackModel: 'deepseek-chat',
  config: {
    maxOutputTokens: 512,
    exit: 'always',
    cap: '3 calls',
    tools: ['search', 'readFile'],
    runner: 'local',
    persona: 'analyst',
  },
};

const AGENT_BLOCK: WorkflowBlock = {
  id: 'agent-review',
  kind: 'agent',
  label: 'Review changes',
  prompt: 'Review the diff and list regressions.',
  model: 'deepseek-chat',
  agentId: 'agent-2',
  config: { maxOutputTokens: 1024, tools: ['readFile'] },
};

const KINDS: WorkflowBlock[] = [
  { id: 'trigger-1', kind: 'trigger', label: 'On webhook' },
  LLM_BLOCK,
  AGENT_BLOCK,
  { id: 'human-1', kind: 'human', label: 'Approve release', options: ['Approve', 'Reject'] },
  { id: 'command-1', kind: 'command', label: 'Run tests', command: 'npm test' },
  { id: 'branch-1', kind: 'branch', label: 'Check score', condition: 'result.score > 0.8' },
  { id: 'parallel-1', kind: 'parallel', label: 'Run branches together' },
  { id: 'merge-1', kind: 'merge', label: 'Join branches' },
  { id: 'notify-1', kind: 'notify', label: 'Notify team', message: 'Deployment finished.' },
];

const meta: Meta<HarnessBlockInspector> = {
  title: 'Components/Harness/Block Inspector',
  component: HarnessBlockInspector,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      block: { control: false },
      agents: { control: false },
    },
    args: {
      block: LLM_BLOCK,
      agents: AGENTS,
      change: fn(),
      remove: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessBlockInspector>;

export const Default: Story = {};

export const Empty: Story = {
  name: 'Empty',
  args: { block: undefined },
};

export const AgentBlock: Story = {
  name: 'Agent block',
  args: { block: AGENT_BLOCK },
};

export const CommandBlock: Story = {
  name: 'Command block',
  args: { block: { id: 'command-1', kind: 'command', label: 'Run tests', command: 'npm test' } },
};

export const BranchBlock: Story = {
  name: 'Branch block',
  args: { block: { id: 'branch-1', kind: 'branch', label: 'Check score', condition: 'result.score > 0.8' } },
};

export const HumanBlock: Story = {
  name: 'Human block',
  args: { block: { id: 'human-1', kind: 'human', label: 'Approve release', options: ['Approve', 'Reject'] } },
};

export const NotifyBlock: Story = {
  name: 'Notify block',
  args: { block: { id: 'notify-1', kind: 'notify', label: 'Notify team', message: 'Deployment finished.' } },
};

export const BlockKinds: Story = {
  name: 'Block kinds',
  render: () => ({
    props: { blocks: KINDS, agents: AGENTS },
    template: `
      <div class="grid gap-4 md:grid-cols-3">
        @for (block of blocks; track block.id) {
          <div class="rounded-xl border border-dashed border-gray-300 p-3 dark:border-gray-700">
            <ngx-decaf-harness-block-inspector [block]="block" [agents]="agents"></ngx-decaf-harness-block-inspector>
          </div>
        }
      </div>
    `,
  }),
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
  render: (args) => ({
    props: args,
    template: darkModeTemplate(
      '<div class="max-w-sm"><ngx-decaf-harness-block-inspector [block]="block" [agents]="agents"></ngx-decaf-harness-block-inspector></div>',
      'Block Inspector Theme Colors'
    ).template,
  }),
};
