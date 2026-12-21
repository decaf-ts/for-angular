/**
 * @module kanban/components/kanban-board/theme
 * @description Tailwind class slots for the controlled Kanban board.
 * @summary Keeps layout, state surfaces, focus and responsive rules in one typed theme.
 */

/**
 * @description Class slots rendered by the Kanban board template.
 * @summary Names the board shell, its status surfaces and the accessible helper regions.
 * @property {string} root - Flex-column board shell with readable foreground colors and mobile height.
 * @property {string} board - Horizontally scrolling desktop columns, mobile stack and visible focus ring.
 * @property {string} emptyBoard - Empty board surface with a visible dashed boundary, readable text and forced-colors mapping.
 * @property {string} loading - Loading status surface, spinner spacing and forced-colors mapping.
 * @property {string} error - Error alert surface with high-contrast border, text and forced-colors mapping.
 * @property {string} retry - Named retry button box sized from `--dcf-control-height`, border, keyboard focus and forced-colors treatment.
 * @property {string} spinner - Decorative loading indicator with visible contrast, forced-colors and reduced-motion behavior.
 * @property {string} help - Keyboard instructions kept visually hidden (`sr-only`) while remaining the `aria-describedby` target, like upstream.
 * @property {string} live - Visually hidden polite live-region classes.
 * @interface IKanbanBoardTheme
 * @memberOf module:kanban/components/kanban-board/theme
 */
export interface IKanbanBoardTheme {
  readonly root: string;
  readonly board: string;
  readonly emptyBoard: string;
  readonly loading: string;
  readonly error: string;
  readonly retry: string;
  readonly spinner: string;
  readonly help: string;
  readonly live: string;
}

/**
 * @description Tailwind classes used by the Kanban board template.
 * @summary Supplies contrast-aware light and dark surfaces and a narrow-screen column stack.
 * @const kanbanBoardTheme
 * @type {IKanbanBoardTheme}
 * @memberOf module:kanban/components/kanban-board/theme
 */
export const kanbanBoardTheme = {
  root: 'dcf-kanban flex h-full min-w-0 flex-col gap-2 text-gray-900 dark:text-white max-[640px]:h-auto',
  board:
    'dcf-kanban-board flex min-h-48 min-w-0 flex-1 items-stretch gap-3 overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-pb-2 snap-x snap-proximity [-webkit-overflow-scrolling:touch] max-[640px]:h-auto max-[640px]:flex-col max-[640px]:overflow-x-visible max-[640px]:overflow-y-visible',
  emptyBoard:
    'dcf-kanban-state dcf-kanban-state-empty flex min-h-32 items-center justify-center rounded-lg border border-dashed border-gray-500 bg-gray-50 p-4 text-center text-sm text-gray-700 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-600 focus-visible:outline-offset-2 dark:border-gray-400 dark:bg-gray-800 dark:text-gray-200 dark:focus-visible:outline-primary-300 forced-colors:border-[CanvasText] forced-colors:text-[CanvasText] forced-colors:focus-visible:outline-[Highlight]',
  loading:
    'dcf-kanban-state-loading flex min-h-24 gap-2 p-4 text-center text-sm dcf-flex dcf-flex-middle dcf-flex-center',
  error:
    'dcf-kanban-state-error text-center min-h-24 dcf-flex dcf-flex-middle dcf-flex-center gap-3 rounded-lg border border-error-700 bg-white p-4 text-sm font-medium text-error-800 dark:border-error-400 dark:bg-gray-900 dark:text-error-300 forced-colors:border-[Mark] forced-colors:bg-[Mark] forced-colors:text-[MarkText]',
  retry:
    'dcf-kanban-retry inline-flex min-h-(--dcf-control-height) min-w-(--dcf-control-height) items-center justify-center rounded-md border border-current px-3 font-semibold focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-600 focus-visible:outline-offset-2 dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight] motion-reduce:transition-none',
  spinner: 'dcf-kanban__spinner shrink-0',
  help: 'dcf-kanban__help sr-only',
  live: 'dcf-kanban__live sr-only',
} as const satisfies IKanbanBoardTheme;
