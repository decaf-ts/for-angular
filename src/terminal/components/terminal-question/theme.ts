/**
 * @module terminal/components/terminal-question/theme
 * @description Theme of the terminal question form.
 * @summary Holds the class slots rendered by {@link TerminalQuestionComponent}; every slot is a
 * plain Tailwind class string with its `dark:` counterparts in the same string, so light and dark
 * never drift apart. The legacy `terminal-question*` hook classes ride along the slots as stable
 * selectors for existing consumers and specs. Font sizes and line heights come from the kit type
 * tokens (`text-sm`, `text-xs` — both derived from `--dcf-font-size`), set on every text slot so
 * nothing is inherited from outside the card. Control heights still come from the kit components
 * (`ngx-decaf-button`, `ngx-decaf-input`, `ngx-decaf-checkbox`). Spacing uses the kit spacing steps
 * (`gap-2`/`px-2`/`py-2` xsmall, `gap-3`/`gap-x-3` small, `gap-4` base).
 */

/**
 * @description Layout and colour class slots rendered by the terminal question card.
 * @property {string} root - Form root: column layout and gap between questions and the footer.
 * @property {string} group - Card: one question, header above its option panel.
 * @property {string} header - Header column: chip above the question text, both on the content left line.
 * @property {string} prompt - Question text: base size by weight; wraps inside the header.
 * @property {string} badge - Badge text size and line height override, one step below the base size.
 * @property {string} optionsPanel - Non-scrolling panel holding the option list and the own-answer row.
 * @property {string} options - Vertically scrolling option list, capped at about half the window height.
 * @property {string} option - One clickable row with the number at the top and hover and focus state; its padding lets the focus box extend past the content line.
 * @property {string} optionSelected - Extra classes of the selected row.
 * @property {string} number - Muted ordinal of a row, kept at the top; base size and line height.
 * @property {string} numberAnswer - Extra alignment of the ordinal in the own-answer row, centred against the field text line.
 * @property {string} optionBody - Column beside the number: label on the first line, description under it.
 * @property {string} optionCheckbox - Checkbox row of a multi-select option; wraps long labels.
 * @property {string} optionCheckboxText - Checkbox label text override: base size by weight, matching the single-select label.
 * @property {string} optionLabel - Bold option label at the base size; wraps long words.
 * @property {string} optionDescription - Muted description at the base size under the label; wraps whole text.
 * @property {string} optionDescriptionIndented - Extra padding of a multi-select description, aligned with its label.
 * @property {string} field - Borderless inline kit input of the free-text row.
 * @property {string} footer - Footer row: hint left, actions right, wrapping; shares the content left line.
 * @property {string} hint - Muted navigation hint with icon, one step below the base size.
 * @property {string} error - Invalid-form alert, one step below the base size by weight.
 * @property {string} actions - Action row pinned to the right, also when the footer wraps.
 * @interface ITerminalQuestionTheme
 * @memberOf module:terminal/components/terminal-question/theme
 */
export interface ITerminalQuestionTheme {
  readonly root: string;
  readonly group: string;
  readonly header: string;
  readonly prompt: string;
  readonly badge: string;
  readonly optionsPanel: string;
  readonly options: string;
  readonly option: string;
  readonly optionSelected: string;
  readonly number: string;
  readonly numberAnswer: string;
  readonly optionBody: string;
  readonly optionCheckbox: string;
  readonly optionCheckboxText: string;
  readonly optionLabel: string;
  readonly optionDescription: string;
  readonly optionDescriptionIndented: string;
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
  root: 'terminal-question flex min-h-0 min-w-0 flex-col gap-4 rounded-lg border border-gray-200 px-4 py-3 text-gray-900 dark:border-gray-600 dark:text-white',
  group: 'terminal-question__group m-0 flex min-h-0 min-w-0 flex-col gap-3 border-0 p-0',
  header: 'terminal-question__header flex min-w-0 flex-col items-start gap-2 px-2',
  prompt:
    'terminal-question__prompt m-0 min-w-0 break-words text-sm font-semibold text-gray-900 dark:text-white',
  badge: 'text-xs',
  optionsPanel: 'flex min-h-0 min-w-0 flex-col gap-3',
  options: 'terminal-question__options flex max-h-[45dvh] min-h-0 min-w-0 flex-col gap-2 overflow-y-auto',
  option:
    'terminal-question__option flex w-full min-w-0 shrink-0 cursor-pointer items-start gap-2 min-h-(--dcf-control-height) rounded-sm px-2 py-2 text-left text-gray-900 transition-colors hover:text-primary-600 focus-visible:bg-primary-50 focus-within:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-500 motion-reduce:transition-none dark:text-white dark:hover:text-primary-300 dark:focus-visible:bg-primary-500/15 dark:focus-within:bg-primary-500/15 dark:focus-visible:outline-primary-400',
  optionSelected: 'font-semibold text-primary-600! dark:text-primary-300!',
  number: 'terminal-question__number shrink-0 tabular-nums text-sm text-gray-500 dark:text-gray-400',
  numberAnswer: 'self-center',
  optionBody: 'flex min-w-0 flex-1 flex-col gap-1',
  optionCheckbox: 'items-start! min-w-0 [&>span]:min-w-0 [&>span]:break-words',
  optionCheckboxText: 'text-sm font-semibold text-gray-800 dark:text-gray-200',
  optionLabel: 'terminal-question__option-label min-w-0 break-words text-sm font-semibold',
  optionDescription:
    'terminal-question__option-description min-w-0 break-words text-sm text-gray-500 dark:text-gray-400',
  optionDescriptionIndented: 'pl-[calc(var(--dcf-control-height)*5/9+0.5rem)]',
  field:
    'terminal-question__field min-w-0 flex-1 [&_input]:border-0 [&_input]:bg-transparent! [&_input]:px-0 [&_input]:shadow-none [&_input]:ring-0 [&_input]:focus:ring-0 [&_input]:focus:border-0',
  footer: 'terminal-question__footer flex min-w-0 shrink-0 flex-wrap items-center gap-x-3 gap-y-2 px-2',
  hint: 'terminal-question__hint m-0 flex min-w-0 items-center gap-1.5 break-words text-xs text-gray-500 [&>ngx-decaf-icon]:shrink-0 dark:text-gray-400',
  error:
    'terminal-question__error m-0 min-w-0 shrink-0 break-words px-2 text-xs font-semibold text-error-600 dark:text-error-400',
  actions: 'terminal-question__actions ml-auto flex flex-wrap justify-end gap-2',
} as const satisfies ITerminalQuestionTheme;
