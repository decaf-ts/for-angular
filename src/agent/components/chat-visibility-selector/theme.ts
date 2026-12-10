/** Utility classes used by the conversation visibility selector. */
export interface IChatVisibilitySelectorTheme {
  readonly root: string;
  readonly trigger: string;
  readonly label: string;
  readonly value: string;
  readonly panel: string;
  readonly option: string;
  readonly optionSelected: string;
  readonly name: string;
  readonly hint: string;
}

export const chatVisibilitySelectorTheme = {
  root: 'dcf-chat-visibility-selector relative inline-flex flex-col',
  trigger:
    'dcf-chat-visibility-selector__trigger inline-flex h-10 items-center gap-2 rounded-lg bg-gray-100 px-3 text-sm font-semibold text-gray-700 outline-none hover:bg-gray-200 focus-visible:ring-3 focus-visible:ring-primary-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700 dark:focus-visible:ring-primary-400/30 forced-colors:forced-color-adjust-auto',
  label: 'dcf-chat-visibility-selector__label sr-only',
  value: 'dcf-chat-visibility-selector__value',
  panel:
    'dcf-chat-visibility-selector__panel absolute bottom-full right-0 z-40 mb-1 flex w-64 flex-col gap-1 rounded-lg border border-gray-200 bg-white p-1 shadow-lg dark:border-gray-700 dark:bg-gray-800',
  option:
    'dcf-chat-visibility-selector__option flex min-h-6 min-w-6 w-full flex-col items-start rounded-md bg-transparent px-2 py-1 text-left text-gray-900 outline-none hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade dark:text-gray-100 dark:hover:bg-gray-700 dark:focus-visible:outline-primary-tint forced-colors:forced-color-adjust-auto',
  optionSelected:
    'dcf-chat-visibility-selector__option dcf-chat-visibility-selector__option--selected flex min-h-6 min-w-6 w-full flex-col items-start rounded-md bg-gray-100 px-2 py-1 text-left text-gray-900 outline-none hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-700 dark:focus-visible:outline-primary-tint forced-colors:forced-color-adjust-auto',
  name: 'dcf-chat-visibility-selector__name text-xs font-semibold',
  hint: 'dcf-chat-visibility-selector__hint text-left text-[11px] leading-snug text-gray-600 dark:text-gray-400',
} as const satisfies IChatVisibilitySelectorTheme;
