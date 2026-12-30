/**
 * @module lib/components/imenu/theme
 * @description Component-specific constants of the ionic menu variant.
 * @summary Holds the hover debounce delays that mirror the ew-frontend sidebar interaction:
 * the hover expansion writes the real collapsed state (never a CSS-only reveal), so a
 * completed navigation collapses an expanded unpinned rail even with the pointer still
 * over the panel.
 */

/**
 * @description Delay in ms before a mouseenter expands the unpinned rail.
 * @summary Small debounce so a pointer crossing the rail does not flash it open.
 * @const IMENU_HOVER_OPEN_DELAY
 * @type {number}
 * @memberOf module:lib/components/imenu/theme
 */
export const IMENU_HOVER_OPEN_DELAY = 200;

/**
 * @description Delay in ms before a mouseleave collapses the expanded unpinned rail.
 * @summary Longer than the open delay so quick pointer exits during use do not collapse it.
 * @const IMENU_HOVER_CLOSE_DELAY
 * @type {number}
 * @memberOf module:lib/components/imenu/theme
 */
export const IMENU_HOVER_CLOSE_DELAY = 1000;

/**
 * @description Placement of the sidebar collapse button in the desktop menu header.
 * @summary `inline` puts the icon-only control on the logo row (over the logo in the collapsed
 * rail); `below` stacks the labelled control under the logo (the former layout).
 * @typedef {'inline' | 'below'} CollapseButtonPosition
 * @memberOf module:lib/components/imenu/theme
 */
export type CollapseButtonPosition = 'inline' | 'below';

/**
 * @description Which horizontal separator lines the menu renders.
 * @summary `top` is the line under the logo, `bottom` the line above the footer, `all` both and
 * `none` neither. The vertical edge between menu and page is not controlled here.
 * @typedef {'none' | 'top' | 'bottom' | 'all'} MenuBorders
 * @memberOf module:lib/components/imenu/theme
 */
export type MenuBorders = 'none' | 'top' | 'bottom' | 'all';
