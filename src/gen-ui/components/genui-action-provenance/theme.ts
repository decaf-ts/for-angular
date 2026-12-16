/**
 * @module gen-ui/components/genui-action-provenance/theme
 * @description Theme of the GenUI action provenance renderer.
 * @summary Holds the class slots rendered by
 * {@link GenuiActionProvenanceComponent}. The slot values are the entry's
 * published class hooks, kept byte for byte because the component spec and the
 * story `play` functions query them. Colors are not carried here: the component
 * stylesheet resolves them through the `--dsl-g-*` → `--dsw-alias-*` →
 * `--decaf-*` token chain, the status fill comes from `ngx-decaf-badge`, and the
 * stylesheet compiles the `_genui-palette.scss` dark mixin.
 */

/**
 * @description Class slots rendered by the GenUI action provenance renderer.
 * @summary The nine published hooks of the provenance surface: the status
 * root, the status dot, the action label, the action name, the status text, the
 * payload details block, its JSON pre, the empty-payload fallback and the
 * truncated payload summary. They are stable selectors, not Tailwind utilities.
 * @property {string} root - Status root hook, joined with caller classes.
 * @property {string} dot - Status badge host hook (library `ngx-decaf-badge`).
 * @property {string} label - Localized action-name label hook.
 * @property {string} name - Action name code hook.
 * @property {string} status - Localized status label hook.
 * @property {string} details - Payload `<details>` block hook.
 * @property {string} json - Pretty-printed payload `<pre>` hook.
 * @property {string} empty - Localized empty-payload fallback hook.
 * @property {string} summary - Truncated payload summary code hook.
 * @interface IGenuiActionProvenanceTheme
 * @memberOf module:gen-ui/components/genui-action-provenance/theme
 */
export interface IGenuiActionProvenanceTheme {
  readonly root: string;
  readonly dot: string;
  readonly label: string;
  readonly name: string;
  readonly status: string;
  readonly details: string;
  readonly json: string;
  readonly empty: string;
  readonly summary: string;
}

/**
 * @description Theme of the GenUI action provenance renderer.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IGenuiActionProvenanceTheme} is
 * covered. The values are the published `genui-provenance*` hooks; the
 * stylesheet owns the look so the token-based dark palette keeps working.
 * @const genuiActionProvenanceTheme
 * @type {IGenuiActionProvenanceTheme}
 * @memberOf module:gen-ui/components/genui-action-provenance/theme
 */
export const genuiActionProvenanceTheme = {
  root: 'genui-provenance',
  dot: 'genui-provenance__dot',
  label: 'genui-provenance__label',
  name: 'genui-provenance__name',
  status: 'genui-provenance__status',
  details: 'genui-provenance__details',
  json: 'genui-provenance__json',
  empty: 'genui-provenance__empty',
  summary: 'genui-provenance__summary',
} as const satisfies IGenuiActionProvenanceTheme;
