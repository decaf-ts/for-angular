# Filter (`ngx-decaf-filter`)

## Problem

Data pages have no query builder. The searchbar (spec'd) filters free text, but there is no UI
to build structured conditions — field + operator + value, combined and sorted — which is what
the future `table` spec and any filtered list need to drive repository queries. Upstream
`for-angular` answers this with `FilterComponent`: a three-step filter builder
(index → condition → value) with suggestion dropdown, removable chips, a sort picker and an
embedded searchbar fallback. It is not ported.

When this ships, a consumer binds a model (or explicit `conditions`) and listens to
`filterEvent`, receiving an `IFilterQuery` its repository can execute directly.

## Flow

This reuses `DcfBaseDirective`, the `DcfSearchbarComponent` contract (searchbar spec, door 3),
`IFilterQuery`/`IFilterQueryItem`/`FilterCondition` from `src/lib/shared`, `Model.indexes` for
index resolution (searchbar door-3 precedent), `ngx-decaf-icon` (its `button` input exists),
Ionic 9's `ion-chip`/`ion-select`, and the `component.filter.*` i18n keys that already exist in
both catalogs.

1. The consumer renders `<ngx-decaf-filter [model]="Model" (filterEvent)="...">` (door 1).
2. Initialization resolves indexes from the bound model via `Model.indexes` (door 4), merges
   sort options with translated labels, defaults `sortValue` to the model's pk, and subscribes
   window resize (debounced) for the responsive dropdown breakpoint (door 5).
3. With no indexes (no model), the system renders only the embedded `ngx-decaf-searchbar` and
   forwards its value as `searchEvent` (door 3).
4. The input field walks three steps (door 2): focus shows the step's options (indexes →
   conditions → free value), typing filters the suggestions, selecting or pressing Enter
   accumulates `lastFilter`, and step 3 commits the filter to `filterValue` and emits.
5. Chips render per committed filter; the value chip removes it; the trash icon clears all and
   re-emits; the search icon submits the current `IFilterQuery`.
6. Out: `filterEvent` carries `{ query, sort: { value, direction } }`.

## Impact

| Front | What changes |
| --- | --- |
| domain | new terms: `filter step` (1 index → 2 condition → 3 value), `filter chip` (committed condition rendered as an `ion-chip`) |
| domain | existing term: `IFilterQuery` (`src/lib/shared/interfaces.ts`) — already declared, gains its first emitter; `FilterCondition` gains its first picker UI |
| public API | added: `DcfFilterComponent` in `src/lib/components/filter/`, exported through `src/lib/components/index.ts` (hence `public-apis.ts`) |
| dependencies | consumes the searchbar spec's `DcfSearchbarComponent` (door 3) — specified in `workdocs/ai/specs/features/searchbar/`; the builder needs that feature landed (or stubs it in tests) |
| i18n | none — `component.filter.*` (title, type, select, no_suggestions, sort, operators.*) already exist in both catalogs (verified 2026-09-22) |
| tests | new colocated spec; upstream ships no filter spec at all |
| stored data | nothing to migrate |
| consumers | the later `table` spec reads door 2 as its query contract |

## Relations

None - no stored-data shape change.

## Surface

