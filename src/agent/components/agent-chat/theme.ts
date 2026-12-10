export interface IAgentChatTheme {
  readonly root: string;
  readonly banner: string;
  readonly body: string;
  readonly history: string;
  readonly main: string;
  readonly empty: string;
  readonly message: string;
  readonly userMessage: string;
  readonly assistantMessage: string;
  readonly errorMessage: string;
  readonly systemMessage: string;
  readonly messageContent: string;
  readonly typing: string;
  readonly telemetry: string;
  readonly structured: string;
  readonly composer: string;
  readonly composerSelectors: string;
}

export const agentChatTheme = {
  root: 'dcf-agent-chat flex h-full min-h-0 min-w-0 flex-col gap-2 rounded-xl border border-gray-200 bg-white p-3 text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100',
  banner:
    'dcf-agent-chat__banner dcf-agent-chat__banner--error rounded-lg border border-danger-600 bg-danger-50 px-3 py-2 text-sm text-danger-800 dark:border-danger-400 dark:bg-danger-950 dark:text-danger-100',
  body: 'dcf-agent-chat__body grid min-h-0 min-w-0 flex-1 grid-cols-1 gap-3 min-[901px]:grid-cols-[minmax(12rem,0.28fr)_minmax(0,1fr)]',
  history:
    'dcf-agent-chat__history min-h-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800',
  main: 'dcf-agent-chat__main flex min-h-0 min-w-0 flex-col gap-2',
  empty: 'dcf-agent-chat__empty',
  message: 'dcf-agent-chat__message flex min-w-0 max-w-[88%] flex-col gap-1 self-start max-[600px]:max-w-[96%]',
  userMessage: 'dcf-agent-chat__message--user self-end',
  assistantMessage: 'dcf-agent-chat__message--assistant',
  errorMessage: 'dcf-agent-chat__message--error max-w-full',
  systemMessage: 'dcf-agent-chat__message--system opacity-80',
  messageContent: 'dcf-agent-chat__message-content min-w-0',
  typing: 'dcf-agent-chat__typing self-start',
  telemetry: 'dcf-agent-chat__telemetry shrink-0',
  structured:
    'dcf-agent-chat__structured max-h-80 shrink-0 overflow-auto rounded-lg border border-gray-200 bg-gray-50 p-2 dark:border-gray-700 dark:bg-gray-800',
  composer: 'dcf-agent-chat__composer flex flex-col gap-2 border-t border-gray-200 pt-2 dark:border-gray-700',
  composerSelectors: 'dcf-agent-chat__composer-selectors flex flex-wrap items-center gap-2',
} as const satisfies IAgentChatTheme;
