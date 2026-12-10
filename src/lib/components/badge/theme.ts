/**
 * @module lib/components/badge/theme
 * @description Theme of the standalone badge component.
 * @summary Holds the class map and the semantic color subset consumed by {@link DcfBadgeComponent}.
 * Shared shapes such as {@link ElementColor} are imported from `src/lib/shared/`, never
 * redeclared here.
 */
import type { ElementColor, ElementFill, ElementSize } from '../../shared/types';

/**
 * @description Semantic colors the badge defines a palette for.
 * @summary Subset of {@link ElementColor} covered by the badge color map, so an unsupported color is a compile error instead of an `undefined` class.
 * @typeDef BadgeColor
 * @memberOf module:lib/components/badge/theme
 */
export type BadgeColor = Extract<ElementColor, 'primary' | 'success' | 'error' | 'warning' | 'info' | 'light' | 'dark'>;

/**
 * @description Corner shape presets the badge renders.
 * @summary `circled` keeps the default pill aspect; `rounded` squares the badge with the
 * standard radius.
 * @typeDef BadgeShape
 * @memberOf module:lib/components/badge/theme
 */
export type BadgeShape = 'circled' | 'rounded';

/**
 * @description Badge size presets.
 * @summary Defines the label text scale applied to the badge.
 * @typeDef BadgeSize
 * @memberOf module:lib/components/badge/theme
 */
export type BadgeSize = Extract<ElementSize, 'small' | 'large' | 'default'>;

/** @description Accepted values for the optional badge live-region attribute. */
export type BadgeAriaLive = 'off' | 'polite' | 'assertive';

/**
 * @description Class map describing the visual contract of the badge.
 * @summary Every slot is a plain Tailwind class string or a record keyed by a shared union or a
 * variant key, so the compiler forces every {@link BadgeColor} and {@link ElementFill} member to
 * be covered. A class that changes between palettes carries its `dark:` counterpart in the same
 * string, so light and dark never drift apart.
 * @property {string} base - Classes always applied to the badge, regardless of fill or shape.
 * @property {Readonly<Record<BadgeShape, string>>} shape - Corner radius preset for each badge
 * shape; `circled` carries the default pill aspect.
 * @property {Readonly<Record<BadgeSize, string>>} size - Label text scale preset for each badge
 * size.
 * @property {Readonly<Record<ElementFill, Readonly<Record<BadgeColor, string>>>>} color -
 * Background and text classes for each fill treatment under each semantic color; a new member of
 * {@link BadgeColor} or {@link ElementFill} must be added here.
 * @interface IBadgeTheme
 * @memberOf module:lib/components/badge/theme
 */
export interface IBadgeTheme {
  readonly base: string;
  readonly shape: Readonly<Record<BadgeShape, string>>;
  readonly size: Readonly<Record<BadgeSize, string>>;
  readonly color: Readonly<Record<ElementFill, Readonly<Record<BadgeColor, string>>>>;
}

/**
 * @description Theme of the badge component.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every {@link BadgeColor} and {@link ElementFill} is covered by `color`.
 * @const badgeTheme
 * @type {IBadgeTheme}
 * @memberOf module:lib/components/badge/theme
 */
export const badgeTheme = {
  base: 'inline-flex items-center justify-center gap-1 px-2 py-0.5 font-medium',
  shape: {
    circled: 'rounded-full py-1',
    rounded: 'rounded-lg',
  },
  size: {
    small: 'text-theme-xs',
    default: 'text-sm',
    large: 'text-base',
  },
  color: {
    clear: {
      primary: 'bg-transparent text-primary-500 dark:text-primary-300',
      success: 'bg-transparent text-success-700 dark:text-success-600',
      error: 'bg-transparent text-error-600 dark:text-error-400',
      warning: 'bg-transparent text-warning-700 dark:text-warning-600',
      info: 'bg-transparent text-secondary-light-500 dark:text-secondary-light-400',
      light: 'bg-transparent text-gray-700 dark:border-gray-700 dark:text-gray-300',
      dark: 'bg-transparent text-gray-900 dark:border-white dark:text-white',
    },
    outline: {
      primary: 'border border-primary-500 bg-transparent text-primary-500 dark:text-primary-300',
      success: 'border border-success-500 bg-transparent text-success-700 dark:text-success-600',
      error: 'border border-error-500 bg-transparent text-error-600 dark:text-error-400',
      warning: 'border border-warning-500 bg-transparent text-warning-700 dark:text-warning-600',
      info: 'border border-secondary-light-500 bg-transparent text-secondary-light-500 dark:text-secondary-light-400',
      light: 'border border-gray-300 bg-transparent text-gray-700 dark:border-gray-700 dark:text-gray-300',
      dark: 'border border-gray-900 bg-transparent text-gray-900 dark:border-white dark:text-white',
    },
    light: {
      primary: 'bg-primary-50 text-primary-500 dark:bg-primary-500/15 dark:text-primary-300',
      success: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
      error: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-400',
      warning: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-400',
      info: 'bg-secondary-light-50 text-secondary-light-500 dark:bg-secondary-light-500/15 dark:text-secondary-light-400',
      light: 'bg-gray-100 text-gray-700 dark:bg-white/5 dark:text-white/80',
      dark: 'bg-gray-500 text-white dark:bg-white/5 dark:text-white',
    },
    solid: {
      primary: 'bg-primary-500 text-white dark:text-white',
      success: 'bg-success-700 text-white dark:text-white',
      error: 'bg-error-600 text-white dark:text-white',
      warning: 'bg-warning-500 text-gray-900 dark:text-gray-900',
      info: 'bg-secondary-light-500 text-white dark:text-white',
      light: 'bg-gray-200 text-gray-800 dark:bg-white/10 dark:text-white',
      dark: 'bg-gray-700 text-white dark:text-white',
    },
  },
} as const satisfies IBadgeTheme;
