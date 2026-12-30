/**
 * @module for-angular/graph/components/graph-renderer/theme
 * @description Theme class maps and types of the graph renderer add-node palette, side dock and
 * sticky-note annotations.
 * @summary Every slot is a Tailwind utility string or a `--dcf-control-height` fraction. Light and
 * dark palettes are expressed through `dark:` utilities driven by `html.dcf-palette-dark`; the
 * component stylesheet carries no palette or dock visual rules. The palette is hosted in the kit
 * `ngx-decaf-offcanvas` and follows the n8n node creator: a right side panel with the title in the
 * offcanvas header, the search fixed at the top and rows with an icon tile, the node name and its
 * description; category and utility rows carry a trailing chevron. The dock follows the n8n right panel: header
 * with the workflow icon and name, underline tabs, and a roomy form with small labels and dashed
 * drop/empty areas.
 */

/**
 * @description Class map of the graph renderer add-node palette.
 * @summary The palette lives inside the kit `ngx-decaf-offcanvas` (non-fullscreen right panel); the
 * offcanvas owns the dialog chrome, close button, Escape and outside click, while these slots style
 * the projected palette content: subtitle, search row, catalogue status lines, the scrollable list
 * of n8n-style rows (icon tile, two-line copy, favorite star or drill-down chevron) and the kit
 * dropdown showing the keyboard shortcuts beside the header button. Every colour utility carries its
 * `dark:` counterpart in the same string; sizes derive from `--dcf-control-height`.
 * @property {string} body - Palette content column inside the offcanvas body.
 * @property {string} iconSize - Glyph size inside palette row actions, a `--dcf-control-height` fraction.
 * @property {string} subtitle - Secondary line under the offcanvas header (trigger step subtitle).
 * @property {string} search - Search row pinned under the header: the kit searchbar.
 * @property {string} notice - Wrapper around the kit alert notices (catalogue status messages).
 * @property {string} empty - Wrapper around the kit empty states (no results, empty step, empty catalogue).
 * @property {string} shortcutsMenu - Kit dropdown panel hosting the keyboard shortcut list beside the header button.
 * @property {string} shortcutItem - One shortcut row inside the dropdown: label on the start, key caps on the end.
 * @property {string} shortcutLabel - Shortcut description line inside the row.
 * @property {string} shortcutKeys - Key-cap group pinned to the end of the shortcut row.
 * @property {string} kbd - Key cap styling of the shortcut keys.
 * @property {string} list - Scrollable row list container inside the offcanvas body.
 * @property {string} group - One command group inside the list.
 * @property {string} groupTitle - Command group title caption.
 * @property {string} separator - Hairline separating the category rows from the trailing action rows.
 * @property {string} entryRow - One palette entry row: the entry button plus its favorite toggle.
 * @property {string} entryHost - Host sizing of the entry button: shrinks inside the row and constrains the component's inner wrapper.
 * @property {string} entryButton - Row button shared by entry, category, command, "Other ways…" and "Add another trigger" rows.
 * @property {string} entryIcon - Flat icon tile mirroring the canvas node face; the category colour rides `--graph-accent`.
 * @property {string} categoryIcon - Neutral icon tile of a category, utility or command row.
 * @property {string} categoryIconSvg - Glyph colour inside the neutral category tile.
 * @property {string} entryIconBrand - Brand logo background box inside the tile (asset per `data-brand`).
 * @property {string} entryIconSvg - `catalogue` Tabler icon wrapper inside the tile (category accent colour on the kit icon).
 * @property {string} entryIconImg - `url`/`data:` icon image inside the tile.
 * @property {string} entryIconFallback - Readable letter silhouette shown when the manifest has no icon.
 * @property {string} entryInfo - Two-line text column of a row.
 * @property {string} entryTitle - Row name line.
 * @property {string} entrySubtitle - Row description line, clamped to two lines.
 * @property {string} chevron - Trailing drill-down chevron of category and utility rows.
 * @property {string} favoriteButton - Favorite toggle box shared by both states (no colour).
 * @property {string} favoriteOn - Favorited toggle colour.
 * @property {string} favoriteOff - Not-favorited toggle colour.
 * @interface IGraphRendererPaletteTheme
 * @memberOf module:for-angular/graph/components/graph-renderer/theme
 */
