/**
 * @module gen-ui/components/genui-scene3d/theme
 * @description Theme of the GenUI 3D scene renderer.
 * @summary Holds the class slots rendered by {@link GenuiScene3dComponent}. The
 * slot values are the entry's published class hooks, kept byte for byte because
 * the entry README, the component spec and the story `play` functions query
 * them. Colors are not carried here: the component stylesheet compiles the
 * `_genui-palette.scss` dark mixin and the numeric Three engine colors stay in
 * the component as engine data.
 */

/**
 * @description Class slots rendered by the 3D scene renderer.
 * @summary The three published hooks of the `scene3d` node: the canvas host,
 * the optional title caption and the localized failure paragraph. They are
 * stable selectors, not Tailwind utilities.
 * @property {string} root - Canvas host hook of the scene surface.
 * @property {string} title - Caption hook of the optional scene title.
 * @property {string} empty - Localized failure paragraph hook.
 * @interface IGenuiScene3dTheme
 * @memberOf module:gen-ui/components/genui-scene3d/theme
 */
export interface IGenuiScene3dTheme {
  readonly root: string;
  readonly title: string;
  readonly empty: string;
}

/**
 * @description Theme of the 3D scene renderer.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IGenuiScene3dTheme} is covered.
 * The values are the published `genui-scene*`/`genui-empty` hooks; the
 * stylesheet owns the look so the token-based dark palette keeps working.
 * @const genuiScene3dTheme
 * @type {IGenuiScene3dTheme}
 * @memberOf module:gen-ui/components/genui-scene3d/theme
 */
export const genuiScene3dTheme = {
  root: 'genui-scene',
  title: 'genui-scene__title',
  empty: 'genui-empty',
} as const satisfies IGenuiScene3dTheme;
