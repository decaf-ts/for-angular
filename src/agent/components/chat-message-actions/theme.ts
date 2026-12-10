export interface IChatMessageActionsTheme {
  readonly root: string; readonly action: string; readonly danger: string;
  readonly state: { readonly persistent: string; readonly active: string; readonly hidden: string };
}

export const chatMessageActionsTheme = {
  root: 'dcf-chat-message-actions flex items-center gap-1 text-neutral-500 dark:text-neutral-400',
  action: 'dcf-chat-message-actions__action inline-flex min-h-11 min-w-[24px] items-center justify-center rounded-md border border-transparent bg-transparent p-2 text-current transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-neutral-800 motion-reduce:transition-none forced-colors:border-[ButtonText]',
  danger: 'dcf-chat-message-actions__action--danger text-error-700 dark:text-error-300',
  state: { persistent: 'dcf-chat-message-actions--persistent', active: 'dcf-chat-message-actions__action--active text-primary-700 dark:text-primary-300', hidden: 'dcf-chat-message-actions--hidden' },
} as const satisfies IChatMessageActionsTheme;
