/**
 * @module for-angular/graph/components/graph-renderer/graph-renderer-palette
 * @summary Add-node and command palette state for the graph renderer.
 * @description Owns discovery entries, search/filtering, the trigger-first creation flow, favorites/recents, keyboard navigation and placement metrics.
 */
import { computed, signal, type ElementRef, type WritableSignal } from '@angular/core';
import type { GraphNodeManifest } from '@decaf-ts/as-graph/shared';
import type { GraphNodeCatalogService } from '../../catalog/GraphNodeCatalogService';
import type { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { ghostNodeStore } from '../../execution/GhostNodeStore';
import { graphInspection } from '../../execution/GraphInspectionStore';
import type { GraphTranslateService } from '../../i18n/graph-translate.service';
import {
  graphPaletteGroupsOf,
  isTriggerPaletteEntry,
  readGraphPaletteFavorites,
  readGraphPaletteRecents,
  recordGraphPaletteRecent,
  toggleGraphPaletteFavorite,
  type GraphPaletteCommand,
  type GraphPaletteGroup,
  type GraphPaletteMode,
  type GraphPaletteStep,
} from './graph-node-picker';
import { graphPaletteEntriesOf, type GraphPaletteEntry } from '../../utils';
import type { GraphDockTab } from './graph-renderer-panels';

/**
 * @description Dependencies injected into {@link GraphRendererPalette}.
 * @summary Supplies node manifests and live catalogue access, edit gating, the document store, translation, the palette root resolver and node/edge creation callbacks.
 * @interface GraphRendererPaletteDeps
 */
export interface GraphRendererPaletteDeps {
  /** @description Available node manifests driving palette discovery entries. */
  availableNodes: () => GraphNodeManifest[];
  /** @description Whether the selected engine allows editing the workflow. */
  canEditWorkflow: () => boolean;
  /** @description Document store owning the canonical workflow, when present. */
  documentStore: GraphWorkflowDocumentStore | null;
  /** @description Live accessor for the node catalogue service; read inside computed projections so catalogue changes re-evaluate status and failure state. */
  catalogService: () => GraphNodeCatalogService | null;
  /** @description Translation service resolving palette copy. */
  i18n: GraphTranslateService;
  /** @description Resolves the palette root element, when rendered. */
  paletteRoot: () => HTMLElement | null;
  /** @description Adds a node from a palette entry and optionally closes the palette. */
  addNode: (entry: GraphPaletteEntry, options?: { close?: boolean }) => { id: string } | null;
  /** @description Connects the trigger placed in step 1 to the action created in step 2. */
  connectTriggerToAction: (
    source: { nodeId: string; portId: string },
    entry: GraphPaletteEntry,
    targetNodeId: string
  ) => void;
  /** @description Resolves the default output port of a trigger palette entry. */
  paletteOutputPortOf: (entry: GraphPaletteEntry) => string;
  /** @description Activates a workflow-scoped tab in the inspector dock. */
  setActiveDockTab: (tab: GraphDockTab) => void;
  /** @description Reloads the node catalogue after a failed or degraded load. */
  reloadCatalogue: () => Promise<void>;
}

/**
 * @description Add-node and command palette state and interaction logic for the graph renderer.
 * @summary Handles discovery entries, search/filtering, trigger-first creation flow, favorites/recents, keyboard navigation and placement metrics.
 * @class GraphRendererPalette
 */
export class GraphRendererPalette {
  /** @description Whether the add-node/command palette popup is open. */
  readonly paletteOpen: WritableSignal<boolean> = signal(false);
  /**
   * Palette search query (R6, DECAF-50 gate-4 follow-up): the node add list
   * filters its manifest entries by title, kind, and category as the user types.
   */
  readonly paletteQuery: WritableSignal<string> = signal('');
  /** Which surface the popup presents: node discovery or the command palette (UI9). */
  readonly paletteMode: WritableSignal<GraphPaletteMode> = signal<GraphPaletteMode>('nodes');
  /** Current step of the trigger-first creation flow (§4.2). */
  readonly paletteStep: WritableSignal<GraphPaletteStep> = signal<GraphPaletteStep>('all');
  /** Whether the palette was opened as a first-run trigger → action flow. */
  readonly paletteTriggerFirst: WritableSignal<boolean> = signal(false);
  /** Whether the keyboard cheat sheet is expanded inside the picker. */
  readonly paletteShortcutsVisible: WritableSignal<boolean> = signal(false);
  /** Favorite node kinds (persisted, newest toggle wins). */
  readonly paletteFavorites: WritableSignal<string[]> = signal<string[]>(readGraphPaletteFavorites());
  /** Recently added node kinds (persisted, newest first). */
  readonly paletteRecents: WritableSignal<string[]> = signal<string[]>(readGraphPaletteRecents());
  /**
   * Viewport coordinates the add-node palette is anchored at when it was opened
   * from a loop ghost; null keeps the default button-anchored popup.
   */
  readonly paletteAnchor: WritableSignal<{ x: number; y: number } | null> = signal<{ x: number; y: number } | null>(
    null
  );
  /** Canvas-relative top offset (px) for the add-node palette actions. */
  readonly paletteTop: WritableSignal<number | null> = signal<number | null>(null);

  /**
   * Viewport-bounded max height (px) for the open palette popup, measured from
   * the space left inside the (clipping) canvas below the palette actions. On a
   * short phone the popup would otherwise overflow the canvas bottom and be
   * clipped, hiding the last node options.
   */
  readonly paletteMaxHeight: WritableSignal<number | null> = signal<number | null>(null);

  /**
   * Manifest-driven palette entries (P7 cutover §4.14): entries derive from
   * {@link GraphNodeManifest}s through {@link graphPaletteEntriesOf} — no node
   * constructors participate in discovery.
   */
  readonly paletteEntries = computed(() => graphPaletteEntriesOf(this.deps.availableNodes()));

  /**
   * Search-filtered palette entries (R6): the palette list renders these so the
   * search field filters the catalogue by title, kind, or category.
   */
  readonly filteredPaletteEntries = computed(() => {
    const query = this.paletteQuery().trim().toLowerCase();
    const entries = this.paletteEntries();
    if (!query) return entries;
    return entries.filter(
      (entry) =>
        entry.title.toLowerCase().includes(query) ||
        entry.kind.toLowerCase().includes(query) ||
        (entry.category ?? '').toLowerCase().includes(query)
    );
  });

  /** Whether the search query matched no catalogue entry (R6 empty state). */
  readonly paletteSearchEmpty = computed(
    () => this.paletteQuery().trim().length > 0 && this.filteredPaletteEntries().length === 0
  );

  /** Whether the current document has no member nodes yet (first-run trigger flow). */
  readonly graphEmpty = computed(() => {
    const document = this.deps.documentStore?.document();
    return !document || (document.nodes?.length ?? 0) === 0;
  });

  /**
   * Entries visible for the current step: step 1 lists triggers, step 2 lists
   * everything else, and the general "add a node" step shows both.
   */
  readonly paletteStepEntries = computed<GraphPaletteEntry[]>(() => {
    const entries = this.filteredPaletteEntries();
    switch (this.paletteStep()) {
      case 'trigger':
        return entries.filter((entry) => isTriggerPaletteEntry(entry));
      case 'action':
        return entries.filter((entry) => !isTriggerPaletteEntry(entry));
      default:
        return entries;
    }
  });

  /** Step entries grouped into the report's discovery categories. */
  readonly paletteGroups = computed<GraphPaletteGroup[]>(() => graphPaletteGroupsOf(this.paletteStepEntries()));

  /** Favorite entries within the current step/query, in catalog order. */
  readonly paletteFavoriteEntries = computed<GraphPaletteEntry[]>(() => {
    const favorites = this.paletteFavorites();
    return this.paletteStepEntries().filter((entry) => favorites.includes(entry.kind));
  });

  /** Recent entries within the current step/query, most recent first. */
  readonly paletteRecentEntries = computed<GraphPaletteEntry[]>(() => {
    const entries = this.paletteStepEntries();
    return this.paletteRecents()
      .map((kind) => entries.find((entry) => entry.kind === kind))
      .filter((entry): entry is GraphPaletteEntry => !!entry);
  });

  /** Whether the current step has no entries to show (e.g. catalogue has no triggers). */
  readonly paletteStepEmpty = computed(
    () =>
      !this.paletteSearchEmpty() && this.paletteStepEntries().length === 0 && this.paletteQuery().trim().length === 0
  );

  /** Whether the query matched nothing within the current step. */
  readonly paletteStepSearchEmpty = computed(
    () => this.paletteQuery().trim().length > 0 && this.paletteStepEntries().length === 0
  );

  /** Header question for the current picker surface/step. */
  readonly paletteHeaderText = computed<string>(() => {
    if (this.paletteMode() === 'commands') {
      return this.paletteText('commands_title', 'Command palette');
    }
    switch (this.paletteStep()) {
      case 'trigger':
        return this.paletteText('trigger_step_title', 'What triggers this workflow?');
      case 'action':
        return this.paletteText('action_step_title', 'What happens next?');
      default:
        return this.paletteText('add_title', 'Add a node');
    }
  });

  /** "+ Add node" trigger label. */
  readonly paletteAddLabel = computed<string>(() => this.paletteText('add_node', 'Add node'));

  /**
   * The keyboard-first command list (UI9). Commands are scoped to the editor
   * surfaces the renderer owns; the toolbar keeps Run/Save/Undo/Redo (P1-08).
   */
  readonly paletteCommands = computed<GraphPaletteCommand[]>(() => {
    const commands: GraphPaletteCommand[] = [
      {
        id: 'add-node',
        label: this.paletteText('command_add_node', 'Add a node'),
        keywords: 'create insert palette node n',
        run: () => this.setPaletteStepFromCommand('all'),
      },
      {
        id: 'node-search',
        label: this.paletteText('command_search', 'Search nodes'),
        keywords: 'find filter search slash',
        run: () => this.focusNodeSearch(),
      },
      {
        id: 'tab-parameters',
        label: this.paletteText('command_parameters', 'Show workflow parameters'),
        keywords: 'inputs parameters dock inspector',
        run: () => this.runDockCommand('parameters'),
      },
      {
        id: 'tab-settings',
        label: this.paletteText('command_settings', 'Show workflow settings'),
        keywords: 'validation settings dock inspector',
        run: () => this.runDockCommand('settings'),
      },
      {
        id: 'tab-docs',
        label: this.paletteText('command_docs', 'Show workflow documentation'),
        keywords: 'docs documentation help dock inspector',
        run: () => this.runDockCommand('docs'),
      },
      {
        id: 'tab-output',
        label: this.paletteText('command_output', 'Show run output'),
        keywords: 'output result run dock inspector',
        run: () => this.runDockCommand('output'),
      },
      {
        id: 'shortcuts',
        label: this.paletteText('command_shortcuts', 'Keyboard shortcuts'),
        keywords: 'shortcuts keys help cheat sheet question mark',
        run: () => this.showShortcuts(),
      },
    ];
    if (this.catalogStatus() === 'failed' || this.catalogStatus() === 'degraded') {
      commands.push({
        id: 'retry-catalogue',
        label: this.paletteText('command_retry', 'Retry node catalogue'),
        keywords: 'retry reload catalogue backend',
        run: () => {
          void this.deps.reloadCatalogue();
        },
      });
    }
    return commands;
  });

  /** Command list filtered by the current query (label + keywords). */
  readonly filteredPaletteCommands = computed<GraphPaletteCommand[]>(() => {
    if (this.paletteMode() !== 'commands') return [];
    const query = this.paletteQuery().trim().toLowerCase();
    const commands = this.paletteCommands();
    if (!query) return commands;
    return commands.filter(
      (command) => command.label.toLowerCase().includes(query) || command.keywords.toLowerCase().includes(query)
    );
  });

  /**
   * Live catalogue status (G3-26): the palette renders the catalogue's
   * loading/degraded/failed state instead of silently rendering an empty list.
   * A renderer without a catalogue service (isolated component tests) reports
   * `ready` so it never shows a spurious failure state.
   */
  readonly catalogStatus = computed(() => this.deps.catalogService()?.status() ?? 'ready');

  /** Structured failure of the last degraded/failed catalogue load (G3-27). */
  readonly catalogFailure = computed(() => this.deps.catalogService()?.failure() ?? null);

  /** Whether the palette has no entries at all, driving its empty state (G3-26). */
  readonly paletteEmpty = computed(() => this.paletteEntries().length === 0);

  /**
   * Human-readable catalogue status message (G3-26/G3-27): distinguishes a
   * backend that is down from one that answered out of contract, and reports the
   * fixture-only degraded fallback instead of a silently empty palette.
   */
  readonly catalogStatusMessage = computed<string>(() => {
    const failure = this.catalogFailure();
    switch (this.catalogStatus()) {
      case 'loading':
        return 'Loading the node catalogue…';
      case 'degraded':
        return failure?.kind === 'malformed-response'
          ? 'The node catalogue backend returned an unexpected response; showing the built-in nodes only.'
          : 'The node catalogue backend is unavailable; showing the built-in nodes only.';
      case 'failed':
        return failure?.message ?? 'The node catalogue could not be loaded.';
      case 'ready':
        return 'Node catalogue ready.';
      default:
        return 'The node catalogue has not loaded yet.';
    }
  });

  /**
   * Inline offset for the palette popup when a loop ghost opened it, expressed
   * relative to the palette root (its positioned ancestor). Empty when the
   * palette is button-anchored. Placement is clamped/flipped to the viewport by
   * {@link paletteAnchorOffsetOf}.
   */
  readonly palettePopupStyle = computed<{ left?: string; top?: string }>(() => {
    const anchor = this.paletteAnchor();
    return anchor ? { left: `${anchor.x}px`, top: `${anchor.y}px` } : {};
  });

  /** Pending trigger source for the trigger → action two-step creation flow. */
  private firstTriggerSource: { nodeId: string; portId: string } | null = null;

  /**
   * R4-3: the palette search input is focused as soon as the popup renders so a
   * keyboard-first user can start typing the node name immediately. The `@if`
   * around the popup recreates the input on each open, re-firing the setter.
   */
  private paletteSearchEl?: ElementRef<HTMLInputElement>;

  /**
   * @description Creates the palette controller.
   * @param deps - Dependencies for catalogue access, node creation and translation.
   */
  constructor(private readonly deps: GraphRendererPaletteDeps) {}

  /**
   * @description Binds the palette search input element and focuses it once rendered.
   * @param ref - Reference to the search input, or `undefined` when it unmounts.
   */
  setSearchInput(ref: ElementRef<HTMLInputElement> | undefined): void {
    this.paletteSearchEl = ref;
    if (ref) queueMicrotask(() => ref.nativeElement.focus());
  }

  /**
   * @description Opens the node-creation palette when closed, or closes the open palette.
   */
  togglePalette(): void {
    if (this.paletteOpen()) {
      this.closePalette();
      return;
    }
    this.paletteAnchor.set(null);
    this.openPalette('nodes');
  }

  /**
   * Opens the picker on the requested surface and picks the right step (§4.2):
   * an empty workflow starts trigger-first, anything else starts on the grouped
   * "add a node" list. The command palette always opens on its command surface.
   *
   * @param mode - `nodes` for the creation picker, `commands` for Cmd/Ctrl+K.
   */
  openPalette(mode: GraphPaletteMode): void {
    if (mode === 'nodes' && !this.deps.canEditWorkflow()) return;
    const pendingAdd = ghostNodeStore.pendingAddSource() !== null || ghostNodeStore.pendingParentId() !== null;
    const triggerFirst = mode === 'nodes' && !pendingAdd && this.graphEmpty();
    this.paletteMode.set(mode);
    this.paletteTriggerFirst.set(triggerFirst);
    this.paletteStep.set(triggerFirst ? 'trigger' : 'all');
    this.firstTriggerSource = null;
    this.paletteShortcutsVisible.set(false);
    this.paletteQuery.set('');
    this.paletteOpen.set(true);
  }

  /**
   * `/` shortcut: focuses node search, opening the picker if it is closed.
   */
  focusNodeSearch(): void {
    if (!this.paletteOpen()) {
      this.openPalette('nodes');
    }
    this.queuePaletteSearchFocus();
  }

  /**
   * `?` shortcut / command: opens the picker and reveals the shortcut cheat
   * sheet so a keyboard-first user can learn the surface in place.
   */
  showShortcuts(): void {
    if (!this.paletteOpen()) {
      this.openPalette('commands');
    }
    this.paletteShortcutsVisible.set(true);
    this.queuePaletteSearchFocus();
  }

  /**
   * @description Closes the palette, clears any pending add-node request and resets search, mode and step state.
   */
  closePalette(): void {
    ghostNodeStore.clear();
    this.firstTriggerSource = null;
    this.paletteAnchor.set(null);
    this.paletteQuery.set('');
    this.paletteMode.set('nodes');
    this.paletteStep.set('all');
    this.paletteTriggerFirst.set(false);
    this.paletteShortcutsVisible.set(false);
    this.paletteOpen.set(false);
  }

  /**
   * Moves the trigger-first flow back to step 1 without discarding the trigger
   * already placed on the canvas.
   */
  backToTriggerStep(): void {
    this.firstTriggerSource = null;
    this.paletteTriggerFirst.set(true);
    this.paletteStep.set('trigger');
    this.paletteQuery.set('');
    this.queuePaletteSearchFocus();
  }

  /** Toggles the keyboard cheatsheet inside the picker. */
  toggleShortcuts(): void {
    this.paletteShortcutsVisible.update((visible) => !visible);
  }

  /**
   * Selects a palette entry through the two-step flow: a trigger placed in step
   * 1 keeps the picker open on step 2 and remembers the trigger as the source,
   * so the chosen action is auto-connected. Any other selection adds the node
   * (and connects it to a pending trigger when present).
   *
   * @param entry - The chosen catalogue entry.
   */
  selectPaletteEntry(entry: GraphPaletteEntry): void {
    const triggerFirst =
      this.paletteMode() === 'nodes' && this.paletteStep() === 'trigger' && isTriggerPaletteEntry(entry);
    if (triggerFirst) {
      const created = this.deps.addNode(entry, { close: false });
      if (created) {
        this.firstTriggerSource = {
          nodeId: created.id,
          portId: this.deps.paletteOutputPortOf(entry),
        };
        this.paletteStep.set('action');
        this.paletteQuery.set('');
        this.queuePaletteSearchFocus();
      }
      return;
    }

    const pendingTrigger = this.firstTriggerSource;
    const created = this.deps.addNode(entry);
    if (created && pendingTrigger) {
      this.firstTriggerSource = null;
      this.deps.connectTriggerToAction(pendingTrigger, entry, created.id);
    }
  }

  /**
   * Adds a node kind to (or removes it from) the favorites list and refreshes
   * the palette's favorite group.
   *
   * @param entry - The entry to favorite/unfavorite.
   * @param event - The originating click; stopped so it never adds the node.
   */
  toggleFavorite(entry: GraphPaletteEntry, event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    this.paletteFavorites.set(toggleGraphPaletteFavorite(entry.kind));
  }

  /**
   * Whether a palette entry is favorited.
   *
   * @param entry - The entry to test.
   */
  isFavorite(entry: GraphPaletteEntry): boolean {
    return this.paletteFavorites().includes(entry.kind);
  }

  /**
   * Keyboard navigation from the search field: ArrowDown jumps into the list,
   * Escape closes, and Enter picks the single remaining match.
   *
   * @param event - The keydown event on the search input.
   */
  onPaletteSearchKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closePalette();
      return;
    }
    if (event.key === 'ArrowDown') {
      const first = this.paletteItemButtons()[0];
      if (first) {
        event.preventDefault();
        first.focus();
      }
      return;
    }
    if (event.key === 'Enter') {
      const entries = this.paletteStepEntries();
      if (entries.length === 1) {
        event.preventDefault();
        this.selectPaletteEntry(entries[0]);
      }
    }
  }

  /**
   * Roving keyboard navigation inside the palette list: Arrow keys move focus
   * between item buttons and Escape closes the picker.
   *
   * @param event - The keydown event on a palette item.
   */
  onPaletteItemKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closePalette();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const items = this.paletteItemButtons();
    const current = items.indexOf(event.target as HTMLElement);
    if (current < 0) return;
    const delta = event.key === 'ArrowDown' ? 1 : -1;
    const next = (current + delta + items.length) % items.length;
    items[next]?.focus();
  }

  /** The main add buttons currently rendered in the palette, in DOM order. */
  private paletteItemButtons(): HTMLElement[] {
    const root = this.deps.paletteRoot();
    if (!root) return [];
    return Array.from(root.querySelectorAll<HTMLElement>('.graph-renderer__palette-item'));
  }

  /** Moves focus into the search field once the popup has rendered. */
  private queuePaletteSearchFocus(): void {
    if (typeof queueMicrotask !== 'function') return;
    queueMicrotask(() => this.paletteSearchEl?.nativeElement.focus());
  }

  /** Runs a dock command from the command palette and closes the picker. */
  private runDockCommand(tab: GraphDockTab): void {
    if (graphInspection.openNodeId()) {
      graphInspection.close();
    }
    this.deps.setActiveDockTab(tab);
    this.closePalette();
  }

  /** Switches the command palette into the node-creation surface. */
  private setPaletteStepFromCommand(step: GraphPaletteStep): void {
    this.paletteMode.set('nodes');
    this.paletteStep.set(step);
    this.paletteTriggerFirst.set(false);
    this.paletteQuery.set('');
    this.queuePaletteSearchFocus();
  }

  /** Fallback from an empty trigger step to the full grouped catalogue. */
  showAllNodes(): void {
    this.setPaletteStepFromCommand('all');
  }

  /** Resolves picker copy through the graph locale service with an English fallback. */
  private paletteText(key: string, fallback: string): string {
    return this.deps.i18n.key(`graph.editor.palette.${key}`, fallback);
  }

  /**
   * R2-3(5) (round-2): clicking outside the add-node popup closes it. The
   * pointerdown on the palette root (button + popup) is inside and never closes;
   * a pointerdown anywhere else in the document closes the open palette and clears
   * any pending add-node request so the next open starts clean.
   */
  onDocumentPointerDown(event: Event): void {
    if (!this.paletteOpen()) return;
    const root = this.deps.paletteRoot();
    const target = event.target as Node | null;
    if (root && target && root.contains(target)) return;
    this.closePalette();
  }

  /**
   * Applies the palette search query (R6): the node add list filters its
   * manifest entries by title/kind/category.
   */
  onPaletteQueryChange(value: string): void {
    this.paletteQuery.set(value ?? '');
  }

  /** Clears the palette search query (R6). */
  clearPaletteQuery(): void {
    this.paletteQuery.set('');
  }

  /**
   * @description Records the most recently added palette kind in the persisted recents list.
   * @param kind - The added node kind.
   */
  recordRecent(kind: string): void {
    this.paletteRecents.set(recordGraphPaletteRecent(kind));
  }

  /**
   * @description Converts a viewport-space pointer anchor into an offset relative to the palette root (the popup's positioned ancestor), clamping and flipping the 280x420 popup so it stays inside the viewport.
   * @param anchor - Viewport-space anchor, or `null` for the default popup placement.
   * @returns The root-relative offset, or `null` when no anchor or root is available.
   */
  paletteAnchorOffsetOf(anchor: { x: number; y: number } | null): { x: number; y: number } | null {
    if (!anchor || typeof window === 'undefined') return null;
    const root = this.deps.paletteRoot();
    if (!root) return null;
    const rect = root.getBoundingClientRect();
    const width = 280;
    const height = 420;
    const margin = 12;
    const maxLeft = Math.max(margin, window.innerWidth - width - margin);
    const left = Math.min(Math.max(margin, anchor.x), maxLeft);
    const below = anchor.y + 8;
    const top = below + height > window.innerHeight - margin ? Math.max(margin, anchor.y - height - 8) : below;
    return { x: left - rect.left, y: top - rect.top };
  }

  /**
   * @description Measures the palette placement below the rendered floating toolbar and the space left inside the clipping canvas for the open popup.
   * @param canvas - The clipping canvas element, when rendered.
   * @param toolbar - The rendered floating toolbar element, when present.
   */
  measurePlacement(canvas: HTMLElement | null, toolbar: HTMLElement | null): void {
    if (!toolbar || !canvas) return;
    const canvasRect = canvas.getBoundingClientRect();
    const toolbarRect = toolbar.getBoundingClientRect();
    if (!toolbarRect.height) return;
    const top = Math.ceil(toolbarRect.bottom - canvasRect.top + 8);
    if (top !== this.paletteTop()) this.paletteTop.set(top);

    const root = this.deps.paletteRoot();
    if (!root) return;
    // The popup opens at `calc(100% + gap)` below the palette root, whose top we
    // just set, so its canvas-relative top is the new `top` plus the root height.
    const popupTop = Math.ceil(top + root.getBoundingClientRect().height + 8);
    const available = Math.floor(canvasRect.height - popupTop - 16);
    // Cap at the palette's 420px design height but never exceed the canvas space.
    const maxHeight = Math.max(180, Math.min(420, available));
    if (maxHeight !== this.paletteMaxHeight()) this.paletteMaxHeight.set(maxHeight);
  }
}
