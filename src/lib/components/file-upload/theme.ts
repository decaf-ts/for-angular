/**
 * @module lib/components/file-upload/theme
 * @description Theme of the file upload component.
 * @summary Holds the template class slots consumed by {@link DcfFileUploadComponent}: the
 * drop-area states, the empty-state hint column, the "Uploaded Files" card grid, the error
 * cards and the read-only list rows (rendered through `ngx-decaf-list-item`).
 */

/**
 * @description Class map describing the visual contract of the file upload component.
 * @summary Every slot is a plain Tailwind class string or a state record; a class that changes
 * between palettes carries its `dark:` counterpart in the same string.
 * @property {Readonly<Record<'base' | 'dragging' | 'hasFiles' | 'empty', string>>} dropArea -
 * Drop-area surface classes; `base` is always applied (the component appends the
 * `dcf-flex-{position}`, `dcf-text-{position}` and `dcf-{size}` knob classes) and exactly one
 * state entry is appended: `dragging` while a drag hovers, `hasFiles` when the list has files,
 * `empty` for the idle picker.
 * @property {string} emptyColumn - Column wrapper of the empty-state hint content.
 * @property {string} filesColumn - Full-width wrapper of the has-files content.
 * @property {string} iconWrap - Outer wrapper centering the upload icon circle.
 * @property {string} iconCircle - Circular badge behind the upload icon.
 * @property {string} dragDescription - Primary "drag a file here" description line.
 * @property {string} dropHint - Secondary line showing the accepted types and maximum size.
 * @property {string} selectButton - Hook classes carried by the select button.
 * @property {string} errorText - Inline validation error text below the select button.
 * @property {string} headerRow - Header row of the has-files state ("Uploaded Files" + actions).
 * @property {string} headerTitle - "Uploaded Files" title text.
 * @property {string} headerActions - Action links wrapper in the header row.
 * @property {string} addMoreLink - "Add more" text action in the header row.
 * @property {string} clearAllLink - Hook classes for the "Clear all" `ngx-decaf-button`
 * (`color="error" fill="light"`); the error styling comes from the button theme itself.
 * @property {string} selectionError - Aggregated selection error message above the grid.
 * @property {string} grid - Card grid holding one entry per file.
 * @property {string} card - Individual file card.
 * @property {string} thumb - Clickable thumbnail box of a file card.
 * @property {string} thumbImage - Image element inside a thumbnail box.
 * @property {string} removeButton - Circular remove button in a thumbnail.
 * @property {string} removeIconSize - CSS length (not a class) of the `ti-x` icon in the remove button, a third of the control height (12px at the base 36px) so it follows the button.
 * @property {string} fileName - File name line of a card.
 * @property {string} fileSize - Human-readable size line of a card.
 * @property {string} addTile - "Add more" dashed tile closing the card grid.
 * @property {string} addTileIcon - Circular icon badge inside the add-more tile.
 * @property {string} addTileLabel - Text line inside the add-more tile.
 * @property {string} errorGrid - Grid holding one card per rejected file.
 * @property {string} errorCard - Rejected-file card.
 * @property {string} errorThumb - Rejected-file icon box.
 * @property {string} errorReason - Error reason line of a rejected-file card.
 * @property {string} emptyState - Wrapper of the read-mode empty/skeleton content.
 * @property {string} emptyText - Read-mode empty text line.
 * @property {string} readList - Stack of read-mode rows.
 * @property {string} readRow - Projected row content of a read-mode `ngx-decaf-list-item`.
 * @property {string} readThumb - Icon box shown when a read-mode row has no image preview.
 * @property {string} readThumbImage - Thumbnail image of a read-mode row for image files.
 * @property {string} readName - File name line of a read-mode row.
 * @property {string} readEnd - Wrapper of the preview affordance icon at the row end.
 * @interface IFileUploadTheme
 * @memberOf module:lib/components/file-upload/theme
 */
export interface IFileUploadTheme {
  readonly dropArea: Readonly<Record<'base' | 'dragging' | 'hasFiles' | 'empty', string>>;
  readonly emptyColumn: string;
  readonly filesColumn: string;
  readonly iconWrap: string;
  readonly iconCircle: string;
  readonly dragDescription: string;
  readonly dropHint: string;
  readonly selectButton: string;
  readonly errorText: string;
  readonly headerRow: string;
  readonly headerTitle: string;
  readonly headerActions: string;
  readonly addMoreLink: string;
  readonly clearAllLink: string;
  readonly selectionError: string;
  readonly grid: string;
  readonly card: string;
  readonly thumb: string;
  readonly thumbImage: string;
  readonly removeButton: string;
  readonly removeIconSize: string;
  readonly fileName: string;
  readonly fileSize: string;
  readonly addTile: string;
  readonly addTileIcon: string;
  readonly addTileLabel: string;
  readonly errorGrid: string;
  readonly errorCard: string;
  readonly errorThumb: string;
  readonly errorReason: string;
  readonly emptyState: string;
  readonly emptyText: string;
  readonly readList: string;
  readonly readRow: string;
  readonly readThumb: string;
  readonly readThumbImage: string;
  readonly readName: string;
  readonly readEnd: string;
}

