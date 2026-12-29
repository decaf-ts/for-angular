/**
 * @module for-angular/graph/components/graph-ghost-node-template/theme
 * @description Theme class map and types of the graph canvas ghost node template.
 * @summary Every slot is a Tailwind utility string. Light and dark palettes are expressed through
 * `dark:` utilities driven by `html.dcf-palette-dark`; surfaces, borders and text read the kit
 * palette (`--dcf-*` backed Tailwind colours). The ghost is the n8n placeholder node: a flat 56px
 * dashed tile with the plus affordance centred and a small label below. The component stylesheet
 * keeps only the ng-diagram wrapper neutralisation and the port-dot surface fallback.
 */

/**
 * @description Class map of the graph canvas ghost node template.
 * @summary Every slot is a plain Tailwind class string. The tile owns the resting dashed border,
 * hover accent and shared focus ring; `muted` fades the ghost out while its loop holds a body node.
 * @property {string} ghost - Ghost tile base: flat surface, 1.5px dashed border, hover accent and lift, pointer and shared focus ring.
 * @property {string} muted - Hidden state while the loop already holds a real body node (opacity transition on the base).
 * @property {string} plus - Round plus affordance centred in the tile, adopting the accent on tile hover.
 * @property {string} label - Small "Add node" label below the tile, centred and non-interactive.
 * @property {string} ports - Port group container base.
 * @property {string} portsIn - Input port column on the left edge, vertically centred.
 * @property {string} portsOut - Output port column on the right edge, vertically centred.
 * @property {string} port - One port row base.
 * @interface IGraphGhostNodeTheme
 * @memberOf module:for-angular/graph/components/graph-ghost-node-template/theme
 */
export interface IGraphGhostNodeTheme {
  readonly ghost: string;
  readonly muted: string;
  readonly plus: string;
  readonly label: string;
  readonly ports: string;
  readonly portsIn: string;
  readonly portsOut: string;
  readonly port: string;
}

/**
 * @description Tailwind class strings used by the graph canvas ghost node template.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link IGraphGhostNodeTheme} is covered.
 * @const graphGhostNodeTheme
 * @type {IGraphGhostNodeTheme}
 * @memberOf module:for-angular/graph/components/graph-ghost-node-template/theme
 */
export const graphGhostNodeTheme = {
  ghost:
    'relative flex size-14 cursor-pointer items-center justify-center rounded-xl border-[1.5px] border-dashed ' +
    'border-gray-400 bg-white text-gray-900 transition-[border-color,background-color,transform,opacity] ' +
    'duration-150 hover:scale-[1.03] hover:border-primary-500 hover:bg-primary-50 ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 ' +
    'dark:border-gray-500 dark:bg-gray-800 dark:text-white dark:hover:border-primary-300 dark:hover:bg-primary-500/10 ' +
    'dark:focus-visible:outline-primary-300',
  muted: 'opacity-0',
  plus:
    'flex size-6 items-center justify-center rounded-full border border-gray-900/10 bg-gray-100 text-gray-700 ' +
    'transition-colors group-hover:border-primary-500/40 group-hover:bg-white group-hover:text-primary-600 ' +
    'dark:border-white/15 dark:bg-gray-700 dark:text-gray-200 dark:group-hover:border-primary-400/40 ' +
    'dark:group-hover:text-primary-300',
  label:
    'absolute left-1/2 top-full mt-2 w-max -translate-x-1/2 whitespace-nowrap text-xs font-medium leading-tight ' +
    'text-gray-500 pointer-events-none select-none dark:text-gray-400',
  ports: 'pointer-events-none absolute z-2 flex',
  portsIn: 'inset-y-0 -left-2 flex-col justify-center',
  portsOut: 'inset-y-0 -right-2 flex-col justify-center',
  port: 'relative flex items-center pointer-events-auto',
} as const satisfies IGraphGhostNodeTheme;
