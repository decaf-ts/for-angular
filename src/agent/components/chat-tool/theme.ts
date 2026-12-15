import type { AgentChatToolCallState } from '../../types';

/** Tailwind class slots for the tool-call card. */
export interface IChatToolTheme {
  readonly root: string;
  readonly header: string;
  readonly icon: string;
  readonly heading: string;
  readonly name: string;
  readonly toolName: string;
  readonly status: string;
  readonly trigger: string;
  readonly triggerLabel: string;
  readonly error: string;
  readonly content: string;
  readonly pane: string;
  readonly paneTitle: string;
  readonly json: string;
  readonly state: Readonly<Record<AgentChatToolCallState, string>>;
  readonly tone: Readonly<Record<AgentChatToolCallState, string>>;
  readonly statusIcon: Readonly<Record<AgentChatToolCallState, string>>;
}

/** Tailwind theme for the tool-call card. */
export const chatToolTheme = {
  root: 'dcf-chat-tool block min-w-0 rounded-xl border bg-white p-3 text-gray-700 shadow-theme-xs dark:bg-gray-900 dark:text-gray-300',
  header: 'dcf-chat-tool__header flex min-w-0 flex-wrap items-center gap-2',
  icon: 'dcf-chat-tool__icon text-gray-500 dark:text-gray-400',
  heading: 'dcf-chat-tool__heading min-w-0 flex-1',
  name: 'dcf-chat-tool__name text-sm font-semibold text-gray-900 dark:text-white',
  toolName: 'dcf-chat-tool__tool-name ml-2 font-mono text-xs text-gray-500 dark:text-gray-400',
  status: 'dcf-chat-tool__status inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs',
  trigger:
    'dcf-chat-tool__trigger dcf-touch-target inline-flex min-h-11 items-center justify-center gap-1 rounded-lg border border-gray-300 bg-white px-2 text-sm text-gray-700 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight] dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200',
  triggerLabel: 'dcf-chat-tool__trigger-label',
  error: 'dcf-chat-tool__error mt-2 text-sm text-danger-shade dark:text-danger-tint',
  content: 'dcf-chat-tool__content mt-3 grid gap-3 border-t border-gray-200 pt-3 dark:border-gray-700',
  pane: 'dcf-chat-tool__pane min-w-0',
  paneTitle: 'dcf-chat-tool__pane-title mb-1 mt-0 text-xs font-semibold text-gray-600 dark:text-gray-300',
  json: 'dcf-chat-tool__json max-h-64 overflow-auto rounded-lg bg-gray-50 p-2 font-mono text-xs text-gray-700 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 dark:bg-gray-800 dark:text-gray-200',
  state: {
    'input-streaming': 'dcf-chat-tool--streaming border-primary-300 dark:border-primary-700',
    'input-available': 'dcf-chat-tool--available border-gray-200 dark:border-gray-700',
    'output-available': 'dcf-chat-tool--complete border-success-500 dark:border-success-500',
    'output-error': 'dcf-chat-tool--error border-danger-500 dark:border-danger-500',
    'output-denied': 'dcf-chat-tool--denied border-warning-500 dark:border-warning-500',
  },
  tone: {
    'input-streaming': 'text-primary-700 dark:text-primary-300',
    'input-available': 'text-gray-600 dark:text-gray-300',
    'output-available': 'text-success-shade dark:text-success-tint',
    'output-error': 'text-danger-shade dark:text-danger-tint',
    'output-denied': 'text-warning-shade dark:text-warning-tint',
  },
  statusIcon: {
    'input-streaming': 'loader',
    'input-available': 'loader',
    'output-available': 'check',
    'output-error': 'x',
    'output-denied': 'x',
  },
} as const satisfies IChatToolTheme;
