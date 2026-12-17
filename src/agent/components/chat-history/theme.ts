/**
 * @module agent/components/chat-history/theme
 * @description Visual slots for the chat history panel and drawer.
 * @summary Keeps the history shell, header actions, entry list, loading skeletons and the empty
 * state on the local Tailwind palette. The panel/drawer choice lives in
 * {@link IChatHistoryTheme.variant}; the drawer transition classes travel separately in
 * {@link chatHistoryTheme.drawerOpen} and {@link chatHistoryTheme.drawerClosed}.
 */

/**
 * @description Visual slots of the chat history panel.
 * @summary Every slot maps 1:1 to a `theme.*` binding in `chat-history.component.html`. The
 * `variant` slot holds the `panel` and `drawer` container classes, resolved by the component's
 * `elementClass` with the `panel` entry as fallback for unknown variants.
 *
 * @interface IChatHistoryTheme
 * @memberOf module:agent/components/chat-history/theme
 */
export interface IChatHistoryTheme {
  readonly root: string;
  readonly variant: Readonly<Record<'panel' | 'drawer', string>>;
  readonly drawerOpen: string;
  readonly drawerClosed: string;
  readonly backdrop: string;
  readonly header: string;
  readonly title: string;
  readonly headerActions: string;
  readonly newChat: string;
  readonly close: string;
  readonly list: string;
  readonly entry: string;
  readonly skeletonRow: string;
  readonly skeletonAvatar: string;
  readonly skeletonLines: string;
  readonly skeletonLine: string;
  readonly skeletonShort: string;
  readonly status: string;
  readonly empty: string;
  readonly emptyComponent: string;
  readonly more: string;
  readonly loadMore: string;
}

/**
 * @description Tailwind class strings of the chat history panel and drawer.
 * @summary Single palette source for the component template, its skeleton rows, empty state and
 * load-more action. Class strings are asserted slot by slot through the rendered DOM in
 * `chat-history.component.spec.ts`.
 *
 * @const chatHistoryTheme
 * @type {IChatHistoryTheme}
 * @memberOf module:agent/components/chat-history/theme
 */
export const chatHistoryTheme = {
  root: 'dcf-chat-history block min-w-0 border-r border-gray-200 bg-white text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100',
  variant: {
    panel: 'dcf-chat-history--panel relative flex h-full w-full flex-col',
    drawer:
      'dcf-chat-history--drawer fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(20rem,86vw)] flex-col shadow-xl transition-transform duration-200 motion-reduce:transition-none forced-colors:border-r-[CanvasText]',
  },
  drawerOpen: 'dcf-chat-history--open translate-x-0',
  drawerClosed: 'dcf-chat-history--closed -translate-x-[102%]',
  backdrop: 'dcf-chat-history__backdrop fixed inset-0 z-40 bg-gray-950/40',
  header: 'dcf-chat-history__header flex flex-col gap-2 border-b border-gray-200 p-4 dark:border-gray-700',
  title: 'dcf-chat-history__title m-0 text-sm font-semibold text-gray-900 dark:text-white',
  headerActions: 'dcf-chat-history__header-actions flex items-center gap-2',
  newChat:
    'dcf-chat-history__new dcf-touch-target flex min-h-11 min-w-11 flex-1 items-center justify-center gap-2 rounded-lg border border-primary-300 bg-primary-50 px-3 text-sm font-semibold text-primary-800 hover:bg-primary-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-600 focus-visible:outline-offset-2 dark:border-primary-800 dark:bg-primary-950 dark:text-primary-200 dark:hover:bg-primary-900 dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight]',
  close:
    'dcf-chat-history__close dcf-touch-target flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-gray-300 text-gray-600 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-600 focus-visible:outline-offset-2 dark:border-gray-700 dark:text-gray-300 dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight]',
  list: 'dcf-chat-history__list m-0 flex min-h-0 flex-1 list-none flex-col gap-1 overflow-y-auto p-2',
  entry: 'dcf-chat-history__entry block min-w-0',
  skeletonRow: 'dcf-chat-history__skeleton-row flex items-start gap-2 p-2',
  skeletonAvatar:
    'dcf-chat-history__skeleton-avatar h-8 w-8 shrink-0 animate-pulse rounded-full bg-gray-200 motion-reduce:animate-none dark:bg-gray-700',
  skeletonLines: 'dcf-chat-history__skeleton-lines flex min-w-0 flex-1 flex-col gap-2 pt-1',
  skeletonLine:
    'dcf-chat-history__skeleton-line h-2 animate-pulse rounded-full bg-gray-200 motion-reduce:animate-none dark:bg-gray-700',
  skeletonShort: 'dcf-chat-history__skeleton-line--short w-1/2',
  status:
    'dcf-chat-history__status flex items-center justify-center gap-2 p-3 text-center text-sm text-gray-600 dark:text-gray-300',
  empty: 'dcf-chat-history__empty flex flex-1 items-center justify-center p-4 text-center',
  emptyComponent: 'dcf-chat-history__empty-component w-full',
  more: 'dcf-chat-history__more block min-w-0 pt-2',
  loadMore:
    'dcf-chat-history__load-more dcf-touch-target flex min-h-11 min-w-11 w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-gray-50 px-3 text-sm text-gray-800 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-600 focus-visible:outline-offset-2 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight]',
} as const satisfies IChatHistoryTheme;
