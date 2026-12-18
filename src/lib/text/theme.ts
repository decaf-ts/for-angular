/**
 * @module lib/text/theme
 * @description Theme of the text primitive component.
 * @summary Holds the class map and the semantic color, size and transform unions consumed by
 * {@link DcfTextComponent}. Shared shapes are imported from `src/lib/shared/`, never redeclared.
 */
import type { ElementColor } from '../shared/types';

/**
 * @description Semantic colors the text component defines a palette for.
 * @summary Subset of {@link ElementColor} matching the badge palette keys.
 * @typeDef TextColor
 * @memberOf module:lib/text/theme
 */
export type TextColor = Extract<ElementColor, 'primary' | 'success' | 'error' | 'warning' | 'info' | 'light' | 'dark'>;

/**
 * @description Text size presets.
 * @summary `none` (default) emits no size class so the element inherits its surrounding text size.
 * @typeDef TextSize
 * @memberOf module:lib/text/theme
 */
export type TextSize = 'none' | 'small' | 'medium' | 'large';

/**
 * @description Text case transformations.
 * @summary `none` emits no transform class.
 * @typeDef TextTransform
 * @memberOf module:lib/text/theme
 */
export type TextTransform = 'none' | 'lowercase' | 'uppercase';

/**
 * @description Class map describing the visual contract of the text component.
 * @property {string} base - Classes always applied to the text root.
 * @property {Readonly<Record<TextColor, string>>} color - Text color class per semantic color.
 * @property {Readonly<Record<TextSize, string>>} size - Text scale class per size; `none` is empty.
 * @property {Readonly<Record<TextTransform, string>>} transform - Case transform class per key; `none` is empty.
 * @interface ITextTheme
 * @memberOf module:lib/text/theme
 */
export interface ITextTheme {
  readonly base: string;
  readonly color: Readonly<Record<TextColor, string>>;
  readonly size: Readonly<Record<TextSize, string>>;
  readonly transform: Readonly<Record<TextTransform, string>>;
}

/**
 * @description Theme of the text component.
 * @const textTheme
 * @type {ITextTheme}
 * @memberOf module:lib/text/theme
 */
export const textTheme = {
  base: 'inline',
  color: {
    primary: 'text-primary-500 dark:text-primary-300',
    success: 'text-success-700 dark:text-success-500',
    error: 'text-error-600 dark:text-error-400',
    warning: 'text-warning-700 dark:text-warning-400',
    info: 'text-secondary-light-500 dark:text-secondary-light-400',
    light: 'text-gray-500 dark:text-gray-400',
    dark: 'text-gray-900 dark:text-white',
  },
  size: {
    none: '',
    small: 'text-theme-xs',
    medium: 'text-sm',
    large: 'text-base',
  },
  transform: {
    none: '',
    lowercase: 'lowercase',
    uppercase: 'uppercase',
  },
} as const satisfies ITextTheme;
