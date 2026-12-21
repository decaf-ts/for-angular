/**
 * @module terminal/components/terminal-approval/theme
 * @description Theme of the terminal approval card.
 * @summary Holds the class slots rendered by {@link TerminalApprovalComponent}; every slot is a
 * plain Tailwind class string with its `dark:` counterparts in the same string, so light and dark
 * never drift apart. The legacy `terminal-approval*` hook classes ride along the slots as stable
 * selectors for existing consumers and specs.
 */

/**
 * @description Tailwind class slots rendered by the terminal approval card.
 * @summary Each slot keeps the hook class the card rendered before the theme extraction and adds
 * only palette utilities, so the card follows the dark palette through `dark:` variants. The
 * composite slots (`rowStacked`, `valueCode`, `buttonDeny`, `buttonAllow`, `buttonCancel`) repeat
 * the base slot classes they build on and replace only the members their state overrides.
 * @property {string} root - Card root: hook class, column layout, gap, padding, warning border,
 * surface, rounding and the base type scale.
 * @property {string} header - Header row with the mark, the heading block and the pending chip.
 * @property {string} mark - Warning badge with the exclamation mark, rounded and centered.
 * @property {string} heading - Title/subtitle column that may shrink inside the header.
 * @property {string} title - Card title with the strong text palette.
 * @property {string} subtitle - Secondary line of the heading with the muted text palette.
 * @property {string} chip - Pending chip pinned to the right, warning palette and uppercase label.
 * @property {string} details - Definition list holding every rendered row.
 * @property {string} row - One details row as a term/value grid, baseline aligned.
 * @property {string} rowStacked - Details row variant for the arguments block, top aligned.
 * @property {string} term - Field label with the small uppercase muted palette.
 * @property {string} value - Field value with the strong text palette and anywhere wrapping.
 * @property {string} valueCode - Value variant for the tool name, monospaced and wrapping.
 * @property {string} command - Inline command token on the code surface.
 * @property {string} arguments - Scrollable arguments block on the code surface with its outline
 * focus indicator.
 * @property {string} hint - Deny-default hint with the small muted palette.
 * @property {string} actions - Action row wrapping the three decision buttons.
 * @property {string} button - Neutral decision button: geometry, surface, outline focus indicator,
 * disabled state and the colour transition.
 * @property {string} buttonDeny - Deny button with the error palette and the error hover tint.
 * @property {string} buttonAllow - Allow button with the success palette and the neutral hover.
 * @property {string} buttonCancel - Cancel button reusing the neutral button contract.
 * @interface ITerminalApprovalTheme
 * @memberOf module:terminal/components/terminal-approval/theme
 */
export interface ITerminalApprovalTheme {
  readonly root: string;
  readonly header: string;
  readonly mark: string;
  readonly heading: string;
  readonly title: string;
  readonly subtitle: string;
  readonly chip: string;
  readonly details: string;
  readonly row: string;
  readonly rowStacked: string;
  readonly term: string;
  readonly value: string;
  readonly valueCode: string;
  readonly command: string;
  readonly arguments: string;
  readonly hint: string;
  readonly actions: string;
  readonly button: string;
  readonly buttonDeny: string;
  readonly buttonAllow: string;
  readonly buttonCancel: string;
}

/**
 * @description Theme of the terminal approval card.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link ITerminalApprovalTheme} is covered.
 * @const terminalApprovalTheme
 * @type {ITerminalApprovalTheme}
 * @memberOf module:terminal/components/terminal-approval/theme
 */
