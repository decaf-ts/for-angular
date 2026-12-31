/**
 * @module ascii/components/ascii-banner/theme
 * @description Types and theme classes of the ascii banner component.
 */

/**
 * @description Class slots rendered by the ascii banner component.
 * @summary `root` wraps the rendered banner surface.
 * @interface IAsciiBannerTheme
 * @property {string} root - Base class of the banner root element.
 * @memberOf module:ascii/components/ascii-banner/theme
 */
export interface IAsciiBannerTheme {
  readonly root: string;
}

/**
 * @description Default theme classes of the ascii banner component.
 * @summary `as const satisfies` keeps the class strings literal while enforcing full coverage.
 * @const asciiBannerTheme
 * @type {IAsciiBannerTheme}
 * @memberOf module:ascii/components/ascii-banner/theme
 */
export const asciiBannerTheme = {
  root: 'block',
} as const satisfies IAsciiBannerTheme;
