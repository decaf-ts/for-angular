import type { HarnessRailItem, HarnessRailItemId } from "../types";

/**
 * @description One top-level harness destination (Sessions, Board, Studio…).
 * @summary Declares the stable id, route, glyph and the capability plugins that
 * make the destination available. A destination with no `plugins` entry is a
 * core surface and is always available; one with a non-empty `plugins` list is
 * only offered when at least one of those plugins is enabled. This is what
 * keeps the shell from rendering a tab for a disabled or orphaned plugin.
 * @interface HarnessDestination
 * @category HarnessUI
 */
export interface HarnessDestination {
  /** Stable identifier, also used as the rail selection key. */
  id: HarnessRailItemId;
  /** Translation key for the visible label / accessible name. */
  labelKey: string;
  /** Router link target for the destination. */
  route: string;
  /** Single glyph rendered in the rail (aria-hidden in the UI). */
  icon: string;
  /** Capability plugins that enable the destination; empty/absent = core. */
  plugins?: readonly string[];
}

/**
 * @description Ordered Phase-2 top-level destinations from the Stage-2 proposal §4.1.
 * @summary Settings is intentionally excluded because it is rendered as a
 * global rail-footer action, not a tenth destination.
 * @type {readonly HarnessDestination[]}
 * @const HARNESS_DESTINATIONS
 * @category HarnessUI
 */
export const HARNESS_DESTINATIONS: readonly HarnessDestination[] = [
  { id: "chat", labelKey: "harness.nav.sessions", route: "/chat", icon: "◈" },
  {
    id: "workspaces",
    labelKey: "harness.nav.workspaces",
    route: "/workspaces",
    icon: "▦",
    plugins: ["harness-workspaces"],
  },
  {
    id: "projects",
    labelKey: "harness.nav.projects",
    route: "/projects",
    icon: "⬡",
    plugins: ["harness-projects"],
  },
  {
    id: "board",
    labelKey: "harness.nav.board",
    route: "/board",
    icon: "▤",
    plugins: ["harness-board"],
  },
  {
    id: "graph",
    labelKey: "harness.nav.graph",
    route: "/graph",
    icon: "⌗",
    plugins: ["harness-board"],
  },
  {
    id: "studio",
    labelKey: "harness.nav.studio",
    route: "/studio",
    icon: "✎",
    plugins: ["harness-studio-agents", "harness-studio-workflows"],
  },
  {
    id: "extensions",
    labelKey: "harness.nav.extensions",
    route: "/extensions",
    icon: "▨",
    plugins: ["harness-extensions-marketplace"],
  },
  {
    id: "evals",
    labelKey: "harness.nav.evals",
    route: "/evals",
    icon: "✓",
    plugins: ["harness-evals"],
  },
  {
    id: "usage",
    labelKey: "harness.nav.usage",
    route: "/usage",
    icon: "$",
    plugins: ["harness-cost"],
  },
  {
    id: "inbox",
    labelKey: "harness.nav.inbox",
    route: "/inbox",
    icon: "◍",
    plugins: ["harness-inbox"],
  },
  {
    id: "audit",
    labelKey: "harness.nav.audit",
    route: "/audit",
    icon: "☰",
    plugins: ["harness-audit"],
  },
  {
    id: "terminal",
    labelKey: "harness.nav.terminal",
    route: "/terminal",
    icon: ">_",
    plugins: ["harness-terminal"],
  },
];

/**
 * @description Whether a destination is available given the enabled plugins.
 * @summary Core destinations (no `plugins`) are always available; gated
 * destinations require at least one of their capability plugins to appear in
 * the enabled set. Matching is done on the plugin package/name substring so
 * `@decaf-ts/harness-board` and a short `harness-board` id both match.
 * @param {HarnessDestination} destination - destination to test.
 * @param {readonly string[]} enabledPlugins - names of enabled plugins.
 * @return {boolean} `true` when the destination should be offered.
 * @function isHarnessDestinationEnabled
 * @category HarnessUI
 */
export function isHarnessDestinationEnabled(
  destination: HarnessDestination,
  enabledPlugins: readonly string[],
): boolean {
  const required = destination.plugins;
  if (!required || required.length === 0) {
    return true;
  }
  return required.some((plugin) =>
    enabledPlugins.some((enabled) => pluginNameMatches(enabled, plugin)),
  );
}

function pluginNameMatches(enabled: string, required: string): boolean {
  const wanted = required.trim();
  if (!wanted) return false;
  const short = (enabled.trim().split("/").pop() ?? enabled).trim();
  if (short === wanted) return true;
  if (short === `harness-${wanted}`) return true;
  return wanted.startsWith("harness-") &&
    short === wanted.slice("harness-".length);
}

/**
 * @description Build rail items for the destinations currently enabled.
 * @summary Filters {@link HARNESS_DESTINATIONS} by {@link isHarnessDestinationEnabled}
 * and maps each surviving entry to a {@link HarnessRailItem} with the injected
 * label resolver and the active page marked via `active`. Disabled/orphan
 * destinations never appear, and `plugin`-gated entries are omitted entirely
 * rather than rendered disabled, so the rail only advertises live surfaces.
 * @param {object} options - build options.
 * @param {readonly string[]} options.enabledPlugins - names of enabled plugins.
 * @param {HarnessRailItemId} [options.activeId] - id of the current destination.
 * @param {function(string): string} options.label - translation resolver.
 * @param {readonly HarnessDestination[]} [options.destinations] - override list (tests).
 * @return {readonly HarnessRailItem[]} rail items in display order.
 * @function buildHarnessRailItems
 * @category HarnessUI
 */
export function buildHarnessRailItems(options: {
  enabledPlugins: readonly string[];
  activeId?: HarnessRailItemId;
  label: (labelKey: string) => string;
  destinations?: readonly HarnessDestination[];
}): readonly HarnessRailItem[] {
  const destinations = options.destinations ?? HARNESS_DESTINATIONS;
  return destinations
    .filter((destination) =>
      isHarnessDestinationEnabled(destination, options.enabledPlugins),
    )
    .map((destination) => {
      const label = options.label(destination.labelKey);
      return {
        id: destination.id,
        label,
        icon: destination.icon,
        ariaLabel: label,
        active: destination.id === options.activeId,
      } satisfies HarnessRailItem;
    });
}

/**
 * @description Resolve the destination id for a router URL.
 * @summary Matches the first path segment against the destination routes
 * (`/chat/123` → `chat`, `/studio/agents/x` → `studio`); unknown or root URLs
 * fall back to `chat`, the default landing destination.
 * @param {string} url - the router url (may include a query string).
 * @param {readonly HarnessDestination[]} [destinations] - override list (tests).
 * @return {HarnessRailItemId} the matching destination id.
 * @function activeDestinationId
 * @category HarnessUI
 */
export function activeDestinationId(
  url: string,
  destinations: readonly HarnessDestination[] = HARNESS_DESTINATIONS,
): HarnessRailItemId {
  const path = url.split("?")[0] ?? "";
  const first = path.split("/").filter((segment) => segment.length > 0)[0] ?? "";
  const match = destinations.find(
    (destination) => destination.route === `/${first}`,
  );
  return match ? match.id : "chat";
}
