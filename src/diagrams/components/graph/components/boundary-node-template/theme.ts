/**
 * @module for-angular/graph/components/boundary-node-template/theme
 * @description Theme class map and types of the graph canvas boundary badge template.
 * @summary Every slot is a Tailwind utility string. Light and dark palettes are expressed through
 * `dark:` utilities driven by `html.dcf-palette-dark`; surfaces, borders, text and run-status
 * colours read the kit palette (`--dcf-*` backed Tailwind colours) and the boundary role accent
 * (`--graph-accent`). The badge is a compact flat n8n-style tile (thin translucent border, role
 * icon centred, small label below); the input (trigger) badge rounds only its left side. The
 * component stylesheet keeps only the ng-diagram wrapper neutralisation, the port-dot surface
 * fallback, the host token aliases and the touch reveal rules.
 */

/**
 * @description Run status of a boundary badge during an execution.
 * @summary Mirrors the member node template terminal/run states the boundary badge can carry;
 * `cached` and `skipped` share the success tone.
 * @typeDef GraphBoundaryRunStatus
 * @memberOf module:for-angular/graph/components/boundary-node-template/theme
 */
export type GraphBoundaryRunStatus = 'running' | 'blocked' | 'succeeded' | 'failed' | 'skipped' | 'cached';

/**
 * @description Exclusive visual state of a boundary badge face.
 * @summary `idle` is the resting face, `selected` the canvas selection ring and the run statuses
 * take precedence over selection, matching the member node template state precedence.
 * @typeDef GraphBoundaryVisualState
 * @memberOf module:for-angular/graph/components/boundary-node-template/theme
 */
export type GraphBoundaryVisualState = 'idle' | 'selected' | GraphBoundaryRunStatus;

/**
 * @description Boundary role of the badge.
 * @summary `input` is the workflow trigger badge (outgoing `value` port);
 * `output` the workflow result badge.
 * @typeDef GraphBoundaryRole
 * @memberOf module:for-angular/graph/components/boundary-node-template/theme
 */
export type GraphBoundaryRole = 'input' | 'output';

/**
 * @description Run statuses the badge face paints, in addition to `idle` and `selected`.
 * @summary Single source for the status-to-state mapping and the legacy `--<status>` hooks.
 * @const GRAPH_BOUNDARY_RUN_STATUSES
 * @type {readonly GraphBoundaryRunStatus[]}
 * @memberOf module:for-angular/graph/components/boundary-node-template/theme
 */
export const GRAPH_BOUNDARY_RUN_STATUSES: readonly GraphBoundaryRunStatus[] = [
  'running',
  'blocked',
  'succeeded',
  'failed',
  'skipped',
  'cached',
];

/**
 * @description Class map of the graph canvas boundary badge template.
 * @summary Every slot is a plain Tailwind class string. The base badge slot carries no border,
 * ring, shadow, opacity or animation so the single visual-state slot picked for the render is the
 * only owner of those properties. Fixed 56px tile geometry follows the ghost node placeholder.
 * @property {string} badge - Badge tile base: flat surface, 1.5px border width, hover lift, pointer and shared focus ring.
 * @property {Readonly<Record<GraphBoundaryVisualState, string>>} state - Border, ring, shadow and animation per visual state.
 * @property {Readonly<Record<GraphBoundaryRole, string>>} role - Corner rounding per boundary role: the input (trigger) badge is D-shaped (`rounded-l-full rounded-r-lg`), the output badge keeps `rounded-lg`.
 * @property {Readonly<Record<GraphBoundaryRole, string>>} roleIcon - Tabler sprite glyph naming the boundary direction.
 * @property {string} icon - Role glyph colour: boundary accent over the kit primary fallback.
 * @property {string} name - Small property label under the tile, centred and non-interactive.
 * @property {string} actions - Hover/focus action cluster base sitting outside above the tile (revealed by the group hover/focus variants; the padded box bridges the gap so the pointer keeps the row open and hidden rows take no pointer).
 * @property {string} actionsHidden - Cluster hidden state.
 * @property {string} actionButton - Round delete button box: 20px canvas geometry, touch floor 44px.
 * @property {string} actionTone - Delete button border, fill and glyph colours.
 * @property {string} ports - Port group container base.
 * @property {string} portsIn - Input port column on the left edge, vertically centred.
 * @property {string} portsOut - Output port column on the right edge, vertically centred.
 * @property {string} port - One port row base.
 * @property {string} portIn - Input port row alignment (label reads to the left).
 * @property {string} portOut - Output port row alignment (label reads to the right).
 * @property {string} portLabel - Port label chip base (12px on a canvas-coloured translucent chip).
 * @property {string} portLabelIn - Input label offset outside the left edge.
 * @property {string} portLabelOut - Output label offset outside the right edge.
 * @interface IGraphBoundaryNodeTheme
 * @memberOf module:for-angular/graph/components/boundary-node-template/theme
 */
