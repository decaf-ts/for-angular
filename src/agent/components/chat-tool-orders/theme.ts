/** Tailwind class slots rendered by the chat tool orders component. */
export interface IChatToolOrdersTheme {
  readonly root: string;
  readonly header: string;
  readonly title: string;
  readonly count: string;
  readonly list: string;
  readonly item: string;
  readonly row: string;
  readonly thumb: string;
  readonly image: string;
  readonly details: string;
  readonly name: string;
  readonly date: string;
  readonly status: string;
  readonly id: string;
  readonly empty: string;
}

/** Tailwind theme for {@link DcfChatToolOrdersComponent}. */
export const chatToolOrdersTheme = {
  root: 'dcf-chat-tool-orders block min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white text-gray-700 shadow-theme-xs dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300',
  header:
    'dcf-chat-tool-orders__header flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-3 py-2 dark:border-gray-700 dark:bg-gray-800',
  title: 'dcf-chat-tool-orders__title m-0 flex-1 text-sm font-semibold text-gray-900 dark:text-white',
  count:
    'dcf-chat-tool-orders__count ml-auto min-w-6 rounded-full border border-gray-200 bg-white px-2 py-0.5 text-center text-xs text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400',
  list: 'dcf-chat-tool-orders__list m-0 list-none p-0',
  item: 'dcf-chat-tool-orders__item border-t border-dashed border-gray-200 first:border-t-0 dark:border-gray-700',
  row: 'dcf-chat-tool-orders__row dcf-touch-target flex min-h-11 w-full items-center gap-2 px-3 py-2 text-left text-gray-700 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight] dark:text-gray-300 dark:hover:bg-gray-800 motion-reduce:transition-none',
  thumb:
    'dcf-chat-tool-orders__thumb flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50 text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400',
  image: 'dcf-chat-tool-orders__image h-full w-full object-cover',
  details: 'dcf-chat-tool-orders__details flex min-w-0 flex-1 flex-col gap-0.5',
  name: 'dcf-chat-tool-orders__name break-words text-sm font-semibold text-gray-900 dark:text-white',
  date: 'dcf-chat-tool-orders__date text-xs text-gray-500 dark:text-gray-400',
  status:
    'dcf-chat-tool-orders__status ml-auto rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400',
  id: 'dcf-chat-tool-orders__id whitespace-nowrap font-mono text-xs text-gray-500 dark:text-gray-400 max-[420px]:hidden',
  empty: 'dcf-chat-tool-orders__empty',
} as const satisfies IChatToolOrdersTheme;
