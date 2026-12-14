/**
 * @module for-angular/graph/components/graph-renderer/graph-node-picker
 * @summary Trigger-first, grouped, keyboard-friendly node picker helpers (P1-09, §4.2 / UI9).
 * @description Pure, framework-free helpers backing the two-step creation picker:
 * it classifies catalogue entries into the trigger/action steps, groups them into
 * the report's discovery categories (AI / App / Data / Flow / Core / Human
 * review), and persists the user's recent/favorite node kinds. Keeping this logic
 * out of the component makes the picker behaviour testable without mounting the
 * `ng-diagram` canvas.
 */
import type { GraphPaletteEntry } from '../../utils';

/** Step of the trigger-first creation flow. */
export type GraphPaletteStep = 'trigger' | 'action' | 'all';

/** Surface the palette is currently presenting. */
export type GraphPaletteMode = 'nodes' | 'commands';

/** One rendered discovery group of the palette. */
export interface GraphPaletteGroup {
  /** Stable group id used for tracking and ARIA labelling. */
  id: string;
  /** Human-readable group label (locale-resolved by the renderer). */
  label: string;
  /** Entries belonging to the group, already title-sorted. */
  entries: GraphPaletteEntry[];
}

/** One command exposed by the keyboard-first command palette. */
export interface GraphPaletteCommand {
  /** Stable command id. */
  id: string;
  /** Human-readable command label. */
  label: string;
  /** Extra search terms (shortcut, synonyms). */
  keywords: string;
  /** Runs the command. */
  run: () => void;
}

const TRIGGER_KIND_PREFIX = 'core.trigger.';

/**
 * Whether a palette entry creates a workflow trigger (vs. an action node).
 *
 * @param entry - The palette entry to classify.
 * @returns `true` for trigger nodes; `false` otherwise.
 */
export function isTriggerPaletteEntry(entry: GraphPaletteEntry): boolean {
  return (
    entry.kind.startsWith(TRIGGER_KIND_PREFIX) ||
    (entry.category ?? '').trim().toLowerCase().startsWith('trigger')
  );
}

interface GroupDefinition {
  id: string;
  label: string;
  matches: (entry: GraphPaletteEntry) => boolean;
}

/**
 * Canonical discovery groups, in render order (report 09 §4.2). Matching is
 * deliberately coarse so backend categories that do not use the report's exact
 * vocabulary still land in a sensible group.
 */
const GROUP_DEFINITIONS: GroupDefinition[] = [
  {
    id: 'triggers',
    label: 'Triggers',
    matches: (entry) => isTriggerPaletteEntry(entry),
  },
  {
    id: 'ai',
    label: 'AI',
    matches: (entry) =>
      /agent|ai\b|model|memory|workspace|prompt|llm|embed|completion/i.test(
        categoryOrKind(entry)
      ),
  },
  {
    id: 'app',
    label: 'App',
    matches: (entry) =>
      /\bapps?\b|application|integration|connector|service|vendor|api\b|http|webhook/i.test(
        categoryOrKind(entry)
      ),
  },
  {
    id: 'data',
    label: 'Data',
    matches: (entry) =>
      /data|storage|database|file|blob|bucket|record|query/i.test(categoryOrKind(entry)),
  },
  {
    id: 'flow',
    label: 'Flow',
    matches: (entry) =>
      /flow|loop|condition|control|switch|branch|human/i.test(categoryOrKind(entry)) &&
      !/human/i.test(categoryOrKind(entry)),
  },
  {
    id: 'human',
    label: 'Human review',
    matches: (entry) => /human|approval|review/i.test(categoryOrKind(entry)),
  },
  {
    id: 'core',
    label: 'Core',
    matches: () => true,
  },
];

function categoryOrKind(entry: GraphPaletteEntry): string {
  const category = (entry.category ?? '').trim();
  return category ? `${category} ${entry.kind}` : entry.kind;
}

/**
 * Resolves the discovery group of one palette entry.
 *
 * @param entry - The palette entry to group.
 * @returns The canonical group id (`triggers`, `ai`, `app`, `data`, `flow`,
 * `human`, or `core`).
 */
export function graphPaletteGroupIdOf(entry: GraphPaletteEntry): string {
  if (isTriggerPaletteEntry(entry)) return 'triggers';
  const definition = GROUP_DEFINITIONS.find(
    (candidate) => candidate.id !== 'triggers' && candidate.matches(entry)
  );
  return definition?.id ?? 'core';
}

/**
 * Groups palette entries for display, preserving the canonical group order and
 * omitting empty groups. Within a group entries keep the catalogue's title sort.
 *
 * @param entries - The (already filtered) entries to group.
 * @returns The non-empty groups in render order.
 */
export function graphPaletteGroupsOf(entries: GraphPaletteEntry[]): GraphPaletteGroup[] {
  const buckets = new Map<string, GraphPaletteEntry[]>();
  for (const entry of entries) {
    const id = graphPaletteGroupIdOf(entry);
    const bucket = buckets.get(id);
    if (bucket) bucket.push(entry);
    else buckets.set(id, [entry]);
  }
  return GROUP_DEFINITIONS.filter((definition) => buckets.has(definition.id)).map(
    (definition) => ({
      id: definition.id,
      label: definition.label,
      entries: buckets.get(definition.id) ?? [],
    })
  );
}

/** Storage key for the recently used node kinds. */
export const GRAPH_PALETTE_RECENTS_KEY = 'decaf.graph.palette.recents.v1';
/** Storage key for the favorite node kinds. */
export const GRAPH_PALETTE_FAVORITES_KEY = 'decaf.graph.palette.favorites.v1';
/** Maximum number of recent node kinds kept. */
export const GRAPH_PALETTE_MAX_RECENTS = 6;

function readKindList(key: string): string[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((value): value is string => typeof value === 'string');
  } catch {
    return [];
  }
}

function writeKindList(key: string, values: string[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(values));
  } catch {
    // A full or blocked storage must never break the editor; preferences are a
    // progressive enhancement over the manifest-driven catalogue.
  }
}

/**
 * Reads the persisted recently-added node kinds (newest first).
 *
 * @returns The stored node kinds, or an empty array when unavailable/corrupt.
 */
export function readGraphPaletteRecents(): string[] {
  return readKindList(GRAPH_PALETTE_RECENTS_KEY);
}

/**
 * Reads the persisted favorite node kinds.
 *
 * @returns The stored node kinds, or an empty array when unavailable/corrupt.
 */
export function readGraphPaletteFavorites(): string[] {
  return readKindList(GRAPH_PALETTE_FAVORITES_KEY);
}

/**
 * Records a node kind as the most recent addition and persists the capped list.
 *
 * @param kind - The added node kind.
 * @returns The updated recents list (newest first).
 */
export function recordGraphPaletteRecent(kind: string): string[] {
  const next = [kind, ...readGraphPaletteRecents().filter((value) => value !== kind)].slice(
    0,
    GRAPH_PALETTE_MAX_RECENTS
  );
  writeKindList(GRAPH_PALETTE_RECENTS_KEY, next);
  return next;
}

/**
 * Toggles a node kind in the favorites list and persists the result.
 *
 * @param kind - The node kind to favorite/unfavorite.
 * @returns The updated favorites list.
 */
export function toggleGraphPaletteFavorite(kind: string): string[] {
  const current = readGraphPaletteFavorites();
  const next = current.includes(kind)
    ? current.filter((value) => value !== kind)
    : [...current, kind];
  writeKindList(GRAPH_PALETTE_FAVORITES_KEY, next);
  return next;
}
