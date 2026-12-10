/**
 * @module lib/components/form-elements/file-input/theme
 * @description Theme of the file input component.
 * @summary Holds the template class slots consumed by {@link DcfFileInputComponent}: the
 * read-only branch, the field group and input wrappers, the native file input base and its
 * disabled state classes, and the hint text.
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
 * picker button included); trailing space kept for the template's state concatenation.
 * @property {string} inputDisabled - Classes appended to the input when `disabled` (the
 * template's ternary falls back to an empty string otherwise).
 * @property {string} hint - Helper/hint text classes below the field.
 * @interface IFileInputTheme
 * @memberOf module:lib/components/form-elements/file-input/theme
 */
export interface IFileInputTheme {
  readonly readonlyGroup: string;
  readonly readonlyText: string;
  readonly group: string;
  readonly inputWrap: string;
  readonly input: string;
  readonly inputDisabled: string;
  readonly hint: string;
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
    'focus:outline-hidden focus:ring-3 focus:border-primary-500 focus:ring-primary-500/20 dark:focus:border-primary-300 h-11 w-full overflow-hidden rounded-lg border border-gray-300 bg-transparent text-sm text-gray-500 shadow-theme-xs transition-colors file:mr-5 file:border-collapse file:cursor-pointer file:rounded-l-lg file:border-0 file:border-r file:border-solid file:border-gray-200 file:bg-gray-50 file:py-3 file:pl-3.5 file:pr-3 file:text-sm file:text-gray-700 placeholder:text-gray-400 hover:file:bg-gray-100 focus:file:ring-primary-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:text-white/90 dark:file:border-gray-800 dark:file:bg-white/[0.03] dark:file:text-gray-400 dark:placeholder:text-gray-400 ',
  inputDisabled: 'opacity-50 cursor-not-allowed ',
  hint: 'mt-1 text-xs text-gray-500 dark:text-gray-400',
} as const satisfies IFileInputTheme;
