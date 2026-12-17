/**
 * @module agent/components/chat-code-block/theme
 * @description Visual slots of the chat code block component.
 * @summary Holds the interface and the class map that belong only to the code block: the block
 * surfaces, the header and copy controls, the code region and the syntax token colours. Every
 * class is a documented Tailwind palette utility; the token map is keyed by
 * {@link AgentChatCodeTokenType} so a new token category fails here until it is styled.
 */
import type { AgentChatCodeTokenType } from './chat-code-block.component';

/**
 * @description Class map describing the visual contract of the chat code block.
 * @summary Every slot is a plain Tailwind class string with a stable `dcf-` hook. Palette-dependent
 * surfaces carry their `dark:` counterparts in the same string, so light and dark never drift
 * apart. Syntax token colours use the documented palette scales on the permanent
 * `bg-neutral-950` code surface.
 * @property {string} root - Root figure classes (surface, border and text colour).
 * @property {string} header - Header row classes shown when `showHeader` is true.
 * @property {string} title - Header title classes (single-line ellipsis).
 * @property {string} copy - Copy button classes applied through the button `className` input.
 * @property {string} pre - Scrollable code region classes (keyboard focusable).
 * @property {string} code - Code element classes (monospace, preserved whitespace).
 * @property {string} token - Base token span classes shared by every token type.
 * @property {Readonly<Record<AgentChatCodeTokenType, string>>} tokens - Palette class of each
 * syntax token type; a new member of {@link AgentChatCodeTokenType} must be added here.
 * @interface IChatCodeBlockTheme
 * @memberOf module:agent/components/chat-code-block/theme
 */
export interface IChatCodeBlockTheme {
  readonly root: string;
  readonly header: string;
  readonly title: string;
  readonly copy: string;
  readonly pre: string;
  readonly code: string;
  readonly token: string;
  readonly tokens: Readonly<Record<AgentChatCodeTokenType, string>>;
}

/**
 * @description Concrete theme of the chat code block component.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every {@link AgentChatCodeTokenType} is covered by `tokens`.
 * @const chatCodeBlockTheme
 * @type {IChatCodeBlockTheme}
 * @memberOf module:agent/components/chat-code-block/theme
 */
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
    comment: 'dcf-chat-code-block__token--comment italic text-gray-400',
    string: 'dcf-chat-code-block__token--string text-success-300',
    number: 'dcf-chat-code-block__token--number text-warning-300',
    keyword: 'dcf-chat-code-block__token--keyword font-semibold text-primary-300',
    literal: 'dcf-chat-code-block__token--literal text-secondary-light-300',
    punctuation: 'dcf-chat-code-block__token--punctuation text-gray-300',
  },
} as const satisfies IChatCodeBlockTheme;
