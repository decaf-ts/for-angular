/**
 * @module lib/components/searchbar/theme
 * @description Theme of the searchbar component.
 * @summary Holds the class map and the debounce timer type consumed by {@link DcfSearchbarComponent}
 * at `lib/components/searchbar`.
 */

import type { InputFieldSize } from '../../shared/types';

export type DebounceReturnType = number | undefined;

/**
 * @description Class map describing the visual contract of the searchbar.
 * @summary Every slot is a plain Tailwind class string. A class that changes between palettes
 * carries its `dark:` counterpart in the same string, so light and dark never drift apart.
 * @property {string} shell - Shell classes applied to the focusable card wrapping the input; the
 * `dcf-searchbar-shell` hook stays in the string because the component SCSS targets it.
 * @property {string} icon - Placement and color classes of the leading search icon.
 * @property {string} input - Classes of the visible native input, including placeholder and dark
 * text treatments.
 * @property {string} shortcutBadge - Classes of the ⌘K hint badge shown when `showShortcutBadge`
 * is true.
 * @property {string} clearButton - Classes of the clear button shown while the input has text.
 * @property {Readonly<Record<InputFieldSize, {shell: string, input: string}>>} size - Height of the
 * shell and font size/line-height of the input per field size (mirrors the input field sizes).
 * @property {string} cancelRow - Wrapper classes of the cancel action row.
 * @property {string} cancelButton - Classes of the cancel text button.
 * @interface ISearchbarTheme
 * @memberOf module:lib/components/searchbar/theme
 */
export interface ISearchbarTheme {
  readonly shell: string;
  readonly icon: string;
  readonly input: string;
  readonly shortcutBadge: string;
  readonly clearButton: string;
  readonly size: Readonly<Record<InputFieldSize, { readonly shell: string; readonly input: string }>>;
  readonly cancelRow: string;
  readonly cancelButton: string;
}

/**
 * @description Theme of the searchbar component.
 * @summary Annotated with `ISearchbarTheme` (no slot needs literal key enforcement).
 * @const searchbarTheme
 * @type {ISearchbarTheme}
 * @memberOf module:lib/components/searchbar/theme
 */
export const searchbarTheme: ISearchbarTheme = {
  shell:
    'dcf-searchbar-shell relative flex w-full items-center rounded-lg border border-gray-200 bg-white px-3 shadow-theme-xs transition-[border-color,box-shadow] duration-150 focus-within:border-primary-300 focus-within:ring-3 focus-within:ring-primary-500/10 dark:border-gray-700 dark:bg-gray-800 dark:focus-within:border-primary-800',
  icon: 'pointer-events-none absolute left-3 inline-flex size-5 items-center justify-center text-gray-400 dark:text-gray-500',
  input:
    'h-full w-full appearance-none bg-transparent pl-10 pr-[calc(0.375rem+max(1.5rem,var(--dcf-control-height)*2/3)+1.125rem)] text-gray-800 outline-none placeholder:text-gray-500 dark:text-white/90 dark:placeholder:text-white/50',
  shortcutBadge:
    'pointer-events-none absolute right-2.5 top-1/2 inline-flex -translate-y-1/2 items-center gap-0.5 rounded-lg border border-gray-200 bg-gray-50 px-[7px] py-[4.5px] text-[length:calc(var(--dcf-control-height)/3)] leading-[calc(var(--dcf-control-height)*4/9)] -tracking-[0.2px] text-gray-500 dark:border-gray-700 dark:bg-white/[0.03] dark:text-gray-400',
  clearButton:
    'absolute right-1.5 top-1/2 flex size-[max(1.5rem,calc(var(--dcf-control-height)*2/3))] -translate-y-1/2 items-center justify-center rounded-md border border-gray-200 bg-gray-50 text-gray-500 hover:text-gray-700 dark:border-gray-700 dark:bg-white/[0.03] dark:text-gray-400 dark:hover:text-gray-300',
  size: {
    small: { shell: 'h-[calc(var(--dcf-control-height)-0.5rem)]', input: 'text-sm leading-5' },
    default: { shell: 'h-(--dcf-control-height)', input: 'text-sm leading-5' },
    large: { shell: 'h-[calc(var(--dcf-control-height)+0.75rem)]', input: 'text-base leading-6' },
  },
  cancelRow: 'mt-1 flex justify-end',
  cancelButton:
    'text-sm font-medium text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300',
};
