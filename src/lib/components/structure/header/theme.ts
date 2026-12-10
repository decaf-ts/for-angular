/**
 * @module lib/components/structure/header/theme
 * @description Theme of the header component.
 * @summary Holds the template class slots consumed by {@link DcfHeaderComponent}: the sticky
 * top bar itself, the menu-toggle and back buttons, the title, the right-side control group and
 * the theme toggle.
 */

/**
 * @description Class map describing the visual contract of the header component.
 * @summary Every slot is a plain Tailwind class string; a class that changes between palettes
 * carries its `dark:` counterpart in the same string. The caller's `className()` classes are
 * appended by the template next to the `header` slot.
 * @property {string} header - Sticky top-bar root element; the template concatenates the
 * caller's `elementClass()` after it.
 * @property {string} menuToggle - Menu-toggle button in the left group.
 * @property {string} backButton - Back-navigation button in the left group.
 * @property {string} title - Truncating page title heading.
 * @property {string} controls - Right-aligned group holding the search and theme toggle.
 * @property {string} themeToggle - Theme toggle button inside the control group.
 * @interface IHeaderTheme
 * @memberOf module:lib/components/structure/header/theme
 */
export interface IHeaderTheme {
  readonly header: string;
  readonly menuToggle: string;
  readonly backButton: string;
  readonly title: string;
  readonly controls: string;
  readonly themeToggle: string;
}

/**
 * @description Theme of the header component.
 * @summary Written with `as const satisfies IHeaderTheme` so the literal class strings survive
 * while the compiler checks the slot set against the interface.
 * @const headerTheme
 * @type {IHeaderTheme}
 * @memberOf module:lib/components/structure/header/theme
 */
export const headerTheme = {
  header:
    'dcf-header sticky top-0 z-40 flex w-full items-center gap-2 border-b border-gray-200 bg-white px-3.75 py-3 dark:border-gray-800 dark:bg-gray-900 min-[640px]:px-7.5 min-[992px]:px-10 sm:gap-4',
  menuToggle: 'dcf-header-menu-toggle',
  backButton: 'dcf-header-back-button',
  title: 'dcf-header-title min-w-0 flex-1 truncate text-base font-semibold text-gray-900 dark:text-white',
  controls: 'dcf-header-controls ml-auto flex items-center gap-2 sm:gap-3',
  themeToggle: 'dcf-header-theme-toggle',
} as const satisfies IHeaderTheme;
