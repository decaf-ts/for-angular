/**
 * @module for-angular/graph/components/graph-node-view/theme
 * @description Theme class map and layout constants of the three-column node view.
 * @summary The view fills its host with one single header (node icon, title and status on the
 * left; docs and node actions on the right), three touching columns (input | node settings |
 * output) where the side panes are flat and recessive and the center column is raised, and no
 * footer. Every colour utility carries its `dark:` counterpart; sizes derive from
 * `--dcf-control-height`.
 */

/**
 * @description Layout mode of the three-column node view.
 * @summary `regular` is the 420px center, `wide` the 640px center used by wide editors such as
 * code, and `inputless` the 480px center with no input column (trigger nodes). The mode selects
 * the default widths, the side minimums and the `localStorage` slot.
 * @typeDef GraphNodeViewPaneType
 * @memberOf module:for-angular/graph/components/graph-node-view/theme
 */
export type GraphNodeViewPaneType = 'regular' | 'wide' | 'inputless';

/**
 * @description Tab identifiers of the node settings column.
 * @summary Parameters, Settings and Docs; Docs is opened from the header docs link, the output
 * has its own column, so there is no Output tab.
 * @typeDef GraphNodeViewTab
 * @memberOf module:for-angular/graph/components/graph-node-view/theme
 */
export type GraphNodeViewTab = 'parameters' | 'settings' | 'docs';

/**
 * @description Edge of the center column a resize handle adjusts.
 * @summary `left` resizes against the input column, `right` against the output column.
 * @typeDef GraphNodeViewResizeSide
 * @memberOf module:for-angular/graph/components/graph-node-view/theme
 */
export type GraphNodeViewResizeSide = 'left' | 'right';

/**
 * @description Column widths of the view as percentages of the container width.
 * @summary `left` is the input column, `main` the center node-settings column and `right`
 * the output column; they always sum to 100.
 * @interface IGraphNodeViewSize
 * @property {number} left - Input column width percentage.
 * @property {number} main - Center column width percentage.
 * @property {number} right - Output column width percentage.
 * @memberOf module:for-angular/graph/components/graph-node-view/theme
 */
export interface IGraphNodeViewSize {
  readonly left: number;
  readonly main: number;
  readonly right: number;
}

/** Minimum width of the center column in pixels. */
export const GRAPH_NODE_VIEW_MIN_MAIN_WIDTH = 368;
/** Minimum width of a side column without content in pixels. */
export const GRAPH_NODE_VIEW_MIN_SIDE_WIDTH = 120;
/** Minimum width of a side column that renders content in pixels. */
export const GRAPH_NODE_VIEW_MIN_SIDE_CONTENT_WIDTH = 280;
/** Default width of the center column for regular editors in pixels. */
export const GRAPH_NODE_VIEW_DEFAULT_MAIN_WIDTH = 420;
/** Default width of the center column for wide editors (code) in pixels. */
export const GRAPH_NODE_VIEW_DEFAULT_WIDE_WIDTH = 640;
/** Default width of the center column when there is no input column in pixels. */
export const GRAPH_NODE_VIEW_DEFAULT_INPUTLESS_WIDTH = 480;
/** Pixels the center column moves per keyboard arrow step. */
export const GRAPH_NODE_VIEW_RESIZE_STEP = 16;
/** Container width below which the columns stack instead of sitting side by side. */
export const GRAPH_NODE_VIEW_STACK_BREAKPOINT = 900;
/** Prefix of the per-pane-type `localStorage` keys holding the column widths. */
export const GRAPH_NODE_VIEW_STORAGE_PREFIX = 'dcf.graph-node-view.panelWidth';

