/**
 * @module lib/components/spinner/theme
 * @description Theme of the spinner component.
 * @summary Holds the spinner variant union, the default screen-reader label catalog key and the
 * class map consumed by {@link DcfSpinnerComponent} at `lib/components/spinner`.
 * Shared shapes such as {@link ElementColor} are imported from `src/lib/shared/`, never
 * redeclared here.
 */
import type { ElementColor } from '../../shared/types';

/**
 * @description Spinner designs rendered by {@link DcfSpinnerComponent}.
 * @summary `crescent` is the default rotating ring arc (`animate-spin`), `dots` three circles
 * hopping in sequence (`animate-bounce` with staggered delays) and `pulse` a single breathing
 * circle (`animate-pulse`). All variants are pure SVG/CSS.
 * @typeDef SpinnerName
 * @memberOf module:lib/components/spinner/theme
 */
export type SpinnerName = 'crescent' | 'dots' | 'pulse';

/**
 * @description Named box sizes of the spinner.
 * @summary Preset width/height pairs in the theme's `size` map; a numeric `size` input bypasses
 * the map with explicit pixel dimensions.
 * @typeDef SpinnerSize
 * @memberOf module:lib/components/spinner/theme
 */
export type SpinnerSize = 'small' | 'default' | 'large';

/**
 * @description i18n catalog key resolved as the default screen-reader loading label.
 * @summary Read through `NgxTranslateService` when the `label` input is unset, so the announced
 * text follows the active locale (`component.spinner.loading`).
 * @const spinnerLoadingKey
 * @type {string}
 * @memberOf module:lib/components/spinner/theme
 */
export const spinnerLoadingKey = 'component.spinner.loading';

/**
 * @description Class map describing the visual contract of the spinner.
 * @summary Every slot is a plain Tailwind class string or a record keyed by a shared union or a
 * variant key, so the compiler forces every {@link ElementColor} and {@link SpinnerName} member
 * to be covered. The svg inherits its paint from the wrapper's `text-*` color through
 * `currentColor`, so the color map needs no per-variant entries.
 * @property {string} base - Classes always applied to the `role="status"` wrapper, regardless of
 * color or variant. Carries layout only (no fixed box); the box comes from the `size` slot
 * (`size.default` when no size is passed), so a caller scales the spinner with `size` or by
 * appending `h-*`/`w-*` utilities through the `className` input.
 * @property {string} svg - Classes applied to the rendered svg; the svg fills the wrapper box so
 * `className`-driven sizing reaches it.
 * @property {Readonly<Record<ElementColor, string>>} color - Text color classes applied to the
 * wrapper for each semantic color; a new member of {@link ElementColor} must be added here.
 * @property {Readonly<Record<SpinnerName, string>>} variants - Animation classes for each
 * spinner design, applied to the animated element(s) of that variant; a new member of
 * {@link SpinnerName} must be added here.
 * @property {string} crescentTrack - Track ring of the crescent variant: a full gray circle
 * drawn behind the colored arc, following the Flowbite spinner look.
 * @property {Readonly<Record<'small' | 'default' | 'large', string>>} size - Named box sizes for
 * the wrapper; a numeric `size` input bypasses this map with explicit pixel dimensions.
 * @interface ISpinnerTheme
 * @memberOf module:lib/components/spinner/theme
 */
export interface ISpinnerTheme {
  readonly base: string;
  readonly svg: string;
  readonly color: Readonly<Record<ElementColor, string>>;
  readonly variants: Readonly<Record<SpinnerName, string>>;
  readonly crescentTrack: string;
  readonly size: Readonly<Record<'small' | 'default' | 'large', string>>;
}

/**
 * @description Theme of the spinner component.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every {@link ElementColor} and {@link SpinnerName} member is covered by `color` and `variants`.
 * @const spinnerTheme
 * @type {ISpinnerTheme}
 * @memberOf module:lib/components/spinner/theme
 */
export const spinnerTheme = {
  base: 'inline-flex items-center justify-center',
  svg: 'h-full w-full',
  color: {
    transparent: 'text-transparent',
    default: 'text-gray-900 dark:text-white',
    primary: 'text-primary-500',
    secondary: 'text-secondary-light-500',
    tertiary: 'text-tertiary',
    success: 'text-success-600',
    warning: 'text-warning-600',
    info: 'text-secondary-light-500',
    danger: 'text-error-600',
    light: 'text-gray-700 dark:text-gray-300',
    medium: 'text-gray-500',
    dark: 'text-gray-900 dark:text-white',
    error: 'text-error-600',
  },
  variants: {
    crescent: 'animate-spin',
    dots: 'animate-bounce',
    pulse: 'animate-pulse',
  },
  crescentTrack: 'stroke-gray-200 dark:stroke-gray-700',
  size: {
    small: 'h-4 w-4',
    default: 'h-6 w-6',
    large: 'h-8 w-8',
  },
} as const satisfies ISpinnerTheme;
