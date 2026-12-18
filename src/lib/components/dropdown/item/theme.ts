/**
 * @module lib/components/dropdown/item/theme
 * @description Theme of the dropdown item component.
 */
/**
 * @description Class map of the dropdown item component.
 * @interface IDropdownItemTheme
 * @memberOf module:lib/components/dropdown/item/theme
 */
export interface IDropdownItemTheme {
  readonly base: string;
}

/**
 * @description Default theme of the dropdown item component.
 * @const dropdownItemTheme
 * @type {IDropdownItemTheme}
 * @memberOf module:lib/components/dropdown/item/theme
 */
export const dropdownItemTheme: IDropdownItemTheme = {
  base: 'block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-white/5 dark:hover:text-gray-300',
};
