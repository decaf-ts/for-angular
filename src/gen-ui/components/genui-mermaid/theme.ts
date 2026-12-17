/**
 * @module gen-ui/components/genui-mermaid/theme
 * @description Theme of the GenUI Mermaid renderer.
 * @summary Holds the class slots rendered by {@link GenuiMermaidComponent}. The
 * slot values are the entry's published class hooks, kept byte for byte because
 * the gen-ui wiring spec and the story `play` functions query them. Colors are
 * not carried here: the component has no colour of its own and the stylesheet
 * compiles the `_genui-palette.scss` dark mixin.
 */

/**
 * @description Class slots rendered by the Mermaid renderer.
 * @summary The two published hooks of the `mermaid` node: the diagram figure
 * and the localized status paragraph shared by the loading and failure states.
 * They are stable selectors, not Tailwind utilities.
 * @property {string} root - Figure root hook of the rendered diagram.
 * @property {string} empty - Status paragraph hook (loading and failure).
 * @interface IGenuiMermaidTheme
 * @memberOf module:gen-ui/components/genui-mermaid/theme
 */
export interface IGenuiMermaidTheme {
  readonly root: string;
  readonly empty: string;
}

/**
 * @description Theme of the Mermaid renderer.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IGenuiMermaidTheme} is covered.
 * The values are the published `genui-mermaid` / `genui-empty` hooks; the
 * stylesheet owns the layout so the token-based dark palette keeps working.
 * @const genuiMermaidTheme
 * @type {IGenuiMermaidTheme}
 * @memberOf module:gen-ui/components/genui-mermaid/theme
 */
export const genuiMermaidTheme = {
  root: 'genui-mermaid',
  empty: 'genui-empty',
} as const satisfies IGenuiMermaidTheme;
