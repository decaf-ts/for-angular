# Pagination (`ngx-decaf-pagination`)

## Problem

The library has no page-navigation component. `DcfListComponent` renders infinite and paginated
variants but owns its paging controls internally, and there is no standalone control for the
future `table` spec or for any page that pages through data without a list. Upstream
`for-angular` answers this with `PaginationComponent` — page numbers with ellipsis truncation,
previous/next chevrons, a translated "Showing page X of Y" resume line, and a bookmark mode for
cursor-based fetching — and it is not ported.

The gap that matters is the navigation contract: one `clickEvent` per navigation carrying the
direction and the target page, with boundary guards (no underflow, no overflow) and a
truncation algorithm that keeps large page counts usable.

When this ships, a consumer binds `totalPages` and `current` (or drives it purely through the
emitted events), listens to `clickEvent`, and gets the full pager UI including bookmark mode.

## Flow

This reuses `DcfBaseDirective` (uid/locale/name/translate), `DcfIconComponent`
(`ngx-decaf-icon`), the `IPaginationCustomEvent` type from `src/lib/shared/interfaces.ts`,
`ComponentEventNames` from `@decaf-ts/ui-decorators`, and the `component.pagination.*` i18n
keys that already exist in both catalogs. No Ionic component is involved — upstream's template
is Ionic-free.

1. A consumer renders `<ngx-decaf-pagination [totalPages]="n" [current]="p">` (door 1).
2. The derived page model is computed from the inputs (door 3): `pages` via `getPages`
   (truncate > 5 with leading/trailing ellipses, pad numbers to two digits, dedupe), `last`
   equal to `totalPages`, and the effective disabled state from `bookMarkPagination`/
   `disablePages`.
3. The template renders the resume line (translated component.pagination.resume key, hidden in
   bookmark mode) and the pager row: previous chevron, page numbers or nav-only labels, next
   chevron (door 4).
4. Clicks and keyboard activation flow through `navigate`/`next`/`previous` into `handleClick`
   (door 2), which updates `current`, emits `clickEvent` with the `IPaginationCustomEvent`
   payload, and focuses the bound `table` element when set.
5. Out: `clickEvent` carries `{ name: Click, data: { direction, page }, component }`.

## Impact

| Front | What changes |
| --- | --- |
| domain | new terms: `pagination` (standalone page navigator), `bookmark pagination` (cursor-driven mode: page numbers hidden, `nextBookmark` gates forward navigation) |
| domain | existing term: `IPaginationCustomEvent` (`src/lib/shared/interfaces.ts`) — already declared, gains its first emitter; shape unchanged, so no existing consumer breaks |
| public API | added: `DcfPaginationComponent` in `src/lib/components/pagination/`, exported through `src/lib/components/index.ts` (hence `public-apis.ts`) |
| i18n | none — `component.pagination.resume/previous/next` already exist in `en.json` and `pt.json` (verified 2026-09-22) |
| tests | new colocated spec (`pagination.component.spec.ts`); no existing spec touched |
| consumers | the later `table` spec reads the `Landing` door 2 event contract; list variants stay internal to the list |
| stored data | nothing to migrate |

## Relations

None - no stored-data shape change.

## Surface

