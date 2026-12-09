# Searchbar (`ngx-decaf-searchbar`)

## Problem

The library has no standalone search input. The only search surface today is embedded in
`DcfListComponent` (`ion-searchbar` rendered by the list itself), so anything that needs to
filter without a list — the future `filter` and `table` specs, page-level search, the
select-options modal — must re-implement debounce, clear handling and event broadcasting by
hand. Upstream `for-angular` answers this with `SearchbarComponent`; it is not ported.

The specific gap is the event contract, not the input box: consumers need one emitted value
per search interaction (typed value, cleared value) delivered both as a component output and
as a window-level broadcast, deduplicated per value, with the placeholder advertising which
model fields are searchable.

When this ships, a consumer drops `<ngx-decaf-searchbar />`, optionally binds a model, and
listens to `searchEvent` (or the `searchbarEvent` window event) to drive its query.

## Flow

This reuses `DcfBaseDirective` (uid/locale/handlers/translate), `windowEventEmitter` from
`src/lib/shared/helpers.ts`, `getModelAndRepository` from `src/lib/engine/helpers.ts`,
`Model.defaultQueryAttributes` from the installed `@decaf-ts` packages (installed by
`@decaf-ts/core`'s overrides on decorator-validation's `Model`), and Ionic 9's
`ion-searchbar` from `@ionic/angular`. The `component.searchbar.*` i18n keys already exist in
both catalogs.

1. A consumer renders `<ngx-decaf-searchbar>` with optional `queryKeys`, `model` and the
   `ion-searchbar` pass-through inputs (door 1).
2. `ngOnInit` resolves the placeholder: translated `component.searchbar.search` while no
   consumer placeholder is bound; when the bound model exposes default query attributes
   (door 3), the translated `component.searchbar.search_by` with `{0}` set to the
   comma-joined field labels.
3. The template renders one `ion-searchbar` (door 5) forwarding every appearance/behaviour
   input, with `(ionInput)`/`(ionClear)`/`(keyup.enter)` wired to the component handlers.
4. Typing or clearing flows through `handleInput`/`handleChange`/`handleClear` into
   `emitEvent` (door 2): dedupe against `currentValue`, emit `searchEvent`, and broadcast the
   `searchbarEvent` window event when `emitEventToWindow` is set.
5. The `toggleSearchbarVisibility` window event flips `isVisible` (door 4) and focuses the
   native input after 125 ms.
6. Out: `searchEvent` carries `string | undefined`; the window event carries `{ value }`.

## Impact

| Front | What changes |
| --- | --- |
| domain | new term: `searchbar` (standalone debounced search input broadcasting `searchbarEvent`) |
| domain | existing term: `searchbarEvent` window event name — new; no current emitter or listener in `src/` (grep verified), so no consumer breaks |
| public API | added: `DcfSearchbarComponent` in `src/lib/components/searchbar/`, exported through `src/lib/components/index.ts` (hence `public-apis.ts`) |
| i18n | none — `component.searchbar.search` and `component.searchbar.search_by` already exist in `en.json` and `pt.json` (verified 2026-09-22) |
| tests | new colocated spec (`searchbar.component.spec.ts`); no existing spec touched |
| consumers | later `filter`/`table` specs read the `Landing` door 2 event contract; the modal spec's `getNgxSelectOptionsModal` keeps its own list searchbar |
| stored data | nothing to migrate |

## Relations

None - no stored-data shape change.

## Surface