export interface IGraphRendererPaletteTheme {
  readonly body: string;
  readonly iconSize: string;
  readonly subtitle: string;
  readonly search: string;
  readonly notice: string;
  readonly empty: string;
  readonly shortcutsMenu: string;
  readonly shortcutItem: string;
  readonly shortcutLabel: string;
  readonly shortcutKeys: string;
  readonly kbd: string;
  readonly list: string;
  readonly group: string;
  readonly groupTitle: string;
  readonly separator: string;
  readonly entryRow: string;
  readonly entryHost: string;
  readonly entryButton: string;
  readonly entryIcon: string;
  readonly categoryIcon: string;
  readonly categoryIconSvg: string;
  readonly entryIconBrand: string;
  readonly entryIconSvg: string;
  readonly entryIconImg: string;
  readonly entryIconFallback: string;
  readonly entryInfo: string;
  readonly entryTitle: string;
  readonly entrySubtitle: string;
  readonly chevron: string;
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
  body: 'flex min-h-0 flex-1 flex-col bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100',
  iconSize: 'calc(var(--dcf-control-height)*4/9)',
  subtitle: 'm-0 shrink-0 px-4 pt-3',
  search: 'flex shrink-0 items-center gap-2 border-b border-gray-200 px-3 py-2 dark:border-gray-700',
  notice: 'shrink-0 p-2',
  empty: 'shrink-0 p-2',
  shortcutsMenu:
    'z-40 min-w-56 rounded-xl border border-gray-200 bg-white p-1 shadow-lg overflow-hidden ' +
    'dark:border-gray-700 dark:bg-gray-800',
  shortcutItem:
    'flex w-full items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-left text-sm ' +
    'text-gray-700 hover:bg-gray-100 focus-visible:outline-2 focus-visible:-outline-offset-2 ' +
    'focus-visible:outline-primary-500 dark:text-gray-300 dark:hover:bg-white/10 ' +
    'dark:focus-visible:outline-primary-300',
  shortcutLabel: 'min-w-0 flex-1 truncate',
  shortcutKeys: 'flex shrink-0 items-center gap-1',
  kbd:
    'inline-flex min-w-[1.6em] justify-center rounded border border-gray-300 bg-white px-1 ' +
    'text-xs text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200',
  list: 'min-h-0 flex-1 overflow-auto p-2',
  group: 'py-1',
  groupTitle: 'm-0 px-2 py-1 font-semibold uppercase tracking-wide',
  separator: 'my-2 border-t border-gray-200 dark:border-gray-700',
  entryRow: 'flex items-center gap-1',
  entryHost: 'min-w-0 flex-1 [&>div]:min-w-0 [&>div]:flex-1',
  entryButton:
    'flex min-h-(--dcf-control-height) w-full min-w-0 flex-1 cursor-pointer items-center gap-2 ' +
    'overflow-hidden rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-gray-100 ' +
    'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-500 ' +
    'dark:hover:bg-white/10 dark:focus-visible:outline-primary-300',
  entryIcon:
    'inline-flex size-[calc(var(--dcf-control-height)*8/9)] shrink-0 items-center justify-center ' +
    'rounded-lg border border-gray-900/10 bg-white dark:border-white/15 dark:bg-gray-800',
  categoryIcon:
    'inline-flex size-[calc(var(--dcf-control-height)*8/9)] shrink-0 items-center justify-center ' +
    'rounded-lg border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-white/[0.04]',
  categoryIconSvg: 'text-gray-600 dark:text-gray-300',
  entryIconBrand: 'size-[calc(var(--dcf-control-height)*5/9)] shrink-0 bg-contain bg-center bg-no-repeat',
  entryIconSvg: 'text-[color:var(--graph-accent,var(--dcf-color-primary))]',
  entryIconImg: 'size-[calc(var(--dcf-control-height)*5/9)] object-contain',
  entryIconFallback:
    'text-[length:calc(var(--dcf-control-height)*7/18)] font-semibold leading-none ' +
    'text-[color:var(--graph-accent,var(--dcf-color-primary))]',
  entryInfo: 'flex min-w-0 flex-1 flex-col',
  entryTitle: 'block truncate text-sm font-medium text-gray-900 dark:text-white',
  entrySubtitle: 'line-clamp-2 text-xs text-gray-500 dark:text-gray-400',
  chevron: 'inline-flex shrink-0 items-center text-gray-400 dark:text-gray-500',
  favoriteButton:
    'inline-flex h-(--dcf-control-height) w-(--dcf-control-height) shrink-0 cursor-pointer ' +
    'items-center justify-center rounded-full transition-colors hover:bg-gray-100 ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 ' +
    'dark:hover:bg-white/10 dark:focus-visible:outline-primary-300',
  favoriteOn: 'text-warning-600 dark:text-warning-400',
  favoriteOff: 'text-gray-400 dark:text-gray-500',
} as const satisfies IGraphRendererPaletteTheme;

