/**
 * @module harness-ui/chat/session-activities/theme
 * @description Tailwind class slots of the harness session activities group.
 * @summary Holds the class strings rendered by
 * {@link HarnessSessionActivitiesComponent}. Every slot is a plain Tailwind class
 * string; a class that changes between palettes carries its `dark:` counterpart
 * in the same string. The `dot` slot is keyed by every
 * `SessionActivityItemStatus`, so each status paints its own indicator.
 */
import type { SessionActivityItemStatus } from '@decaf-ts/ui-decorators/plugin';

/**
 * @description Tailwind class slots rendered by the session activities group.
 * @property {string} root - Group surface, border, padding and vertical rhythm.
 * @property {string} header - Collapsible header row.
 * @property {string} toggle - Native toggle button, typography and focus ring.
 * @property {string} chevron - Rotation glyph of the toggle.
 * @property {string} total - Live total badge inside the toggle.
 * @property {string} sections - Expanded body holding every section.
 * @property {string} section - One contributor section.
 * @property {string} sectionHeader - Section heading row.
 * @property {string} sectionTitle - Section heading typography.
 * @property {string} count - Live per-section count badge.
 * @property {string} items - Item list reset.
 * @property {string} item - One activity item row.
 * @property {Readonly<Record<SessionActivityItemStatus, string>>} dot - Status indicator per item status.
 * @property {string} text - Item text column.
 * @property {string} itemText - Primary item text with ellipsis.
 * @property {string} itemDetail - Secondary item detail with ellipsis.
 * @property {string} time - Trailing literal time label.
 * @property {string} status - Trailing status label.
 * @interface IHarnessSessionActivitiesTheme
 * @memberOf module:harness-ui/chat/session-activities/theme
 */
export interface IHarnessSessionActivitiesTheme {
  readonly root: string;
  readonly header: string;
  readonly toggle: string;
  readonly chevron: string;
  readonly total: string;
  readonly sections: string;
  readonly section: string;
  readonly sectionHeader: string;
  readonly sectionTitle: string;
  readonly count: string;
  readonly items: string;
  readonly item: string;
  readonly dot: Readonly<Record<SessionActivityItemStatus, string>>;
  readonly text: string;
  readonly itemText: string;
  readonly itemDetail: string;
  readonly time: string;
  readonly status: string;
}

/** @description Tailwind classes consumed by the session activities template. @const harnessSessionActivitiesTheme @type {IHarnessSessionActivitiesTheme} */
export const harnessSessionActivitiesTheme = {
  root: 'dcf-harness-session-activities flex flex-col gap-1.5 rounded-[10px] border border-gray-200 bg-white px-2 pt-1.5 pb-2 dark:border-gray-700 dark:bg-white/[0.03]',
  header: 'dcf-harness-session-activities__head flex items-center',
  toggle:
    'dcf-harness-session-activities__toggle flex min-h-6 w-full cursor-pointer items-center gap-1.5 rounded border-0 bg-transparent px-0 py-0.5 text-[11px] font-bold tracking-[0.03em] text-gray-500 uppercase hover:text-gray-700 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:text-gray-400 dark:hover:text-gray-200 dark:focus-visible:outline-primary-400',
  chevron: 'dcf-harness-session-activities__chevron w-[10px] text-[9px] leading-none',
  total:
    'dcf-harness-session-activities__total ml-auto rounded-full bg-gray-100 px-[7px] text-[10px] text-gray-500 dark:bg-white/10 dark:text-gray-400',
  sections: 'dcf-harness-session-activities__sections flex flex-col gap-2',
  section: 'dcf-harness-session-activities__section flex flex-col gap-1',
  sectionHeader: 'dcf-harness-session-activities__section-head flex items-center gap-1.5',
  sectionTitle: 'dcf-harness-session-activities__section-title m-0 text-[11px] font-[650] text-gray-900 dark:text-white',
  count:
    'dcf-harness-session-activities__count rounded-full bg-gray-100 px-1.5 text-[9.5px] tabular-nums text-gray-500 dark:bg-white/10 dark:text-gray-400',
  items: 'dcf-harness-session-activities__items m-0 flex list-none flex-col gap-0.5 p-0',
  item: 'dcf-harness-session-activities__item flex items-baseline gap-1.5 py-0.5 text-[11px] text-gray-900 dark:text-white',
  dot: {
    attention: 'dcf-harness-session-activities__dot h-1.5 w-1.5 flex-none rounded-full bg-warning-500 dark:bg-warning-400',
    running: 'dcf-harness-session-activities__dot h-1.5 w-1.5 flex-none rounded-full bg-primary-500 dark:bg-primary-400',
    waiting: 'dcf-harness-session-activities__dot h-1.5 w-1.5 flex-none rounded-full bg-gray-400 dark:bg-gray-500',
    done: 'dcf-harness-session-activities__dot h-1.5 w-1.5 flex-none rounded-full bg-success-500 dark:bg-success-400',
    failed: 'dcf-harness-session-activities__dot h-1.5 w-1.5 flex-none rounded-full bg-error-500 dark:bg-error-400',
    canceled: 'dcf-harness-session-activities__dot h-1.5 w-1.5 flex-none rounded-full bg-gray-300 dark:bg-gray-600',
    inactive: 'dcf-harness-session-activities__dot h-1.5 w-1.5 flex-none rounded-full bg-gray-300 dark:bg-gray-600',
  },
  text: 'dcf-harness-session-activities__text flex min-w-0 flex-col',
  itemText: 'dcf-harness-session-activities__item-text truncate',
  itemDetail: 'dcf-harness-session-activities__item-detail truncate text-[9.5px] text-gray-500 dark:text-gray-400',
  time: 'dcf-harness-session-activities__time text-[9.5px] tabular-nums text-gray-500 dark:text-gray-400',
  status:
    'dcf-harness-session-activities__status ml-auto whitespace-nowrap text-[9.5px] text-gray-500 dark:text-gray-400',
} as const satisfies IHarnessSessionActivitiesTheme;
