/**
 * @module lib/components/image/image-grid.theme
 * @description Theme of the image grid component.
 * @summary Holds the template class slots consumed by {@link DcfImageGridComponent}: the class
 * string of each grid image. The grid wrapper classes are computed by the component's
 * `gridClass` getter from the `columns` input.
 */

/**
 * @description Class map describing the visual contract of the image grid component.
 * @summary Every slot is a plain Tailwind class string; a class that changes between palettes
 * carries its `dark:` counterpart in the same string.
 * @property {string} image - Single image inside a grid cell.
 * @interface IImageGridTheme
 * @memberOf module:lib/components/image/image-grid.theme
 */
export interface IImageGridTheme {
  readonly image: string;
}

/**
 * @description Theme of the image grid component.
 * @summary Written with `as const satisfies` so the literal class strings survive while the
 * compiler checks every slot against {@link IImageGridTheme}.
 * @const imageGridTheme
 * @type {IImageGridTheme}
 * @memberOf module:lib/components/image/image-grid.theme
 */
export const imageGridTheme = {
  image: 'w-full border border-gray-200 rounded-xl dark:border-gray-700',
} as const satisfies IImageGridTheme;
