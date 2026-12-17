/**
 * @module harness-ui/chat/harness-decisions/theme
 * @description Tailwind class slots of the harness decision cards.
 * @summary Holds the class strings rendered by
 * {@link HarnessDecisionsComponent}. Every slot is a plain Tailwind class string; a
 * class that changes between palettes carries its `dark:` counterpart in the same
 * string, and every colour comes from the library palette.
 */
import type { HarnessDecision } from './harness-decisions.component';

/**
 * @description Tailwind class slots rendered by the decision cards.
 * @summary Colors come from the palette (`gray-*`, `white`, `primary-*`, `success-*`,
 * `warning-*`, `error-*`); there is no off-palette hex. The three keyed maps cover every
 * rendered decision kind (`question`, `approval`), status tone (`pass`, `fail`) and card
 * status accent (all five statuses).
 * @property {string} root - Root column flow, width and centering.
 * @property {string} header - Header row holding the title and count.
 * @property {string} title - Uppercase section title.
 * @property {string} count - Decision count badge.
 * @property {string} card - One decision card surface, border and left accent width.
 * @property {string} cardHead - Card head row (kind, header, status).
 * @property {string} kind - Kind badge base (padding, radius, typography).
 * @property {Readonly<Record<HarnessDecision['kind'], string>>} kindTone - Kind badge tone per decision kind.
 * @property {string} headerText - Optional decision header text.
 * @property {string} status - Status pill base (padding, radius, typography).
 * @property {Readonly<Record<'pass' | 'fail', string>>} statusTone - Status pill text tone per outcome.
 * @property {Readonly<Record<HarnessDecision['status'], string>>} accent - Card left border accent per status.
 * @property {string} question - Question paragraph.
 * @property {string} options - Option list reset.
 * @property {string} option - One default option button: full surface, hover and focus ring.
 * @property {string} optionChosen - Chosen option, a COMPLETE alternative to `option` (never
 * appended to it) so no background or border utility competes in the cascade.
 * @property {string} optionRecommended - Recommended option inset ring; appended to `option` or
 * `optionChosen` because it paints a different property.
 * @property {string} optionIndex - A/B/C badge base, the complete default badge.
 * @property {string} optionIndexActive - A/B/C badge of a chosen or recommended option, a COMPLETE
 * alternative to `optionIndex` (never appended to it) so its dark background and text tone win.
 * @property {string} optionContent - Option text column.
 * @property {string} optionLabel - Option label row.
 * @property {string} recommendation - Recommendation badge.
 * @property {string} consequence - Option consequence text.
 * @property {string} estimate - Option estimate text.
 * @property {string} actions - Pending action row.
 * @property {string} button - Discuss action button.
 * @property {string} chosen - Chosen line of a settled decision.
 * @property {string} chosenBy - Deciding actor inside the chosen line.
 * @property {string} empty - Empty state.
 * @interface IHarnessDecisionsTheme
 * @memberOf module:harness-ui/chat/harness-decisions/theme
 */
export interface IHarnessDecisionsTheme {
  readonly root: string;
  readonly header: string;
  readonly title: string;
  readonly count: string;
  readonly card: string;
  readonly cardHead: string;
  readonly kind: string;
  readonly kindTone: Readonly<Record<HarnessDecision['kind'], string>>;
  readonly headerText: string;
  readonly status: string;
  readonly statusTone: Readonly<Record<'pass' | 'fail', string>>;
  readonly accent: Readonly<Record<HarnessDecision['status'], string>>;
  readonly question: string;
  readonly options: string;
  readonly option: string;
  readonly optionChosen: string;
  readonly optionRecommended: string;
  readonly optionIndex: string;
  readonly optionIndexActive: string;
  readonly optionContent: string;
  readonly optionLabel: string;
  readonly recommendation: string;
  readonly consequence: string;
  readonly estimate: string;
  readonly actions: string;
  readonly button: string;
  readonly chosen: string;
  readonly chosenBy: string;
  readonly empty: string;
}

/**
 * @description Theme of the decision cards.
 * @summary `as const satisfies` keeps the class strings literal while the compiler
 * enforces that every slot of {@link IHarnessDecisionsTheme} and every key of its maps
 * is covered. The `dcf-harness-decisions__*` hook classes ride along with the slots as
 * stable selectors.
 * @const harnessDecisionsTheme
 * @type {IHarnessDecisionsTheme}
 * @memberOf module:harness-ui/chat/harness-decisions/theme
 */
