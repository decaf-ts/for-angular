/**
 * @module lib/components/form-elements/file-input/theme
 * @description Theme of the file input component.
 * @summary Holds the template class slots consumed by {@link DcfFileInputComponent}: the
 * read-only branch, the field group and input wrappers, the native file input base and its
 * disabled state classes, the hint text, and the preview row shown once a file is chosen.
 */

/**
 * @description Class map describing the visual contract of the file input component.
 * @summary Every slot is a plain Tailwind class string; a class that changes between palettes
 * carries its `dark:` counterpart in the same string. The `input` and `inputDisabled` slots
 * keep their trailing spaces so the template's concatenation renders the exact original
 * class list.
 * @property {string} readonlyGroup - Wrapper of the read-only rendering branch.
 * @property {string} readonlyText - Wrapper of the read-only value text.
 * @property {string} group - Outer width wrapper shared by both editable branches.
 * @property {string} inputWrap - Positioning wrapper of the native file input.
 * @property {string} input - Base classes of the native file input (`file:` variants for the
 * picker button included); trailing space kept for the template's state concatenation. Carries no
 * background: the surface belongs to `inputDefault`/`inputDisabled` so the state always wins.
 * @property {string} inputDefault - Surface of the enabled input, matching the text input
 * reference (`transparent` in light, `gray-900` in dark).
 * @property {string} inputDisabled - Classes appended to the input when `disabled`: the shared
 * disabled surface (`gray-100` in light, `gray-800` in dark) and the non-interactive cursor.
 * @property {string} hint - Helper/hint text classes below the field.
 * @property {string} previewRow - Row shown instead of the native input once a file is chosen, and in the read view
 * (thumbnail or icon, name, Remove outside the read view); at least one control height tall.
 * @property {string} previewThumb - Thumbnail box (`ngx-decaf-image` host) of an image data URL.
 * @property {string} previewIcon - Icon shown for any other file.
 * @property {string} previewName - File name, cut with an ellipsis, never wrapping.
 * @property {string} previewRemove - Remove button host, pushed to the right edge of the row.
 * @interface IFileInputTheme
 * @memberOf module:lib/components/form-elements/file-input/theme
 */
export interface IFileInputTheme {
  readonly readonlyGroup: string;
  readonly readonlyText: string;
  readonly group: string;
  readonly inputWrap: string;
  readonly input: string;
  readonly inputDefault: string;
  readonly inputDisabled: string;
  readonly hint: string;
  readonly previewRow: string;
  readonly previewThumb: string;
  readonly previewIcon: string;
  readonly previewName: string;
  readonly previewRemove: string;
}

/**
 * @description Theme of the file input component.
 * @summary Written with `as const satisfies`: every slot is a plain string, so the compiler
 * checks the shape while the literal class strings survive byte-for-byte.
 * @const fileInputTheme
 * @type {IFileInputTheme}
 * @memberOf module:lib/components/form-elements/file-input/theme
 */
export const fileInputTheme = {
  readonlyGroup: 'space-y-1',
  readonlyText: 'text-sm text-gray-900 dark:text-gray-100 font-medium',
  group: 'w-full',
  inputWrap: 'relative',
  input:
    'focus:outline-hidden focus:ring-3 focus:border-primary-500 focus:ring-primary-500/20 dark:focus:border-primary-300 h-(--dcf-control-height) w-full overflow-hidden rounded-lg border border-gray-300 text-sm text-gray-500 shadow-theme-xs transition-colors file:mr-5 file:border-collapse file:cursor-pointer file:rounded-l-lg file:border-0 file:border-r file:border-solid file:border-gray-200 file:bg-gray-50 file:h-full file:py-0 file:pl-3.5 file:pr-3 file:text-sm file:text-gray-700 placeholder:text-gray-500 hover:file:bg-gray-100 focus:file:ring-primary-300 dark:border-gray-700 dark:text-gray-400 dark:text-white/90 dark:file:border-gray-800 dark:file:bg-white/[0.03] dark:file:text-gray-400 dark:placeholder:text-white/50 ',
  inputDefault: 'bg-transparent dark:bg-gray-900 ',
  inputDisabled: 'bg-gray-100 dark:bg-gray-800 opacity-50 cursor-not-allowed ',
  hint: 'mt-1 text-xs text-gray-500 dark:text-gray-400',
  previewRow:
    'flex min-h-(--dcf-control-height) items-center gap-3 rounded-lg border border-gray-200 bg-white p-2 dark:border-gray-700 dark:bg-white/[0.03]',
  previewThumb: 'block size-8 shrink-0 overflow-hidden rounded-md [&>div]:size-full [&_img]:size-full [&_img]:object-cover',
  previewIcon: 'shrink-0 text-gray-500 dark:text-gray-400',
  previewName: 'min-w-0 flex-1 truncate text-sm text-gray-700 dark:text-gray-300',
  previewRemove: 'ml-auto shrink-0',
} as const satisfies IFileInputTheme;