None - nothing consumed outside over the network. The consumer contract is the TypeScript
surface recorded in `Landing`.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. Component identity | selector `ngx-decaf-searchbar`, class `DcfSearchbarComponent extends DcfBaseDirective`, `@Dynamic()` above `@Component`, standalone, `templateUrl` + `styleUrl` (L-007, no host bindings L-006; host `id` comes from the base `uid()` binding). Signal inputs: `autocomplete: AutocompleteTypes \| undefined = 'off'`, `autocorrect: 'on'\|'off' = 'off'`, `animated = true`, `buttonCancelText = 'Cancel'`, `clearIcon?: string`, `color?: string`, `debounce = 500`, `disabled = false`, `enterkeyhint = 'enter'`, `inputmode = 'search'`, `placeholder: string \| undefined = undefined` (consumer input; the template renders the `resolvedPlaceholder` computed - consumer value when bound, else the `translatedPlaceholder` signal fed by `ngOnInit`), `searchIcon: string \| undefined = 'search-outline'`, `showCancelButton: 'always'\|'focus'\|'never' = 'never'`, `showClearButton: 'always'\|'focus'\|'never' = 'focus'`, `spellcheck = false`, `type = 'search'`, `queryKeys: string \| string[] = 'name'`, `isVisible = false`, `wrapper = false`, `wrapperColor = 'primary'`, `emitEventToWindow = true`, `indexes: string[] = []` (component-local, L-011); `value` overrides the base model as `ngModel<null \| string \| undefined>('')` (L-012 `override`). Output: `searchEvent = output<string \| undefined>()`. Methods: `search(): void`, `handleChange(event: CustomEvent): void`, `handleClear(): void`, `handleInput(event: CustomEvent): void`, `emitEvent(value: string \| undefined): void`, `preventChange(event: Event): void` | Extending `DcfRepositoryDirective` to inherit `indexes` — the searchbar never queries a repository; dragging the whole repository chain in for one string array is the coupling the split from the list is removing |
| 2. Event contract (consumed by later `filter`/`table` specs) | `searchEvent = output<string \| undefined>()` emits the typed value, `undefined` on clear/empty; `emitEvent` additionally dispatches `windowEventEmitter('searchbarEvent', { value })` while `emitEventToWindow` is true. Dedupe: a value equal to `currentValue` emits nothing. `search()` reads the native element value and emits it | Output-only (no window broadcast) — upstream's decoupled consumers (modal list, pages) subscribe through the window channel without a component reference; dropping it forks the contract |
| 3. Indexes resolution on the installed API | `ngOnInit` resolves indexes via `getModelAndRepository(...)` then `Model.defaultQueryAttributes(model)` — the API upstream uses, present in the installed packages: `@decaf-ts/core` installs it onto decorator-validation's `Model` (`core/lib/esm/overrides/overrides.js`, typed in `core/lib/types/overrides/Model.d.mts:46`), fed by the `@defaultQueryAttr()` property decorator. Models without `@defaultQueryAttr` resolve to `[]`, so no search-by placeholder. Corrected 2026-09-22: the original plan claimed the API was absent and resolved through `Model.indexes` instead, which leaked the primary key and every `@index` field into the placeholder | Keeping `Object.keys(Model.indexes(model) ?? {})` — includes the primary key and all `@index` fields regardless of search intent |
| 4. Visibility toggle | The `toggleSearchbarVisibility` window event is subscribed in the constructor with `fromEvent(getWindow(), 'toggleSearchbarVisibility').pipe(takeUntilDestroyed())`; the handler flips `isVisible` and, when becoming visible, calls `setFocus()` on the native `ion-searchbar` after 125 ms | `@HostListener('window:toggleSearchbarVisibility')` — the rxjs teardown rule mandates lifecycle-bound `takeUntilDestroyed` subscriptions instead of host metadata listeners |
| 5. Ionic input stays | The template keeps one `ion-searchbar` from `@ionic/angular` (L-001 package-root import), porting every upstream binding (`autocomplete`, `showCancelButton`, `cancelButtonText`, `clearIcon`, `color`, `debounce`, `disabled`, `enterkeyhint`, `inputmode`, `placeholder`, `searchIcon`, `showClearButton`, `spellcheck`, `type`); `ngClass` becomes a plain `class` attribute. SCSS ports as-is (`.dcf-searchbar-component` block with `--dcf-*` tokens) via `styleUrl` | De-Ionic rewrite or a Tailwind-only input — user direction for this migration keeps Ionic inputs where upstream uses them (modal precedent, 2026-09-22); a custom input would fork the mobile keyboard behaviour `ion-searchbar` provides |

- Nothing else in this change is hard to reverse

## Criteria

### S1: The searchbar renders the Ionic input with its contract (P1)

One `ion-searchbar`, every pass-through input forwarded, translated placeholder.

**Acceptance Criteria**