export interface IGraphBoundaryNodeTheme {
  readonly badge: string;
  readonly state: Readonly<Record<GraphBoundaryVisualState, string>>;
  readonly role: Readonly<Record<GraphBoundaryRole, string>>;
  readonly roleIcon: Readonly<Record<GraphBoundaryRole, string>>;
  readonly icon: string;
  readonly name: string;
  readonly actions: string;
  readonly actionsHidden: string;
  readonly actionButton: string;
  readonly actionTone: string;
  readonly ports: string;
  readonly portsIn: string;
  readonly portsOut: string;
  readonly port: string;
  readonly portIn: string;
  readonly portOut: string;
  readonly portLabel: string;
  readonly portLabelIn: string;
  readonly portLabelOut: string;
}

/**
 * @description Tailwind class strings used by the graph canvas boundary badge template.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link IGraphBoundaryNodeTheme} is covered.
 * @const graphBoundaryNodeTheme
 * @type {IGraphBoundaryNodeTheme}
 * @memberOf module:for-angular/graph/components/boundary-node-template/theme
 */
export const graphBoundaryNodeTheme = {
  badge:
    'relative flex size-14 cursor-pointer items-center justify-center border-[1.5px] ' +
    'bg-white text-gray-900 transition-[border-color,box-shadow,transform] duration-200 hover:scale-[1.03] ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 ' +
    'dark:bg-gray-800 dark:text-white dark:focus-visible:outline-primary-300',
  state: {
    idle: 'border-gray-900/10 dark:border-white/15',
    selected: 'border-primary-500 ring-[6px] ring-primary-500/15 dark:border-primary-400 dark:ring-white/25',
    running: 'border-success-500 shadow-lg shadow-success-500/20 ring-2 ring-success-500/30 animate-pulse',
    blocked: 'border-warning-500 shadow-lg shadow-warning-500/15 ring-2 ring-warning-500/25',
    succeeded: 'border-success-500 shadow-lg shadow-success-500/20 ring-2 ring-success-500/30',
    failed: 'border-error-500 shadow-lg shadow-error-500/20 ring-2 ring-error-500/30',
    skipped: 'border-success-500 shadow-lg shadow-success-500/15 ring-2 ring-success-500/25',
    cached: 'border-success-500 shadow-lg shadow-success-500/15 ring-2 ring-success-500/25',
  },
  role: {
    input: 'rounded-l-full rounded-r-lg',
    output: 'rounded-lg',
  },
  roleIcon: {
    input: 'arrow-bar-to-right',
    output: 'arrow-bar-to-left',
  },
  icon: 'text-[color:var(--graph-accent,var(--dcf-color-primary))]',
  name:
    'absolute left-1/2 top-full mt-2 w-max max-w-[200%] -translate-x-1/2 text-center text-xs font-medium ' +
    'leading-tight text-gray-900 pointer-events-none select-none dark:text-white',
  actions:
    'absolute bottom-full right-0 z-1 flex items-center gap-0.5 pb-1 ' +
    'pointer-events-none transition-opacity duration-150 ' +
    'group-hover:pointer-events-auto group-hover:opacity-100 ' +
    'group-focus-within:pointer-events-auto group-focus-within:opacity-100',
  actionsHidden: 'opacity-0',
  actionButton:
    'inline-flex items-center justify-center rounded-full border transition-colors cursor-pointer ' +
    'size-5 max-sm:size-11 pointer-coarse:size-11 ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 ' +
    'dark:focus-visible:outline-primary-300',
  actionTone:
    'border-error-500/40 bg-white/95 text-error-600 hover:bg-error-50 ' +
    'dark:border-error-400/40 dark:bg-gray-800/95 dark:text-error-400 dark:hover:bg-error-500/10',
  ports: 'pointer-events-none absolute z-2 flex',
  portsIn: 'inset-y-0 -left-2 flex-col justify-center',
  portsOut: 'inset-y-0 -right-2 flex-col justify-center',
  port: 'relative flex items-center pointer-events-auto opacity-100',
  portIn: 'justify-start',
  portOut: 'justify-end',
  portLabel:
    'absolute z-4 whitespace-nowrap rounded border px-1 py-px text-xs font-medium leading-tight ' +
    'pointer-events-none border-gray-900/10 bg-white/85 text-gray-600 ' +
    'dark:border-white/10 dark:bg-gray-900/85 dark:text-gray-400',
  portLabelIn: 'right-full top-1/2 mr-1 -translate-y-1/2',
  portLabelOut: 'left-full top-1/2 ml-1 -translate-y-1/2',
} as const satisfies IGraphBoundaryNodeTheme;