/**
 * @description Theme of the file upload component.
 * @summary Annotated with `IFileUploadTheme` (no slot needs literal key enforcement).
 * @const fileUploadTheme
 * @type {IFileUploadTheme}
 * @memberOf module:lib/components/file-upload/theme
 */
export const fileUploadTheme: IFileUploadTheme = {
  dropArea: {
    base: 'dcf-drop-area dcf-flex',
    dragging: 'cursor-pointer rounded-xl border border-dashed border-primary-500 bg-gray-100 dark:bg-gray-800',
    hasFiles: 'dcf-has-files rounded-xl bg-gray-50 p-4 dark:bg-gray-800/50',
    empty:
      'cursor-pointer rounded-xl border border-dashed border-gray-300 bg-gray-50 p-7 lg:p-10 transition hover:border-primary-500 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-primary-500',
  },
  emptyColumn: 'w-full flex flex-col items-center',
  filesColumn: 'w-full',
  iconWrap: 'mb-[22px] flex justify-center',
  iconCircle:
    'flex h-[68px] w-[68px] items-center justify-center rounded-full bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
  dragDescription: 'dcf-drag-description mb-3 text-center font-semibold text-gray-800 text-xl dark:text-white/90',
  dropHint: 'mb-5 block w-full max-w-[290px] text-center text-sm text-gray-700 dark:text-gray-400',
  selectButton: 'dcf-button-select',
  errorText: 'dcf-file-error',
  headerRow: 'mb-4 flex items-center justify-between gap-4',
  headerTitle: 'text-sm font-medium text-gray-800 dark:text-white/90',
  headerActions: 'flex items-center gap-4',
  addMoreLink:
    'flex items-center gap-1 text-sm font-medium text-primary-600 transition hover:text-primary-700 dark:text-primary-400',
  clearAllLink: 'text-sm font-medium',
  selectionError: 'dcf-error-message mb-3 text-sm',
  grid: 'flex flex-wrap items-start gap-4',
  card: 'w-[150px] rounded-xl border border-gray-200 bg-white p-3 shadow-theme-xs dark:border-gray-700 dark:bg-gray-900',
  thumb:
    'flex h-[110px] cursor-pointer flex-col items-center rounded-lg bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500',
  thumbImage: 'min-h-0 max-h-full max-w-full flex-1 rounded-lg object-contain',
  removeButton:
    'flex h-[calc(var(--dcf-control-height)*5/9)] w-[calc(var(--dcf-control-height)*5/9)] shrink-0 self-end items-center justify-center rounded-full bg-error-500 text-white transition hover:bg-error-600',
  removeIconSize: 'calc(var(--dcf-control-height)/3)',
  fileName:
    'mt-2 truncate text-center text-[length:calc(var(--dcf-control-height)*7/18)] font-medium text-gray-800 dark:text-white/90',
  fileSize: 'mt-0.5 text-center text-[length:calc(var(--dcf-control-height)/3)] text-gray-400 dark:text-gray-500',
  addTile:
    'flex h-[180px] w-[150px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 transition hover:border-primary-500 dark:border-gray-700 dark:hover:border-primary-500',
  addTileIcon:
    'flex h-11 w-11 items-center justify-center rounded-full bg-gray-200 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  addTileLabel: 'mt-2 text-sm font-medium text-gray-600 dark:text-gray-300',
  errorGrid: 'mt-3 flex w-full flex-wrap items-start gap-4',
  errorCard:
    'dcf-error-item w-[150px] rounded-xl border border-error-200 bg-white p-3 dark:border-error-800 dark:bg-gray-900',
  errorThumb: 'flex h-[110px] items-center justify-center rounded-lg bg-error-50 text-error-500 dark:bg-error-500/10',
  errorReason: 'mt-0.5 text-center text-xs text-error-700 dark:text-error-300',
  emptyState: 'dcf-padding-xsmall',
  emptyText: 'dcf-file-empty',
  readList: 'flex flex-col gap-2',
  readRow:
    'flex w-full cursor-pointer min-w-0 items-center gap-3 rounded-lg border border-gray-300 p-2.5 dark:border-gray-700',
  readThumb:
    'flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500',
  readThumbImage: 'h-10 w-10 shrink-0 rounded-md object-cover',
  readName: 'min-w-0 flex-1 truncate text-sm font-medium text-gray-800 dark:text-white/90',
  readEnd: 'flex shrink-0 items-center text-gray-400 dark:text-gray-500',
};