1. WHEN `DcfSearchbarComponent` renders THEN the system SHALL render exactly one `ion-searchbar` carrying the classes `dcf-searchbar-component` and `dcf-searchbar`, with `placeholder`, `debounce`, `disabled`, `type`, `inputmode`, `enterkeyhint`, `spellcheck` and `autocomplete` equal to the bound inputs.
2. WHILE `placeholder` is not bound the system SHALL render the translated `component.searchbar.search` catalog value as the input placeholder; a bound placeholder is rendered verbatim, including the literal `Search` (amended 2026-09-22: the placeholder split removed the sentinel-equality design that translated a bound literal `'Search'`).
3. WHEN `showCancelButton = 'always'` THEN the system SHALL forward `showCancelButton` and `cancelButtonText` equal to `buttonCancelText`; WHEN `showClearButton` and `clearIcon`/`searchIcon` are set THEN the system SHALL forward them unchanged.

**Independent test:** a spec asserts the rendered `ion-searchbar` properties against the bound inputs.

### S2: One search value per interaction, on both channels (P1)

Deduplicated emissions to the output and the window event.

**Acceptance Criteria**

4. WHEN `ionInput` fires with a value THEN the system SHALL emit `searchEvent` once with that value, and firing again with the same value SHALL emit nothing (dedupe against `currentValue`).
5. WHEN `ionInput` fires with an empty value THEN the system SHALL emit `searchEvent` with `undefined`.
6. WHEN `ionClear` fires THEN the system SHALL reset `currentValue` and emit `searchEvent` with `undefined`.
7. WHILE `emitEventToWindow` is `true` each emission SHALL dispatch exactly one `searchbarEvent` window event with `detail.value` equal to the emitted value; WHEN `emitEventToWindow` is `false` THEN the system SHALL dispatch no window event.
8. WHEN the `debounce` input is set THEN the `ion-searchbar` debounce property SHALL equal it (forwarded, applied by the Ionic component).
9. WHEN `keyup.enter` fires on the input THEN the system SHALL prevent the default action.
10. WHEN `search()` is called THEN the system SHALL emit `searchEvent` with the native element's current value.

**Independent test:** a spec drives `ionInput`/`ionClear`/`search()` and counts output and window emissions.

### S3: The placeholder advertises the searchable fields (P2)

Model indexes become the `search_by` placeholder; the window event toggles visibility.

**Acceptance Criteria**

11. WHEN a bound model resolves indexes THEN the system SHALL set the placeholder to the translated `component.searchbar.search_by` with `{0}` joined as `label1, label2`, where each label is the translated `${locale}.${index}.label` when it resolves, else the raw index name.
12. IF no model is bound, or it resolves no indexes, or the model name is not registered THEN the system SHALL keep the default translated placeholder and SHALL not throw.
13. WHEN a `toggleSearchbarVisibility` window event fires THEN the system SHALL flip `isVisible`, and when it becomes `true` SHALL call `setFocus()` on the native `ion-searchbar` after 125 ms; a second event SHALL flip it back without focusing.

**Independent test:** a spec registers a fixture model with indexes, boots the component and asserts the placeholder string; dispatches the window event twice with faked timers.

### S4: Registration and public API (P1)

**Acceptance Criteria**

14. The system SHALL register the component through `@Dynamic()` (`NgxRenderingEngine.components('ngx-decaf-searchbar')` resolves) and SHALL export `DcfSearchbarComponent` from `src/lib/components/index.ts` (hence `public-apis.ts`).

**Independent test:** a spec asserts the registry entry and the public-apis export.

### S5: End-of-task validation (P1)

15. The end-of-task validation chain from `workdocs/ai/project/instructions.md` SHALL pass, excluding the known pre-existing failures (`src/app/app.component.spec.ts` login-layout test, `card.component.spec.ts` row-layout test, `npm run docs` dependency-install problem BUG-21-09-2026-01/02).

**Independent test:** the chain itself, recorded per command in the builder's report.

## Out of scope