/**
 * @description Partial theme override passed to the kit offcanvas hosting the palette.
 * @summary Replaces the offcanvas body slot and lifts the projected header button after the title:
 * the palette owns its own scrolling list, so the body becomes a non-scrolling column and the list
 * scrolls under the pinned search row. Every other offcanvas slot (panel, header, title, close
 * button) keeps the kit default.
 * @const graphRendererPaletteOffcanvasTheme
 * @memberOf module:for-angular/graph/components/graph-renderer/theme
 */
export const graphRendererPaletteOffcanvasTheme = {
  body: 'dcf-offcanvas-body flex min-h-0 flex-1 flex-col overflow-hidden overscroll-contain p-0',
  // `contents` lifts the projected header buttons beside the title, so `order-*` can place them.
  headerContent: 'flex min-w-0 flex-1 items-center gap-2 [&>div]:contents',
} as const;

/**
 * @description Class map of the graph renderer right-hand inspector dock.
 * @summary The dock follows the n8n right panel: a header row with the workflow icon, name and
 * run/expand/close actions, kit underline tabs (Parameters, Settings and Output on the left, Docs
 * last; Docs opens internally and carries no icon) and flat sections split by hairlines. Every colour utility
 * carries its `dark:` counterpart; sizes derive from `--dcf-control-height`; on narrow editors
 * the dock becomes a full-width bottom sheet and its resize handle hides. The dock
 * surface uses the smallest radius the kit ships (`rounded-sm`, --radius-sm) and opens/closes with the native
 * `animate.enter`/`animate.leave` keyframe classes.
 * @property {string} dock - Dock root: card surface, column layout and the narrow bottom-sheet rules.
 * @property {string} resizeHandle - Full-height left-edge resize affordance (hidden on narrow editors).
 * @property {string} header - Header row with the icon, workflow name and actions, closed by a hairline.
 * @property {string} headerTitles - Two-line title block of the header.
 * @property {string} headerTitle - Workflow name line.
 * @property {string} headerSubtitle - Secondary line under the workflow name.
 * @property {string} headerActions - Right-aligned header action group.
 * @property {string} tabsHost - Host sizing of the kit tab component inside the dock column.
 * @property {string} section - One dock section: flat stack with roomy padding.
 * @property {string} sectionTitle - Sentence-case section title (never an uppercase eyebrow).
 * @property {string} description - Section description and secondary copy.
 * @property {string} form - Workflow inputs form grid.
 * @property {string} fieldRow - One workflow input row: small label, full-width control and hairline divider.
 * @property {string} fieldDragging - Dragging state of a field row.
 * @property {string} fieldHead - Draggable label row: grip, label, meta and place action.
 * @property {string} fieldGrip - Grip icon colour and alignment.
 * @property {string} fieldLabel - Small label above the full-width field.
 * @property {string} fieldMeta - Field path and control type caption.
 * @property {string} fieldPlace - Place-on-canvas action pushed to the row end.
 * @property {string} iconSize - Glyph size inside dock controls, a `--dcf-control-height` fraction.
 * @property {string} errors - Field validation message list.
 * @property {string} dropArea - Dashed drop/hint area under the field list.
 * @property {string} validationRow - Validation card body stack.
 * @property {string} facts - Docs facts definition list.
 * @property {string} factRow - One docs fact row split by a hairline.
 * @property {string} factTerm - Docs fact term.
 * @property {string} factValue - Docs fact value.
 * @property {string} ports - Workflow outputs list.
 * @property {string} portRow - One workflow output row split by a hairline.
 * @property {string} portInfo - Output name and meta stack.
 * @property {string} portTitle - Output label.
 * @property {string} portMeta - Output property and type caption.
 * @property {string} outputValueData - Real output value rendered as monospace data.
 * @property {string} outputFiles - Binary files list of an output.
 * @property {string} outputFile - One binary file row.
 * @property {string} outputFileName - Binary file name.
 * @property {string} snapshotText - Monospace snapshot textarea sizing.
 * @property {string} snapshotActions - Snapshot action row.
 * @property {object} animation - Enter/leave keyframe classes bound through the native `animate.enter`/`animate.leave` attributes of the dock element.
 * @interface IGraphRendererDockTheme
 * @memberOf module:for-angular/graph/components/graph-renderer/theme
 */
