/** Utility classes used by chat attachment intake. */
export interface IChatAttachmentInputTheme {
  readonly root: string;
  readonly trigger: string;
  readonly file: string;
  readonly hint: string;
  readonly error: string;
  readonly overlay: string;
  readonly overlayCard: string;
  readonly overlayTitle: string;
  readonly overlayHint: string;
}

export const chatAttachmentInputTheme = {
  root: 'dcf-chat-attachment-input chat-attachment-input relative inline-flex items-center gap-2',
  trigger:
    'chat-attachment-input__trigger dcf-touch-target-hit inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 outline-none hover:bg-gray-50 focus-visible:ring-3 focus-visible:ring-primary-500/20 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800 dark:focus-visible:ring-primary-400/30 forced-colors:forced-color-adjust-auto',
  file: 'chat-attachment-input__file sr-only absolute h-px w-px min-h-6 min-w-6 opacity-0 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400',
  hint: 'chat-attachment-input__hint sr-only',
  error: 'chat-attachment-input__error m-0 inline-flex items-center gap-1 text-xs text-red-700 dark:text-red-300',
  overlay:
    'chat-attachment-input__overlay fixed inset-0 z-[950] flex items-center justify-center bg-slate-900/45 p-6 backdrop-blur-sm dark:bg-gray-950/70 motion-reduce:backdrop-blur-none',
  overlayCard:
    'chat-attachment-input__overlay-card flex w-full max-w-md flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-primary-600 bg-white p-8 text-center text-gray-900 shadow-xl dark:border-primary-500 dark:bg-gray-900 dark:text-gray-100',
  overlayTitle: 'chat-attachment-input__overlay-title m-0 text-base font-bold',
  overlayHint: 'chat-attachment-input__overlay-hint m-0 text-sm text-gray-600 dark:text-gray-400',
} as const satisfies IChatAttachmentInputTheme;
