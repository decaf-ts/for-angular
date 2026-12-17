/**
 * @module gen-ui/components/genui-diagram/theme
 * @description Theme of the GenUI diagram renderer.
 * @summary Holds the class slots rendered by {@link GenuiDiagramComponent}. The
 * slot values are the entry's published class hooks, kept byte for byte because
 * the component spec and the story set query them. Colors are not carried here:
 * the component stylesheet resolves them through the `--dsl-g-*` →
 * `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` token chain and compiles the
 * `_genui-palette.scss` dark mixin.
 */

/**
 * @description Class slots rendered by the diagram renderer.
 * @summary The published hooks of the `diagram` node: the figure root, its
 * heading, the localized empty state, the zone rectangles, the routed edges and
 * their labels, and the node groups with their label, sub and tag lines. They
 * are stable selectors, not Tailwind utilities.
 * @property {string} root - Figure root hook.
 * @property {string} title - Optional figcaption hook.
 * @property {string} empty - Localized empty-state paragraph hook.
 * @property {string} zone - Background zone group hook.
 * @property {string} edge - Routed connector path hook.
 * @property {string} edgeLabel - Connector label hook.
 * @property {string} node - Node group hook.
 * @property {string} label - Fitted node label hook.
 * @property {string} sub - Optional node sub-line hook.
 * @property {string} tag - Optional corner tag hook.
 * @interface IGenuiDiagramTheme
 * @memberOf module:gen-ui/components/genui-diagram/theme
 */
export interface IGenuiDiagramTheme {
  readonly root: string;
  readonly title: string;
  readonly empty: string;
  readonly zone: string;
  readonly edge: string;
  readonly edgeLabel: string;
  readonly node: string;
  readonly label: string;
  readonly sub: string;
  readonly tag: string;
}

/**
 * @description Theme of the diagram renderer.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IGenuiDiagramTheme} is covered.
 * The values are the published `genui-diagram*` / `genui-empty` hooks; the
 * stylesheet owns the look so the token-based dark palette keeps working.
 * @const genuiDiagramTheme
 * @type {IGenuiDiagramTheme}
 * @memberOf module:gen-ui/components/genui-diagram/theme
 */
export const genuiDiagramTheme = {
  root: 'genui-diagram',
  title: 'genui-diagram__title',
  empty: 'genui-empty',
  zone: 'genui-diagram__zone',
  edge: 'genui-diagram__edge',
  edgeLabel: 'genui-diagram__edge-label',
  node: 'genui-diagram__node',
  label: 'genui-diagram__label',
  sub: 'genui-diagram__sub',
  tag: 'genui-diagram__tag',
} as const satisfies IGenuiDiagramTheme;
