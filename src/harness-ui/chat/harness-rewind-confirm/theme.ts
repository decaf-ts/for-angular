/**
 * @module harness-ui/chat/harness-rewind-confirm/theme
 * @description Theme of the harness rewind confirmation dialog.
 * @summary Holds the Tailwind class slots rendered by
 * {@link HarnessRewindConfirmComponent}. Every slot is a plain class string with its `dark:`
 * counterpart in the same string; colors come from the library palette only.
 */

/**
 * @description Tailwind class slots rendered by the rewind confirmation dialog.
 * @summary Colors come from the palette (`gray-*`, `error-*`, `primary-*`); there is no
 * off-palette hex and no `--gx-*` custom property. The `focus` slot is appended to both
 * action controls so the keyboard focus ring is one contract.
 * @property {string} backdrop - Full-viewport dismiss button behind the dialog.
 * @property {string} dialog - Centered fixed dialog surface.
 * @property {string} title - Dialog heading.
 * @property {string} body - Dialog body container and spacing.
 * @property {string} facts - Fork, child, source and running fact list.
 * @property {string} running - Running-turn fact emphasis.
 * @property {string} preview - Retracted message preview quote.
 * @property {string} error - Server error text.
 * @property {string} actions - Action row.
 * @property {string} cancel - Cancel action hook class.
 * @property {string} confirm - Confirm action hook class.
 * @property {string} focus - Keyboard focus indicator shared by both actions.
 * @interface IHarnessRewindConfirmTheme
 * @memberOf module:harness-ui/chat/harness-rewind-confirm/theme
 */
export interface IHarnessRewindConfirmTheme {
  readonly backdrop: string;
  readonly dialog: string;
  readonly title: string;
  readonly body: string;
  readonly facts: string;
  readonly running: string;
  readonly preview: string;
  readonly error: string;
  readonly actions: string;
  readonly cancel: string;
  readonly confirm: string;
  readonly focus: string;
}

/**
 * @description Theme of the harness rewind confirmation dialog.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces
 * that every slot of {@link IHarnessRewindConfirmTheme} is covered.
 * @const harnessRewindConfirmTheme
 * @type {IHarnessRewindConfirmTheme}
 * @memberOf module:harness-ui/chat/harness-rewind-confirm/theme
 */
export const harnessRewindConfirmTheme = {
  backdrop: 'rw-backdrop fixed inset-0 z-[60] cursor-default border-0 bg-black/40 p-0',
  dialog:
    'rw-dialog fixed left-1/2 top-1/2 z-[61] max-h-[calc(100vh-2rem)] w-[min(32rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-xl border border-gray-200 bg-white p-5 text-gray-900 shadow-2xl dark:border-gray-700 dark:bg-gray-900 dark:text-white',
  title: 'rw-title m-0 mb-2.5 text-lg font-semibold',
  body: 'rw-body space-y-2 text-sm leading-6',
  facts: 'rw-facts m-0 grid list-none gap-1.5 p-0',
  running: 'rw-fact-running text-error-600 dark:text-error-400',
  preview:
    'rw-preview m-0 whitespace-pre-wrap border-s-[3px] border-gray-200 bg-gray-50 p-2.5 text-gray-600 dark:border-gray-700 dark:bg-white/[0.04] dark:text-gray-300',
  error: 'rw-error m-0 text-error-600 dark:text-error-400',
  actions: 'rw-actions mt-4 flex justify-end gap-2',
  cancel: 'rw-button rw-button--cancel',
  confirm: 'rw-button rw-button--danger',
  focus:
    'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-700 focus-visible:outline-offset-2 dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight]',
} as const satisfies IHarnessRewindConfirmTheme;
