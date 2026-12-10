/**
 * @module app/components/menu-footer/theme
 * @description Menu footer options and class hooks.
 */

/**
 * @description Component-owned visual hooks of the application menu footer.
 * @summary Holds the Tailwind class strings the footer template binds; the wrapper aligns with
 * the menu's item metrics (24px icon, `px-3 py-2` rows) so the custom footer reads like the
 * generated footer items it replaces.
 * @interface IAppMenuFooterTheme
 * @property {string} root - Footer wrapper classes (full width, one row).
 * @property {string} icon - Logout icon classes inside the button content.
 * @property {string} label - Visible logout label classes (hidden by the collapsed rail via the menu's group utilities are not relied on; the component branches on `NgxMenuService.collapsed()`).
 */
export interface IAppMenuFooterTheme {
  readonly root: string;
  readonly icon: string;
  readonly label: string;
}

/**
 * @description Tailwind class strings used by the application menu footer.
 * @const appMenuFooterTheme
 * @type {IAppMenuFooterTheme}
 * @memberOf module:app/components/menu-footer/theme
 */
export const appMenuFooterTheme = {
  root: 'dcf-app-menu-footer block w-full px-2',
  icon: 'dcf-app-menu-footer__icon size-6 shrink-0',
  label: 'dcf-app-menu-footer__label truncate text-theme-sm font-medium',
} as const satisfies IAppMenuFooterTheme;
