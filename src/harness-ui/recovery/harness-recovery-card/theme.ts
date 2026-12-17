/**
 * @module harness-ui/recovery/harness-recovery-card/theme
 * @description Tailwind class slots of the inline recovery card.
 * @summary Holds the class strings rendered by
 * {@link HarnessRecoveryCardComponent}. Every slot is a plain Tailwind class
 * string; a class that changes between palettes carries its `dark:` counterpart
 * in the same string, and every color comes from the library palette
 * (`gray-*`, `warning-*`, `error-*`, `primary-*`). There is no off-palette hex
 * and no custom property.
 */

/**
 * @description Tailwind class slots rendered by the recovery card.
 * @summary Covers the card surface, the header with its warning icon, title,
 * subtitle and policy chip, the crash-loop and error notices, the progress row
 * with its title/meta/error/note cells and per-row actions, the all-actions row,
 * the "+N more" note and the earlier-runs section. Action buttons keep one
 * keyboard focus ring; the primary variant paints the brand fill.
 * @property {string} root - Card surface with the warning border and left rule.
 * @property {string} header - Header row holding the icon, heading and chip.
 * @property {string} icon - Decorative warning glyph.
 * @property {string} heading - Heading column that fills the header row.
 * @property {string} title - Card title.
 * @property {string} subtitle - Card subtitle and policy sentence.
 * @property {string} policy - Effective-policy chip.
 * @property {string} crash - Crash-loop notice surface.
 * @property {string} error - Card-level error text.
 * @property {string} list - Progress row list reset.
 * @property {string} row - One progress row surface.
 * @property {string} rowMain - Row text column.
 * @property {string} rowTitle - Row title with ellipsis.
 * @property {string} rowMeta - Row progress label.
 * @property {string} rowError - Failed-row diagnostic.
 * @property {string} rowNote - Crash-loop row note.
 * @property {string} rowActions - Per-row action group.
 * @property {string} button - Secondary action button with its focus ring.
 * @property {string} buttonPrimary - Primary action button with its focus ring.
 * @property {string} actions - Resume all / Dismiss all row.
 * @property {string} more - "+N more sessions need a decision" note.
 * @property {string} earlier - Earlier-runs section with its top rule.
 * @property {string} earlierTitle - Earlier-runs heading.
 * @property {string} earlierRun - One earlier-run row.
 * @property {string} earlierMeta - Earlier-run session count.
 * @interface IHarnessRecoveryCardTheme
 * @memberOf module:harness-ui/recovery/harness-recovery-card/theme
 */
export interface IHarnessRecoveryCardTheme {
  readonly root: string;
  readonly header: string;
  readonly icon: string;
  readonly heading: string;
  readonly title: string;
  readonly subtitle: string;
  readonly policy: string;
  readonly crash: string;
  readonly error: string;
  readonly list: string;
  readonly row: string;
  readonly rowMain: string;
  readonly rowTitle: string;
  readonly rowMeta: string;
  readonly rowError: string;
  readonly rowNote: string;
  readonly rowActions: string;
  readonly button: string;
  readonly buttonPrimary: string;
  readonly actions: string;
  readonly more: string;
  readonly earlier: string;
  readonly earlierTitle: string;
  readonly earlierRun: string;
  readonly earlierMeta: string;
}

/**
 * @description Theme of the inline recovery card.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IHarnessRecoveryCardTheme} is
 * covered. The `dcf-harness-recovery-card*` hook classes ride along with the
 * slots as stable selectors for consumers.
 * @const harnessRecoveryCardTheme
 * @type {IHarnessRecoveryCardTheme}
 * @memberOf module:harness-ui/recovery/harness-recovery-card/theme
 */
