/**
 * @module agent/components/chat-structured-object/theme
 * @description Visual slots of the chat structured object component.
 * @summary Holds the interface and the class map that belong only to the structured object: the
 * root surface, the header and state badge, both empty variants, the flattened rows, the waiting
 * line, the raw viewer wrapper and the commit history. Every slot is a documented Tailwind palette
 * utility with its `dark:` counterpart in the same string.
 */

/**
 * @description Class map describing the visual contract of the chat structured object.
 * @summary Every slot is a plain Tailwind class string with a stable `dcf-` hook. Palette-dependent
 * surfaces carry their `dark:` counterparts in the same string, so light and dark never drift
 * apart. The `state` map mirrors the two viewer states (`ghost`, `committed`) plus the nested-row
 * and ghost-row tints, each kept as its own class string so the template needs no extra state key.
 * @property {string} root - Root surface classes (border, radius, background and text colour).
 * @property {string} header - Header row classes (title and state badge layout, bottom border).
 * @property {string} title - Header title classes.
 * @property {string} stateLabel - State badge classes (base pill shape and muted colour).
 * @property {string} empty - Explanatory empty-state wrapper classes.
 * @property {string} emptyIcon - Empty-state icon classes (primary accent).
 * @property {string} emptyTitle - Empty-state title classes.
 * @property {string} emptyMessage - Empty-state message classes.
 * @property {string} emptyLine - Compact empty-state line classes.
 * @property {string} raw - Raw viewer wrapper classes.
 * @property {string} rows - Flattened rows list classes (scrollable, bounded height).
 * @property {string} row - One flattened row classes.
 * @property {string} key - Row key classes (monospace, muted, wrapping).
 * @property {string} value - Row value classes (monospace, flexible, wrapping).
 * @property {string} waiting - Waiting line classes shown while streaming.
 * @property {string} history - History section classes.
 * @property {string} historyTitle - History heading classes.
 * @property {string} historyList - History list classes.
 * @property {string} historyItem - History item wrapper classes.
 * @property {string} historyButton - History button classes applied through the button
 * `className` input.
 * @property {string} historyRun - History run label classes.
 * @property {string} historySummary - History summary classes (single-line ellipsis).
 * @property {string} historyTime - History timestamp classes.
 * @property {object} state - State-dependent class map.
 * @property {string} state.ghost - Root marker class while the value streams.
 * @property {string} state.stateLabelGhost - State badge classes while the value streams.
 * @property {string} state.rowsGhost - Ghost text colour inherited by the row values.
 * @property {string} state.committed - Root-companion marker class once the value is committed.
 * @property {string} state.container - Muted colour inherited by object/array rows and their
 * values.
 * @interface IChatStructuredObjectTheme
 * @memberOf module:agent/components/chat-structured-object/theme
 */
export interface IChatStructuredObjectTheme {
  readonly root: string;
  readonly header: string;
  readonly title: string;
  readonly stateLabel: string;
  readonly empty: string;
  readonly emptyIcon: string;
  readonly emptyTitle: string;
  readonly emptyMessage: string;
  readonly emptyLine: string;
  readonly raw: string;
  readonly rows: string;
  readonly row: string;
  readonly key: string;
  readonly value: string;
  readonly waiting: string;
  readonly history: string;
  readonly historyTitle: string;
  readonly historyList: string;
  readonly historyItem: string;
  readonly historyButton: string;
  readonly historyRun: string;
  readonly historySummary: string;
  readonly historyTime: string;
  readonly state: {
    readonly ghost: string;
    readonly stateLabelGhost: string;
    readonly rowsGhost: string;
    readonly committed: string;
    readonly container: string;
  };
}

/**
 * @description Concrete theme of the chat structured object component.
 * @summary Exhaustive class map consumed by the template and the `elementClass` computed value;
 * kept in sync with the {@link IChatStructuredObjectTheme} contract through
 * `as const satisfies`.
 * @const chatStructuredObjectTheme
 * @type {IChatStructuredObjectTheme}
 * @memberOf module:agent/components/chat-structured-object/theme
 */