None - nothing consumed outside over the network. The consumer contract is the TypeScript
surface recorded in `Landing`.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. Component identity | selector `ngx-decaf-pagination`, class `DcfPaginationComponent extends DcfBaseDirective`, `@Dynamic()` above `@Component`, standalone, `templateUrl` + `styleUrl` (L-007; host `id` from the base `uid()` binding, no other host bindings, L-006), `name` input defaults `'PaginationComponent'` (locale anchor → `component.pagination.*`). Inputs: `table?: ElementRef<HTMLElement>`, `totalPages = input.required<number>()`, `current = model<number>(1)` (the component advances it, callers may two-way bind it), `truncatePages = input(true)`, `disablePages = input(false)`, `bookMarkPagination = input(false)`, `nextBookmark = input('')`. Derived: `pages: Signal<KeyValue[]>` and `last: Signal<number>` (computed, door 3), `isDisabled: Signal<boolean>` = `bookMarkPagination \|\| disablePages`. Outputs: `clickEvent = output<IPaginationCustomEvent>()`. Methods: `getPages(total: number, current?: number): KeyValue[]`, `getCurrent(): number`, `next(): void`, `previous(): void`, `navigate(page: number \| null): void`, `handleClick(direction: 'next' \| 'previous', page?: number): void` | Keeping upstream's mutable-field + `ngOnChanges` design — the local convention is signal inputs, and a mutable input mirror is what forced upstream's change-detection race workaround (see door 3) |
| 2. Navigation event contract (consumed by the later `table` spec) | `clickEvent` emits `IPaginationCustomEvent`: `{ name: ComponentEventNames.Click, data: { direction: 'next' \| 'previous', page: number }, component: string }` — `page` is the updated `current`, `direction` is decided by comparing the target page against the previous `current` (`navigate`), or is the invoked action (`next`/`previous`); navigating to the already-current page emits nothing | A `(pageChange)` model-style two-way event instead of the upstream payload — `table` and the decaf ecosystem already speak `IPaginationCustomEvent`; inventing a second shape forks the contract |
| 3. Derived state as computed signals | `pages` and `last` become `computed()` reads over the input signals; upstream's `ngOnChanges` recompute (and its documented change-detection race around `await`) disappears because signal reads re-evaluate within the same CD cycle. Semantics preserved: effective disable is `bookMarkPagination \|\| disablePages`, truncation is forced on while disabled, `last` is `totalPages` (never the truncated button count) | Keeping `ngOnChanges` + mutable fields with signal inputs — input signals are read-only, so the upstream pattern cannot compile without forking the base convention |
| 4. Ionic-free template with ported SCSS | The template keeps upstream's plain `div`s + `ngx-decaf-icon` chevrons (`ti-chevron-left`/`ti-chevron-right`), `tabindex="0"` with `keydown.enter` parity on every control, and the `dcf-*` classes (`dcf-paginator-container`, `dcf-pagination`, `dcf-active`, `dcf-disabled`, `dcf-hidden`, `dcf-nav`, `dcf-bookmark-pagination`, `dcf-pagination-resume`); the SCSS ports as-is including the `.dcf-palette-dark` block, via `styleUrl` | Rewriting in Tailwind utilities — the `dcf-*` pagination CSS already exists in the theme port and the list consumes the same classes; a second styling source would fork the visual contract |
| 5. Keyboard + a11y parity | Every control is a `tabindex="0"` `div` with both `(click)` and `(keydown.enter)` bound, chevrons carry `aria-label="previous"`/`aria-label="next"`, the active page carries `dcf-active` | Native `<button>` elements — upstream parity wins; the a11y attributes port unchanged and a control restyle is a later, separate change |

- Nothing else in this change is hard to reverse

## Criteria

### S1: The page model truncates, pads and degrades (P1)

`getPages` produces the button model for every page-count shape.

**Acceptance Criteria**

1. WHEN `totalPages` is 5 or less THEN the system SHALL produce one entry per page from 1 to `totalPages`, each with `text` zero-padded to two digits (`01`–`05`) and class `button`.
2. WHEN `totalPages` is greater than 5 and truncation applies THEN the system SHALL produce `1`, `2`, a leading `...` entry (class `button`), the current page when it sits between them, a trailing `...` entry (class `separator`), and the last two pages — so `totalPages = 10`, `current = 5` yields indices `[1, 2, null, 5, null, 9, 10]` with texts `[01, 02, ..., 05, ..., 09, 10]`.
3. WHILE `current` is 1 or 2 the system SHALL emit no leading ellipsis; WHILE `current` is `totalPages` or `totalPages - 1` the system SHALL emit no trailing ellipsis.
4. WHEN `truncatePages` is `false` THEN the system SHALL produce every page from 1 to `totalPages` regardless of count.
5. IF `totalPages` is `0`, `undefined` or `NaN` THEN the system SHALL produce no entries and render no pager row.
6. The system SHALL never emit two entries with the same `index`.

