/**
 * @module gen-ui/components/genui-panel-dock/theme
 * @description Theme of the session GenUI panel dock.
 * @summary Holds the class slots rendered by {@link GenuiPanelDockComponent}. The
 * slot values are the entry's published class hooks, kept byte for byte because
 * the dock component spec and the story `play` functions query them. The `badge`
 * and `close` hooks sit on the hosts of the library `ngx-decaf-badge` and
 * `ngx-decaf-button`, whose own theme supplies their look. Colors are not
 * carried here: the component stylesheet resolves them through the
 * `--dsl-g-*` → `--decaf-*` / `--dcf-color-*` token chain and compiles the
 * `_genui-palette.scss` dark mixin.
 */

/**
 * @description Class slots rendered by the session panel dock.
 * @summary The seven published hooks of the dock: the panel root, its header,
 * the badge, the title heading, the close button, the body container and the
 * localized empty paragraph. They are stable selectors, not Tailwind utilities.
 * @property {string} root - Panel root hook, joined with caller classes.
 * @property {string} header - Header row hook.
 * @property {string} badge - Panel badge hook.
 * @property {string} title - Title heading hook.
 * @property {string} close - Close button hook.
 * @property {string} body - Body container hook.
 * @property {string} empty - Localized empty paragraph hook.
 * @interface IGenuiPanelDockTheme
 * @memberOf module:gen-ui/components/genui-panel-dock/theme
 */
export interface IGenuiPanelDockTheme {
  readonly root: string;
  readonly header: string;
  readonly badge: string;
  readonly title: string;
  readonly close: string;
  readonly body: string;
  readonly empty: string;
}

/**
 * @description Theme of the session panel dock.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IGenuiPanelDockTheme} is covered.
 * The values are the published `genui-panel*` hooks; the stylesheet owns the
 * look so the token-based dark palette keeps working.
 * @const genuiPanelDockTheme
 * @type {IGenuiPanelDockTheme}
 * @memberOf module:gen-ui/components/genui-panel-dock/theme
 */
export const genuiPanelDockTheme = {
  root: 'genui-panel',
  header: 'genui-panel__header',
  badge: 'genui-panel__badge',
  title: 'genui-panel__title',
  close: 'genui-panel__close',
  body: 'genui-panel__body',
  empty: 'genui-panel__empty',
} as const satisfies IGenuiPanelDockTheme;