export const chatStructuredObjectTheme = {
  root: 'dcf-chat-structured-object overflow-hidden rounded-lg border border-gray-200 bg-white text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100',
  header:
    'dcf-chat-structured-object__header flex items-center gap-2 border-b border-gray-200 px-3 py-2 dark:border-gray-700',
  title: 'dcf-chat-structured-object__title m-0 text-sm font-semibold',
  stateLabel:
    'dcf-chat-structured-object__state ml-auto inline-flex items-center gap-1 rounded-full border border-gray-300 px-2 py-1 text-[0.68rem] uppercase tracking-wide text-gray-500 dark:border-gray-700 dark:text-gray-400',
  empty: 'dcf-chat-structured-object__empty flex items-start gap-2 p-3 text-gray-500 dark:text-gray-400',
  emptyIcon: 'dcf-chat-structured-object__empty-icon shrink-0 text-primary-600 dark:text-primary-400',
  emptyTitle: 'dcf-chat-structured-object__empty-title m-0 text-sm font-semibold text-gray-900 dark:text-gray-100',
  emptyMessage: 'dcf-chat-structured-object__empty-message m-0 text-xs leading-5',
  emptyLine: 'dcf-chat-structured-object__empty-line m-0 p-3 text-xs text-gray-500 dark:text-gray-400',
  raw: 'dcf-chat-structured-object__raw block p-2',
  rows: 'dcf-chat-structured-object__rows m-0 max-h-96 list-none overflow-auto py-1',
  row: 'dcf-chat-structured-object__row flex items-baseline gap-2 px-3 py-1 text-xs leading-5',
  key: 'dcf-chat-structured-object__key min-w-24 flex-none wrap-anywhere font-mono text-gray-500 dark:text-gray-400',
  value: 'dcf-chat-structured-object__value min-w-0 flex-1 wrap-anywhere font-mono',
  waiting: 'dcf-chat-structured-object__waiting m-0 px-3 py-2 text-xs italic text-gray-500 dark:text-gray-400',
  history: 'dcf-chat-structured-object__history border-t border-gray-200 px-3 py-2 dark:border-gray-700',
  historyTitle:
    'dcf-chat-structured-object__history-title mb-1 text-[0.7rem] uppercase tracking-wide text-gray-500 dark:text-gray-400',
  historyList: 'dcf-chat-structured-object__history-list m-0 grid list-none gap-1 p-0',
  historyItem: 'dcf-chat-structured-object__history-item min-w-0',
  historyButton:
    'dcf-chat-structured-object__history-button flex min-h-11 min-w-[24px] w-full cursor-pointer items-baseline gap-2 rounded-md border border-transparent bg-transparent px-2 py-1 text-left text-xs hover:border-gray-300 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 dark:hover:border-gray-700 dark:hover:bg-gray-800 dark:focus-visible:outline-primary-300 forced-colors:border-[ButtonText]',
  historyRun: 'dcf-chat-structured-object__history-run flex-none font-mono text-gray-900 dark:text-gray-100',
  historySummary:
    'dcf-chat-structured-object__history-summary min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-gray-500 dark:text-gray-400',
  historyTime: 'dcf-chat-structured-object__history-time flex-none text-[0.66rem] text-gray-500 dark:text-gray-400',
  state: {
    ghost: 'dcf-chat-structured-object--ghost',
    stateLabelGhost:
      'dcf-chat-structured-object__state--ghost border-primary-600 text-primary-700 dark:border-primary-400 dark:text-primary-300',
    rowsGhost: 'dcf-chat-structured-object__rows--ghost text-gray-600 dark:text-gray-300',
    committed: 'dcf-chat-structured-object--committed',
    container: 'dcf-chat-structured-object__row--container text-gray-500 dark:text-gray-400',
  },
} as const satisfies IChatStructuredObjectTheme;
