/**
 * @module terminal/components/terminal-question/theme
 * @description Theme of the terminal question form.
 * @summary Holds the class slots rendered by {@link TerminalQuestionComponent}; every slot is a
 * plain Tailwind class string with its `dark:` counterparts in the same string, so light and dark
 * never drift apart. The legacy `terminal-question*` hook classes ride along the slots as stable
 * selectors for existing consumers and specs. Sizes, fonts and control heights are inherited from the
 * kit components (`ngx-decaf-button`, `ngx-decaf-input`, `ngx-decaf-checkbox`) and never set here.
 */

/**
 * @description Layout and colour class slots rendered by the terminal question card.
 * @property {string} root - Form root: column layout and gap.
 * @property {string} group - Card: surface, border, rounding and padding.
 * @property {string} header - Header row: chip plus question text.
 * @property {string} prompt - Question text.
 * @property {string} options - Flat scrolling list, about four rows tall.
 * @property {string} option - One clickable single-line row with hover and focus state.
 * @property {string} optionSelected - Extra classes of the selected row.
 * @property {string} number - Muted ordinal of a row.
 * @property {string} optionLabel - Bold option label.
 * @property {string} optionDescription - Inline muted description.
 * @property {string} field - Borderless inline kit input of the free-text row.
 * @property {string} footer - Footer row: hint left, actions right.
 * @property {string} hint - Muted navigation hint with icon.
 * @property {string} error - Invalid-form alert.
 * @property {string} actions - Right-aligned action row.
 * @interface ITerminalQuestionTheme
 * @memberOf module:terminal/components/terminal-question/theme
 */
export interface ITerminalQuestionTheme {
  readonly root: string;
  readonly group: string;
  readonly header: string;
  readonly prompt: string;
  readonly options: string;
  readonly option: string;
  readonly optionSelected: string;
  readonly number: string;
  readonly optionLabel: string;
  readonly optionDescription: string;
  readonly field: string;
  readonly footer: string;
  readonly hint: string;
  readonly error: string;
  readonly actions: string;
}

/**
 * @description Theme of the terminal question card.
 * @const terminalQuestionTheme
 * @type {ITerminalQuestionTheme}
 * @memberOf module:terminal/components/terminal-question/theme
 */
export const terminalQuestionTheme = {
  root: 'terminal-question flex flex-col gap-3 rounded-lg border border-gray-200 px-4 py-3 text-gray-900 dark:border-gray-600 dark:text-white',
  group: 'terminal-question__group m-0 flex min-w-0 flex-col gap-2 border-0 p-0',
  header: 'terminal-question__header flex flex-wrap items-center gap-2',
  prompt: 'terminal-question__prompt m-0 font-semibold text-gray-900 dark:text-white',
  options:
    'terminal-question__options flex max-h-[calc(var(--dcf-control-height)*4+0.75rem)] flex-col gap-0.5 overflow-y-auto',
  option:
    'terminal-question__option flex w-full min-w-0 cursor-pointer items-center gap-2 min-h-(--dcf-control-height) rounded-sm px-2 py-1 text-left text-gray-900 transition-colors hover:text-primary-600 focus-visible:bg-primary-50 focus-within:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-500 motion-reduce:transition-none dark:text-white dark:hover:text-primary-300 dark:focus-visible:bg-primary-500/15 dark:focus-within:bg-primary-500/15 dark:focus-visible:outline-primary-400',
  optionSelected: 'font-semibold text-primary-600! dark:text-primary-300!',
  number: 'terminal-question__number shrink-0 tabular-nums text-gray-500 dark:text-gray-400',
  optionLabel: 'terminal-question__option-label shrink-0 font-semibold',
  optionDescription: 'terminal-question__option-description min-w-0 truncate text-gray-500 dark:text-gray-400',
  field:
    'terminal-question__field min-w-0 flex-1 [&_input]:border-0 [&_input]:bg-transparent! [&_input]:px-0 [&_input]:shadow-none [&_input]:ring-0 [&_input]:focus:ring-0 [&_input]:focus:border-0',
  footer: 'terminal-question__footer flex flex-wrap items-center justify-between gap-2',
  hint: 'terminal-question__hint m-0 flex items-center gap-1.5 text-gray-500 dark:text-gray-400',
  error: 'terminal-question__error m-0 text-error-600 dark:text-error-400',
  actions: 'terminal-question__actions flex flex-wrap justify-end gap-2',
} as const satisfies ITerminalQuestionTheme;
