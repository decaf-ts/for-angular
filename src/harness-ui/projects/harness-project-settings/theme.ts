/**
 * @module harness-ui/projects/harness-project-settings/theme
 * @description Tailwind class slots of the harness project settings section.
 * @summary Holds the class strings rendered by {@link HarnessProjectSettings}.
 * Every slot is a plain Tailwind class string; a class that changes between
 * palettes carries its `dark:` counterpart in the same string, and every colour
 * comes from the library palette. There is no off-palette hex, no `color-mix`
 * literal and no project-authored colour fallback.
 */

/**
 * @description Tailwind class slots rendered by the project settings section.
 * @summary Colours come from the palette (`gray-*`, `white`, `primary-*`,
 * `error-*`, `warning-*`, `success-*`); muted text uses the AA-safe
 * `text-gray-500 dark:text-gray-400` pairing, surfaces `bg-white
 * dark:bg-white/[0.03]` and borders `border-gray-200 dark:border-gray-700`. The
 * text-like controls share the library single focus pattern; `buttonGhost` is a
 * full replacement (base plus ghost skin) so the transparent fill never competes
 * with `button` on the same element. The `form` slot carries the responsive
 * single-column collapse and the `[hidden]` display rule.
 * @property {string} root - Root layout column, padding, text colour and hook class.
 * @property {string} title - Section title typography.
 * @property {string} error - Error banner in the danger tone.
 * @property {string} empty - Muted empty state.
 * @property {string} summary - Summary column around the select, the facts and the actions.
 * @property {string} facts - Facts grid with its auto-fit columns.
 * @property {string} fact - One fact column.
 * @property {string} factWide - Full-width fact column.
 * @property {string} factTerm - Uppercase muted fact label (AA pairing).
 * @property {string} factValue - Fact value.
 * @property {string} pill - Visibility pill.
 * @property {string} form - Edit form surface, grid, `[hidden]` rule and 480 px collapse.
 * @property {string} confirm - Inline workspace confirmation card in the warning tone.
 * @property {string} confirmText - Confirmation copy.
 * @property {string} actions - Action row.
 * @property {string} actionsForm - Grid-column span of the form action rows and error.
 * @property {string} field - Field column around a label and its control.
 * @property {string} fieldControl - Text-like control surface, size and single focus pattern.
 * @property {string} fieldTextarea - Extra textarea height and resize behaviour.
 * @property {string} button - Primary button skin with its focus-visible outline.
 * @property {string} buttonGhost - Full ghost button skin (replaces `button`).
 * @property {string} saved - Saved status in the success tone.
 * @interface IHarnessProjectSettingsTheme
 * @memberOf module:harness-ui/projects/harness-project-settings/theme
 */
export interface IHarnessProjectSettingsTheme {
  readonly root: string;
  readonly title: string;
  readonly error: string;
  readonly empty: string;
  readonly summary: string;
  readonly facts: string;
  readonly fact: string;
  readonly factWide: string;
  readonly factTerm: string;
  readonly factValue: string;
  readonly pill: string;
  readonly form: string;
  readonly confirm: string;
  readonly confirmText: string;
  readonly actions: string;
  readonly actionsForm: string;
  readonly field: string;
  readonly fieldControl: string;
  readonly fieldTextarea: string;
  readonly button: string;
  readonly buttonGhost: string;
  readonly saved: string;
}

/** @description Tailwind classes consumed by the project settings template. @const harnessProjectSettingsTheme @type {IHarnessProjectSettingsTheme} */
export const harnessProjectSettingsTheme = {
  root: 'dcf-harness-project-settings flex flex-col gap-3 p-3 text-gray-900 dark:text-white',
  title: 'dcf-harness-project-settings__title m-0 text-base font-semibold',
  error: 'dcf-harness-project-settings__error m-0 text-[0.85rem] text-error-600 dark:text-error-400',
  empty: 'dcf-harness-project-settings__empty m-0 text-[0.9rem] text-gray-500 dark:text-gray-400',
  summary: 'dcf-harness-project-settings__summary flex flex-col gap-3',
  facts: 'dcf-harness-project-settings__facts m-0 grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3',
  fact: 'dcf-harness-project-settings__fact flex min-w-0 flex-col gap-0.5',
  factWide: 'dcf-harness-project-settings__fact-wide col-span-full',
  factTerm:
    'dcf-harness-project-settings__fact-term text-[0.7rem] tracking-[0.04em] text-gray-500 uppercase dark:text-gray-400',
  factValue: 'dcf-harness-project-settings__fact-value text-[0.85rem]',
  pill: 'dcf-harness-project-settings__pill inline-flex items-center rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-xs dark:border-gray-700 dark:bg-white/10',
  form: 'dcf-harness-project-settings__form grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3 rounded-[0.875rem] border border-gray-200 bg-white p-3 max-[480px]:grid-cols-1 dark:border-gray-700 dark:bg-white/[0.03] [&[hidden]]:hidden',
  confirm:
    'dcf-harness-project-settings__confirm col-span-full flex flex-col gap-2 rounded-[0.625rem] border border-warning-500 bg-warning-50 p-2 dark:border-warning-400 dark:bg-warning-500/10',
  confirmText: 'dcf-harness-project-settings__confirm-text m-0 text-[0.82rem]',
  actions: 'dcf-harness-project-settings__actions flex items-center gap-2',
  actionsForm: 'col-span-full',
  field: 'dcf-harness-project-settings__field flex flex-col gap-1 text-[0.85rem]',
  fieldControl:
    'dcf-harness-project-settings__control min-h-9 w-full rounded-[0.625rem] border border-gray-300 bg-white px-2 py-1.5 font-[inherit] text-gray-900 focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:focus:border-primary-300',
  fieldTextarea: 'min-h-24 resize-y',
  button:
    'dcf-harness-project-settings__button min-h-9 cursor-pointer rounded-[0.625rem] border border-gray-200 bg-primary-500 px-3 font-[inherit] text-white focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:focus-visible:outline-primary-400',
  buttonGhost:
    'dcf-harness-project-settings__button-ghost min-h-9 cursor-pointer rounded-[0.625rem] border border-gray-200 bg-transparent px-3 font-[inherit] text-gray-900 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-white dark:focus-visible:outline-primary-400',
  saved: 'dcf-harness-project-settings__saved text-[0.8rem] text-success-600 dark:text-success-400',
} as const satisfies IHarnessProjectSettingsTheme;
