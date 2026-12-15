/** Tailwind class slots for the reasoning disclosure. */
export interface IChatReasoningTheme {
  readonly root: string;
  readonly trigger: string;
  readonly title: string;
  readonly meta: string;
  readonly streaming: string;
  readonly content: string;
  readonly text: string;
  readonly open: string;
  readonly layout: Readonly<{ inline: string; standalone: string }>;
}

/** Tailwind theme for the reasoning disclosure. */
export const chatReasoningTheme = {
  root: 'dcf-chat-reasoning block min-w-0 text-gray-700 dark:text-gray-300',
  trigger:
    'dcf-chat-reasoning__trigger dcf-touch-target flex min-h-11 w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-sm focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight] dark:text-gray-200',
  title: 'dcf-chat-reasoning__title font-semibold text-gray-800 dark:text-gray-100',
  meta: 'dcf-chat-reasoning__meta text-xs text-gray-500 dark:text-gray-400',
  streaming: 'dcf-chat-reasoning__streaming text-xs text-primary-600 dark:text-primary-400',
  content: 'dcf-chat-reasoning__content mt-2 border-l-2 border-gray-200 pl-3 dark:border-gray-700',
  text: 'dcf-chat-reasoning__text whitespace-pre-wrap text-sm',
  open: 'dcf-chat-reasoning--open',
  layout: {
    inline: 'dcf-chat-reasoning--inline inline-block align-middle',
    standalone: 'dcf-chat-reasoning--standalone block',
  },
} as const satisfies IChatReasoningTheme;
