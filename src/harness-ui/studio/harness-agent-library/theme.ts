/**
 * @module harness-ui/studio/harness-agent-library/theme
 * @description Tailwind class slots of the harness agent studio library screen.
 * @summary Holds the class strings rendered by {@link HarnessAgentLibrary}.
 * Every slot is a plain Tailwind class string; a class that changes between
 * palettes carries its `dark:` counterpart in the same string, and every colour
 * comes from the library palette. `cardActive` and `cardPublishDraft` are
 * complete class strings: they repeat their base slot classes plus the state
 * modifiers, so the template binds ONE slot per element state. The studio grid
 * stacks to one column, goes to two columns from `md` (with the bench spanning
 * both) and to three columns from `xl`.
 */

/**
 * @description Tailwind class slots rendered by the agent studio library.
 * @summary Colours come from the palette (`gray-*`, `white`, `primary-*`,
 * `success-*`, `error-*`); there is no off-palette hex. Text-like controls carry
 * the library focus pattern, buttons and cards keep their focus-visible outline,
 * and every state slot is a complete class string so the template binds one
 * theme slot per element state.
 * @property {string} root - Root page column flow, padding and text colour.
 * @property {string} header - Header row holding the title and the actions.
 * @property {string} headerActions - Header action row.
 * @property {string} title - Page title typography.
 * @property {string} link - Extra classes of a router-link action.
 * @property {string} button - Neutral action button and router-link, including its focus ring.
 * @property {string} alert - Error banner text.
 * @property {string} status - Saved/published message text.
 * @property {string} studio - Three-to-two-to-one column studio grid.
 * @property {string} list - Agent list aside surface, border and rhythm.
 * @property {string} listHead - Agent list head row.
 * @property {string} listTitle - Agent list title typography.
 * @property {string} search - Search filter control with the focus pattern.
 * @property {string} group - Uppercase agents count label.
 * @property {string} card - One agent card, including its hover and focus ring.
 * @property {string} cardActive - Selected agent card; repeats the `card` classes plus the brand modifiers.
 * @property {string} avatar - Round initials avatar of one agent card.
 * @property {string} cardBody - Card text column.
 * @property {string} cardName - Agent name typography.
 * @property {string} cardRole - Agent description line with ellipsis.
 * @property {string} cardMeta - Agent model/revision line with ellipsis.
 * @property {string} cardPublish - Published revision badge.
 * @property {string} cardPublishDraft - Draft badge; repeats the `cardPublish` classes plus the muted modifiers.
 * @property {string} empty - Empty filtered list notice.
 * @property {string} listFoot - Footer note under the agent list.
 * @property {string} editor - Editor column hosting the editor and the versions.
 * @property {string} bench - Test bench aside surface; spans the grid below `xl`.
 * @property {string} subtitle - Versions section heading typography.
 * @property {string} versions - Versions section column flow.
 * @property {string} version - One version row.
 * @interface IHarnessAgentLibraryTheme
 * @memberOf module:harness-ui/studio/harness-agent-library/theme
 */
export interface IHarnessAgentLibraryTheme {
  readonly root: string;
  readonly header: string;
  readonly headerActions: string;
  readonly title: string;
  readonly link: string;
  readonly button: string;
  readonly alert: string;
  readonly status: string;
  readonly studio: string;
  readonly list: string;
  readonly listHead: string;
  readonly listTitle: string;
  readonly search: string;
  readonly group: string;
  readonly card: string;
  readonly cardActive: string;
  readonly avatar: string;
  readonly cardBody: string;
  readonly cardName: string;
  readonly cardRole: string;
  readonly cardMeta: string;
  readonly cardPublish: string;
  readonly cardPublishDraft: string;
  readonly empty: string;
  readonly listFoot: string;
  readonly editor: string;
  readonly bench: string;
  readonly subtitle: string;
  readonly versions: string;
  readonly version: string;
}

