/**
 * @module gen-ui/components/genui-plot/theme
 * @description Theme of the GenUI plot renderer.
 * @summary Holds the class slots rendered by {@link GenuiPlotComponent}. The
 * slot values are the entry's published class hooks, kept byte for byte because
 * the palette contract spec and the story `play` functions query them. Colors
 * are not carried here: the component resolves its series colors through the
 * `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` token chain and
 * the stylesheet compiles the `_genui-palette.scss` dark mixin.
 */

/**
 * @description Class slots rendered by the plot renderer.
 * @summary The four published hooks of the `plot` node: the figure root, the
 * localized empty fallback, the legend list and its color swatch. They are
 * stable selectors, not Tailwind utilities.
 * @property {string} root - Figure root hook, joined with `className`.
 * @property {string} empty - Localized empty fallback paragraph hook.
 * @property {string} legend - Legend list hook.
 * @property {string} swatch - Legend color swatch hook.
 * @interface IGenuiPlotTheme
 * @memberOf module:gen-ui/components/genui-plot/theme
 */
export interface IGenuiPlotTheme {
  readonly root: string;
  readonly empty: string;
  readonly legend: string;
  readonly swatch: string;
}

/**
 * @description Theme of the plot renderer.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IGenuiPlotTheme} is covered.
 * The values are the published `genui-plot*` / `genui-empty` / `genui-legend*`
 * hooks; the stylesheet and the token chain own the look so the token-based
 * dark palette keeps working.
 * @const genuiPlotTheme
 * @type {IGenuiPlotTheme}
 * @memberOf module:gen-ui/components/genui-plot/theme
 */
export const genuiPlotTheme = {
  root: 'genui-plot',
  empty: 'genui-empty',
  legend: 'genui-legend',
  swatch: 'genui-legend__swatch',
} as const satisfies IGenuiPlotTheme;
