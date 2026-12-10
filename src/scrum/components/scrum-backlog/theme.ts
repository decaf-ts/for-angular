/** @module scrum/components/scrum-backlog/theme */

/** Tailwind slots rendered by the backlog. */
export interface IScrumBacklogTheme {
  readonly root: string;
  readonly card: string;
  readonly title: string;
  readonly assignment: string;
  readonly control: string;
}

/** Visual contract for the backlog cards and sprint assignment controls. */
export const scrumBacklogTheme = {
  root: 'dcf-scrum-backlog min-w-0',
  card: 'dcf-scrum-backlog__card flex min-w-0 flex-col gap-2',
  title: 'dcf-scrum-backlog__title break-words font-semibold leading-snug text-gray-900 dark:text-white',
  assignment: 'dcf-scrum-backlog__assignment min-w-0',
  control: 'dcf-scrum-backlog__control min-h-11 w-full',
} as const satisfies IScrumBacklogTheme;
