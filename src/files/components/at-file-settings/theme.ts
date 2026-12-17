/**
 * @module files/components/at-file-settings/theme
 * @description Theme of the workspace file-mention settings panel.
 * @summary Holds the class slots rendered by {@link AtFileSettingsComponent}; every slot is a plain
 * Tailwind class string with its `dark:` counterparts in the same string, so light and dark never
 * drift apart. The legacy `at-file-settings*` hook classes ride along the slots as stable selectors
 * for existing consumers and specs.
 */

/**
 * @description Tailwind class slots rendered by the settings panel.
 * @summary Each slot keeps the hook class the panel rendered before the theme extraction and adds
 * only palette utilities, so the panel follows the dark palette through `dark:` variants.
 * @property {string} root - Host hook class, column layout, gap and strong text of the section.
 * @property {string} title - Section title with its size.
 * @property {string} subtitle - Muted small introductory copy.
 * @property {string} toggle - Toggle label with its inline layout and gap.
 * @property {string} hint - Muted small hint and status copy.
 * @property {string} scope - Segmented scope bar frame.
 * @property {string} tab - Inactive scope tab with its outline focus indicator.
 * @property {string} tabActive - Scope tab strings plus the active wash and weight.
 * @property {string} rules - Rule list reset with its column layout.
 * @property {string} rule - Pill row of one filter rule.
 * @property {string} kind - Uppercase rule-kind badge with the active wash.
 * @property {string} pattern - Truncating rule pattern.
 * @property {string} case - Muted small case-sensitivity note.
 * @property {string} remove - Removal button with the error palette and its outline focus indicator.
 * @property {string} empty - Muted small empty-scope line.
 * @property {string} add - Add-rule row with its wrapping inline layout.
 * @property {string} select - Rule-type select with its surface and outline focus indicator.
 * @property {string} input - Pattern input with its surface and outline focus indicator.
 * @property {string} caseToggle - Case-sensitivity checkbox label.
 * @property {string} addButton - Solid add button with its outline focus indicator.
 * @property {string} actions - Actions row with its inline layout.
 * @property {string} link - Text-like action with the brand palette and its outline focus indicator.
 * @property {string} error - Validation and request error line with the error palette.
 * @interface IAtFileSettingsTheme
 * @memberOf module:files/components/at-file-settings/theme
 */
export interface IAtFileSettingsTheme {
  readonly root: string;
  readonly title: string;
  readonly subtitle: string;
  readonly toggle: string;
  readonly hint: string;
  readonly scope: string;
  readonly tab: string;
  readonly tabActive: string;
  readonly rules: string;
  readonly rule: string;
  readonly kind: string;
  readonly pattern: string;
  readonly case: string;
  readonly remove: string;
  readonly empty: string;
  readonly add: string;
  readonly select: string;
  readonly input: string;
  readonly caseToggle: string;
  readonly addButton: string;
  readonly actions: string;
  readonly link: string;
  readonly error: string;
}

/**
 * @description Theme of the workspace file-mention settings panel.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link IAtFileSettingsTheme} is covered.
 * @const atFileSettingsTheme
 * @type {IAtFileSettingsTheme}
 * @memberOf module:files/components/at-file-settings/theme
 */
export const atFileSettingsTheme = {
  root: 'at-file-settings flex flex-col gap-[0.45rem] text-gray-900 dark:text-white',
  title: 'at-file-settings__title m-0 text-[0.95rem]',
  subtitle: 'at-file-settings__subtitle m-0 text-[0.75rem] text-gray-500 dark:text-gray-400',
  toggle: 'at-file-settings__toggle inline-flex items-center gap-[0.4rem] text-[0.8rem]',
  hint: 'at-file-settings__hint m-0 text-[0.75rem] text-gray-500 dark:text-gray-400',
  scope:
    'at-file-settings__scope inline-flex gap-1 self-start rounded-lg border border-gray-200 p-[0.15rem] dark:border-gray-700',
  tab: 'at-file-settings__tab cursor-pointer rounded-md border-0 bg-transparent px-[0.6rem] py-[0.2rem] text-[0.78rem] text-inherit focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400',
  tabActive:
    'at-file-settings__tab at-file-settings__tab--active cursor-pointer rounded-md border-0 bg-primary-50 px-[0.6rem] py-[0.2rem] text-[0.78rem] font-semibold text-inherit focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-primary-500 dark:bg-primary-500/[0.12] dark:focus-visible:outline-primary-400',
  rules: 'at-file-settings__rules m-0 flex list-none flex-col gap-[0.2rem] p-0',
  rule: 'at-file-settings__rule flex items-center gap-[0.4rem] rounded-md border border-gray-200 px-[0.4rem] py-[0.2rem] text-[0.76rem] dark:border-gray-700',
  kind: 'at-file-settings__kind rounded-full bg-primary-50 px-[0.35rem] py-[0.05rem] text-[0.66rem] uppercase dark:bg-primary-500/[0.12]',
  pattern: 'at-file-settings__pattern flex-1 overflow-hidden text-ellipsis whitespace-nowrap',
  case: 'at-file-settings__case text-[0.68rem] text-gray-500 dark:text-gray-400',
  remove:
    'at-file-settings__remove cursor-pointer border-0 bg-transparent text-[0.95rem] text-error-600 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-primary-500 dark:text-error-400 dark:focus-visible:outline-primary-400',
  empty: 'at-file-settings__empty m-0 text-[0.75rem] text-gray-500 dark:text-gray-400',
  add: 'at-file-settings__add flex flex-wrap items-center gap-[0.35rem]',
  select:
    'at-file-settings__select rounded-md border border-gray-200 bg-white px-[0.4rem] py-[0.25rem] text-[0.78rem] text-inherit focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-primary-500 dark:border-gray-700 dark:bg-white/[0.03] dark:focus-visible:outline-primary-400',
  input:
    'at-file-settings__input min-w-32 flex-1 rounded-md border border-gray-200 bg-white px-[0.4rem] py-[0.25rem] text-[0.78rem] text-inherit focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-primary-500 dark:border-gray-700 dark:bg-white/[0.03] dark:focus-visible:outline-primary-400',
  caseToggle: 'at-file-settings__caseToggle inline-flex items-center gap-[0.4rem] text-[0.8rem]',
  addButton:
    'at-file-settings__addButton cursor-pointer rounded-md border-0 bg-primary-500 px-[0.65rem] py-[0.25rem] text-[0.78rem] font-semibold text-white focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-400',
  actions: 'at-file-settings__actions flex items-center gap-2',
  link: 'at-file-settings__link cursor-pointer border-0 bg-transparent p-0 text-[0.75rem] text-primary-500 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-primary-500 dark:text-primary-400 dark:focus-visible:outline-primary-400',
  error: 'at-file-settings__error m-0 text-[0.74rem] text-error-600 dark:text-error-400',
} as const satisfies IAtFileSettingsTheme;
