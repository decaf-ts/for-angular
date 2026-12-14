/**
 * @description Identifier of a harness rail item.
 * @typedef {string} HarnessRailItemId
 * @category HarnessUI
 */
export type HarnessRailItemId = string;

/**
 * @description One entry rendered by the harness rail.
 * @interface HarnessRailItem
 * @category HarnessUI
 */
export interface HarnessRailItem {
  /** Stable identifier used for tracking and selection. */
  id: HarnessRailItemId;
  /** Visible label, also used for the glyph fallback and accessible name. */
  label: string;
  /** Optional icon identifier; when absent the label's first letter is shown. */
  icon?: string;
  /** Optional badge value; `null` or an empty string hides it. */
  badge?: string | number | null;
  /** Marks the item as the current destination. */
  active?: boolean;
  /** Disables interaction with the item. */
  disabled?: boolean;
  /** Optional accessible name overriding `label`. */
  ariaLabel?: string;
}

/**
 * @description One entry rendered by the harness breadcrumb.
 * @interface HarnessBreadcrumbItem
 * @category HarnessUI
 */
export interface HarnessBreadcrumbItem {
  /** Stable identifier used for tracking. */
  id: string;
  /** Visible label. */
  label: string;
  /** Optional link target; when absent the item renders as a button. */
  href?: string;
  /** Marks the item as the current page. */
  current?: boolean;
}

/**
 * @description Category of a harness command.
 * @summary Known members are `navigation`, `action`, `plugin`, and `settings`;
 * any other string is also accepted for downstream categories.
 * @typedef {string} HarnessCommandCategory
 * @category HarnessUI
 */
export type HarnessCommandCategory =
  | "navigation"
  | "action"
  | "plugin"
  | "settings"
  | string;

/**
 * @description One command offered by the harness command palette.
 * @interface HarnessCommand
 * @category HarnessUI
 */
export interface HarnessCommand {
  /** Stable identifier used for tracking and selection. */
  id: string;
  /** Visible command label. */
  label: string;
  /** Optional category shown beside the label. */
  category?: HarnessCommandCategory;
  /** Optional extra search terms matched in addition to the label and id. */
  keywords?: readonly string[];
  /** Optional keyboard shortcut hint. */
  shortcut?: string;
  /** Disables selection of the command. */
  disabled?: boolean;
}
