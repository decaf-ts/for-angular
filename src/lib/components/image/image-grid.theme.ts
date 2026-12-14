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
 * @property {string} figure - Semantic `<figure>` wrapper of a captioned grid cell.
 * @property {string} figcaption - Caption text under a captioned grid image.
 * @interface IImageGridTheme
 * @memberOf module:lib/components/image/image-grid.theme
 */
export interface IImageGridTheme {
  readonly image: string;
  readonly figure: string;
  readonly figcaption: string;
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
  figure: 'm-0 flex flex-col gap-2',
  figcaption: 'text-sm text-gray-600 dark:text-gray-300',
} as const satisfies IImageGridTheme;
