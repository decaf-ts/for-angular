/**
 * @module lib/components/dropdown/theme
 * @description Theme of the dropdown panel component.
 */
/**
 * @description Class map of the dropdown component.
 * @interface IDropdownTheme
 * @memberOf module:lib/components/dropdown/theme
 */
export interface IDropdownTheme {
  readonly base: string;
}

/**
 * @description Default theme of the dropdown component.
 * @const dropdownTheme
 * @type {IDropdownTheme}
 * @memberOf module:lib/components/dropdown/theme
 */
export const dropdownTheme: IDropdownTheme = {
  base: 'absolute z-40 right-0 mt-2 rounded-xl border border-gray-200 bg-white shadow-lg overflow-hidden dark:border-gray-700 dark:bg-gray-800',
};
