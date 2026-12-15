/**
 * @module builders/dashboard/builder-dashboard.component
 * @description GridStack-powered editable dashboard component module.
 * @summary Exposes {@link DcfBuilderDashboardComponent}, the GridStack generation of the
 * dashboard builder: the drag/resize/snap engine is delegated to GridStack while every Decaf
 * contract of the original builder is preserved — the shared `@dashcomponent()` catalog palette
 * (click-to-add and native drag-and-drop), per-tile delete with confirmation, keyboard movement,
 * the one-based {@link DashDocument} persistence shape, READ rendering through the Decaf renderer
 * and the standard CRUD submit (and whole-dashboard delete) events.
 *
 * @link {@link DcfBuilderDashboardComponent}
 */

import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  input,
  model,
  OnInit,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import { TranslatePipe } from '@ngx-translate/core';
import type { GridStackNode, GridStackOptions } from 'gridstack';
import { GridStack } from 'gridstack';
import type { KeyValue } from '@decaf-ts/for-angular';
import {
  DcfFormDirective,
  DcfTooltipDirective,
  Dynamic,
  ActionRoles,
  getNgxToast,
  DcfButtonComponent,
  DcfCheckboxComponent,
  DcfSelectComponent,
  DcfIconComponent,
  DcfLayoutComponent,
  presentModalConfirm,
  DcfRendererComponent,
} from '@decaf-ts/for-angular';
import type {
  BuilderDashboardEditButtonPosition,
  BuilderDashboardMode,
  DashboardDensity,
  DashboardGap,
  DashboardLayout,
  IBuilderDashboardTheme,
} from './builder-dashboard.theme';
import {
  BUILDER_DASHBOARD_EDIT_BUTTON_POSITIONS,
  builderDashboardTheme,
  DASHBOARD_CELL_HEIGHTS,
  DASHBOARD_GAP_MARGINS,
} from './builder-dashboard.theme';
import type { DashDocument, DashPaletteEntry, DashPlacement } from './builder-dashboard.types';
import {
  buildDashboardModel,
  gridNodesToPlacements,
  placementToNode,
  serializeDocument,
} from './builder-dashboard.utils';
import { DcfDashboardCatalogService } from './dashboard-catalog.service';

/** CSS class marking a palette entry as an external GridStack drag source (keep in sync with the template). */
const PALETTE_DRAG_CLASS = 'dcf-builder-dashboard-palette-drag';

/** GridStack selector form of {@link PALETTE_DRAG_CLASS}. */
const PALETTE_DRAG_SELECTOR = `.${PALETTE_DRAG_CLASS}`;

