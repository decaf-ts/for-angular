/**
 * @module for-angular/graph/components/graph-edge-template/theme
 * @description Theme class map and types of the graph canvas edge template.
 * @summary Every slot is a Tailwind utility string. Light and dark palettes are expressed through
 * `dark:` utilities driven by `html.dcf-palette-dark`; the stroke colours are mapped onto
 * ng-diagram's `--edge-stroke*` custom properties with the kit palette (`--dcf-color-*` tokens).
 * The n8n look is a 2px grey line, darker on hover, brand-coloured when selected, a small neutral
 * label chip and a `context-stroke` arrowhead, so the arrow follows every state colour.
 */

/**
 * @description Visual run state of a canvas edge (DECAF-48 §4.4/§4.5).
 * @summary One member per engine execution state that restyles the edge stroke; any other state
 * keeps the resting neutral edge.
 * @typeDef GraphEdgeVisualState
 * @memberOf module:for-angular/graph/components/graph-edge-template/theme
 */
export type GraphEdgeVisualState = 'running' | 'blocked' | 'succeeded' | 'failed' | 'skipped';

/**
 * @description Class map of the graph canvas edge template.
 * @summary Every slot is a plain Tailwind class string. The stroke slots write ng-diagram's
 * `--edge-stroke*` custom properties (the base edge reads them on its SVG path), so idle and
 * state edges never compete for the same property: the template picks one of `edgeIdle` or one
 * `state` entry next to the structural `edge` base.
 * @property {string} edge - Structural base applied to every edge: default-edge hook, stroke transition and temporary-edge opacity.
 * @property {string} edgeIdle - Resting neutral stroke (grey, hover darker, selected brand) for edges with no run state.
 * @property {Readonly<Record<GraphEdgeVisualState, string>>} state - Stroke colour, width and opacity per run state.
 * @property {string} label - Small neutral label chip rendered at the edge label anchor.
 * @interface IGraphEdgeTemplateTheme
 * @memberOf module:for-angular/graph/components/graph-edge-template/theme
 */
export interface IGraphEdgeTemplateTheme {
  readonly edge: string;
  readonly edgeIdle: string;
  readonly state: Readonly<Record<GraphEdgeVisualState, string>>;
  readonly label: string;
}

/**
 * @description Tailwind class strings used by the graph canvas edge template.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link IGraphEdgeTemplateTheme} is covered.
 * @const graphEdgeTemplateTheme
 * @type {IGraphEdgeTemplateTheme}
 * @memberOf module:for-angular/graph/components/graph-edge-template/theme
 */
export const graphEdgeTemplateTheme = {
  edge:
    'default-edge [--edge-stroke-width:2] [--edge-stroke-transition:stroke_0.15s_ease-in-out] ' +
    '[&.temporary]:[--edge-stroke-opacity:0.5]',
  edgeIdle:
    '[--edge-stroke:var(--dcf-color-gray-3)] dark:[--edge-stroke:var(--dcf-color-gray-6)] ' +
    '[&:hover:not(.selected):not(.temporary)]:[--edge-stroke:var(--dcf-color-gray-5)] ' +
    'dark:[&:hover:not(.selected):not(.temporary)]:[--edge-stroke:var(--dcf-color-gray-4)] ' +
    '[&.selected]:[--edge-stroke:var(--dcf-color-primary)]',
  state: {
    blocked: '[--edge-stroke:var(--dcf-color-warning)] [--edge-stroke-opacity:0.8]',
    running: '[--edge-stroke:var(--dcf-color-success)]',
    succeeded: '[--edge-stroke:var(--dcf-color-success)]',
    failed: '[--edge-stroke:var(--dcf-color-danger)] [--edge-stroke-width:2.5]',
    skipped: '[--edge-stroke-opacity:0.25]',
  },
  label:
    'inline-flex select-none items-center whitespace-nowrap rounded px-1.5 py-0.5 text-theme-xs ' +
    'font-medium leading-none text-gray-500 bg-white/85 dark:bg-gray-900/85 dark:text-gray-400',
} as const satisfies IGraphEdgeTemplateTheme;
