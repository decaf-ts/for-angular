/**
 * @module lib/components/button/theme
 * @description Theme of the standalone button component.
 * @summary Holds the class map and the sizing, expansion, native type and anchor target contracts
 * consumed by {@link DcfButtonComponent}. Shared shapes such as {@link ElementColor} and
 * {@link ElementFill} are imported from `src/lib/shared/`, never redeclared here.
 */
import type { ElementColor, ElementFill, ElementSize, HTMLFormTarget } from '../../shared/types';

/**
 * @description Button width expansion options.
 * @summary Defines whether the button keeps its intrinsic width or expands across its container.
 * @typeDef ButtonExpand
 * @memberOf module:lib/components/button/theme
 */
export type ButtonExpand = Extract<ElementSize, 'default' | 'block' | 'full'>;
/**
 * @description Button content alignment options.
 * @summary Defines whether content keeps its current layout or aligns to the start, center or end.
 * @typeDef ButtonFlex
 * @memberOf module:lib/components/button/theme
 */
export type ButtonFlex = 'none' | 'start' | 'center' | 'end';
/**
 * @description Button size presets.
 * @summary Defines the text and padding scale applied to a button.
 * @typeDef ButtonSize
 * @memberOf module:lib/components/button/theme
 */
export type ButtonSize = Extract<ElementSize, 'default' | 'small' | 'large'>;
/**
 * @description Native button type values.
 * @summary Restricts the rendered button's native form behavior to supported values.
 * @typeDef ButtonType
 * @memberOf module:lib/components/button/theme
 */
export type ButtonType = 'button' | 'submit' | 'reset';
/**
 * @description ARIA `aria-haspopup` values accepted by the button.
 * @summary A boolean requests the default menu popup; the string tokens declare the kind of
 * popup the button controls.
 * @typeDef ButtonHasPopup
 * @memberOf module:lib/components/button/theme
 */
export type ButtonHasPopup = boolean | 'menu' | 'listbox' | 'tree' | 'grid' | 'dialog';
/**
 * @description Standard and custom anchor target values.
 * @summary Supports browser target keywords as well as application-defined target names.
 * @typeDef ButtonTarget
 * @memberOf module:lib/components/button/theme
 */
export type ButtonTarget = HTMLFormTarget;

/**
 * @description Class map describing the visual contract of the button.
 * @summary Every slot is a plain Tailwind class string or a record keyed by a shared union or a
 * state key, so the compiler forces every {@link ElementColor} and {@link ElementFill} member to
 * be covered. A class that changes between palettes carries its `dark:` counterpart in the same
 * string, so light and dark never drift apart.
 * @property {string} base - Classes always applied to the button, regardless of variant.
 * @property {Readonly<Record<ButtonSize, string>>} size - Height, text scale and padding preset
 * for each button size; heights derive from `--dcf-control-height`.
 * @property {Readonly<Record<'round' | 'default', string>>} shape - Corner treatment; `round`
 * renders the icon-only circle as a `--dcf-control-height` square (its own box, ignoring `size`),
 * `default` the standard rounded rectangle.
 * @property {Readonly<Record<ButtonExpand, string>>} expand - Display and width behavior for each
 * expansion mode.
 * @property {Readonly<Record<ButtonFlex, string>>} flex - Optional flex display and content alignment.
 * @property {Readonly<Record<'bold' | 'regular', string>>} weight - Font weight selected by the
 * `strong` input.
 * @property {Readonly<Record<'enabled' | 'disabled', string>>} interaction - Cursor and opacity
 * state applied according to the `disabled` input.
 * @property {Readonly<Record<ElementColor, Readonly<Record<ElementFill, string>>>>} color - Classes
 * for each semantic color under each fill treatment; a new member of {@link ElementColor} or
 * {@link ElementFill} must be added here.
 * @interface IButtonTheme
 * @memberOf module:lib/components/button/theme
 */
export interface IButtonTheme {
  readonly base: string;
  readonly size: Readonly<Record<ButtonSize, string>>;
  readonly shape: Readonly<Record<'round' | 'default', string>>;
  readonly expand: Readonly<Record<ButtonExpand, string>>;
  readonly flex: Readonly<Record<ButtonFlex, string>>;
  readonly weight: Readonly<Record<'bold' | 'regular', string>>;
  readonly interaction: Readonly<Record<'enabled' | 'disabled', string>>;
  readonly color: Readonly<Record<ElementColor, Readonly<Record<ElementFill, string>>>>;
}

/**
 * @description Classes of the `error` palette, shared with the legacy `danger` alias.
 * @summary Declared once so the `error` and `danger` keys of the color map reference the same
 * entry, mirroring the previous component implementation.
 */
