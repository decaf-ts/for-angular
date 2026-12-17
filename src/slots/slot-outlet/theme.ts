/**
 * @module slots/slot-outlet/theme
 * @description Theme of the slot outlet.
 * @summary Holds the class slots rendered by {@link SlotOutletComponent}. The outlet is a pure
 * composition surface: its host is `display: contents` and the only authored element is the
 * fallback wrapper, so the theme carries exactly one root slot with the existing `dcf-slot-outlet`
 * hook class and no palette utility. A palette or skin rule here would invent a look the outlet
 * never had.
 */

/**
 * @description Class slots rendered by the slot outlet.
 * @summary One root slot: the fallback wrapper keeps its hook class and adds nothing else. The
 * component exposes this map as `classes` because `theme` is already its public theme-token input.
 * @property {string} root - Fallback wrapper hook class; mounts no colour and no layout of its own.
 * @interface ISlotOutletTheme
 * @memberOf module:slots/slot-outlet/theme
 */
export interface ISlotOutletTheme {
  readonly root: string;
}

/**
 * @description Theme of the slot outlet.
 * @summary `as const satisfies` keeps the class string literal while the compiler enforces that
 * every slot of {@link ISlotOutletTheme} is covered.
 * @const slotOutletTheme
 * @type {ISlotOutletTheme}
 * @memberOf module:slots/slot-outlet/theme
 */
export const slotOutletTheme = {
  root: 'dcf-slot-outlet',
} as const satisfies ISlotOutletTheme;
