/**
 * @module builders/dashboard/theme
 * @description Visual slots for the GridStack-powered builder dashboard component.
 * @summary Keeps the editor palette, the grid canvas, the tile markup and the confirmation
 * surfaces on the local Tailwind palette. GridStack creates its item DOM outside Angular, so the
 * tile visual travels inside the tile markup built by the component
 * ({@link builderDashboardTheme.tile} and siblings).
 */

/**
 * @description Grid gap presets of the builder dashboard.
 * @summary Mirrors the `dcf-grid` sizing vocabulary (`small` / `medium` / `large`); each preset
 * maps to the GridStack per-side margin that produces the visual gap between tiles.
 *
 * @typedef DashboardGap
 * @memberOf module:builders/dashboard/theme
 */
export type DashboardGap = 'small' | 'medium' | 'large';

/**
 * @description Grid cell density presets of the builder dashboard.
 * @summary Each preset maps to the GridStack cell height (px) through
 * {@link DASHBOARD_CELL_HEIGHTS}; `default` preserves the historical 72px canvas.
 *
 * @typedef DashboardDensity
 * @memberOf module:builders/dashboard/theme
 */
export type DashboardDensity = 'compact' | 'default' | 'large';

/**
 * @description Widget packing behavior of the builder dashboard.
 * @summary `float` keeps widgets where they are dropped; `compact` packs widgets upwards,
 * closing gaps left by moved/removed tiles (GridStack `top` layout mode).
 *
 * @typedef DashboardLayout
 * @memberOf module:builders/dashboard/theme
 */
export type DashboardLayout = 'float' | 'compact';

/**
 * @description Display mode of the builder dashboard.
 * @summary `edit` renders the composition editor (palette, grid, save bar); `view` renders the
 * composition through the Decaf renderer with no editor chrome. This is the single display
 * source of truth — `operation` keeps only the CRUD event semantics.
 *
 * @typedef BuilderDashboardMode
 * @memberOf module:builders/dashboard/theme
 */
export type BuilderDashboardMode = 'edit' | 'view';

/**
 * @description Anchor presets of the floating edit button shown in view mode.
 * @summary Any value outside this union falls back to `bottom-right`
 * (see {@link BUILDER_DASHBOARD_EDIT_BUTTON_POSITIONS}).
 *
 * @typedef BuilderDashboardEditButtonPosition
 * @memberOf module:builders/dashboard/theme
 */
export type BuilderDashboardEditButtonPosition =
  'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-right';

/**
 * @description Valid anchors of the floating edit button.
 * @summary Whitelist used by the `buttonEditPosition` input transform: values outside this list
 * resolve to the `bottom-right` fallback instead of reaching the signal.
 *
 * @const BUILDER_DASHBOARD_EDIT_BUTTON_POSITIONS
 * @type {BuilderDashboardEditButtonPosition[]}
 * @memberOf module:builders/dashboard/theme
 */
export const BUILDER_DASHBOARD_EDIT_BUTTON_POSITIONS: readonly BuilderDashboardEditButtonPosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-right',
];

/**
 * @description GridStack per-side margin (px) of each {@link DashboardGap} preset.
 * @summary GridStack pads every side of an item, so the visual gap between two tiles is twice
 * the value: `small` renders 8px gaps (the old `gap-2`), `medium` 16px and `large` 32px.
 *
 * @const DASHBOARD_GAP_MARGINS
 * @type {Record<DashboardGap, number>}
 * @memberOf module:builders/dashboard/theme
 */
export const DASHBOARD_GAP_MARGINS: Record<DashboardGap, number> = {
  small: 4,
  medium: 8,
  large: 16,
};

/**
 * @description GridStack cell height (px) of each {@link DashboardDensity} preset.
 * @summary `default` keeps the 72px cell height the builder has always used; the other presets
 * shrink or grow the editable canvas around it.
 *
 * @const DASHBOARD_CELL_HEIGHTS
 * @type {Record<DashboardDensity, number>}
 * @memberOf module:builders/dashboard/theme
 */
