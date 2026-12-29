/**
 * @module for-angular/graph/components/graph-renderer/theme
 * @description Theme class map and types of the graph renderer add-node palette.
 * @summary Every slot is a Tailwind utility string or a `--dcf-control-height` fraction. Light and
 * dark palettes are expressed through `dark:` utilities driven by `html.dcf-palette-dark`; the
 * component stylesheet carries no palette visual rules. The palette follows the n8n node creator:
 * floating round controls on top, a panel with the search fixed at the top and rows with an icon
 * tile, the node name and its description.
 */

/**
 * @description Class map of the graph renderer add-node palette.
 * @summary The palette root anchors the floating action pill and its popup; the popup stacks the
 * header, the search row and the scrollable entry list. Every colour utility carries its `dark:`
 * counterpart in the same string.
 * @property {string} root - Palette root anchored over the canvas (centred, default height 4rem, overridden inline by the measured toolbar offset).
 * @property {string} actions - Floating pill holding the add-node and add-note round controls.
 * @property {string} actionOpen - Open-state ring added to the add-node control while the palette is open.
 * @property {string} actionIconSize - Glyph size inside the floating add-node and add-note controls, a `--dcf-control-height` fraction.
 * @property {string} iconSize - Glyph size inside the popup icon actions, a `--dcf-control-height` fraction.
 * @property {string} searchIconSize - Glyph size of the palette search leading icon, a `--dcf-control-height` fraction.
 * @property {string} popup - Palette popup surface: width cap, viewport max height, border, rounding, palette and shadow.
 * @property {string} popupCentered - Placement of the button-anchored popup (centred below the actions); omitted when the popup is pointer-anchored.
 * @property {string} popupHeader - Popup header row holding the surface title and its icon actions.
 * @property {string} popupTitle - Popup title text.
 * @property {string} headerActions - Right-aligned group of header icon actions.
 * @property {string} search - Search row pinned under the header: leading icon, kit input and clear control.
 * @property {string} searchIcon - Leading search icon colour.
 * @property {string} searchField - Flex wrapper letting the kit input take the remaining width.
 * @property {string} cheatsheet - Keyboard cheat-sheet block; its list of shortcut rows.
 * @property {string} cheatsheetRow - One shortcut row: key caps plus description.
 * @property {string} kbd - Key cap styling of the cheat-sheet keys.
 * @property {string} status - Palette status line layout shared by every catalogue state (no colour).
 * @property {string} statusDefault - Neutral status colour (loading message).
 * @property {string} statusDegraded - Degraded catalogue notice colour.
 * @property {string} statusFailed - Failed catalogue notice colour.
 * @property {string} statusEmpty - Empty-search and empty-step notice colour.
 * @property {string} list - Scrollable entry list container inside the popup.
 * @property {string} group - One discovery group; a top divider separates consecutive groups.
 * @property {string} groupTitle - Group title caption.
 * @property {string} command - Command palette row button.
 * @property {string} entryRow - One palette entry row: the entry button plus its favorite toggle.
 * @property {string} entryHost - Host sizing of the entry button: shrinks inside the row and constrains the component's inner wrapper.
 * @property {string} entryButton - Entry button: icon tile, node name and subtitle.
 * @property {string} entryIcon - Coloured icon tile carrying the category colour or the node initial.
 * @property {string} entryInfo - Two-line text column of an entry row.
 * @property {string} entryTitle - Node name line.
 * @property {string} entrySubtitle - Node description/category line.
 * @property {string} favoriteButton - Favorite toggle box shared by both states (no colour).
 * @property {string} favoriteOn - Favorited toggle colour.
 * @property {string} favoriteOff - Not-favorited toggle colour.
 * @interface IGraphRendererPaletteTheme
 * @memberOf module:for-angular/graph/components/graph-renderer/theme
 */
export interface IGraphRendererPaletteTheme {
  readonly root: string;
  readonly actions: string;
  readonly actionOpen: string;
  readonly actionIconSize: string;
  readonly iconSize: string;
  readonly searchIconSize: string;
  readonly popup: string;
  readonly popupCentered: string;
  readonly popupHeader: string;
  readonly popupTitle: string;
  readonly headerActions: string;
  readonly search: string;
  readonly searchIcon: string;
  readonly searchField: string;
  readonly cheatsheet: string;
  readonly cheatsheetRow: string;
  readonly kbd: string;
  readonly status: string;
  readonly statusDefault: string;
  readonly statusDegraded: string;
  readonly statusFailed: string;
  readonly statusEmpty: string;
  readonly list: string;
  readonly group: string;
  readonly groupTitle: string;
  readonly command: string;
  readonly entryRow: string;
  readonly entryHost: string;
  readonly entryButton: string;
  readonly entryIcon: string;
  readonly entryInfo: string;
  readonly entryTitle: string;
  readonly entrySubtitle: string;
  readonly favoriteButton: string;
  readonly favoriteOn: string;
  readonly favoriteOff: string;
}

