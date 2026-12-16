/**
 * @module harness-ui/memory/harness-memory-skills/theme
 * @description Tailwind class slots of the memory-skill management surface.
 * @summary Holds the class strings rendered by
 * {@link HarnessMemorySkillsComponent}. Every slot is a plain Tailwind class
 * string; a class that changes between palettes carries its `dark:` counterpart
 * in the same string, and every color comes from the library palette. The
 * `badgeState` slot is keyed by the four rendered preview/opt-out states, so
 * each state paints its own badge classes.
 */

/**
 * @description State keys of one memory badge.
 * @summary `changed` marks a preview row whose link was rewritten, `unchanged`
 * one that stays, `readOnly` one that cannot be written, and `optOut` the
 * evolution opt-out badge in the skill table.
 * @typedef HarnessMemoryBadgeState
 * @memberOf module:harness-ui/memory/harness-memory-skills/theme
 */
export type HarnessMemoryBadgeState = 'changed' | 'unchanged' | 'readOnly' | 'optOut';

/**
 * @description Tailwind class slots rendered by the memory-skill management surface.
 * @summary Colors come from the palette (`gray-*`, `white`, `primary-*`,
 * `success-*`, `error-*`); there is no off-palette hex. Text-like controls carry
 * the library focus pattern, native buttons keep their outline focus ring, and
 * every state slot is a complete class string so the template binds one theme
 * slot per element state.
 * @property {string} root - Root column flow and base text color.
 * @property {string} header - Header row holding the heading and the actions.
 * @property {string} heading - Heading column with the hint underneath.
 * @property {string} title - Surface heading typography.
 * @property {string} hint - Surface hint typography.
 * @property {string} actions - Action row shared by the header, panels and rows.
 * @property {string} button - Neutral action button including its focus ring.
 * @property {string} buttonPrimary - Extra classes of a primary apply/save action.
 * @property {string} buttonDanger - Extra classes of a destructive undo action.
 * @property {string} error - Operation-error banner surface and text.
 * @property {string} panel - Panel surface, border, padding and rhythm.
 * @property {string} panelTitle - Panel heading typography.
 * @property {string} field - One label/control/hint column.
 * @property {string} fieldset - Fieldset reset holding the merge-source toggles.
 * @property {string} label - Field label and legend typography.
 * @property {string} input - Text-like control surface, size and focus ring.
 * @property {string} inputInvalid - Complete control classes while the field carries a shown validation error.
 * @property {string} fieldHint - Field hint typography.
 * @property {string} fieldError - Inline field and blocked-preview error typography.
 * @property {string} toggle - Checkbox label row with its focus-within ring.
 * @property {string} dedupe - Deduped-root block column.
 * @property {string} listInline - Inline token list reset and token pill shape.
 * @property {string} code - Monospace path/code token.
 * @property {string} codeAfter - Extra classes of a rewritten after-path token.
 * @property {string} preview - Scrollable before/after preview card.
 * @property {string} previewHeader - Preview heading and summary column.
 * @property {string} blockers - Missing-confirmation blocker list.
 * @property {string} facts - Scope/eval fact grid.
 * @property {string} ledger - History ledger list reset.
 * @property {string} ledgerRow - One history ledger row card.
 * @property {string} ledgerName - Ledger target-name typography.
 * @property {string} badge - Complete badge base shape.
 * @property {Readonly<Record<HarnessMemoryBadgeState, string>>} badgeState - Complete badge classes per state.
 * @property {string} table - Skill and preview table with its cell borders.
 * @property {string} tableCompact - Extra size step of the preview table.
 * @property {string} skillName - Skill name cell with the opt-out badge.
 * @property {string} muted - Secondary metadata typography.
 * @property {string} empty - Empty-catalogue notice surface.
 * @property {string} visuallyHidden - Screen-reader-only caption.
 * @interface IHarnessMemorySkillsTheme
 * @memberOf module:harness-ui/memory/harness-memory-skills/theme
 */
export interface IHarnessMemorySkillsTheme {
  readonly root: string;
  readonly header: string;
  readonly heading: string;
  readonly title: string;
  readonly hint: string;
  readonly actions: string;
  readonly button: string;
  readonly buttonPrimary: string;
  readonly buttonDanger: string;
  readonly error: string;
  readonly panel: string;
  readonly panelTitle: string;
  readonly field: string;
  readonly fieldset: string;
  readonly label: string;
  readonly input: string;
  readonly inputInvalid: string;
  readonly fieldHint: string;
  readonly fieldError: string;
  readonly toggle: string;
  readonly dedupe: string;
  readonly listInline: string;
  readonly code: string;
  readonly codeAfter: string;
  readonly preview: string;
  readonly previewHeader: string;
  readonly blockers: string;
  readonly facts: string;
  readonly ledger: string;
  readonly ledgerRow: string;
  readonly ledgerName: string;
  readonly badge: string;
  readonly badgeState: Readonly<Record<HarnessMemoryBadgeState, string>>;
  readonly table: string;
  readonly tableCompact: string;
  readonly skillName: string;
  readonly muted: string;
  readonly empty: string;
  readonly visuallyHidden: string;
}

/**
 * @description Theme of the memory-skill management surface.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IHarnessMemorySkillsTheme} and
 * every badge-state key is covered. The `hms__*` hook classes ride along with
 * the slots as stable selectors for consumers and existing specs.
 * @const harnessMemorySkillsTheme
 * @type {IHarnessMemorySkillsTheme}
 * @memberOf module:harness-ui/memory/harness-memory-skills/theme
 */
