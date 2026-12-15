import type { AgentChatWorkflowStepStatus } from '../../types';

/** Tailwind slots for the nested agent transcript block. */
export interface IChatNestedAgentTheme {
  readonly root: string;
  readonly header: string;
  readonly icon: string;
  readonly heading: string;
  readonly name: string;
  readonly run: string;
  readonly ancestry: string;
  readonly chip: string;
  readonly statusIcon: string;
  readonly text: string;
  readonly streaming: string;
  readonly caret: string;
  readonly errors: string;
  readonly error: string;
  readonly errorTool: string;
  readonly errorMessage: string;
  readonly status: Readonly<Record<AgentChatWorkflowStepStatus, string>>;
  readonly depth: Readonly<Record<0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8, string>>;
}

/** Tailwind theme slots for nested agents. */
export const chatNestedAgentTheme = {
  root: 'dcf-chat-nested-agent block min-w-0 rounded-xl p-3 text-gray-700 dark:text-gray-300',
  header: 'dcf-chat-nested-agent__header flex min-w-0 items-center gap-2',
  icon: 'dcf-chat-nested-agent__icon flex h-6 w-6 shrink-0 items-center justify-center text-gray-500 dark:text-gray-400',
  heading: 'dcf-chat-nested-agent__heading flex min-w-0 flex-1 flex-col',
  name: 'dcf-chat-nested-agent__name text-sm font-semibold text-gray-900 dark:text-white',
  run: 'dcf-chat-nested-agent__run font-mono text-xs text-gray-500 dark:text-gray-400',
  ancestry: 'dcf-chat-nested-agent__ancestry max-w-40 truncate text-xs text-gray-500 dark:text-gray-400',
  chip: 'dcf-chat-nested-agent__chip rounded-full px-2 py-0.5 text-xs',
  statusIcon:
    'dcf-chat-nested-agent__status-icon flex h-6 w-6 items-center justify-center text-gray-500 dark:text-gray-400',
  text: 'dcf-chat-nested-agent__text my-2 whitespace-pre-wrap break-words text-sm',
  streaming: 'dcf-chat-nested-agent__text--streaming',
  caret:
    'dcf-chat-nested-agent__caret ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-primary-500 motion-reduce:animate-none',
  errors: 'dcf-chat-nested-agent__errors flex flex-col gap-1',
  error:
    'dcf-chat-nested-agent__error flex items-start gap-2 rounded-lg border border-danger/20 bg-danger-tint p-2 text-sm text-danger-shade dark:text-danger-tint',
  errorTool: 'dcf-chat-nested-agent__error-tool shrink-0 font-mono font-semibold',
  errorMessage: 'dcf-chat-nested-agent__error-message break-words',
  status: {
    running: 'border border-primary-500 bg-primary-50 dark:border-primary-700 dark:bg-primary-500/20',
    success: 'border border-success-500 bg-success-tint dark:border-success-500 dark:bg-success-tint',
    failed: 'border border-danger/20 bg-danger-tint dark:border-danger/20 dark:bg-danger-tint',
    suspended: 'border border-warning-500 bg-warning-tint dark:border-warning-500 dark:bg-warning-tint',
    waiting: 'border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900',
  },
  depth: {
    0: 'pl-0',
    1: 'pl-4',
    2: 'pl-8',
    3: 'pl-12',
    4: 'pl-16',
    5: 'pl-20',
    6: 'pl-24',
    7: 'pl-28',
    8: 'pl-32',
  },
} as const satisfies IChatNestedAgentTheme;
