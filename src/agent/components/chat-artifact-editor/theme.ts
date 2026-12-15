/** @module agent/components/chat-artifact-editor/theme */
import type { AgentChatArtifactKind } from '../../types';

export interface IChatArtifactEditorTheme {
  readonly root: string;
  readonly header: string;
  readonly kind: string;
  readonly language: string;
  readonly mode: string;
  readonly code: string;
  readonly static: string;
  readonly imageFrame: string;
  readonly image: string;
  readonly empty: string;
  readonly kindIcons: Readonly<Record<AgentChatArtifactKind, string>>;
}

export const chatArtifactEditorTheme = {
  root: 'dcf-agent-artifact-editor flex min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white forced-colors:border-[CanvasText] forced-colors:bg-[Canvas] forced-colors:text-[CanvasText]',
  header:
    'dcf-agent-artifact-editor__header flex min-h-9 min-w-0 items-center gap-2 border-b border-gray-200 px-3 py-2 text-xs text-gray-600 dark:border-gray-700 dark:text-gray-300 forced-colors:border-[CanvasText] forced-colors:text-[CanvasText]',
  kind: 'dcf-agent-artifact-editor__kind inline-flex shrink-0 items-center gap-1 text-[0.68rem] font-semibold uppercase tracking-wide',
  language:
    'dcf-agent-artifact-editor__language rounded-full border border-gray-300 px-2 py-0.5 font-mono text-[0.68rem] dark:border-gray-600 forced-colors:border-[CanvasText]',
  mode: 'dcf-agent-artifact-editor__mode ml-auto text-[0.68rem] uppercase tracking-wide',
  code: 'dcf-agent-artifact-editor__code block min-w-0',
  static:
    'dcf-agent-artifact-editor__static m-0 min-h-40 min-w-6 max-h-[26rem] overflow-auto whitespace-pre-wrap break-words p-3 font-mono text-sm leading-relaxed focus-visible:outline-2 focus-visible:outline-primary-600 focus-visible:outline-offset-[-2px] dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight]',
  imageFrame:
    'dcf-agent-artifact-editor__image-frame m-0 flex min-h-32 justify-center bg-white p-3 dark:bg-gray-900 forced-colors:bg-[Canvas]',
  image: 'dcf-agent-artifact-editor__image m-auto block max-h-[26rem] max-w-full rounded-md object-contain',
  empty: 'dcf-agent-artifact-editor__empty mx-auto my-4 min-h-32 max-w-xl',
  kindIcons: { text: 'file', code: 'pencil', image: 'image', sheet: 'box' },
} as const satisfies IChatArtifactEditorTheme;
