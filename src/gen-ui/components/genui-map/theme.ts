/**
 * @module gen-ui/components/genui-map/theme
 * @description Theme of the GenUI map renderer (live MapLibre and offline schematic).
 * @summary Holds the class slots rendered by {@link GenuiMapComponent}. The
 * slot values are the entry's published class hooks, kept byte for byte because
 * the gen-ui wiring spec and the story `play` functions query them. Colors are
 * not carried here: the component stylesheet resolves them through the
 * `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` token chain and
 * compiles the `_genui-palette.scss` dark mixin.
 */

/**
 * @description Class slots rendered by the map renderer.
 * @summary The fourteen published hooks of the `map` node: the figure root, its
 * title and empty state, the schematic SVG canvas, surface, routes and markers
 * (with the selected state), the live MapLibre container, the live marker pins
 * (with the selected state), the location list (with its selected item) and the
 * note. They are stable selectors, not Tailwind utilities.
 * @property {string} root - Figure root hook, joined with `className`.
 * @property {string} title - Optional figcaption title hook.
 * @property {string} empty - Empty-state paragraph hook.
 * @property {string} canvas - Schematic SVG canvas hook.
 * @property {string} surface - Schematic SVG surface rectangle hook.
 * @property {string} route - Schematic route polyline hook.
 * @property {string} marker - Schematic location marker group hook.
 * @property {string} markerSelected - Selected schematic marker state hook.
 * @property {string} map - Live MapLibre container hook (explicit height, frame).
 * @property {string} pin - Live marker button hook.
 * @property {string} pinSelected - Selected live marker button state hook.
 * @property {string} list - Location list hook.
 * @property {string} itemSelected - Selected location button state hook.
 * @property {string} note - Offline/loading note hook.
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
  readonly map: string;
  readonly pin: string;
  readonly pinSelected: string;
  readonly list: string;
  readonly itemSelected: string;
  readonly note: string;
}

/**
 * @description Theme of the map renderer.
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
  map: 'genui-map__map',
  pin: 'genui-map__marker-pin',
  pinSelected: 'genui-map__marker-pin--selected',
  list: 'genui-map__list',
  itemSelected: 'genui-map__item--selected',
  note: 'genui-map__note',
} as const satisfies IGenuiMapTheme;
