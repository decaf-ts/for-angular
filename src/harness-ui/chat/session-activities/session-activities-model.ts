import type {
  SessionActivityContribution,
  SessionActivityItem,
  SessionActivityItemStatus,
} from "@decaf-ts/ui-decorators/plugin";
import { SESSION_ACTIVITY_ITEM_STATUSES } from "@decaf-ts/ui-decorators/plugin";

/**
 * @description Default sort order for an activity section.
 * @summary Matches the upstream Session-panel default; a contributor may lower
 * or raise it to position its section relative to the others.
 * @constant
 * @type {number}
 * @memberOf module:for-angular/harness-ui/chat
 */
export const SESSION_ACTIVITY_DEFAULT_ORDER = 200;

/**
 * @description One contributed Session activity section ready to render.
 * @summary A contributor's section after projection from a
 * `session-activity` contribution: a stable `key`, a display `label`, an optional
 * `uncounted` flag, and its live items. `enabled` defaults to `true`; a section
 * registered as disabled is omitted entirely, so no header or empty card
 * remains.
 * @interface HarnessSessionActivitySection
 * @memberOf module:for-angular/harness-ui/chat
 */
export interface HarnessSessionActivitySection {
  /** Stable identity used for tracking and reconciliation. */
  readonly key: string;
  /** Contributor-defined section id. */
  readonly id: string;
  /** Owning plugin id, when the section came from a plugin. */
  readonly pluginId?: string;
  /** Human-readable section heading, or a locale key resolved by the host. */
  readonly label: string;
  /** Ascending order; lower sections render first. */
  readonly order?: number;
  /** When `true` the section reports work without a visible count. */
  readonly uncounted?: boolean;
  /** Whether the section is contributed by an enabled plugin. */
  readonly enabled?: boolean;
  /** Current activity items for the section. */
  readonly items: readonly SessionActivityItem[];
}

/**
 * @description A non-empty activity section with its derived count.
 * @interface HarnessSessionActivityView
 * @memberOf module:for-angular/harness-ui/chat
 */
export interface HarnessSessionActivityView {
  /** Stable identity used for tracking and reconciliation. */
  readonly key: string;
  /** Contributor-defined section id. */
  readonly id: string;
  /** Human-readable section heading. */
  readonly label: string;
  /** Number of visible items in the section. */
  readonly count: number;
  /** When `true` the section reports work without a visible count. */
  readonly uncounted: boolean;
  /** Current activity items for the section. */
  readonly items: readonly SessionActivityItem[];
}

const STATUS_SET = new Set<string>(SESSION_ACTIVITY_ITEM_STATUSES);

/**
 * @description Narrows an unknown value to a known activity item status.
 * @param {unknown} value Value to test.
 * @return {boolean} `true` when the value is a known status.
 * @function isSessionActivityStatus
 * @memberOf module:for-angular/harness-ui/chat
 */
export function isSessionActivityStatus(
  value: unknown,
): value is SessionActivityItemStatus {
  return typeof value === "string" && STATUS_SET.has(value);
}

/**
 * @description Normalizes one raw activity item.
 * @summary Drops an item that has no usable id/text and coerces an unknown
 * status to `inactive`, so a malformed plugin value never renders half-formed.
 * @param {unknown} value Raw item value.
 * @return {SessionActivityItem | undefined} The normalized item, or `undefined`.
 * @function normalizeSessionActivityItem
 * @memberOf module:for-angular/harness-ui/chat
 */
export function normalizeSessionActivityItem(
  value: unknown,
): SessionActivityItem | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  const id = typeof record["id"] === "string" ? record["id"].trim() : "";
  const text = typeof record["text"] === "string" ? record["text"] : "";
  if (!id || !text.trim().length) return undefined;
  const status = isSessionActivityStatus(record["status"])
    ? record["status"]
    : "inactive";
  const detail =
    typeof record["detail"] === "string" && record["detail"].trim().length
      ? record["detail"]
      : undefined;
  const time = record["time"];
  const weight = record["weight"];
  return {
    id,
    status,
    text,
    ...(detail ? { detail } : {}),
    ...(typeof time === "number" || typeof time === "string" || time === null
      ? { time }
      : {}),
    ...(typeof weight === "number" && Number.isFinite(weight) ? { weight } : {}),
  };
}

function sectionKey(pluginId: string | undefined, id: string): string {
  return `${pluginId ?? "local"}:${id}`;
}

function compareSections(
  left: HarnessSessionActivitySection,
  right: HarnessSessionActivitySection,
): number {
  const leftOrder = left.order ?? SESSION_ACTIVITY_DEFAULT_ORDER;
  const rightOrder = right.order ?? SESSION_ACTIVITY_DEFAULT_ORDER;
  if (leftOrder !== rightOrder) return leftOrder - rightOrder;
  return left.key.localeCompare(right.key);
}

/**
 * @description Orders sections by `order` then `key`.
 * @param {HarnessSessionActivitySection[]} sections Sections to order.
 * @return {HarnessSessionActivitySection[]} A new, ordered list.
 * @function orderSessionActivitySections
 * @memberOf module:for-angular/harness-ui/chat
 */
export function orderSessionActivitySections(
  sections: readonly HarnessSessionActivitySection[],
): HarnessSessionActivitySection[] {
  return [...sections].sort(compareSections);
}

