/**
 * @module lib/components/utils/theme-toggle/theme
 * @description Theme of the theme toggle button component.
 */
/**
 * @description Class map of the theme toggle button component.
 * @interface IThemeToggleTheme
 * @memberOf module:lib/components/utils/theme-toggle/theme
 */
export interface IThemeToggleTheme {
  readonly base: string;
  readonly border: string;
}

/**
 * @description Default theme of the theme toggle button component.
 * @const themeToggleTheme
 * @type {IThemeToggleTheme}
 * @memberOf module:lib/components/utils/theme-toggle/theme
 */
export const themeToggleTheme: IThemeToggleTheme = {
  base: '!p-0 !w-10 !h-10 text-gray-900 hover:bg-gray-100 dark:text-white dark:hover:bg-white/[0.03]',
  border: 'border border-gray-200 dark:border-gray-700 hover:border-gray-500 dark:hover:border-gray-400',
};
