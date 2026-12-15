import type { AgentChatCodeTokenType } from './chat-code-block.component';

export interface IChatCodeBlockTheme {
  readonly root: string;
  readonly header: string;
  readonly title: string;
  readonly copy: string;
  readonly pre: string;
  readonly code: string;
  readonly token: string;
  readonly tokens: Record<AgentChatCodeTokenType, string>;
  readonly state: { readonly copied: string; readonly copyable: string; readonly plain: string };
}

export const chatCodeBlockTheme = {
  root: 'dcf-chat-code-block m-0 min-w-0 overflow-hidden rounded-lg border border-neutral-700 bg-neutral-950 text-neutral-100 dark:border-neutral-600 dark:bg-neutral-950',
  header:
    'dcf-chat-code-block__header flex min-h-10 items-center gap-2 border-b border-neutral-700 bg-neutral-900 px-3 py-1 text-neutral-300 dark:border-neutral-600 dark:bg-neutral-900',
  title:
    'dcf-chat-code-block__title min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap font-mono text-xs text-neutral-100',
  copy: 'dcf-chat-code-block__copy ml-auto inline-flex min-h-11 min-w-[24px] items-center justify-center gap-1 rounded-md border border-neutral-600 bg-transparent px-2 py-1 text-xs text-neutral-200 hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 motion-reduce:transition-none forced-colors:border-[ButtonText]',
  pre: 'dcf-chat-code-block__pre m-0 max-h-96 overflow-auto p-3 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-400',
  code: 'dcf-chat-code-block__code whitespace-pre font-mono text-xs leading-6 [tab-size:2]',
  token: 'dcf-chat-code-block__token',
  tokens: {
    plain: 'dcf-chat-code-block__token--plain text-neutral-100',
    comment: 'dcf-chat-code-block__token--comment italic text-[var(--gx-code-comment,#8b9cb3)]',
    string: 'dcf-chat-code-block__token--string text-[var(--gx-code-string,#9ae6b4)]',
    number: 'dcf-chat-code-block__token--number text-[var(--gx-code-number,#f6ad55)]',
    keyword: 'dcf-chat-code-block__token--keyword font-semibold text-[var(--gx-code-keyword,#90cdf4)]',
    literal: 'dcf-chat-code-block__token--literal text-[var(--gx-code-literal,#d6bcfa)]',
    punctuation: 'dcf-chat-code-block__token--punctuation text-[var(--gx-code-punctuation,#cbd5e0)]',
  },
  state: {
    copied: 'dcf-chat-code-block--copied',
    copyable: 'dcf-chat-code-block--copyable',
    plain: 'dcf-chat-code-block--plain',
  },
} as const satisfies IChatCodeBlockTheme;