/**
 * @description Class map of the three-column node view.
 * @summary Surfaces come from kit components (`ngx-decaf-badge`, `ngx-decaf-alert`,
 * `ngx-decaf-button`, `ngx-decaf-icon`); these slots only provide the single header, the column
 * layout, the hairlines, the drag tab and resize handles, the raised center column and the
 * typography of the flat panes.
 * @property {string} root - Root column filling the component host.
 * @property {string} header - Single header row with icon, title, status and actions, closed by a hairline.
 * @property {string} identity - Title cell of the header.
 * @property {string} title - Node title line.
 * @property {string} subtitle - Node kind caption (nested body nodes).
 * @property {string} headerActions - Right-aligned header action cluster.
 * @property {string} columns - Row holding the touching columns side by side.
 * @property {string} columnsStacked - Stacked column layout used below the breakpoint.
 * @property {string} column - One column shell, positioned so its resize handles overhang the border.
 * @property {string} columnStacked - Stacked column width and shrink behavior.
 * @property {string} columnBorderBottom - Single hairline separating stacked columns.
 * @property {string} sideColumn - Flat, recessive side-pane surface.
 * @property {string} centerColumn - Raised center column surface.
 * @property {string} centerBorder - Hairlines separating the raised center column from the side panes; they reach the header bottom border.
 * @property {string} centerBorderLeftActive - Left hairline in the primary colour while the left resize handle is hovered, focused or dragged.
 * @property {string} centerBorderRightActive - Right hairline in the primary colour while the right resize handle is hovered, focused or dragged.
 * @property {string} sideLabel - Small uppercase INPUT / OUTPUT pane caption.
 * @property {string} columnScroll - Scrollable content area of a side column.
 * @property {string} centerScroll - Flex column of the center column holding the tab bar and panes.
 * @property {string} tabBar - Tab bar row with the execute-step action on the right.
 * @property {string} tabList - Underline tab list of the center column.
 * @property {string} tab - Shared tab button geometry and focus ring.
 * @property {string} tabActive - Selected tab: primary underline and text.
 * @property {string} tabInactive - Idle tab: transparent underline and muted text.
 * @property {string} tabActions - Right-aligned actions of the tab bar.
 * @property {string} centerBody - Scrolling body under the tab bar.
 * @property {string} resizeHandle - Vertical edge resize handle (focusable separator) centered on a column border; invisible hit area, the active side paints the column hairline through `centerBorderLeftActive` / `centerBorderRightActive`.
 * @property {string} resizeHandleLeft - Left edge placement of an edge resize handle.
 * @property {string} resizeHandleRight - Right edge placement of an edge resize handle.
 * @property {string} dragHandle - Drag tab sitting on the header bottom line (rising into the header) that moves the column.
 * @property {string} dragGrip - One of the three grip bars inside the drag tab.
 * @property {string} pane - One center pane: single-column flat stack with roomy padding.
 * @property {string} sectionTitle - Sentence-case section title.
 * @property {string} description - Secondary copy and notes.
 * @property {string} issues - Validation issue stack.
 * @property {string} facts - Facts definition list.
 * @property {string} factRow - One fact row split by a hairline.
 * @property {string} factTerm - Fact term.
 * @property {string} factValue - Fact value.
 * @property {string} stateWrap - Centered run-state block holding an empty state or a failure alert.
 * @property {string} stateIcon - Empty-state icon tone.
 * @property {string} stateTitle - Empty-state short line.
 * @property {string} stateHint - Empty-state short hint.
 * @property {string} stateAlert - Failure alert block holding the alert and retry action.
 * @property {string} errorBar - Surface of the inline header error alerts.
 * @property {string} nested - Loop body nodes section under the output viewer.
 * @property {string} nestedList - Nested node rows stack.
 * @property {string} nestedNode - One nested node content block.
 * @property {string} nestedToggle - Full-width nested node toggle button content layout.
 * @property {string} nestedIdentity - Nested node title and caption stack.
 * @property {string} nestedTitle - Nested node title line.
 * @property {string} nestedIo - Expanded nested node run viewers stack.
 * @property {string} nestedNote - Derived-payload note under a nested node.
 * @property {string} iconSize - Glyph size inside header and action controls, a `--dcf-control-height` fraction.
 * @interface IGraphNodeViewTheme
 * @memberOf module:for-angular/graph/components/graph-node-view/theme
 */
