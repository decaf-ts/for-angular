# DcfListComponent (`ngx-decaf-list`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Model list renderer: an `ion-list` fed by a Decaf repository (or explicit data through the
inherited pipeline) with pull-to-refresh, infinite scroll or pagination controls, a
searchbar, skeleton loading, empty/search-empty states, an optional create button, and item
rendering through the dynamic renderer. Rendering/view wiring lives here; fetching,
pagination bookkeeping, search parsing and repository observation reactions are inherited
from the headless `DcfListDirective` (over `DcfRepositoryDirective` → `DcfBaseDirective`).
Registered via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-list
  [model]="Product"                    <!-- Model instance or registered model name -->
  [limit]="10"                         <!-- page size (inherited) -->
  [type]="'infinite'"                  <!-- 'infinite' | 'paginated' (default 'paginated') -->
  [item]="{ tag: 'ngx-decaf-list-item', icon: 'folder-open' }"
  [route]="'products'"                 <!-- prefix for item action urls -->
  [operations]="['read', 'create']"
  [showSearchbar]="true"
  [searchbarPlaceholder]="'Find...'"
  [showShortcutBadge]="false"
  [searchbarHeight]="'2.75rem'"         <!-- optional CSS height; default follows --dcf-control-height -->
  [showRefresher]="true"
  [lines]="'full'"                     <!-- 'inset' | 'full' | 'none' -->
  [scrollPosition]="'bottom'"          <!-- infinite mode: 'bottom' (default) | 'top' -->
  [scrollThreshold]="'15%'"            <!-- infinite mode: distance that triggers the next page -->
  [loadingSpinner]="'circular'"        <!-- infinite mode: spinner type -->
  [loadingText]="'Loading more'"       <!-- infinite mode; unset uses the translated `loading` key -->
  [inset]="false"
  [createButton]="true"                <!-- requires CREATE in operations -->
  [disablePaginationPages]="false"
  [truncatePaginationPages]="true"
  [empty]="{ title: 'empty.title', icon: 'inbox' }"
  [className]="'custom-list'"          <!-- appended to the list root class -->
  (clickEvent)="onItemClick($event)"
  (refreshEvent)="onRefresh($event)"
  (listenEvent)="onItemEvent($event)"  <!-- unmatched item events bubble here -->
  (createEvent)="onCreate($event)"
/>
```

Item rendering: when `item.tag` is set, each record renders through
`ngx-decaf-renderer` with props from `propsFor` (`item`, `model`, `pk`, `operations`,
`route`, `locale`, `isModalChild`, `lines`); `tag: true` normalizes to
`ngx-decaf-list-item`. Without a tag, projected `<ng-content>` renders instead.
`@uilistmodel`/`@uilistprop` model decorations fill an omitted or empty `item.tag` and an empty
`mapper` automatically. An explicit `item.tag` and an explicit `mapper` always win; a model switch
re-derives only the tag the previous model supplied.
The list directive asks `NgxRenderingEngine.toItemDefinition()` for this decoration metadata; the
engine owns all reads of model UI decorations and caches them per model constructor.
List mapper entries are legacy string paths or objects with an optional `property` override.
`mapperProperty(entry, key)` resolves the source property. If an object entry declares
`valueParserFn`, the list directive awaits it in `mapResults` as
`(component, propName, value, record)`; a parser failure keeps the raw value and logs one warning.

### Behavior contracts

- **Two loading modes**: `paginated` replaces items with the requested page and renders
  `ngx-decaf-pagination` (hidden while searching); `infinite` appends pages on scroll
  (`ion-infinite-scroll`, hidden while searching) and removes the control at the end.
- **Pull-to-refresh resets accumulation** (`currentPage` → 1, `items` → []) before the
  forced refetch, then completes the refresher after 200 ms.
- **States**: refreshing → skeleton rows; searching with no match → search-empty block
  (subtitle interpolates the parsed term over the catalog `{0}` placeholder); empty
  repository → empty block with icon/title/subtitle and an optional create button.
- **Create action**: the create button renders only with `createButton` + `operations`
  containing `CREATE`; it emits `createEvent` (`role: 'create'`, data = items). The empty
  state offers the same action when the model source supports CREATE and `route` is set —
  route-less lists keep it hidden and rely on the host handling `createEvent`.
- **`className` styling**: the inherited `className` input is appended to the always-rendered
  list ROOT element (`ListComponentClass`, `dcf-list-component`) through `elementClass`, the
  card/container contract (`[class]="elementClass"`). The root wraps the whole template
  (refresher, actions, rows/pager, skeleton/empty states), so `className` stays present while
  the list is empty or loading. The rows wrapper inside the root keeps the `#component` view
  hook and carries the static `dcf-list-rows` class instead (sibling convention of
  `dcf-list-actions`/`dcf-list-pager`/`dcf-list-empty`). Angular's string `[class]` binding
  applies the tokens right to left, so do not assert DOM class order. Caveat: a consumer child
  selector `.dcf-list-component > ion-list` no longer matches (the ion-list is now a
  grandchild under `.dcf-list-rows`); descendant selectors still match.
- **Search**: `ngx-decaf-searchbar` (debounce 500 ms, 800 ms as modal child) feeds the
  inherited `handleSearch` pipeline; `clearSearch` resets it.
- **Live updates**: repository observation reactions remove/prepend rows in the DOM.

## Gotchas (do not regress)

- **`renderedItems` must stay memoized over `items`** — a per-change-detection props object
  re-renders every item each pass and drives infinite CD (NG0103). The computed exists
  exactly for stable renderer prop identities.
- **Migration note 3**: pull-to-refresh deliberately resets the page cursor; upstream's
  force-refresh duplicated the current page onto accumulated INFINITE items. Do not
  "simplify" `handleRefresh` back.
- **`normalizeIcon` strips the legacy `ti-` prefix** from the shared
  `DefaultListEmptyOptions.icon` so `DcfIconComponent` (sprite-based) resolves it — the
  shared constant stays byte-compatible with upstream.
- **Metadata derivation is an effect, not an init pass**: dynamically materialized lists
  hydrate `model` after `ngOnInit`; an init-only derivation would observe an empty source
  and never re-run. A registry miss logs a debug line and leaves defaults.
- **Pagination/infinite controls hide while `hasSearch`** — a filtered list is not paged.
- **The host element owns the uid as its `id`** (the component `host` binding). The inner
  `ion-list` carries no id: upstream bound `[id]="uid"` on it and every list rendered the same
  id twice (BUG-11-11-2026-01). Derive a new inner id from the uid (`uid + '-suffix'`), never
  repeat the bare uid.

## Testing

Spec: `list.component.spec.ts` (645 lines, repository-backed with seeded fixture models and
paginator mocks) — engine registration, first fetch + pager, skeletons, pager navigation,
INFINITE accumulation + end-of-list, refresher reset, searchbar filtering, search-empty and
empty states, create-action gating, metadata derivation vs explicit inputs, renderer-backed
items, observation reactions, bookmark/cursor latching and out-of-bounds guards, and the id
contract (uid on the host only, unique ids, no dangling `for`/`aria` reference). The directive
metadata delegation is covered in `list.directive.spec.ts`; decoration parsing and per-constructor
caching are covered in `NgxRenderingEngine.spec.ts`. Also
`list-item/list-item.component.spec.ts`. Run:

```bash
npm test -- --include="**/list.component.spec.ts"
```

Stories: `src/lib/components/list/list.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-list [theme]="{ base: 'custom-class' }">…</ngx-decaf-list>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
