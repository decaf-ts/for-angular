/**
 * @module gen-ui/components/genui-map/theme
 * @description Theme of the GenUI offline map renderer.
 * @summary Holds the class slots rendered by {@link GenuiMapComponent}. The
 * slot values are the entry's published class hooks, kept byte for byte because
 * the gen-ui wiring spec and the story `play` functions query them. Colors are
 * not carried here: the component stylesheet resolves them through the
 * `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` token chain and
 * compiles the `_genui-palette.scss` dark mixin.
 */

/**
 * @description Class slots rendered by the offline map renderer.
 * @summary The eleven published hooks of the `map` node: the figure root, its
 * title and empty state, the SVG canvas, surface, routes and markers (with the
 * selected state), the location list (with its selected item) and the offline
 * note. They are stable selectors, not Tailwind utilities.
 * @property {string} root - Figure root hook, joined with `className`.
 * @property {string} title - Optional figcaption title hook.
 * @property {string} empty - Empty-state paragraph hook.
 * @property {string} canvas - SVG canvas hook.
 * @property {string} surface - SVG surface rectangle hook.
 * @property {string} route - Route polyline hook.
 * @property {string} marker - Location marker group hook.
 * @property {string} markerSelected - Selected location marker state hook.
 * @property {string} list - Location list hook.
 * @property {string} itemSelected - Selected location button state hook.
 * @property {string} note - Offline note hook.
 * @interface IGenuiMapTheme
 * @memberOf module:gen-ui/components/genui-map/theme
 */
export interface IGenuiMapTheme {
  readonly root: string;
  readonly title: string;
  readonly empty: string;
  readonly canvas: string;
  readonly surface: string;
  readonly route: string;
  readonly marker: string;
  readonly markerSelected: string;
  readonly list: string;
  readonly itemSelected: string;
  readonly note: string;
}

/**
 * @description Theme of the offline map renderer.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IGenuiMapTheme} is covered. The
 * values are the published `genui-map*` / `genui-empty` hooks; the stylesheet
 * owns the look so the token-based dark palette keeps working.
 * @const genuiMapTheme
 * @type {IGenuiMapTheme}
 * @memberOf module:gen-ui/components/genui-map/theme
 */
export const genuiMapTheme = {
  root: 'genui-map',
  title: 'genui-map__title',
  empty: 'genui-empty',
  canvas: 'genui-map__canvas',
  surface: 'genui-map__surface',
  route: 'genui-map__route',
  marker: 'genui-map__marker',
  markerSelected: 'genui-map__marker--selected',
  list: 'genui-map__list',
  itemSelected: 'genui-map__item--selected',
  note: 'genui-map__note',
} as const satisfies IGenuiMapTheme;
