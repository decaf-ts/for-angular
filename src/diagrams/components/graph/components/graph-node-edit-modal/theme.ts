/**
 * @module diagrams/components/graph/components/graph-node-edit-modal/theme
 * @description Theme class map and types of the graph node edit modal.
 */

/**
 * @description Class map of the graph node edit modal.
 * @summary Every slot is a Tailwind utility string or a `--dcf-control-height` fraction. Light and
 * dark palettes are expressed through `dark:` utilities driven by `html.dcf-palette-dark`; the
 * component carries no stylesheet. The modal follows the n8n form look: plain surface, compact
 * top bar with Cancel/Save, small uppercase section captions, roomy labeled kit fields and
 * tinted status blocks for the degraded notice and code validation messages.
 * @property {string} content - Ionic content host painting the page surface token.
 * @property {string} header - Top bar inside the Ionic header (Cancel, title, Save).
 * @property {string} title - Modal title, truncated when long.
 * @property {string} body - Centered scroll body stacking the sections.
 * @property {string} section - One form section.
 * @property {string} heading - Small uppercase section caption.
 * @property {string} hint - Muted helper line under a section caption.
 * @property {string} degraded - Warning-tinted degraded-catalogue notice block.
 * @property {string} degradedTitle - Degraded notice caption.
 * @property {string} degradedBody - Degraded notice explanation line.
 * @property {string} settingsRow - Settings row hosting the disable switch.
 * @property {string} fields - Vertical stack of kit fields inside a section.
 * @property {string} timeoutField - Width host of the code timeout field.
 * @property {string} errors - Error-tinted code validation block.
 * @property {string} error - One code validation error line.
 * @property {string} warnings - Warning-tinted code validation block.
 * @property {string} warning - One code validation warning line.
 * @interface IGraphNodeEditModalTheme
 * @memberOf module:diagrams/components/graph/components/graph-node-edit-modal/theme
 */
export interface IGraphNodeEditModalTheme {
  readonly content: string;
  readonly header: string;
  readonly title: string;
  readonly body: string;
  readonly section: string;
  readonly heading: string;
  readonly hint: string;
  readonly degraded: string;
  readonly degradedTitle: string;
  readonly degradedBody: string;
  readonly settingsRow: string;
  readonly fields: string;
  readonly timeoutField: string;
  readonly errors: string;
  readonly error: string;
  readonly warnings: string;
  readonly warning: string;
}

/**
 * @description Tailwind class strings used by the graph node edit modal.
 * @const graphNodeEditModalTheme
 * @type {IGraphNodeEditModalTheme}
 * @memberOf module:diagrams/components/graph/components/graph-node-edit-modal/theme
 */
export const graphNodeEditModalTheme = {
  content: '[--background:var(--gx-surface-page)]',
  header:
    'flex min-h-[calc(var(--dcf-control-height)+0.75rem)] items-center justify-between gap-2 border-b ' +
    'border-gray-200 bg-white px-4 py-2 dark:border-gray-700 dark:bg-gray-900',
  title: 'min-w-0 flex-1 truncate text-center text-base font-semibold text-gray-900 dark:text-white',
  body: 'mx-auto flex w-full max-w-2xl flex-col gap-5 px-5 py-4',
  section: 'flex flex-col gap-2',
  heading: 'm-0 text-xs font-semibold uppercase tracking-[0.08em] text-gray-500 dark:text-gray-400',
  hint: 'm-0 text-xs leading-5 text-gray-500 dark:text-gray-400',
  degraded:
    'flex flex-col gap-1 rounded-xl border border-warning-300 bg-warning-50 px-3 py-2 text-warning-800 ' +
    'dark:border-warning-500/40 dark:bg-warning-500/15 dark:text-warning-300',
  degradedTitle: 'text-xs font-semibold uppercase tracking-[0.08em]',
  degradedBody: 'm-0 text-xs leading-5',
  settingsRow: 'flex items-center justify-between gap-3',
  fields: 'flex flex-col gap-3',
  timeoutField: 'max-w-56',
  errors:
    'flex flex-col gap-1 rounded-lg border border-error-300 bg-error-50 px-3 py-2 ' +
    'dark:border-error-500/40 dark:bg-error-500/15',
  error: 'text-xs font-semibold text-error-700 dark:text-error-400',
  warnings:
    'flex flex-col gap-1 rounded-lg border border-warning-300 bg-warning-50 px-3 py-2 ' +
    'dark:border-warning-500/40 dark:bg-warning-500/15',
  warning: 'text-xs font-semibold text-warning-800 dark:text-warning-300',
} as const satisfies IGraphNodeEditModalTheme;
