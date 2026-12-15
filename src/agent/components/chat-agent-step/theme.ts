import type { AgentChatAgentStepStatus } from '../../types';

/** Tailwind class slots rendered by the agent-step component. */
export interface IChatAgentStepTheme {
  readonly root: string;
  readonly header: string;
  readonly icon: string;
  readonly busyIcon: string;
  readonly heading: string;
  readonly name: string;
  readonly id: string;
  readonly chip: string;
  readonly error: string;
  readonly panes: string;
  readonly pane: string;
  readonly summary: string;
  readonly json: string;
  readonly status: Readonly<Record<AgentChatAgentStepStatus, string>>;
}

/** Tailwind theme slots for one agent workflow step. */
export const chatAgentStepTheme = {
  root: 'dcf-chat-agent-step block min-w-0 rounded-xl p-3 text-gray-700 dark:text-gray-300',
  header: 'dcf-chat-agent-step__header flex items-center gap-2',
  icon: 'dcf-chat-agent-step__icon flex h-6 w-6 shrink-0 items-center justify-center text-gray-500 dark:text-gray-400',
  busyIcon: 'dcf-chat-agent-step__icon--busy',
  heading: 'dcf-chat-agent-step__heading flex min-w-0 flex-1 flex-col',
  name: 'dcf-chat-agent-step__name text-sm font-semibold text-gray-900 dark:text-white',
  id: 'dcf-chat-agent-step__id font-mono text-xs text-gray-500 dark:text-gray-400',
  chip: 'dcf-chat-agent-step__chip rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-xs text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300',
  error:
    'dcf-chat-agent-step__error mt-2 rounded-lg border border-danger/20 bg-danger-tint p-2 text-sm text-danger-shade dark:text-danger-tint',
  panes: 'dcf-chat-agent-step__panes mt-2 flex flex-col gap-2',
  pane: 'dcf-chat-agent-step__pane min-w-0 rounded-lg border border-gray-200 dark:border-gray-700',
  summary:
    'dcf-chat-agent-step__summary min-h-6 cursor-pointer px-2 py-1 text-sm font-medium focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 dark:focus-visible:outline-primary-tint',
  json: 'dcf-chat-agent-step__json max-h-64 overflow-auto border-t border-gray-200 bg-gray-50 p-2 text-xs dark:border-gray-700 dark:bg-gray-800',
  status: {
    running:
      'dcf-chat-agent-step__status--running border border-primary-500 bg-primary-50 dark:border-primary-700 dark:bg-primary-500/[0.12]',
    success: 'dcf-chat-agent-step__status--success border border-success-500 bg-success-tint dark:bg-success-tint',
    failed: 'dcf-chat-agent-step__status--failed border border-danger/20 bg-danger-tint dark:bg-danger-tint',
    suspended: 'dcf-chat-agent-step__status--suspended border border-warning-500 bg-warning-tint dark:bg-warning-tint',
    waiting:
      'dcf-chat-agent-step__status--waiting border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900',
  },
} as const satisfies IChatAgentStepTheme;
