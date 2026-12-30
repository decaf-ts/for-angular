/**
 * @module diagrams/components/graph/components/graph-canvas-rail/theme
 * @description Theme class map and types of the graph canvas right rail.
 */

/**
 * @description Class map of the graph canvas right rail.
 * @summary Every slot is a Tailwind utility string or a `--dcf-control-height` fraction. Light and
 * dark palettes are expressed through `dark:` utilities driven by `html.dcf-palette-dark`; the
 * component carries no stylesheet. The rail is a floating vertical control bar with the kit surface
 * radius (`rounded-lg`) anchored to the top-right of the canvas; its top offset reads the
 * `--graph-rail-top` custom property (default `5rem`), which the host no longer sets now that the
 * add-node palette is a right-side offcanvas.
 * @property {string} root - Absolute top-right floating rounded bar; holds the five icon buttons.
 * @property {string} button - Added to every kit button so controls never shrink or wrap.
 * @property {string} iconSize - Glyph size inside the icon buttons, a `--dcf-control-height` fraction.
 * @interface IGraphCanvasRailTheme
 * @memberOf module:diagrams/components/graph/components/graph-canvas-rail/theme
 */
export interface IGraphCanvasRailTheme {
  readonly root: string;
  readonly button: string;
  readonly iconSize: string;
}

/**
 * @description Tailwind class strings used by the graph canvas right rail.
 * @const graphCanvasRailTheme
 * @type {IGraphCanvasRailTheme}
 * @memberOf module:diagrams/components/graph/components/graph-canvas-rail/theme
 */
export const graphCanvasRailTheme = {
  root:
    'pointer-events-auto absolute right-4 top-[var(--graph-rail-top,5rem)] z-10 inline-flex flex-col items-center gap-0.5 ' +
    'rounded-lg border border-gray-200 bg-white p-0.5 shadow-theme-xs dark:border-gray-700 dark:bg-gray-900',
  button: 'shrink-0',
  iconSize: 'calc(var(--dcf-control-height)*5/9)',
} as const satisfies IGraphCanvasRailTheme;
