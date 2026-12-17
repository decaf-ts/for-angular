/**
 * @module for-angular/slots
 * @description Public API for the `@decaf-ts/for-angular/slots` secondary entry point.
 * @summary Re-exports the framework-neutral contracts, the registry, the theme
 * isolation helpers, the Angular injection token and the outlet component.
 *
 * @link {@link SlotRegistry}
 */

export type {
  SlotComponent,
  SlotElectContext,
  SlotEntrySnapshot,
  SlotKind,
  SlotNodeSnapshot,
  SlotRegistration,
  SlotScope,
  SlotSelector,
  SlotSpec,
} from './contract';
export { SLOT_ROOT, SlotRegistry, normalizeSlotTheme } from './registry';
export {
  SLOT_SCOPE_ATTRIBUTE,
  SLOT_THEME_ATTRIBUTE,
  slotThemeAttributes,
  slotThemeScope,
  slotThemeToken,
  slotThemesMatch,
  type SlotThemeScope,
} from './theme';
export { SLOT_REGISTRY } from './tokens';
export { SlotOutletComponent } from './slot-outlet/slot-outlet.component';