| Excluded | Why |
| --- | --- |
| Wiring the search into `DcfListComponent` (replacing its internal `ion-searchbar`) | The list owns its searchbar today; unifying them is a later list change |
| Server-side query execution | The component emits values; the future `filter`/`table` specs own querying |
| `queryKeys`-driven client filtering inside the component | Upstream declares `queryKeys` but never reads it in this component; the input is ported for API parity, not behaviour |
| A Tailwind-only rewrite of the input | Door 5 — Ionic input stays |
| Wrapper markup for `wrapper`/`wrapperColor` | Upstream declares the inputs but its template never renders a wrapper; ported verbatim, no invented markup |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Ionic input kept | `ion-searchbar` stays, per the modal-precedent direction (2026-09-22) | User ordered Ionic overlay components stay; `ion-button` was the only named replacement | y |
| Upstream spec is smoke-only | Upstream `searchbar.component.spec.ts` contains only `should create`; the ported intent (component creates) is subsumed by the new comprehensive spec — no separate smoke file | Decision matrix: upstream spec exists but proves nothing beyond construction; porting a `should create` beside a full suite duplicates it | n - user-delegated default |
| `Model.defaultQueryAttributes` present | Resolve indexes with `Model.defaultQueryAttributes(model)` (door 3) | Corrected 2026-09-22 during review: the API ships installed, added to decorator-validation's `Model` by `@decaf-ts/core`'s overrides (runtime `core/lib/esm/overrides/overrides.js:107`, typing `core/lib/types/overrides/Model.d.mts:46`) and fed by `@defaultQueryAttr()` from `@decaf-ts/core`; the original "absent" assumption was wrong and `Model.indexes` leaked the primary key and every `@index` field into the placeholder | y - verified in node_modules |
| `indexes` declared component-local | Plain `indexes: string[] = []` on `DcfSearchbarComponent` (door 1) | L-011: component-specific properties stay in concrete components; upstream inherited it from the repository directive chain the searchbar does not need | n - user-delegated default |
| `value` override | `override readonly value = ngModel<null \| string \| undefined>('')` (L-012) | Upstream narrows the base `value`; the base model signal makes the override a type narrowing, not a fork | n - user-delegated default |
| Placeholder label lookup | `${locale}.${index}.label` resolved per index; unresolvable keys fall back to the raw index name (upstream's `label.includes('.')` heuristic kept) | Upstream behaviour parity; the heuristic is what makes unlabelled models degrade gracefully | n - user-delegated default |
| Host listener replaced | `fromEvent` + `takeUntilDestroyed` (door 4) | RxJS teardown rule; identical observable behaviour | n - user-delegated default |
| Story | Port `src/stories/searchbar.stories.ts` adapting to plain `Meta` (drop `./setup`/`getComponentMeta`), same variants (Default, WithCancelButton, Disabled, WithWrapper), `searchEvent` asserted via a template handler instead of `fn()`; not proof-gated (outside `tsconfig.spec.json`), type-checked by `npm run storybook:build` | Menu/modal precedent | n - user-delegated default |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| screen `ngx-decaf-searchbar` | empty state | n/a - an input has no empty layout; the placeholder IS the empty state (AC 2, AC 12) |
| screen `ngx-decaf-searchbar` | loading state | n/a - renders synchronously from inputs |
| screen `ngx-decaf-searchbar` | error state | AC 12 (unregistered model degrades to the default placeholder, no throw) |
| screen `ngx-decaf-searchbar` | unauthorised state | n/a - no authorization surface |
| screen `ngx-decaf-searchbar` | disabled state | AC 1 (`disabled` forwarded) |
| window `searchbarEvent` | payload and ordering | AC 4-7 (one event per accepted value, `{ value }` detail) |
| window `toggleSearchbarVisibility` | response | AC 13 |

## Sources

- `for-angular/src/lib/components/searchbar/{searchbar.component.ts,html,scss,spec}` and `for-angular/src/stories/searchbar.stories.ts` - the ported source (upstream read-only).
- `@decaf-ts/core` overrides (`node_modules/@decaf-ts/core/lib/esm/overrides/overrides.js`, `lib/types/overrides/Model.d.mts:46`) - where `Model.defaultQueryAttributes` and the `@defaultQueryAttr()` decorator ship in the installed packages.
- User direction (2026-09-22, modal spec): Ionic inputs stay; only `ion-button` was replaced library-wide.
