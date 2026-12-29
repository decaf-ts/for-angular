/**
 * @module diagrams/components/graph/components/graph-condition-editor/theme
 * @description Theme class map and types of the graph condition editor.
 */

/**
 * @description Class map of the graph condition editor.
 * @summary Every slot is a Tailwind utility string or a `--dcf-control-height` fraction. Light and
 * dark palettes are expressed through `dark:` utilities driven by `html.dcf-palette-dark`; the
 * component carries no stylesheet. The mode switch is an underline tab row (n8n form look), the
 * graphical row is a compact set of small labeled kit fields, and code mode stacks the editor,
 * a preview block and an error line.
 * @property {string} root - Editor root stacking the toolbar and the active mode body.
 * @property {string} toolbar - Top row holding the mode tabs and the port delegation toggle.
 * @property {string} tabs - Underline tab list (two `role="tab"` buttons).
 * @property {string} tab - Shared tab button geometry and focus ring.
 * @property {string} tabActive - Selected tab: primary underline and text.
 * @property {string} tabInactive - Idle tab: transparent underline and muted text.
 * @property {string} graphical - Graphical mode row: small labeled fields that wrap on narrow widths.
 * @property {string} propertyField - Property field basis.
 * @property {string} opField - Operator field basis.
 * @property {string} valueField - Value field basis.
 * @property {string} summary - JavaScript preview line below the graphical row.
 * @property {string} code - Code mode stack holding the editor and its preview block.
 * @property {string} formula - Rounded host of the code editor.
 * @property {string} composite - Composite condition summary card.
 * @property {string} compositeTitle - Composite condition caption.
 * @property {string} compositeBody - Pretty-printed JSON of the composite condition.
 * @property {string} compositeHint - Hint explaining how to edit a composite condition.
 * @property {string} portText - Delegated-port notice replacing the editor body.
 * @property {string} preview - Code preview block.
 * @property {string} previewHead - Preview header row with caption and Run button.
 * @property {string} previewLabel - Preview caption.
 * @property {string} previewValue - Preview result line.
 * @property {string} previewValueError - Preview error result colour.
 * @property {string} previewHint - Preview prompt shown before running.
 * @property {string} error - Mode-switch validation alert line.
 * @interface IGraphConditionEditorTheme
 * @memberOf module:diagrams/components/graph/components/graph-condition-editor/theme
 */
export interface IGraphConditionEditorTheme {
  readonly root: string;
  readonly toolbar: string;
  readonly tabs: string;
  readonly tab: string;
  readonly tabActive: string;
  readonly tabInactive: string;
  readonly graphical: string;
  readonly propertyField: string;
  readonly opField: string;
  readonly valueField: string;
  readonly summary: string;
  readonly code: string;
  readonly formula: string;
  readonly composite: string;
  readonly compositeTitle: string;
  readonly compositeBody: string;
  readonly compositeHint: string;
  readonly portText: string;
  readonly preview: string;
  readonly previewHead: string;
  readonly previewLabel: string;
  readonly previewValue: string;
  readonly previewValueError: string;
  readonly previewHint: string;
  readonly error: string;
}

/**
 * @description Tailwind class strings used by the graph condition editor.
 * @const graphConditionEditorTheme
 * @type {IGraphConditionEditorTheme}
 * @memberOf module:diagrams/components/graph/components/graph-condition-editor/theme
 */
export const graphConditionEditorTheme = {
  root: 'relative flex flex-col gap-2',
  toolbar: 'flex flex-wrap items-center justify-between gap-2',
  tabs: 'inline-flex items-center gap-1 border-b border-gray-200 dark:border-gray-700',
  tab:
    'inline-flex min-h-(--dcf-control-height) items-center border-b-2 px-3 text-[length:calc(var(--dcf-control-height)*7/18)] ' +
    'font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ' +
    'focus-visible:outline-primary-500 dark:focus-visible:outline-primary-300',
  tabActive: 'border-primary-500 text-primary-700 dark:border-primary-400 dark:text-primary-300',
  tabInactive:
    'border-transparent text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white',
  graphical: 'flex flex-wrap items-start gap-2',
  propertyField: 'min-w-32 grow basis-40',
  opField: 'min-w-36 shrink-0 grow-0 basis-44',
  valueField: 'min-w-28 grow basis-32',
  summary:
    'block overflow-x-auto rounded-lg bg-gray-50 px-2 py-1 font-mono text-xs text-gray-500 ' +
    'dark:bg-white/[0.04] dark:text-gray-400',
  code: 'flex flex-col gap-2',
  formula: 'overflow-hidden rounded-lg',
  composite:
    'flex flex-col gap-2 rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-white/[0.03]',
  compositeTitle:
    'text-xs font-semibold uppercase tracking-[0.08em] text-gray-500 dark:text-gray-400',
  compositeBody:
    'm-0 max-h-40 overflow-auto rounded-md bg-white p-2 font-mono text-xs text-gray-900 ' +
    'dark:bg-gray-900 dark:text-gray-100',
  compositeHint: 'text-xs text-gray-500 dark:text-gray-400',
  portText:
    'm-0 rounded-lg bg-primary-50 px-3 py-2 text-xs text-primary-700 ' +
    'dark:bg-primary-500/15 dark:text-primary-300',
  preview: 'flex flex-col gap-1 rounded-lg border border-gray-200 bg-gray-50 px-2 py-1.5 dark:border-gray-700 dark:bg-white/[0.03]',
  previewHead: 'flex items-center justify-between gap-2',
  previewLabel:
    'text-xs font-semibold uppercase tracking-[0.08em] text-gray-500 dark:text-gray-400',
  previewValue:
    'block overflow-hidden text-ellipsis whitespace-nowrap font-mono text-xs text-gray-900 ' +
    'dark:text-gray-100',
  previewValueError: 'text-error-600 dark:text-error-400',
  previewHint: 'text-xs text-gray-500 dark:text-gray-400',
  error: 'm-0 text-xs text-error-600 dark:text-error-400',
} as const satisfies IGraphConditionEditorTheme;
