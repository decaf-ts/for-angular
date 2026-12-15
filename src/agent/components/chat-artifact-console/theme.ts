/** @module agent/components/chat-artifact-console/theme */
import type { AgentChatConsoleLevel } from '../../types';

export interface IChatArtifactConsoleTheme {
  readonly root: string;
  readonly handle: string;
  readonly grip: string;
  readonly header: string;
  readonly title: string;
  readonly count: string;
  readonly clear: string;
  readonly body: string;
  readonly row: string;
  readonly level: string;
  readonly time: string;
  readonly text: string;
  readonly empty: string;
  readonly levelState: Readonly<Record<AgentChatConsoleLevel, string>>;
}

export const chatArtifactConsoleTheme = {
  root: 'dcf-agent-artifact-console flex min-h-12 min-w-0 flex-col overflow-hidden rounded-xl border border-gray-700 bg-gray-950 text-gray-100 dark:border-gray-600 dark:bg-black dark:text-gray-100 forced-colors:border-[CanvasText] forced-colors:bg-[Canvas] forced-colors:text-[CanvasText]',
  handle:
    'dcf-agent-artifact-console__handle flex min-h-6 shrink-0 cursor-ns-resize touch-none items-center justify-center border-b border-gray-700 bg-gray-800 focus-visible:outline-2 focus-visible:outline-primary-400 focus-visible:outline-offset-[-2px] dark:border-gray-600 dark:bg-gray-900 forced-colors:border-[CanvasText] forced-colors:bg-[Canvas] forced-colors:focus-visible:outline-[Highlight]',
  grip: 'dcf-agent-artifact-console__grip h-1 w-8 rounded-full bg-gray-400 dark:bg-gray-500 forced-colors:bg-[CanvasText]',
  header:
    'dcf-agent-artifact-console__header flex min-h-9 min-w-0 items-center gap-2 border-b border-gray-700 bg-gray-800 px-2 text-xs text-gray-200 dark:border-gray-600 dark:bg-gray-900 forced-colors:border-[CanvasText] forced-colors:bg-[Canvas] forced-colors:text-[CanvasText]',
  title: 'dcf-agent-artifact-console__title font-semibold',
  count: 'dcf-agent-artifact-console__count font-mono text-[0.68rem] text-gray-400',
  clear:
    'dcf-agent-artifact-console__clear dcf-touch-target ml-auto inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-md border border-gray-600 bg-transparent px-2 text-xs text-gray-200 hover:bg-gray-700 focus-visible:outline-2 focus-visible:outline-primary-400 focus-visible:outline-offset-2 dark:border-gray-500 dark:text-gray-100 dark:hover:bg-gray-800 forced-colors:border-[CanvasText] forced-colors:text-[CanvasText] forced-colors:focus-visible:outline-[Highlight] motion-reduce:transition-none',
  body: 'dcf-agent-artifact-console__body min-h-0 flex-1 overflow-auto py-1',
  row: 'dcf-agent-artifact-console__row flex min-w-0 items-baseline gap-2 px-2 py-0.5 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words',
  level:
    'dcf-agent-artifact-console__level w-10 shrink-0 text-[0.6rem] font-semibold uppercase tracking-wide opacity-80',
  time: 'dcf-agent-artifact-console__time shrink-0 text-[0.64rem] text-gray-400',
  text: 'dcf-agent-artifact-console__text min-w-0 flex-1',
  empty: 'dcf-agent-artifact-console__empty m-0 px-2 py-3 text-xs text-gray-400',
  levelState: {
    log: 'dcf-agent-artifact-console__row--log text-gray-100 forced-colors:text-[CanvasText]',
    info: 'dcf-agent-artifact-console__row--info text-teal-200 forced-colors:text-[Highlight]',
    warn: 'dcf-agent-artifact-console__row--warn bg-amber-950 text-amber-200 forced-colors:bg-[Canvas] forced-colors:text-[Mark]',
    error:
      'dcf-agent-artifact-console__row--error bg-red-950 text-red-200 forced-colors:bg-[Canvas] forced-colors:text-[Mark]',
    debug: 'dcf-agent-artifact-console__row--debug text-gray-400 italic forced-colors:text-[CanvasText]',
  },
} as const satisfies IChatArtifactConsoleTheme;
