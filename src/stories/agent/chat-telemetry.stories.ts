import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatTelemetryComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatRoundtripTelemetry } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const rows: AgentChatRoundtripTelemetry[] = [
  {
    runId: 'run-2026-10-25-001',
    status: 'succeeded',
    startedAt: '2026-10-25T10:00:00.000Z',
    finishedAt: '2026-10-25T10:00:02.450Z',
    durationMs: 2450,
    nodeCount: 6,
    completedNodeCount: 6,
    functionId: 'agent.chat.reply',
    traceId: 'trace-001',
    runtimeContext: { model: 'gpt-5-mini', sessionId: 'agent-chat' },
    promptTokens: 1240,
    completionTokens: 320,
    totalTokens: 1560,
  },
  {
    runId: 'run-2026-10-25-002',
    status: 'failed',
    durationMs: 840,
    nodeCount: 3,
    completedNodeCount: 1,
    error: { name: 'ToolError', message: 'The orders backend timed out.' },
  },
  {
    runId: 'run-2026-10-25-003',
    status: 'running',
    nodeCount: 4,
    completedNodeCount: 2,
    replayed: true,
    promptTokens: 640,
  },
];
const meta: Meta<DcfChatTelemetryComponent> = {
  title: 'Libraries/Agent/Chat Telemetry',
  component: DcfChatTelemetryComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      roundtrips: rows,
      open: false,
      title: null,
      toggleEvent: fn(),
      className: '',
      uid: 'telemetry-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatTelemetryComponent>;
export const Default: Story = {};
export const collapsed: Story = {};
export const expanded: Story = { args: { open: true } };
export const singleRun: Story = { args: { open: true, roundtrips: rows.slice(0, 1), title: 'Refund run' } };
export const empty: Story = { args: { open: true, roundtrips: [] } };
export const DarkMode: Story = {
  name: 'Dark mode',
  render: (args) => ({
    props: { ...args, rows },
    template: darkModeTemplate('<ngx-decaf-chat-telemetry [roundtrips]="rows" [open]="true" />', 'Chat telemetry')
      .template,
  }),
  args: { roundtrips: rows },
};
