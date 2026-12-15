/**
 * @module lib/components/icon/theme
 * @description Theme of the icon component.
 * @summary Holds the size union plus the fill treatment, corner shape and semantic color class
 * maps consumed by {@link DcfIconComponent} at `lib/components/icon`. Shared shapes such as
 * {@link ElementColor} are imported from `src/lib/shared/`, never redeclared here.
 */
import type { ElementColor, ElementSize, ElementFill } from '../../shared/types';

/**
 * @description Size accepted by {@link DcfIconComponent}: an `ion-icon` preset or a pixel value.
 * @summary Selects the stylesheet preset or an explicit pixel size forwarded to the Tabler SVG.
 * @typeDef IconSize
 * @memberOf module:lib/components/icon/theme
 */
export type IconSize = Extract<ElementSize, 'small' | 'large'> | number | string;

/**
 * @description Semantic colors the icon defines a fill palette for.
 * @summary Subset of {@link ElementColor} covered by the icon fill map, so an unsupported color is
 * a compile error instead of an `undefined` class.
 * @typeDef IconColor
 * @memberOf module:lib/components/icon/theme
 */
export type IconColor = Extract<ElementColor, 'primary' | 'success' | 'error' | 'warning' | 'info' | 'light' | 'dark'>;

/**
 * @description Corner shape presets for the icon fill container.
 * @summary `circled` keeps the pill aspect; `rounded` squares the container with the standard
 * radius. Only applied when a {@link ElementFill} is active.
 * @typeDef IconShape
 * @memberOf module:lib/components/icon/theme
 */
export type IconShape = 'circled' | 'rounded';

/**
 * @description Class map describing the visual contract of the icon.
 * @summary Every slot is a plain Tailwind class string or a record keyed by a union key, so the
 * compiler forces every {@link IconColor}, {@link ElementFill} and {@link IconShape} member to be
 * covered. A class that changes between palettes carries its `dark:` counterpart in the same
 * string, so light and dark never drift apart.
 * @property {string} fillBase - Padding applied to the wrapper whenever a fill container is
 * active; without a fill the icon renders with no extra box.
 * @property {Readonly<Record<IconShape, string>>} shape - Corner radius preset for the fill
 * container.
 * @property {Readonly<Record<ElementFill, Readonly<Record<IconColor, string>>>>} fill - Container
 * and glyph classes for each fill treatment under each semantic color; a new member of
 * {@link IconColor} or {@link ElementFill} must be added here.
 * @interface IIconTheme
 * @memberOf module:lib/components/icon/theme
 */
export interface IIconTheme {
  readonly fillBase: string;
  readonly buttonFocus: string;
  readonly shape: Readonly<Record<IconShape, string>>;
  readonly fill: Readonly<Record<ElementFill, Readonly<Record<IconColor, string>>>>;
}

/**
 * @description Theme of the icon component.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every {@link IconColor}, {@link ElementFill} and {@link IconShape} is covered by `fill` and
 * `shape`.
 * @const iconTheme
 * @type {IIconTheme}
 * @memberOf module:lib/components/icon/theme
 */
export const iconTheme = {
  fillBase: 'p-2',
  // The icon-as-button default keyboard indicator: primary-shade/tint over either palette, 3:1+.
  buttonFocus:
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade dark:focus-visible:outline-primary-tint',
  shape: {
    circled: 'rounded-full',
    rounded: 'rounded-lg',
  },
  fill: {
    clear: {
      primary: 'bg-transparent text-primary-500',
      success: 'bg-transparent text-success-600',
      error: 'bg-transparent text-error-600',
      warning: 'bg-transparent text-warning-600',
      info: 'bg-transparent text-secondary-light-500',
      light: 'bg-transparent text-gray-700 dark:border-gray-700 dark:text-gray-300',
      dark: 'bg-transparent text-gray-900 dark:border-white dark:text-white',
    },
    outline: {
      primary: 'border border-primary-500 bg-transparent text-primary-500',
      success: 'border border-success-500 bg-transparent text-success-600',
      error: 'border border-error-500 bg-transparent text-error-600',
      warning: 'border border-warning-500 bg-transparent text-warning-600',
      info: 'border border-secondary-light-500 bg-transparent text-secondary-light-500',
      light: 'border border-gray-300 bg-transparent text-gray-700 dark:border-gray-700 dark:text-gray-300',
      dark: 'border border-gray-900 bg-transparent text-gray-900 dark:border-white dark:text-white',
    },
    light: {
      primary: 'bg-primary-500/20 text-primary-500 dark:bg-primary-500/15 dark:text-primary-400',
      success: 'bg-success-500/20 text-success-600 dark:bg-success-500/15 dark:text-success-500',
      error: 'bg-error-500/20 text-error-600 dark:bg-error-500/15 dark:text-error-500',
      warning: 'bg-warning-500/20 text-warning-600 dark:bg-warning-500/15 dark:text-orange-400',
      info: 'bg-secondary-light-500/20 text-secondary-light-500 dark:bg-secondary-light-500/15 dark:text-secondary-light-500',
      light: 'bg-gray-500/20 text-gray-700 dark:bg-white/5 dark:text-white/80',
      dark: 'bg-gray-500/20 text-gray-900 dark:bg-white/5 dark:text-white',
    },
    solid: {
      primary: 'bg-primary-500 text-white dark:text-white',
      success: 'bg-success-700 text-white dark:text-white',
      error: 'bg-error-600 text-white dark:text-white',
      warning: 'bg-warning-500 text-gray-900 dark:text-gray-900',
      info: 'bg-secondary-light-500 text-white dark:text-white',
      light: 'bg-gray-400 dark:bg-white/5 text-white dark:text-white/80',
      dark: 'bg-gray-700 text-white dark:text-white',
    },
  },
} as const satisfies IIconTheme;
