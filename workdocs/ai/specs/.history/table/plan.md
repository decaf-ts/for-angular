# Table (`ngx-decaf-table`)

## Problem

The library has no tabular view of repository data. `DcfListComponent` renders records as Ionic
list items, which cannot show several fields side by side, so any page that needs to compare
records column by column (the `ModelPage` demo, back-office screens) has nothing to render with.
Upstream `for-angular` answers this with `TableComponent` — columns resolved from the model's
`@uilistprop` mapper and ordered by `sequence`, per-row CRUD actions gated by permissions, cell
truncation with a tooltip, a searchbar, a single-value filter select, empty and search-empty
states, and page navigation — and it is not ported.

Two gaps sit under it:

- The local `ngx-decaf-empty-state` was migrated as a stub. It takes only `title`, `subtitle`,
  `icon`, `showIcon`, `buttonText`, `className` and emits `buttonEvent`. Upstream's component
  also shows a spinner while refreshing, colours the title, subtitle and icon, sizes the icon,
  navigates or calls a function through `buttonLink`, offers "create" by model and route, styles
  the button (fill, color, size), translates its texts, and fills the search subtitle with the
  searched term. Every table and list that has no data today loses all of that.
- Per-cell events declared in the model metadata (`props.children[].props.events` with `render`,
  `handleClick`, `handleAction`) are parsed upstream by `DecafComponent.parseEvents`. The local
  base (`DcfBaseDirective extends LoggedClass`) does not have it, so a model cannot change how a
  cell renders or what clicking it does.

No external evidence (ticket figures, dates) was given; this is the next component in the
`for-angular` port sequence, and the user found the empty-state gap on review (2026-09-22).

When this ships, a consumer renders `<ngx-decaf-table [model]="Category" route="category">` and
gets a searchable, filterable table, paged or infinitely scrolled, whose columns, actions and
per-cell behaviour come from the model decorators, with a working empty state.

## Flow

This reuses `DcfListComponent` (repository fetch, paging and infinite accumulation, search,
observe/refresh, `route`, `locale`, `showSearchbar`, `empty`, pager and infinite-scroll inputs,
`handleInfinite`), `DcfBaseDirective` (model, route, locale, translate, router, `isAllowed`),
`DcfPaginationComponent`, `DcfSearchbarComponent`, `DcfCardComponent`, `DcfButtonComponent`,
`DcfIconComponent`, `DcfTooltipDirective`, `DcfSelectComponent`, `NgxRouterService`, and
`isClassConstructor` from `@decaf-ts/ui-decorators`; it duplicates none of them.

```mermaid
flowchart TD
    IN["consumer: ngx-decaf-table (door 2)"] --> INIT["DcfTableComponent (door 2) ngOnInit: cols, actions, query-param prefill"]
    INIT --> FETCH["DcfListDirective.refresh (exists)"]
    FETCH --> MAP["DcfTableComponent (door 2) mapResults override (door 3) + parseEvents (door 4)"]
    MAP --> ROWS["rows rendered by DcfTableComponent (door 6)"]
    MAP --> EMPTY["DcfEmptyStateComponent (door 1) when no rows"]
    ROWS --> PAGED{"type()"}
    PAGED -->|paginated| PAGER["DcfPaginationComponent (exists), ElementRef focus (door 5)"]
    PAGED -->|infinite| INF["ion-infinite-scroll -> DcfListComponent.handleInfinite (exists)"]
    PAGER --> FETCH
    INF --> FETCH
    ROWS --> ACT["DcfTableComponent (door 2) handleAction / handleRedirect -> Router (exists)"]
    EMPTY --> NAV["buttonLink or /route/create -> Router (exists)"]
```

1. A consumer renders `<ngx-decaf-table>` with `model` / `route`. `DcfTableComponent` (door 2)
   runs the inherited `initialize()`, resolves `cols` from the mapper (sequenced entries only,
   `FIRST` < numeric by value < `LAST`), appends `actions` when row operations are allowed, and
   pre-fills `searchValue` from the `filter`/`value` query params via `NgxRouterService` (exists).
