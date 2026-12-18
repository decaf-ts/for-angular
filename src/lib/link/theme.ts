/**
 * @module lib/link/theme
 * @description Theme of the link component.
 * @summary Holds the class map for the link modes and the palette key subsets consumed by
 * {@link DcfLinkComponent}.
 */
import type { ElementColor } from '../shared/types';
import type { TextSize } from '../text/theme';

/**
 * @description Semantic colors the link component defines a palette for.
 * @typeDef LinkColor
 * @memberOf module:lib/link/theme
 */
export type LinkColor = Extract<ElementColor, 'primary' | 'success' | 'error' | 'warning' | 'info' | 'light' | 'dark'>;

/**
 * @description Link presentation modes.
 * @summary `button` delegates to `ngx-decaf-button`; `text` renders a styled native anchor;
 * `none` renders a native anchor carrying only base, state and caller classes.
 * @typeDef LinkMode
 * @memberOf module:lib/link/theme
 */
export type LinkMode = 'none' | 'button' | 'text';

/**
 * @description Class map describing the visual contract of the link component.
 * @property {string} base - Shared anchor classes including the focus-visible ring.
 * @property {Readonly<Record<'text' | 'none', string>>} mode - Mode-specific base class; `none` is empty.
 * @property {Readonly<Record<LinkColor, string>>} color - Text color per semantic color (text mode).
 * @property {Readonly<Record<TextSize, string>>} size - Text size per key; `none` is empty.
 * @property {{ readonly enabled: string; readonly disabled: string }} state - Cursor state classes.
 * @interface ILinkTheme
 * @memberOf module:lib/link/theme
 */
export interface ILinkTheme {
  readonly base: string;
  readonly mode: Readonly<Record<'text' | 'none', string>>;
  readonly color: Readonly<Record<LinkColor, string>>;
  readonly size: Readonly<Record<TextSize, string>>;
  readonly state: { readonly enabled: string; readonly disabled: string };
}

/**
 * @description Theme of the link component.
 * @const linkTheme
 * @type {ILinkTheme}
 * @memberOf module:lib/link/theme
 */
export const linkTheme = {
  base: 'underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:focus-visible:ring-primary-300 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900',
  mode: {
    text: 'underline',
    none: '',
  },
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
  state: {
    enabled: 'cursor-pointer',
    disabled: 'cursor-not-allowed opacity-60 pointer-events-none',
  },
} as const satisfies ILinkTheme;
