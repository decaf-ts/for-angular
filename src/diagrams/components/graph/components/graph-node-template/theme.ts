/**
 * @module for-angular/graph/components/graph-node-template/theme
 * @description Theme class map and types of the graph canvas member node template.
 * @summary Every slot is a Tailwind utility string. Light and dark palettes are expressed through
 * `dark:` utilities driven by `html.dcf-palette-dark`; node surfaces, borders, text and status
 * colours read the kit palette (`--dcf-*` backed Tailwind colours) and the manifest category accent
 * (`--graph-accent`). Node and port geometry stays fixed canvas geometry (a 96px node scales with
 * the canvas zoom); the component stylesheet keeps only the ng-diagram wrapper neutralisation, the
 * brand-icon asset references and the touch reveal rules.
 */
import type { GraphNodeStatusPillState } from './graph-node-status';

/**
 * @description Visual state of a canvas node face.
 * @summary One member per exclusive decoration state; the template resolves a single state per
 * render in stylesheet order: `disabled` wins over `pinned`, `pinned` over the run states,
 * `cached` and `invalid` over the remaining run states, the run states over `connecting`, and
 * `connecting` over `selected`, with `idle` as the resting face.
 * @typeDef GraphNodeVisualState
 * @memberOf module:for-angular/graph/components/graph-node-template/theme
 */
export type GraphNodeVisualState =
  | 'idle'
  | 'selected'
  | 'connecting'
  | 'running'
  | 'blocked'
  | 'succeeded'
  | 'failed'
  | 'skipped'
  | 'cached'
  | 'invalid'
  | 'pinned'
  | 'disabled';

/**
 * @description Connection-port zone key accepted by the node template.
 * @summary `legacy` is the full-width bottom strip for ports without a manifest zone; the other
 * members are the manifest-declared edge plus alignment anchors.
 * @typeDef GraphNodeConnectionZoneKey
 * @memberOf module:for-angular/graph/components/graph-node-template/theme
 */
export type GraphNodeConnectionZoneKey =
  | 'legacy'
  | 'bottom-start'
  | 'bottom-center'
  | 'bottom-end'
  | 'top-start'
  | 'top-center'
  | 'top-end'
  | 'left-center'
  | 'right-center';

/**
 * @description Connection-port label side, keyed by the zone edge.
 * @summary Selects the label offset around its port handle: below, above, left or right of the dot.
 * @typeDef GraphNodePortSide
 * @memberOf module:for-angular/graph/components/graph-node-template/theme
 */
export type GraphNodePortSide = 'top' | 'bottom' | 'left' | 'right';

