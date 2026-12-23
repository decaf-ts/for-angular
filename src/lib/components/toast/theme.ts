/**
 * @module lib/components/toast/theme
 * @description Theme of the standalone toast component.
 * @summary Holds the surface, content and icon badge class maps consumed by
 * {@link DcfToastComponent}. Shared shapes such as {@link ToastColor} are imported from
 * `src/lib/shared/`, never redeclared here.
 */
import type { ToastColor } from '../../shared/types';

/**
 * @description Class map describing the visual contract of the toast.
 * @summary Every slot is a plain Tailwind class string or a record of class strings. A class that
 * changes between palettes carries its `dark:` counterpart in the same string, so light and dark
 * never drift apart.
 * @property {string} base - Surface classes applied to the toast card; also the default value of
 * the `baseClassName` input, which callers may override. Carries the border width only: the border
 * color comes from the `border` slot so the `border` input can swap it.
 * @property {Readonly<Record<string, string>>} border - Border color classes keyed by the
 * {@link ToastColor} value plus `neutral` (the default gray treatment) and `default` (the
 * fallback for unknown colors when the `border` input is true); `neutral` is used whenever the
 * input is false.
 * @property {Readonly<Record<'divider' | 'plain' | 'stacked', string>>} content - Content
 * container classes; `divider` adds the Flowbite-style start-side separator rendered when an icon
 * shows in the baseline layout, `plain` is the icon-less baseline variant and `stacked` drops the
 * start margin for the column layout.
 * @property {Readonly<Record<'baseline' | 'stacked', string>>} close - Close button classes;
 * `baseline` keeps the inline row placement, `stacked` pins the button to the card top-right
 * corner.
 * @property {Readonly<Record<string, string>>} icon - Icon badge classes keyed by the
 * {@link ToastColor} value plus the `default` fallback; `ToastColor` accepts arbitrary strings,
 * so unknown keys resolve to `default` at lookup time. The light-mode ink of `success` and
 * `warning` is the tone's `-shade` token mixed toward `contrast-black` (80% and 75%), so the icon
 * clears 3:1 against its own tint; every other tone keeps its token ink because it already
 * passes. Dark entries are unchanged.
 * @interface IToastTheme
 * @memberOf module:lib/components/toast/theme
 */
export interface IToastTheme {
  readonly base: string;
  readonly content: Readonly<Record<'divider' | 'plain' | 'stacked', string>>;
  readonly close: Readonly<Record<'baseline' | 'stacked', string>>;
  readonly border: Readonly<Record<string, string>>;
  readonly icon: Readonly<Record<string, string>>;
}

/**
 * @description Theme of the toast component.
 * @summary Annotated with `IToastTheme` instead of `as const satisfies` on purpose: the `icon`
 * map is keyed by the open `ToastColor` union (`ElementColor | string`), so consumers index it
 * with arbitrary strings and literal key narrowing would defeat the lookup.
 * @const toastTheme
 * @type {IToastTheme}
 * @memberOf module:lib/components/toast/theme
 */
export const toastTheme: IToastTheme = {
  base: 'dcf-toast-wrapper flex items-center w-full max-w-sm p-4 text-gray-500 bg-white rounded-lg shadow-sm border dark:text-gray-400 dark:bg-gray-800',
  border: {
    neutral: 'border-gray-200 dark:border-gray-700',
    success: 'border-success/20',
    danger: 'border-danger/20',
    warning: 'border-warning/20',
    primary: 'border-primary/20',
    secondary: 'border-secondary/20',
    tertiary: 'border-tertiary/20',
    info: 'border-info/20',
    light: 'border-medium-shade/20',
    medium: 'border-medium/20',
    dark: 'border-dark/20',
    default: 'border-primary/20',
  },
  content: {
    divider: 'toast-content ms-2.5 text-sm flex-1 min-w-0 border-s border-gray-200 ps-3.5 dark:border-gray-700',
    plain: 'toast-content ms-3 text-sm flex-1 min-w-0',
    stacked: 'toast-content text-sm flex-1 min-w-0',
  },
  close: {
    baseline:
      'toast-close ms-auto -mx-1.5 -my-1.5 !p-1.5 !min-h-0 !h-[max(1.5rem,calc(var(--dcf-control-height)*8/9))] !w-[max(1.5rem,calc(var(--dcf-control-height)*8/9))] text-gray-400 hover:text-gray-900 dark:text-gray-500 dark:hover:text-white',
    stacked:
      'toast-close absolute top-3 right-3 !p-1.5 !min-h-0 !h-[max(1.5rem,calc(var(--dcf-control-height)*8/9))] !w-[max(1.5rem,calc(var(--dcf-control-height)*8/9))] text-gray-400 hover:text-gray-900 dark:text-gray-500 dark:hover:text-white',
  },
  icon: {
    success:
      'text-[color:color-mix(in_srgb,var(--color-success-shade)_80%,var(--dcf-color-contrast-black))] bg-success-tint dark:bg-success/20 dark:text-success-tint',
    danger: 'text-danger bg-danger-tint dark:bg-danger/20 dark:text-danger-tint',
    warning:
      'text-[color:color-mix(in_srgb,var(--color-warning-shade)_75%,var(--dcf-color-contrast-black))] bg-warning-tint dark:bg-warning/20 dark:text-warning-tint',
    primary: 'text-primary bg-primary-tint dark:bg-primary/20 dark:text-primary-tint',
    secondary: 'text-secondary bg-secondary-tint dark:bg-secondary/20 dark:text-secondary-tint',
    tertiary: 'text-tertiary bg-tertiary-tint dark:bg-tertiary/20 dark:text-tertiary-tint',
    info: 'text-info bg-info-tint dark:bg-info/20 dark:text-info-tint',
    light: 'text-medium-shade bg-light-shade dark:bg-medium/20 dark:text-light-tint',
    medium: 'text-medium bg-light dark:bg-medium-shade/20 dark:text-medium-tint',
    dark: 'text-dark bg-light-tint dark:bg-dark-shade dark:text-white',
    default: 'text-primary bg-primary-tint dark:bg-primary/20 dark:text-primary-tint',
  },
};
