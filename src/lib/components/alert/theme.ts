/**
 * @module lib/components/alert/theme
 * @description Theme of the standalone alert component.
 * @summary Holds the surface, layout, content, button and icon badge class maps consumed by
 * {@link DcfAlertComponent}. Shared shapes such as {@link ToastColor} are imported from
 * `src/lib/shared/`, never redeclared here.
 */
import type { ToastLayout } from '../../shared/types';

/**
 * @description Class map describing the visual contract of the alert.
 * @summary Every slot is a plain Tailwind class string or a record of class strings. A class that
 * changes between palettes carries its `dark:` counterpart in the same string.
 * @property {string} base - Surface classes of the alert block (default of the `baseClassName` input).
 * @property {Readonly<Record<ToastLayout, string>>} layout - Direction and alignment per layout.
 * @property {Readonly<Record<string, string>>} border - Border color per color value plus `neutral`
 * (used when `borders` is false) and `default` (fallback for unknown colors).
 * @property {Readonly<Record<'divider' | 'plain' | 'stacked', string>>} content - Content container;
 * `divider` separates icon and text in the baseline layout, `plain` is the icon-less baseline and
 * `stacked` the column layout.
 * @property {string} header - Header text classes.
 * @property {string} message - Message text classes.
 * @property {Readonly<Record<ToastLayout, string>>} iconBox - Icon badge container per layout.
 * @property {Readonly<Record<ToastLayout, string>>} buttonsStart - Leading action group per layout.
 * @property {Readonly<Record<ToastLayout, string>>} buttonsEnd - Trailing action group per layout.
 * @property {Readonly<Record<ToastLayout, string>>} close - Close button per layout, with focus ring.
 * @property {Readonly<Record<'enter' | 'leave', string>>} animation - Animation classes applied by the
 * native `animate.enter`/`animate.leave` bindings; the keyframes live in `alert.component.scss`.
 * @property {Readonly<Record<string, string>>} icon - Icon badge colors per color value plus `default`.
 * The light-mode ink of `success` and `warning` is the tone's `-shade` token mixed toward
 * `contrast-black` (80% and 75%), so the icon clears 3:1 against its own tint; every other tone
 * keeps its token ink because it already passes. Dark entries are unchanged.
 * @interface IAlertTheme
 * @memberOf module:lib/components/alert/theme
 */
export interface IAlertTheme {
  readonly base: string;
  readonly layout: Readonly<Record<ToastLayout, string>>;
  readonly border: Readonly<Record<string, string>>;
  readonly content: Readonly<Record<'divider' | 'plain' | 'stacked', string>>;
  readonly header: string;
  readonly message: string;
  readonly iconBox: Readonly<Record<ToastLayout, string>>;
  readonly buttonsStart: Readonly<Record<ToastLayout, string>>;
  readonly buttonsEnd: Readonly<Record<ToastLayout, string>>;
  readonly close: Readonly<Record<ToastLayout, string>>;
  readonly animation: Readonly<Record<'enter' | 'leave', string>>;
  readonly icon: Readonly<Record<string, string>>;
}

/**
 * @description Colors announced assertively (`role="alert"`); every other color uses `role="status"`.
 * @const ALERT_ASSERTIVE_COLORS
 * @memberOf module:lib/components/alert/theme
 */
export const ALERT_ASSERTIVE_COLORS: readonly string[] = ['danger', 'warning'];

const closeFocus =
  'text-gray-400 hover:text-gray-900 dark:text-gray-500 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-primary-tint';
const iconBox = 'inline-flex items-center justify-center shrink-0 w-8 h-8 rounded-lg';

/**
 * @description Theme of the alert component.
 * @summary Annotated with `IAlertTheme` because the `icon` and `border` maps are indexed by the
 * open `ToastColor` union.
 * @const alertTheme
 * @type {IAlertTheme}
 * @memberOf module:lib/components/alert/theme
 */
export const alertTheme: IAlertTheme = {
  base: 'dcf-alert flex w-full p-4 text-gray-500 bg-white rounded-lg shadow-sm border dark:text-gray-400 dark:bg-gray-800',
  layout: {
    baseline: 'flex-row items-center',
    stacked: 'relative flex-col items-start',
  },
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
    divider: 'alert-content ms-2.5 text-sm flex-1 min-w-0 border-s border-gray-200 ps-3.5 dark:border-gray-700',
    plain: 'alert-content ms-3 text-sm flex-1 min-w-0',
    stacked: 'alert-content text-sm flex-1 min-w-0',
  },
  header: 'alert-header font-semibold text-gray-900 dark:text-white',
  message: 'alert-message break-words text-gray-500 dark:text-gray-400',
  iconBox: {
    baseline: `alert-icon ${iconBox}`,
    stacked: `alert-icon ${iconBox} mb-2`,
  },
  buttonsStart: {
    baseline: 'alert-buttons-start flex items-center gap-2',
    stacked: 'alert-buttons-start flex items-center gap-2 mb-2',
  },
  buttonsEnd: {
    baseline: 'alert-buttons-end flex items-center gap-2 ms-auto',
    stacked: 'alert-buttons-end flex items-center gap-2 mt-3',
  },
  close: {
    baseline: `alert-close ms-auto -mx-1.5 -my-1.5 !p-1.5 !min-h-0 !h-[max(1.5rem,calc(var(--dcf-control-height)*8/9))] !w-[max(1.5rem,calc(var(--dcf-control-height)*8/9))] ${closeFocus}`,
    stacked: `alert-close absolute top-3 right-3 !p-1.5 !min-h-0 !h-[max(1.5rem,calc(var(--dcf-control-height)*8/9))] !w-[max(1.5rem,calc(var(--dcf-control-height)*8/9))] ${closeFocus}`,
  },
  animation: {
    enter: 'dcf-alert-enter',
    leave: 'dcf-alert-leave',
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
