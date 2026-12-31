/**
 * @module diagrams/components/graph/components/graph-canvas-dock/theme
 * @description Theme class map and types of the graph canvas control dock.
 */

/**
 * @description Class map of the graph canvas control dock.
 * @summary Every slot is a Tailwind utility string or a `--dcf-control-height` fraction. Light and
 * dark palettes are expressed through `dark:` utilities driven by `html.dcf-palette-dark`; the
 * component carries no stylesheet. The dock is a floating white rounded control group with the kit
 * surface radius (`rounded-lg`) anchored bottom-left inside the canvas, above the bottom-docked run
 * console and clear of the bottom-right minimap and the top floating toolbar. Its icon buttons use
 * a concentric `rounded-md` corner so hover/active backgrounds follow the cluster's inner radius.
 * @property {string} root - Absolute bottom-left floating rounded group; holds the three icon buttons.
 * @property {string} button - Added to every kit button so controls never shrink or wrap.
 * @property {object} buttonTheme - `ngx-decaf-button` theme override for the dock's icon buttons: a
 * concentric `rounded-md` corner (the `rounded-lg` cluster radius minus its `p-0.5` padding) so the
 * round shape keeps its square geometry with hover/active backgrounds following the inner radius.
 * @property {string} iconSize - Glyph size inside the icon buttons, a `--dcf-control-height` fraction.
 * @interface IGraphCanvasDockTheme
 * @memberOf module:diagrams/components/graph/components/graph-canvas-dock/theme
 */
export interface IGraphCanvasDockTheme {
  readonly root: string;
  readonly button: string;
  readonly buttonTheme: {
    readonly shape: { readonly round: string; readonly default: string };
  };
  readonly iconSize: string;
}

/**
 * @description Tailwind class strings used by the graph canvas control dock.
 * @const graphCanvasDockTheme
 * @type {IGraphCanvasDockTheme}
 * @memberOf module:diagrams/components/graph/components/graph-canvas-dock/theme
 */
export const graphCanvasDockTheme = {
  root:
    'pointer-events-auto absolute bottom-4 left-4 z-10 inline-flex items-center gap-0.5 rounded-lg border ' +
    'border-gray-200 bg-white p-0.5 shadow-theme-xs dark:border-gray-700 dark:bg-gray-900',
  button: 'shrink-0',
  buttonTheme: {
    shape: {
      round: 'rounded-md w-(--dcf-control-height) h-(--dcf-control-height) p-0 text-sm',
      default: 'rounded-md',
    },
  },
  iconSize: 'calc(var(--dcf-control-height)*5/9)',
} as const satisfies IGraphCanvasDockTheme;
