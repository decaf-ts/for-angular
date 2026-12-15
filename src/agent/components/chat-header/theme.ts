export interface IChatHeaderTheme {
  readonly root: string;
  readonly heading: string;
  readonly title: string;
  readonly namespaces: string;
  readonly namespacesLabel: string;
  readonly namespaceChip: string;
  readonly actions: string;
  readonly action: string;
  readonly badge: string;
}

export const chatHeaderTheme = {
  root: 'dcf-chat-header flex min-w-0 flex-wrap items-center justify-between gap-3',
  heading: 'dcf-chat-header__heading flex min-w-0 flex-wrap items-center gap-3',
  title: 'dcf-chat-header__title m-0 text-base font-semibold text-gray-900 dark:text-white',
  namespaces: 'dcf-chat-header__namespaces flex flex-wrap items-center gap-2',
  namespacesLabel:
    'dcf-chat-header__namespaces-label text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400',
  namespaceChip:
    'dcf-chat-header__namespace-chip rounded-full border border-primary-200 bg-primary-50 px-2 py-1 text-xs text-primary-800 dark:border-primary-800 dark:bg-primary-950 dark:text-primary-200',
  actions: 'dcf-chat-header__actions flex flex-wrap items-center gap-2',
  action:
    'dcf-chat-header__action dcf-touch-target inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-3 text-sm font-medium text-gray-800 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-600 focus-visible:outline-offset-2 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:hover:bg-gray-800 dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight]',
  badge:
    'dcf-chat-header__badge inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-primary-600 px-1 text-xs font-bold text-white',
} as const satisfies IChatHeaderTheme;