export interface IGraphRendererDockTheme {
  readonly dock: string;
  readonly resizeHandle: string;
  readonly header: string;
  readonly headerTitles: string;
  readonly headerTitle: string;
  readonly headerSubtitle: string;
  readonly headerActions: string;
  readonly tabsHost: string;
  readonly section: string;
  readonly sectionTitle: string;
  readonly description: string;
  readonly form: string;
  readonly fieldRow: string;
  readonly fieldDragging: string;
  readonly fieldHead: string;
  readonly fieldGrip: string;
  readonly fieldLabel: string;
  readonly fieldMeta: string;
  readonly fieldPlace: string;
  readonly iconSize: string;
  readonly errors: string;
  readonly dropArea: string;
  readonly validationRow: string;
  readonly facts: string;
  readonly factRow: string;
  readonly factTerm: string;
  readonly factValue: string;
  readonly ports: string;
  readonly portRow: string;
  readonly portInfo: string;
  readonly portTitle: string;
  readonly portMeta: string;
  readonly outputValueData: string;
  readonly outputFiles: string;
  readonly outputFile: string;
  readonly outputFileName: string;
  readonly snapshotText: string;
  readonly snapshotActions: string;
  readonly animation: { readonly enter: string; readonly leave: string };
}

/**
 * @description Tailwind class strings used by the graph renderer right-hand inspector dock.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link IGraphRendererDockTheme} is covered.
 * @const graphRendererDockTheme
 * @type {IGraphRendererDockTheme}
 * @memberOf module:for-angular/graph/components/graph-renderer/theme
 */
export const graphRendererDockTheme = {
  dock:
    'relative flex h-full min-h-0 shrink-0 flex-col overflow-hidden rounded-sm border border-gray-200 ' +
    'bg-white shadow-theme-sm [@media(max-width:1100px)]:h-auto [@media(max-width:1100px)]:max-h-[60vh] ' +
    '[@media(max-width:1100px)]:min-h-[240px] [@media(max-width:1100px)]:w-full! dark:border-gray-700 dark:bg-gray-900',
  resizeHandle:
    'absolute top-0 -left-[3px] bottom-0 z-[3] w-1.5 cursor-col-resize touch-none border-0 bg-transparent p-0 ' +
    'hover:bg-primary-500/15 focus-visible:bg-primary-500/15 focus-visible:outline-none [@media(max-width:1100px)]:hidden ' +
    'dark:hover:bg-primary-400/20 dark:focus-visible:bg-primary-400/20',
  header:
    'flex shrink-0 items-center gap-2 border-b border-gray-200 px-3 py-2.5 dark:border-gray-700',
  headerTitles: 'grid min-w-0 flex-1 gap-0.5',
  headerTitle: 'm-0 truncate text-sm font-semibold text-gray-900 dark:text-white',
  headerSubtitle: 'block truncate text-xs text-gray-500 dark:text-gray-400',
  headerActions: 'ml-auto flex shrink-0 items-center gap-1',
  tabsHost: 'min-h-0 flex flex-1 flex-col',
  section: 'grid gap-4 p-4',
  sectionTitle: 'm-0 text-sm font-semibold text-gray-900 dark:text-white',
  description: 'm-0 text-sm text-gray-500 dark:text-gray-400',
  form: 'grid',
  fieldRow:
    'grid gap-1.5 border-b border-gray-200 py-4 first:pt-0 last:border-b-0 dark:border-gray-700',
  fieldDragging: 'opacity-50',
  fieldHead: 'flex cursor-grab items-center gap-1.5 select-none active:cursor-grabbing',
  fieldGrip: 'shrink-0 text-gray-400 dark:text-gray-500',
  fieldLabel: 'text-xs font-medium text-gray-700 dark:text-gray-300',
  fieldMeta: 'truncate text-xs text-gray-500 dark:text-gray-400',
  fieldPlace: 'ml-auto shrink-0',
  iconSize: 'calc(var(--dcf-control-height)*4/9)',
  errors: 'm-0 grid list-none gap-0.5 p-0 text-xs text-error-600 dark:text-error-400',
  dropArea:
    'flex min-h-24 flex-col items-center justify-center gap-1 rounded-lg border border-dashed ' +
    'border-gray-300 px-3 py-6 text-center text-sm text-gray-500 dark:border-gray-600 dark:text-gray-400',
  validationRow: 'grid gap-3',
  facts: 'm-0 grid gap-0',
  factRow:
    'flex items-baseline justify-between gap-3 border-b border-gray-200 py-2 last:border-b-0 dark:border-gray-700',
  factTerm: 'text-xs font-medium text-gray-500 dark:text-gray-400',
  factValue: 'm-0 text-sm text-gray-900 dark:text-white',
  ports: 'grid',
  portRow:
    'flex flex-wrap items-start justify-between gap-2 border-b border-gray-200 py-3 first:pt-0 last:border-b-0 ' +
    'dark:border-gray-700',
  portInfo: 'min-w-0',
  portTitle: 'block text-sm font-medium text-gray-900 dark:text-white',
  portMeta: 'block truncate text-xs text-gray-500 dark:text-gray-400',
  outputValueData:
    'max-w-[60%] min-w-0 [overflow-wrap:anywhere] rounded-md bg-gray-100 px-2 py-0.5 font-mono text-xs ' +
    'text-gray-900 dark:bg-white/[0.06] dark:text-gray-100',
  outputFiles: 'm-0 flex min-w-0 flex-col items-end gap-1 list-none p-0 text-xs',
  outputFile: 'flex flex-wrap items-center justify-end gap-1',
  outputFileName:
    'min-w-0 max-w-48 truncate text-right font-medium text-gray-900 dark:text-gray-100',
  snapshotText: 'min-h-[220px] font-mono text-xs',
  snapshotActions: 'flex flex-wrap gap-2',
  animation: {
    enter: 'graph-renderer__dock-enter',
    leave: 'graph-renderer__dock-leave',
  },
} as const satisfies IGraphRendererDockTheme;

