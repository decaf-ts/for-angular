/**
 * @module gen-ui/components/genui-node/theme
 * @description Theme of the GenUI node renderer.
 * @summary Holds the class slots rendered by {@link GenuiNodeComponent}. The
 * root, gate and fallback slot values are the entry's published class hooks, kept
 * byte for byte because the node spec and the block renderer query them; the
 * `tabPanel` slot carries Tailwind utilities for the body of the library tab.
 * The per-type vocabulary hooks that remain (`genui-text`, `genui-card`, …) stay
 * literal in the template and stylesheet as rendering vocabulary, not theme
 * slots; `callout`, `badge` and `tabs` render through the library alert, badge
 * and tab components and take their look from the library theme. Colors are not
 * carried here: the component stylesheet resolves them through the
 * `--dsl-g-*` → `--decaf-*` / `--dcf-color-*` token chain and compiles the
 * `_genui-palette.scss` dark mixin.
 */

/**
 * @description Class slots rendered by the node renderer.
 * @summary The three published hooks of the node wrapper: the root `div`, the
 * gate line and the unknown-type fallback. They are stable selectors, not
 * Tailwind utilities. `tabPanel` is the one utility slot: the horizontal
 * spacing of the nodes rendered inside a `ngx-decaf-tab` panel.
 * @property {string} root - Root node hook, joined with caller classes.
 * @property {string} gate - Gated (disabled) node reason line hook.
 * @property {string} fallback - Unknown-type fallback line hook.
 * @property {string} tabPanel - Tailwind utilities of the tab panel body.
 * @interface IGenuiNodeTheme
 * @memberOf module:gen-ui/components/genui-node/theme
 */
export interface IGenuiNodeTheme {
  readonly root: string;
  readonly gate: string;
  readonly fallback: string;
  readonly tabPanel: string;
}

/**
 * @description Theme of the node renderer.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IGenuiNodeTheme} is covered. The
 * values are the published `genui-node` / `genui-node__gate` / `genui-fallback`
 * hooks; the stylesheet owns the look so the token-based dark palette keeps
 * working.
 * @const genuiNodeTheme
 * @type {IGenuiNodeTheme}
 * @memberOf module:gen-ui/components/genui-node/theme
 */
export const genuiNodeTheme = {
  root: 'genui-node',
  gate: 'genui-node__gate',
  fallback: 'genui-fallback',
  tabPanel: 'flex flex-col gap-2',
} as const satisfies IGenuiNodeTheme;