export interface IGraphNodeViewTheme {
  readonly root: string;
  readonly header: string;
  readonly identity: string;
  readonly title: string;
  readonly subtitle: string;
  readonly headerActions: string;
  readonly columns: string;
  readonly columnsStacked: string;
  readonly column: string;
  readonly columnStacked: string;
  readonly columnBorderBottom: string;
  readonly sideColumn: string;
  readonly centerColumn: string;
  readonly centerBorder: string;
  readonly centerBorderLeftActive: string;
  readonly centerBorderRightActive: string;
  readonly sideLabel: string;
  readonly columnScroll: string;
  readonly centerScroll: string;
  readonly tabBar: string;
  readonly tabList: string;
  readonly tab: string;
  readonly tabActive: string;
  readonly tabInactive: string;
  readonly tabActions: string;
  readonly centerBody: string;
  readonly resizeHandle: string;
  readonly resizeHandleLeft: string;
  readonly resizeHandleRight: string;
  readonly dragHandle: string;
  readonly dragGrip: string;
  readonly pane: string;
  readonly sectionTitle: string;
  readonly description: string;
  readonly issues: string;
  readonly facts: string;
  readonly factRow: string;
  readonly factTerm: string;
  readonly factValue: string;
  readonly stateWrap: string;
  readonly stateIcon: string;
  readonly stateTitle: string;
  readonly stateHint: string;
  readonly stateAlert: string;
  readonly errorBar: string;
  readonly nested: string;
  readonly nestedList: string;
  readonly nestedNode: string;
  readonly nestedToggle: string;
  readonly nestedIdentity: string;
  readonly nestedTitle: string;
  readonly nestedIo: string;
  readonly nestedNote: string;
  readonly iconSize: string;
}

/**
 * @description Tailwind class strings used by the three-column node view.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link IGraphNodeViewTheme} is covered.
 * @const graphNodeViewTheme
 * @type {IGraphNodeViewTheme}
 * @memberOf module:for-angular/graph/components/graph-node-view/theme
 */
