/** Utility classes used by the agent prompt composer. */
export interface IChatComposerTheme {
  readonly root: string;
  readonly label: string;
  readonly input: string;
  readonly actions: string;
  readonly start: string;
  readonly end: string;
  readonly hint: string;
  readonly send: string;
  readonly stop: string;
}

export const chatComposerTheme = {
  root: 'dcf-chat-composer chat-composer flex w-full flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-theme-xs transition-colors focus-within:border-primary-300 focus-within:ring-3 focus-within:ring-primary-500/10 dark:border-gray-800 dark:bg-white/[0.03] dark:focus-within:border-primary-400 dark:focus-within:ring-primary-400/10 motion-reduce:transition-none',
  label: 'chat-composer__label sr-only',
  input:
    'chat-composer__input min-h-20 max-h-36 w-full resize-none border-0! rounded-none! bg-transparent! p-0! text-sm leading-relaxed text-gray-900 shadow-none! ring-0! outline-none! placeholder:text-gray-400 focus:border-0! focus:shadow-none! focus:ring-0! focus:outline-none! focus-visible:border-0! focus-visible:shadow-none! focus-visible:ring-0! focus-visible:outline-none! disabled:border-0! disabled:shadow-none! disabled:ring-0! disabled:outline-none! disabled:cursor-not-allowed dark:text-gray-100 dark:placeholder:text-gray-500',
  actions: 'chat-composer__actions flex items-center justify-between gap-4',
  start: 'dcf-chat-composer__start flex min-w-0 items-center gap-2',
  end: 'dcf-chat-composer__end flex min-w-0 items-center justify-end gap-2',
  hint: 'chat-composer__hint sr-only',
  send: 'chat-composer__action chat-composer__action--send dcf-touch-target-hit inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-900 text-white outline-none hover:bg-gray-800 focus-visible:ring-3 focus-visible:ring-primary-500/20 disabled:cursor-not-allowed dark:bg-gray-200 dark:text-gray-900 dark:hover:bg-white dark:focus-visible:ring-primary-400/30 forced-colors:forced-color-adjust-auto',
  stop: 'chat-composer__action chat-composer__action--stop dcf-touch-target-hit inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-900 text-white outline-none hover:bg-gray-800 focus-visible:ring-3 focus-visible:ring-primary-500/20 disabled:cursor-not-allowed dark:bg-gray-200 dark:text-gray-900 dark:hover:bg-white dark:focus-visible:ring-primary-400/30 forced-colors:forced-color-adjust-auto',
} as const satisfies IChatComposerTheme;