2. `DcfListDirective.refresh` (exists) fetches the page through `DcfRepositoryDirective` (exists)
   and hands raw records to `mapResults`, which the table overrides (door 3) to build cell rows,
   applying each column's `valueParserFn` and the per-cell events parsed by
   `DcfBaseDirective.parseEvents` (door 4). In `INFINITE` mode the directive appends each page to
   `items`; in `PAGINATED` mode it replaces them.
3. The template renders the searchbar -> `handleSearch` (exists); the filter `ngx-decaf-select` ->
   `handleFilterSelectChange` -> `handleSearch` (exists); the rows with tooltip-truncated
   cells and the actions column; `DcfEmptyStateComponent` (door 1) when there are no rows; and
   either `DcfPaginationComponent` (exists, door 5) or `ion-infinite-scroll` ->
   `handleInfinite` (exists), chosen by `type()`.
4. Row and action clicks -> `DcfTableComponent` (door 2) `handleAction` (custom cell handler,
   else navigation) -> `handleRedirect` -> `Router.navigate(['/<route>/<action>/<uid>'])` when
   the action is in `operations`.
5. Repository observe events -> `DcfTableComponent` (door 2) `handleUpdate` override ->
   `refresh()`, because cell rows cannot be patched in place with the list-row shape.

## Impact

| Front | What changes |
| --- | --- |
| domain | new term: `table` — `DcfTableComponent`, a `DcfListComponent` subclass rendering records as cell rows |
| domain | new term: `cell row` — `{ [colIndex]: { prop, value, index, handler? }, uid }`, the table's mapped row shape; distinct from the list's item shape, which is why `handleUpdate` refetches |
| empty state | `DcfEmptyStateComponent` becomes a `DcfBaseDirective` subclass and gains the upstream inputs (door 1). The existing inputs `title`, `subtitle`, `icon`, `showIcon`, `buttonText`, `className` and the output `buttonEvent` keep their names and defaults, so `DashboardLayout`'s `@uielement('ngx-decaf-empty-state', { title, subtitle, className })` keeps working; its spec and story are updated |
| base directive | `DcfBaseDirective` gains `parseEvents(events, instance)` (door 4). Every component inherits it; no existing member changes, no existing caller branches on it |
| list directive | `DcfListDirective` gains a public `nextBookmark` signal (door 7), written by `getMoreData` on every fetch. `bookMarkPagination`, `loadMoreData` and page math are unchanged, so `DcfListComponent` and its spec are unaffected; `list.directive.spec.ts` gains cases |
| public API | added: `DcfTableComponent` through `src/lib/components/index.ts`; widened: `DcfEmptyStateComponent` inputs; `parseEvents` on the base |
| i18n | new `component.table.filter.{label,all,by}` in `en.json` and `pt.json`; empty state reuses the existing `component.empty_state.{title,button_create,search.*}`; table headers read `<locale>.<col>.label` (per-model contract); `component.list.search.subtitle` and `component.empty_state.search.subtitle` (en, pt) replace the `<ion-text …>{0}</ion-text>` wrapper with `<span class="text-bold">{0}</span>`, which also changes the list's search-empty subtitle |
| tests | new `table.component.spec.ts`; `empty-state.component.spec.ts` rewritten for the ported behaviour; `base.directive.spec.ts` gains `parseEvents` cases |
| stories | new `src/stories/table.stories.ts`; `src/stories/empty-state.stories.ts` gains the ported variants |
| consumers | none of the table today; the demo `ModelPage` may adopt it later (out of scope) |
| stored data | nothing to migrate |

## Relations

None - no stored-data shape change.

## Surface