export const graphNodeViewTheme = {
  root: 'flex h-full min-h-0 w-full flex-col overflow-hidden bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100',
  header:
    'flex shrink-0 items-center gap-2 border-b border-gray-200 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-800',
  identity: 'min-w-0 flex-1',
  title: 'block truncate text-sm font-semibold text-gray-900 dark:text-white',
  subtitle: 'block truncate text-xs text-gray-500 dark:text-gray-400',
  headerActions: 'ml-auto flex shrink-0 items-center gap-1',
  columns: 'flex min-h-0 flex-1',
  columnsStacked: 'flex-col overflow-y-auto',
  column: 'relative flex min-w-0 flex-col',
  columnStacked: 'w-full shrink-0',
  columnBorderBottom: 'border-b border-gray-200 dark:border-gray-700',
  sideColumn: 'bg-gray-50 dark:bg-gray-900/40',
  centerColumn: 'bg-white shadow-theme-xs dark:bg-gray-800',
  centerBorder: 'border-x border-gray-200 dark:border-gray-700',
  centerBorderLeftActive: 'border-l-primary-500 dark:border-l-primary-400',
  centerBorderRightActive: 'border-r-primary-500 dark:border-r-primary-400',
  sideLabel:
    'px-3 pb-1 pt-3 text-[length:calc(var(--dcf-control-height)*5/18)] font-semibold uppercase tracking-[0.08em] ' +
    'text-gray-500 dark:text-gray-400',
  columnScroll: 'min-h-0 min-w-0 flex-1 overflow-auto p-3',
  centerScroll: 'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden',
  tabBar: 'flex shrink-0 items-center justify-between gap-2 border-b border-gray-200 px-3 dark:border-gray-700',
  tabList: 'flex min-w-0 items-center gap-1',
  tab:
    'inline-flex min-h-(--dcf-control-height) shrink-0 items-center justify-center border-b-2 px-2 ' +
    'text-[length:calc(var(--dcf-control-height)*7/18)] font-medium transition-colors ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 ' +
    'dark:focus-visible:outline-primary-300',
  tabActive: 'border-primary-500 text-primary-700 dark:border-primary-400 dark:text-primary-300',
  tabInactive: 'border-transparent text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white',
  tabActions: 'ml-auto flex shrink-0 items-center gap-1',
  centerBody: 'min-h-0 min-w-0 flex-1 overflow-auto',
  resizeHandle:
    'absolute inset-y-0 z-20 w-2 cursor-col-resize touch-none select-none bg-transparent outline-hidden ' +
    'focus-visible:outline-hidden',
  resizeHandleLeft: '-left-1',
  resizeHandleRight: '-right-1',
  dragHandle:
    'absolute left-1/2 -top-[calc(var(--dcf-control-height)*1/2)] z-30 flex h-[calc(var(--dcf-control-height)*1/2)] ' +
    'w-[calc(var(--dcf-control-height)*5/6)] -translate-x-1/2 cursor-grab touch-none select-none items-center ' +
    'justify-center gap-[2px] rounded-t-md border border-b-0 border-gray-200 bg-gray-50 text-gray-500 outline-hidden ' +
    'transition-colors hover:bg-gray-100 hover:text-gray-700 focus-visible:bg-primary-500/10 focus-visible:text-primary-700 ' +
    'active:cursor-grabbing dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 ' +
    'dark:hover:text-gray-200 dark:focus-visible:bg-primary-500/15 dark:focus-visible:text-primary-300',
  dragGrip: 'block h-[calc(var(--dcf-control-height)*1/4)] w-px rounded-full bg-current opacity-70',
  pane: 'grid min-w-0 grid-cols-1 gap-4 p-4',
  sectionTitle: 'm-0 text-sm font-semibold text-gray-900 dark:text-white',
  description: 'm-0 text-sm text-gray-500 dark:text-gray-400',
  issues: 'grid gap-2',
  facts: 'm-0 grid gap-0',
  factRow:
    'flex items-baseline justify-between gap-3 border-b border-gray-200 py-2 last:border-b-0 dark:border-gray-700',
  factTerm: 'text-xs font-medium text-gray-500 dark:text-gray-400',
  factValue: 'm-0 text-right text-sm text-gray-900 [overflow-wrap:anywhere] dark:text-white',
  stateWrap: 'grid h-full content-center justify-items-center gap-3 p-4 text-center',
  stateIcon: 'text-gray-500 dark:text-gray-400',
  stateTitle: 'm-0 text-sm font-medium text-gray-900 dark:text-white',
  stateHint: 'm-0 max-w-60 text-xs text-gray-500 dark:text-gray-400',
  stateAlert: 'grid w-full content-start gap-3',
  errorBar: 'shrink-0 px-3 pt-3',
  nested: 'grid min-w-0 gap-2 border-t border-gray-200 pt-3 dark:border-gray-700',
  nestedList: 'grid gap-0',
  nestedNode: 'grid gap-2 border-b border-gray-200 py-2 last:border-b-0 dark:border-gray-700',
  nestedToggle: 'flex w-full items-center gap-2 text-left',
  nestedIdentity: 'grid min-w-0 flex-1 gap-0.5',
  nestedTitle: 'block truncate text-sm font-medium text-gray-900 dark:text-white',
  nestedIo: 'grid min-w-0 grid-cols-1 gap-3 pl-4',
  nestedNote: 'm-0 text-xs text-gray-500 dark:text-gray-400',
  iconSize: 'calc(var(--dcf-control-height)*4/9)',
} as const satisfies IGraphNodeViewTheme;