/**
 * @description Filters and derives renderable views from sections.
 * @summary Only enabled, non-empty sections are returned, so an empty or
 * disabled contributor produces no header and no card at all. Ordering matches
 * {@link orderSessionActivitySections}; the count is the visible item count.
 * @param {HarnessSessionActivitySection[]} sections Sections to view.
 * @return {HarnessSessionActivityView[]} Non-empty, ordered section views.
 * @function sessionActivityViews
 * @memberOf module:for-angular/harness-ui/chat
 */
export function sessionActivityViews(
  sections: readonly HarnessSessionActivitySection[],
): HarnessSessionActivityView[] {
  return orderSessionActivitySections(sections)
    .filter((section) => section.enabled !== false && section.items.length > 0)
    .map((section) => ({
      key: section.key,
      id: section.id,
      label: section.label,
      count: section.items.length,
      uncounted: section.uncounted === true,
      items: section.items,
    }));
}

/**
 * @description Projects `session-activity` contributions into sections.
 * @summary Applies the session scope, normalizes items, derives the label and
 * key, and keeps the last contribution per key (so a local registration can
 * override a catalog entry). Contributions scoped to another session are
 * omitted. The result is unordered; feed it to
 * {@link sessionActivityViews} for rendering.
 * @param {SessionActivityContribution[]} contributions Contributions to project.
 * @param {string} [sessionId] Active session id.
 * @return {HarnessSessionActivitySection[]} Projected sections.
 * @function projectSessionActivitySections
 * @memberOf module:for-angular/harness-ui/chat
 */
export function projectSessionActivitySections(
  contributions: readonly SessionActivityContribution[],
  sessionId?: string,
): HarnessSessionActivitySection[] {
  const byKey = new Map<string, HarnessSessionActivitySection>();
  for (const contribution of contributions) {
    const data = contribution.data;
    const scopedSessionId =
      data && typeof data.sessionId === "string" ? data.sessionId : undefined;
    if (scopedSessionId && sessionId && scopedSessionId !== sessionId) continue;
    if (scopedSessionId && !sessionId) continue;
    const rawItems = data && Array.isArray(data.items) ? data.items : [];
    const items = rawItems
      .map((item) => normalizeSessionActivityItem(item))
      .filter((item): item is SessionActivityItem => item !== undefined);
    const key = sectionKey(contribution.pluginId, contribution.id);
    byKey.set(key, {
      key,
      id: contribution.id,
      pluginId: contribution.pluginId,
      label: contribution.title ?? contribution.label ?? contribution.id,
      order: contribution.order,
      uncounted: data?.uncounted === true,
      enabled: true,
      items,
    });
  }
  return [...byKey.values()];
}

/**
 * @description Reversible in-memory registry of Session activity sections.
 * @summary Hosts that need local (non-catalog) registrations use this to add,
 * replace, and unwind sections. Registering an existing key replaces it and
 * returns an idempotent disposer that restores the previous section; `sections`
 * returns enabled sections in order, and `views` drops empty ones. The registry
 * never mutates the sections it is given.
 * @class SessionActivityRegistry
 * @memberOf module:for-angular/harness-ui/chat
 */
export class SessionActivityRegistry {
  private readonly entries = new Map<string, HarnessSessionActivitySection>();

  /**
   * @description Registers or replaces a section.
   * @param {HarnessSessionActivitySection} section Section to register.
   * @return {function(): void} Idempotent disposer restoring the prior entry.
   */
  register(section: HarnessSessionActivitySection): () => void {
    const key = section.key || sectionKey(section.pluginId, section.id);
    const normalized: HarnessSessionActivitySection = {
      ...section,
      key,
    };
    const previous = this.entries.get(key);
    this.entries.set(key, normalized);
    let disposed = false;
    return () => {
      if (disposed) return;
      disposed = true;
      if (this.entries.get(key) !== normalized) return;
      if (previous) this.entries.set(key, previous);
      else this.entries.delete(key);
    };
  }

  /**
   * @description Removes a section by key or id.
   * @param {string} keyOrId Section key or contributor id.
   * @return {boolean} `true` when a section was removed.
   */
  unregister(keyOrId: string): boolean {
    if (this.entries.delete(keyOrId)) return true;
    for (const [key, section] of this.entries) {
      if (section.id === keyOrId) {
        this.entries.delete(key);
        return true;
      }
    }
    return false;
  }

  /** @description Removes every registered section. */
  clear(): void {
    this.entries.clear();
  }

  /** @description Enabled sections in render order. */
  sections(): HarnessSessionActivitySection[] {
    return orderSessionActivitySections(
      [...this.entries.values()].filter((section) => section.enabled !== false),
    );
  }

  /** @description Non-empty, enabled section views in render order. */
  views(): HarnessSessionActivityView[] {
    return sessionActivityViews(this.sections());
  }

  /**
   * @description Number of items in a section.
   * @param {HarnessSessionActivitySection} section Section to count.
   * @return {number} Visible item count.
   */
  count(section: HarnessSessionActivitySection): number {
    return section.items.length;
  }

  /** @description Whether the registry has no enabled section. */
  get isEmpty(): boolean {
    return this.sections().length === 0;
  }
}
