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
 * `src/assets/theme/utils/tooltip.scss` sheet; only Tailwind utilities live here. The neutral
 * entries (`dark`, `light`) and every dark-palette entry paint the page-derived `bg-tooltip`
 * surface (`--dcf-tooltip-background`: the page background mixed 30% darker on a light page and
 * 30% lighter on a dark page), with no border. Neutral text pairs `text-gray-900
 * dark:text-white`. Coloured entries keep their light-palette badge tint byte for byte and on the
 * dark palette keep their colour identity through a lighter step of the same scale that reaches
 * 4.5:1 over the surface. The arrow inherits the surface color through `background-color:
 * inherit`.
 * @property {string} base - Tailwind classes always applied to the tooltip surface, regardless of
 * color or position; shape, typography and shadow only, never a fill.
 * @property {Readonly<Record<TooltipColor, string>>} color - Surface and text classes for each
 * semantic color; a new member of {@link TooltipColor} must be added here.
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
    primary: 'bg-primary-50 text-primary-500 dark:bg-tooltip dark:text-primary-100',
    success: 'bg-success-50 text-success-600 dark:bg-tooltip dark:text-success-300',
    error: 'bg-error-50 text-error-600 dark:bg-tooltip dark:text-error-100',
    warning: 'bg-warning-50 text-warning-600 dark:bg-tooltip dark:text-warning-300',
    info: 'bg-secondary-light-50 text-secondary-light-500 dark:bg-tooltip dark:text-secondary-light-100',
    light: 'bg-tooltip text-gray-900 dark:text-white',
    dark: 'bg-tooltip text-gray-900 dark:text-white',
  },
} as const satisfies ITooltipTheme;
