export interface IChatConversationTheme {
  readonly root: string;
  readonly transcript: string;
  readonly empty: string;
  readonly emptyMessage: string;
  readonly scroll: string;
  readonly toolbar: string;
  readonly download: string;
}

export const chatConversationTheme = {
  root: 'dcf-chat-conversation relative grid h-full min-h-0 grid-rows-[minmax(0,1fr)_auto] rounded-xl border border-gray-200 bg-white text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100',
  transcript:
    'dcf-chat-conversation__transcript flex min-h-32 min-w-0 flex-col gap-2 overflow-y-auto p-3 scroll-smooth motion-reduce:scroll-auto focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-600 focus-visible:outline-offset-[-2px] dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight]',
  empty: 'dcf-chat-conversation__empty flex flex-1 items-center justify-center p-6 text-center',
  emptyMessage: 'dcf-chat-conversation__empty-message m-0 max-w-xl text-sm text-gray-500 dark:text-gray-400',
  scroll:
    'dcf-chat-conversation__scroll dcf-touch-target absolute bottom-12 right-4 z-10 flex min-h-11 min-w-11 items-center justify-center rounded-full border border-gray-300 bg-white text-primary-700 shadow-theme-sm focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-600 focus-visible:outline-offset-2 dark:border-gray-700 dark:bg-gray-800 dark:text-primary-300 dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight]',
  toolbar:
    'dcf-chat-conversation__toolbar flex justify-end border-t border-dashed border-gray-300 px-3 py-2 dark:border-gray-700',
  download:
    'dcf-chat-conversation__download dcf-touch-target flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md border border-gray-300 bg-gray-50 px-3 text-sm font-medium text-gray-700 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-600 focus-visible:outline-offset-2 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight]',
} as const satisfies IChatConversationTheme;
