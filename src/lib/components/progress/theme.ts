/**
 * @module lib/components/progress/theme
 * @description Tailwind theme slots for the progress component.
 * @summary Defines the wrapper, visible label, bar row, track and determinate or indeterminate fill
 * classes, the five track heights and the public palette entry contract.
 */

/**
 * @description Placement of the rendered percent label.
 * @summary `above` keeps the optional text label above the bar; `outside` renders the rounded
 * percent at the end of the bar row; `inside` renders it centered inside the fill.
 * @typedef {'above' | 'outside' | 'inside'} ProgressLabelPosition
 * @memberOf module:lib/components/progress/theme
 */
export type ProgressLabelPosition = 'above' | 'outside' | 'inside';

/**
 * @description Track height vocabulary of the progress bar.
 * @summary Maps to the `h-1.5`, `h-2`, `h-3`, `h-4` and `h-5` track heights; `default` keeps the
 * historical `h-2` height.
 * @typedef {'small' | 'default' | 'medium' | 'large' | 'xlarge'} ProgressSize
 * @memberOf module:lib/components/progress/theme
 */
export type ProgressSize = 'small' | 'default' | 'medium' | 'large' | 'xlarge';

/**
 * @description One value-driven fill colour rule.
 * @property {string} color - Hex colour (`#rgb`, `#rrggbb`, `#rrggbbaa`) applied as an inline
 * background, or Tailwind class tokens applied to the fill.
 * @property {string} rule - Comparison against the rounded displayed percent, e.g. `< 50`, `>= 80`.
 * @interface IProgressPaletteEntry
 * @memberOf module:lib/components/progress/theme
 */
export interface IProgressPaletteEntry {
  readonly color: string;
  readonly rule: string;
}

/**
 * @description Class slots rendered by {@link DcfProgressComponent}.
 * @property {string} base - Layout classes applied to the progress wrapper.
 * @property {string} label - Typography classes for the optional visible label.
 * @property {string} row - Flex row holding the track and an optional outside percent label.
 * @property {string} track - Track surface, sizing and rounded geometry (height comes from
 * {@link progressSizes}).
 * @property {string} fill - Determinate fill geometry and transition; carries no colour.
 * @property {string} fillColor - Default determinate fill colour.
 * @property {string} gradient - Two-tone determinate fill, applied only when `gradient` is true.
 * @property {string} indeterminate - Animated indeterminate progress fill.
 * @property {string} percentLabel - Percent text rendered at the end of the bar row.
 * @property {string} innerLabel - Percent text rendered centered inside the fill.
 * @interface IProgressTheme
 * @memberOf module:lib/components/progress/theme
 */
export interface IProgressTheme {
  readonly base: string;
  readonly label: string;
  readonly row: string;
  readonly track: string;
  readonly fill: string;
  readonly fillColor: string;
  readonly gradient: string;
  readonly indeterminate: string;
  readonly percentLabel: string;
  readonly innerLabel: string;
}

/**
 * @description Tailwind class map for progress component slots.
 * @summary Includes light and dark track and label colors; the semantic primary fill stays solid
 * in both palettes, and the gradient runs from `primary-500` to `primary-700` so the white inner
 * label keeps at least 4.5:1 contrast on both stops.
 * @const progressTheme
 * @type {IProgressTheme}
 * @memberOf module:lib/components/progress/theme
 */
export const progressTheme = {
  base: 'flex w-full flex-col gap-2',
  label: 'text-sm text-gray-500 dark:text-gray-400',
  row: 'flex w-full flex-wrap items-center gap-2.5',
  track: 'relative w-full flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700',
  fill: 'h-full rounded-full transition-[width] duration-300 ease-out',
  fillColor: 'bg-primary-500',
  gradient: 'bg-linear-to-r from-primary-500 to-primary-700',
  indeterminate: 'h-full w-1/3 rounded-full bg-primary-500 animate-pulse',
  percentLabel: 'ms-auto text-end text-sm font-medium text-gray-800 dark:text-white/90',
  innerLabel: 'flex h-full w-full items-center justify-center text-[10px] font-medium text-white',
} as const satisfies IProgressTheme;

/**
 * @description Track height per {@link ProgressSize}, keeping `default` at the historical `h-2`.
 * @const progressSizes
 * @type {Readonly<Record<ProgressSize, string>>}
 * @memberOf module:lib/components/progress/theme
 */
export const progressSizes = {
  small: 'h-1.5',
  default: 'h-2',
  medium: 'h-3',
  large: 'h-4',
  xlarge: 'h-5',
} as const satisfies Readonly<Record<ProgressSize, string>>;