/**
 * @description Class map of the graph canvas member node template.
 * @summary Every slot is a plain Tailwind class string. The base node slot carries no border,
 * ring, shadow, opacity or animation so the single visual-state slot picked for the render is
 * the only owner of those properties. Text beneath a control follows the node label scale.
 * @property {string} node - Node tile base: flat surface, 1.5px translucent border, hover lift, pointer and shared focus ring.
 * @property {Readonly<Record<GraphNodeVisualState, string>>} nodeState - Border, ring, shadow, opacity and animation per visual state.
 * @property {string} selectedRing - Soft translucent selection halo kept on pinned and disabled selected nodes.
 * @property {string} icon - Centred icon box filling the tile.
 * @property {string} iconSvg - `catalogue` Tabler icon wrapper (category accent colour on the kit icon).
 * @property {string} iconImg - `url`/`data:` icon image.
 * @property {string} iconBrand - Brand logo background box (asset per `data-brand`).
 * @property {string} iconFallback - Two-letter category silhouette fallback.
 * @property {string} name - Node name under the tile (8px gap, 200% of the node width, two-line clamp).
 * @property {string} status - Small rounded status mark chip at the tile's top right.
 * @property {Readonly<Record<GraphNodeStatusPillState, string>>} statusTone - Mark fill, border and glyph colour per status-pill state.
 * @property {string} actions - Hover/focus flat action row base sitting outside above the tile (revealed by the group hover/focus variants; the padded box bridges the gap so the pointer keeps the row open and hidden rows take no pointer).
 * @property {string} actionsHidden - Cluster hidden state (idle nodes).
 * @property {string} actionsVisible - Cluster shown state (pinned and disabled nodes stay actionable).
 * @property {string} actionButton - Flat icon action button box shared with the sticky-note toolbar: no border, background or shadow, 24px canvas geometry derived from `--dcf-control-height`.
 * @property {string} actionIconSize - Glyph size of the action icons, a `--dcf-control-height` fraction shared with the sticky-note toolbar.
 * @property {Readonly<Record<'idle' | 'disabled' | 'pin' | 'pinned' | 'delete', string>>} actionTone - Glyph colour per action button state (flat icons, subtle hover wash only).
 * @property {string} ports - Port group container base.
 * @property {string} portsIn - Input port column on the left edge, evenly distributed.
 * @property {string} portsOut - Output port column on the right edge, evenly distributed.
 * @property {Readonly<Record<GraphNodeConnectionZoneKey, string>>} connectionZone - Connection port group placement per manifest zone.
 * @property {string} port - One port row base.
 * @property {string} portIn - Input port row alignment (label reads to the left).
 * @property {string} portOut - Output port row alignment (label reads to the right).
 * @property {string} portConnection - Connection port row alignment (label reads below the dot).
 * @property {string} portGhost - Ghost (read-only placeholder) port cursor.
 * @property {string} portStub - Dashed placeholder dot of a ghost port.
 * @property {string} portLabel - Port label chip base (12px on a canvas-coloured translucent chip).
 * @property {string} portLabelIn - Input label offset outside the left edge.
 * @property {string} portLabelOut - Output label offset outside the right edge.
 * @property {Readonly<Record<GraphNodePortSide, string>>} portLabelSide - Connection label offset per parent zone edge.
 * @property {Readonly<Record<'default' | 'required' | 'valueBound' | 'ghost', string>>} portLabelTone - Label colour per port state.
 * @property {string} portValue - Value-bound input badge.
 * @property {string} portValueIn - Value badge offset for an input port.
 * @property {string} portValueOut - Value badge offset for an output port.
 * @interface IGraphNodeTemplateTheme
 * @memberOf module:for-angular/graph/components/graph-node-template/theme
 */
export interface IGraphNodeTemplateTheme {
  readonly node: string;
  readonly nodeState: Readonly<Record<GraphNodeVisualState, string>>;
  readonly selectedRing: string;
  readonly icon: string;
  readonly iconSvg: string;
  readonly iconImg: string;
  readonly iconBrand: string;
  readonly iconFallback: string;
  readonly name: string;
  readonly status: string;
  readonly statusTone: Readonly<Record<GraphNodeStatusPillState, string>>;
  readonly actions: string;
  readonly actionsHidden: string;
  readonly actionsVisible: string;
  readonly actionButton: string;
  readonly actionIconSize: string;
  readonly actionTone: Readonly<Record<'idle' | 'disabled' | 'pin' | 'pinned' | 'delete', string>>;
  readonly ports: string;
  readonly portsIn: string;
  readonly portsOut: string;
  readonly connectionZone: Readonly<Record<GraphNodeConnectionZoneKey, string>>;
  readonly port: string;
  readonly portIn: string;
  readonly portOut: string;
  readonly portConnection: string;
  readonly portGhost: string;
  readonly portStub: string;
  readonly portLabel: string;
  readonly portLabelIn: string;
  readonly portLabelOut: string;
  readonly portLabelSide: Readonly<Record<GraphNodePortSide, string>>;
  readonly portLabelTone: Readonly<Record<'default' | 'required' | 'valueBound' | 'ghost', string>>;
  readonly portValue: string;
  readonly portValueIn: string;
  readonly portValueOut: string;
}

/**
 * @description Fraction of an entry node's tile height used as the large left corner radius.
 * @summary Entry nodes (workflow input / trigger) take an n8n-style D silhouette: the left corners
 * round by half the tile height (a full semicircle) while the right corners keep the smaller
 * manifest corner radius.
 * @const GRAPH_ENTRY_NODE_LEFT_RADIUS_RATIO
 * @type {number}
 * @memberOf module:for-angular/graph/components/graph-node-template/theme
 */
