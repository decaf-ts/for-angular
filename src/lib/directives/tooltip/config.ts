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
 * `src/assets/theme/utils/tooltip.scss` sheet; only Tailwind utilities live here. The light
 * palette keeps the original fills: neutral `dark` is gray-500 with white text, neutral `light`
 * is gray-100 with gray-700 text, and coloured entries keep their badge light tint byte for byte.
 * The dark palette paints every entry with the page-derived `bg-tooltip` surface
 * (`--dcf-tooltip-background`: the dark page background mixed 30% lighter), with no border;
 * neutral text becomes white and coloured entries keep their colour identity through a lighter
 * step of the same scale that reaches 4.5:1 over the surface. The arrow inherits the surface
 * color through `background-color: inherit`.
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
    light: 'bg-gray-100 text-gray-700 dark:bg-tooltip dark:text-white',
    dark: 'bg-gray-500 text-white dark:bg-tooltip dark:text-white',
  },
} as const satisfies ITooltipTheme;
