/** @module scrum/components/scrum-sprint-board/theme */

/** Tailwind slots rendered by the sprint board. */
export interface IScrumSprintBoardTheme {
  readonly root: string;
  readonly title: string;
}

/** Visual contract for the task summaries rendered by the sprint board. */
export const scrumSprintBoardTheme = {
  root: 'dcf-scrum-sprint-board min-w-0',
  title: 'dcf-scrum-sprint-board__title break-words font-semibold leading-snug text-gray-900 dark:text-white',
} as const satisfies IScrumSprintBoardTheme;
