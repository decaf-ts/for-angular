/** @module agent/components/chat-artifact-version-footer/theme */

export interface IChatArtifactVersionFooterTheme {
  readonly root: string;
  readonly button: string;
  readonly icon: string;
  readonly status: string;
  readonly count: string;
  readonly label: string;
}

export const chatArtifactVersionFooterTheme = {
  root: 'dcf-agent-artifact-version-footer flex min-w-0 items-center justify-between gap-2 border-t border-gray-200 bg-white px-2 py-1.5 text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 forced-colors:border-[CanvasText] forced-colors:bg-[Canvas] forced-colors:text-[CanvasText]',
  button:
    'dcf-agent-artifact-version-footer__button dcf-touch-target inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded border border-transparent px-2 text-sm font-medium text-gray-700 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-primary-600 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-200 dark:hover:bg-gray-800 dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight] motion-reduce:transition-none',
  icon: 'dcf-agent-artifact-version-footer__icon h-4 w-4 shrink-0',
  status: 'dcf-agent-artifact-version-footer__status flex min-w-0 flex-col items-center text-xs',
  count: 'dcf-agent-artifact-version-footer__count font-medium tabular-nums',
  label: 'dcf-agent-artifact-version-footer__label max-w-full truncate text-gray-500 dark:text-gray-400',
} as const satisfies IChatArtifactVersionFooterTheme;