export const harnessDecisionsTheme = {
  root: 'dcf-harness-decisions mx-auto flex w-full max-w-[820px] flex-col gap-2',
  header: 'dcf-harness-decisions__head flex items-center gap-2',
  title:
    'dcf-harness-decisions__title m-0 text-xs font-bold tracking-[0.03em] text-gray-500 uppercase dark:text-gray-400',
  count:
    'dcf-harness-decisions__count rounded-full bg-gray-100 px-[7px] text-[10.5px] tabular-nums text-gray-500 dark:bg-white/10 dark:text-gray-400',
  card:
    'dcf-harness-decisions__card rounded-[10px] border border-l-[3px] border-gray-200 bg-white px-3 py-2.5 text-gray-900 dark:border-gray-700 dark:bg-white/[0.03] dark:text-white',
  cardHead: 'dcf-harness-decisions__card-head flex items-center gap-1.5',
  kind: 'dcf-harness-decisions__kind rounded-[5px] px-[7px] text-[9.5px] font-bold uppercase',
  kindTone: {
    question: 'bg-primary-50 text-primary-600 dark:bg-primary-500/[0.12] dark:text-primary-400',
    approval: 'bg-warning-50 text-warning-700 dark:bg-warning-500/10 dark:text-warning-400',
  },
  headerText: 'dcf-harness-decisions__header text-[11px] text-gray-500 dark:text-gray-400',
  status:
    'dcf-harness-decisions__status ml-auto rounded-[5px] bg-gray-100 px-[7px] text-[9.5px] font-[650] uppercase dark:bg-white/10',
  statusTone: {
    pass: 'text-success-600 dark:text-success-400',
    fail: 'text-error-600 dark:text-error-400',
  },
  accent: {
    pending: 'border-l-primary-500 dark:border-l-primary-400',
    answered: 'border-l-success-500 dark:border-l-success-400',
    approved: 'border-l-success-500 dark:border-l-success-400',
    rejected: 'border-l-error-500 dark:border-l-error-400',
    cancelled: 'border-l-error-500 dark:border-l-error-400',
  },
  question:
    'dcf-harness-decisions__question my-1.5 text-[13px] font-semibold leading-[1.4] text-gray-900 dark:text-white',
  options: 'dcf-harness-decisions__options m-0 flex list-none flex-col gap-1.5 p-0',
  option:
    'dcf-harness-decisions__option flex w-full cursor-pointer items-start gap-2 rounded-lg border border-gray-200 bg-transparent px-2.5 py-[7px] text-left text-gray-900 hover:border-primary-500 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-default disabled:opacity-70 dark:border-gray-700 dark:text-white dark:hover:border-primary-400 dark:hover:bg-white/[0.04] dark:focus-visible:outline-primary-400',
  optionChosen:
    'dcf-harness-decisions__option dcf-harness-decisions__option--chosen flex w-full cursor-pointer items-start gap-2 rounded-lg border border-success-500 bg-success-50 px-2.5 py-[7px] text-left text-gray-900 hover:border-success-600 hover:bg-success-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-default disabled:opacity-70 dark:border-success-400 dark:bg-success-500/10 dark:text-white dark:hover:border-success-400 dark:hover:bg-success-500/15 dark:focus-visible:outline-primary-400',
  optionRecommended:
    'dcf-harness-decisions__option--recommended inset-ring-1 inset-ring-primary-500 dark:inset-ring-primary-400',
  optionIndex:
    'dcf-harness-decisions__option-index grid h-5 w-5 flex-none place-items-center rounded-[5px] bg-gray-100 text-[10.5px] font-bold text-gray-500 dark:bg-white/10 dark:text-gray-400',
  optionIndexActive:
    'dcf-harness-decisions__option-index dcf-harness-decisions__option-index--active grid h-5 w-5 flex-none place-items-center rounded-[5px] bg-primary-500 text-[10.5px] font-bold text-white dark:bg-primary-400 dark:text-gray-900',
  optionContent: 'dcf-harness-decisions__option-content flex min-w-0 flex-1 flex-col gap-0.5',
  optionLabel: 'dcf-harness-decisions__option-label flex items-center gap-1.5 text-xs font-semibold',
  recommendation:
    'dcf-harness-decisions__recommendation rounded-[5px] bg-primary-50 px-1.5 text-[9px] font-bold text-primary-600 uppercase dark:bg-primary-500/[0.12] dark:text-primary-400',
  consequence: 'dcf-harness-decisions__consequence text-[10.5px] text-gray-500 dark:text-gray-400',
  estimate: 'dcf-harness-decisions__estimate font-mono text-[10px] text-gray-500 dark:text-gray-400',
  actions: 'dcf-harness-decisions__actions mt-2 flex gap-2',
  button:
    'dcf-harness-decisions__button h-[26px] cursor-pointer rounded-[7px] border border-gray-200 bg-transparent px-2.5 text-[11.5px] text-gray-900 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:border-gray-700 dark:text-white dark:hover:bg-white/[0.06] dark:focus-visible:outline-primary-400',
  chosen: 'dcf-harness-decisions__chosen mt-2 mb-0 text-[11px] text-gray-500 dark:text-gray-400',
  chosenBy: 'dcf-harness-decisions__by text-gray-500 dark:text-gray-400',
  empty:
    'dcf-harness-decisions__empty rounded-lg p-2.5 text-center text-[11.5px] text-gray-500 dark:text-gray-400',
} as const satisfies IHarnessDecisionsTheme;
