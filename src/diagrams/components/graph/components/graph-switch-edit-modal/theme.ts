/**
 * @module diagrams/components/graph/components/graph-switch-edit-modal/theme
 * @description Theme class map and types of the graph switch edit modal.
 */

/**
 * @description Class map of the graph switch edit modal.
 * @summary Every slot is a Tailwind utility string or a `--dcf-control-height` fraction. Light and
 * dark palettes are expressed through `dark:` utilities driven by `html.dcf-palette-dark`; the
 * component carries no stylesheet. The modal follows the n8n form look: a plain surface, a
 * compact top bar with Cancel/Save, small section captions, roomy case cards and a dashed drop
 * marker between reordered cases.
 * @property {string} content - Ionic content host painting the page surface token.
 * @property {string} header - Top bar inside the Ionic header (Cancel, title, Save).
 * @property {string} title - Modal title, truncated when long.
 * @property {string} body - Centered scroll body stacking the sections.
 * @property {string} section - One form section.
 * @property {string} sectionHeader - Section caption row with its trailing Add action.
 * @property {string} heading - Small uppercase section caption.
 * @property {string} case - One switch case card.
 * @property {string} caseDragging - Reduced opacity while a case is being dragged.
 * @property {string} caseControls - Left rail with the drag handle and remove action.
 * @property {string} caseMain - Case content column (label row and condition editor).
 * @property {string} caseLabelRow - Case label input and output-port badge row.
 * @property {string} caseLabel - Width host of the case label input.
 * @property {string} portBadge - Output-port badge chip.
 * @property {string} portBadgeDefault - Default-port badge chip (warning palette).
 * @property {string} dropPlaceholder - Dashed drop marker shown between cases while dragging.
 * @property {string} empty - Empty-state line when the switch has no cases yet.
 * @property {string} defaultSection - Default-port row: switch, badge and explanation.
 * @property {string} defaultLabel - Caption explaining the default-port fallback.
 * @property {string} iconSize - Glyph size inside the round case action buttons.
 * @interface IGraphSwitchEditModalTheme
 * @memberOf module:diagrams/components/graph/components/graph-switch-edit-modal/theme
 */
export interface IGraphSwitchEditModalTheme {
  readonly content: string;
  readonly header: string;
  readonly title: string;
  readonly body: string;
  readonly section: string;
  readonly sectionHeader: string;
  readonly heading: string;
  readonly case: string;
  readonly caseDragging: string;
  readonly caseControls: string;
  readonly caseMain: string;
  readonly caseLabelRow: string;
  readonly caseLabel: string;
  readonly portBadge: string;
  readonly portBadgeDefault: string;
  readonly dropPlaceholder: string;
  readonly empty: string;
  readonly defaultSection: string;
  readonly defaultLabel: string;
  readonly iconSize: string;
}

/**
 * @description Tailwind class strings used by the graph switch edit modal.
 * @const graphSwitchEditModalTheme
 * @type {IGraphSwitchEditModalTheme}
 * @memberOf module:diagrams/components/graph/components/graph-switch-edit-modal/theme
 */
export const graphSwitchEditModalTheme = {
  content: '[--background:var(--gx-surface-page)]',
  header:
    'flex min-h-[calc(var(--dcf-control-height)+0.75rem)] items-center justify-between gap-2 border-b ' +
    'border-gray-200 bg-white px-4 py-2 dark:border-gray-700 dark:bg-gray-900',
  title: 'min-w-0 flex-1 truncate text-center text-base font-semibold text-gray-900 dark:text-white',
  body: 'mx-auto flex w-full max-w-2xl flex-col gap-4 px-5 py-4',
  section: 'flex flex-col gap-2',
  sectionHeader: 'flex items-center justify-between gap-2',
  heading: 'm-0 text-xs font-semibold uppercase tracking-[0.08em] text-gray-500 dark:text-gray-400',
  case:
    'flex items-start gap-2 rounded-xl border border-gray-200 bg-white p-3 shadow-theme-xs ' +
    'dark:border-gray-700 dark:bg-gray-900',
  caseDragging: 'opacity-50',
  caseControls: 'flex shrink-0 flex-col items-center gap-1',
  caseMain: 'flex min-w-0 flex-1 flex-col gap-2',
  caseLabelRow: 'flex items-center gap-2',
  caseLabel: 'min-w-0 flex-1',
  portBadge:
    'inline-flex shrink-0 items-center rounded-md border border-primary-200 bg-primary-50 px-2 py-0.5 ' +
    'font-mono text-xs font-semibold text-primary-700 dark:border-primary-500/40 dark:bg-primary-500/15 ' +
    'dark:text-primary-300',
  portBadgeDefault:
    'inline-flex shrink-0 items-center rounded-md border border-warning-300 bg-warning-50 px-2 py-0.5 ' +
    'font-mono text-xs font-semibold text-warning-800 dark:border-warning-500/40 dark:bg-warning-500/15 ' +
    'dark:text-warning-300',
  dropPlaceholder:
    'my-1 h-2 rounded-md border-2 border-dashed border-primary-400 bg-primary-50/60 ' +
    'dark:border-primary-400 dark:bg-primary-500/10',
  empty: 'm-0 py-6 text-center text-xs text-gray-500 dark:text-gray-400',
  defaultSection:
    'flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 ' +
    'dark:border-gray-700 dark:bg-white/[0.03]',
  defaultLabel: 'text-xs text-gray-500 dark:text-gray-400',
  iconSize: 'calc(var(--dcf-control-height)*5/9)',
} as const satisfies IGraphSwitchEditModalTheme;
