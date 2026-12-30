/**
 * @module for-angular/graph/components/graph-node-view/theme
 * @description Theme class map, layout constants and tab override of the three-column node view.
 * @summary The view fills its host with a small header (icon, title, kind, status badge), three
 * touching columns (input | node settings | output) split by one hairline each, and a footer with
 * the node actions. Every colour utility carries its `dark:` counterpart; sizes derive from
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
 * @summary Parameters, Settings and Docs; the output has its own column, so there is no Output tab.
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
 * @summary Surfaces come from kit components (`ngx-decaf-tab`, `ngx-decaf-badge`, `ngx-decaf-alert`,
 * `ngx-decaf-empty-state`, `ngx-decaf-button`, `ngx-decaf-icon`); these slots only provide the
 * column layout, the hairline borders, the resize handles and the typography.
 * @property {string} root - Root column filling the component host.
 * @property {string} header - Header row with icon, identity and status badge, closed by a hairline.
 * @property {string} identity - Two-line title block of the header.
 * @property {string} title - Node title line.
 * @property {string} subtitle - Node kind caption.
 * @property {string} columns - Row holding the touching columns side by side.
 * @property {string} columnsStacked - Stacked column layout used below the breakpoint.
 * @property {string} column - One column shell, positioned so its resize handles overhang the border.
 * @property {string} columnStacked - Stacked column width and shrink behavior.
 * @property {string} columnBorderRight - Single hairline separating a column from the next one side by side.
 * @property {string} columnBorderBottom - Single hairline separating stacked columns.
 * @property {string} columnScroll - Scrollable content area of a side column.
 * @property {string} centerScroll - Scrollable content area of the center column holding the tabs.
 * @property {string} tabsHost - Host sizing of the kit tab component inside the center column.
 * @property {string} resizeHandle - Vertical edge resize handle (focusable separator) centered on a column border.
 * @property {string} resizeHandleLeft - Left edge placement of an edge resize handle.
 * @property {string} resizeHandleRight - Right edge placement of an edge resize handle.
 * @property {string} dragHandle - Small grab pill at the top edge of the center column that moves the column.
 * @property {string} pane - One tab pane: single-column flat stack with roomy padding.
 * @property {string} sectionTitle - Sentence-case section title.
 * @property {string} description - Secondary copy and notes.
 * @property {string} issues - Validation issue stack.
 * @property {string} facts - Facts definition list.
 * @property {string} factRow - One fact row split by a hairline.
 * @property {string} factTerm - Fact term.
 * @property {string} factValue - Fact value.
 * @property {string} stateWrap - Centered run-state block holding an empty state or a failure alert.
 * @property {string} stateAlert - Failure alert block holding the alert and retry action.
 * @property {string} nested - Loop body nodes section under the output viewer.
 * @property {string} nestedList - Nested node rows stack.
 * @property {string} nestedNode - One nested node card content block.
 * @property {string} nestedToggle - Full-width nested node toggle button content layout.
 * @property {string} nestedIdentity - Nested node title and caption stack.
 * @property {string} nestedTitle - Nested node title line.
 * @property {string} nestedIo - Expanded nested node run viewers stack.
 * @property {string} nestedNote - Derived-payload note under a nested node.
 * @property {string} footer - Footer row with the node actions and error alerts.
 * @property {string} footerControls - Footer action group.
 * @property {string} footerActions - Disable/delete action group.
 * @property {string} iconSize - Glyph size inside header/footer controls, a `--dcf-control-height` fraction.
 * @interface IGraphNodeViewTheme
 * @memberOf module:for-angular/graph/components/graph-node-view/theme
 */
