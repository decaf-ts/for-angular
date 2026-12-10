/**
 * @module lib/components/image/three-column-image-grid/theme
 * @description Theme of the three column image grid component.
 * @summary Holds the template class slots consumed by {@link DcfThreeColumnImageGridComponent}:
 * the three-column grid wrapper and the class string of each grid image.
 */

/**
 * @description Class map describing the visual contract of the three column image grid component.
 * @summary Every slot is a plain Tailwind class string; a class that changes between palettes
 * carries its `dark:` counterpart in the same string.
 * @property {string} grid - Responsive three-column grid wrapper.
 * @property {string} image - Single image inside a grid cell.
 * @interface IThreeColumnImageGridTheme
 * @memberOf module:lib/components/image/three-column-image-grid/theme
 */
export interface IThreeColumnImageGridTheme {
  readonly grid: string;
  readonly image: string;
}

/**
 * @description Theme of the three column image grid component.
 * @summary Written with `as const satisfies` so the literal class strings survive while the
 * compiler checks every slot against {@link IThreeColumnImageGridTheme}.
 * @const threeColumnImageGridTheme
 * @type {IThreeColumnImageGridTheme}
 * @memberOf module:lib/components/image/three-column-image-grid/theme
 */
export const threeColumnImageGridTheme = {
  grid: 'grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3',
  image: 'border border-gray-200 rounded-xl dark:border-gray-700',
} as const satisfies IThreeColumnImageGridTheme;