const errorColorClasses = {
  solid:
    'border border-transparent bg-error-600 text-white shadow-theme-xs hover:bg-error-700 disabled:bg-error-300 dark:border-error-400',
  outline:
    'border border-error-600 bg-transparent text-error-600 hover:bg-error-50 dark:border-error-400 dark:text-error-400 dark:hover:bg-error-500/10',
  clear: 'border-0 bg-transparent text-error-600 hover:bg-error-50 dark:text-error-400 dark:hover:bg-error-500/10',
  light: 'border-0 bg-error-50 text-error-700 hover:bg-error-100 dark:bg-error-500/15 dark:text-error-400',
};

/**
 * @description Theme of the button component.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every {@link ElementColor} and {@link ElementFill} is covered by `color`.
 * @const buttonTheme
 * @type {IButtonTheme}
 * @memberOf module:lib/components/button/theme
 */
export const buttonTheme = {
  base: 'dcf-button items-center justify-center gap-2 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:focus-visible:ring-primary-tint focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900 forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight]',
  size: {
    default: 'h-(--dcf-control-height) px-4 text-sm',
    small: 'h-[calc(var(--dcf-control-height)-0.5rem)] px-3 text-xs',
    large: 'h-[calc(var(--dcf-control-height)+0.75rem)] px-5 text-base',
  },
  shape: {
    round: 'rounded-full w-(--dcf-control-height) h-(--dcf-control-height) p-0 text-sm',
    default: 'rounded-lg',
  },
  expand: {
    default: 'inline-flex',
    block: 'flex w-full',
    full: 'flex w-full',
  },
  flex: {
    none: '',
    start: 'dcf-flex dcf-flex-left',
    center: 'dcf-flex dcf-flex-center',
    end: 'dcf-flex dcf-flex-right',
  },
  weight: {
    bold: 'font-bold',
    regular: 'font-medium',
  },
  interaction: {
    enabled: 'cursor-pointer',
    disabled: 'cursor-not-allowed opacity-50',
  },
  color: {
    primary: {
      solid:
        'border border-transparent bg-primary-500 text-white shadow-theme-xs hover:bg-primary-600 disabled:bg-primary-300 dark:border-primary-300',
      outline:
        'border border-primary-500 bg-transparent text-primary-500 hover:bg-primary-50 dark:border-primary-300 dark:text-primary-300 dark:hover:bg-primary-500/10',
      clear:
        'border-0 bg-transparent text-primary-500 hover:bg-primary-50 dark:text-primary-300 dark:hover:bg-primary-500/10',
      light:
        'border-0 bg-primary-500/20 text-primary-500 hover:bg-primary-500/30 dark:bg-primary-500/15 dark:text-primary-300',
    },
    secondary: {
      solid:
        'border-0 bg-secondary-light-500 text-white shadow-theme-xs hover:bg-secondary-light-600 disabled:bg-secondary-light-300',
      outline:
        'border border-secondary-light-500 bg-transparent text-secondary-light-500 hover:bg-secondary-light-50 dark:border-secondary-light-400 dark:text-secondary-light-400 dark:hover:bg-secondary-light-500/10',
      clear:
        'border-0 bg-transparent text-secondary-light-500 hover:bg-secondary-light-50 dark:text-secondary-light-400 dark:hover:bg-secondary-light-500/10',
      light:
        'border-0 bg-secondary-light-50 text-secondary-light-700 hover:bg-secondary-light-100 dark:bg-secondary-light-500/15 dark:text-secondary-light-400',
    },
    // no dedicated skt token for tertiary — falls back to Tailwind's default cyan scale
    tertiary: {
      solid:
        'border border-transparent bg-cyan-700 text-white shadow-theme-xs hover:bg-cyan-800 disabled:bg-cyan-300 dark:border-cyan-400',
      outline:
        'border border-cyan-600 bg-transparent text-cyan-600 hover:bg-cyan-50 dark:border-cyan-400 dark:text-cyan-400 dark:hover:bg-cyan-600/10',
      clear: 'border-0 bg-transparent text-cyan-600 hover:bg-cyan-50 dark:text-cyan-400 dark:hover:bg-cyan-600/10',
      light: 'border-0 bg-cyan-50 text-cyan-800 hover:bg-cyan-50 dark:bg-cyan-600/15 dark:text-cyan-400',
    },
    success: {
      solid:
        'border border-transparent bg-success-700 text-white shadow-theme-xs hover:bg-success-800 disabled:bg-success-300 dark:border-success-400',
      outline:
        'border border-success-700 bg-transparent text-success-700 hover:bg-success-50 dark:border-success-500 dark:text-success-500 dark:hover:bg-success-500/10',
      clear:
        'border-0 bg-transparent text-success-700 hover:bg-success-50 dark:text-success-500 dark:hover:bg-success-500/10',
      light:
        'border-0 bg-success-50 text-success-700 hover:bg-success-100 dark:bg-success-500/15 dark:text-success-400',
    },
    warning: {
      solid:
        'border border-warning-700 bg-warning-500 text-gray-900 shadow-theme-xs hover:bg-warning-600 disabled:bg-warning-300 dark:border-transparent',
      outline:
        'border border-warning-700 bg-transparent text-warning-700 hover:bg-warning-50 dark:border-warning-500 dark:text-warning-500 dark:hover:bg-warning-500/10',
      clear:
        'border-0 bg-transparent text-warning-700 hover:bg-warning-50 dark:text-warning-500 dark:hover:bg-warning-500/10',
      light:
        'border-0 bg-warning-50 text-warning-700 hover:bg-warning-100 dark:bg-warning-500/15 dark:text-warning-400',
    },
    info: {
      solid:
        'border-0 bg-secondary-light-500 text-white shadow-theme-xs hover:bg-secondary-light-600 disabled:bg-secondary-light-300',
      outline:
        'border border-secondary-light-500 bg-transparent text-secondary-light-500 hover:bg-secondary-light-50 dark:border-secondary-light-400 dark:text-secondary-light-400 dark:hover:bg-secondary-light-500/10',
      clear:
        'border-0 bg-transparent text-secondary-light-500 hover:bg-secondary-light-50 dark:text-secondary-light-400 dark:hover:bg-secondary-light-500/10',
      light:
        'border-0 bg-secondary-light-50 text-secondary-light-700 hover:bg-secondary-light-100 dark:bg-secondary-light-500/15 dark:text-secondary-light-400',
    },
    error: errorColorClasses,
    // legacy alias — remove alongside the 'danger' member of ElementColor once callers migrate
    danger: errorColorClasses,
    light: {
      solid:
        'border border-gray-500 bg-gray-100 text-gray-700 hover:bg-gray-200 dark:border-gray-400 dark:bg-white/[0.06] dark:text-gray-300 dark:hover:bg-white/[0.1]',
      outline:
        'border border-gray-500 bg-transparent text-gray-700 hover:bg-gray-50 dark:border-gray-400 dark:text-gray-300 dark:hover:bg-white/[0.03]',
      clear: 'border-0 bg-transparent text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-white/[0.03]',
      light: 'border-0 bg-gray-500/10 text-gray-700 hover:bg-gray-500/20 dark:bg-white/[0.06] dark:text-gray-300',
    },
    medium: {
      solid: 'border-0 bg-gray-500 text-white hover:bg-gray-600 disabled:bg-gray-300',
      outline:
        'border border-gray-500 bg-transparent text-gray-500 hover:bg-gray-50 dark:border-gray-400 dark:text-gray-400 dark:hover:bg-white/[0.03]',
      clear: 'border-0 bg-transparent text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-white/[0.03]',
      light: 'border-0 bg-gray-500/20 text-gray-700 hover:bg-gray-500/30 dark:bg-white/[0.08] dark:text-gray-300',
    },
    dark: {
      solid:
        'border border-transparent bg-gray-900 text-white hover:bg-black disabled:bg-gray-500 dark:border-gray-400',
      outline: 'border border-gray-900 bg-transparent text-gray-900 hover:bg-gray-50 dark:border-white dark:text-white',
      clear: 'border-0 bg-transparent text-gray-900 hover:bg-gray-50 dark:text-white dark:hover:bg-white/[0.03]',
      light: 'border-0 bg-gray-900/10 text-gray-900 hover:bg-gray-900/20 dark:bg-white/[0.1] dark:text-white',
    },
    // neutral surface aliases: same treatment for both, nothing to fill or outline
    default: {
      solid:
        'border border-transparent bg-primary-500 text-white shadow-theme-xs hover:bg-primary-600 disabled:bg-primary-300 dark:border-primary-300',
      outline:
        'border border-gray-500 bg-transparent text-gray-700 hover:bg-gray-50 dark:border-gray-400 dark:text-gray-300 dark:hover:bg-white/[0.03]',
      clear: 'border-0 bg-transparent text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-white/[0.03]',
      light:
        'border-0 bg-primary-500/20 text-primary-500 hover:bg-primary-500/30 dark:bg-primary-500/15 dark:text-primary-300',
    },
    transparent: {
      solid: 'border-0 bg-transparent text-gray-900 hover:bg-gray-50 dark:text-white dark:hover:bg-white/[0.03]',
      outline: 'border border-gray-500 bg-transparent text-gray-700 dark:border-gray-400 dark:text-gray-300',
      clear: 'border-0 bg-transparent text-gray-900 hover:bg-gray-50 dark:text-white dark:hover:bg-white/[0.03]',
      light: 'border-0 bg-gray-900/10 text-gray-900 hover:bg-gray-900/20 dark:bg-white/[0.1] dark:text-white',
    },
  },
} as const satisfies IButtonTheme;