export const GRAPH_ENTRY_NODE_LEFT_RADIUS_RATIO = 0.5;

/**
 * @description Tailwind class strings used by the graph canvas member node template.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link IGraphNodeTemplateTheme} is covered.
 * @const graphNodeTemplateTheme
 * @type {IGraphNodeTemplateTheme}
 * @memberOf module:for-angular/graph/components/graph-node-template/theme
 */
export const graphNodeTemplateTheme = {
  node:
    'relative block h-full w-full cursor-pointer border-[1.5px] bg-white text-gray-900 ' +
    'transition-[border-color,box-shadow,transform,opacity] duration-200 hover:scale-[1.03] ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 ' +
    'dark:bg-gray-800 dark:text-white dark:focus-visible:outline-primary-300',
  nodeState: {
    idle: 'border-gray-900/10 dark:border-white/15',
    selected: 'border-primary-500 ring-[6px] ring-primary-500/15 dark:border-primary-400 dark:ring-white/25',
    connecting: 'border-info shadow-lg shadow-info/20 ring-4 ring-info/20',
    running: 'border-success-500 shadow-lg shadow-success-500/20 ring-2 ring-success-500/30 animate-pulse',
    blocked: 'border-warning-500 shadow-lg shadow-warning-500/15 ring-2 ring-warning-500/25',
    succeeded: 'border-success-500 shadow-lg shadow-success-500/20 ring-2 ring-success-500/30',
    failed: 'border-error-500 shadow-lg shadow-error-500/20 ring-2 ring-error-500/30',
    skipped: 'border-success-500 shadow-lg shadow-success-500/15 ring-2 ring-success-500/25',
    cached: 'border-success-500 shadow-lg shadow-success-500/15 ring-2 ring-success-500/25',
    invalid: 'border-warning-500 shadow-lg shadow-warning-500/20 ring-2 ring-warning-500/35',
    pinned: 'border-dashed border-primary-500/50 opacity-60 grayscale-[0.4] dark:border-primary-400/60',
    disabled: 'border-dashed border-medium-tint opacity-55 grayscale-[0.7]',
  },
  selectedRing: 'ring-[6px] ring-primary-500/15 dark:ring-white/25',
  icon: 'flex h-full w-full items-center justify-center',
  iconSvg: 'text-[color:var(--graph-accent,var(--dcf-color-primary))]',
  iconImg: 'size-10 object-contain',
  iconBrand: 'size-10 shrink-0 bg-contain bg-center bg-no-repeat',
  iconFallback: 'text-3xl font-semibold leading-none text-[color:var(--graph-accent,var(--dcf-color-primary))]',
  name:
    'absolute left-1/2 top-full mt-2 w-[200%] -translate-x-1/2 text-center text-base font-medium ' +
    'leading-tight text-gray-900 line-clamp-2 pointer-events-none select-none dark:text-white',
  status:
    'absolute right-1.5 top-1.5 z-4 inline-flex size-4 shrink-0 items-center justify-center rounded-full ' +
    'border shadow-theme-xs',
  statusTone: {
    idle: 'border-gray-900/15 bg-white text-gray-600 dark:border-white/20 dark:bg-gray-800 dark:text-gray-300',
    running: 'border-success-600 bg-success-500 text-gray-900',
    success: 'border-success-600 bg-success-500 text-gray-900',
    error: 'border-error-700 bg-error-600 text-white',
    skipped: 'border-medium-shade bg-medium text-white',
    pinned: 'border-primary-600 bg-primary-500 text-white',
  },
  actions:
    'absolute bottom-full right-0 z-1 flex items-center gap-0.5 pb-1 ' +
    'transition-opacity duration-150 ' +
    'group-hover:pointer-events-auto group-hover:opacity-100 ' +
    'group-focus-within:pointer-events-auto group-focus-within:opacity-100',
  actionsHidden: 'pointer-events-none opacity-0',
  actionsVisible: 'pointer-events-auto opacity-100',
  actionButton:
    'inline-flex size-[max(1.5rem,calc(var(--dcf-control-height)*2/3))] ' +
    'max-sm:size-11 pointer-coarse:size-11 cursor-pointer items-center ' +
    'justify-center rounded-md border-0 bg-transparent p-0 leading-none transition-colors ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 ' +
    'dark:focus-visible:outline-primary-300',
  actionIconSize: 'calc(var(--dcf-control-height)*4/9)',
  actionTone: {
    idle:
      'text-gray-700 hover:bg-gray-100 hover:text-gray-900 ' +
      'dark:text-gray-200 dark:hover:bg-white/10 dark:hover:text-white',
    disabled: 'text-error-600 hover:bg-error-50 dark:text-error-400 dark:hover:bg-error-500/10',
    pin:
      'text-gray-700 hover:bg-gray-100 hover:text-gray-900 ' +
      'dark:text-gray-200 dark:hover:bg-white/10 dark:hover:text-white',
    pinned: 'text-primary-600 hover:bg-primary-50 dark:text-primary-300 dark:hover:bg-primary-500/10',
    delete:
      'text-gray-700 hover:bg-error-50 hover:text-error-600 ' +
      'dark:text-gray-200 dark:hover:bg-error-500/10 dark:hover:text-error-400',
  },
  ports: 'pointer-events-none absolute z-2 flex',
  portsIn: 'top-1.5 bottom-1.5 -left-2 flex-col justify-evenly',
  portsOut: 'top-1.5 bottom-1.5 -right-2 flex-col justify-evenly',
  connectionZone: {
    legacy: '-bottom-2 left-1.5 right-1.5 flex-row justify-evenly',
    'bottom-start': '-bottom-2 left-1.5 right-auto flex-row justify-start gap-1.5',
    'bottom-center': '-bottom-2 left-1/2 right-auto -translate-x-1/2 flex-row justify-center gap-1.5',
    'bottom-end': '-bottom-2 left-auto right-1.5 flex-row justify-end gap-1.5',
    'top-start': '-top-2 bottom-auto left-1.5 right-auto flex-row justify-start gap-1.5',
    'top-center': '-top-2 bottom-auto left-1/2 right-auto -translate-x-1/2 flex-row justify-center gap-1.5',
    'top-end': '-top-2 bottom-auto left-auto right-1.5 flex-row justify-end gap-1.5',
    'left-center': 'top-1/2 bottom-auto -left-2 right-auto -translate-y-1/2 flex-col justify-center gap-1.5',
    'right-center': 'top-1/2 bottom-auto -right-2 left-auto -translate-y-1/2 flex-col justify-center gap-1.5',
  },
  port: 'relative flex items-center pointer-events-auto opacity-100',
  portIn: 'justify-start',
  portOut: 'justify-end',
  portConnection: 'flex-col justify-center',
  portGhost: 'cursor-default',
  portStub: 'size-2 rounded-full border border-dashed border-medium-tint bg-transparent',
  portLabel:
    'absolute z-4 whitespace-nowrap rounded border px-1 py-px text-xs font-medium leading-tight ' +
    'pointer-events-none border-gray-900/10 bg-white/85 dark:border-white/10 dark:bg-gray-900/85',
  portLabelIn: 'right-full top-1/2 mr-1 -translate-y-1/2',
  portLabelOut: 'left-full top-1/2 ml-1 -translate-y-1/2',
  portLabelSide: {
    top: 'bottom-full left-1/2 mb-0.5 -translate-x-1/2',
    bottom: 'bottom-full left-1/2 mb-3 -translate-x-1/2',
    left: 'right-full top-1/2 mr-1 -translate-y-1/2',
    right: 'left-full top-1/2 ml-1 -translate-y-1/2',
  },
  portLabelTone: {
    default: 'text-gray-600 dark:text-gray-400',
    required: 'text-error-600 dark:text-error-400',
    valueBound: 'text-warning-700 dark:text-warning-500',
    ghost: 'border-dashed opacity-85',
  },
  portValue:
    'absolute z-4 whitespace-nowrap rounded border px-1 py-px text-xs font-medium leading-tight ' +
    'pointer-events-none border-warning-600 bg-warning-500 text-gray-900',
  portValueIn: 'right-full top-full mr-1 mt-0.5',
  portValueOut: 'left-full top-full ml-1 mt-0.5',
} as const satisfies IGraphNodeTemplateTheme;
