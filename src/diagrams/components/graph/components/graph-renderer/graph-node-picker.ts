/**
 * @module for-angular/graph/components/graph-renderer/graph-node-picker
 * @summary Trigger-first, categorised, keyboard-friendly node picker helpers (P1-09, §4.2 / UI9).
 * @description Pure, framework-free helpers backing the n8n-style creation picker:
 * it classifies catalogue entries into triggers and action categories (AI / App /
 * Data / Flow / Human review / Core), owns the typed navigation view model
 * (`trigger`, `next`, `category`, `other-ways`, `commands` surfaces with back
 * history), filters rows by query, and persists the user's recent/favorite node
 * kinds. Keeping this logic out of the component makes the picker behaviour
 * testable without mounting the `ng-diagram` canvas.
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
  /** Secondary line under the label, shown in the row like a node description. */
  description: string;
  /** Tabler icon name shown in the row's leading icon tile. */
  icon: string;
  /** Extra search terms (shortcut, synonyms). */
  keywords: string;
  /** Runs the command. */
  run: () => void;
}

const TRIGGER_KIND_PREFIXES = ['core.trigger.', 'core.agent.trigger.'] as const;

/**
 * Whether a node (palette entry or canvas node data) is a workflow trigger rather than an action.
 * Shared by the creation palette and the canvas node template so both agree on trigger nodes.
 *
 * @param entry - The palette entry or node data carrying `kind` and optional `category`.
 * @returns `true` for trigger nodes; `false` otherwise.
 */
export function isTriggerPaletteEntry(entry: Pick<GraphPaletteEntry, 'kind' | 'category'>): boolean {
  return (
    TRIGGER_KIND_PREFIXES.some((prefix) => entry.kind.startsWith(prefix)) ||
    (entry.category ?? '').trim().toLowerCase().startsWith('trigger')
  );
}

interface GroupDefinition {
  id: string;
  label: string;
  labelKey: string;
  description: string;
  descriptionKey: string;
  icon: string;
  matches: (entry: GraphPaletteEntry) => boolean;
}

/**
 * Canonical discovery groups, in render order (report 09 §4.2). Matching is
 * deliberately coarse so backend categories that do not use the report's exact
 * vocabulary still land in a sensible group. Every group also carries the
 * locale keys and the n8n-style icon shown by the palette views; the
 * `triggers` group is the trigger list, not an action category.
 */