None - nothing consumed outside over the network.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. Component identity | selector `ngx-decaf-filter`, class `DcfFilterComponent extends DcfBaseDirective`, `@Dynamic()` above `@Component`, standalone, `templateUrl` + `styleUrl` (L-006/L-007), `name` input defaults `'FilterComponent'` (locale anchor → `component.filter.*`). Inputs: `multiple = true`, `conditions: FilterCondition[] = ['Equal', 'Contains', 'Not Contains', 'Greater Than', 'Less Than', 'Not Equal']`, `sortOptions: { label: string; value: string }[] = []`, `disableSort = false`. State: `options: string[]`, `filteredOptions: string[]`, `filterValue: IFilterQueryItem[]`, `lastFilter: IFilterQueryItem`, `step = 1`, `dropdownOpen = false`, `sortValue = 'id'`, `sortDirection = model<OrderDirection>(OrderDirection.ASC)`. Methods: `handleInput(event: InputEvent): void`, `handleFocus(options?: string[]): void`, `handleBlur(close?: boolean): void`, `getKeyTranslation(key: string): string`, `getOptions(): string[]`, `addFilter(value: string, event?: CustomEvent): Promise<void>`, `selectOption(value: string): void`, `allowClear(option: FilterCondition): boolean`, `removeFilter(filter: string): void`, `reset(submit = true): void`, `clear(value?: string): void`, `submit(): Promise<void>`, `handleSortDirectionChange(): void`, `handleSortChange(event: CustomEvent): void`, `filterOptions(value: string \| null \| undefined): string[]`, `handleSearch(value: string \| undefined): void`, `getSortOptions(): Promise<string[]>` | Extending the repository-directive chain for `getIndexes`/`repository` — the filter only reads indexes and the pk; the searchbar-spec adaptation (resolve locally via `Model.indexes` + `getModelAndRepository`) covers both without the chain |
| 2. Query event contract (consumed by the later `table` spec) | `filterEvent = output<IFilterQuery \| undefined>()`; `submit()` emits `{ query: filterValue.length ? filterValue : undefined, sort: { value: sortValue, direction: sortDirection } }` as `IFilterQuery`; `searchEvent = output<string>()` re-emits the embedded searchbar's value | Emitting the raw `IFilterQueryItem[]` without the sort envelope — the decaf query API speaks `IFilterQuery`; stripping sort would force every consumer to reassemble it |
| 3. Searchbar fallback (searchbar-spec consumer) | Rendered only while the resolved `indexes` list is empty: `<ngx-decaf-searchbar [model] (searchEvent)="handleSearch($event)">`; the filter builder stays `dcf-hidden` until indexes exist. The local searchbar takes `[model]` (its spec has no `modelName` input — upstream's extra bindings are dropped) | Binding the upstream `modelName`/`locale` inputs onto the searchbar — the searchbar spec resolved model lookup through `model` alone; duplicating a `modelName` input here would fork that contract |
| 4. Index resolution on the installed API | Indexes come from `Object.keys(Model.indexes(model) ?? {})` via the bound `model` (searchbar-spec door-3 precedent); `getSortOptions()` merges caller `sortOptions` with the translated indexes and defaults `sortValue` to the model pk (via `getModelAndRepository`) unless `disableSort` | Upstream `super.getIndexes(...)` inherited from the repository chain — same reasoning as door 1 |
| 5. Lifecycle subscriptions and Ionic | The window `resize` subscription uses `fromEvent(...).pipe(debounceTime(300), takeUntilDestroyed())` (no manual teardown subject); navigation resets the component on `NavigationStart` through a `takeUntilDestroyed` router subscription; `ion-chip` and `ion-select` stay (Ionic directive, user 2026-09-22); SCSS ports via `styleUrl` | Upstream's `destroySubscriptions$` + `takeUntil` — replaced by the rxjs teardown rule (`takeUntilDestroyed`), which the base already made canonical |

- Nothing else in this change is hard to reverse

## Criteria

### S1: The three-step builder accumulates and commits filters (P1)

**Acceptance Criteria**

1. WHEN the input receives focus THEN the system SHALL open the dropdown with the step's options — step 1 the resolved indexes, step 2 the `conditions`, step 3 none — and mark it `dcf-active`.
2. WHEN a suggestion is selected (click or Enter) at step 1 THEN the system SHALL set `lastFilter.index`, advance to step 2, and offer the conditions; at step 2 it SHALL set `lastFilter.condition`, advance to step 3, and offer none; at step 3 a typed value plus Enter SHALL commit `{ index, condition, value }` into `filterValue`, reset the step to 1, and clear the input.
3. WHEN Enter is pressed with an empty input THEN the system SHALL blur the input and submit the current filters.
4. WHEN a filter commits and `multiple` is `false` THEN the system SHALL disable and blur the input and submit immediately; subsequent filters are rejected until reset.
5. WHEN the placeholder renders THEN the system SHALL show the translated `component.filter.select` at steps 1–2 and `component.filter.type` at step 3.

**Independent test:** a spec drives the input and dropdown through the three steps and asserts `filterValue`, the step counter and the placeholder text.

### S2: Submission emits the query envelope (P1)

**Acceptance Criteria**

6. WHEN `submit()` runs with committed filters THEN the system SHALL emit `filterEvent` once with `{ query: filterValue, sort: { value: sortValue, direction: sortDirection } }`; with no filters, `query` SHALL be `undefined`.
7. WHEN the embedded searchbar emits THEN the system SHALL forward its value through `searchEvent` unchanged.
8. WHEN the search icon is activated THEN the system SHALL submit; WHEN the trash icon is activated THEN the system SHALL clear all filters and submit after the reset.

**Independent test:** a spec subscribes `filterEvent`/`searchEvent` and counts emissions with payloads.

### S3: Suggestions filter, highlight and degrade (P2)

**Acceptance Criteria**

9. WHEN the user types 2 or more characters THEN the system SHALL narrow the dropdown options to those containing the typed text (case-insensitive); under 2 characters the full option list returns.
10. WHEN no option matches THEN the system SHALL render the translated `component.filter.no_suggestions` entry whose activation restores the full list.
11. WHEN blur closes the dropdown THEN the system SHALL do so on a delay that lets an option click land first (the two-phase `handleBlur`), and the options clear afterwards.

**Independent test:** a spec types into the input and asserts the narrowed list, the empty state and the delayed close.

### S4: Removal, reset and sort (P2)

**Acceptance Criteria**

12. WHEN a value chip's close icon is activated THEN the system SHALL remove the matching filter (accent- and whitespace-insensitive value match), re-enable the input, and refocus on indexes; WHEN the last filter is removed THEN the system SHALL reset the step to 1.
13. WHEN `reset()` runs THEN the system SHALL clear `filterValue`/`options`/input, restore step 1, and (by default) submit after 100 ms.
14. WHEN the sort field changes via `ion-select` to a different value THEN the system SHALL update `sortValue` and submit; WHEN the direction toggle is activated THEN the system SHALL flip `sortDirection` between ASC and DSC and submit; WHEN the pk resolves and `disableSort` is false THEN `sortValue` defaults to it.
15. WHILE `disableSort` is `false` the system SHALL render the sort select merged with translated index options; the direction icon points `ti-arrow-up` for ASC and `ti-arrow-down` for DSC.

**Independent test:** a spec drives chip removal, reset, and the sort controls, asserting emissions after each.

### S5: Registration and public API (P1)

**Acceptance Criteria**

16. The system SHALL register through `@Dynamic()` (`NgxRenderingEngine.components('ngx-decaf-filter')` resolves) and export `DcfFilterComponent` from `src/lib/components/index.ts` (hence `public-apis.ts`).
17. The end-of-task validation chain from `workdocs/ai/project/instructions.md` SHALL pass, excluding the known pre-existing failures (`src/app/app.component.spec.ts` login-layout test, `card.component.spec.ts` row-layout test, `npm run docs` dependency-install problem BUG-21-09-2026-01/02).

**Independent test:** registry/export asserted in the spec; the chain recorded per command in the builder's report.

## Out of scope

| Excluded | Why |
| --- | --- |
| Executing the query against repositories | The component emits `IFilterQuery`; the table/list owns execution |
| The `table` component itself | Own spec; consumes door 2 |
| Server-side suggestion lists | Options come from model indexes and caller inputs |
| Replacing `ion-chip`/`ion-select` with Tailwind chips | Door 5 — Ionic stays |
| Keyboard arrow navigation inside the dropdown | Upstream binds click + Enter on options only; a roving-tabindex upgrade is a separate a11y change |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Searchbar dependency ordering | `DcfSearchbarComponent` is consumed per its spec's Landing (door 3); if searchbar is unbuilt when this starts, its checks stub the component in tests | Same pattern the fieldset spec recorded for the modal | n - user-delegated default |
| No upstream spec | Upstream ships no `filter.component.spec.ts`; a new comprehensive suite is authored | Decision matrix: no upstream spec → author new | n - user-delegated default |
| Index/source resolution | `Model.indexes` on the bound model + `getModelAndRepository` for the pk (doors 1 and 4) | Searchbar-spec precedent; the installed packages lack upstream's `getIndexes` base helper | n - user-delegated default |
| `sortDirection` as a model | `sortDirection = model<OrderDirection>(OrderDirection.ASC)`; direction toggle flips and submits | Upstream mutated a base field; the two-way model keeps callers able to pin a direction | n - user-delegated default |
| Teardown | `takeUntilDestroyed()` for resize + router subscriptions; `ngOnDestroy` keeps only the `clear()` semantics via the base lifecycle | rxjs teardown rule; upstream's `destroySubscriptions$` pattern is retired | n - user-delegated default |
| Responsive breakpoint | The `windowWidth >= 768` template branches stay, fed by the debounced resize subscription | Upstream behaviour parity; a pure-CSS rework is not this spec's call | n - user-delegated default |
| Icon buttons | The template's `[button]="true"` trash/search/direction icons keep `ngx-decaf-icon`'s `button` input (exists locally, with `clickEvent`) | Local icon primitive already supports it — no `ion-button` involved | n - user-delegated default |
| Story | Port `src/stories/filter.stories.ts` (plain `Meta`) with the upstream's single default variant plus a model-bound variant; not proof-gated, type-checked by `npm run storybook:build` | Menu/modal precedent | n - user-delegated default |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| screen `ngx-decaf-filter` | empty state | AC 1 (dropdown with all indexes), AC 10 (no-suggestions entry) |
| screen `ngx-decaf-filter` | loading state | n/a - renders synchronously from inputs |
| screen `ngx-decaf-filter` | error state | n/a - unregistered model degrades to the searchbar fallback (door 3) |
| screen `ngx-decaf-filter` | density and ordering | AC 2 (chips in commitment order), AC 15 (sort block) |
| consumer event `filterEvent` | payload | AC 6 (door 2 envelope) |
| consumer event `searchEvent` | payload | AC 7 |
| window resize | response | door 5 (debounced, drives the dropdown breakpoint) |

## Sources

- `for-angular/src/lib/components/filter/{filter.component.ts,html,scss}` and `for-angular/src/stories/filter.stories.ts` - the ported source (upstream read-only; upstream ships no spec).
- `workdocs/ai/specs/features/searchbar/plan.md` Landing doors 1-3 - the searchbar contract this feature embeds.
- `src/lib/shared/interfaces.ts` `IFilterQuery`/`IFilterQueryItem` - the payload types this component starts emitting.
