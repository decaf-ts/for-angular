/**
 * @module agent/components/chat-history-item/theme
 * @description Tailwind class slots for a conversation history row.
 */
export interface IChatHistoryItemTheme {
  readonly root: string;
  readonly defaultState: string;
  readonly active: string;
  readonly confirming: string;
  readonly row: string;
  readonly main: string;
  readonly icon: string;
  readonly body: string;
  readonly title: string;
  readonly preview: string;
  readonly meta: string;
  readonly time: string;
  readonly count: string;
  readonly visibility: string;
  readonly visibilityDot: string;
  readonly delete: string;
  readonly confirm: string;
  readonly confirmText: string;
  readonly confirmActions: string;
  readonly confirmDelete: string;
  readonly cancel: string;
}

/** Tailwind classes used by the history item template. */
export const chatHistoryItemTheme = {
  root: 'dcf-chat-history-item rounded-lg border transition-colors motion-reduce:transition-none hover:bg-gray-100 focus-within:bg-gray-100 dark:hover:bg-gray-800 dark:focus-within:bg-gray-800',
  defaultState: 'dcf-chat-history-item--default border-transparent',
  active: 'dcf-chat-history-item--active border-primary-500 bg-primary-50 dark:border-primary-400 dark:bg-primary-950',
  confirming: 'dcf-chat-history-item--confirming border-gray-400 dark:border-gray-600',
  row: 'dcf-chat-history-item__row flex items-start gap-1 p-1',
  main: 'dcf-chat-history-item__main flex min-h-11 min-w-11 flex-1 items-start justify-start gap-2 rounded-lg p-2 text-left focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-600 focus-visible:outline-offset-2 dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight]',
  icon: 'dcf-chat-history-item__icon mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-300 bg-white text-primary-600 dark:border-gray-700 dark:bg-gray-900 dark:text-primary-300',
  body: 'dcf-chat-history-item__body flex min-w-0 flex-1 flex-col gap-0.5',
  title: 'dcf-chat-history-item__title truncate text-sm font-semibold text-gray-900 dark:text-white',
  preview: 'dcf-chat-history-item__preview truncate text-xs text-gray-500 dark:text-gray-400',
  meta: 'dcf-chat-history-item__meta mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400',
  time: 'dcf-chat-history-item__time',
  count: 'dcf-chat-history-item__count',
  visibility: 'dcf-chat-history-item__visibility inline-flex items-center gap-1 lowercase',
  visibilityDot: 'dcf-chat-history-item__visibility-dot h-2 w-2 rounded-full bg-gray-500 dark:bg-gray-400',
  delete:
    'dcf-chat-history-item__delete dcf-touch-target mt-1 inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-gray-500 hover:bg-danger-50 hover:text-danger-600 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-600 focus-visible:outline-offset-2 dark:text-gray-400 dark:hover:bg-danger-950 dark:hover:text-danger-300 dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight]',
  confirm:
    'dcf-chat-history-item__confirm m-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-300 bg-white p-2 dark:border-gray-700 dark:bg-gray-900',
  confirmText: 'dcf-chat-history-item__confirm-text m-0 text-sm text-gray-800 dark:text-gray-200',
  confirmActions: 'dcf-chat-history-item__confirm-actions flex gap-2',
  confirmDelete:
    'dcf-chat-history-item__confirm-delete min-h-11 min-w-11 rounded-md bg-danger-600 px-3 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-danger-700 focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight]',
  cancel:
    'dcf-chat-history-item__cancel min-h-11 min-w-11 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-800 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-600 focus-visible:outline-offset-2 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight]',
} as const satisfies IChatHistoryItemTheme;
