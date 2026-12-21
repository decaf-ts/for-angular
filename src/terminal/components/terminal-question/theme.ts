/**
 * @module terminal/components/terminal-question/theme
 * @description Theme of the terminal question form.
 * @summary Holds the class slots rendered by {@link TerminalQuestionComponent}; every slot is a
 * plain Tailwind class string with its `dark:` counterparts in the same string, so light and dark
 * never drift apart. The legacy `terminal-question*` hook classes ride along the slots as stable
 * selectors for existing consumers and specs.
 */

/**
 * @description Tailwind class slots rendered by the terminal question form.
 * @summary Each slot keeps the hook class the form rendered before the theme extraction and adds
 * only palette utilities, so the form follows the dark palette through `dark:` variants. The
 * composite slots repeat the base slot classes they build on: `controlRadio` and `controlCheckbox`
 * repeat `control` and add their own shape and pseudo-element, and `buttonPrimary` repeats
 * `button` and replaces the members its solid primary state overrides.
 * @property {string} root - Form root: hook class, column layout, gap and the base type scale.
 * @property {string} group - One question fieldset: surface, border, rounding and padding.
 * @property {string} legend - Question heading with the strong text palette.
 * @property {string} prompt - Question text under a header, with the muted text palette.
 * @property {string} hint - Single/multi-select hint with the small muted palette.
 * @property {string} options - Option list column and its bottom spacing.
 * @property {string} option - One option row: inline layout, surface, border, rounding and the
 * hover state.
 * @property {string} control - Shared radio/checkbox box: size, border, surface, checked fill,
 * outline focus indicator and disabled state.
 * @property {string} controlRadio - Radio variant of the control: round shape and the white dot.
 * @property {string} controlCheckbox - Checkbox variant of the control: rounded box and the white
 * tick.
 * @property {string} optionBody - Label/description column inside an option row.
 * @property {string} optionLabel - Option label with the strong text palette.
 * @property {string} optionDescription - Option description with the small muted palette.
 * @property {string} field - Label/control column of one free-text answer.
 * @property {string} fieldLabel - Answer label with the small muted palette.
 * @property {string} input - Text/password input with the text-field focus pattern.
 * @property {string} footer - Footer column holding the error and the actions.
 * @property {string} error - Invalid-form alert with the error palette.
 * @property {string} actions - Action row wrapping the submit and cancel buttons.
 * @property {string} button - Neutral cancel button: geometry, surface, outline focus indicator,
 * disabled state and the colour transition.
 * @property {string} buttonPrimary - Solid primary submit button reusing the button contract.
 * @interface ITerminalQuestionTheme
 * @memberOf module:terminal/components/terminal-question/theme
 */
export interface ITerminalQuestionTheme {
  readonly root: string;
  readonly group: string;
  readonly legend: string;
  readonly prompt: string;
  readonly hint: string;
  readonly options: string;
  readonly option: string;
  readonly control: string;
  readonly controlRadio: string;
  readonly controlCheckbox: string;
  readonly optionBody: string;
  readonly optionLabel: string;
  readonly optionDescription: string;
  readonly field: string;
  readonly fieldLabel: string;
  readonly input: string;
  readonly footer: string;
  readonly error: string;
  readonly actions: string;
  readonly button: string;
  readonly buttonPrimary: string;
}

/**
 * @description Theme of the terminal question form.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link ITerminalQuestionTheme} is covered.
 * @const terminalQuestionTheme
 * @type {ITerminalQuestionTheme}
 * @memberOf module:terminal/components/terminal-question/theme
 */
