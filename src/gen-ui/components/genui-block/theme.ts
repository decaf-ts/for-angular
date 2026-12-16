/**
 * @module gen-ui/components/genui-block/theme
 * @description Theme of the GenUI block renderer.
 * @summary Holds the class slots rendered by {@link GenuiBlockComponent}. The
 * slot values are the entry's published class hooks, kept byte for byte because
 * the component spec, the story `play` functions and the gen-ui wiring query
 * them. The `badge` hook sits on the host of the library `ngx-decaf-badge`,
 * whose own theme supplies its look. Colors are not carried here: the component
 * stylesheet resolves them through the `--dsl-g-*` → `--dsw-alias-*` →
 * `--decaf-*` token chain and compiles the `_genui-palette.scss` dark mixin.
 */

/**
 * @description Class slots rendered by the GenUI block renderer.
 * @summary The six published hooks of the block surface: the section root, its
 * optional title header and badge, the heading, the items container and the
 * panel fallback line. They are stable selectors, not Tailwind utilities.
 * @property {string} root - Section root hook, joined with caller classes.
 * @property {string} header - Optional title header hook.
 * @property {string} badge - Localized panel badge hook.
 * @property {string} title - Spec title heading hook.
 * @property {string} items - Items container hook holding the node tree.
 * @property {string} panelHint - Panel fallback paragraph hook.
 * @interface IGenuiBlockTheme
 * @memberOf module:gen-ui/components/genui-block/theme
 */
export interface IGenuiBlockTheme {
  readonly root: string;
  readonly header: string;
  readonly badge: string;
  readonly title: string;
  readonly items: string;
  readonly panelHint: string;
}

/**
 * @description Theme of the GenUI block renderer.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IGenuiBlockTheme} is covered.
 * The values are the published `genui-block*` hooks; the stylesheet owns the
 * look so the token-based dark palette keeps working.
 * @const genuiBlockTheme
 * @type {IGenuiBlockTheme}
 * @memberOf module:gen-ui/components/genui-block/theme
 */
export const genuiBlockTheme = {
  root: 'genui-block',
  header: 'genui-block__header',
  badge: 'genui-block__badge',
  title: 'genui-block__title',
  items: 'genui-block__items',
  panelHint: 'genui-block__panel-hint',
} as const satisfies IGenuiBlockTheme;
