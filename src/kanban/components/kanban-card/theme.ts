/**
 * @module kanban/components/kanban-card/theme
 * @description Tailwind class slots for a Kanban card.
 * @summary Keeps each card state mutually exclusive for border, background and text colors.
 */

/** @description Move actions a card can request from the board. */
export type KanbanMoveAction = 'up' | 'down' | 'previous' | 'next';

/**
 * @description Class slots rendered by the Kanban card template.
 * @summary Defines mutually exclusive card surfaces, content slots and accessible move controls.
 * @property {string} root - Card geometry, 64px minimum height, focus ring and reduced-motion behavior.
 * @property {string} defaultState - Default card border, background, readable foreground and forced-colors pair.
 * @property {string} selected - Selected card border, background and foreground pair with forced-colors support.
 * @property {string} grabbed - Keyboard-grabbed card border, background and foreground pair with forced-colors support.
 * @property {string} readOnly - Read-only card surface, pointer cue and forced-colors treatment.
 * @property {string} disabled - Disabled card surface, dashed boundary and non-color disabled cue.
 * @property {string} body - Flexible card content area that wraps long task titles.
 * @property {string} title - Task title display typography.
 * @property {string} handle - Decorative drag handle area with a visible, contrast-aware glyph color.
 * @property {string} dragPreview - Drag clone surface, shadow and forced-colors treatment.
 * @property {string} moveActions - Positioned move controls with a 24px target and focus-safe layout.
 * @property {Record<KanbanMoveAction, string>} moveIcons - Icon name of each move button.
 * @interface IKanbanCardTheme
 * @memberOf module:kanban/components/kanban-card/theme
 */
export interface IKanbanCardTheme {
  readonly root: string;
  readonly defaultState: string;
  readonly selected: string;
  readonly grabbed: string;
  readonly readOnly: string;
  readonly disabled: string;
  readonly body: string;
  readonly title: string;
  readonly handle: string;
  readonly dragPreview: string;
  readonly moveActions: string;
  readonly moveIcons: Readonly<Record<KanbanMoveAction, string>>;
}

/**
 * @description Tailwind classes used by the Kanban card template.
 * @summary Each visual state supplies one border, background and text color utility set.
 * @const kanbanCardTheme
 * @type {IKanbanCardTheme}
 * @memberOf module:kanban/components/kanban-card/theme
 */
export const kanbanCardTheme = {
  root:
    'dcf-kanban-card group relative flex min-h-16 min-w-0 items-center gap-2 rounded-lg p-3 pl-7 shadow-theme-sm outline-none transition-[border-color,background-color,box-shadow,transform] duration-150 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-600 focus-visible:outline-offset-2 dark:focus-visible:outline-primary-300 motion-reduce:transition-none forced-colors:focus-visible:outline-[Highlight]',
  defaultState:
    'dcf-kanban-card--default border border-gray-300 bg-white text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-white forced-colors:border-[CanvasText] forced-colors:bg-[Canvas] forced-colors:text-[CanvasText]',
  selected:
    'dcf-kanban-card--selected border-2 border-primary-700 bg-primary-50 text-gray-950 shadow-sm dark:border-primary-300 dark:bg-primary-950 dark:text-white forced-colors:border-[Highlight] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]',
  grabbed:
    'dcf-kanban-card--grabbed border-2 border-secondary-light-700 bg-secondary-light-50 text-gray-950 shadow-md dark:border-secondary-light-300 dark:bg-secondary-light-950 dark:text-white forced-colors:border-[Highlight] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]',
  readOnly:
    'dcf-kanban-card--readonly border border-gray-500 bg-gray-100 text-gray-900 dark:border-gray-400 dark:bg-gray-800 dark:text-white cursor-default forced-colors:border-[CanvasText] forced-colors:bg-[Canvas] forced-colors:text-[CanvasText]',
  disabled:
    'dcf-kanban-card--disabled border border-dashed border-gray-500 bg-gray-100 text-gray-700 dark:border-gray-400 dark:bg-gray-800 dark:text-gray-200 cursor-not-allowed forced-colors:border-[GrayText] forced-colors:text-[GrayText]',
  body: 'dcf-kanban-card__body min-w-0 flex-1 break-words',
  title: 'dcf-kanban-card__title block font-semibold leading-5',
  handle: 'dcf-kanban-card__handle absolute inset-y-0 left-0 flex w-7 items-center justify-center text-gray-600 dark:text-gray-300 cursor-grab active:cursor-grabbing',
  dragPreview:
    'dcf-kanban-drag-preview border border-primary-700 bg-white text-gray-900 shadow-lg dark:border-primary-300 dark:bg-gray-900 dark:text-white forced-colors:border-[Highlight] forced-colors:bg-[Canvas] forced-colors:text-[CanvasText]',
  moveActions:
    'dcf-kanban-card__move-actions absolute right-1 top-1 z-10 flex items-center rounded-md bg-white/90 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 dark:bg-gray-900/90 motion-reduce:transition-none [@media(hover:none)]:opacity-100',
  moveIcons: { up: 'arrow-up', down: 'arrow-down', previous: 'arrow-left', next: 'arrow-right' },
} as const satisfies IKanbanCardTheme;