export const DASHBOARD_CELL_HEIGHTS: Record<DashboardDensity, number> = {
  compact: 56,
  default: 72,
  large: 88,
};

/**
 * @description Class marking a palette entry as an external GridStack drag source.
 * @summary Rendered through the {@link IBuilderDashboardTheme.paletteDrag} slot; the GridStack
 * drag-in setup and the widget acceptance both read the selector form.
 *
 * @const PALETTE_DRAG_CLASS
 * @type {string}
 * @memberOf module:builders/dashboard/theme
 */
export const PALETTE_DRAG_CLASS = 'dcf-builder-dashboard-palette-drag';

/**
 * @description CSS selector form of {@link PALETTE_DRAG_CLASS}.
 * @summary Consumed by `GridStack.setupDragIn` and `acceptWidgets`, and as the `handle` of the
 * palette drag.
 *
 * @const PALETTE_DRAG_SELECTOR
 * @type {string}
 * @memberOf module:builders/dashboard/theme
 */
export const PALETTE_DRAG_SELECTOR = `.${PALETTE_DRAG_CLASS}`;

/**
 * @description Class slots consumed by the builder dashboard template and tile markup.
 * @summary Every slot is a Tailwind class string with a stable `dcf-` hook; palette-dependent
 * surfaces include dark variants.
 *
 * @interface IBuilderDashboardTheme
 * @memberOf module:builders/dashboard/theme
 */
export interface IBuilderDashboardTheme {
  /**
   * @description Root wrapper classes.
   */
  root: string;

  /**
   * @description Editor layout classes.
   * @summary Places the palette and the grid side by side on desktop.
   */
  editor: string;

  /**
   * @description Palette panel classes.
   */
  palette: string;

  /**
   * @description Palette heading classes.
   */
  paletteHeading: string;

  /**
   * @description Palette icon badge classes.
   */
  paletteIcon: string;

  /**
   * @description Palette items container classes.
   */
  paletteItems: string;

  /**
   * @description Palette entry button classes.
   * @summary Applied through the button `className` input (lands on the native button).
   */
  paletteItem: string;

  /**
   * @description Palette drag hook classes.
   * @summary Marks the palette button host as an external GridStack drag source; bound in the
   * template and mirrored by {@link PALETTE_DRAG_SELECTOR} for the engine.
   */
  paletteDrag: string;

  /**
   * @description Palette empty-state classes.
   */
  paletteEmpty: string;

  /**
   * @description Palette header toggle button classes.
   * @summary The small icon button that flips the panel between components and settings.
   */
  paletteToggle: string;

  /**
   * @description Settings group wrapper classes.
   */
  settingsGroup: string;

  /**
   * @description Settings field label classes.
   */
  settingsLabel: string;

  /**
   * @description Settings help icon classes (hosts the option tooltip).
   */
  settingsHelp: string;

  /**
   * @description Configuration summary strip classes (always visible above the canvas).
   */
  configSummary: string;

  /**
   * @description Single configuration summary entry classes.
   */
  configSummaryItem: string;

  /**
   * @description Workspace wrapper classes.
   */
  workspace: string;

  /**
   * @description Grid canvas wrap classes.
   * @summary Surface hosting the GridStack element.
   */
  canvasWrap: string;

  /**
   * @description Grid canvas classes.
   * @summary Applied on the GridStack element itself (GridStack adds `.grid-stack`).
   */
  canvas: string;

  /**
   * @description Tile classes.
   * @summary Card surface of each tile; applied by the tile markup the component builds
   * (GridStack item DOM is created outside Angular).
   */
  tile: string;

  /**
   * @description Tile icon badge classes.
   * @summary Applied to the inline SVG wrapper built inside each tile.
   */
  tileIcon: string;

  /**
   * @description Tile label classes.
   */
  tileLabel: string;

  /**
   * @description Tile delete button classes.
   * @summary Top-right close chip; built inside the tile markup.
   */
  tileDelete: string;

  /**
   * @description Save row classes.
   */
  actions: string;