/**
 * @description Tailwind class strings used by the graph renderer add-node palette.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link IGraphRendererPaletteTheme} is covered.
 * @const graphRendererPaletteTheme
 * @type {IGraphRendererPaletteTheme}
 * @memberOf module:for-angular/graph/components/graph-renderer/theme
 */
export const graphRendererPaletteTheme = {
  root: 'absolute top-16 left-1/2 z-10 -translate-x-1/2',
  actions:
    'flex items-center justify-center gap-1 rounded-full border border-gray-200 bg-white/95 p-1 ' +
    'shadow-theme-sm backdrop-blur dark:border-gray-700 dark:bg-gray-900/95',
  actionOpen: 'ring-2 ring-primary-500/40 dark:ring-primary-300/40',
  actionIconSize: 'calc(var(--dcf-control-height)*5/9)',
  iconSize: 'calc(var(--dcf-control-height)*4/9)',
  searchIconSize: 'calc(var(--dcf-control-height)*4/9)',
  popup:
    'absolute z-40 flex max-h-[min(420px,60vh)] w-[320px] max-w-[calc(100vw-2rem)] flex-col ' +
    'overflow-hidden rounded-xl border border-gray-200 bg-white shadow-theme-sm ' +
    'dark:border-gray-700 dark:bg-gray-900',
  popupCentered: 'top-full left-1/2 mt-2 -translate-x-1/2',
  popupHeader:
    'flex shrink-0 items-center justify-between gap-2 border-b border-gray-200 px-3 py-2 ' +
    'dark:border-gray-700',
  popupTitle: 'truncate text-sm font-semibold text-gray-900 dark:text-white',
  headerActions: 'flex shrink-0 items-center gap-1',
  search: 'flex shrink-0 items-center gap-2 border-b border-gray-200 px-3 py-2 dark:border-gray-700',
  searchIcon: 'shrink-0 text-gray-400 dark:text-gray-500',
  searchField: 'min-w-0 flex-1',
  cheatsheet:
    'm-0 grid shrink-0 list-none gap-1 border-b border-gray-200 bg-gray-50 px-3 py-2 ' +
    'dark:border-gray-700 dark:bg-white/[0.03]',
  cheatsheetRow: 'flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300',
  kbd:
    'inline-flex min-w-[1.6em] justify-center rounded border border-gray-300 bg-white px-1 ' +
    'text-xs text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200',
  status: 'm-0 shrink-0 border-b border-gray-200 px-3 py-2 text-sm dark:border-gray-700',
  statusDefault: 'text-gray-500 dark:text-gray-400',
  statusDegraded: 'bg-warning-50 text-warning-700 dark:bg-warning-500/10 dark:text-warning-400',
  statusFailed: 'bg-error-50 text-error-700 dark:bg-error-500/10 dark:text-error-400',
  statusEmpty: 'text-gray-500 dark:text-gray-400',
  list: 'min-h-0 flex-1 overflow-auto p-1',
  group: 'border-t border-gray-200 py-1 first:border-t-0 dark:border-gray-700',
  groupTitle:
    'm-0 px-2 py-1 text-xs font-semibold tracking-[0.08em] text-gray-500 uppercase dark:text-gray-400',
  command:
    'flex min-h-(--dcf-control-height) w-full cursor-pointer items-center rounded-lg px-3 py-1.5 ' +
    'text-left text-sm text-gray-900 transition-colors hover:bg-gray-100 focus-visible:outline-2 ' +
    'focus-visible:-outline-offset-2 focus-visible:outline-primary-500 dark:text-gray-100 ' +
    'dark:hover:bg-white/10 dark:focus-visible:outline-primary-300',
  entryRow: 'flex items-center gap-1 px-1',
  entryHost: 'min-w-0 flex-1 [&>div]:min-w-0 [&>div]:flex-1',
  entryButton:
    'flex min-h-(--dcf-control-height) w-full min-w-0 flex-1 cursor-pointer items-center gap-2 ' +
    'overflow-hidden rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-gray-100 ' +
    'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-500 ' +
    'dark:hover:bg-white/10 dark:focus-visible:outline-primary-300',
  entryIcon:
    'inline-flex size-[calc(var(--dcf-control-height)*8/9)] shrink-0 items-center justify-center ' +
    'rounded-lg text-sm font-semibold text-white',
  entryInfo: 'flex min-w-0 flex-1 flex-col',
  entryTitle: 'block truncate text-sm font-medium text-gray-900 dark:text-white',
  entrySubtitle: 'block truncate text-xs text-gray-500 dark:text-gray-400',
  favoriteButton:
    'inline-flex h-(--dcf-control-height) w-(--dcf-control-height) shrink-0 cursor-pointer ' +
    'items-center justify-center rounded-full transition-colors hover:bg-gray-100 ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 ' +
    'dark:hover:bg-white/10 dark:focus-visible:outline-primary-300',
  favoriteOn: 'text-warning-600 dark:text-warning-400',
  favoriteOff: 'text-gray-400 dark:text-gray-500',
} as const satisfies IGraphRendererPaletteTheme;
