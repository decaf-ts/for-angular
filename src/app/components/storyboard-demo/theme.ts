/** Class hooks for the storyboard status panel. */
export const appStoryboardDemoTheme = {
  grid: 'grid gap-4',
  status:
    'flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-white/[0.03]',
  confirmed: 'rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-900 dark:bg-gray-900 dark:text-white',
  statusLabel: 'mb-1 text-xs font-bold uppercase text-gray-500 dark:text-gray-400',
  statusValue: 'text-base font-semibold text-gray-900 dark:text-white',
  eventValue: 'break-words text-sm text-gray-500 dark:text-gray-400',
} as const;