None - nothing consumed outside over the network. The consumer contract is the TypeScript and
template surface recorded in `Landing`.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. Empty-state contract | `export class DcfEmptyStateComponent extends DcfBaseDirective implements OnInit`, `@Dynamic()`, selector `ngx-decaf-empty-state`, `name` default `'EmptyStateComponent'` (locale `component.empty_state`). Kept: `title = input('')`, `subtitle = input('')`, `icon = input('folder-open')`, `showIcon = input(true)`, `buttonText = input('')`, `className = input('')`, `buttonEvent = output<void>()`. Added: `titleColor = input('')`, `subtitleColor = input('')` (extra classes on the title/subtitle; upstream's `gray-6`/`gray-4` palette names are not ported), `iconSize = input<'large' \| 'small'>('large')`, `iconColor = input<ElementColor \| string>('medium')`, `buttonLink = input<string \| (() => unknown) \| undefined>()`, `buttonFill = input<'clear' \| 'solid' \| 'outline'>('solid')`, `buttonColor = input<ElementColor>('primary')`, `buttonSize = input<'large' \| 'small' \| 'default'>('default')`, `searchValue = input<string>('')`; `refreshing`, `model`, `route`, `translatable` inherited. Derived: `enableCreationByModelRoute = computed(() => !buttonLink() && !!model() && !!route())`. Search subtitle rendered through `[innerHTML]` with Angular's built-in sanitizer, never `bypassSecurityTrustHtml` | Keeping the stub and wrapping it in the table — every other consumer (list, dashboard) keeps the missing behaviour; `bypassSecurityTrustHtml` as upstream — `searchValue` is user-typed text, so trusting it is an HTML-injection path (same decision as the modal's sanitizing fix, commit `f67a436`) |
| 2. Table identity and base | `@Dynamic()` above `@Component({ selector: 'ngx-decaf-table', templateUrl, styleUrl, standalone: true, changeDetection: OnPush })`, `export class DcfTableComponent<M extends Model> extends DcfListComponent<M> implements OnInit`. New inputs: `maxContentLength = input<number>(-1)`, `preserve = input<string[]>(['userId'])`, `filterModel = input<Model \| string \| (() => Promise<SelectOption[]>) \| undefined>()`, `filterOptions = model<SelectOption[]>([])`, `filterLabel = input<string>('')`, `filterOptionsMapper = input<((item: KeyValue) => SelectOption) \| undefined>()`, `allowOperations = input<boolean>(true)`. State: `filterValue = signal<string \| undefined>(undefined)`, `cols = signal<string[]>([])`, `headers = computed(() => cols())`. `protected readonly OperationKeys = OperationKeys` for the template | Extending `DcfListDirective` directly — the table consumes `route`, `locale`, `showSearchbar`, `empty`, the pager inputs, the infinite-scroll inputs and `handleInfinite` from `DcfListComponent`, which is upstream's own base; redeclaring them forks the list's consumer contract |
| 3. Cell-row mapping via `mapResults` override | `protected override async mapResults(data: KeyValue[]): Promise<KeyValue[]>` returns, per record, `{ '0': { prop, value, index: 0, handler? }, ..., uid: { prop: pk, value: record[pk] } }` over `cols()` minus `actions`; `value` = `await mapper[col].valueParserFn(this, col, raw, record)` when set, else `raw`; raw records kept in `_data` for handlers | Overriding an `itemMapper` method as upstream does — locally `itemMapper` is a helper function in `src/lib/shared/helpers.ts`, not a method on the chain, so there is no override point; adding one to the list directive would change the list for a table concern |
| 4. `parseEvents` on the base directive | `protected parseEvents(events: Record<string, UIFunctionLike>, instance: DcfBaseDirective): Record<string, UIFunctionLike>` on `DcfBaseDirective`, same semantics as `@decaf-ts/ui-decorators` `DecafComponent.parseEvents` 0.20.8: for each `[key, fn]`, `evt = fn()`; if `isClassConstructor(evt)` register `new evt()[key]` when defined, else register `fn`; registration writes into `instance.events` via `events.update(...)` and the result map is returned | A private helper inside the table — the upstream method lives on the component base and the next ported components (crud-form children, fieldset) call it the same way; a table-local copy would be duplicated on the next port |
| 5. Pager focus target | `tableRef = viewChild<ElementRef<HTMLElement>>('component')`, bound as `[table]="tableRef()"` on `ngx-decaf-pagination` | Binding the template ref `#component` directly as upstream does — it resolves to the native `HTMLElement`, `table.nativeElement` is `undefined` and focus silently never happens; widening the approved pagination input instead would touch a closed spec |
| 6. Styling source | Tailwind utilities in `table.component.html`, adapted from `refs/tailwind-angular/src/app/shared/components/tables/basic-tables/` (`basic-table-one`: wrapper `overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]`, scroll `max-w-full overflow-x-auto`, `table min-w-full`, `thead border-b border-gray-100 dark:border-white/[0.05]`, `th px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400`, `tbody divide-y divide-gray-100 dark:divide-white/[0.05]`, `td px-4 py-3 text-gray-500 text-start text-sm dark:text-gray-400`; `basic-table-two`: toolbar row above the table holding searchbar and filter, and the `hover:text-error-500` treatment on the delete action), TailAdmin-only tokens (`text-theme-xs`, `shadow-theme-xs`, `error-500`) mapped to the repo's Tailwind palette tokens; `table.component.scss` keeps only what utilities cannot express. The `dcf-*` hook classes stay on the elements (`dcf-table-container`, `dcf-table`, `dcf-th-<col>`, `dcf-col-actions`, `dcf-select-filter-container`, `dcf-table-pagination`, `dcf-empty`) as stable selectors for tests and consumer overrides. Empty state is styled only through the local `DcfCardComponent` / `DcfCardTitleComponent` / `DcfCardSubtitleComponent` / `DcfIconComponent` / `DcfButtonComponent` primitives plus Tailwind utilities; upstream `empty-state.component.scss` and `table.component.scss` are not ported (instructions.md decision, 2026-09-22). Ionic imports from `@ionic/angular` (L-001); no host bindings besides the inherited `uid` (L-006); no inline `styles` (L-007) | Porting upstream's `table.component.scss` as-is — user direction (2026-09-22) is the tailwind-angular look, and the `menu` port set the same precedent (Tailwind utilities adapted from `refs/tailwind-angular`) |
| 7. Bookmark cursor exposed | `nextBookmark: WritableSignal<string> = signal('')` on `DcfListDirective`, set in `getMoreData` to `bookmark ?? ''` on every call (both the latched and the first-detection branch); types line up end to end: decaf `Paginator._bookmark?: number \| string` -> `DcfPageResult.bookmark?: string` (normalized by `DcfRepositoryDirective.page`, `repository.directive.ts:632`) -> `nextBookmark` -> `DcfPaginationComponent.nextBookmark = input<string>('')`. The table binds `[nextBookmark]="nextBookmark()"`; the fallback `[nextBookmark]="loadMoreData() ? 'next' : ''"` is ported into the template as an HTML comment, marked as the fallback | Deriving from `loadMoreData` as the primary — user direction (2026-09-22): the real cursor comes first, `loadMoreData` stays commented as the fallback if the cursor proves wrong (see Assumptions for the known risk) |

- Nothing else in this change is hard to reverse

## Criteria

### S1: The empty state does what upstream's did (P1)

`ngx-decaf-empty-state` is re-migrated before the table uses it.

**Acceptance Criteria**

1. WHILE `refreshing` is `true` the empty state SHALL render only an `ion-spinner` (`name="circular"`, `color="primary"`) inside `.dcf-spinner-container`, and no icon, title, subtitle or button.
2. WHILE `icon` is non-empty and `showIcon` is `true` the empty state SHALL render `ngx-decaf-icon` with `name` = `icon`, `size` = `iconSize` and `color` = `iconColor`; WHILE `showIcon` is `false` it SHALL render no icon.
3. The empty state SHALL render the title through `ngx-decaf-card-title` and the subtitle through `ngx-decaf-card-subtitle`, appending `titleColor` / `subtitleColor` as extra classes when non-empty, and SHALL render neither when its text is empty.
4. WHILE `translatable` is `true` the empty state SHALL render `title`, `subtitle` and `buttonText` as their translations; WHILE `false` it SHALL render them verbatim.
5. WHEN `searchValue` is non-empty THEN the empty state SHALL render the subtitle as the translation of `subtitle` with `{0}` replaced by `searchValue`, through Angular's sanitizer — a `searchValue` of `<img src=x onerror=alert(1)>` SHALL render no `img` element with an `onerror` attribute.
6. WHEN the search subtitle renders THEN the searched term SHALL appear inside `<span class="text-bold">` — the i18n wrapper Angular's sanitizer keeps — and no `ion-text` element SHALL be rendered.
7. WHEN the button is clicked and `buttonLink` is a string THEN the empty state SHALL call `Router.navigate([buttonLink])`; WHEN `buttonLink` is a function THEN it SHALL call it once; in both cases it SHALL emit `buttonEvent` once.
8. WHILE `buttonLink` is unset and both `model` and `route` are set the empty state SHALL render a create button whose click calls `Router.navigate(['/<route>/create'])`.
9. WHILE neither `buttonLink` nor `model`+`route` is set, the empty state SHALL render a button only when `buttonText` is non-empty, and clicking it SHALL emit `buttonEvent` once (the existing contract).
10. The button SHALL carry `fill` = `buttonFill`, `color` = `buttonColor` and `size` = `buttonSize`, and its text SHALL be `buttonText` when non-empty, else the translation of `component.empty_state.button_create`.
11. WHEN `DashboardLayout` renders its `@uielement('ngx-decaf-empty-state', …)` entries THEN each SHALL show its configured `title` and `subtitle` as before.

**Independent test:** the empty-state spec drives every input and asserts DOM and router calls; the story shows default, refreshing, search, link and create-by-route variants.

### S2: Columns and headers come from the model mapper (P1)

**Acceptance Criteria**

12. WHEN the table initialises THEN the system SHALL set `cols` to the mapper keys whose value is an object carrying `sequence`, ordered `UIKeys.FIRST` first, then numeric sequences ascending, then `UIKeys.LAST`, and SHALL exclude mapper keys without `sequence`.
13. WHILE `allowOperations` is `true`, the user is allowed at least one of `READ`, `UPDATE`, `DELETE` (via `isAllowed`) and `operations` is non-empty, the system SHALL append `actions` as the last entry of `cols`.
14. IF `allowOperations` is `false` THEN the system SHALL NOT append `actions` and SHALL render no actions column.
15. The system SHALL render one `<th class="dcf-th-<col>">` per entry of `cols` with the text of the translation key `<locale>.<col>.label`.

**Independent test:** a spec with a model whose mapper mixes `FIRST`, numeric, `LAST` and unsequenced keys asserts `cols()` and the rendered headers.

### S3: Rows render mapped cells, truncation and empty states (P1)

**Acceptance Criteria**

16. WHEN records are fetched THEN the system SHALL render one `<tr>` per record and one `<td>` per non-`actions` column, in `cols` order, with the cell value as its content.
17. WHERE a column's mapper entry declares `valueParserFn` the system SHALL render the value returned by `valueParserFn(component, col, rawValue, record)` instead of the raw value.
18. WHILE `maxContentLength` is greater than `0` every cell whose `prop` is not in `preserve` SHALL receive the tooltip config `{ text: value, truncate: true, limit: maxContentLength }`; cells in `preserve`, and all cells when `maxContentLength` is `-1`, SHALL receive `{}`.
19. IF the fetch returns no records and no search is active THEN the system SHALL render `ngx-decaf-empty-state` with `component.list.empty.title` / `component.list.empty.subtitle`, `icon` from `empty.icon`, `refreshing` bound, `model` and `route` bound only when `empty.showButton` is `true`, `buttonLink` from `empty.link`, and no `<table>`.
20. IF the fetch returns no records while a search is active THEN the system SHALL render `ngx-decaf-empty-state` with icon `search`, title `component.list.search.title`, subtitle `component.list.search.subtitle` and `searchValue` = `parseSearchValue()`.

**Independent test:** a spec seeds a RAM repository and asserts row/cell count, parsed values, tooltip config and the two empty variants.

### S4: Row actions navigate within permissions (P1)

**Acceptance Criteria**

21. WHEN a data cell is clicked with no custom cell handler and no text selected in the window THEN the system SHALL navigate to `/<route>/read/<uid>` if `READ` is in `operations`, and SHALL NOT navigate otherwise.
22. IF text is selected in the window when a data cell is clicked THEN the system SHALL NOT navigate.
23. WHILE `UPDATE` is in `operations` the actions cell SHALL render an edit icon (`ti-edit`, color `primary`) navigating to `/<route>/update/<uid>`; WHILE `UPDATE` is absent, `READ` is present and `DELETE` is absent it SHALL render a view icon (`ti-eye`) navigating to `/<route>/read/<uid>`.
24. WHILE `DELETE` is in `operations` the actions cell SHALL render a delete icon (`ti-trash`, color `danger`) navigating to `/<route>/delete/<uid>`.
25. WHEN an action icon is clicked THEN the system SHALL call `preventDefault` and `stopImmediatePropagation` on the event so the row-click navigation does not also fire.

**Independent test:** a spec with a spied `Router.navigate` clicks cells and each icon across operation sets.

### S5: Per-cell events from model metadata (P1)

**Acceptance Criteria**

26. WHEN `parseEvents` receives `{ key: fn }` where `fn()` returns a class constructor THEN the system SHALL register `new Ctor()[key]` under `key` in `instance.events()` and return it, and SHALL skip the key when the instance has no such member.
27. WHEN `parseEvents` receives `{ key: fn }` where `fn()` does not return a class constructor THEN the system SHALL register `fn` itself under `key` and return it.
28. WHERE `props.children` holds a child whose `props.name` equals a column and which declares a `render` event, the system SHALL render that cell with the value the render handler returns for `(component, name, value, key, record)`.
29. WHERE such a child declares `handleClick` or `handleAction`, clicking that cell SHALL invoke the handler with `(component, event, col, uid, record)` and SHALL NOT navigate.
30. IF a child's event handler throws while mapping THEN the system SHALL log the error through the component logger and SHALL still render the row with the unparsed value.

**Independent test:** a base-directive spec for 26-27; a table spec with `props.children` fixtures for 28-30.

### S6: Search, filter and query-param prefill (P2)

**Acceptance Criteria**

31. WHILE `showSearchbar` is `true` the system SHALL render `ngx-decaf-searchbar` with `emitEventToWindow` `false` and `debounce` `800` when `isModalChild` else `500`, and its `searchEvent` SHALL call `handleSearch`.
32. WHERE `filterModel` is set the system SHALL render the filter `ion-select` labelled `filterLabel` when non-empty, else the translated `component.table.filter.label`, showing `filterValue` or the translated `component.table.filter.all`.
33. WHERE `filterModel` is a function the system SHALL set `filterOptions` to its awaited result during initialisation.
34. WHERE `filterModel` is set the system SHALL render the filter through `ngx-decaf-select`, labelled `filterLabel` when non-empty, else the translated `component.table.filter.label`, showing `filterValue` or the translated `component.table.filter.all` as the reset entry (`value: ''`, raw key resolved by the select's `translatable` pipe). WHEN a selection confirms a value other than the reset entry and different from `filterValue` THEN the system SHALL set `filterValue` and call `handleSearch({ query: [{ index: filterBy, value, condition: 'Contains' }] })`; WHEN the reset entry is confirmed THEN the system SHALL drop `filterValue` and call `clearSearch()`. The explicit clear control SHALL mirror the reset when `filterValue` is set.
35. WHEN the filter clear button is clicked while `filterValue` is set THEN the system SHALL reset `filterValue` to `undefined` and call `clearSearch()`; WHILE `filterValue` is `undefined` the clear button SHALL be disabled.
36. WHEN the route carries the `filter` query param THEN the system SHALL set `searchValue` to `{ query: [{ index: filter, condition: 'Contains', value }], sort: { value: filter, direction: OrderDirection.ASC } }` before the first fetch, with `value` taken from the `value` query param.

**Independent test:** a spec with a stubbed `NgxRouterService` asserts the query objects handed to `handleSearch` and the select/clear contract.

### S7: Paged and infinite loading (P1)

**Acceptance Criteria**

37. WHILE `type()` is `paginated` the system SHALL render `ngx-decaf-pagination` bound to `pages()`, `currentPage()`, `bookMarkPagination()`, `nextBookmark()` (door 7), `disablePaginationPages()`, `truncatePaginationPages()` and `tableRef()`, its `clickEvent` SHALL call `handlePaginate`, and it SHALL render no `ion-infinite-scroll`.
38. WHEN a navigation is accepted by the pager THEN the table container element SHALL receive focus (door 5).
39. WHEN a fetch reports a bookmark THEN `DcfListDirective.nextBookmark()` SHALL equal that bookmark string, and WHEN a later fetch reports none THEN it SHALL be `''`; WHILE `bookMarkPagination()` is `true` and `nextBookmark()` is `''` the pager's next control SHALL carry `dcf-disabled`.
40. WHILE `type()` is `infinite`, `loadMoreData()` is `true` and no search is active, the system SHALL render `ion-infinite-scroll` after the table bound to `scrollPosition()`, `scrollThreshold()`, `loadingSpinner()` and `loadingText()` (fallback `<locale>.loading`), SHALL render no `ngx-decaf-pagination`, and `ionInfinite` SHALL call `handleInfinite`.
41. WHEN `handleInfinite` fetches the next page in `infinite` mode THEN the system SHALL keep the rows already rendered and append the new page's rows after them, in fetch order.
42. WHILE `type()` is `infinite` and `loadMoreData()` is `false` the system SHALL render no `ion-infinite-scroll`.
43. WHEN the repository emits an update for a rendered record THEN the system SHALL refetch (`refresh`) rather than patch the row in place.

**Independent test:** a spec seeds more records than `limit` and runs each `type`, asserting pager vs. infinite scroll, row accumulation and focus.

### S8: Registration, export, story and validation (P1)

**Acceptance Criteria**

44. The system SHALL register `DcfTableComponent` through `@Dynamic()` so `NgxRenderingEngine.components('ngx-decaf-table')` resolves, and SHALL export it from `src/lib/components/index.ts`.
45. The end-of-task validation chain from `workdocs/ai/project/instructions.md` SHALL pass, excluding failures recorded as pre-existing in open bug reports under `workdocs/ai/artifacts/`.

**Independent test:** registry and barrel asserted in the spec; the chain run per command in the builder report.

## Out of scope

| Excluded | Why |
| --- | --- |
| Populating `filterOptions` from a repository when `filterModel` is a model | Upstream leaves that branch commented out; the modal lists the model itself, so selection still works |
| Swapping `DcfListComponent`'s inline empty/pager blocks for the ported components | List-owned change (its MIGRATION NOTE 1); the list keeps working as is |
| Empty-state `borders` / `body` card variants and dark-mode colour switch | The local `DcfCardComponent` has no `borders`/`body` inputs and theming is CSS-driven; widening the card is its own change |
| Adopting the table in `ModelPage` or other demo screens | Separate change once the component is accepted |
| In-place row patch on update | Door 3 row shape differs from the list's; refetch is upstream's own behaviour |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Filter UX | Filter select rendered through the library's `ngx-decaf-select`, which owns the full choice set (options plus the "All" reset entry); the upstream `ion-select` + `getNgxSelectOptionsModal` click-through was dropped | User decision (2026-09-22): keep a select deliberately, not the modal; the decoy `ion-select` with an empty option list was replaced by the select component | y |
| `parseEvents` scope | Port it onto `DcfBaseDirective` now (door 4) | User choice (2026-09-22) | y |
| Empty state first | Re-migrate `ngx-decaf-empty-state` as slice S1 of this spec, before the table uses it | User instruction (2026-09-22) | y |
| Loading modes | The table honours `type()`: pager for `paginated`, `ion-infinite-scroll` for `infinite` (upstream forced `PAGINATED`) | User instruction (2026-09-22) | y |
| Header locale | Headers read `<locale>.<col>.label`; the caller or model sets `locale` to the model's locale root, missing keys show the raw key | Upstream contract is per-model, not per-component | y |
| Filter i18n | New `component.table.filter.{label,all,by}` in both catalogs instead of `<locale>.filter.*` | A per-model locale would force every model catalog to carry filter keys | y |
| Table styling reference | `refs/tailwind-angular` has no "data table" page (the free TailAdmin ships only `basic-tables` 1-5); `basic-table-one` is the base, with `basic-table-two`'s toolbar and action treatment | Closest match to a data table with actions; confirm or point to another source | n |
| Story models | Port `table.stories.ts` (Default, ReadOnly, TruncatedContent, Empty, WithFilter, ReadOnlyActions, plus Infinite) with `CategoryModel` / `UserModel` instead of upstream `TableDemoModel` | `TableDemoModel` does not exist here | y |
| Bookmark forward gating | Primary: the raw cursor via `nextBookmark()` (door 7). Fallback, ported and commented in the template: `loadMoreData() ? 'next' : ''`. Known risk that triggers the switch: an adapter returning a non-empty bookmark on a short last page keeps "next" enabled and leads to an empty page, which `loadMoreData` avoids through the partial-page rule (`list.directive.ts:450`) | User direction (2026-09-22): try the cursor first, fall back to `loadMoreData` if it misbehaves | y |
| Search subtitle sanitising | `ion-text` removed from both search-subtitle keys in favour of `<span class="text-bold">{0}</span>`; the term is still bold, the centred block layout is dropped | User direction (2026-09-22) | y |
| `preserve` default | Keep upstream `['userId']` | Parity | n |
| Row-click action | `READ` navigation, as upstream `handleAction` default | Parity | n |
| Upstream specs are smoke-only | Upstream table and empty-state specs only assert creation; replaced by comprehensive specs | Decision matrix in `instructions.md` | n |

**Open questions:**

| # | Kind | Question | Until answered |
| --- | --- | --- | --- |
| 1 | open | Does sanitised `[innerHTML]` (Angular's sanitizer, and the library's `safeHtml` pipe) strip markup that consumers legitimately need — i18n strings with `<span>`/`<strong>`, modal and checkbox/radio labels, icon SVGs? | Tracked library-wide in the ticket opened for this audit; this spec only pins the search subtitle (AC 5a) |

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| screen `ngx-decaf-empty-state` | loading state | AC 1 |
| screen `ngx-decaf-empty-state` | search state | AC 5, 6 |
| screen `ngx-decaf-empty-state` | action | AC 7, 8, 9, 10 |
| screen `ngx-decaf-table` | empty state | AC 19 |
| screen `ngx-decaf-table` | search-empty state | AC 20 |
| screen `ngx-decaf-table` | loading state | AC 1 via AC 19 (`refreshing` bound); infinite loading AC 40 |
| screen `ngx-decaf-table` | error state | AC 30 (cell handler failure); fetch errors existing - handled and logged by `DcfRepositoryDirective` |
| screen `ngx-decaf-table` | unauthorised state | AC 13, 14, 21, 23, 24 (actions and navigation gated by `operations` / `isAllowed`) |
| screen `ngx-decaf-table` | density and ordering | AC 12, 15, 16, 18, 41 |
| screen `ngx-decaf-table` | destructive action confirms | existing - delete navigates to `/<route>/delete/<uid>`, where the crud form owns confirmation |
| consumer events | pagination payload | AC 37 (reuses the approved `IPaginationCustomEvent` contract) |

## Sources

- `for-angular/src/lib/components/{table,empty-state}/*` and `for-angular/src/stories/table.stories.ts` - the ported source (upstream read-only).
- `@decaf-ts/ui-decorators` 0.20.8 `DecafComponent.parseEvents` - the semantics door 4 reproduces.
- User decisions 2026-09-22: port the `ion-select` filter; port `parseEvents` now; support infinite scroll; re-migrate the empty state first; style the table from `refs/tailwind-angular` (gitignored local reference).
