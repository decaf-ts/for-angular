/**
 * @module lib/components/utils/lang-toggle/theme
 * @description Theme of the language toggle button component.
 */
/**
 * @description Class map of the language toggle button component.
 * @interface ILangToggleTheme
 * @memberOf module:lib/components/utils/lang-toggle/theme
 */
export interface ILangToggleTheme {
  readonly full: string;
  readonly icon: string;
  readonly border: string;
}

/**
 * @description Default theme of the language toggle button component.
 * @const langToggleTheme
 * @type {ILangToggleTheme}
 * @memberOf module:lib/components/utils/lang-toggle/theme
 */
export const langToggleTheme: ILangToggleTheme = {
  full: 'h-(--dcf-control-height) text-gray-900 hover:bg-gray-100 dark:text-white dark:hover:bg-white/[0.03]',
  icon: 'text-gray-900 hover:bg-gray-100 dark:text-white dark:hover:bg-white/[0.03]',
  border: 'border border-gray-200 dark:border-gray-700 hover:border-gray-500 dark:hover:border-gray-400',
};