  /**
   * @description Inline Close button classes.
   * @summary Applied through the button `className` input (lands on the native button); the
   * button sits immediately to the left of the Save button and returns to view mode.
   */
  closeButton: string;

  /**
   * @description Floating edit button base classes.
   * @summary Fixed overlay shown only in view mode: semi-transparent at rest, fully opaque on
   * hover/focus, box height from `--dcf-control-height`, and a `group` host so the label expands
   * through `group-hover` utilities.
   */
  editButton: string;

  /**
   * @description Floating edit button label classes.
   * @summary Collapsed to zero width at rest; expands on the button hover through the
   * `group-hover` utilities (CSS transition owned by the classes, no JS state) and stays on one
   * line (`whitespace-nowrap`) so the button height never grows with the label.
   */
  editButtonLabel: string;

  /**
   * @description Anchor classes of the floating edit button, keyed by preset.
   * @summary One entry per {@link BuilderDashboardEditButtonPosition}; every entry carries its
   * `dcf-` hook so tests can assert the resolved anchor.
   */
  editButtonPositions: Readonly<Record<BuilderDashboardEditButtonPosition, string>>;

  /**
   * @description Confirm card classes.
   */
  confirmCard: string;

  /**
   * @description Confirm title classes.
   */
  confirmTitle: string;

  /**
   * @description Confirm text classes.
   */
  confirmText: string;

  /**
   * @description Confirm action row classes.
   */
  confirmActions: string;

  /**
   * @description Read view wrapper classes.
   */
  read: string;

  /**
   * @description Whole-dashboard delete view classes.
   */
  delete: string;
}

/**
 * @description Concrete theme for the builder dashboard component.
 * @summary Exhaustive class map consumed by the template and the tile markup; kept in sync with
 * the {@link IBuilderDashboardTheme} contract through `as const satisfies`.
 *
 * @const builderDashboardTheme
 * @type {IBuilderDashboardTheme}
 * @memberOf module:builders/dashboard/theme
 */
