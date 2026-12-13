/** Utility classes used by the slash-command popover. */
export interface IChatSlashCommandsTheme {
  readonly root: string;
  readonly list: string;
  readonly emptyList: string;
  readonly option: string;
  readonly optionActive: string;
  readonly name: string;
  readonly description: string;
  readonly plugin: string;
  readonly empty: string;
  readonly emptyState: string;
}

export const chatSlashCommandsTheme = {
  root: 'dcf-chat-slash-commands block',
  list: 'dcf-chat-slash-commands__list flex max-h-60 flex-col gap-1 overflow-y-auto rounded-lg border border-gray-200 bg-white p-1 shadow-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-700 dark:border-gray-700 dark:bg-gray-800 dark:focus-visible:outline-cyan-600',
  emptyList:
    'dcf-chat-slash-commands__list flex max-h-60 flex-col overflow-y-auto rounded-lg border border-gray-200 bg-white p-1 shadow-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-700 dark:border-gray-700 dark:bg-gray-800 dark:focus-visible:outline-cyan-600',
  option:
    'dcf-chat-slash-commands__option flex min-h-6 min-w-6 w-full flex-col items-start gap-1 rounded-md bg-transparent px-2 py-1 text-left text-gray-900 outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-shade dark:text-gray-100 dark:focus-visible:outline-primary-tint forced-colors:forced-color-adjust-auto',
  optionActive:
    'dcf-chat-slash-commands__option dcf-chat-slash-commands__option--active flex min-h-6 min-w-6 w-full flex-col items-start gap-1 rounded-md bg-gray-100 px-2 py-1 text-left text-gray-900 outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-shade dark:bg-gray-700 dark:text-gray-100 dark:focus-visible:outline-primary-tint forced-colors:forced-color-adjust-auto',
  name: 'dcf-chat-slash-commands__name text-xs font-semibold',
  description:
    'dcf-chat-slash-commands__description text-left text-[11px] leading-snug text-gray-600 dark:text-gray-400',
  plugin:
    'dcf-chat-slash-commands__plugin mt-0.5 self-start rounded-full bg-gray-100 px-1.5 text-[10px] font-semibold uppercase tracking-wide text-gray-600 dark:bg-gray-700 dark:text-gray-300',
  empty: 'dcf-chat-slash-commands__empty p-2 text-center text-xs text-gray-600 dark:text-gray-400',
  emptyState: 'dcf-chat-slash-commands__empty-state border-0 bg-transparent p-0 shadow-none',
} as const satisfies IChatSlashCommandsTheme;
