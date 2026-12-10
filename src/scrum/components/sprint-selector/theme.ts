/** @module scrum/components/sprint-selector/theme */

/** Tailwind slots rendered by the sprint selector. */
export interface ISprintSelectorTheme {
  readonly root: string;
  readonly status: string;
  readonly control: string;
}

/** Visual contract for the compact, wrapping sprint selector. */
export const sprintSelectorTheme = {
  root: 'dcf-sprint-selector flex min-w-0 flex-wrap items-center gap-2',
  status: 'dcf-sprint-selector__status text-sm text-gray-700 dark:text-gray-300',
  control: 'dcf-sprint-selector__control min-h-11 min-w-48',
} as const satisfies ISprintSelectorTheme;
