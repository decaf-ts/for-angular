/**
 * @module lib/components/loading/theme
 * @description Theme of the loading overlay component.
 * @summary Holds the class map consumed by {@link DcfLoadingComponent} at
 * `lib/components/loading`. Shared shapes such as {@link SpinnerName} are imported from
 * `lib/components/spinner/theme`, never redeclared here.
 */
import type { SpinnerName } from '../spinner/theme';

/**
 * @description Spinner designs accepted by the loading overlay.
 * @summary Re-exported from the spinner theme so callers can type the `spinner` input without a
 * second import; `null` renders no spinner.
 * @typeDef LoadingSpinnerName
 * @memberOf module:lib/components/loading/theme
 */
export type LoadingSpinnerName = SpinnerName;

/**
 * @description Class map describing the visual contract of the loading overlay.
 * @summary Every slot is a plain Tailwind class string, so the compiler keeps the contract
 * literal. The enter/leave keyframes and the translucent blur live in the component stylesheet
 * because they are stateful or host-scoped, not class-driven.
 * @property {string} wrapper - Classes of the centered card.
 * @property {string} content - Classes of the message text, mirroring the upstream bold
 * `.loading-content`.
 * @property {string} spinnerBox - Classes sizing the inner spinner box, kept separate from the
 * wrapper so the spinner never drives the card width.
 * @interface ILoadingTheme
 * @memberOf module:lib/components/loading/theme
 */
export interface ILoadingTheme {
  readonly wrapper: string;
  readonly content: string;
  readonly spinnerBox: string;
}

/**
 * @description Theme of the loading overlay component.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces the
 * {@link ILoadingTheme} shape.
 * @const loadingTheme
 * @type {ILoadingTheme}
 * @memberOf module:lib/components/loading/theme
 */
export const loadingTheme = {
  wrapper:
    'relative flex items-center gap-4 rounded-md bg-white px-6 py-6 max-w-[280px] text-sm text-gray-900 shadow-theme-lg dark:bg-gray-800 dark:text-white',
  content: 'font-bold',
  spinnerBox: 'h-6 w-6 shrink-0',
} as const satisfies ILoadingTheme;
