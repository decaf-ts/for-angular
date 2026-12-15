/** Utility classes used by the suggestion dialog. */
export interface IChatSuggestionDialogTheme {
  readonly root: string;
  readonly panel: string;
  readonly header: string;
  readonly title: string;
  readonly closeButton: string;
  readonly description: string;
  readonly suggestion: string;
  readonly actions: string;
  readonly secondaryAction: string;
  readonly primaryAction: string;
  readonly primaryActionDisabled: string;
}

export const chatSuggestionDialogTheme = {
  root: 'dcf-chat-suggestion-dialog fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-4 dark:bg-black/70',
  panel:
    'dcf-chat-suggestion-dialog__panel w-full max-w-lg rounded-xl border border-gray-200 bg-white p-5 text-gray-900 shadow-xl outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus-visible:outline-cyan-600',
  header: 'dcf-chat-suggestion-dialog__header flex items-start justify-between gap-4',
  title: 'dcf-chat-suggestion-dialog__title m-0 text-lg font-semibold',
  closeButton:
    'dcf-chat-suggestion-dialog__close inline-flex min-h-6 min-w-6 items-center justify-center rounded-md text-gray-500 outline-none hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:focus-visible:outline-cyan-600',
  description: 'dcf-chat-suggestion-dialog__description mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-400',
  suggestion:
    'dcf-chat-suggestion-dialog__suggestion my-4 rounded-lg border-l-4 border-cyan-600 bg-gray-50 p-3 text-sm leading-relaxed dark:border-cyan-600 dark:bg-gray-800',
  actions: 'dcf-chat-suggestion-dialog__actions mt-5 flex justify-end gap-2',
  secondaryAction:
    'dcf-chat-suggestion-dialog__action min-h-6 rounded-md border border-gray-400 bg-white px-3 py-1 text-sm font-medium text-gray-800 outline-none hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700 dark:focus-visible:outline-cyan-600',
  primaryAction:
    'dcf-chat-suggestion-dialog__action dcf-chat-suggestion-dialog__action--primary min-h-6 rounded-md bg-cyan-700 px-3 py-1 text-sm font-semibold text-white outline-none hover:bg-cyan-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-700 dark:bg-cyan-600 dark:hover:bg-teal-500 dark:focus-visible:outline-cyan-600',
  primaryActionDisabled:
    'dcf-chat-suggestion-dialog__action dcf-chat-suggestion-dialog__action--disabled min-h-6 rounded-md bg-gray-400 px-3 py-1 text-sm font-semibold text-gray-600 outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-gray-500 disabled:cursor-not-allowed dark:bg-gray-700 dark:text-gray-400 dark:focus-visible:outline-gray-400',
} as const satisfies IChatSuggestionDialogTheme;