**Independent test:** a table-driven spec over `getPages(total, current)`.

### S2: Navigation emits one event per move, within bounds (P1)

Clicks, chevrons and keyboard parity drive `clickEvent`.

**Acceptance Criteria**

7. WHEN a page number is activated THEN the system SHALL set `current` to that page and emit `clickEvent` once with `direction` `'next'` when the target is greater than the previous `current`, `'previous'` otherwise, `page` equal to the updated `current`, and `name` equal to `ComponentEventNames.Click`; activating the already-current page SHALL emit nothing.
8. WHEN `next()` runs and `current < last` THEN the system SHALL increment `current` and emit with direction `'next'`; WHEN `current` equals `last` THEN the system SHALL do nothing — the bound compared against is `last` (`totalPages`), never the truncated button array length.
9. WHEN `previous()` runs and `current > 1` THEN the system SHALL decrement `current` and emit with direction `'previous'`; WHEN `current` is 1 THEN the system SHALL do nothing.
10. WHEN the `table` input is bound THEN every emitted navigation SHALL also focus `table.nativeElement`.
11. WHILE a page is current THEN its entry SHALL carry `dcf-active`; at `current === 1` the previous control SHALL carry `dcf-disabled`; at `current === last` the next control SHALL carry `dcf-disabled`.

**Independent test:** a spec clicks through pages and chevrons counting `clickEvent` emissions and asserting payload and classes.

### S3: Bookmark mode pages by cursor (P2)

`bookMarkPagination` hides the number grid and gates forward movement on `nextBookmark`.

**Acceptance Criteria**

12. WHILE `bookMarkPagination` is `true` THEN the system SHALL render the pager row with the `dcf-bookmark-pagination` class, SHALL hide the resume line and the page-number entries, and SHALL keep the previous/next controls.
13. WHILE `bookMarkPagination` is `true` and `nextBookmark` is `'nil'` THEN the previous control SHALL carry `dcf-hidden`; WHEN `nextBookmark` is a non-empty value other than `'nil'` THEN `next()` SHALL increment `current` and emit direction `'next'`; WHEN `nextBookmark` is empty THEN the next control SHALL carry `dcf-disabled` and `next()` SHALL do nothing.
14. WHEN `bookMarkPagination` is `false` THEN the previous control SHALL never carry `dcf-hidden`, regardless of `nextBookmark`.

**Independent test:** a spec toggles `bookMarkPagination`/`nextBookmark` and asserts the row classes and emission behaviour.

### S4: Nav-only mode, resume line and public API (P2)

**Acceptance Criteria**

15. WHEN `totalPages` or `current` changes after the first render THEN the system SHALL re-derive `pages` and `last` in the same change-detection cycle (computed signals, door 3), with no stale render for one tick.
16. WHILE `isDisabled` is `true` (via `disablePages` or `bookMarkPagination`) THEN the system SHALL hide the page-number entries, render the translated `component.pagination.previous`/`component.pagination.next` labels inside the controls with the `dcf-nav`/`dcf-nav-prev`/`dcf-nav-next` classes, and force truncation on.
17. WHILE `bookMarkPagination` is `false` and the row renders THEN the system SHALL render the resume line as the translated `component.pagination.resume` with `{0}` = current and `{1}` = last.
18. The system SHALL register the component through `@Dynamic()` (`NgxRenderingEngine.components('ngx-decaf-pagination')` resolves) and SHALL export `DcfPaginationComponent` from `src/lib/components/index.ts` (hence `public-apis.ts`).

**Independent test:** a spec changes inputs and asserts the re-derived model; the registry and export are asserted directly.

### S5: End-of-task validation (P1)

19. The end-of-task validation chain from `workdocs/ai/project/instructions.md` SHALL pass, excluding the known pre-existing failures (`src/app/app.component.spec.ts` login-layout test, `card.component.spec.ts` row-layout test, `npm run docs` dependency-install problem BUG-21-09-2026-01/02).

**Independent test:** the chain itself, recorded per command in the builder's report.

## Out of scope

