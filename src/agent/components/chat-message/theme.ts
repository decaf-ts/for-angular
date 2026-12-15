export interface IChatMessageTheme {
  readonly root: string;
  readonly avatar: string;
  readonly body: string;
  readonly meta: string;
  readonly role: string;
  readonly time: string;
  readonly streaming: string;
  readonly content: string;
  readonly text: string;
  readonly caret: string;
  readonly part: string;
  readonly toolHeader: string;
  readonly toolName: string;
  readonly toolStatus: string;
  readonly toolError: string;
  readonly toolDetails: string;
  readonly toolSummary: string;
  readonly toolJson: string;
  readonly attachment: string;
  readonly attachmentMeta: string;
  readonly attachments: string;
  readonly actions: string;
  readonly actionChip: string;
  readonly state: {
    readonly user: string;
    readonly assistant: string;
    readonly system: string;
    readonly error: string;
    readonly pending: string;
    readonly active: string;
  };
}

export const chatMessageTheme = {
  root: 'dcf-chat-message flex min-w-0 items-start gap-2 text-neutral-800 dark:text-neutral-100',
  avatar:
    'dcf-chat-message__avatar inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-neutral-100 text-neutral-500 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300',
  body: 'dcf-chat-message__body flex min-w-0 max-w-[min(82%,46rem)] flex-col gap-1 rounded-lg border border-neutral-200 bg-white px-2 py-2 dark:border-neutral-700 dark:bg-neutral-900',
  meta: 'dcf-chat-message__meta flex flex-wrap items-baseline gap-2',
  role: 'dcf-chat-message__role text-[0.68rem] uppercase tracking-widest text-neutral-500',
  time: 'dcf-chat-message__time text-[0.66rem] text-neutral-400',
  streaming: 'dcf-chat-message__streaming text-[0.66rem] text-primary-700 dark:text-primary-300',
  content: 'dcf-chat-message__content flex min-w-0 flex-col gap-1',
  text: 'dcf-chat-message__text m-0 whitespace-pre-wrap break-words text-sm leading-6',
  caret:
    'dcf-chat-message__caret inline-block h-4 w-2 animate-pulse rounded-sm bg-primary-600 motion-reduce:animate-none',
  part: 'dcf-chat-message__part rounded-md border border-dashed border-neutral-300 p-2 text-xs dark:border-neutral-700',
  toolHeader: 'dcf-chat-message__tool-header flex items-center gap-1',
  toolName: 'dcf-chat-message__tool-name font-semibold',
  toolStatus: 'dcf-chat-message__tool-status ml-auto text-[0.65rem] uppercase tracking-wide text-neutral-500',
  toolError: 'dcf-chat-message__tool-error mt-1 text-xs text-error-700 dark:text-error-300',
  toolDetails: 'dcf-chat-message__tool-details mt-1',
  toolSummary: 'dcf-chat-message__tool-summary inline-flex min-h-6 min-w-6 items-center',
  toolJson:
    'dcf-chat-message__tool-json my-1 overflow-auto rounded-md bg-neutral-950 p-2 font-mono text-xs text-neutral-100',
  attachment:
    'dcf-chat-message__attachment inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-1 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100',
  attachmentMeta: 'dcf-chat-message__attachment-meta text-[0.65rem] text-neutral-500',
  attachments: 'dcf-chat-message__attachments m-0 flex list-none flex-wrap gap-1 p-0',
  actions: 'dcf-chat-message__actions m-0 flex list-none flex-wrap gap-1 p-0',
  actionChip:
    'dcf-chat-message__action-chip rounded-full border border-amber-300 bg-amber-50 px-2 py-1 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100',
  state: {
    user: 'dcf-chat-message--user',
    assistant: 'dcf-chat-message--assistant',
    system: 'dcf-chat-message--system',
    error: 'dcf-chat-message--error',
    pending: 'dcf-chat-message--pending',
    active: 'dcf-chat-message--streaming',
  },
} as const satisfies IChatMessageTheme;
