/**
 * @module app/components/menu-footer/theme
 * @description Menu footer options and class hooks.
 */
import type { IButtonTheme } from '../../../lib/components/button/theme';
import { buttonTheme } from '../../../lib/components/button/theme';

/**
 * @description Component-owned visual hooks of the application menu footer.
 * @summary Holds the Tailwind class strings the footer template binds. Both states follow the
 * menu's own metrics: expanded rows match the generated footer items (control height, `px-2.5`,
 * 7/18 icon, `text-sm` label), and the collapsed rail renders the control-height square centred
 * in the rail with the 4/9 rail icon, so the projected logout row never overflows the 48px rail.
 * @interface IAppMenuFooterTheme
 * @property {string} root - Expanded footer wrapper classes (full width, inset like the menu items).
 * @property {string} rootCollapsed - Collapsed rail wrapper classes (no horizontal inset; the button centres itself).
 * @property {string} icon - Expanded logout icon classes (7/18 of the control height, like the menu row icons).
 * @property {string} iconCollapsed - Collapsed rail logout icon classes (4/9 of the control height, like the rail icons).
 * @property {string} label - Visible logout label classes.
 */
export interface IAppMenuFooterTheme {
  readonly root: string;
  readonly rootCollapsed: string;
  readonly icon: string;
  readonly iconCollapsed: string;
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
  rootCollapsed: 'dcf-app-menu-footer block w-full',
  icon: 'dcf-app-menu-footer__icon shrink-0 text-[length:calc(var(--dcf-control-height)*7/18)]',
  iconCollapsed: 'dcf-app-menu-footer__icon shrink-0 text-[length:calc(var(--dcf-control-height)*4/9)]',
  label: 'dcf-app-menu-footer__label truncate text-sm',
} as const satisfies IAppMenuFooterTheme;

/**
 * @description Transparent treatment of the footer button reading the menu row tokens.
 * @const appMenuFooterRowClear
 * @type {string}
 * @memberOf module:app/components/menu-footer/theme
 */
const appMenuFooterRowClear =
  'border-0 bg-transparent text-menu-muted hover:bg-menu-hover hover:text-menu-text';

/**
 * @description Builds the kit button theme override for one menu state.
 * @summary Merges the footer metrics over the kit button base theme, covering the full nested
 * records the button's `theme` input expects.
 * @param {string} size - Size slot replacement (height, width and padding).
 * @param {string} expandBlock - Expansion slot replacement for `expand="block"`.
 * @return {Partial<IButtonTheme>} Button theme override for the footer button.
 * @function menuFooterButtonTheme
 * @memberOf module:app/components/menu-footer/theme
 */
function menuFooterButtonTheme(size: string, expandBlock: string): Partial<IButtonTheme> {
  return {
    expand: { ...buttonTheme.expand, block: expandBlock },
    size: { ...buttonTheme.size, default: size },
    color: {
      ...buttonTheme.color,
      default: { ...buttonTheme.color.default, clear: appMenuFooterRowClear },
    },
  };
}

/**
 * @description Kit button theme overrides for the footer button, keyed by menu state.
 * @summary `expanded` matches a menu footer item row; `collapsed` is the centred rail square
 * (`--dcf-control-height`, no padding) so the content fits the 48px rail.
 * @const appMenuFooterButtonTheme
 * @type {Readonly<Record<'expanded' | 'collapsed', Partial<IButtonTheme>>>}
 * @memberOf module:app/components/menu-footer/theme
 */
export const appMenuFooterButtonTheme = {
  expanded: menuFooterButtonTheme('h-(--dcf-control-height) px-2.5 text-sm', 'flex w-full'),
  collapsed: menuFooterButtonTheme(
    'h-(--dcf-control-height) w-(--dcf-control-height) p-0 text-sm',
    'mx-auto flex w-(--dcf-control-height)'
  ),
} as const satisfies Readonly<Record<'expanded' | 'collapsed', Partial<IButtonTheme>>>;