export const terminalQuestionTheme = {
  root: 'terminal-question flex flex-col gap-3.5 text-sm leading-5 text-gray-900 dark:text-white',
  group:
    'terminal-question__group min-w-0 rounded-lg border border-gray-200 bg-white px-4 py-3.5 dark:border-gray-700 dark:bg-white/[0.03]',
  legend: 'terminal-question__legend px-1 text-sm font-semibold leading-5 text-gray-900 dark:text-white',
  prompt: 'terminal-question__prompt mt-0.5 text-gray-500 dark:text-gray-400',
  hint: 'terminal-question__hint mt-0.5 mb-2 text-xs leading-[18px] text-gray-500 dark:text-gray-400',
  options: 'terminal-question__options flex flex-col gap-1.5 mb-2.5',
  option:
    'terminal-question__option flex cursor-pointer items-start gap-2.5 rounded-sm border border-gray-200 bg-gray-50 px-3 py-2.5 transition-colors hover:border-gray-300 hover:bg-gray-100 motion-reduce:transition-none dark:border-gray-700 dark:bg-white/[0.03] dark:hover:border-gray-600 dark:hover:bg-white/[0.05]',
  control:
    "terminal-question__control mt-0.5 inline-grid size-4 shrink-0 cursor-pointer appearance-none place-content-center border-[1.5px] border-gray-300 bg-white transition-colors checked:border-primary-500 checked:bg-primary-500 after:content-[''] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-[0.55] motion-reduce:transition-none dark:border-gray-600 dark:bg-white/[0.03] dark:checked:border-primary-400 dark:checked:bg-primary-400 dark:focus-visible:outline-primary-400",
  controlRadio:
    "terminal-question__control terminal-question__control--radio mt-0.5 inline-grid size-4 shrink-0 cursor-pointer appearance-none place-content-center rounded-full border-[1.5px] border-gray-300 bg-white transition-colors checked:border-primary-500 checked:bg-primary-500 after:size-1.5 after:rounded-full after:bg-white after:content-[''] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-[0.55] motion-reduce:transition-none dark:border-gray-600 dark:bg-white/[0.03] dark:checked:border-primary-400 dark:checked:bg-primary-400 dark:focus-visible:outline-primary-400",
  controlCheckbox:
    "terminal-question__control terminal-question__control--checkbox mt-0.5 inline-grid size-4 shrink-0 cursor-pointer appearance-none place-content-center rounded-sm border-[1.5px] border-gray-300 bg-white transition-colors checked:border-primary-500 checked:bg-primary-500 after:h-2 after:w-1 after:-translate-y-px after:rotate-45 after:border-r-2 after:border-b-2 after:border-solid after:border-white after:content-[''] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-[0.55] motion-reduce:transition-none dark:border-gray-600 dark:bg-white/[0.03] dark:checked:border-primary-400 dark:checked:bg-primary-400 dark:focus-visible:outline-primary-400",
  optionBody: 'terminal-question__option-body flex min-w-0 flex-col gap-px',
  optionLabel: 'terminal-question__option-label font-medium text-gray-900 dark:text-white',
  optionDescription: 'terminal-question__option-description text-xs leading-[18px] text-gray-500 dark:text-gray-400',
  field: 'terminal-question__field flex flex-col gap-1.5',
  fieldLabel: 'terminal-question__field-label text-xs font-medium leading-[18px] text-gray-500 dark:text-gray-400',
  input:
    'terminal-question__input box-border w-full rounded-sm border border-gray-200 bg-gray-50 h-(--dcf-control-height) px-[11px] font-[inherit] text-sm leading-5 text-gray-900 transition-colors placeholder:text-gray-500 focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden disabled:cursor-not-allowed disabled:opacity-[0.55] motion-reduce:transition-none dark:border-gray-700 dark:bg-white/[0.03] dark:text-white dark:placeholder:text-gray-400 dark:focus:border-primary-300',
  footer: 'terminal-question__footer flex flex-col gap-2',
  error: 'terminal-question__error m-0 text-xs leading-[18px] text-error-600 dark:text-error-400',
  actions: 'terminal-question__actions flex flex-wrap gap-2',
  button:
    'terminal-question__button cursor-pointer rounded-lg border border-gray-200 bg-white h-(--dcf-control-height) px-4 font-[inherit] text-sm font-medium leading-5 text-gray-900 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-[0.55] motion-reduce:transition-none dark:border-gray-700 dark:bg-white/[0.03] dark:text-white dark:hover:bg-white/[0.05] dark:focus-visible:outline-primary-400',
  buttonPrimary:
    'terminal-question__button terminal-question__button--primary cursor-pointer rounded-lg border border-transparent bg-primary-500 h-(--dcf-control-height) px-4 font-[inherit] text-sm font-medium leading-5 text-white transition-colors hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-[0.55] motion-reduce:transition-none dark:bg-primary-500 dark:text-white dark:hover:bg-primary-600 dark:focus-visible:outline-primary-400',
} as const satisfies ITerminalQuestionTheme;
