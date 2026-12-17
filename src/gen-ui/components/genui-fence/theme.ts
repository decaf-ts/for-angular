/**
 * @module gen-ui/components/genui-fence/theme
 * @description Theme of the GenUI fence renderer.
 * @summary Holds the class slots rendered by {@link GenuiFenceComponent}. The
 * slot values are the entry's published class hooks, kept byte for byte because
 * the fence story spec and the chat-message consumer query them. Colors, radii
 * and the mono family are not carried here: the component stylesheet resolves
 * them through the `--dsl-g-*` → `--decaf-*` token chain and compiles the
 * `_genui-palette.scss` dark mixin.
 */

/**
 * @description Class slots rendered by the fence renderer.
 * @summary The four published hooks of the fence: the additive root wrapper,
 * the text segment, the panel hint and the unresolved-spec fallback. They are
 * stable selectors, not Tailwind utilities.
 * @property {string} root - Root wrapper hook, joined with caller classes.
 * @property {string} text - Plain text segment hook.
 * @property {string} panel - Panel-routed hint hook.
 * @property {string} fallback - Unresolved-spec `<pre>` hook.
 * @interface IGenuiFenceTheme
 * @memberOf module:gen-ui/components/genui-fence/theme
 */
export interface IGenuiFenceTheme {
  readonly root: string;
  readonly text: string;
  readonly panel: string;
  readonly fallback: string;
}

/**
 * @description Theme of the fence renderer.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IGenuiFenceTheme} is covered.
 * The text, panel and fallback values are the published `genui-fence__*` hooks;
 * `root` is additive on the wrapper introduced by the component contract.
 * @const genuiFenceTheme
 * @type {IGenuiFenceTheme}
 * @memberOf module:gen-ui/components/genui-fence/theme
 */
export const genuiFenceTheme = {
  root: 'genui-fence',
  text: 'genui-fence__text',
  panel: 'genui-fence__panel',
  fallback: 'genui-fence__fallback',
} as const satisfies IGenuiFenceTheme;
