/** Tailwind class slots for the inline message editor. */
export interface IChatMessageEditorTheme {
  readonly root: string;
  readonly input: string;
  readonly actions: string;
  readonly save: string;
  readonly cancel: string;
  readonly error: string;
}

/** Tailwind theme for the inline message editor. */
export const chatMessageEditorTheme = {
  root: 'dcf-chat-message-editor block min-w-0 space-y-2',
  input: 'dcf-chat-message-editor__input',
  actions: 'dcf-chat-message-editor__actions flex flex-wrap justify-end gap-2',
  save: 'dcf-chat-message-editor__button dcf-chat-message-editor__button--save dcf-touch-target inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary-600 px-3 py-2 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 forced-colors:focus-visible:outline-[Highlight] dark:bg-primary-500',
  cancel:
    'dcf-chat-message-editor__button dcf-touch-target inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 forced-colors:focus-visible:outline-[Highlight] dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200',
  error: 'dcf-chat-message-editor__error text-sm text-danger-shade dark:text-danger-tint',
} as const satisfies IChatMessageEditorTheme;
