/** @module agent/components/chat-artifact-skeleton/theme @description Tailwind slots for artifact loading placeholders. */
export type ChatArtifactSkeletonVariant = 'full' | 'inline';

/** @description Classes rendered by the artifact skeleton. */
export interface IChatArtifactSkeletonTheme {
  readonly root: string;
  readonly header: string;
  readonly body: string;
  readonly bar: string;
  readonly badge: string;
  readonly title: string;
  readonly action: string;
  readonly line: string;
  readonly inlineBar: string;
  readonly label: string;
  readonly variant: Readonly<Record<ChatArtifactSkeletonVariant, string>>;
  readonly full: string;
  readonly inline: string;
}

/** @description Tailwind classes for full-panel and inline artifact loading placeholders. */
export const chatArtifactSkeletonTheme = {
  root: 'dcf-agent-artifact-skeleton text-gray-600 dark:text-gray-300',
  full: 'dcf-agent-artifact-skeleton__full flex min-h-48 flex-col gap-2 rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-900 forced-colors:border-[CanvasText] forced-colors:bg-[Canvas]',
  inline: 'dcf-agent-artifact-skeleton__inline flex items-center gap-2',
  header: 'dcf-agent-artifact-skeleton__header flex items-center gap-2',
  body: 'dcf-agent-artifact-skeleton__body flex flex-col gap-2',
  bar: 'dcf-agent-artifact-skeleton__bar block rounded motion-safe:animate-pulse motion-reduce:animate-none',
  badge: 'dcf-agent-artifact-skeleton__badge h-4 w-13',
  title: 'dcf-agent-artifact-skeleton__title h-3 flex-1',
  action: 'dcf-agent-artifact-skeleton__action h-4 w-6',
  line: 'dcf-agent-artifact-skeleton__line h-3',
  inlineBar: 'dcf-agent-artifact-skeleton__inline-bar h-3 w-10',
  label: 'dcf-agent-artifact-skeleton__label mt-auto text-xs text-gray-500 dark:text-gray-400',
  variant: {
    full: 'dcf-agent-artifact-skeleton--full',
    inline: 'dcf-agent-artifact-skeleton--inline',
  },
} as const satisfies IChatArtifactSkeletonTheme;
