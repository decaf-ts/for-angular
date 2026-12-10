/**
 * @module lib/components/progress/theme
 * @description Tailwind theme slots for the progress component.
 * @summary Defines the wrapper, visible label, track and determinate or indeterminate fill classes.
 */

/**
 * @description Class slots rendered by {@link DcfProgressComponent}.
 * @property {string} base - Layout classes applied to the progress wrapper.
 * @property {string} label - Typography classes for the optional visible label.
 * @property {string} track - Track surface and rounded geometry.
 * @property {string} fill - Determinate progress fill.
 * @property {string} indeterminate - Animated indeterminate progress fill.
 * @interface IProgressTheme
 * @memberOf module:lib/components/progress/theme
 */
export interface IProgressTheme {
  readonly base: string;
  readonly label: string;
  readonly track: string;
  readonly fill: string;
  readonly indeterminate: string;
}

/**
 * @description Tailwind class map for progress component slots.
 * @summary Includes light and dark track and label colors; the semantic primary fill stays solid
 * in both palettes.
 * @const progressTheme
 * @type {IProgressTheme}
 * @memberOf module:lib/components/progress/theme
 */
export const progressTheme = {
  base: 'flex w-full flex-col gap-2',
  label: 'text-sm text-gray-500 dark:text-gray-400',
  track: 'relative h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700',
  fill: 'h-full rounded-full bg-primary-500 transition-[width] duration-300 ease-out',
  indeterminate: 'h-full w-1/3 rounded-full bg-primary-500 animate-pulse',
} as const satisfies IProgressTheme;
