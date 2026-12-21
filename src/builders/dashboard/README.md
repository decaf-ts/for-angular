# DcfBuilderDashboardComponent (`ngx-decaf-builder-dashboard`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

GridStack-powered editable dashboard. The library owns the drag/resize/packing engine
([GridStack 14](https://github.com/gridstack/gridstack.js)); this component owns the Decaf
contracts: the `@dashcomponent()` palette, per-tile delete with confirmation, the one-based
`DashDocument` persistence shape, READ rendering through the Decaf renderer, and the standard
CRUD submit events.

## Consumer API

Lives in the secondary entry point `@decaf-ts/for-angular/builders` (source `src/builders/`), so the root
bundle does not import `gridstack`. Consumers that use it must install `gridstack`.

```ts
import { DcfBuilderDashboardComponent } from '@decaf-ts/for-angular/builders';
```

```html
<ngx-decaf-builder-dashboard
  [operation]="operation"          <!-- required: create | update | read | delete (CRUD event semantics) -->
  [(mode)]="mode"                  <!-- display surface: 'edit' (default) | 'view'; two-way bindable -->
  [buttonEditPosition]="position"  <!-- floating button anchor: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-right' (default; invalid values fall back to it) -->
  [document]="savedDocument()"     <!-- DashDocument to restore (optional) -->
  [(cols)]="cols"                  <!-- grid columns; default 4 -->
  [(gap)]="gap"                    <!-- 'small' | 'medium' | 'large' -->
  [(density)]="density"            <!-- 'compact' (56px) | 'default' (72px) | 'large' (88px) -->
  [(layout)]="layout"              <!-- 'float' (keep gaps) | 'compact' (pack upwards) -->
  [(showGrid)]="showGrid"          <!-- editing grid guides; default true -->
  (saveEvent)="save($event)"       <!-- DashDocument, standard CRUD submit -->
  (deletedEvent)="deleted()"       <!-- whole-dashboard delete -->
/>
```

Register palette widgets with the shared decorator (any `@Dynamic()` component):

```ts
dashcomponent('ngx-decaf-card', { label: 'Card', defaultSize: { cols: 2, rows: 1 } })(DcfCardComponent);
```

The decorator is the only registration step: `DcfDashboardCatalogService.palette()` reads the
shared ui-decorators registry (`dashComponents()`), deduplicated by tag. There is no
`register()` call on the catalog — do not regress by adding one.

### Behavior contracts

- **Sizing and typography**: the floating edit button reads `--dcf-control-height` (36px desktop / 44px narrow/touch; its label carries `whitespace-nowrap` so the zero-width label never wraps the box) and the dashboard text uses the derived `text-sm` / `text-xs` steps instead of the fixed `text-theme-*` utilities. The tile delete chip stays compact at `size-6`.

- **Insertion footprint**: every widget enters as **1 column wide**; the **height** comes from
  the catalog `defaultSize.rows` (1 row when absent). `defaultSize.cols` is not applied on
  entry — the consumer widens tiles by resizing.
- **Auto-pack**: every insertion (click or drop) calls `grid.compact()`, so existing tiles
  re-arrange and nothing overlaps.
- **Rows are always unlimited** (`maxRow: 0`); the canvas grows with its widgets. There is no
  row-limit setting. Serialization stores the occupied row count (`contentRows()`).
- **Settings panel** (gear icon in the palette header): gap, columns, density, layout, grid
  lines. All apply live via GridStack APIs — no rebuild. The summary strip above the canvas
  mirrors them reactively.
- **Restored documents are authoritative for columns**: `document.cols` is applied to the
  model and the engine before placements render; the settings panel reflects it.
- Unknown placement tags are dropped on restore (palette whitelist, AC-12).
- Drag from the palette **and** click-to-add are independent paths; the engine's `dropped`
  event fires only for external drops, so they never double-insert.

### Persistence shape

`DashDocument` (`builder-dashboard.types.ts`): `{ name, cols, rows, placements[] }`, where each
`DashPlacement` is `{ id, tag, labelKey?, col, row, cols, rows, config }` — **one-based** cells.
The `config` props are forwarded to the rendered component on READ via `buildDashboardModel`.
Save emits the serialized document through `saveEvent` plus the standard `submitEventEmit`
pipeline; storage belongs to the consumer (repository/adapter).

## Editing vs read

- **`mode` governs the display surface; `operation` keeps only the CRUD event semantics**
  (submit roles, whole-dashboard delete confirmation). Do not re-derive the surface from
  `operation`.
- `mode='edit'` (default): editable grid (drag, resize, keyboard arrows; Shift+arrow resizes),
  palette, settings, and the action bar with **Close immediately to the left of Save** — Close
  flips back to `mode='view'` and never emits `saveEvent`.
- `mode='view'`: the composition renders through the Decaf renderer
  (`buildDashboardModel` + `ngx-decaf-renderer`) with **no editor chrome** (no palette, no
  settings, no save bar, no grid lines). Composition source: the `document` input placements
  when provided (its `cols` and its placements), otherwise the live canvas `placements()`
  snapshot. Unregistered tags are skipped; zero placements renders the empty view.
- The view carries a **floating edit button** (cog icon, `ti-settings` sprite): fixed,
  semi-transparent at rest, anchored per `buttonEditPosition`, expanding to icon + "Edit
  Dashboard" at full opacity on hover (pure CSS `group-hover` transition); click sets
  `mode='edit'` (emits `modeChange`).
- DELETE keeps its whole-dashboard confirmation regardless of `mode`.

## Gotchas (learned the hard way — do not regress)

1. **Never pass `content` to `placementToNode`/`addWidget`**: the default `GridStack.renderCB`
   rewrites `.grid-stack-item-content` text whenever it considers the label changed, wiping the
   decorated card. Tile markup is owned by this component.
2. **Never clear the grid item element** (`element.textContent = ''`): GridStack resize handles
   (`.ui-resizable-handle`) are DOM elements inside the item — clearing the item kills resizing.
   Only the `.grid-stack-item-content` wrapper may be cleared/recreated.
3. **Dropped clones carry source markup**: the drag-in helper is a `cloneNode` of the palette
   button. After a drop, remove all clone children except `.ui-resizable-handle` before
   appending the content wrapper (`decorateTileContent`).
4. **`setupDragIn` needs an explicit `handle`**: the default handle is
   `.grid-stack-item-content`, which does not exist in the palette, and GridStack skips
   mousedowns landing on native buttons unless the button is the resolved handle. Use
   `handle: '.dcf-builder-dashboard-palette-drag button'`. Also arm it after the template
   commits (effects run before the palette DOM exists).
5. **CSS cascade**: `builder-dashboard.scss` must load AFTER `gridstack.min.css`
   (component styles always come after the angular.json global styles array, which
   carries `node_modules/gridstack/dist/gridstack.min.css`), or GridStack wins ties.
   The canvas fixed-height (if reintroduced)
   needs a stylesheet `!important` rule driven by a CSS variable — the engine keeps rewriting
   its own inline height. `gridstack-animate` transitions height, so don't trust instant
   computed-style reads.
6. **Grid lines geometry** reuses the engine variables (`--gs-columns`, `--gs-cell-height`),
   so guides follow columns/density/gap changes for free. Don't hardcode sizes.
7. **`DcfSelectComponent` renders the selected option text from its `shownValue`** (the custom
   combobox has no native `<select>` and no value→DOM sync effect); if selects show the
   placeholder instead of the bound value, check `value`/`options` and `compareWith`.
8. **Palette items must never carry `.grid-stack-item`** (GridStack CSS absolutely-positions
   them); external-drop acceptance uses the custom `.dcf-builder-dashboard-palette-drag`
   selector.
9. **The GridStack engine is bound to ONE element**: the editor `@if` branch owns `#gridEl`, so
   a `mode` round trip (edit → view → edit) re-creates the element. The engine lifecycle effect
   destroys the stale instance (`offAll` + `destroy(false)`) on teardown and `gridInstance()`
   re-inits on the fresh element, re-materializing the `placements()` mirror — do not remove
   either half, or the second edit pass renders a dead grid.
10. **The view composition reads the `document` input directly** (not the grid restore): the
    grid element does not exist in view mode, so the restore effect can never run there — the
    `viewModel` computed resolves placements from `document()` first, live mirror as fallback.

## Testing

Contract spec: `builder-dashboard.component.spec.ts` — editor contracts C1–C15, the mode/view
contracts C16–C29 (mode default, chromeless view rendering, document-first vs live fallback,
surface switch, unregistered-tag skipping, empty view, floating button anchoring/hover/click,
position fallback, Close-without-save, i18n keys) and the theme contract C30–C33 (every
`theme.ts` slot rendered in the state that gates it, the empty palette, and the gap and density
preset walks). Run:

```bash
npm run test:fast -- --include='**/builder-dashboard.component.spec.ts'
```

When changing behavior, extend this spec instead of re-verifying by hand — it exists exactly
so we stop going back and forth.
