import type { AgentChatWorkflowStepStatus } from '../../types';

/** Tailwind slots used by the workflow status component. */
export interface IChatWorkflowStatusTheme {
  readonly root: string;
  readonly header: string;
  readonly title: string;
  readonly count: string;
  readonly list: string;
  readonly step: string;
  readonly row: string;
  readonly name: string;
  readonly chip: string;
  readonly error: string;
  readonly output: string;
  readonly summary: string;
  readonly json: string;
  readonly empty: string;
  readonly status: Readonly<Record<AgentChatWorkflowStepStatus, string>>;
}

/** Tailwind theme slots for workflow run status. */
export const chatWorkflowStatusTheme = {
  root: 'dcf-chat-workflow-status block min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white text-gray-700 shadow-theme-xs dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300',
  header:
    'dcf-chat-workflow-status__header flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-3 py-2 dark:border-gray-700 dark:bg-gray-800',
  title: 'dcf-chat-workflow-status__title m-0 flex-1 text-sm font-semibold text-gray-900 dark:text-white',
  count:
    'dcf-chat-workflow-status__count rounded-full border border-gray-200 px-2 py-0.5 text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400',
  list: 'dcf-chat-workflow-status__list m-0 list-none p-0',
  step: 'dcf-chat-workflow-status__step border-t p-3 first:border-t-0 dark:border-gray-700',
  row: 'dcf-chat-workflow-status__row flex min-w-0 items-center gap-2',
  name: 'dcf-chat-workflow-status__name min-w-0 flex-1 break-words text-sm font-medium text-gray-900 dark:text-white',
  chip: 'dcf-chat-workflow-status__chip rounded-full px-2 py-0.5 text-xs text-gray-700 dark:text-gray-300',
  error:
    'dcf-chat-workflow-status__error mt-2 rounded-lg border border-danger bg-danger-tint/20 p-2 text-sm text-danger-shade dark:text-danger-tint',
  output: 'dcf-chat-workflow-status__output mt-2 rounded-lg border border-gray-200 dark:border-gray-700',
  summary:
    'dcf-chat-workflow-status__summary min-h-6 cursor-pointer px-2 py-1 text-sm focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 dark:focus-visible:outline-primary-tint',
  json: 'dcf-chat-workflow-status__json max-h-64 overflow-auto border-t border-gray-200 bg-gray-50 p-2 text-xs dark:border-gray-700 dark:bg-gray-800',
  empty: 'dcf-chat-workflow-status__empty p-3',
  status: {
    running:
      'dcf-chat-workflow-status__running border-l-2 border-primary-500 bg-primary-50 dark:border-primary-500 dark:bg-primary-500/20',
    success:
      'dcf-chat-workflow-status__success border-l-2 border-success-500 bg-success-tint dark:border-success-500 dark:bg-success-tint',
    failed:
      'dcf-chat-workflow-status__failed border-l-2 border-danger/20 bg-danger-tint dark:border-danger/20 dark:bg-danger-tint',
    suspended:
      'dcf-chat-workflow-status__suspended border-l-2 border-warning-500 bg-warning-tint dark:border-warning-500 dark:bg-warning-tint',
    waiting:
      'dcf-chat-workflow-status__waiting border-l-2 border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-900',
  },
} as const satisfies IChatWorkflowStatusTheme;
