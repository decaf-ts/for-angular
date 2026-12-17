/**
 * @module agent/components/chat-knowledge-base-selector/theme
 * @description Visual slots for the chat knowledge base selection dialog.
 * @summary Keeps the modal shell, dialog chrome, entry rows, upload queue and footer on the
 * local Tailwind palette. Every slot maps 1:1 to a `theme.*` binding in
 * `chat-knowledge-base-selector.component.html`.
 */

/**
 * @description Visual slots of the knowledge base selection dialog.
 * @summary Groups the overlay (`root`, `backdrop`, `panel`), the header actions, the loading
 * skeletons, the empty state, the toolbar, the entry rows, the upload queue and the footer.
 * The `iconButton` and `danger` slots are shared by the header and per-row icon controls.
 *
 * @interface IChatKnowledgeBaseSelectorTheme
 * @memberOf module:agent/components/chat-knowledge-base-selector/theme
 */
export interface IChatKnowledgeBaseSelectorTheme {
  readonly root: string;
  readonly backdrop: string;
  readonly panel: string;
  readonly header: string;
  readonly heading: string;
  readonly title: string;
  readonly badge: string;
  readonly headerActions: string;
  readonly iconButton: string;
  readonly fileInput: string;
  readonly body: string;
  readonly status: string;
  readonly skeletonRow: string;
  readonly skeletonCheck: string;
  readonly skeletonLines: string;
  readonly skeletonLine: string;
  readonly skeletonLineShort: string;
  readonly empty: string;
  readonly emptyState: string;
  readonly emptyText: string;
  readonly uploadAction: string;
  readonly toolbar: string;
  readonly selectAll: string;
  readonly clear: string;
  readonly list: string;
  readonly row: string;
  readonly entry: string;
  readonly entryCheckbox: string;
  readonly entryName: string;
  readonly entryMeta: string;
  readonly entryActions: string;
  readonly danger: string;
  readonly queue: string;
  readonly queueTitle: string;
  readonly queueList: string;
  readonly queueRow: string;
  readonly queueName: string;
  readonly queueStatus: string;
  readonly queueDismiss: string;
  readonly footer: string;
  readonly footerCount: string;
  readonly done: string;
}

/**
 * @description Tailwind class strings of the knowledge base selection dialog.
 * @summary Single palette source for the template, its skeleton rows, empty and toolbar states,
 * the entry rows and the serial upload queue. Class strings are asserted slot by slot through
 * the rendered DOM in `chat-knowledge-base-selector.component.spec.ts`.
 *
 * @const chatKnowledgeBaseSelectorTheme
 * @type {IChatKnowledgeBaseSelectorTheme}
 * @memberOf module:agent/components/chat-knowledge-base-selector/theme
 */