/**
 * @description Theme override of the kit tab component used by the dock.
 * @summary Keeps the kit underline tab treatment, keeps Docs as the last normal tab, wraps the
 * tab list instead of scrolling sideways in narrow docks, and lets the projected panel fill the
 * dock so each section scrolls on its own.
 * @const graphRendererDockTabsTheme
 * @memberOf module:for-angular/graph/components/graph-renderer/theme
 */
export const graphRendererDockTabsTheme = {
  root: (_position: string) => 'flex min-h-0 flex-1 flex-col',
  tabList: (_position: string, _mode: string) =>
    'flex flex-row flex-wrap items-center gap-0.5 border-b border-gray-200 ' +
    'text-center dark:border-gray-700',
  tab: (_position: string, _mode: string) =>
    'inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap border-b-2 px-1.5 py-2.5 text-sm font-medium ' +
    'transition-colors focus-visible:outline-none focus-visible:border-gray-900 ' +
    'dark:focus-visible:border-white',
  active: (_position: string, _mode: string) =>
    'border-primary-500 text-primary-700 dark:border-primary-400 dark:text-primary-300',
  inactive: (_position: string, _mode: string) =>
    'border-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 ' +
    'dark:hover:bg-white/[0.04] dark:hover:text-white',
  disabled: 'cursor-not-allowed opacity-50',
  panel: 'min-w-0 min-h-0 flex-1 overflow-auto p-0 text-gray-900 empty:hidden dark:text-gray-100',
} as const;

/**
 * @description Resize direction of a sticky-note handle.
 * @summary Compass sides of the note box: edges (`n`, `e`, `s`, `w`) and corners (`ne`, `nw`, `se`, `sw`).
 * @typedef GraphAnnotationResizeDirection
 * @memberOf module:for-angular/graph/components/graph-renderer/theme
 */
export type GraphAnnotationResizeDirection = 'n' | 'e' | 's' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

/**
 * @description Ordered resize handles rendered on every editable sticky note.
 * @const GRAPH_ANNOTATION_RESIZE_DIRECTIONS
 * @type {readonly GraphAnnotationResizeDirection[]}
 * @memberOf module:for-angular/graph/components/graph-renderer/theme
 */
