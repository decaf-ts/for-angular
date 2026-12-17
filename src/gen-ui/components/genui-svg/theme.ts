/**
 * @module gen-ui/components/genui-svg/theme
 * @description Theme of the inline GenUI SVG renderer.
 * @summary Holds the class slots rendered by {@link GenuiSvgComponent}. The
 * slot values are the entry's published class hooks, kept byte for byte because
 * the entry README, the component spec and the story `play` functions query
 * them. Colors are not carried here: the component stylesheet compiles the
 * `_genui-palette.scss` dark mixin, and the optional `figcaption` stays
 * unclassed because it carries no hook today.
 */

/**
 * @description Class slots rendered by the inline SVG renderer.
 * @summary The three published hooks of the `svg` node: the figure root, its
 * sanitized frame and the localized fallback paragraph. They are stable
 * selectors, not Tailwind utilities.
 * @property {string} root - Figure root hook, joined with caller classes.
 * @property {string} frame - Sanitized SVG frame hook.
 * @property {string} empty - Localized fallback paragraph hook.
 * @interface IGenuiSvgTheme
 * @memberOf module:gen-ui/components/genui-svg/theme
 */
export interface IGenuiSvgTheme {
  readonly root: string;
  readonly frame: string;
  readonly empty: string;
}

/**
 * @description Theme of the inline SVG renderer.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IGenuiSvgTheme} is covered. The
 * values are the published `genui-svg*`/`genui-empty` hooks; the stylesheet owns
 * the look so the token-based dark palette keeps working.
 * @const genuiSvgTheme
 * @type {IGenuiSvgTheme}
 * @memberOf module:gen-ui/components/genui-svg/theme
 */
export const genuiSvgTheme = {
  root: 'genui-svg',
  frame: 'genui-svg__frame',
  empty: 'genui-empty',
} as const satisfies IGenuiSvgTheme;