export const harnessRecoveryCardTheme = {
  root:
    'dcf-harness-recovery-card flex flex-col gap-2.5 rounded-[10px] border border-warning-300 border-s-[3px] border-s-warning-500 bg-white px-4 py-[0.85rem] text-gray-900 dark:border-warning-500/40 dark:border-s-warning-400 dark:bg-white/[0.03] dark:text-white',
  header: 'dcf-harness-recovery-card__head flex items-start gap-2.5',
  icon: 'dcf-harness-recovery-card__icon flex-none text-[1.05rem] leading-[1.4] text-warning-600 dark:text-warning-400',
  heading: 'dcf-harness-recovery-card__heading min-w-0 flex-1',
  title:
    'dcf-harness-recovery-card__title m-0 text-[0.98rem] font-[650] text-gray-900 dark:text-white',
  subtitle:
    'dcf-harness-recovery-card__subtitle mt-[0.2rem] mb-0 text-[0.85rem] leading-[1.35] text-gray-500 dark:text-gray-400',
  policy:
    'dcf-harness-recovery-card__policy flex-none self-start rounded-full border border-gray-200 bg-transparent px-[0.55rem] py-[0.15rem] text-[0.72rem] font-semibold text-gray-500 dark:border-gray-700 dark:text-gray-400',
  crash:
    'dcf-harness-recovery-card__crash m-0 rounded-md bg-warning-50 px-2.5 py-[0.35rem] text-[0.8rem] text-warning-700 dark:bg-warning-500/10 dark:text-warning-400',
  error: 'dcf-harness-recovery-card__error m-0 text-[0.8rem] text-error-600 dark:text-error-400',
  list: 'dcf-harness-recovery-card__list m-0 flex list-none flex-col gap-[0.4rem] p-0',
  row:
    'dcf-harness-recovery-card__row flex items-center gap-2.5 rounded-lg border border-gray-200 bg-transparent px-[0.6rem] py-2 dark:border-gray-700',
  rowMain: 'dcf-harness-recovery-card__row-main flex min-w-0 flex-1 flex-col gap-px',
  rowTitle:
    'dcf-harness-recovery-card__row-title overflow-hidden text-[0.88rem] font-semibold text-ellipsis whitespace-nowrap text-gray-900 dark:text-white',
  rowMeta:
    'dcf-harness-recovery-card__row-meta text-[0.76rem] text-gray-500 dark:text-gray-400',
  rowError:
    'dcf-harness-recovery-card__row-error text-[0.76rem] text-error-600 dark:text-error-400',
  rowNote:
    'dcf-harness-recovery-card__row-note text-[0.76rem] font-semibold text-warning-700 dark:text-warning-400',
  rowActions: 'dcf-harness-recovery-card__row-actions flex flex-none gap-[0.4rem]',
  button:
    'dcf-harness-recovery-card__button cursor-pointer rounded-[7px] border border-gray-200 bg-white px-[0.7rem] py-[0.34rem] text-[0.8rem] [font:inherit] text-gray-900 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-white/[0.03] dark:text-white dark:hover:bg-white/[0.06] dark:focus-visible:outline-primary-400',
  buttonPrimary:
    'dcf-harness-recovery-card__button--primary cursor-pointer rounded-[7px] border border-primary-500 bg-primary-500 px-[0.7rem] py-[0.34rem] text-[0.8rem] [font:inherit] text-white hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-primary-400 dark:focus-visible:outline-primary-400',
  actions: 'dcf-harness-recovery-card__actions flex flex-wrap gap-2',
  more: 'dcf-harness-recovery-card__more m-0 text-[0.78rem] text-gray-500 dark:text-gray-400',
  earlier: 'dcf-harness-recovery-card__earlier border-t border-gray-200 pt-2 dark:border-gray-700',
  earlierTitle:
    'dcf-harness-recovery-card__earlier-title mt-0 mb-[0.35rem] text-[0.82rem] font-semibold text-gray-900 dark:text-white',
  earlierRun:
    'dcf-harness-recovery-card__earlier-run flex items-center justify-between gap-2.5 py-[0.2rem]',
  earlierMeta:
    'dcf-harness-recovery-card__earlier-meta text-[0.78rem] text-gray-500 dark:text-gray-400',
} as const satisfies IHarnessRecoveryCardTheme;
