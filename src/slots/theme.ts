/**
 * @module for-angular/slots/theme
 * @description Theme-isolation helpers for the slot registry and outlet.
 * @summary Two contributions may only share styles when both their scope and
 * theme match. These helpers normalize that pair into a stable token and the
 * DOM attributes the Angular outlet stamps on each rendered entry, so a
 * harness-specific theme can never leak into another scope's primitives.
 *
 * @link {@link slotThemeAttributes}
 */

import type { SlotScope } from "./contract";

/**
 * @description DOM attribute carrying an entry's isolation scope.
 * @type {string}
 */
export const SLOT_SCOPE_ATTRIBUTE = "data-decaf-slot-scope";

/**
 * @description DOM attribute carrying an entry's isolation theme.
 * @type {string}
 */
export const SLOT_THEME_ATTRIBUTE = "data-decaf-slot-theme";

/**
 * @description Normalized `{ scope, theme }` pair.
 * @interface SlotThemeScope
 */
export interface SlotThemeScope {
  readonly scope: SlotScope;
  readonly theme: string;
}

/**
 * @description Normalize a scope/theme pair.
 * @summary Missing scopes resolve to `root`; missing themes resolve to
 * `default`. The result is detached from the caller's object so it can be
 * keyed safely.
 * @param {SlotScope} [scope] - raw scope, if any.
 * @param {string} [theme] - raw theme token, if any.
 * @return {SlotThemeScope} the normalized pair.
 * @function slotThemeScope
 */
export function slotThemeScope(
  scope?: SlotScope,
  theme?: string
): SlotThemeScope {
  return {
    scope: scope ?? "root",
    theme: theme && theme.length > 0 ? theme : "default",
  };
}

/**
 * @description Stable, collision-free token for a scope/theme pair.
 * @summary Used as the isolation boundary: two entries are style-isolated
 * exactly when their tokens differ.
 * @param {SlotScope} [scope] - raw scope.
 * @param {string} [theme] - raw theme token.
 * @return {string} `"<scope>:<theme>"`.
 * @function slotThemeToken
 */
export function slotThemeToken(scope?: SlotScope, theme?: string): string {
  const normalized = slotThemeScope(scope, theme);
  return `${normalized.scope}:${normalized.theme}`;
}

/**
 * @description Whether two entries share a theme-isolation boundary.
 * @param {SlotScope} [leftScope] - first scope.
 * @param {string} [leftTheme] - first theme.
 * @param {SlotScope} [rightScope] - second scope.
 * @param {string} [rightTheme] - second theme.
 * @return {boolean} `true` when both scope and theme match.
 * @function slotThemesMatch
 */
export function slotThemesMatch(
  leftScope?: SlotScope,
  leftTheme?: string,
  rightScope?: SlotScope,
  rightTheme?: string
): boolean {
  return (
    slotThemeToken(leftScope, leftTheme) ===
    slotThemeToken(rightScope, rightTheme)
  );
}

/**
 * @description DOM attributes that isolate one entry's theme.
 * @summary The Angular outlet applies these to every mounted component so
 * scoped stylesheets can target `[data-decaf-slot-theme="..."]` without
 * affecting sibling entries.
 * @param {SlotScope} [scope] - entry scope.
 * @param {string} [theme] - entry theme.
 * @return {Record<string, string>} attribute map.
 * @function slotThemeAttributes
 */
export function slotThemeAttributes(
  scope?: SlotScope,
  theme?: string
): Record<string, string> {
  const normalized = slotThemeScope(scope, theme);
  return {
    [SLOT_SCOPE_ATTRIBUTE]: normalized.scope,
    [SLOT_THEME_ATTRIBUTE]: normalized.theme,
  };
}
