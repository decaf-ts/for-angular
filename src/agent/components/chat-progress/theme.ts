/**
 * @description Tailwind class slots rendered by the chat progress component.
 * @property {string} root - Status region surface, spacing and default palette.
 * @property {string} row - Progress label and state indicator layout.
 * @property {string} icon - Running indicator surface and forced-colors treatment.
 * @property {string} iconDone - Mutually exclusive completed indicator state.
 * @property {string} spinner - Spinner size and alignment.
 * @property {string} doneIcon - Completed icon size and semantic color.
 * @property {string} label - Progress label typography and wrapping.
 * @property {string} percent - Percentage output typography.
 * @property {string} track - Progress track geometry and palette.
 * @property {string} fill - Running progress fill and reduced-motion transition.
 * @property {string} fillDone - Completed progress fill and forced-colors treatment.
 * @property {string} message - Optional event message text.
 * @property {string} empty - Empty-state card spacing and reset utilities.
 * @interface IChatProgressTheme
 * @memberOf module:agent/components/chat-progress/theme
 */
export interface IChatProgressTheme {
  readonly root: string;
  readonly row: string;
  readonly icon: string;
  readonly iconDone: string;
  readonly spinner: string;
  readonly doneIcon: string;
  readonly label: string;
  readonly percent: string;
  readonly track: string;
  readonly fill: string;
  readonly fillDone: string;
  readonly message: string;
  readonly empty: string;
}

/**
 * @description Tailwind classes consumed by the chat progress template.
 * @const chatProgressTheme
 * @type {IChatProgressTheme}
 * @memberOf module:agent/components/chat-progress/theme
 */
export const chatProgressTheme = {
  root: 'dcf-chat-progress flex min-w-0 flex-col gap-2 rounded-lg border border-gray-200 bg-white p-2 text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300',
  row: 'dcf-chat-progress__row flex min-w-0 items-center gap-2',
  icon: 'dcf-chat-progress__icon inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-warning-500 bg-white text-warning-600 dark:border-warning-400 dark:bg-gray-800 dark:text-warning-400 forced-colors:border-[CanvasText] forced-colors:bg-[Canvas] forced-colors:text-[CanvasText]',
  iconDone:
    'dcf-chat-progress__icon dcf-chat-progress__icon--done inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-success-600 bg-white text-success-700 dark:border-success-400 dark:bg-gray-800 dark:text-success-400 forced-colors:border-[Highlight] forced-colors:bg-[Canvas] forced-colors:text-[Highlight]',
  spinner: 'h-4 w-4',
  doneIcon: 'h-4 w-4 text-success-700 dark:text-success-400',
  label: 'dcf-chat-progress__label min-w-0 flex-1 break-words text-sm font-medium text-gray-900 dark:text-white',
  percent: 'dcf-chat-progress__percent ml-auto shrink-0 font-mono text-xs text-gray-500 dark:text-gray-400',
  track:
    'dcf-chat-progress__track h-1 min-w-0 overflow-hidden rounded-full border border-gray-200 bg-gray-100 dark:border-gray-700 dark:bg-gray-800 forced-colors:border-[CanvasText] forced-colors:bg-[Canvas]',
  fill: 'dcf-chat-progress__fill block h-full rounded-full bg-primary-500 transition-[width] duration-200 motion-reduce:transition-none',
  fillDone:
    'dcf-chat-progress__fill--done block h-full rounded-full bg-success-500 transition-[width] duration-200 motion-reduce:transition-none forced-colors:bg-[Highlight]',
  message: 'dcf-chat-progress__message m-0 break-words text-xs leading-5 text-gray-500 dark:text-gray-400',
  empty: 'dcf-chat-progress__empty m-0 border-0! bg-transparent! p-0! shadow-none!',
} as const satisfies IChatProgressTheme;