export interface IGraphNodeViewTheme {
  readonly root: string;
  readonly header: string;
  readonly identity: string;
  readonly title: string;
  readonly subtitle: string;
  readonly columns: string;
  readonly columnsStacked: string;
  readonly column: string;
  readonly columnStacked: string;
  readonly columnBorderRight: string;
  readonly columnBorderBottom: string;
  readonly columnScroll: string;
  readonly centerScroll: string;
  readonly tabsHost: string;
  readonly resizeHandle: string;
  readonly resizeHandleLeft: string;
  readonly resizeHandleRight: string;
  readonly dragHandle: string;
  readonly pane: string;
  readonly sectionTitle: string;
  readonly description: string;
  readonly issues: string;
  readonly facts: string;
  readonly factRow: string;
  readonly factTerm: string;
  readonly factValue: string;
  readonly stateWrap: string;
  readonly stateAlert: string;
  readonly nested: string;
  readonly nestedList: string;
  readonly nestedNode: string;
  readonly nestedToggle: string;
  readonly nestedIdentity: string;
  readonly nestedTitle: string;
  readonly nestedIo: string;
  readonly nestedNote: string;
  readonly footer: string;
  readonly footerControls: string;
  readonly footerActions: string;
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
  root: 'flex h-full min-h-0 w-full flex-col overflow-hidden bg-white dark:bg-gray-900',
  header: 'flex shrink-0 items-center gap-2 border-b border-gray-200 px-3 py-2.5 dark:border-gray-700',
  identity: 'grid min-w-0 flex-1 gap-0.5',
  title: 'block truncate text-sm font-semibold text-gray-900 dark:text-white',
  subtitle: 'block truncate text-xs text-gray-500 dark:text-gray-400',
  columns: 'flex min-h-0 flex-1',
  columnsStacked: 'flex-col overflow-y-auto',
  column: 'relative flex min-w-0 flex-col',
  columnStacked: 'w-full shrink-0',
  columnBorderRight: 'border-r border-gray-200 dark:border-gray-700',
  columnBorderBottom: 'border-b border-gray-200 dark:border-gray-700',
  columnScroll: 'min-h-0 min-w-0 flex-1 overflow-auto p-3',
  centerScroll: 'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden',
  tabsHost: 'min-h-0 flex flex-1 flex-col',
  resizeHandle:
    'absolute inset-y-0 z-20 w-2 cursor-col-resize touch-none select-none bg-transparent outline-hidden transition-colors ' +
    'hover:bg-primary-500/30 focus-visible:bg-primary-500/40 dark:hover:bg-primary-400/30 dark:focus-visible:bg-primary-400/40',
  resizeHandleLeft: '-left-1',
  resizeHandleRight: '-right-1',
  dragHandle:
    'absolute left-1/2 top-0 z-30 h-[calc(var(--dcf-control-height)*1/9)] w-[calc(var(--dcf-control-height)*5/18)] ' +
    '-translate-x-1/2 cursor-grab touch-none select-none rounded-b-full bg-gray-300 outline-hidden transition-colors ' +
    'hover:bg-primary-500/60 focus-visible:bg-primary-500/70 active:cursor-grabbing dark:bg-gray-600 dark:hover:bg-primary-400/60',
  pane: 'grid min-w-0 grid-cols-1 gap-4 p-4',
  sectionTitle: 'm-0 text-sm font-semibold text-gray-900 dark:text-white',
  description: 'm-0 text-sm text-gray-500 dark:text-gray-400',
  issues: 'grid gap-2',
  facts: 'm-0 grid gap-0',
  factRow:
    'flex items-baseline justify-between gap-3 border-b border-gray-200 py-2 last:border-b-0 dark:border-gray-700',
  factTerm: 'text-xs font-medium text-gray-500 dark:text-gray-400',
  factValue: 'm-0 text-right text-sm text-gray-900 [overflow-wrap:anywhere] dark:text-white',
  stateWrap: 'grid h-full content-center justify-items-center gap-3 p-3',
  stateAlert: 'grid w-full content-start gap-3',
  nested: 'grid min-w-0 gap-3 pt-3',
  nestedList: 'grid gap-0',
  nestedNode: 'grid gap-2 border-b border-gray-200 py-2 last:border-b-0 dark:border-gray-700',
  nestedToggle: 'flex w-full items-center gap-2 text-left',
  nestedIdentity: 'grid min-w-0 flex-1 gap-0.5',
  nestedTitle: 'block truncate text-sm font-medium text-gray-900 dark:text-white',
  nestedIo: 'grid min-w-0 grid-cols-1 gap-3 pl-4',
  nestedNote: 'm-0 text-xs text-gray-500 dark:text-gray-400',
  footer: 'flex shrink-0 flex-wrap items-center gap-2 border-t border-gray-200 px-3 py-2.5 dark:border-gray-700',
  footerControls: 'flex flex-wrap items-center gap-2',
  footerActions: 'ml-auto flex flex-wrap items-center gap-2',
  iconSize: 'calc(var(--dcf-control-height)*4/9)',
} as const satisfies IGraphNodeViewTheme;

/**
 * @description Theme override of the kit tab component used by the node view center column.
 * @summary Same underline treatment as the node inspection dock: the tab list wraps instead of
 * scrolling sideways in narrow columns and the projected pane fills the column.
 * @const graphNodeViewTabsTheme
 * @memberOf module:for-angular/graph/components/graph-node-view/theme
 */
export const graphNodeViewTabsTheme = {
  root: (_position: string) => 'flex min-h-0 flex-1 flex-col',
  tabList: (_position: string, _mode: string) =>
    'flex flex-row flex-wrap items-center gap-0.5 border-b border-gray-200 ' + 'text-center dark:border-gray-700',
  tab: (_position: string, _mode: string) =>
    'inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap border-b-2 px-1.5 py-2.5 text-sm font-medium ' +
    'transition-colors focus-visible:outline-none focus-visible:border-gray-900 ' +
    'dark:focus-visible:border-white',
  active: (_position: string, _mode: string) =>
    'border-primary-500 text-primary-700 dark:border-primary-400 dark:text-primary-300',
  inactive: (_position: string, _mode: string) =>
    'border-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 ' +
    'dark:hover:bg-white/[0.04] dark:hover:text-white',
  disabled: 'cursor-not-allowed opacity-50',
  panel: 'min-w-0 min-h-0 flex-1 overflow-auto p-0 text-gray-900 empty:hidden dark:text-gray-100',
} as const;
