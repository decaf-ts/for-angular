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
