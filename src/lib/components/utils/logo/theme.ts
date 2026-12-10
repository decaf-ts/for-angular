/**
 * @module lib/components/utils/logo/theme
 * @description Class map for the logo component.
 * @summary Keeps the logo's layout and state classes in one place; optional dimension inputs
 * override the size utility fallbacks through style bindings.
 */

/**
 * @description Class slots for the logo's root, image states and optional text.
 * @property {string} root - Root alignment and caller class boundary.
 * @property {string} iconCollapsed - Visible collapsed icon with hover and focus swap classes.
 * @property {string} iconExpanded - Hidden icon while the menu is expanded.
 * @property {string} fullCollapsed - Hidden full-logo wrapper with hover and focus swap classes.
 * @property {string} fullExpanded - Visible full-logo wrapper while expanded.
 * @property {string} logoLight - Light-scheme full-logo fallback size and visibility classes.
 * @property {string} logoDark - Dark-scheme full-logo fallback size and visibility classes.
 * @property {string} logoLightSized - Light-scheme classes that preserve caller-supplied image dimensions.
 * @property {string} logoDarkSized - Dark-scheme classes that preserve caller-supplied image dimensions.
 * @property {string} textCollapsed - Hidden text wrapper with hover and focus swap classes.
 * @property {string} textExpanded - Visible text wrapper while expanded.
 * @property {string} title - Brand title typography and truncation.
 * @property {string} subtitle - Muted subtitle typography and truncation.
 * @interface ILogoTheme
 * @memberOf module:lib/components/utils/logo/theme
 */
export interface ILogoTheme {
  readonly root: string;
  readonly iconCollapsed: string;
  readonly iconExpanded: string;
  readonly fullCollapsed: string;
  readonly fullExpanded: string;
  readonly logoLight: string;
  readonly logoDark: string;
  readonly logoLightSized: string;
  readonly logoDarkSized: string;
  readonly textCollapsed: string;
  readonly textExpanded: string;
  readonly title: string;
  readonly subtitle: string;
}

/**
 * @description CSS length accepted by the logo size inputs.
 * @summary String values pass through as CSS lengths; numbers mean pixels.
 * @typedef {string | number} LogoDimension
 * @memberOf module:lib/components/utils/logo/theme
 */
export type LogoDimension = string | number;

/**
 * @description Default class slots for the logo component.
 * @const logoTheme
 * @type {ILogoTheme}
 * @memberOf module:lib/components/utils/logo/theme
 */
export const logoTheme = {
  root: 'flex items-center gap-3 min-w-0',
  iconCollapsed: 'dcf-logo-icon h-8 w-8 max-w-none shrink-0 group-hover:hidden group-focus-within:hidden',
  iconExpanded: 'dcf-logo-icon h-8 w-8 max-w-none shrink-0 hidden',
  fullCollapsed:
    'dcf-logo-full flex min-w-0 items-center motion-reduce:transition-none hidden group-hover:flex group-focus-within:flex',
  fullExpanded: 'dcf-logo-full flex min-w-0 items-center motion-reduce:transition-none',
  logoLight: 'h-8 w-28 max-w-full dark:hidden',
  logoDark: 'hidden h-8 w-28 max-w-full dark:block',
  logoLightSized: 'h-8 w-28 max-w-none shrink-0 dark:hidden',
  logoDarkSized: 'hidden h-8 w-28 max-w-none shrink-0 dark:block',
  textCollapsed:
    'dcf-logo-text flex flex-col min-w-0 motion-reduce:transition-none hidden group-hover:flex group-focus-within:flex',
  textExpanded: 'dcf-logo-text flex flex-col min-w-0 motion-reduce:transition-none',
  title: 'dcf-logo-title truncate text-sm font-bold tracking-tight text-gray-900 dark:text-white',
  subtitle: 'dcf-logo-subtitle truncate text-xs text-gray-500 dark:text-gray-400',
} as const satisfies ILogoTheme;