export const terminalApprovalTheme = {
  root: 'terminal-approval flex flex-col gap-3 rounded-lg border border-warning-500 bg-white px-[1.125rem] py-4 text-sm leading-5 text-gray-900 dark:border-warning-400 dark:bg-white/[0.03] dark:text-white',
  header: 'terminal-approval__header flex items-start gap-2.5',
  mark: 'terminal-approval__mark inline-flex size-[22px] shrink-0 items-center justify-center rounded-full border border-warning-500 text-xs font-bold leading-none text-warning-600 dark:border-warning-400 dark:text-warning-400',
  heading: 'terminal-approval__heading flex min-w-0 flex-col gap-px',
  title: 'terminal-approval__title m-0 text-sm font-semibold leading-[21px] text-gray-900 dark:text-white',
  subtitle: 'terminal-approval__subtitle m-0 text-xs leading-[18px] text-gray-500 dark:text-gray-400',
  chip: 'terminal-approval__chip ml-auto whitespace-nowrap rounded-full border border-warning-500 px-2 py-0.5 text-[11px] uppercase leading-4 tracking-[0.04em] text-warning-600 dark:border-warning-400 dark:text-warning-400',
  details: 'terminal-approval__details m-0 flex flex-col gap-1.5',
  row: 'terminal-approval__row grid grid-cols-[minmax(84px,max-content)_minmax(0,1fr)] items-baseline gap-2.5 max-[480px]:grid-cols-1 max-[480px]:gap-px',
  rowStacked:
    'terminal-approval__row terminal-approval__row--stacked grid grid-cols-[minmax(84px,max-content)_minmax(0,1fr)] items-start gap-2.5 max-[480px]:grid-cols-1 max-[480px]:gap-px',
  term: 'terminal-approval__term text-[11px] uppercase leading-[18px] tracking-[0.04em] text-gray-500 dark:text-gray-400',
  value: 'terminal-approval__value m-0 min-w-0 wrap-anywhere text-gray-900 dark:text-white',
  valueCode:
    'terminal-approval__value terminal-approval__value--code m-0 min-w-0 wrap-anywhere font-mono text-gray-900 dark:text-white',
  command:
    'terminal-approval__command inline-block max-w-full rounded-sm bg-gray-100 px-[7px] py-0.5 wrap-anywhere font-mono text-gray-900 dark:bg-white/[0.03] dark:text-white',
  arguments:
    'terminal-approval__arguments m-0 max-h-48 overflow-x-auto rounded-sm border border-gray-200 bg-gray-100 px-2.5 py-2 font-mono text-xs leading-[18px] text-gray-900 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:border-gray-700 dark:bg-white/[0.03] dark:text-white dark:focus-visible:outline-primary-400',
  hint: 'terminal-approval__hint m-0 text-xs leading-[18px] text-gray-500 dark:text-gray-400',
  actions: 'terminal-approval__actions flex flex-wrap gap-2',
  button:
    'terminal-approval__button cursor-pointer rounded-lg border border-gray-200 bg-white h-(--dcf-control-height) px-4 font-[inherit] text-sm font-medium leading-5 text-gray-900 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-[0.55] motion-reduce:transition-none dark:border-gray-700 dark:bg-white/[0.03] dark:text-white dark:hover:bg-white/[0.05] dark:focus-visible:outline-primary-400',
  buttonDeny:
    'terminal-approval__button terminal-approval__button--deny cursor-pointer rounded-lg border border-error-500 bg-white h-(--dcf-control-height) px-4 font-[inherit] text-sm font-semibold leading-5 text-error-600 transition-colors hover:bg-error-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-[0.55] motion-reduce:transition-none dark:border-error-400 dark:bg-white/[0.03] dark:text-error-400 dark:hover:bg-error-500/10 dark:focus-visible:outline-primary-400',
  buttonAllow:
    'terminal-approval__button terminal-approval__button--allow cursor-pointer rounded-lg border border-success-500 bg-white h-(--dcf-control-height) px-4 font-[inherit] text-sm font-medium leading-5 text-success-600 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-[0.55] motion-reduce:transition-none dark:border-success-400 dark:bg-white/[0.03] dark:text-success-400 dark:hover:bg-white/[0.05] dark:focus-visible:outline-primary-400',
  buttonCancel:
    'terminal-approval__button terminal-approval__button--cancel cursor-pointer rounded-lg border border-gray-200 bg-white h-(--dcf-control-height) px-4 font-[inherit] text-sm font-medium leading-5 text-gray-900 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-[0.55] motion-reduce:transition-none dark:border-gray-700 dark:bg-white/[0.03] dark:text-white dark:hover:bg-white/[0.05] dark:focus-visible:outline-primary-400',
} as const satisfies ITerminalApprovalTheme;
