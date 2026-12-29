/**
 * @module diagrams/components/graph/components/graph-canvas-dock/theme
 * @description Theme class map and types of the graph canvas control dock.
 */

/**
 * @description Class map of the graph canvas control dock.
 * @summary Every slot is a Tailwind utility string or a `--dcf-control-height` fraction. Light and
 * dark palettes are expressed through `dark:` utilities driven by `html.dcf-palette-dark`; the
 * component carries no stylesheet. The dock is a floating white pill anchored bottom-left inside
 * the canvas, above the bottom-docked run console and clear of the bottom-right minimap and the
 * top floating toolbar.
 * @property {string} root - Absolute bottom-left floating pill; holds the four icon buttons.
 * @property {string} divider - Separator between the viewport controls and the arrange action.
 * @property {string} button - Added to every kit button so controls never shrink or wrap.
 * @property {string} iconSize - Glyph size inside the icon buttons, a `--dcf-control-height` fraction.
 * @interface IGraphCanvasDockTheme
 * @memberOf module:diagrams/components/graph/components/graph-canvas-dock/theme
 */
export interface IGraphCanvasDockTheme {
  readonly root: string;
  readonly divider: string;
  readonly button: string;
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
    'pointer-events-auto absolute bottom-4 left-4 z-10 inline-flex items-center gap-0.5 rounded-full border ' +
    'border-gray-200 bg-white p-0.5 shadow-theme-xs dark:border-gray-700 dark:bg-gray-900',
  divider: 'mx-0.5 h-[calc(var(--dcf-control-height)*5/9)] w-px bg-gray-200 dark:bg-gray-700',
  button: 'shrink-0',
  iconSize: 'calc(var(--dcf-control-height)*5/9)',
} as const satisfies IGraphCanvasDockTheme;
