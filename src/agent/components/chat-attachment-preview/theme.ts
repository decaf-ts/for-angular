/** Utility classes used by staged attachment previews. */
export interface IChatAttachmentPreviewTheme {
  readonly root: string;
  readonly list: string;
  readonly itemImage: string;
  readonly itemText: string;
  readonly itemFile: string;
  readonly thumb: string;
  readonly fallbackIcon: string;
  readonly textCard: string;
  readonly name: string;
  readonly excerpt: string;
  readonly meta: string;
  readonly chip: string;
  readonly removeButton: string;
}

export const chatAttachmentPreviewTheme = {
  root: 'dcf-chat-attachment-preview chat-attachment-preview flex flex-col gap-2',
  list: 'chat-attachment-preview__list m-0 flex flex-wrap gap-2 p-0',
  itemImage:
    'chat-attachment-preview__item chat-attachment-preview__item--image flex min-h-6 max-w-full items-center gap-2 rounded-lg border border-gray-200 bg-gray-100 p-2 dark:border-gray-700 dark:bg-gray-800',
  itemText:
    'chat-attachment-preview__item chat-attachment-preview__item--text flex min-h-6 max-w-full items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 p-2 dark:border-gray-700 dark:bg-gray-800',
  itemFile:
    'chat-attachment-preview__item chat-attachment-preview__item--file flex min-h-6 max-w-full items-center gap-2 rounded-lg border border-gray-200 bg-white p-2 dark:border-gray-700 dark:bg-gray-900',
  thumb: 'chat-attachment-preview__thumb h-12 w-16 rounded-md object-cover',
  fallbackIcon:
    'chat-attachment-preview__fallback-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
  textCard: 'chat-attachment-preview__text min-w-0 flex-1',
  name: 'chat-attachment-preview__name block truncate text-xs font-semibold text-gray-900 dark:text-gray-100',
  excerpt: 'chat-attachment-preview__excerpt m-0 max-w-64 truncate text-xs text-gray-600 dark:text-gray-400',
  meta: 'chat-attachment-preview__meta flex shrink-0 flex-wrap gap-1',
  chip: 'chat-attachment-preview__chip rounded-full bg-gray-200 px-2 py-0.5 text-[10px] text-gray-700 dark:bg-gray-700 dark:text-gray-200',
  removeButton:
    'chat-attachment-preview__remove inline-flex min-h-6 min-w-6 shrink-0 items-center justify-center rounded-full text-gray-500 outline-none hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:focus-visible:outline-cyan-600',
} as const satisfies IChatAttachmentPreviewTheme;