/** @description Tailwind classes consumed by the agent library template. @const harnessAgentLibraryTheme @type {IHarnessAgentLibraryTheme} */
export const harnessAgentLibraryTheme = {
  root: 'dcf-harness-agent-library flex flex-col gap-3 p-4 text-gray-900 dark:text-white',
  header: 'dcf-harness-agent-library__header flex flex-wrap items-center justify-between gap-2',
  headerActions: 'dcf-harness-agent-library__header-actions flex flex-wrap items-center gap-1.5',
  title: 'dcf-harness-agent-library__title m-0 text-xl font-[650]',
  link: 'dcf-harness-agent-library__link no-underline',
  button:
    'dcf-harness-agent-library__button min-h-6 cursor-pointer rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-gray-900 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:border-gray-600 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08] dark:focus-visible:outline-primary-400',
  alert: 'dcf-harness-agent-library__alert m-0 text-error-600 dark:text-error-400',
  status: 'dcf-harness-agent-library__status m-0 text-sm text-gray-500 dark:text-gray-400',
  studio:
    'dcf-harness-agent-library__studio grid grid-cols-1 items-start gap-3 md:grid-cols-[minmax(12rem,16rem)_minmax(0,1fr)] xl:grid-cols-[minmax(13rem,16rem)_minmax(0,1fr)_minmax(16rem,20rem)]',
  list: 'dcf-harness-agent-library__list flex flex-col gap-1.5 rounded-xl border border-gray-200 bg-white p-2 dark:border-gray-700 dark:bg-white/[0.03]',
  listHead: 'dcf-harness-agent-library__list-head flex items-center justify-between px-1 py-0.5',
  listTitle: 'dcf-harness-agent-library__list-title text-[0.8125rem] font-bold',
  search:
    'dcf-harness-agent-library__search min-h-[30px] rounded-lg border border-gray-300 bg-white px-2 font-[inherit] text-xs text-gray-900 focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:focus:border-primary-300 dark:focus:ring-primary-300/20',
  group:
    'dcf-harness-agent-library__group px-1 pt-2 pb-0.5 text-[0.625rem] font-bold tracking-[0.06em] text-gray-500 uppercase dark:text-gray-400',
  card: 'dcf-harness-agent-library__card flex w-full cursor-pointer items-center gap-2 rounded-lg border border-transparent bg-transparent px-2 py-2 text-left text-gray-900 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:text-white dark:hover:bg-white/[0.06] dark:focus-visible:outline-primary-400',
  cardActive:
    'dcf-harness-agent-library__card dcf-harness-agent-library__card--active flex w-full cursor-pointer items-center gap-2 rounded-lg border border-primary-500 bg-primary-50 px-2 py-2 text-left text-gray-900 hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:border-primary-400 dark:bg-primary-500/[0.12] dark:text-white dark:hover:bg-primary-500/[0.12] dark:focus-visible:outline-primary-400',
  avatar:
    'dcf-harness-agent-library__avatar grid h-6 w-6 flex-none place-items-center rounded-full bg-primary-600 text-[9px] font-bold text-white dark:bg-primary-500',
  cardBody: 'dcf-harness-agent-library__card-body flex min-w-0 flex-col gap-px',
  cardName: 'dcf-harness-agent-library__card-name text-[0.8125rem] font-semibold',
  cardRole:
    'dcf-harness-agent-library__card-role max-w-[11rem] truncate text-[0.68rem] text-gray-500 dark:text-gray-400',
  cardMeta:
    'dcf-harness-agent-library__card-meta max-w-[11rem] truncate text-[0.6875rem] text-gray-500 dark:text-gray-400',
  cardPublish:
    'dcf-harness-agent-library__card-publish ms-auto text-[0.625rem] font-semibold text-success-600 dark:text-success-400',
  cardPublishDraft:
    'dcf-harness-agent-library__card-publish dcf-harness-agent-library__card-publish--draft ms-auto text-[0.625rem] font-medium text-gray-500 dark:text-gray-400',
  empty: 'dcf-harness-agent-library__empty m-0 text-[0.8125rem] text-gray-500 dark:text-gray-400',
  listFoot:
    'dcf-harness-agent-library__list-foot mt-auto border-t border-gray-200 px-1 pt-2 pb-0.5 text-[0.625rem] text-gray-500 dark:border-gray-700 dark:text-gray-400',
  editor: 'dcf-harness-agent-library__editor flex min-w-0 flex-col gap-4',
  bench:
    'dcf-harness-agent-library__bench min-w-0 rounded-xl border border-gray-200 bg-white p-2 md:col-span-2 xl:sticky xl:top-3 xl:col-span-1 dark:border-gray-700 dark:bg-white/[0.03]',
  subtitle: 'dcf-harness-agent-library__subtitle m-0 mb-1.5 text-[0.9375rem] font-[650]',
  versions: 'dcf-harness-agent-library__versions flex flex-col',
  version: 'dcf-harness-agent-library__version flex justify-between text-xs text-gray-900 dark:text-white',
} as const satisfies IHarnessAgentLibraryTheme;
