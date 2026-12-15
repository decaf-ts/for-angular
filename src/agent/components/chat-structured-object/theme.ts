export interface IChatStructuredObjectTheme {
  readonly root: string;
  readonly header: string;
  readonly title: string;
  readonly stateLabel: string;
  readonly empty: string;
  readonly emptyIcon: string;
  readonly emptyTitle: string;
  readonly emptyMessage: string;
  readonly emptyLine: string;
  readonly raw: string;
  readonly rows: string;
  readonly row: string;
  readonly key: string;
  readonly value: string;
  readonly waiting: string;
  readonly history: string;
  readonly historyTitle: string;
  readonly historyList: string;
  readonly historyItem: string;
  readonly historyButton: string;
  readonly historyRun: string;
  readonly historySummary: string;
  readonly historyTime: string;
  readonly state: {
    readonly ghost: string;
    readonly stateLabelGhost: string;
    readonly rowsGhost: string;
    readonly committed: string;
    readonly container: string;
  };
}

export const chatStructuredObjectTheme = {
  root: 'dcf-chat-structured-object overflow-hidden rounded-lg border border-neutral-200 bg-white text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100',
  header:
    'dcf-chat-structured-object__header flex items-center gap-2 border-b border-neutral-200 px-3 py-2 dark:border-neutral-700',
  title: 'dcf-chat-structured-object__title m-0 text-sm font-semibold',
  stateLabel:
    'dcf-chat-structured-object__state ml-auto inline-flex items-center gap-1 rounded-full border border-neutral-300 px-2 py-1 text-[0.68rem] uppercase tracking-wide text-neutral-500 dark:border-neutral-700 dark:text-neutral-400',
  empty: 'dcf-chat-structured-object__empty flex items-start gap-2 p-3 text-neutral-500 dark:text-neutral-400',
  emptyIcon: 'dcf-chat-structured-object__empty-icon shrink-0 text-primary-600 dark:text-primary-400',
  emptyTitle:
    'dcf-chat-structured-object__empty-title m-0 text-sm font-semibold text-neutral-900 dark:text-neutral-100',
  emptyMessage: 'dcf-chat-structured-object__empty-message m-0 text-xs leading-5',
  emptyLine: 'dcf-chat-structured-object__empty-line m-0 p-3 text-xs text-neutral-500 dark:text-neutral-400',
  raw: 'dcf-chat-structured-object__raw block p-2',
  rows: 'dcf-chat-structured-object__rows m-0 max-h-96 list-none overflow-auto py-1',
  row: 'dcf-chat-structured-object__row flex items-baseline gap-2 px-3 py-1 text-xs leading-5',
  key: 'dcf-chat-structured-object__key min-w-24 flex-none overflow-wrap-anywhere font-mono text-neutral-500 dark:text-neutral-400',
  value: 'dcf-chat-structured-object__value min-w-0 flex-1 overflow-wrap-anywhere font-mono',
  waiting: 'dcf-chat-structured-object__waiting m-0 px-3 py-2 text-xs italic text-neutral-500 dark:text-neutral-400',
  history: 'dcf-chat-structured-object__history border-t border-neutral-200 px-3 py-2 dark:border-neutral-700',
  historyTitle:
    'dcf-chat-structured-object__history-title mb-1 text-[0.7rem] uppercase tracking-wide text-neutral-500 dark:text-neutral-400',
  historyList: 'dcf-chat-structured-object__history-list m-0 grid list-none gap-1 p-0',
  historyItem: 'dcf-chat-structured-object__history-item min-w-0',
  historyButton:
    'dcf-chat-structured-object__history-button flex min-h-11 min-w-[24px] w-full items-baseline gap-2 rounded-md border border-transparent bg-transparent px-2 py-1 text-left text-xs hover:border-neutral-300 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 dark:hover:border-neutral-700 dark:hover:bg-neutral-800 forced-colors:border-[ButtonText]',
  historyRun: 'dcf-chat-structured-object__history-run flex-none font-mono text-neutral-900 dark:text-neutral-100',
  historySummary:
    'dcf-chat-structured-object__history-summary min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-neutral-500 dark:text-neutral-400',
  historyTime:
    'dcf-chat-structured-object__history-time flex-none text-[0.66rem] text-neutral-500 dark:text-neutral-400',
  state: {
    ghost: 'dcf-chat-structured-object--ghost',
    stateLabelGhost: 'dcf-chat-structured-object__state--ghost',
    rowsGhost: 'dcf-chat-structured-object__rows--ghost',
    committed: 'dcf-chat-structured-object--committed',
    container: 'dcf-chat-structured-object__row--container',
  },
} as const satisfies IChatStructuredObjectTheme;
