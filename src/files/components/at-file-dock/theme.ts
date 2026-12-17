/**
 * @module files/components/at-file-dock/theme
 * @description Theme of the `@path` reference dock.
 * @summary Holds the class slots rendered by {@link AtFileDockComponent}; every slot is a plain
 * Tailwind class string with its `dark:` counterparts in the same string, so light and dark never
 * drift apart. The legacy `at-file-dock*` hook classes ride along the slots as stable selectors
 * for existing consumers and specs.
 */

/**
 * @description Tailwind class slots rendered by the `@path` reference dock.
 * @summary Each slot keeps the hook class the dock rendered before the theme extraction and adds
 * only palette utilities, so the dock follows the dark palette through `dark:` variants.
 * @property {string} root - Host hook class, flex-wrap layout, gap and padding of the row list.
 * @property {string} row - Pill-shaped mention row: inline layout, border, surface and rounding.
 * @property {string} path - Truncating path button with the strong text palette and its outline
 * focus indicator.
 * @property {string} remove - Removal button with the error text palette and the same outline
 * focus indicator.
 * @interface IAtFileDockTheme
 * @memberOf module:files/components/at-file-dock/theme
 */
export interface IAtFileDockTheme {
  readonly root: string;
  readonly row: string;
  readonly path: string;
  readonly remove: string;
}

/**
 * @description Theme of the `@path` reference dock.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link IAtFileDockTheme} is covered.
 * @const atFileDockTheme
 * @type {IAtFileDockTheme}
 * @memberOf module:files/components/at-file-dock/theme
 */
export const atFileDockTheme = {
  root: 'at-file-dock flex flex-wrap gap-[0.35rem] px-[0.15rem] py-[0.3rem]',
  row: 'at-file-dock__row inline-flex items-center gap-[0.15rem] rounded-full border border-gray-200 bg-white px-[0.3rem] py-[0.1rem] dark:border-gray-700 dark:bg-white/[0.03]',
  path: 'at-file-dock__path max-w-72 cursor-pointer overflow-hidden border-0 bg-transparent text-[0.74rem] text-ellipsis whitespace-nowrap text-gray-900 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-primary-500 dark:text-white dark:focus-visible:outline-primary-400',
  remove:
    'at-file-dock__remove cursor-pointer border-0 bg-transparent text-[0.9rem] leading-none text-error-600 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-primary-500 dark:text-error-400 dark:focus-visible:outline-primary-400',
} as const satisfies IAtFileDockTheme;