export const chatKnowledgeBaseSelectorTheme = {
  root: 'dcf-chat-knowledge-base-selector chat-knowledge-base fixed inset-0 z-50 flex items-center justify-center p-4',
  backdrop: 'chat-knowledge-base__backdrop absolute inset-0 bg-slate-950/50',
  panel:
    'chat-knowledge-base__panel relative z-20 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-gray-200 bg-white text-gray-900 shadow-2xl dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100',
  header:
    'chat-knowledge-base__header flex items-start justify-between gap-4 border-b border-gray-200 p-4 dark:border-gray-700',
  heading: 'chat-knowledge-base__heading flex min-w-0 items-center gap-3',
  title: 'chat-knowledge-base__title m-0 text-base font-semibold',
  badge:
    'chat-knowledge-base__badge inline-flex min-h-6 min-w-6 items-center justify-center rounded-full bg-teal-100 px-2 text-xs font-semibold text-teal-900 dark:bg-teal-900 dark:text-teal-100',
  headerActions: 'chat-knowledge-base__header-actions flex items-center gap-2',
  iconButton:
    'chat-knowledge-base__icon-button inline-flex min-h-6 min-w-6 items-center justify-center rounded-md bg-transparent p-1 text-gray-700 outline-none hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-200 dark:hover:bg-gray-800 dark:focus-visible:outline-cyan-600',
  fileInput: 'chat-knowledge-base__file-input sr-only absolute h-px w-px opacity-0',
  body: 'chat-knowledge-base__body min-h-0 flex-1 space-y-3 overflow-y-auto p-4',
  status: 'chat-knowledge-base__status m-0 text-center text-sm text-gray-600 dark:text-gray-400',
  skeletonRow:
    'chat-knowledge-base__skeleton-row flex animate-pulse items-center gap-3 rounded-lg border border-gray-200 p-3 dark:border-gray-700',
  skeletonCheck: 'chat-knowledge-base__skeleton-check h-5 w-5 rounded bg-gray-200 dark:bg-gray-700',
  skeletonLines: 'chat-knowledge-base__skeleton-lines flex flex-1 flex-col gap-2',
  skeletonLine: 'chat-knowledge-base__skeleton-line h-3 w-3/4 rounded bg-gray-200 dark:bg-gray-700',
  skeletonLineShort: 'chat-knowledge-base__skeleton-line--short h-2 w-1/3 rounded bg-gray-100 dark:bg-gray-800',
  empty: 'chat-knowledge-base__empty flex flex-col items-center gap-3 py-8 text-center',
  emptyState: 'border-0 bg-transparent p-0 shadow-none',
  emptyText: 'chat-knowledge-base__empty-text m-0 text-sm text-gray-600 dark:text-gray-400',
  uploadAction:
    'chat-knowledge-base__upload-action inline-flex min-h-6 items-center gap-2 rounded-md bg-cyan-700 px-3 py-1 text-sm font-medium text-white outline-none hover:bg-cyan-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 dark:bg-cyan-600 dark:text-gray-950 dark:hover:bg-teal-200 dark:focus-visible:outline-cyan-600',
  toolbar:
    'chat-knowledge-base__toolbar flex items-center justify-between gap-3 border-b border-gray-200 pb-3 dark:border-gray-700',
  selectAll: 'chat-knowledge-base__select-all',
  clear:
    'chat-knowledge-base__clear inline-flex min-h-6 items-center rounded-md bg-transparent px-2 py-1 text-sm text-cyan-700 outline-none hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 dark:text-teal-200 dark:hover:bg-gray-800 dark:focus-visible:outline-cyan-600',
  list: 'chat-knowledge-base__list m-0 flex list-none flex-col gap-2 p-0',
  row: 'chat-knowledge-base__row flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3 dark:border-gray-700',
  entry: 'chat-knowledge-base__entry flex min-w-0 flex-1 flex-col gap-1',
  entryCheckbox:
    'dcf-chat-knowledge-base-selector__entry-checkbox h-6 w-6 shrink-0 cursor-pointer accent-primary-600 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade dark:focus-visible:outline-primary-tint forced-colors:appearance-auto forced-colors:forced-color-adjust-auto',
  entryName: 'chat-knowledge-base__entry-name',
  entryMeta: 'chat-knowledge-base__entry-meta pl-8 text-xs text-gray-500 dark:text-gray-400',
  entryActions: 'chat-knowledge-base__entry-actions flex shrink-0 items-center gap-1',
  danger:
    'chat-knowledge-base__icon-button chat-knowledge-base__icon-button--danger inline-flex min-h-6 min-w-6 items-center justify-center rounded-md bg-transparent p-1 text-red-700 outline-none hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:cursor-not-allowed disabled:opacity-40 dark:text-red-300 dark:hover:bg-red-950 dark:focus-visible:outline-red-300',
  queue: 'chat-knowledge-base__queue rounded-lg border border-gray-200 p-3 dark:border-gray-700',
  queueTitle: 'chat-knowledge-base__queue-title mb-2 mt-0 text-sm font-semibold',
  queueList: 'chat-knowledge-base__queue-list m-0 flex list-none flex-col gap-2 p-0',
  queueRow: 'chat-knowledge-base__queue-row flex min-h-6 items-center gap-2 text-sm',
  queueName: 'chat-knowledge-base__queue-name min-w-0 flex-1 truncate',
  queueStatus: 'chat-knowledge-base__queue-status text-xs text-gray-500 dark:text-gray-400',
  queueDismiss:
    'chat-knowledge-base__queue-dismiss inline-flex min-h-6 min-w-6 items-center justify-center rounded bg-transparent text-gray-600 outline-none hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:focus-visible:outline-cyan-600',
  footer:
    'chat-knowledge-base__footer flex items-center justify-between gap-3 border-t border-gray-200 p-4 dark:border-gray-700',
  footerCount: 'chat-knowledge-base__footer-count text-sm text-gray-600 dark:text-gray-400',
  done: 'chat-knowledge-base__done inline-flex min-h-6 items-center rounded-md bg-cyan-700 px-4 py-1 text-sm font-semibold text-white outline-none hover:bg-cyan-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 dark:bg-cyan-600 dark:text-gray-950 dark:hover:bg-teal-200 dark:focus-visible:outline-cyan-600',
} as const satisfies IChatKnowledgeBaseSelectorTheme;