export const GRAPH_ANNOTATION_RESIZE_DIRECTIONS: readonly GraphAnnotationResizeDirection[] = [
  'n',
  'e',
  's',
  'w',
  'ne',
  'nw',
  'se',
  'sw',
];

/**
 * @description Canvas-unit size change caused by one keyboard resize press on a sticky-note handle.
 * @const GRAPH_ANNOTATION_RESIZE_STEP
 * @type {number}
 * @memberOf module:for-angular/graph/components/graph-renderer/theme
 */
export const GRAPH_ANNOTATION_RESIZE_STEP = 16;

/**
 * @description Class map of the graph canvas sticky-note annotations.
 * @summary A paper note resting on the canvas, wrapped in a positioned shell. The stored fill is the
 * only colour and drives the surface, hairline edge and ink through `--graph-annotation-fill`
 * (derived in the component stylesheet for light and dark palettes, with the light palette choosing
 * black or white ink by fill luminance). The shell's floating toolbar (delete and palette buttons
 * above the note, colour swatch popover and visually hidden native colour input) and its eight
 * resize handles stay outside the clipping note box and render only for editable documents. The
 * note has no title eyebrow; a slim drag row carries only a muted grip glyph, and the transparent
 * body textarea keeps the focus ring and placeholder legible (placeholder at full ink opacity).
 * Sizes derive from `--dcf-control-height`.
 * @property {string} shell - Positioned note wrapper holding the toolbar, note and resize handles (canvas pixels via inline styles).
 * @property {string} note - Note box filling the shell: column layout, radius, hairline border and restrained neutral shadow.
 * @property {string} toolbar - Flat floating action row sitting above the note's top edge: no background, border or shadow.
 * @property {string} toolbarButton - Flat icon action button shared by the toolbar delete, palette and actions-menu buttons (complete list passed through `ngx-decaf-button` `unstyled`): no background, border or shadow, 24px canvas geometry derived from `--dcf-control-height`, subtle hover wash, visible focus ring.
 * @property {string} header - Slim drag row holding only the grip glyph.
 * @property {string} grip - Grip glyph alignment and muted emphasis.
 * @property {string} iconSize - Glyph size shared by the grip and toolbar icons, a `--dcf-control-height` fraction.
 * @property {string} swatchPanel - Swatch popover panel above the palette button: rounded row of colour swatches.
 * @property {string} swatchItem - Swatch row button (complete list passed through `ngx-decaf-dropdown-item` `baseClassName`): round floored 24px target, focus ring.
 * @property {string} swatchItemSelected - Selected swatch ring appended beside {@link swatchItem}.
 * @property {string} swatchDot - Swatch circle inside the row button; its background is the preset fill.
 * @property {string} swatchCheck - Check glyph painted on the selected swatch.
 * @property {string} swatchIconSize - Glyph size of the selected check and the custom-swatch plus, a `--dcf-control-height` fraction.
 * @property {string} swatchCustom - Custom-colour swatch circle: conic rainbow gradient behind the plus glyph.
 * @property {string} swatchPlus - Plus glyph painted on the custom swatch.
 * @property {string} colorInput - Visually hidden native colour input triggered by the custom swatch.
 * @property {string} resizeHandle - Base classes of a note resize handle: absolute pointer strip over the note edge with a visible focus ring.
 * @property {Readonly<Record<GraphAnnotationResizeDirection, string>>} resizeHandles - Per-direction placement and resize cursor of the eight note resize handles.
 * @property {string} text - Transparent body textarea: comfortable padding, relaxed line height, legible placeholder and inset focus ring.
 * @interface IGraphRendererAnnotationTheme
 * @memberOf module:for-angular/graph/components/graph-renderer/theme
 */
export interface IGraphRendererAnnotationTheme {
  readonly shell: string;
  readonly note: string;
  readonly toolbar: string;
  readonly toolbarButton: string;
  readonly header: string;
  readonly grip: string;
  readonly iconSize: string;
  readonly swatchPanel: string;
  readonly swatchItem: string;
  readonly swatchItemSelected: string;
  readonly swatchDot: string;
  readonly swatchCheck: string;
  readonly swatchIconSize: string;
  readonly swatchCustom: string;
  readonly swatchPlus: string;
  readonly colorInput: string;
  readonly resizeHandle: string;
  readonly resizeHandles: Readonly<Record<GraphAnnotationResizeDirection, string>>;
  readonly text: string;
}

