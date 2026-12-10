/**
 * @module lib/components/image/two-column-image-grid/theme
 * @description Theme of the two column image grid component.
 * @summary Holds the template class slots consumed by {@link DcfTwoColumnImageGridComponent}:
 * the two-column grid wrapper and the class string of each grid image.
 */

/**
 * @description Class map describing the visual contract of the two column image grid component.
 * @summary Every slot is a plain Tailwind class string; a class that changes between palettes
 * carries its `dark:` counterpart in the same string.
 * @property {string} grid - Responsive two-column grid wrapper.
 * @property {string} image - Single image inside a grid cell.
 * @interface ITwoColumnImageGridTheme
 * @memberOf module:lib/components/image/two-column-image-grid/theme
 */
export interface ITwoColumnImageGridTheme {
  readonly grid: string;
  readonly image: string;
}

/**
 * @description Theme of the two column image grid component.
 * @summary Written with `as const satisfies` so the literal class strings survive while the
 * compiler checks every slot against {@link ITwoColumnImageGridTheme}.
 * @const twoColumnImageGridTheme
 * @type {ITwoColumnImageGridTheme}
 * @memberOf module:lib/components/image/two-column-image-grid/theme
 */
export const twoColumnImageGridTheme = {
  grid: 'grid grid-cols-1 gap-5 sm:grid-cols-2',
  image: 'border border-gray-200 rounded-xl dark:border-gray-700',
} as const satisfies ITwoColumnImageGridTheme;
