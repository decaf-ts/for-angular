/** @module agent/components/chat-artifact/theme */
import type { AgentChatArtifactKind, AgentChatArtifactVisibility } from '../../types';

export interface IChatArtifactTheme {
  readonly root: string;
  readonly header: string;
  readonly kind: string;
  readonly kindState: Readonly<Record<AgentChatArtifactKind, string>>;
  readonly icon: string;
  readonly title: string;
  readonly actions: string;
  readonly visibility: string;
  readonly close: string;
  readonly body: string;
  readonly content: string;
  readonly streamingContent: string;
  readonly image: string;
  readonly empty: string;
  readonly streaming: string;
  readonly footer: string;
  readonly kindIcons: Readonly<Record<AgentChatArtifactKind, string>>;
  readonly visibilityIcons: Readonly<Record<AgentChatArtifactVisibility, string>>;
}

export const chatArtifactTheme = {
  root: 'dcf-agent-artifact flex h-full min-h-64 min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white forced-colors:border-[CanvasText] forced-colors:bg-[Canvas] forced-colors:text-[CanvasText]',
  header:
    'dcf-agent-artifact__header flex min-w-0 items-center gap-2 border-b border-gray-200 px-3 py-2 dark:border-gray-700',
  kind: 'dcf-agent-artifact__kind inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[0.66rem] font-semibold uppercase tracking-wide',
  kindState: {
    text: 'border-gray-300 text-gray-600 dark:border-gray-600 dark:text-gray-300 forced-colors:border-[CanvasText] forced-colors:text-[CanvasText]',
    code: 'border-teal-600 text-teal-700 dark:border-teal-400 dark:text-teal-300 forced-colors:border-[Highlight] forced-colors:text-[Highlight]',
    image:
      'border-primary-500 text-primary-700 dark:border-primary-400 dark:text-primary-300 forced-colors:border-[Highlight] forced-colors:text-[Highlight]',
    sheet:
      'border-success-600 text-success-700 dark:border-success-400 dark:text-success-300 forced-colors:border-[Highlight] forced-colors:text-[Highlight]',
  },
  icon: 'dcf-agent-artifact__icon h-4 w-4 shrink-0',
  title: 'dcf-agent-artifact__title my-0 min-w-0 flex-1 truncate text-sm font-semibold',
  actions: 'dcf-agent-artifact__actions inline-flex shrink-0 items-center gap-1',
  visibility:
    'dcf-agent-artifact__visibility inline-flex items-center gap-1 text-xs capitalize text-gray-500 dark:text-gray-400',
  close:
    'dcf-agent-artifact__close dcf-touch-target inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-transparent bg-transparent text-gray-500 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-primary-600 focus-visible:outline-offset-2 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight] motion-reduce:transition-none',
  body: 'dcf-agent-artifact__body flex min-h-0 min-w-0 flex-1 overflow-auto',
  content:
    'dcf-agent-artifact__content m-0 min-h-6 min-w-6 flex-1 whitespace-pre-wrap break-words p-3 font-mono text-sm leading-relaxed focus-visible:outline-2 focus-visible:outline-primary-600 focus-visible:outline-offset-[-2px] dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight]',
  streamingContent: 'dcf-agent-artifact__content--streaming opacity-60',
  image: 'dcf-agent-artifact__image m-auto block max-h-full max-w-full object-contain',
  empty: 'dcf-agent-artifact__empty mx-auto my-4 min-h-32 max-w-xl',
  streaming: 'dcf-agent-artifact--streaming',
  footer:
    'dcf-agent-artifact__footer flex items-center gap-1 border-t border-gray-200 px-3 py-1.5 text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400',
  kindIcons: { text: 'file', code: 'pencil', image: 'image', sheet: 'box' },
  visibilityIcons: { private: 'user', shared: 'file', public: 'bot' },
} as const satisfies IChatArtifactTheme;