| Excluded | Why |
| --- | --- |
| Wiring the pager into `DcfListComponent`'s paginated variant | The list owns its controls today; unifying is a later list change |
| The `table` component itself | Own spec; it consumes door 2 |
| Native `<button>` controls and a full ARIA pattern upgrade | Door 5 — upstream parity; a control restyle is a separate change |
| Tailwind rewrite of the pager styles | Door 4 — the `dcf-*` CSS already exists |
| Server-side page fetching | The component emits navigation intents; repositories own fetching |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| `current` as a two-way model | `current = model<number>(1)` — the component writes it (upstream mutated the field) and callers may two-way bind | Upstream's `navigate`/`next`/`previous` all update `current` in place; a read-only input would break `getCurrent()` semantics | n - user-delegated default |
| `ngOnChanges` removed | Derived state becomes `computed()` (door 3) | Signal inputs are read-only; the computed re-evaluates inside the same CD cycle, which is exactly the race upstream's comment documents around their `await` | n - user-delegated default |
| Effective-disable naming | New derived `isDisabled` signal instead of mutating the `disablePages` input | Upstream's `recompute()` overwrote the input field (`this.disablePages = bookMark \|\| disablePages`); with read-only inputs the merged value needs its own name | n - user-delegated default |
| `component` payload value | `this.name()` falling back to `'PaginationComponent'` (upstream used `this.componentName`) | The base has no `componentName` field; `name` is the local component-name anchor and also resolves the locale | n - user-delegated default |
| Locale anchor | `name` defaults to `'PaginationComponent'` → locale `component.pagination`, where `resume`/`previous`/`next` already exist in both catalogs (verified 2026-09-22) | Same minification-safe pattern as the modal spec | n - user-delegated default |
| Upstream spec is smoke-only | Upstream `pagination.component.spec.ts` contains only `should create`; the ported intent is subsumed by the new comprehensive spec | Decision matrix: the smoke file proves nothing beyond construction | n - user-delegated default |
| Ellipsis classes kept as upstream | Leading `...` gets class `button`, trailing `...` gets class `separator` (upstream's `getPage` defaults) | Behaviour parity; the template styles them through the ported SCSS | n - user-delegated default |
| Story | Port `src/stories/pagination.stories.ts` with plain `Meta`: init, middlePage, lastPage, fewPages, noTruncate, disabledPages, bookmarked (+ its `nextBookmark` variant); `clickEvent` asserted via a template handler; not proof-gated, type-checked by `npm run storybook:build` | Menu/modal precedent | n - user-delegated default |
| Single-page render | `totalPages = 1` renders no pager row (the template gate is `pages().length > 1`), kept from upstream | A single page needs no navigation control; the degradation is intentional and pinned by C5 (review decision, 2026-09-22) | n - review decision |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| screen `ngx-decaf-pagination` | empty state | AC 5 (no pages → no pager row rendered) |
| screen `ngx-decaf-pagination` | loading state | n/a - renders synchronously from inputs |
| screen `ngx-decaf-pagination` | error state | n/a - invalid totals degrade to the empty render (AC 5), nothing throws |
| screen `ngx-decaf-pagination` | disabled state | AC 16 (nav-only mode with translated labels) |
| screen `ngx-decaf-pagination` | density and ordering | AC 1-4 (page order, truncation, padding), AC 17 (resume line) |
| screen `ngx-decaf-pagination` | keyboard access | AC 7/8/9 via door 5 (`keydown.enter` parity on every control) |
| consumer event `clickEvent` | payload and ordering | AC 7 (one emission per accepted move, `IPaginationCustomEvent` shape) |

## Sources

- `for-angular/src/lib/components/pagination/{pagination.component.ts,html,scss,spec}` and `for-angular/src/stories/pagination.stories.ts` - the ported source (upstream read-only).
- `src/lib/shared/interfaces.ts` `IPaginationCustomEvent` - the payload contract this component starts emitting.
- User direction (2026-09-22, modal spec): Ionic stays where upstream uses it — pagination is Ionic-free upstream and stays so.
