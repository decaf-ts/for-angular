/**
 * @module files/components/at-file-composer/theme
 * @description Theme of the `@path` reference composer.
 * @summary Holds the class slots rendered by {@link AtFileComposerComponent}; every slot is a plain
 * Tailwind class string with its `dark:` counterparts in the same string, so light and dark never
 * drift apart. The legacy `at-file-composer*` hook classes ride along the slots as stable selectors
 * for existing consumers and specs.
 */

/**
 * @description Tailwind class slots rendered by the `@path` reference composer.
 * @summary Each slot keeps the hook class the composer rendered before the theme extraction and
 * adds only palette utilities, so the composer follows the dark palette through `dark:` variants.
 * @property {string} root - Host hook class, column layout and gap around the dock, surface and
 * error block.
 * @property {string} surface - Positioning context of the picker above the chat composer.
 * @property {string} picker - Absolute picker panel anchored above the chat composer input.
 * @property {string} error - Error paragraph with the error palette and its small type size.
 * @interface IAtFileComposerTheme
 * @memberOf module:files/components/at-file-composer/theme
 */
export interface IAtFileComposerTheme {
  readonly root: string;
  readonly surface: string;
  readonly picker: string;
  readonly error: string;
}

/**
 * @description Theme of the `@path` reference composer.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link IAtFileComposerTheme} is covered.
 * @const atFileComposerTheme
 * @type {IAtFileComposerTheme}
 * @memberOf module:files/components/at-file-composer/theme
 */
export const atFileComposerTheme = {
  root: 'at-file-composer flex flex-col gap-[0.15rem]',
  surface: 'at-file-composer__surface relative',
  picker: 'at-file-composer__picker absolute bottom-[calc(100%+0.35rem)] left-0 right-0 z-20',
  error: 'at-file-composer__error m-0 mt-[0.2rem] text-[0.72rem] text-error-600 dark:text-error-400',
} as const satisfies IAtFileComposerTheme;
