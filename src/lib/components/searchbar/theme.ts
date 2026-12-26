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
 * `dcf-searchbar-shell` hook stays in the string because the component SCSS targets it. Carries
 * the shared text-field focus indicator in its `focus-within:` form: strong primary border
 * (`focus-within:border-primary-500` light, `dark:focus-within:border-primary-300` dark) plus the
 * 3px ring, so the inner input draws no second outline.
 * @property {string} icon - Placement and color classes of the leading search icon.
 * @property {string} input - Classes of the visible native input, including placeholder and dark
 * text treatments. `pl-7` starts the value at `2.5rem` (`0.75rem` shell padding + `1.75rem` input
 * padding), the leading icon ends at `2rem` (`0.75rem` + `1.25rem` icon width), leaving a `0.5rem`
 * (8px) gap; `outline-none` keeps the shell the only focus indicator.
 * @property {string} shortcutBadge - Classes of the ⌘K hint badge shown when `showShortcutBadge`
 * is true; `right-1.5` places it 6px from the shell end border.
 * @property {string} clearButton - Clear button shown while the input has text: a full-height strip at the START of the shell with a 1px divider (field border color, light and dark), width a fraction of `--dcf-control-height` with a 2rem floor.
 * @property {string} iconClearable - Start offset of the search icon while the clear strip shows (strip width plus 0.75rem).
 * @property {string} inputClearable - Start padding of the input while the clear strip shows: strip width plus `1.75rem`, so the value stays 8px after the shifted icon (`iconClearable` plus the `1.25rem` icon width) once the shell `px-3` is counted; the value jumps by exactly the strip width when the button appears.
 * @property {string} inputBadge - End padding of the input while the shortcut badge shows: `pr-19`
 * (76px), 4px less than `pr-20` to match the badge's 4px shift towards the end border.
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
  readonly iconClearable: string;
  readonly inputClearable: string;
  readonly inputBadge: string;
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
    'dcf-searchbar-shell relative flex w-full items-center rounded-lg border border-gray-200 bg-white px-3 shadow-theme-xs transition-[border-color,box-shadow] duration-150 focus-within:border-primary-500 focus-within:ring-3 focus-within:ring-primary-500/20 dark:border-gray-700 dark:bg-gray-800 dark:focus-within:border-primary-300',
  icon: 'pointer-events-none absolute left-3 inline-flex size-5 items-center justify-center text-gray-400 dark:text-gray-500',
  input:
    'h-full w-full appearance-none bg-transparent pl-7 pr-3 text-gray-800 outline-none placeholder:text-gray-500 dark:text-white/90 dark:placeholder:text-white/50',
  shortcutBadge:
    'pointer-events-none absolute right-1.5 top-1/2 inline-flex -translate-y-1/2 items-center gap-0.5 rounded-lg border border-gray-200 bg-gray-50 px-[7px] py-[4.5px] text-[length:calc(var(--dcf-control-height)/3)] leading-[calc(var(--dcf-control-height)*4/9)] -tracking-[0.2px] text-gray-500 dark:border-gray-700 dark:bg-white/[0.03] dark:text-gray-400',
  clearButton:
    'absolute inset-y-px left-px z-10 flex w-[max(2rem,calc(var(--dcf-control-height)*8/9))] cursor-pointer items-center justify-center rounded-l-[calc(0.5rem-1px)] border-r border-gray-200 bg-transparent p-0 text-gray-500 hover:text-gray-700 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-shade dark:border-gray-700 dark:text-gray-400 dark:hover:text-gray-300 dark:focus-visible:outline-primary-tint',
  iconClearable: 'left-[calc(max(2rem,calc(var(--dcf-control-height)*8/9))+0.75rem)]',
  inputClearable: 'pl-[calc(max(2rem,calc(var(--dcf-control-height)*8/9))+1.75rem)]',
  inputBadge: 'pr-19',
  size: {
    small: { shell: 'h-[calc(var(--dcf-control-height)-0.5rem)]', input: 'text-sm leading-5' },
    default: { shell: 'h-(--dcf-control-height)', input: 'text-sm leading-5' },
    large: { shell: 'h-[calc(var(--dcf-control-height)+0.75rem)]', input: 'text-base leading-6' },
  },
  cancelRow: 'mt-1 flex justify-end',
  cancelButton:
    'text-sm font-medium text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300',
};
