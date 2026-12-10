/** Utility classes used by the two-level model and effort selector. */
export interface IChatModelSelectorTheme {
  readonly root: string;
  readonly trigger: string;
  readonly label: string;
  readonly current: string;
  readonly placeholder: string;
  readonly panel: string;
  readonly header: string;
  readonly back: string;
  readonly backIcon: string;
  readonly paneTitle: string;
  readonly row: string;
  readonly rowCheck: string;
  readonly rowLabel: string;
  readonly rowValue: string;
  readonly optionLabel: string;
  readonly group: string;
  readonly groupTitle: string;
  readonly searchField: string;
  readonly list: string;
  readonly empty: string;
  readonly emptyState: string;
}

export const chatModelSelectorTheme = {
  root: 'dcf-chat-model-selector chat-model-selector relative inline-flex flex-col',
  trigger:
    'chat-model-selector__trigger inline-flex h-10 items-center gap-2 rounded-lg bg-gray-100 px-3 text-sm font-semibold text-gray-700 outline-none hover:bg-gray-200 focus-visible:ring-3 focus-visible:ring-primary-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700 dark:focus-visible:ring-primary-400/30 forced-colors:forced-color-adjust-auto',
  label: 'chat-model-selector__label sr-only',
  current: 'chat-model-selector__current max-w-40 truncate whitespace-nowrap text-gray-700 dark:text-gray-100',
  placeholder: 'chat-model-selector__placeholder max-w-40 truncate whitespace-nowrap text-gray-500 dark:text-gray-400',
  panel:
    'chat-model-selector__panel absolute bottom-full left-0 z-40 mb-1 flex w-72 flex-col gap-2 rounded-xl border border-gray-200 bg-white p-2 shadow-theme-lg dark:border-gray-700 dark:bg-gray-800 dark:shadow-none',
  header: 'chat-model-selector__header flex items-center border-b border-gray-200 pb-1 dark:border-gray-700',
  back: 'chat-model-selector__back inline-flex min-h-8 items-center gap-2 rounded-md px-2 text-xs font-semibold text-gray-700 outline-none hover:bg-gray-100 focus-visible:ring-3 focus-visible:ring-primary-500/20 dark:text-gray-100 dark:hover:bg-gray-700 dark:focus-visible:ring-primary-400/30 forced-colors:forced-color-adjust-auto',
  backIcon: 'chat-model-selector__back-icon inline-flex h-4 w-5 shrink-0 items-center justify-center',
  paneTitle: 'chat-model-selector__pane-title text-left text-xs font-semibold text-gray-700 dark:text-gray-100',
  row: 'chat-model-selector__row inline-flex min-h-9 w-full items-center gap-2 rounded-md bg-transparent px-2 text-left text-sm text-gray-800 outline-none hover:bg-gray-100 focus-visible:ring-3 focus-visible:ring-primary-500/20 dark:text-gray-100 dark:hover:bg-gray-700 dark:focus-visible:ring-primary-400/30 forced-colors:forced-color-adjust-auto',
  rowCheck: 'chat-model-selector__row-check inline-flex h-4 w-5 shrink-0 items-center justify-center',
  rowLabel: 'chat-model-selector__row-label text-xs font-medium text-gray-500 dark:text-gray-400',
  rowValue:
    'chat-model-selector__row-value ml-auto truncate text-right text-xs font-semibold text-gray-800 dark:text-gray-100',
  optionLabel:
    'chat-model-selector__option-label min-w-0 flex-1 truncate text-left text-xs font-semibold text-gray-800 dark:text-gray-100',
  group: 'chat-model-selector__group flex flex-col gap-1',
  groupTitle:
    'chat-model-selector__group-title pl-9 pr-2 pt-1 text-left text-[10px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400',
  searchField: 'chat-model-selector__search w-full',
  list: 'chat-model-selector__list flex max-h-52 flex-col gap-1 overflow-y-auto',
  empty: 'chat-model-selector__empty p-2 text-center text-xs text-gray-600 dark:text-gray-400',
  emptyState: 'chat-model-selector__empty-state border-0 bg-transparent p-0 shadow-none',
} as const satisfies IChatModelSelectorTheme;
