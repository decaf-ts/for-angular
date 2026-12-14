/**
 * @module lib/components/image/image.theme
 * @description Theme of the image component.
 * @summary Holds the template class slots consumed by {@link DcfImageComponent}: the cropping
 * wrapper, the fluid-width fallback applied when no explicit width is set and the base rounding
 * of the rendered image.
 */

/**
 * @description Class map describing the visual contract of the image component.
 * @summary Every slot is a plain Tailwind class string; the caller-supplied `className` input is
 * appended by the template next to the base slots.
 * @property {string} wrap - Cropping wrapper around the image.
 * @property {string} imageFluid - Fluid width fallback applied when `width` is not provided.
 * @property {string} imageBase - Base rounding of the rendered image.
 * @property {string} figure - Semantic `<figure>` wrapper, rendered only when a caption is set.
 * @property {string} figcaption - Caption text under the image, rendered only when a caption is set.
 * @interface IImageTheme
 * @memberOf module:lib/components/image/image.theme
 */
export interface IImageTheme {
  readonly wrap: string;
  readonly imageFluid: string;
  readonly imageBase: string;
  readonly figure: string;
  readonly figcaption: string;
}

/**
 * @description Theme of the image component.
 * @summary Written with `as const satisfies` so the literal class strings survive while the
 * compiler checks every slot against {@link IImageTheme}.
 * @const imageTheme
 * @type {IImageTheme}
 * @memberOf module:lib/components/image/image.theme
 */
export const imageTheme = {
  wrap: 'relative overflow-hidden',
  imageFluid: 'w-full',
  imageBase: 'rounded-xl',
  figure: 'm-0 flex flex-col gap-2',
  figcaption: 'text-sm text-gray-600 dark:text-gray-300',
} as const satisfies IImageTheme;
