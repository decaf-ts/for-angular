/** @module agent/components/chat-artifact-toolbar/theme */
import type { AgentChatArtifactKind, AgentChatArtifactTool } from '../../types';

export const DEFAULT_AGENT_CHAT_ARTIFACT_TOOLS: AgentChatArtifactTool[] = [
  { kind: 'text', icon: 'file' },
  { kind: 'code', icon: 'pencil' },
  { kind: 'image', icon: 'image' },
  { kind: 'sheet', icon: 'box' },
];

export interface IChatArtifactToolbarTheme {
  readonly root: string;
  readonly tool: string;
  readonly toolState: Readonly<Record<'active' | 'inactive', string>>;
  readonly icon: string;
  readonly label: string;
  readonly kindIcons: Readonly<Record<AgentChatArtifactKind, string>>;
}

export const chatArtifactToolbarTheme = {
  root: 'dcf-agent-artifact-toolbar flex min-w-0 flex-wrap items-center gap-1 rounded-lg border border-gray-200 bg-white p-1 dark:border-gray-700 dark:bg-gray-900 forced-colors:border-[CanvasText] forced-colors:bg-[Canvas]',
  tool: 'dcf-agent-artifact-toolbar__tool dcf-touch-target inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-600 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight]',
  toolState: {
    active:
      'dcf-agent-artifact-toolbar__tool--active border border-primary-500 bg-primary-50 text-primary-700 dark:border-primary-400 dark:bg-primary-500/15 dark:text-primary-300 forced-colors:border-[Highlight] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]',
    inactive:
      'dcf-agent-artifact-toolbar__tool--inactive border border-transparent bg-transparent text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800 forced-colors:border-[CanvasText] forced-colors:bg-[Canvas] forced-colors:text-[CanvasText]',
  },
  icon: 'dcf-agent-artifact-toolbar__icon h-4 w-4 shrink-0',
  label: 'dcf-agent-artifact-toolbar__label',
  kindIcons: { text: 'file', code: 'pencil', image: 'photo', sheet: 'box' },
} as const satisfies IChatArtifactToolbarTheme;
