/**
 * @module lib/components/image/responsive-image/theme
 * @description Theme of the responsive image component.
 * @summary Holds the template class slots consumed by {@link DcfResponsiveImageComponent}: the
 * positioning wrapper, the cropping frame and the class string of the demo image.
 */

/**
 * @description Class map describing the visual contract of the responsive image component.
 * @summary Every slot is a plain Tailwind class string; a class that changes between palettes
 * carries its `dark:` counterpart in the same string.
 * @property {string} wrap - Positioning wrapper of the image frame.
 * @property {string} frame - Cropping frame around the image.
 * @property {string} image - Rendered image with border and rounding.
 * @interface IResponsiveImageTheme
 * @memberOf module:lib/components/image/responsive-image/theme
 */
export interface IResponsiveImageTheme {
  readonly wrap: string;
  readonly frame: string;
  readonly image: string;
}

/**
 * @description Theme of the responsive image component.
 * @summary Written with `as const satisfies` so the literal class strings survive while the
 * compiler checks every slot against {@link IResponsiveImageTheme}.
 * @const responsiveImageTheme
 * @type {IResponsiveImageTheme}
 * @memberOf module:lib/components/image/responsive-image/theme
 */
export const responsiveImageTheme = {
  wrap: 'relative',
  frame: 'overflow-hidden',
  image: 'w-full border border-gray-200 rounded-xl dark:border-gray-700',
} as const satisfies IResponsiveImageTheme;
