/**
 * @module agent/components/chat-conversation/theme
 * @description Visual slots of the chat conversation component.
 * @summary Holds the interface and the class map that belong only to the conversation: the root
 * grid, the scrollable transcript, the empty state, the scroll-to-bottom affordance and the
 * download toolbar. Every slot is a documented Tailwind palette utility with its `dark:`
 * counterpart in the same string.
 */

/**
 * @description Class map describing the visual contract of the chat conversation.
 * @summary Every slot is a plain Tailwind class string with a stable `dcf-` hook. A class that
 * changes between palettes carries its `dark:` counterpart in the same string, so light and dark
 * never drift apart. The `dark:` variant is class-based (`dcf-palette-dark`).
 * @property {string} root - Root grid classes (transcript row plus toolbar row).
 * @property {string} transcript - Scrollable transcript classes (focusable log region).
 * @property {string} empty - Empty-state wrapper classes.
 * @property {string} emptyMessage - Empty-state message text classes.
 * @property {string} scroll - Scroll-to-bottom button classes applied through the button
 * `className` input.
 * @property {string} toolbar - Download toolbar footer classes.
 * @property {string} download - Download button classes applied through the button `className`
 * input.
 * @interface IChatConversationTheme
 * @memberOf module:agent/components/chat-conversation/theme
 */
export interface IChatConversationTheme {
  readonly root: string;
  readonly transcript: string;
  readonly empty: string;
  readonly emptyMessage: string;
  readonly scroll: string;
  readonly toolbar: string;
  readonly download: string;
}

/**
 * @description Concrete theme of the chat conversation component.
 * @summary Exhaustive class map consumed by the template; kept in sync with the
 * {@link IChatConversationTheme} contract through `as const satisfies`.
 * @const chatConversationTheme
 * @type {IChatConversationTheme}
 * @memberOf module:agent/components/chat-conversation/theme
 */
export const chatConversationTheme = {
  root: 'dcf-chat-conversation relative grid h-full min-h-0 grid-rows-[minmax(0,1fr)_auto] rounded-xl border border-gray-200 bg-white text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100',
  transcript:
    'dcf-chat-conversation__transcript flex min-h-32 min-w-0 flex-col gap-2 overflow-y-auto p-3 scroll-smooth motion-reduce:scroll-auto focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-600 focus-visible:outline-offset-[-2px] dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight]',
  empty: 'dcf-chat-conversation__empty flex flex-1 items-center justify-center p-6 text-center',
  emptyMessage: 'dcf-chat-conversation__empty-message m-0 max-w-xl text-sm text-gray-500 dark:text-gray-400',
  scroll:
    'dcf-chat-conversation__scroll dcf-touch-target absolute bottom-12 right-4 z-10 flex min-h-11 min-w-11 items-center justify-center rounded-full border border-gray-300 bg-white text-primary-700 shadow-theme-sm focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-600 focus-visible:outline-offset-2 dark:border-gray-700 dark:bg-gray-800 dark:text-primary-300 dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight]',
  toolbar:
    'dcf-chat-conversation__toolbar flex justify-end border-t border-dashed border-gray-300 px-3 py-2 dark:border-gray-700',
  download:
    'dcf-chat-conversation__download dcf-touch-target flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md border border-gray-300 bg-gray-50 px-3 text-sm font-medium text-gray-700 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-600 focus-visible:outline-offset-2 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight]',
} as const satisfies IChatConversationTheme;
