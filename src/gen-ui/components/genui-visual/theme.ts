/**
 * @module gen-ui/components/genui-visual/theme
 * @description Theme of the freeform GenUI visual renderer.
 * @summary Holds the class slots rendered by {@link GenuiVisualComponent}. The
 * slot values are the entry's published class hooks, kept byte for byte because
 * the gen-ui wiring spec and the story `play` functions query them. Colors are
 * not carried here: the component stylesheet resolves them through the
 * `--dsl-g-*` → `--decaf-*` / `--dcf-color-*` token chain and compiles the
 * `_genui-palette.scss` dark mixin.
 */

/**
 * @description Class slots rendered by the freeform visual renderer.
 * @summary The five published hooks of the `visual` node: the figure root, its
 * heading, the sandboxed frame, the relayed error surface and the structured
 * rejection. They are stable selectors, not Tailwind utilities. The `error` and
 * `invalid` hooks are passed as the `className` of the library
 * `ngx-decaf-alert`, so they sit on the alert surface that also carries its
 * `role` and palette.
 * @property {string} root - Figure root hook of the card surface.
 * @property {string} title - Heading hook of the optional figcaption.
 * @property {string} frame - Sandboxed iframe hook.
 * @property {string} error - Child-reported error alert hook.
 * @property {string} invalid - Structured rejection alert hook.
 * @interface IGenuiVisualTheme
 * @memberOf module:gen-ui/components/genui-visual/theme
 */
export interface IGenuiVisualTheme {
  readonly root: string;
  readonly title: string;
  readonly frame: string;
  readonly error: string;
  readonly invalid: string;
}

/**
 * @description Theme of the freeform visual renderer.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IGenuiVisualTheme} is covered.
 * The values are the published `genui-visual*` hooks; the stylesheet owns the
 * look so the token-based dark palette keeps working.
 * @const genuiVisualTheme
 * @type {IGenuiVisualTheme}
 * @memberOf module:gen-ui/components/genui-visual/theme
 */
export const genuiVisualTheme = {
  root: 'genui-visual',
  title: 'genui-visual__title',
  frame: 'genui-visual__frame',
  error: 'genui-visual__error',
  invalid: 'genui-visual__invalid',
} as const satisfies IGenuiVisualTheme;
