/**
 * @module harness-ui/command-palette/theme
 * @description Theme of the harness command palette dialog.
 * @summary Holds the Tailwind class slots rendered by
 * {@link HarnessCommandPaletteComponent}. Every slot is a plain class string with its `dark:`
 * counterpart in the same string; colors come from the library palette only. There is no
 * off-palette hex, no `color-mix` literal and no alias-variable fallback.
 */

/**
 * @description Tailwind class slots rendered by the harness command palette.
 * @summary Colors come from the palette (`gray-*`, `white`, `black`, `primary-*`); muted text
 * uses `text-gray-500 dark:text-gray-400`, borders use `border-gray-200 dark:border-gray-700`
 * and the active option uses the brand pair. The option row inherits the dialog text palette
 * and `optionActive` repeats every base class of `option` and adds the active weight plus the
 * `dcf-harness-command-palette__option--active` hook. The measured geometry stays exact: a
 * 3 rem top offset, the 640 px dialog cap, the 70vh/560px height cap and the 0.875/0.625/0.375
 * rem radii.
 * @property {string} root - Dialog surface, positioning, layout, border, elevation and base
 * text palette.
 * @property {string} backdrop - Full-viewport dimming backdrop behind the dialog.
 * @property {string} search - Search field wrapper with its bottom border and padding.
 * @property {string} input - Search combobox field with the text-field focus pattern.
 * @property {string} list - Scrollable listbox reset and padding.
 * @property {string} empty - Centered no-match label.
 * @property {string} option - Option row layout, radius, padding, focus outline and
 * `aria-disabled` cue.
 * @property {string} optionActive - Active option, repeating every base class of `option` and
 * adding the brand active pair and the `--active` hook.
 * @property {string} label - Command label taking the free row width with ellipsis truncation.
 * @property {string} category - Optional command category (0.75 rem, capitalized, muted).
 * @property {string} shortcut - Optional keyboard shortcut hint (0.6875 rem monospace, bordered).
 * @interface IHarnessCommandPaletteTheme
 * @memberOf module:harness-ui/command-palette/theme
 */
export interface IHarnessCommandPaletteTheme {
  readonly root: string;
  readonly backdrop: string;
  readonly search: string;
  readonly input: string;
  readonly list: string;
  readonly empty: string;
  readonly option: string;
  readonly optionActive: string;
  readonly label: string;
  readonly category: string;
  readonly shortcut: string;
}

/**
 * @description Theme of the harness command palette.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces
 * that every slot of {@link IHarnessCommandPaletteTheme} is covered.
 * @const harnessCommandPaletteTheme
 * @type {IHarnessCommandPaletteTheme}
 * @memberOf module:harness-ui/command-palette/theme
 */
export const harnessCommandPaletteTheme = {
  root:
    'dcf-harness-command-palette fixed left-1/2 top-12 z-[1001] flex w-[min(640px,calc(100vw-2rem))] max-h-[min(70vh,560px)] -translate-x-1/2 flex-col overflow-hidden rounded-[0.875rem] border border-gray-200 bg-white text-gray-900 shadow-2xl dark:border-gray-700 dark:bg-gray-900 dark:text-white',
  backdrop: 'dcf-harness-command-palette__backdrop fixed inset-0 z-[1000] bg-black/40',
  search: 'dcf-harness-command-palette__search border-b border-gray-200 p-3 dark:border-gray-700',
  input:
    'dcf-harness-command-palette__input w-full rounded-[0.625rem] border border-gray-200 bg-white px-3 py-2 font-[inherit] text-base text-gray-900 focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden dark:border-gray-700 dark:bg-white/[0.03] dark:text-white dark:focus:border-primary-300',
  list: 'dcf-harness-command-palette__list m-0 list-none overflow-y-auto p-2',
  empty: 'dcf-harness-command-palette__empty p-4 text-center text-gray-500 dark:text-gray-400',
  option:
    'dcf-harness-command-palette__option flex cursor-pointer items-center gap-2 rounded-[0.625rem] px-3 py-2 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 aria-disabled:opacity-45 aria-disabled:cursor-not-allowed dark:focus-visible:outline-primary-400',
  optionActive:
    'dcf-harness-command-palette__option dcf-harness-command-palette__option--active flex cursor-pointer items-center gap-2 rounded-[0.625rem] px-3 py-2 bg-primary-50 text-primary-500 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 aria-disabled:opacity-45 aria-disabled:cursor-not-allowed dark:bg-primary-500/[0.12] dark:text-primary-400 dark:focus-visible:outline-primary-400',
  label:
    'dcf-harness-command-palette__label min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap',
  category:
    'dcf-harness-command-palette__category flex-none text-xs capitalize text-gray-500 dark:text-gray-400',
  shortcut:
    'dcf-harness-command-palette__shortcut flex-none rounded-[0.375rem] border border-gray-200 px-[0.375rem] py-0 font-mono text-[0.6875rem] leading-[1.5] text-gray-500 dark:border-gray-700 dark:text-gray-400',
} as const satisfies IHarnessCommandPaletteTheme;
