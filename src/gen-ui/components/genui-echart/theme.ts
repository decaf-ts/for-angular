/**
 * @module gen-ui/components/genui-echart/theme
 * @description Theme of the GenUI ECharts renderer.
 * @summary Holds the class slots rendered by {@link GenuiEchartComponent}. The
 * slot values are the entry's published class hooks, kept byte for byte because
 * the gen-ui wiring spec and the story `play` functions query them. Colors are
 * not carried here: the chart reads them at runtime through the
 * `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` token chain and
 * the stylesheet compiles the `_genui-palette.scss` dark mixin.
 */

/**
 * @description Class slots rendered by the chart renderer.
 * @summary The three published hooks of the `echart` node: the chart host, its
 * optional title and the localized failure paragraph. They are stable
 * selectors, not Tailwind utilities.
 * @property {string} root - Chart host hook, joined with `className`.
 * @property {string} title - Optional figcaption title hook.
 * @property {string} empty - Localized failure paragraph hook.
 * @interface IGenuiEchartTheme
 * @memberOf module:gen-ui/components/genui-echart/theme
 */
export interface IGenuiEchartTheme {
  readonly root: string;
  readonly title: string;
  readonly empty: string;
}

/**
 * @description Theme of the ECharts renderer.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IGenuiEchartTheme} is covered.
 * The values are the published `genui-echart*` / `genui-empty` hooks; the
 * stylesheet and the runtime token resolution own the look so the token-based
 * dark palette keeps working.
 * @const genuiEchartTheme
 * @type {IGenuiEchartTheme}
 * @memberOf module:gen-ui/components/genui-echart/theme
 */
export const genuiEchartTheme = {
  root: 'genui-echart',
  title: 'genui-echart__title',
  empty: 'genui-empty',
} as const satisfies IGenuiEchartTheme;
