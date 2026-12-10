/**
 * @module lib/components/page/theme
 * @description Theme classes for the agnostic routed page.
 */

/**
 * @description Class slots consumed by the agnostic page template.
 * @property {string} root - Full-width page surface containing the single dynamic renderer.
 * @interface IPageTheme
 * @memberOf module:lib/components/page/theme
 */
export interface IPageTheme {
  readonly root: string;
}

/**
 * @description Theme classes for the agnostic routed page.
 * @type {IPageTheme}
 * @const pageTheme
 * @memberOf module:lib/components/page/theme
 */
export const pageTheme = {
  root: 'dcf-page min-h-full w-full',
} as const satisfies IPageTheme;