export const builderDashboardTheme = {
  root: 'dcf-builder-dashboard w-full min-w-0 text-gray-900 dark:text-white',
  editor: 'dcf-builder-dashboard-editor grid min-w-0 gap-5 lg:grid-cols-[15rem_minmax(0,1fr)]',
  palette:
    'dcf-builder-dashboard-palette rounded-xl border border-gray-200 bg-white p-4 shadow-theme-xs dark:border-gray-700 dark:bg-white/[0.03]',
  paletteHeading:
    'dcf-builder-dashboard-palette-heading mb-4 flex items-center gap-2 border-b border-gray-100 pb-3 text-sm font-semibold text-gray-900 dark:border-gray-700 dark:text-white',
  paletteIcon:
    'dcf-builder-dashboard-palette-icon flex size-8 items-center justify-center rounded-lg bg-primary-50 text-primary-500 dark:bg-primary-500/[0.12] dark:text-primary-400',
  paletteItems: 'dcf-builder-dashboard-palette-items grid gap-2 sm:grid-cols-2 lg:grid-cols-1',
  paletteItem:
    'dcf-builder-dashboard-palette-item w-full! justify-start! gap-2! text-left! cursor-grab active:cursor-grabbing',
  paletteDrag: PALETTE_DRAG_CLASS,
  paletteEmpty: 'dcf-builder-dashboard-palette-empty py-5 text-sm text-gray-500 dark:text-gray-400',
  paletteToggle: 'dcf-builder-dashboard-palette-toggle ml-auto! p-1!',
  settingsGroup: 'dcf-builder-dashboard-settings-group flex flex-col gap-3',
  settingsLabel:
    'dcf-builder-dashboard-settings-label flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-200',
  settingsHelp:
    'dcf-builder-dashboard-settings-help text-gray-400 transition-colors hover:text-gray-500 focus-visible:text-gray-600 focus-visible:outline-none dark:text-gray-500 dark:hover:text-gray-400',
  configSummary:
    'dcf-builder-dashboard-config-summary mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-gray-400',
  configSummaryItem: 'dcf-builder-dashboard-config-summary-item flex items-center gap-1',
  workspace: 'dcf-builder-dashboard-workspace min-w-0',
  canvasWrap:
    'dcf-builder-dashboard-canvas-wrap relative rounded-xl border border-gray-200 bg-white p-3 shadow-theme-xs dark:border-gray-700 dark:bg-white/[0.03] sm:p-5',
  canvas: 'dcf-builder-dashboard-canvas min-h-40 rounded-lg bg-gray-50 dark:bg-gray-900/50',
  tile: 'dcf-builder-dashboard-tile relative flex h-full w-full cursor-grab items-center justify-center gap-2 overflow-hidden rounded-lg border border-gray-200 bg-white p-3 text-center text-sm font-medium text-gray-700 shadow-theme-xs transition duration-200 hover:border-primary-300 hover:shadow-theme-sm active:cursor-grabbing focus-visible:border-primary-500 focus-visible:ring-2 focus-visible:ring-primary-500/30 focus-visible:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:border-primary-500/50',
  tileIcon:
    'dcf-builder-dashboard-tile-icon flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-500 dark:bg-primary-500/[0.12] dark:text-primary-400',
  tileLabel: 'dcf-builder-dashboard-tile-label min-w-0 truncate',
  tileDelete:
    'dcf-builder-dashboard-tile-delete absolute top-1.5 right-1.5 flex size-[calc(var(--dcf-control-height)*2/3)] cursor-pointer items-center justify-center rounded-md bg-white/85 text-gray-400 shadow-theme-xs hover:bg-error-50 hover:text-error-600 dark:bg-gray-900/70 dark:text-gray-500 dark:hover:bg-error-500/[0.15] dark:hover:text-error-400',
  actions: 'dcf-builder-dashboard-actions mt-4 flex justify-end gap-2',
  closeButton: 'dcf-builder-dashboard-close',
  editButton:
    'dcf-builder-dashboard-edit-button group fixed z-50 flex cursor-pointer items-center gap-0 overflow-hidden rounded-full border border-gray-200 bg-white/90 min-h-(--dcf-control-height) pr-3 pl-3 text-sm font-medium text-gray-700 shadow-theme-sm opacity-50 transition-all duration-200 ease-out hover:gap-2 hover:pr-4 hover:opacity-100 focus-visible:gap-2 focus-visible:pr-4 focus-visible:opacity-100 focus-visible:outline-none dark:border-gray-700 dark:bg-gray-900/90 dark:text-gray-200',
  editButtonLabel:
    'dcf-builder-dashboard-edit-button-label max-w-0 whitespace-nowrap opacity-0 transition-all duration-200 ease-out group-hover:max-w-40 group-hover:opacity-100 group-focus-visible:max-w-40 group-focus-visible:opacity-100',
  editButtonPositions: {
    'top-left': 'dcf-builder-dashboard-edit-button-top-left top-4 left-4',
    'top-center': 'dcf-builder-dashboard-edit-button-top-center top-4 left-1/2 -translate-x-1/2',
    'top-right': 'dcf-builder-dashboard-edit-button-top-right top-4 right-4',
    'bottom-left': 'dcf-builder-dashboard-edit-button-bottom-left bottom-4 left-4',
    'bottom-right': 'dcf-builder-dashboard-edit-button-bottom-right bottom-4 right-4',
  },
  confirmCard:
    'dcf-builder-dashboard-confirm-card w-full max-w-sm rounded-xl border border-gray-200 bg-white p-6 shadow-theme-sm dark:border-gray-700 dark:bg-gray-900',
  confirmTitle: 'dcf-builder-dashboard-confirm-title text-lg font-semibold text-gray-900 dark:text-white',
  confirmText: 'dcf-builder-dashboard-confirm-text mt-2 text-sm text-gray-500 dark:text-gray-400',
  confirmActions: 'dcf-builder-dashboard-confirm-actions mt-6 flex flex-wrap justify-end gap-2',
  read: 'dcf-builder-dashboard-read min-w-0 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-white/[0.03]',
  delete: 'dcf-builder-dashboard-delete flex justify-center py-8',
} as const satisfies IBuilderDashboardTheme;