export const harnessMemorySkillsTheme = {
  root: 'hms flex flex-col gap-3 text-gray-900 dark:text-white',
  header: 'hms__header flex flex-wrap items-start justify-between gap-2',
  heading: 'hms__heading flex flex-col gap-1',
  title: 'hms__title m-0 text-[0.95rem] font-semibold text-gray-900 dark:text-white',
  hint: 'hms__hint m-0 text-xs text-gray-500 dark:text-gray-400',
  actions: 'hms__actions inline-flex flex-wrap items-center gap-2',
  button:
    'hms__button min-h-8 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 text-sm font-semibold text-gray-900 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-white/[0.03] dark:text-white dark:hover:bg-white/[0.06] dark:focus-visible:outline-primary-400',
  buttonPrimary:
    'hms__button--primary bg-primary-50 text-primary-700 hover:bg-primary-100 dark:bg-primary-500/[0.12] dark:text-primary-400 dark:hover:bg-primary-500/20',
  buttonDanger:
    'hms__button--danger text-error-600 hover:bg-error-50 dark:text-error-400 dark:hover:bg-error-500/10',
  error:
    'hms__error m-0 rounded-md bg-error-50 px-3 py-2 text-xs text-error-600 dark:bg-error-500/10 dark:text-error-400',
  panel:
    'hms__panel flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-white/[0.03]',
  panelTitle: 'hms__panel-title m-0 text-[0.9rem] font-semibold text-gray-900 dark:text-white',
  field: 'hms__field flex flex-col gap-1',
  fieldset: 'hms__fieldset m-0 flex flex-col gap-1 border-0 p-0',
  label: 'hms__label text-xs font-semibold text-gray-900 dark:text-white',
  input:
    'hms__input min-h-9 w-full rounded-md border border-gray-300 bg-white px-2 text-sm text-gray-900 focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:focus:border-primary-300 dark:focus:ring-primary-300/20',
  inputInvalid:
    'hms__input hms__input--invalid min-h-9 w-full rounded-md border border-error-500 bg-white px-2 text-sm text-gray-900 focus:border-error-500 focus:ring-3 focus:ring-error-500/20 focus:outline-hidden dark:border-error-400 dark:bg-gray-900 dark:text-white dark:focus:border-error-300 dark:focus:ring-error-400/20',
  fieldHint: 'hms__field-hint m-0 text-xs text-gray-500 dark:text-gray-400',
  fieldError: 'hms__field-error m-0 text-xs text-error-600 dark:text-error-400',
  toggle:
    'hms__toggle inline-flex items-center gap-2 text-[0.8125rem] text-gray-900 focus-within:outline-2 focus-within:outline-solid focus-within:outline-offset-2 focus-within:outline-primary-500 dark:text-white dark:focus-within:outline-primary-400',
  dedupe: 'hms__dedupe flex flex-col gap-1',
  listInline:
    'hms__list-inline m-0 inline-flex list-none flex-wrap gap-1 p-0 [&_li]:rounded-full [&_li]:border [&_li]:border-gray-200 [&_li]:px-1.5 dark:[&_li]:border-gray-700',
  code: 'hms__code font-mono text-xs break-words',
  codeAfter: 'hms__code--after text-success-700 dark:text-success-400',
  preview:
    'hms__preview flex max-h-88 flex-col gap-2 overflow-auto rounded-md border border-gray-200 bg-gray-50 p-2 dark:border-gray-700 dark:bg-white/[0.04]',
  previewHeader: 'hms__preview-header flex flex-col gap-1',
  blockers: 'hms__blockers m-0 pl-[1.1rem] text-xs text-error-600 dark:text-error-400',
  facts:
    'hms__facts m-0 grid grid-cols-[max-content_1fr] gap-x-2 gap-y-1 text-[0.8125rem] [&_dd]:m-0 [&_dt]:font-semibold',
  ledger: 'hms__ledger m-0 flex list-none flex-col gap-2 p-0',
  ledgerRow:
    'hms__ledger-row flex flex-wrap items-center gap-2 rounded-md border border-gray-200 p-2 dark:border-gray-700',
  ledgerName: 'hms__ledger-name font-semibold',
  badge:
    'hms__badge inline-flex items-center rounded-full border border-gray-200 px-2 py-0.5 text-[0.6875rem] font-semibold tracking-[0.04em] whitespace-nowrap uppercase dark:border-gray-700',
  badgeState: {
    changed:
      'hms__badge--changed border-success-300 bg-success-50 text-success-700 dark:border-success-500/40 dark:bg-success-500/10 dark:text-success-400',
    unchanged: 'hms__badge--unchanged text-gray-600 dark:text-gray-300',
    readOnly: 'hms__badge--read-only text-gray-500 dark:text-gray-400',
    optOut: 'hms__badge--opt-out text-gray-500 dark:text-gray-400',
  },
  table:
    'hms__table w-full border-collapse text-[0.8125rem] [&_td]:border-b [&_td]:border-gray-200 [&_td]:p-2 [&_td]:text-start [&_td]:align-top [&_th]:border-b [&_th]:border-gray-200 [&_th]:p-2 [&_th]:text-start [&_th]:align-top dark:[&_td]:border-gray-700 dark:[&_th]:border-gray-700',
  tableCompact: 'hms__table--compact text-xs',
  skillName: 'hms__skill-name flex items-center gap-1 font-semibold',
  muted: 'hms__muted m-0 text-xs text-gray-500 dark:text-gray-400',
  empty:
    'hms__empty m-0 rounded-lg border border-dashed border-gray-300 p-3 text-[0.8125rem] text-gray-600 dark:border-gray-600 dark:text-gray-300',
  visuallyHidden:
    'hms__visually-hidden absolute m-[-1px] h-px w-px overflow-hidden border-0 p-0 whitespace-nowrap [clip:rect(0,0,0,0)]',
} as const satisfies IHarnessMemorySkillsTheme;
