/**
 * @module for-angular/graph/components/graph-node-inspection/theme
 * @description Theme class map and tab override of the node inspection dock panel.
 * @summary The inspection panel fills the renderer dock with the same n8n right-panel look as the
 * workflow dock: header row (icon, name, expand/run/close actions) closed by a hairline, kit
 * underline tabs (Parameters, Settings and Output left; Docs pushed right with its external-link
 * icon) and flat sections split by hairlines. Every colour utility carries its `dark:` counterpart;
 * sizes derive from `--dcf-control-height`.
 */

/**
 * @description Class map of the node inspection panel.
 * @summary Surfaces come from kit components (`ngx-decaf-card`, `ngx-decaf-badge`,
 * `ngx-decaf-alert`, `ngx-decaf-empty-state`, `ngx-decaf-button`); these slots only provide the
 * flat layout, hairlines and typography of the panel.
 * @property {string} root - Panel root filling the dock column.
 * @property {string} header - Header row with icon, identity and actions, closed by a hairline.
 * @property {string} identity - Two-line title block of the header.
 * @property {string} title - Node title line.
 * @property {string} subtitle - Node source class/kind/id caption.
 * @property {string} headerActions - Right-aligned header action group.
 * @property {string} tabsHost - Host sizing of the kit tab component inside the panel column.
 * @property {string} pane - One tab pane: single-column flat stack with roomy padding that never outgrows the dock.
 * @property {string} sectionTitle - Sentence-case section title.
 * @property {string} description - Secondary copy and notes.
 * @property {string} issues - Validation issue stack.
 * @property {string} facts - Facts definition list.
 * @property {string} factRow - One fact row split by a hairline.
 * @property {string} factTerm - Fact term.
 * @property {string} factValue - Fact value.
 * @property {string} ioSplit - Run input/output viewer stack.
 * @property {string} emptyWrap - Empty run-data block holding the kit empty state and retry action.
 * @property {string} nested - Loop body nodes section.
 * @property {string} nestedList - Nested node rows stack.
 * @property {string} nestedNode - One nested node card content block.
 * @property {string} nestedToggle - Full-width nested node toggle button content layout.
 * @property {string} nestedIdentity - Nested node title and caption stack.
 * @property {string} nestedTitle - Nested node title line.
 * @property {string} nestedIo - Expanded nested node run viewers stack.
 * @property {string} nestedNote - Derived-payload note under a nested node.
 * @property {string} footer - Footer row with status, actions and error alerts.
 * @property {string} footerControls - Footer action group.
 * @property {string} footerActions - Disable/delete action group.
 * @property {string} iconSize - Glyph size inside header/footer controls, a `--dcf-control-height` fraction.
 * @interface IGraphNodeInspectionTheme
 * @memberOf module:for-angular/graph/components/graph-node-inspection/theme
 */
export interface IGraphNodeInspectionTheme {
  readonly root: string;
  readonly header: string;
  readonly identity: string;
  readonly title: string;
  readonly subtitle: string;
  readonly headerActions: string;
  readonly tabsHost: string;
  readonly pane: string;
  readonly sectionTitle: string;
  readonly description: string;
  readonly issues: string;
  readonly facts: string;
  readonly factRow: string;
  readonly factTerm: string;
  readonly factValue: string;
  readonly ioSplit: string;
  readonly emptyWrap: string;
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
 * @description Tailwind class strings used by the node inspection panel.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link IGraphNodeInspectionTheme} is covered.
 * @const graphNodeInspectionTheme
 * @type {IGraphNodeInspectionTheme}
 * @memberOf module:for-angular/graph/components/graph-node-inspection/theme
 */
export const graphNodeInspectionTheme = {
  root: 'flex h-full min-h-0 flex-1 flex-col overflow-hidden',
  header:
    'flex shrink-0 items-center gap-2 border-b border-gray-200 px-3 py-2.5 dark:border-gray-700',
  identity: 'grid min-w-0 flex-1 gap-0.5',
  title: 'block truncate text-sm font-semibold text-gray-900 dark:text-white',
  subtitle: 'block truncate text-xs text-gray-500 dark:text-gray-400',
  headerActions: 'ml-auto flex shrink-0 items-center gap-1',
  tabsHost: 'min-h-0 flex flex-1 flex-col',
  pane: 'grid min-w-0 grid-cols-1 gap-4 p-4',
  sectionTitle: 'm-0 text-sm font-semibold text-gray-900 dark:text-white',
  description: 'm-0 text-sm text-gray-500 dark:text-gray-400',
  issues: 'grid gap-2',
  facts: 'm-0 grid gap-0',
  factRow:
    'flex items-baseline justify-between gap-3 border-b border-gray-200 py-2 last:border-b-0 dark:border-gray-700',
  factTerm: 'text-xs font-medium text-gray-500 dark:text-gray-400',
  factValue: 'm-0 text-right text-sm text-gray-900 [overflow-wrap:anywhere] dark:text-white',
  ioSplit: 'grid min-w-0 grid-cols-1 gap-4',
  emptyWrap: 'grid justify-items-start gap-3',
  nested: 'grid min-w-0 gap-3',
  nestedList: 'grid gap-0',
  nestedNode: 'grid gap-2 border-b border-gray-200 py-2 last:border-b-0 dark:border-gray-700',
  nestedToggle: 'flex w-full items-center gap-2 text-left',
  nestedIdentity: 'grid min-w-0 flex-1 gap-0.5',
  nestedTitle: 'block truncate text-sm font-medium text-gray-900 dark:text-white',
  nestedIo: 'grid min-w-0 grid-cols-1 gap-3 pl-4',
  nestedNote: 'm-0 text-xs text-gray-500 dark:text-gray-400',
  footer:
    'flex shrink-0 flex-wrap items-center gap-2 border-t border-gray-200 px-3 py-2.5 dark:border-gray-700',
  footerControls: 'flex flex-wrap items-center gap-2',
  footerActions: 'flex flex-wrap items-center gap-2',
  iconSize: 'calc(var(--dcf-control-height)*4/9)',
} as const satisfies IGraphNodeInspectionTheme;

/**
 * @description Theme override of the kit tab component used by the node inspection panel.
 * @summary Same underline treatment as the workflow dock: the last tab (Docs) is pushed right
 * with its external-link glyph trailing the label, the tab list wraps instead of scrolling
 * sideways in narrow docks, and the projected panel fills the column.
 * @const graphNodeInspectionTabsTheme
 * @memberOf module:for-angular/graph/components/graph-node-inspection/theme
 */
export const graphNodeInspectionTabsTheme = {
  root: (_position: string) => 'flex min-h-0 flex-1 flex-col',
  tabList: (_position: string, _mode: string) =>
    'flex flex-row flex-wrap items-center gap-0.5 border-b border-gray-200 ' +
    'text-center dark:border-gray-700',
  tab: (_position: string, _mode: string) =>
    'inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap border-b-2 px-1.5 py-2.5 text-sm font-medium ' +
    'transition-colors focus-visible:outline-none focus-visible:border-gray-900 last:ml-auto ' +
    'last:flex-row-reverse dark:focus-visible:border-white',
  active: (_position: string, _mode: string) =>
    'border-primary-500 text-primary-700 dark:border-primary-400 dark:text-primary-300',
  inactive: (_position: string, _mode: string) =>
    'border-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 ' +
    'dark:hover:bg-white/[0.04] dark:hover:text-white',
  disabled: 'cursor-not-allowed opacity-50',
  panel: 'min-w-0 min-h-0 flex-1 overflow-auto p-0 text-gray-900 empty:hidden dark:text-gray-100',
} as const;
