/**
 * @module lib/components/utils/logo/theme
 * @description Class map for the logo component.
 * @summary Keeps the logo's layout, state and reveal-transition classes in one place. The
 * collapsed and expanded slots drive a CSS-only crossfade with a left-to-right clip reveal
 * (0.15s, half the `ion-menu` width rule, with the same easing),
 * synchronized with the menu rail width. Optional dimension inputs feed the
 * `--dcf-logo-icon-w` and `--dcf-logo-logo-w` custom properties bound on the root and the
 * image style bindings.
 */

/**
 * @description Class slots for the logo's root, image states and optional text.
 * @property {string} root - Root positioning, width and caller class boundary.
 * @property {string} iconCollapsed - Visible rail icon (centered on the root) with the group hover/focus crossfade.
 * @property {string} iconExpanded - Hidden expanded icon anchored to the full logo's left edge.
 * @property {string} stackCollapsed - Shared stage sized to the icon; expands on group hover/focus.
 * @property {string} stackExpanded - Shared stage sized to the full logo.
 * @property {string} fullCollapsed - Hidden full-logo wrapper with the group hover/focus reveal.
 * @property {string} fullExpanded - Visible full-logo wrapper while expanded.
 * @property {string} logoLight - Light-scheme full-logo fallback size and visibility classes.
 * @property {string} logoDark - Dark-scheme full-logo fallback size and visibility classes.
 * @property {string} logoLightSized - Light-scheme classes that preserve caller-supplied image dimensions.
 * @property {string} logoDarkSized - Dark-scheme classes that preserve caller-supplied image dimensions.
 * @property {string} textCollapsed - Hidden text wrapper with the group hover/focus reveal and anchored offset.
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
  readonly stackCollapsed: string;
  readonly stackExpanded: string;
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
  root: 'relative flex w-full items-center min-w-0',
  iconCollapsed:
    'dcf-logo-icon absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 size-[calc(var(--dcf-control-height)*2/3)] max-w-none shrink-0 visible opacity-100 transition-[opacity,visibility] duration-150 ease-in-out group-hover:invisible group-hover:opacity-0 group-hover:delay-200 group-focus-within:invisible group-focus-within:opacity-0 group-focus-within:delay-200',
  iconExpanded:
    'dcf-logo-icon absolute left-0 top-1/2 -translate-y-1/2 size-[calc(var(--dcf-control-height)*2/3)] max-w-none shrink-0 invisible opacity-0 transition-[opacity,visibility] duration-150 ease-in-out',
  stackCollapsed:
    'flex shrink-0 items-center w-(--dcf-logo-icon-w) group-hover:w-(--dcf-logo-logo-w) group-focus-within:w-(--dcf-logo-logo-w)',
  stackExpanded: 'flex shrink-0 items-center w-(--dcf-logo-logo-w)',
  fullCollapsed:
    'dcf-logo-full flex w-max shrink-0 items-center invisible opacity-0 [clip-path:inset(0_100%_0_0)] transition-[opacity,visibility,clip-path] duration-150 ease-in-out group-hover:visible group-hover:opacity-100 group-hover:[clip-path:inset(0_0_0_0)] group-hover:delay-200 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:[clip-path:inset(0_0_0_0)] group-focus-within:delay-200',
  fullExpanded:
    'dcf-logo-full flex w-max shrink-0 items-center visible opacity-100 [clip-path:inset(0_0_0_0)] transition-[opacity,visibility,clip-path] duration-150 ease-in-out',
  logoLight: 'h-[calc(var(--dcf-control-height)*2/3)] w-[calc(var(--dcf-control-height)*7/3)] max-w-full dark:hidden',
  logoDark:
    'hidden h-[calc(var(--dcf-control-height)*2/3)] w-[calc(var(--dcf-control-height)*7/3)] max-w-full dark:block',
  logoLightSized:
    'h-[calc(var(--dcf-control-height)*2/3)] w-[calc(var(--dcf-control-height)*7/3)] max-w-none shrink-0 dark:hidden',
  logoDarkSized:
    'hidden h-[calc(var(--dcf-control-height)*2/3)] w-[calc(var(--dcf-control-height)*7/3)] max-w-none shrink-0 dark:block',
  textCollapsed:
    'dcf-logo-text flex flex-col min-w-0 shrink-0 ml-[calc(var(--dcf-logo-logo-w)_-_var(--dcf-logo-icon-w)_+_0.75rem)] invisible opacity-0 [clip-path:inset(0_100%_0_0)] transition-[opacity,visibility,clip-path] duration-150 ease-in-out group-hover:visible group-hover:opacity-100 group-hover:shrink group-hover:ml-3 group-hover:[clip-path:inset(0_0_0_0)] group-hover:delay-200 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:shrink group-focus-within:ml-3 group-focus-within:[clip-path:inset(0_0_0_0)] group-focus-within:delay-200',
  textExpanded:
    'dcf-logo-text flex flex-col min-w-0 ml-3 visible opacity-100 [clip-path:inset(0_0_0_0)] transition-[opacity,visibility,clip-path] duration-150 ease-in-out',
  title: 'dcf-logo-title truncate text-base font-semibold leading-tight tracking-tight text-gray-900 dark:text-white',
  subtitle: 'dcf-logo-subtitle truncate text-xs text-gray-500 dark:text-gray-400',
} as const satisfies ILogoTheme;