const GROUP_DEFINITIONS: GroupDefinition[] = [
  {
    id: 'triggers',
    label: 'Triggers',
    labelKey: 'triggers_title',
    description: '',
    descriptionKey: '',
    icon: 'bolt',
    matches: (entry) => isTriggerPaletteEntry(entry),
  },
  {
    id: 'ai',
    label: 'AI',
    labelKey: 'category_ai',
    description: 'Build autonomous agents, summarize or search documents, etc.',
    descriptionKey: 'category_ai_description',
    icon: 'robot',
    matches: (entry) => /agent|ai\b|model|memory|workspace|prompt|llm|embed|completion/i.test(categoryOrKind(entry)),
  },
  {
    id: 'app',
    label: 'Action in an app',
    labelKey: 'category_app',
    description: 'Do something in an app or service like Google Sheets, Telegram or Notion',
    descriptionKey: 'category_app_description',
    icon: 'plug',
    matches: (entry) =>
      /\bapps?\b|application|integration|connector|service|vendor|api\b|http|webhook/i.test(categoryOrKind(entry)),
  },
  {
    id: 'data',
    label: 'Data transformation',
    labelKey: 'category_data',
    description: 'Manipulate, filter or convert data',
    descriptionKey: 'category_data_description',
    icon: 'database',
    matches: (entry) => /data|storage|database|file|blob|bucket|record|query/i.test(categoryOrKind(entry)),
  },
  {
    id: 'flow',
    label: 'Flow',
    labelKey: 'category_flow',
    description: 'Branch, merge or loop the flow, etc.',
    descriptionKey: 'category_flow_description',
    icon: 'git-branch',
    matches: (entry) =>
      /flow|loop|condition|control|switch|branch|human/i.test(categoryOrKind(entry)) &&
      !/human/i.test(categoryOrKind(entry)),
  },
  {
    id: 'human',
    label: 'Human review',
    labelKey: 'category_human',
    description: 'Get approval from a person before continuing',
    descriptionKey: 'category_human_description',
    icon: 'user-check',
    matches: (entry) => /human|approval|review/i.test(categoryOrKind(entry)),
  },
  {
    id: 'core',
    label: 'Core',
    labelKey: 'category_core',
    description: 'Run code, log messages, map data or pause the flow',
    descriptionKey: 'category_core_description',
    icon: 'box',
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
  const definition = GROUP_DEFINITIONS.find((candidate) => candidate.id !== 'triggers' && candidate.matches(entry));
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
  return GROUP_DEFINITIONS.filter((definition) => buckets.has(definition.id)).map((definition) => ({
    id: definition.id,
    label: definition.label,
    entries: buckets.get(definition.id) ?? [],
  }));
}

/** Surface one palette navigation view presents. */
export type GraphPaletteSurface = 'trigger' | 'next' | 'category' | 'other-ways' | 'commands';

/** One remembered view step of the palette back history. */
export interface GraphPaletteHistoryStep {
  /** Surface the step presented. */
  readonly surface: GraphPaletteSurface;
  /** Category id when the step was a category view, else `null`. */
  readonly categoryId: string | null;
  /** Whether the step belonged to the first-run trigger flow. */
  readonly firstRun: boolean;
}

/**
 * Typed navigation state of the add-node palette (n8n-style views). The renderer
 * holds one of these in a signal and renders it; every transition is a pure
 * helper of this module, so the navigation model needs no canvas or component.
 */
export interface GraphPaletteView {
  /** Surface the palette currently presents. */
  readonly surface: GraphPaletteSurface;
  /** Category id when {@link surface} is `category`, else `null`. */
  readonly categoryId: string | null;
  /**
   * Whether the view belongs to the first-run trigger flow: picking a trigger on
   * the `trigger` surface creates it and advances to `next`, and the first action
   * picked afterwards connects from that trigger.
   */
  readonly firstRun: boolean;
  /** Previous views, oldest first; the last step is the back target. */
  readonly history: readonly GraphPaletteHistoryStep[];
}

/** Locale key plus English fallback for one palette string. */
export interface GraphPaletteText {
  /** Locale key relative to `graph.editor.palette.`. */
  readonly key: string;
  /** English fallback used when the locale catalogue has no entry. */
  readonly fallback: string;
}

/** One n8n-style action category with the entries that land in it. */
export interface GraphPaletteCategory {
  /** Stable category id (`ai`, `app`, `data`, `flow`, `human`, `core`). */
  readonly id: string;
  /** Locale key of the category label, relative to `graph.editor.palette.`. */
  readonly labelKey: string;
  /** Locale key of the category description, relative to `graph.editor.palette.`. */
  readonly descriptionKey: string;
  /** English fallback label, also used for coarse query matching. */
  readonly label: string;
  /** English fallback description, also used for coarse query matching. */
  readonly description: string;
  /** Tabler icon name shown in the category row. */
  readonly icon: string;
  /** Non-trigger entries assigned to the category, title-sorted. */
  readonly entries: GraphPaletteEntry[];
}

function categoryDefinitionOf(categoryId: string): GroupDefinition | undefined {
  return GROUP_DEFINITIONS.find((definition) => definition.id === categoryId && definition.id !== 'triggers');
}

function categoryMatchesQuery(definition: GroupDefinition, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return (
    definition.label.toLowerCase().includes(needle) ||
    definition.description.toLowerCase().includes(needle) ||
    definition.id.includes(needle)
  );
}

/**
 * Whether a palette entry matches the palette search query. The comparison is a
 * case-insensitive substring match over title, kind, category and description;
 * an empty query matches every entry.
 *
 * @param entry - The palette entry to test.
 * @param query - The raw search query typed by the user.
 * @returns `true` when the entry should stay visible for the query.
 */
export function graphPaletteEntryMatches(entry: GraphPaletteEntry, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return (
    entry.title.toLowerCase().includes(needle) ||
    entry.kind.toLowerCase().includes(needle) ||
    (entry.category ?? '').toLowerCase().includes(needle) ||
    entry.description.toLowerCase().includes(needle)
  );
}

/**
 * Lists the non-empty action categories for the `next` and `other-ways` views,
 * in canonical render order. Trigger entries never belong to an action category;
 * categories without entries are omitted. With a query, a category stays when
 * its label/description matches the query or any entry in it matches.
 *
 * @param entries - Catalogue palette entries.
 * @param query - Optional search query filtering the categories.
 * @returns The non-empty categories in render order.
 */
export function graphPaletteCategoriesOf(entries: GraphPaletteEntry[], query = ''): GraphPaletteCategory[] {
  const buckets = new Map<string, GraphPaletteEntry[]>();
  for (const entry of entries) {
    if (isTriggerPaletteEntry(entry)) continue;
    const id = graphPaletteGroupIdOf(entry);
    const bucket = buckets.get(id);
    if (bucket) bucket.push(entry);
    else buckets.set(id, [entry]);
  }
  return GROUP_DEFINITIONS.filter((definition) => definition.id !== 'triggers')
    .filter((definition) => {
      const bucket = buckets.get(definition.id);
      if (!bucket?.length) return false;
      if (!query.trim()) return true;
      return categoryMatchesQuery(definition, query) || bucket.some((entry) => graphPaletteEntryMatches(entry, query));
    })
    .map((definition) => ({
      id: definition.id,
      labelKey: definition.labelKey,
      descriptionKey: definition.descriptionKey,
      label: definition.label,
      description: definition.description,
      icon: definition.icon,
      entries: buckets.get(definition.id) ?? [],
    }));
}

/**
 * Lists the entries of one action category for the `category` view. When the
 * query matches the category label or description itself, every entry of the
 * category stays visible; otherwise entries are filtered by
 * {@link graphPaletteEntryMatches}.
 *
 * @param entries - Catalogue palette entries.
 * @param categoryId - The category id being viewed.
 * @param query - Optional search query filtering the entries.
 * @returns The category's entries, title-sorted, filtered by the query.
 */
export function graphPaletteCategoryEntriesOf(
  entries: GraphPaletteEntry[],
  categoryId: string,
  query = ''
): GraphPaletteEntry[] {
  const definition = categoryDefinitionOf(categoryId);
  const inCategory = entries.filter(
    (entry) => !isTriggerPaletteEntry(entry) && graphPaletteGroupIdOf(entry) === categoryId
  );
  if (!query.trim()) return inCategory;
  if (definition && categoryMatchesQuery(definition, query)) return inCategory;
  return inCategory.filter((entry) => graphPaletteEntryMatches(entry, query));
}

/**
 * Lists the trigger entries for the `trigger` view, filtered by an optional
 * query.
 *
 * @param entries - Catalogue palette entries.
 * @param query - Optional search query filtering the triggers.
 * @returns Trigger entries, title-sorted, filtered by the query.
 */
export function graphPaletteTriggerEntriesOf(entries: GraphPaletteEntry[], query = ''): GraphPaletteEntry[] {
  return entries.filter((entry) => isTriggerPaletteEntry(entry) && graphPaletteEntryMatches(entry, query));
}

/**
 * Builds the view the palette opens on: the command surface for `commands`
 * mode, the first-run `trigger` step for an empty workflow and the `next`
 * category list otherwise.
 *
 * @param mode - `nodes` for the creation picker, `commands` for Cmd/Ctrl+K.
 * @param firstRun - Whether the workflow is empty and the trigger step has no pending add request.
 * @returns The initial palette view with empty history.
 */
export function graphPaletteInitialView(mode: GraphPaletteMode, firstRun: boolean): GraphPaletteView {
  if (mode === 'commands') {
    return { surface: 'commands', categoryId: null, firstRun: false, history: [] };
  }
  if (firstRun) {
    return { surface: 'trigger', categoryId: null, firstRun: true, history: [] };
  }
  return { surface: 'next', categoryId: null, firstRun: false, history: [] };
}

/**
 * Builds a fresh `trigger` view with empty history. Used by "Add another
 * trigger", which adds the trigger without the first-run edge flow.
 *
 * @param firstRun - Whether picking the trigger should start the first-run flow.
 * @returns The trigger view.
 */
export function graphPaletteTriggerView(firstRun: boolean): GraphPaletteView {
  return { surface: 'trigger', categoryId: null, firstRun, history: [] };
}

/**
 * Builds a `next` view. Used after the first trigger is placed and by the
 * "Add a node" command; when `from` is given that view is kept as the back
 * target (the command palette returns to the command list).
 *
 * @param firstRun - Whether a pending trigger awaits the action connection.
 * @param from - Optional view to remember as the back target.
 * @returns The next-step category view.
 */
export function graphPaletteNextView(firstRun: boolean, from?: GraphPaletteView): GraphPaletteView {
  const view: GraphPaletteView = { surface: 'next', categoryId: null, firstRun, history: [] };
  return from ? graphPaletteViewFrom(view, from) : view;
}

function graphPaletteHistoryStepOf(view: GraphPaletteView): GraphPaletteHistoryStep {
  return { surface: view.surface, categoryId: view.categoryId, firstRun: view.firstRun };
}

/**
 * Appends `from` to the back history of `view`, so the back button returns to it.
 *
 * @param view - The destination view.
 * @param from - The view to remember as the back target.
 * @returns The destination view carrying `from` at the top of its history.
 */
export function graphPaletteViewFrom(view: GraphPaletteView, from: GraphPaletteView): GraphPaletteView {
  return {
    ...view,
    history: [...from.history, graphPaletteHistoryStepOf(from)],
  };
}

/**
 * Drills into one action category, remembering the current view as the back
 * target and keeping its `firstRun` flag.
 *
 * @param view - The current view.
 * @param categoryId - The category to open.
 * @returns The category view.
 */
export function graphPaletteCategoryView(view: GraphPaletteView, categoryId: string): GraphPaletteView {
  return {
    surface: 'category',
    categoryId,
    firstRun: view.firstRun,
    history: [...view.history, graphPaletteHistoryStepOf(view)],
  };
}

/**
 * Opens the "Other ways…" all-categories view, remembering the current view as
 * the back target.
 *
 * @param view - The current view.
 * @returns The other-ways view.
 */
export function graphPaletteOtherWaysView(view: GraphPaletteView): GraphPaletteView {
  return {
    surface: 'other-ways',
    categoryId: null,
    firstRun: view.firstRun,
    history: [...view.history, graphPaletteHistoryStepOf(view)],
  };
}

/**
 * Whether the current view has a previous view to return to.
 *
 * @param view - The current view.
 * @returns `true` when a back action is available.
 */
export function graphPaletteCanGoBack(view: GraphPaletteView): boolean {
  return view.history.length > 0;
}

/**
 * Returns to the previous view by popping the history; a view without history
 * is returned unchanged.
 *
 * @param view - The current view.
 * @returns The previous view, or the same view when there is no history.
 */
export function graphPaletteBack(view: GraphPaletteView): GraphPaletteView {
  if (!view.history.length) return view;
  const step = view.history[view.history.length - 1];
  return {
    surface: step.surface,
    categoryId: step.categoryId,
    firstRun: step.firstRun,
    history: view.history.slice(0, -1),
  };
}

/**
 * Resolves the offcanvas title of a palette view.
 *
 * @param view - The current view.
 * @returns The locale key (relative to `graph.editor.palette.`) and English fallback.
 */
export function graphPaletteTitleOf(view: GraphPaletteView): GraphPaletteText {
  switch (view.surface) {
    case 'trigger':
      return { key: 'trigger_title', fallback: 'What triggers this workflow?' };
    case 'next':
      return { key: 'next_title', fallback: 'What happens next?' };
    case 'other-ways':
      return { key: 'other_ways_title', fallback: 'Other ways…' };
    case 'commands':
      return { key: 'commands_title', fallback: 'Command palette' };
    case 'category': {
      const definition = view.categoryId ? categoryDefinitionOf(view.categoryId) : undefined;
      if (definition) return { key: definition.labelKey, fallback: definition.label };
      return { key: 'other_ways_title', fallback: 'Other ways…' };
    }
  }
  return { key: 'other_ways_title', fallback: 'Other ways…' };
}

/**
 * Resolves the subtitle of a palette view. Only the trigger step carries one.
 *
 * @param view - The current view.
 * @returns The locale key (relative to `graph.editor.palette.`) and English
 * fallback, or `null` when the view has no subtitle.
 */
export function graphPaletteSubtitleOf(view: GraphPaletteView): GraphPaletteText | null {
  if (view.surface !== 'trigger') return null;
  return { key: 'trigger_subtitle', fallback: 'A trigger is a step that starts your workflow' };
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
  const next = current.includes(kind) ? current.filter((value) => value !== kind) : [...current, kind];
  writeKindList(GRAPH_PALETTE_FAVORITES_KEY, next);
  return next;
}
