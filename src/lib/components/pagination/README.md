# DcfPaginationComponent (`ngx-decaf-pagination`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Page navigation control for lists and tables: numbered page buttons with ellipsis
truncation, a translated "showing X of Y" resume line, previous/next chevrons, and a
bookmark (cursor) mode for paginators that cannot know their total. Extends
`DcfBaseDirective`. Registered via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-pagination
  [totalPages]="10"                    <!-- required -->
  [(current)]="page"                   <!-- model, default 1; advanced on every accepted navigation -->
  [truncatePages]="true"               <!-- ellipsis window for >5 pages -->
  [disablePages]="false"               <!-- nav-only mode: hide numbers, show prev/next labels -->
  [bookMarkPagination]="false"         <!-- cursor mode: no numbers, no resume; gated by nextBookmark -->
  [nextBookmark]="'token-42'"          <!-- non-empty (not 'nil') enables next() in bookmark mode -->
  [table]="tableRef"                   <!-- ElementRef focused after each accepted navigation -->
  [className]="'extra'"
  (clickEvent)="onPage($event)"        <!-- { name: 'click', data: { direction, page }, component } -->
/>
```

Programmatic: `navigate(page)` (null-safe, skips current), `next()`, `previous()`,
`getCurrent()`. `clickEvent` is a narrowed `output<IPaginationCustomEvent>`.

### Behavior contracts

- **Truncation window** (`getPages`): ≤5 pages render all; >5 renders `[1, 2, (…), current,
  (…), total-1, total]` — the leading ellipsis carries class `button`, the trailing one
  `separator`; both survive (dedupe compares class for the shared `null` index). Page
  numbers render zero-padded (`01`). Truncation is forced on while `isDisabled()`
  (`bookMarkPagination || disablePages`).
- **Navigation guards**: `next()` compares against `last()` (= `totalPages`), never the
  truncated button count; `previous()` stays within `1..last()`; `navigate(null)` and
  re-clicking the current page are no-ops. Rejected navigations emit nothing.
- **Accepted navigations** update the `current` model, emit `clickEvent` with
  `{ direction: 'next' | 'previous', page }`, and focus the bound `table` element (keyboard
  users keep their place).
- **Bookmark mode**: numbers + resume hidden; previous control hidden while `nextBookmark`
  is `''`/`'nil'` (no cursor yet — cursors never go backwards); `next()` advances only
  with a non-empty bookmark, even past `totalPages`.
- **Rendering gates**: no pager row for `totalPages <= 1`, `0`/`NaN`; `dcf-active` marks the
  current entry; `dcf-disabled` marks exhausted chevrons; keyboard activation via
  `keydown.enter`/`keydown.space` on every control.
- **i18n**: resume/labels resolve `component.pagination.*` through the `name` anchor
  (default `'PaginationComponent'`).

## Gotchas (do not regress)

- **The ellipsis dedupe must compare class as well as index** — the upstream single-`...`
  behavior (one `null` entry dropped the other) was a defect fixed here; `getPages(10, 5)`
  must yield both ellipses (C2).
- **`next()` must compare against `last()`, not `pages().length`** — the truncated array can
  be as few as 5 entries; comparing against its length silently blocked forward navigation
  past that count (explicitly documented in the source).
- **Input signals are read-only** — the disabled merge lives in the `isDisabled` computed;
  upstream's `recompute()` field-mutation pattern cannot be ported back.
- **The inner container must not carry `[id]="uid"`** — the base host binding already owns
  the id; duplicating it puts two elements on one id.
- **`disablePages` forces truncation on** even when `truncatePages` is false (C16).

## Testing

Spec: `pagination.component.spec.ts` (C1–C19 + theme contracts) — page generation and
padding, truncation windows and edge currents, dedupe, nav guards and emissions, table
focus, active/disabled classes, bookmark mode gating, disablePages nav-only rendering,
same-cycle input re-derivation, engine/public-API registration, and theme slots. Run:

```bash
npm test -- --include="**/pagination.component.spec.ts"
```

Story: `src/lib/components/pagination/pagination.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-pagination [theme]="{ width: 'custom-class' }">…</ngx-decaf-pagination>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
