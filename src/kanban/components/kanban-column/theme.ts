/**
 * @module kanban/components/kanban-column/theme
 * @description Tailwind class slots for a Kanban column.
 * @summary Defines the column surface, list, WIP and empty states.
 */

/**
 * @description Class slots rendered by the Kanban column template.
 * @summary Names the column surface, count variants, drop target and empty state.
 * @property {string} root - Column shell with responsive width, palette surface, visible border and forced-colors mapping.
 * @property {string} header - Header row with its own contrast-aware surface, divider and forced-colors mapping.
 * @property {string} title - Column heading typography and foreground color.
 * @property {string} count - Extra classes of the count `ngx-decaf-badge` (shrink behavior and numeric typography); the badge owns shape, size and the light or warning colors.
 * @property {string} dropzone - Scrollable card list, drag feedback, focus-reduced transitions and receiving outline.
 * @property {string} dropzoneEmpty - Empty dropzone alignment; keeps the drop list laid out and droppable.
 * @property {string} overLimit - Non-color over-limit outline with palette-specific contrast.
 * @property {string} readOnly - Read-only visual cue independent of the column surface colors.
 * @property {string} empty - Empty-column boundary, readable helper text and forced-colors mapping.
 * @interface IKanbanColumnTheme
 * @memberOf module:kanban/components/kanban-column/theme
 */
export interface IKanbanColumnTheme {
  readonly root: string;
  readonly header: string;
  readonly title: string;
  readonly count: string;
  readonly dropzone: string;
  readonly dropzoneEmpty: string;
  readonly overLimit: string;
  readonly readOnly: string;
  readonly empty: string;
}

/**
 * @description Tailwind classes used by the Kanban column template.
 * @summary Keeps over-limit and read-only indicators separate from the base surface properties.
 * @const kanbanColumnTheme
 * @type {IKanbanColumnTheme}
 * @memberOf module:kanban/components/kanban-column/theme
 */
export const kanbanColumnTheme = {
  root: 'dcf-kanban-column flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-white dark:bg-gray-900 max-[640px]:h-auto max-[640px]:w-full max-[640px]:max-w-none max-[640px]:basis-auto forced-colors:border-[CanvasText] forced-colors:bg-[Canvas] forced-colors:text-[CanvasText]',
  header:
    'dcf-kanban-column-header mb-0 flex items-center justify-between gap-2 border-b border-gray-100 px-3 py-3 dark:border-gray-700 forced-colors:border-b-[CanvasText] forced-colors:bg-[Canvas] forced-colors:text-[CanvasText]',
  title:
    'dcf-kanban-column-title m-0 min-w-0 text-base font-bold leading-5 tracking-tight text-gray-900 dark:text-white',
  count: 'dcf-kanban-column-count shrink-0 font-semibold tabular-nums',
  dropzone:
    'dcf-kanban-column-dropzone mt-0 bg-gray-50 dark:bg-gray-800 flex min-h-16 min-w-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain p-3 transition-colors duration-150 motion-reduce:transition-none [&.cdk-drop-list-dragging]:bg-gray-100 dark:[&.cdk-drop-list-dragging]:bg-white/5 [&.cdk-drop-list-receiving]:outline [&.cdk-drop-list-receiving]:outline-2 [&.cdk-drop-list-receiving]:outline-offset-2 [&.cdk-drop-list-receiving]:outline-primary-600 dark:[&.cdk-drop-list-receiving]:outline-primary-300 forced-colors:[&.cdk-drop-list-receiving]:outline-[Highlight]',
  dropzoneEmpty: 'justify-center',
  overLimit:
    'dcf-kanban-column--over-limit outline outline-2 outline-offset-1 outline-warning-700 dark:outline-warning-300 forced-colors:outline-[Mark]',
  readOnly: 'dcf-kanban-column--readonly opacity-95',
  empty:
    'dcf-kanban-column-empty m-0 rounded-md border border-dashed border-gray-200 px-3 py-4 text-center text-sm font-normal text-gray-500 dark:border-gray-700 dark:text-gray-400 forced-colors:border-[CanvasText] forced-colors:text-[CanvasText]',
} as const satisfies IKanbanColumnTheme;
