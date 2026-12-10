/** Class hooks copied from the storyboard feature page's playground and status panels. */
export const appStoryboardDemoTheme = {
  grid: 'grid gap-4 min-[901px]:grid-cols-[minmax(0,2fr)_minmax(240px,1fr)]',
  playground: 'rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-white/[0.03]',
  status:
    'flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-white/[0.03]',
  title: 'mb-2 text-sm font-bold text-gray-900 dark:text-white',
  intro: 'mb-4 text-sm text-gray-500 dark:text-gray-400',
  nameWrap: 'mb-3',
  confirmed: 'mt-3 rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-900 dark:bg-gray-900 dark:text-white',
  statusLabel: 'mb-1 text-xs font-bold uppercase text-gray-500 dark:text-gray-400',
  statusValue: 'text-base font-semibold text-gray-900 dark:text-white',
  eventValue: 'break-words text-sm text-gray-500 dark:text-gray-400',
} as const;