/**
 * @description Tailwind class strings used by the graph canvas sticky-note annotations.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link IGraphRendererAnnotationTheme} is covered.
 * @const graphRendererAnnotationTheme
 * @type {IGraphRendererAnnotationTheme}
 * @memberOf module:for-angular/graph/components/graph-renderer/theme
 */
export const graphRendererAnnotationTheme = {
  shell: 'absolute pointer-events-auto',
  note: 'flex h-full w-full flex-col overflow-hidden rounded-xl border shadow-theme-sm dark:shadow-none',
  toolbar: 'absolute bottom-full left-0 mb-1 flex items-center gap-0.5',
  toolbarButton:
    'inline-flex size-[max(1.5rem,calc(var(--dcf-control-height)*2/3))] cursor-pointer items-center ' +
    'justify-center rounded-md border-0 bg-transparent p-0 leading-none text-gray-700 transition-colors ' +
    'hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 ' +
    'focus-visible:outline-primary-500 dark:text-gray-200 dark:hover:bg-white/10 dark:hover:text-white ' +
    'dark:focus-visible:outline-primary-300',
  header:
    'flex shrink-0 cursor-grab touch-none items-center px-3 py-1 select-none ' +
    'active:cursor-grabbing',
  grip: 'shrink-0 opacity-60',
  iconSize: 'calc(var(--dcf-control-height)*4/9)',
  swatchPanel:
    'absolute z-40 left-0 bottom-full mb-1 flex items-center gap-1 rounded-full border border-gray-200 ' +
    'bg-white p-1.5 shadow-lg dark:border-gray-700 dark:bg-gray-800',
  swatchItem:
    'inline-flex size-[max(1.5rem,calc(var(--dcf-control-height)*5/9))] cursor-pointer items-center ' +
    'justify-center rounded-full border-0 bg-transparent p-0 transition-shadow focus-visible:outline-2 ' +
    'focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:focus-visible:outline-primary-300',
  swatchItemSelected:
    'ring-2 ring-primary-500 ring-offset-2 ring-offset-white dark:ring-primary-300 dark:ring-offset-gray-800',
  swatchDot: 'flex size-full items-center justify-center rounded-full border border-gray-300 dark:border-gray-600',
  swatchCheck: 'text-gray-900',
  swatchIconSize: 'calc(var(--dcf-control-height)*7/18)',
  swatchCustom:
    'flex size-full items-center justify-center rounded-full border border-gray-300 bg-[conic-gradient(from_0deg,var(--dcf-color-danger),var(--dcf-color-warning),var(--dcf-color-success),var(--dcf-color-secondary),var(--dcf-color-primary),var(--dcf-color-danger))] dark:border-gray-600',
  swatchPlus: 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]',
  colorInput: 'sr-only',
  resizeHandle:
    'absolute z-10 touch-none border-0 bg-transparent p-0 focus-visible:bg-primary-500/30 ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 ' +
    'dark:focus-visible:bg-primary-300/30 dark:focus-visible:outline-primary-300',
  resizeHandles: {
    n: 'top-0 left-2 right-2 h-1.5 cursor-ns-resize',
    s: 'bottom-0 left-2 right-2 h-1.5 cursor-ns-resize',
    e: 'right-0 top-2 bottom-2 w-1.5 cursor-ew-resize',
    w: 'left-0 top-2 bottom-2 w-1.5 cursor-ew-resize',
    ne: 'top-0 right-0 size-2.5 cursor-nesw-resize',
    nw: 'top-0 left-0 size-2.5 cursor-nwse-resize',
    se: 'bottom-0 right-0 size-2.5 cursor-nwse-resize',
    sw: 'bottom-0 left-0 size-2.5 cursor-nesw-resize',
  },
  text:
    'min-h-0 flex-1 resize-none border-0 bg-transparent px-3 pt-1 pb-3 ' +
    'text-[length:var(--gx-font-size-body-sm)] leading-[var(--gx-line-height-body-sm)] text-inherit ' +
    'placeholder:text-inherit placeholder:opacity-100 focus-visible:outline-2 ' +
    'focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--gx-focus-ring-color)]',
} as const satisfies IGraphRendererAnnotationTheme;
