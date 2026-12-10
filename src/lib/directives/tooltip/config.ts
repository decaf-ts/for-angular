/**
 * @module lib/directives/tooltip/config
 * @description Theme and contract types for {@link DcfTooltipDirective}.
 * @summary Holds the tooltip class map consumed by {@link DcfTooltipDirective}.
 */
import type { TooltipColor } from '../../shared/types';

/**
 * @description Class map describing the visual contract of the tooltip surface.
 * @summary Flowbite-shaped tooltip classes applied to the `.dcf-tooltip` span the directive
 * appends. Positioning, visibility and the arrow geometry are structural and stay in the global
 * `src/assets/theme/utils/tooltip.scss` sheet; only Tailwind utilities live here. Light palette
 * entries reuse the badge `light` fill treatment byte for byte; dark palette entries swap the
 * translucent badge tints for the flowbite-angular solid `dark:bg-gray-900` surface (a 15% tint
 * over arbitrary page backgrounds is unreadable), keeping the per-color dark text tone for color
 * identity. The arrow inherits the surface color through `background-color: inherit`.
 * @property {string} base - Tailwind classes always applied to the tooltip surface, regardless of
 * color or position.
 * @property {Readonly<Record<TooltipColor, string>>} color - Tinted surface and text classes for
 * each semantic color; a new member of {@link TooltipColor} must be added here.
 * @interface ITooltipTheme
 * @memberOf module:lib/directives/tooltip/config
 */
export interface ITooltipTheme {
  readonly base: string;
  readonly color: Readonly<Record<TooltipColor, string>>;
}

/**
 * @description Theme of the tooltip directive.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every {@link TooltipColor} is covered by `color`.
 * @const tooltipTheme
 * @type {ITooltipTheme}
 * @memberOf module:lib/directives/tooltip/config
 */
export const tooltipTheme = {
  base: 'inline-block max-w-xs rounded-lg px-3 py-2 text-sm font-medium shadow-theme-xs',
  color: {
    primary: 'bg-primary-50 text-primary-500 dark:bg-gray-950 dark:text-primary-400',
    success: 'bg-success-50 text-success-600 dark:bg-gray-950 dark:text-success-500',
    error: 'bg-error-50 text-error-600 dark:bg-gray-950 dark:text-error-500',
    warning: 'bg-warning-50 text-warning-600 dark:bg-gray-950 dark:text-orange-400',
    info: 'bg-secondary-light-50 text-secondary-light-500 dark:bg-gray-950 dark:text-secondary-light-500',
    light: 'bg-gray-100 text-gray-700 dark:bg-gray-950 dark:text-white/80',
    dark: 'bg-gray-500 text-white dark:bg-gray-950 dark:text-white',
  },
} as const satisfies ITooltipTheme;