/**
 * @description GridStack-powered editable dashboard.
 * @summary Composes registered widgets on a GridStack canvas: the library owns the drag, resize
 * and snapping engine (see https://gridstackjs.com), while the component owns the Decaf
 * contracts — the palette comes from the shared `@dashcomponent()` catalog and feeds both
 * click-to-add and native drag-and-drop onto the grid, per-tile deletion is confirmed through
 * the same dialog as the original builder, arrow keys move (plain) and resize (shift) the
 * focused tile, the persisted shape is the one-based {@link DashDocument} shared with the other
 * builders, and saving emits the standard CRUD submit event. The settings panel reflows the
 * live grid (gap, columns, row limit, density, packing). The display {@link mode} governs the
 * surface: `edit` renders the composer, `view` renders the composition (the `document` input
 * when provided, otherwise the live canvas snapshot) through the Decaf renderer with no editor
 * chrome, plus the floating edit button; DELETE keeps its whole-dashboard confirmation.
 *
 * @class DcfBuilderDashboardComponent
 * @extends {DcfFormDirective}
 * @implements {OnInit}
 * @memberOf module:builders/dashboard/builder-dashboard.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-builder-dashboard',
  standalone: true,
  // DcfLayoutComponent is imported (not used in the template) so its @Dynamic registration
  // loads the 'ngx-decaf-layout' entry the READ renderer needs.
  imports: [
    DcfButtonComponent,
    DcfCheckboxComponent,
    DcfIconComponent,
    DcfSelectComponent,
    DcfRendererComponent,
    DcfTooltipDirective,
    NgClass,
    TranslatePipe,
  ],
  templateUrl: './builder-dashboard.component.html',
  styleUrl: './builder-dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfBuilderDashboardComponent extends DcfFormDirective implements OnInit {
  /**
   * @description Template class slots of the builder dashboard component.
   * @summary Carries the theme map consumed by the template and the tile markup.
   *
   * @type {IBuilderDashboardTheme}
   * @memberOf DcfBuilderDashboardComponent
   */
  protected override get theme(): IBuilderDashboardTheme {
    return builderDashboardTheme;
  }

  /**
   * @description Number of grid columns.
   * @summary A string array keeps the inherited signature parity with the other dashboards and
   * resolves to its length. Two-way bindable: the settings panel writes the resolved count back
   * so the grid reflows live.
   */
  override readonly cols = model<number | string[]>(4);

  /**
   * @description Maximum number of grid rows.
   * @summary A string array keeps the inherited signature parity with the other dashboards and
   * resolves to its length. Always `0` (unlimited): the dashboard has no row constraint and the
   * canvas grows with its widgets; the settings panel no longer offers a row limit.
   */
  override readonly rows = model<number | string[] | KeyValue[]>(0);

  /**
   * @description Two-way bindable grid cell density preset.
   * @summary Mirrors the {@link DashboardDensity} vocabulary; each preset maps to a GridStack
   * cell height through {@link DASHBOARD_CELL_HEIGHTS}.
   */
  readonly density = model<DashboardDensity>('default');

  /**
   * @description Two-way bindable widget packing behavior.
   * @summary `float` keeps widgets where they are dropped (historical behavior); `compact`
   * packs widgets upwards, closing gaps left by moved or removed tiles.
   */
  readonly layout = model<DashboardLayout>('float');

  /**
   * @description Two-way bindable visibility of the editing grid lines.
   * @summary When enabled (default) and the grid is editable, faint column/row guides are drawn
   * on the canvas so the current density and column count are visible while composing.
   */
  readonly showGrid = model<boolean>(true);

  /**
   * @description Whether the same component may be placed more than once.
   * @summary When `false` (default), placing a component disables (and sinks to the end of) its
   * palette entry until every instance of it is removed from the canvas.
   */
  readonly allowDuplicates = model<boolean>(false);

  /**
   * @description Two-way bindable display mode of the component.
   * @summary `edit` (default) renders the composition editor — palette aside, settings panel,
   * grid lines and the save bar; `view` renders the composition through the Decaf renderer with
   * no editor chrome and carries the floating edit button back into the editor. This model is
   * the single display source of truth: `operation` keeps only the CRUD event semantics
   * (submit roles, whole-dashboard delete confirmation).
   */
  readonly mode = model<BuilderDashboardMode>('edit');

  /**
   * @description Anchor of the floating edit button shown in view mode.
   * @summary The transform rejects values outside the {@link BUILDER_DASHBOARD_EDIT_BUTTON_POSITIONS}
   * union at the signal boundary, so any invalid value resolves to the `'bottom-right'` fallback.
   */
  readonly buttonEditPosition = input<BuilderDashboardEditButtonPosition>('bottom-right', {
    transform: (value: unknown): BuilderDashboardEditButtonPosition =>
      BUILDER_DASHBOARD_EDIT_BUTTON_POSITIONS.includes(value as BuilderDashboardEditButtonPosition)
        ? (value as BuilderDashboardEditButtonPosition)
        : 'bottom-right',
  });

  /**
   * @description Gap options of the settings panel, translated.
   */
  readonly gapOptions = [
    { text: 'component.dashboard.gap_small', value: 'small' },
    { text: 'component.dashboard.gap_medium', value: 'medium' },
    { text: 'component.dashboard.gap_large', value: 'large' },
  ];

  /**
   * @description Column count options of the settings panel.
   * @summary Plain numeric labels: numbers are language-neutral and skip translation.
   */
  readonly colsOptions = [
    { text: '2', value: 2 },
    { text: '4', value: 4 },
    { text: '6', value: 6 },
    { text: '12', value: 12 },
  ];

  /**
   * @description Grid density options of the settings panel, translated.
   */
  readonly densityOptions = [
    { text: 'component.dashboard.density_compact', value: 'compact' },
    { text: 'component.dashboard.density_default', value: 'default' },
    { text: 'component.dashboard.density_large', value: 'large' },
  ];

  /**
   * @description Widget packing options of the settings panel, translated.
   */
  readonly layoutOptions = [
    { text: 'component.dashboard.layout_float', value: 'float' },
    { text: 'component.dashboard.layout_compact', value: 'compact' },
  ];

  /**
   * @description Data-driven list of the active settings for the workspace summary.
   * @summary The summary renders whatever this computed returns — new settings are added here
   * once and the template picks them up, no manual template edits per setting.
   */
  readonly settingsSummary = computed<{ icon: string; labelKey: string; valueKey: string }[]>(() => [
    { icon: 'ti-columns', labelKey: 'component.dashboard.cols', valueKey: String(this.gridCols()) },
    {
      icon: 'ti-arrows-horizontal',
      labelKey: 'component.dashboard.gap',
      valueKey: `component.dashboard.gap_${this.gap()}`,
    },
    {
      icon: 'ti-layout-rows',
      labelKey: 'component.dashboard.density',
      valueKey: `component.dashboard.density_${this.density()}`,
    },
    {
      icon: 'ti-layout',
      labelKey: 'component.dashboard.layout',
      valueKey: `component.dashboard.layout_${this.layout()}`,
    },
    {
      icon: 'ti-border-all',
      labelKey: 'component.dashboard.grid_lines',
      valueKey: this.showGrid() ? 'common.yes' : 'common.no',
    },
    {
      icon: 'ti-copy',
      labelKey: 'component.dashboard.duplicates',
      valueKey: this.allowDuplicates() ? 'common.yes' : 'common.no',
    },
  ]);

  /**
   * @description Saved composition to restore on init.
   */
  readonly document = input<DashDocument | undefined>(undefined);

  /**
   * @description Emits the serialized composition on save.
   */
  readonly saveEvent = output<DashDocument>();

  /**
   * @description Emits after whole-dashboard deletion.
   */
  readonly deletedEvent = output<void>();

  /**
   * @description Two-way bindable grid gap preset.
   * @summary Mirrors the `dcf-grid` sizing vocabulary; each preset maps to a GridStack margin
   * through {@link DASHBOARD_GAP_MARGINS}.
   */
  readonly gap = model<DashboardGap>('small');

  /**
   * @description Which palette panel is visible: the widget list or the settings.
   */
  readonly panel = signal<'components' | 'settings'>('components');

  /**
   * @description The GridStack host element reference.
   */
  private readonly gridElement = viewChild<ElementRef<HTMLElement>>('gridEl');

  /**
   * @description Palette entries resolved from the shared widget catalog.
   */
  readonly palette = signal<DashPaletteEntry[]>([]);

  /**
   * @description Tags currently placed on the canvas.
   */
  readonly usedTags = computed<ReadonlySet<string>>(() => new Set(this.placements().map((p) => p.tag)));

  /**
   * @description Palette entries in display order.
   * @summary With duplicates denied, entries already placed sink to the end of the list and
   * render disabled until their last instance is removed; with duplicates allowed the catalog
   * order is kept untouched.
   */
  readonly paletteView = computed<DashPaletteEntry[]>(() => {
    const list = this.palette();
    if (this.allowDuplicates()) return list;
    const used = this.usedTags();
    return [...list.filter((entry) => !used.has(entry.tag)), ...list.filter((entry) => used.has(entry.tag))];
  });

  /**
   * @description Whether a palette entry is currently unplaceable.
   * @summary True only while duplicates are denied and the tag already sits on the canvas.
   */
  isEntryDisabled(tag: string): boolean {
    return !this.allowDuplicates() && this.usedTags().has(tag);
  }

  /**
   * @description Mirror of the grid composition in one-based placement shape.
   * @summary GridStack owns the DOM; this signal is refreshed from the grid nodes after every
   * engine callback and is the single source used by {@link handleSave} and READ rendering.
   */
  readonly placements = signal<DashPlacement[]>([]);

  /**
   * @description Resolved column count for the grid options.
   */
  readonly gridCols = computed<number>(() => {
    const value = this.cols();
    return typeof value === 'number' ? value : value.length;
  });

  /**
   * @description Resolved row limit for the grid options.
   */
  readonly gridRows = computed<number>(() => {
    const value = this.rows();
    return typeof value === 'number' ? value : value.length;
  });

  /**
   * @description Whether the grid accepts gestures.
   * @summary Derived from the display {@link mode}: `edit` renders the editor surface and keeps
   * every composing gesture enabled, `view` renders the chromeless composition.
   */
  readonly isEditing = computed<boolean>(() => this.mode() === 'edit');

  /**
   * @description Whether the grid renders the whole-dashboard delete confirmation.
   */
  readonly isDelete = computed<boolean>(() => this.operation() === OperationKeys.DELETE);

  /**
   * @description Model rendering the composition through the Decaf renderer in view mode.
   * @summary The view composition source is the `document` input when provided (its `cols` and
   * its placements), otherwise the live `placements()` canvas snapshot as it stood at the
   * switch. Unregistered tags are skipped (same whitelist as the grid restore). Zero placements
   * still builds a model, so the empty view renders with the floating edit button.
   */
  readonly viewModel = computed<Model | null>(() => {
    if (this.isEditing() || this.isDelete()) return null;
    const saved = this.document();
    const placements = saved
      ? saved.placements.filter((placement) => this.catalog.isRegistered(placement.tag))
      : this.placements();
    const cols = saved?.cols ?? this.gridCols();
    const rows = Math.max(1, ...placements.map((placement) => placement.row - 1 + placement.rows));
    return buildDashboardModel(`BuilderDashboard${this.uid()}`, cols, rows, placements);
  });

  /**
   * @description Resolved composite CSS class string for the component host content.
   * @summary Joins the shared root slot with the caller-supplied classes.
   */
  override get elementClass(): string {
    return `${builderDashboardTheme.root} ${this.className()}`.trim();
  }

  /**
   * @description Widget catalog feeding the palette.
   */
  private readonly catalog = inject(DcfDashboardCatalogService);

  /**
   * @description Browser document used to create tile elements outside the Angular template.
   */
  private readonly browserDocument = inject(DOCUMENT);

  /**
   * @description Sequence suffix keeping widget ids unique per instance.
   */
  private nextId = 0;

  /**
   * @description Live GridStack engine once created.
   */
  private grid: GridStack | null = null;

  /**
   * @description Document instance already restored into the grid.
   * @summary Guards the restore effect against re-runs triggered by unrelated change
   * detection; a NEW document reference always restores.
   */
  private restoredFor: DashDocument | null = null;

  /**
   * @description Constructs the variant and wires the reactive contracts.
   * @summary Restores saved documents whenever the view and the input are ready, and re-syncs
   * the grid static state whenever the operation changes.
   */
  constructor() {
    super();
    effect(() => {
      const element = this.gridElement();
      const saved = this.document();
      if (!element || !saved || this.restoredFor === saved) return;
      this.restoredFor = saved;
      // the save round-trip (emit → consumer → [document] input) always produces a fresh
      // reference; rebuilding the grid for a composition identical to the live one visibly
      // re-lays-out the tiles — restore only when the saved state actually differs.
      if (this.matchesCurrentComposition(saved)) return;
      this.restoreDocument(saved);
    });

    effect(() => {
      this.grid?.setStatic(!this.isEditing());
      this.applyGridLines();
    });

    // engine lifecycle across mode switches: the editor branch owns the grid element, so
    // switching to view mode detaches it — release the stale engine so the next edit pass
    // re-inits on the fresh element; a (re)mounted editor always (re)binds before use.
    effect(() => {
      const element = this.gridElement();
      untracked(() => {
        if (!element) {
          const stale = this.grid;
          if (stale) {
            this.grid = null;
            // drop the engine callbacks before destroying so no removal callback re-enters
            stale.offAll();
            stale.destroy(false);
          }
          return;
        }
        this.gridInstance();
      });
    });

    // (re)arms external palette drag-in whenever the palette DOM is (re)rendered: the panel
    // toggle destroys/recreates the entries and GridStack.setupDragIn binds per element. The
    // grid element is tracked too, so returning from view mode re-arms on the fresh palette.
    effect(() => {
      if (!this.isEditing()) return;
      this.gridElement();
      this.panel();
      this.paletteView();
      this.armPaletteDragIn();
    });

    // duplicates denied: enforce on the canvas itself — when the policy flips (or tiles were
    // restored from a document), keep only the FIRST instance of each tag.
    effect(() => {
      if (this.allowDuplicates() || !this.grid) return;
      const seen = new Set<string>();
      for (const placement of this.placements()) {
        if (!seen.has(placement.tag)) {
          seen.add(placement.tag);
          continue;
        }
        const element = this.grid
          .getGridItems()
          .find(
            (item) => (item as HTMLElement & { gridstackNode?: { id?: unknown } }).gridstackNode?.id === placement.id
          );
        if (element) this.grid.removeWidget(element);
      }
    });

    afterNextRender(() => this.gridInstance());
  }

  /**
   * @description Loads the widget palette.
   * @return {Promise<void>}
   */
  async ngOnInit(): Promise<void> {
    this.palette.set(this.catalog.palette());
    await this.initialize();
  }

  /**
   * @description Resolves the live GridStack instance of the grid element.
   * @summary `GridStack.init` is idempotent: the first call creates the engine with the current
   * options (and registers the engine callbacks, including the external `dropped` handler that
   * turns palette drops into placements), the following ones return the existing instance. An
   * instance bound to a DIFFERENT element (the editor branch re-mounted after a view-mode trip)
   * is replaced: the fresh engine re-inits on the new element and re-materializes the live
   * placement mirror, which survives the branch toggle. Static mode is re-synced whenever the
   * instance already existed.
   * @return {GridStack | null} The live grid, or null before the view is created.
   */
  private gridInstance(): GridStack | null {
    const element = this.gridElement()?.nativeElement;
    if (!element) return null;
    const existing = this.grid;
    if (existing && existing.el === element) {
      existing.setStatic(!this.isEditing());
      return existing;
    }
    const grid = GridStack.init(this.buildGridOptions(), element);
    if (grid) {
      this.grid = grid;
      grid.on('change added removed dragstop resizestop', () => this.syncPlacements());
      grid.on('dropped', (_event: Event, _previousNode: GridStackNode | undefined, newNode: GridStackNode) =>
        this.handlePaletteDrop(newNode)
      );
      grid.setStatic(!this.isEditing());
      this.applyGridLines();
      this.armPaletteDragIn();
      // a re-mounted editor starts with an empty engine: rebuild the tiles from the mirror
      for (const placement of this.placements()) {
        this.addWidgetTile(placement);
      }
    }
    return grid;
  }

  /**
   * @description Arms the palette entries as external GridStack drag sources.
   * @summary `GridStack.setupDragIn` binds per matched element (and skips already bound ones),
   * so re-calling it after the palette re-renders is safe and never duplicates. Two details are
   * load-bearing: the `handle` must point at the native button inside each palette entry — the
   * engine skips mouse-downs that land on a `button` unless the button is itself the resolved
   * drag handle, and the default `.grid-stack-item-content` handle never exists in the palette —
   * and arming is deferred to after the current render cycle, since effects run before the
   * template commit when the selector would match nothing. Drop identity travels on the dragged
   * element itself: the clone inserted by GridStack keeps the element's `data-tag` (palette entry
   * resolution) and `gs-w`/`gs-h` (default footprint) DOM attributes.
   * @return {void}
   */
  private armPaletteDragIn(): void {
    if (!this.isEditing()) return;
    setTimeout(() => {
      if (this.isEditing() && this.panel() === 'components') {
        GridStack.setupDragIn(PALETTE_DRAG_SELECTOR, { helper: 'clone', handle: `${PALETTE_DRAG_SELECTOR} button` });
      }
    });
  }

  /**
   * @description Builds the declarative GridStack options for the current inputs.
   * @summary Float/compact mode controls whether widgets keep their dropped position or pack
   * upwards; rows translate to the grid row limit (`0` = unlimited) and the density preset to
   * the cell height. `acceptWidgets` whitelists the palette entries as the only external drop
   * sources. Static grids keep the saved layout visible and frozen on READ/DELETE operations.
   * @return {GridStackOptions} The grid options.
   */
  protected buildGridOptions(): GridStackOptions {
    return {
      column: this.gridCols(),
      maxRow: this.gridRows(),
      margin: DASHBOARD_GAP_MARGINS[this.gap() as DashboardGap],
      cellHeight: DASHBOARD_CELL_HEIGHTS[this.density()],
      mode: this.layout() === 'float' ? 'float' : 'top',
      acceptWidgets: PALETTE_DRAG_SELECTOR,
      staticGrid: !this.isEditing(),
    };
  }

  /**
   * @description Adds a registered widget on the first free grid cell.
   * @summary GridStack decides the position when `x`/`y` are omitted, honoring occupancy; the
   * tile element carries the label, the catalog icon and the delete action.
   * @param {DashPaletteEntry} entry - Palette entry being added.
   * @return {void}
   */
  handleAddFromPalette(entry: DashPaletteEntry): void {
    if (!this.isEditing()) return;
    if (this.isEntryDisabled(entry.tag)) {
      this.showDuplicateToast(entry);
      return;
    }
    const grid = this.gridInstance();
    if (!grid) return;
    const footprint = this.entryFootprint(entry);
    const placement: DashPlacement = {
      id: `dash_${this.uid()}_${this.nextId++}`,
      tag: entry.tag,
      labelKey: entry.label,
      col: 1,
      row: 1,
      cols: footprint.cols,
      rows: footprint.rows,
      config: {},
    };
    // seed the mirror first so the added-callback merge keeps tag/label identity
    this.placements.update((list) => [...list, placement]);
    this.addWidgetTile(placement);
    // the engine packs the layout so the new tile closes gaps and fits the row limit
    grid.compact();
    this.syncPlacements();
  }

  /**
   * @description Turns a palette entry dropped on the grid into a placement.
   * @summary Fired by the GridStack `dropped` event, which only the external drag-in raises.
   * The clone GridStack inserts keeps the palette entry's `data-tag` DOM attribute, so the
   * dropped element is resolved back to its {@link DashPaletteEntry}; the engine node is then
   * rebranded with a regular placement id, the mirror is seeded (same guarantee as
   * {@link handleAddFromPalette}) and the bare clone is decorated with the standard card.
   * Click-to-add and drop-to-add are independent paths: this never re-enters the click handler.
   * @param {GridStackNode} node - Engine node GridStack just inserted at the drop position.
   * @return {void}
   */
  /**
   * @description Resolves the entry footprint used when a widget enters the dashboard.
   * @summary Widgets always enter exactly ONE grid column wide so they never dominate the
   * canvas regardless of the column setting; the ROW footprint comes from the catalog
   * `defaultSize.rows`, so a component declares how tall it enters (1 row when unregistered).
   * The density setting governs the physical cell size.
   * @param {DashPaletteEntry} entry - Palette entry being placed.
   * @return {Object} `{ cols: 1, rows }` footprint.
   */
  private entryFootprint(entry: DashPaletteEntry): { cols: number; rows: number } {
    return { cols: 1, rows: entry.defaultSize?.rows ?? 1 };
  }

  /**
   * @description Resolves the occupied row count of the current composition.
   * @summary With rows always unlimited, the engine row limit is `0`; the renderer and the
   * persisted document still need a concrete height, so this returns the deepest
   * `row + rows` footprint of the placements (at least one row).
   * @return {number} One-based total row count in use.
   */
  private contentRows(): number {
    return Math.max(1, ...this.placements().map((p) => p.row - 1 + p.rows));
  }

  /** @description Adds a palette widget after GridStack reports a dropped node.
   * @summary Reads the palette entry identity stored in node metadata and delegates widget
   * placement to the dashboard insertion flow.
   * @param {GridStackNode} node - GridStack node created by the native drop interaction.
   * @return {void} Adds the matching widget when the node carries a known palette entry.
   */
  private handlePaletteDrop(node: GridStackNode): void {
    const grid = this.gridInstance();
    const element = node.el;
    const tag = element?.getAttribute('data-tag') ?? '';
    const entry = this.palette().find((candidate) => candidate.tag === tag);
    if (!grid || !element || !entry) {
      // unresolvable source: never keep an orphan tile on the canvas
      if (grid && element) grid.removeWidget(element);
      return;
    }
    // GridStack can emit 'dropped' more than once per drag-in (setupDragIn rebinds); the
    // first pass brands the node with the placement id — a later pass on the SAME element
    // must be ignored, otherwise the just-added tile reads as a duplicate (toast + removal)
    // and the canvas ends up empty.
    const brandedId = (element as HTMLElement & { gridstackNode?: { id?: unknown } }).gridstackNode?.id;
    if (typeof brandedId === 'string' && brandedId.startsWith('dash_')) {
      return;
    }
    if (this.isEntryDisabled(entry.tag)) {
      // duplicates denied and the tag is already placed: reject the drop with feedback
      grid.removeWidget(element);
      this.showDuplicateToast(entry);
      return;
    }
    const footprint = this.entryFootprint(entry);
    const placement: DashPlacement = {
      id: `dash_${this.uid()}_${this.nextId++}`,
      tag: entry.tag,
      labelKey: entry.label,
      col: (node.x ?? 0) + 1,
      row: (node.y ?? 0) + 1,
      cols: footprint.cols,
      rows: node.h || footprint.rows,
      config: {},
    };
    // rebrand the engine node with the placement id so every later sync matches by id
    node.id = placement.id;
    grid.update(element, { w: placement.cols });
    // seed the mirror first so the sync merge keeps tag/label identity
    this.placements.update((list) => [...list, placement]);
    this.decorateTileContent(element, placement);
    // the engine packs the layout so the new tile closes gaps and fits the row limit
    grid.compact();
    this.syncPlacements();
  }

  /**
   * @description Shows the duplicates-denied error toast for an already placed component.
   * @summary Fire-and-forget: the toast awaits dismissal internally, and a failed creation
   * (no render tree, tests) is swallowed — the add attempt is already rejected by then.
   * @param {DashPaletteEntry} entry - Palette entry the user tried to place again.
   * @return {void}
   */
  private showDuplicateToast(entry: DashPaletteEntry): void {
    const name = this.translateService.instant(entry.label || entry.name);
    const message = this.translateService.instant('component.dashboard.duplicate_error', { name });
    void getNgxToast()
      .error(message)
      .catch(() => undefined);
  }

  /**
   * @description Flips the palette panel between the widget list and the settings.
   * @return {void}
   */
  togglePanel(): void {
    this.panel.update((current) => (current === 'components' ? 'settings' : 'components'));
  }

  /**
   * @description Enters the editor from the view surface.
   * @summary Bound to the floating edit button; the model write notifies two-way consumers
   * through `modeChange`.
   * @return {void}
   */
  handleEnterEditMode(): void {
    this.mode.set('edit');
  }

  /**
   * @description Leaves the editor back to the view surface.
   * @summary Bound to the inline Close button, which never persists: the save flow is
   * exclusively the Save button's {@link handleSave}.
   * @return {void}
   */
  handleExitEditMode(): void {
    this.mode.set('view');
  }

  /**
   * @description Applies a gap preset on the settings panel.
   * @summary Updates the model and the live grid margin without rebuilding the grid.
   * @param {Object} event - Change detail of the gap select.
   * @return {void}
   */
  handleGapChange(event: { value?: string | number | (string | number)[] | null }): void {
    const raw = Array.isArray(event.value) ? event.value[0] : event.value;
    const value = String(raw);
    if (value !== 'small' && value !== 'medium' && value !== 'large') return;
    this.gap.set(value);
    // applied immediately: the engine margin is plain state, not signal-tracked
    this.grid?.margin(DASHBOARD_GAP_MARGINS[value]);
  }

  /**
   * @description Applies a column count preset on the settings panel.
   * @summary Updates the model and reflows the live grid through the engine column API without
   * rebuilding it; {@link handleSave} serializes the new count through {@link gridCols}.
   * @param {Object} event - Change detail of the columns select.
   * @return {void}
   */
  handleColsChange(event: { value?: string | number | (string | number)[] | null }): void {
    const raw = Array.isArray(event.value) ? event.value[0] : event.value;
    const value = Number(raw);
    if (!Number.isInteger(value) || value < 1) return;
    this.cols.set(value);
    this.grid?.column(value);
  }

  /**
   * @description Applies a cell density preset on the settings panel.
   * @summary Updates the model and resizes the live grid cells through the engine cell height
   * API without rebuilding it.
   * @param {Object} event - Change detail of the density select.
   * @return {void}
   */
  handleDensityChange(event: { value?: string | number | (string | number)[] | null }): void {
    const raw = Array.isArray(event.value) ? event.value[0] : event.value;
    const value = String(raw);
    if (value !== 'compact' && value !== 'default' && value !== 'large') return;
    this.density.set(value);
    this.grid?.cellHeight(DASHBOARD_CELL_HEIGHTS[value]);
  }

  /**
   * @description Applies a widget packing preset on the settings panel.
   * @summary `float` keeps widgets where they are dropped; `compact` switches the engine to the
   * `top` layout mode and packs the current widgets immediately, closing gaps.
   * @param {Object} event - Change detail of the layout select.
   * @return {void}
   */
  handleLayoutChange(event: { value?: string | number | (string | number)[] | null }): void {
    const raw = Array.isArray(event.value) ? event.value[0] : event.value;
    const value = String(raw);
    if (value !== 'float' && value !== 'compact') return;
    this.layout.set(value);
    const grid = this.grid;
    if (!grid) return;
    grid.mode(value === 'float' ? 'float' : 'top');
    if (value === 'compact') grid.compact();
  }

  /**
   * @description Applies the grid lines checkbox of the settings panel.
   * @summary Updates the model and toggles the canvas guide class; the lines only render while
   * the grid is editable (see {@link applyGridLines}).
   * @param {Object} event - Change detail of the grid lines checkbox.
   * @return {void}
   */
  handleShowGridChange(event: { value?: string | number | (string | number)[] | null }): void {
    const raw = Array.isArray(event.value) ? event.value[0] : event.value;
    this.showGrid.set(String(raw) === 'true');
    this.applyGridLines();
  }

  /**
   * @description Applies the duplicates policy checkbox of the settings panel.
   * @summary Pure model state: the palette ordering/disabling is signal-driven, so no engine
   * call is needed. Re-allowing duplicates restores the catalog order immediately.
   * @param {Object} event - Change detail of the duplicates checkbox.
   * @return {void}
   */
  handleDuplicatesChange(event: { value?: string | number | (string | number)[] | null }): void {
    const raw = Array.isArray(event.value) ? event.value[0] : event.value;
    this.allowDuplicates.set(String(raw) === 'true');
  }

  /**
   * @description Toggles the editing grid guides on the live grid element.
   * @summary The guides render only while the grid is editable and the setting is enabled; the
   * visual itself is a pure CSS background driven by the engine's `--gs-columns` and
   * `--gs-cell-height` variables (see builder-dashboard.scss), so no engine rebuild is needed.
   * @return {void}
   */
  private applyGridLines(): void {
    const grid = this.grid;
    if (!grid) return;
    grid.el.classList.toggle('dcf-builder-dashboard-show-grid', this.isEditing() && this.showGrid());
  }

  /**
   * @description Whether a saved document describes exactly what is already on the canvas.
   * @summary Compares the column count and every placement's identity (id, tag) and geometry
   * (col, row, cols, rows) against the live mirror; used to skip no-op restores.
   * @param {DashDocument} saved - Incoming persisted composition.
   * @return {boolean} True when a restore would change nothing.
   */
  private matchesCurrentComposition(saved: DashDocument): boolean {
    if ((saved.cols ?? this.gridCols()) !== this.gridCols()) return false;
    const current = this.placements();
    if (saved.placements.length !== current.length) return false;
    return saved.placements.every((savedPlacement) => {
      const live = current.find((item) => item.id === savedPlacement.id);
      return (
        !!live &&
        live.tag === savedPlacement.tag &&
        live.col === savedPlacement.col &&
        live.row === savedPlacement.row &&
        live.cols === savedPlacement.cols &&
        live.rows === savedPlacement.rows
      );
    });
  }

  /**
   * @description Restores a persisted composition into the grid.
   * @summary The saved column count is authoritative: it is applied to the model and the live
   * engine BEFORE the placements, so the grid renders as authored and the settings panel
   * reflects the loaded configuration (rows are always unlimited and are not restored).
   * Unregistered tags are skipped; every known placement is re-added at its saved cell.
   * @param {DashDocument} saved - Persisted composition.
   * @return {void}
   */
  restoreDocument(saved: DashDocument): void {
    const grid = this.gridInstance();
    if (!grid) return;
    if (saved.cols && saved.cols !== this.gridCols()) {
      this.cols.set(saved.cols);
      grid.column(this.gridCols());
    }
    this.applyGridLines();
    grid.removeAll();
    // seed the mirror with the saved placements BEFORE adding the tiles: the engine's
    // added-callback syncs merge identity (tag/label) from the mirror by id — an empty
    // mirror would rebrand every restored tile with the fallback tag and blank labels.
    const restorable = saved.placements.filter((placement) => this.catalog.isRegistered(placement.tag));
    this.placements.set(restorable.map((placement) => ({ ...placement, config: { ...placement.config } })));
    for (const placement of restorable) {
      this.addWidgetTile(placement);
    }
    this.syncPlacements();
  }

  /**
   * @description Serializes the current composition and emits the standard submit event.
   * @summary Same persistence flow as the original builder: the event reaches the consumer
   * handlers, which own the actual storage (repository, adapter, and so on).
   * @return {void}
   */
  handleSave(): void {
    const saved = serializeDocument(
      `BuilderDashboard${this.uid()}`,
      this.gridCols(),
      this.contentRows(),
      this.placements()
    );
    this.saveEvent.emit(saved);
    this.submitEventEmit(saved, 'DcfBuilderDashboardComponent');
  }

  /**
   * @description Requests delete confirmation for one tile through the shared confirm modal.
   * @summary No-op outside CREATE/UPDATE operations; the modal resolves without a typed
   * confirmation code, and only its confirm role removes the tile.
   * @param {string} placementId - Id of the tile being removed.
   * @return {void}
   */
  handleRequestDelete(placementId: string): void {
    if (!this.isEditing()) return;
    const placement = this.placements().find((item) => item.id === placementId);
    if (!placement) return;
    void this.presentDeleteConfirm(placement).then((confirmed) => {
      if (confirmed) this.handleConfirmDelete(placement.id);
    });
  }

  /**
   * @description Presents the shared confirm modal for a tile deletion.
   * @summary Public so tests can intercept the dialog; the message reuses the dashboard
   * deleteConfirm key and no typed confirmation code is required. Resolves true when the
   * modal dismisses with the confirm role.
   * @param {DashPlacement} placement - Placement being removed.
   * @return {Promise<boolean>} True when the modal dismisses with the confirm role.
   */
  async presentDeleteConfirm(placement: DashPlacement): Promise<boolean> {
    const modal = await presentModalConfirm(
      {
        message: this.translateService.instant('component.dashboard.deleteConfirm'),
        data: { item: this.tileLabel(placement), uid: placement.id },
      } as unknown as Parameters<typeof presentModalConfirm>[0],
      ActionRoles.delete,
      this.injector
    );
    await modal.present();
    const { role } = await modal.onDidDismiss();
    return role === ActionRoles.confirm;
  }

  /**
   * @description Removes the tile of the given placement.
   * @summary Removes the widget from the GridStack engine; the removed callback refreshes the
   * placement mirror.
   * @param {string} placementId - Id of the placement being removed.
   * @return {void}
   */
  handleConfirmDelete(placementId: string): void {
    if (!placementId) return;
    const grid = this.gridInstance();
    if (!grid) return;
    const element = grid
      .getGridItems()
      .find((item) => (item as HTMLElement & { gridstackNode?: { id?: unknown } }).gridstackNode?.id === placementId);
    if (element) grid.removeWidget(element);
  }

  /**
   * @description Emits the whole-dashboard deletion through the standard DELETE flow.
   * @return {void}
   */
  handleDelete(): void {
    this.deletedEvent.emit();
    this.submitEventEmit(
      this.model(),
      'DcfBuilderDashboardComponent',
      undefined,
      this.handlers(),
      OperationKeys.DELETE
    );
  }

  /**
   * @description Refreshes the placement mirror from the live GridStack nodes.
   * @summary Called by every engine callback (add, remove, move, resize); identity metadata is
   * merged back from the previous snapshot so save never loses it.
   * @return {void}
   */
  protected syncPlacements(): void {
    const grid = this.gridInstance();
    if (!grid) return;
    const nodes = grid.getGridItems().map((element) => {
      const node = (
        element as HTMLElement & { gridstackNode?: { id?: unknown; x?: number; y?: number; w?: number; h?: number } }
      ).gridstackNode;
      return { id: node?.id, x: node?.x, y: node?.y, w: node?.w, h: node?.h };
    });
    this.placements.set(gridNodesToPlacements(nodes, this.placements()));
  }

  /**
   * @description Adds one tile through the GridStack engine and decorates its content.
   * @summary `addWidget` creates the canonical item structure (item + `.grid-stack-item-content`
   * wrapper that receives the engine margins, creating the gap between tiles); the visible card
   * is appended into that wrapper right after creation.
   * @param {DashPlacement} placement - Placement the tile represents.
   * @return {void}
   */
  private addWidgetTile(placement: DashPlacement): void {
    const grid = this.gridInstance();
    if (!grid) return;
    const element = grid.addWidget(placementToNode(placement));
    if (element) this.decorateTileContent(element, placement);
  }

  /**
   * @description Decorates a GridStack item element with the visible tile content.
   * @summary Only the `.grid-stack-item-content` wrapper is touched — clearing the whole item
   * would destroy the engine's `.ui-resizable-handle` elements and kill resizing. The wrapper is
   * created for externally dropped clones, whose leftover palette markup (the native button) is
   * removed — handles are preserved — so the card is the only visible layer.
   * @param {HTMLElement} element - GridStack item element being decorated.
   * @param {DashPlacement} placement - Placement the tile represents.
   * @return {void}
   */
  private decorateTileContent(element: HTMLElement, placement: DashPlacement): void {
    let content = element.querySelector<HTMLElement>('.grid-stack-item-content');
    if (!content) {
      content = this.browserDocument.createElement('div');
      content.className = 'grid-stack-item-content';
      // dropped clones carry their source markup (the palette button); keep only resize handles
      Array.from(element.children).forEach((child) => {
        if (!child.classList.contains('ui-resizable-handle')) child.remove();
      });
      element.appendChild(content);
    }
    content.textContent = '';
    content.appendChild(this.makeCardElement(placement));
    this.decorateResizeHandle(element);
  }

  /**
   * @description Replaces the engine's default resize arrow with the shared Tabler icon.
   * @summary GridStack creates the south-east `.ui-resizable-handle` as an empty element whose
   * arrow comes from its stylesheet; the handle is kept (it owns the drag behavior) but our icon
   * is injected inside so the grip matches the component's visual language.
   * @param {HTMLElement} element - GridStack item element being decorated.
   * @return {void}
   */
  private decorateResizeHandle(element: HTMLElement): void {
    const handle = element.querySelector<HTMLElement>('.ui-resizable-se');
    if (!handle || handle.childElementCount) return;
    const svg = this.browserDocument.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'dcf-builder-dashboard-resize-icon');
    svg.setAttribute('aria-hidden', 'true');
    const use = this.browserDocument.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', 'assets/icons-sprites.svg#tabler-resize');
    svg.appendChild(use);
    handle.appendChild(svg);
  }

  /**
   * @description Builds the visible card of a tile.
   * @summary GridStack creates its item DOM outside Angular, so the card is assembled with plain
   * DOM calls (never raw `innerHTML` with dynamic data): the catalog icon resolves through the
   * shared Tabler sprite, the label becomes a text node, and the delete chip wires the
   * confirmation flow.
   * @param {DashPlacement} placement - Placement the card represents.
   * @return {HTMLElement} The card element.
   */
  private makeCardElement(placement: DashPlacement): HTMLElement {
    const theme = builderDashboardTheme;
    const card = this.browserDocument.createElement('div');
    card.className = theme.tile;
    card.setAttribute('role', 'group');
    card.setAttribute('tabindex', '0');

    const iconWrap = this.browserDocument.createElement('span');
    iconWrap.className = theme.tileIcon;
    iconWrap.setAttribute('aria-hidden', 'true');
    const icon = this.browserDocument.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('class', 'size-4');
    const iconUse = this.browserDocument.createElementNS('http://www.w3.org/2000/svg', 'use');
    iconUse.setAttribute('href', 'assets/icons-sprites.svg#tabler-layout-grid');
    icon.appendChild(iconUse);
    iconWrap.appendChild(icon);

    const label = this.browserDocument.createElement('span');
    label.className = theme.tileLabel;
    label.textContent = this.tileLabel(placement);

    const remove = this.browserDocument.createElement('button');
    remove.type = 'button';
    remove.className = theme.tileDelete;
    remove.setAttribute('aria-label', this.translateService.instant('component.dashboard.delete'));
    const removeIcon = this.browserDocument.createElementNS('http://www.w3.org/2000/svg', 'svg');
    removeIcon.setAttribute('class', 'size-4');
    const removeUse = this.browserDocument.createElementNS('http://www.w3.org/2000/svg', 'use');
    removeUse.setAttribute('href', 'assets/icons-sprites.svg#tabler-x');
    removeIcon.appendChild(removeUse);
    remove.appendChild(removeIcon);
    remove.addEventListener('pointerdown', (event) => event.stopPropagation());
    remove.addEventListener('click', (event) => {
      event.stopPropagation();
      this.handleRequestDelete(placement.id);
    });

    card.appendChild(iconWrap);
    card.appendChild(label);
    card.appendChild(remove);
    card.addEventListener('keydown', (event) => this.handleTileKeydown(placement.id, event as KeyboardEvent));
    return card;
  }

  /**
   * @description Resolves the translated label of a placement.
   * @param {DashPlacement} placement - Placement whose label key (or tag) is translated.
   * @return {string} The translated label.
   */
  private tileLabel(placement: DashPlacement): string {
    return this.translateService.instant(placement.labelKey || placement.tag);
  }

  /**
   * @description Moves or resizes the focused tile with the keyboard.
   * @summary Arrow keys move the tile one cell; holding Shift resizes it one cell. GridStack
   * rejects moves/resizes that would overlap other widgets.
   * @param {string} placementId - Id of the focused tile.
   * @param {KeyboardEvent} event - Native keyboard event.
   * @return {void}
   */
  private handleTileKeydown(placementId: string, event: KeyboardEvent): void {
    if (!this.isEditing()) return;
    const horizontal = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    const vertical = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (!horizontal && !vertical) return;
    event.preventDefault();
    const grid = this.gridInstance();
    if (!grid) return;
    const element = grid
      .getGridItems()
      .find((item) => (item as HTMLElement & { gridstackNode?: { id?: unknown } }).gridstackNode?.id === placementId);
    if (!element) return;
    const node = (element as HTMLElement & { gridstackNode?: { x?: number; y?: number; w?: number; h?: number } })
      .gridstackNode;
    if (event.shiftKey) {
      grid.update(element, { w: (node?.w ?? 1) + horizontal, h: (node?.h ?? 1) + vertical });
      return;
    }
    grid.update(element, { x: (node?.x ?? 0) + horizontal, y: (node?.y ?? 0) + vertical });
  }
}
