/**
 * @description Attachment formats rendered by the chat attachment part.
 * @memberOf module:agent/components/chat-attachment-part/theme
 */
export type AttachmentPartKind = 'image' | 'text' | 'file';

/**
 * @description Utility classes rendered by the chat attachment part.
 * @summary Defines the root surface, attachment kind variants and content slots.
 * @property {string} root - Figure layout, neutral border and readable foreground.
 * @property {Record<AttachmentPartKind, string>} kind - Mutually exclusive image, text and file surfaces.
 * @property {string} image - Responsive image sizing and contained media surface.
 * @property {string} text - Layout for the text preview and caption.
 * @property {string} caption - Muted attachment caption layout.
 * @property {string} content - Scrollable, wrapped text preview.
 * @property {string} fallback - Named fallback chip for non-renderable image and file content.
 * @property {string} name - Truncated attachment name.
 * @property {string} chip - MIME label treatment.
 * @property {string} emptyState - Hook for the shared empty-state component.
 * @interface IChatAttachmentPartTheme
 * @memberOf module:agent/components/chat-attachment-part/theme
 */
export interface IChatAttachmentPartTheme {
  readonly root: string;
  readonly kind: Record<AttachmentPartKind, string>;
  readonly image: string;
  readonly text: string;
  readonly caption: string;
  readonly content: string;
  readonly fallback: string;
  readonly name: string;
  readonly chip: string;
  readonly emptyState: string;
}

/**
 * @description Tailwind theme contract for each attachment rendering state.
 * @const chatAttachmentPartTheme
 * @type {IChatAttachmentPartTheme}
 * @memberOf module:agent/components/chat-attachment-part/theme
 */
export const chatAttachmentPartTheme = {
  root: 'dcf-chat-attachment-part inline-flex max-w-[22rem] flex-col gap-1 rounded-lg border border-gray-200 p-1 text-gray-900 dark:border-gray-700 dark:text-white',
  kind: {
    image: 'dcf-chat-attachment-part--image bg-gray-100 dark:bg-gray-800',
    text: 'dcf-chat-attachment-part--text bg-gray-50 dark:bg-gray-900',
    file: 'dcf-chat-attachment-part--file bg-white dark:bg-gray-800',
  },
  image:
    'dcf-chat-attachment-part__image block max-h-64 max-w-full rounded-md bg-gray-200 object-contain dark:bg-gray-700',
  text: 'dcf-chat-attachment-part__text flex min-w-0 flex-col gap-1',
  caption: 'dcf-chat-attachment-part__caption flex min-w-0 items-center gap-1 text-xs text-gray-500 dark:text-gray-400',
  content:
    'dcf-chat-attachment-part__content m-0 max-h-48 overflow-auto rounded-md bg-white p-2 font-mono text-xs leading-relaxed text-gray-900 whitespace-pre-wrap break-words dark:bg-gray-950 dark:text-white',
  fallback:
    'dcf-chat-attachment-part__fallback inline-flex min-w-0 items-center gap-2 rounded-md bg-gray-200 px-2 py-1 text-sm text-gray-900 dark:bg-gray-700 dark:text-white',
  name: 'dcf-chat-attachment-part__name max-w-48 overflow-hidden text-ellipsis whitespace-nowrap',
  chip: 'dcf-chat-attachment-part__chip shrink-0 rounded-full bg-gray-400 px-1.5 py-0.5 text-[10px] text-gray-700 dark:bg-gray-600 dark:text-gray-200',
  emptyState: 'dcf-chat-attachment-part__empty-state',
} as const satisfies IChatAttachmentPartTheme;
