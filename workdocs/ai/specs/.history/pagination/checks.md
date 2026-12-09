# Pagination checks

Profile: light
Plan: `workdocs/ai/specs/features/pagination/plan.md`

19 checks in 5 slices · 5 one-way doors · 0 open, of which 0 block

Proof convention: every test title starts with its check id followed by a colon (`C1: ...`), so
`--filter` selects exactly one check. `<pagination-specs>` stands for
`--include 'src/lib/components/pagination/**/*.spec.ts'`. All proofs run through the Angular
unit-test builder (`npx ng test app --no-watch ...`), never `npx vitest` (L-002).

## Checks

### S1 - Page model · ~2 files · ~14 KB · ~5k

**C1** - `getPages(5)` and `getPages(3)` produce one entry per page from 1 to total, each with `text` zero-padded to two digits (`01`, `02`, …) and `class === 'button'` (AC 1)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C1:"`

**C2** - `getPages(10, 5)` yields indices `[1, 2, null, 5, null, 9, 10]` with texts `[01, 02, ..., 05, ..., 09, 10]`; the leading ellipsis entry has class `button` and the trailing one class `separator` (AC 2)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C2:"`

**C3** - `getPages(10, 1)`, `getPages(10, 2)`, `getPages(10, 9)` and `getPages(10, 10)` produce no ellipsis adjacent to the edge they would belong to: no leading `null` while current is 1 or 2, no trailing `null` while current is 9 or 10 (AC 3)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C3:"`

**C4** - With `truncatePages = false`, `getPages(8)` returns all of `1..8` (AC 4)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C4:"`

**C5** - `getPages(0)`, `getPages(NaN)` and `getPages(undefined)` each return `[]`, and the component renders no pager row for them (AC 5)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C5:"`

**C6** - No produced entry set contains a duplicated `index`, including the ellipsis `null` entries and an overlap between the head pair and the current page (`getPages(6, 2)` keeps a single `2`) (AC 6)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C6:"`

### S2 - Navigation and bounds · ~2 files · ~16 KB · ~5k

**C7** - Clicking page 4 while `current` is 1 emits `clickEvent` exactly once with `{ name: ComponentEventNames.Click, data: { direction: 'next', page: 4 }, component }` and updates `getCurrent()` to 4; clicking the already-current page emits nothing (AC 7, door 2)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C7:"`

**C8** - With `totalPages = 10`, `next()` from page 5 emits direction `'next'` with `page: 6`; from page 10 it emits nothing — and with truncation on (button array length 7 < total 10) `next()` from page 7 still advances, proving the bound is `last` not `pages.length` (AC 8)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C8:"`

**C9** - `previous()` from page 3 emits direction `'previous'` with `page: 2`; from page 1 it emits nothing (AC 9)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C9:"`

**C10** - With `table` bound to an element, any accepted navigation focuses `table.nativeElement`; with `table` unset nothing throws (AC 10)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C10:"`

**C11** - The entry whose `index` equals `current` carries `dcf-active`; at `current === 1` the previous control carries `dcf-disabled`; at `current === last` the next control carries `dcf-disabled` (AC 11)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C11:"`

### S3 - Bookmark mode · ~1 file · ~10 KB · ~3k

**C12** - With `bookMarkPagination = true`, the pager row carries `dcf-bookmark-pagination`, no page-number entries render, and the resume line is absent; the previous/next controls remain (AC 12)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C12:"`

**C13** - In bookmark mode with `nextBookmark = 'nil'` the previous control carries `dcf-hidden`; with a non-empty bookmark value `next()` increments `current` and emits direction `'next'`; with an empty `nextBookmark` the next control carries `dcf-disabled` and `next()` emits nothing (AC 13)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C13:"`

**C14** - With `bookMarkPagination = false` and `nextBookmark = 'nil'`, the previous control does not carry `dcf-hidden` (AC 14)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C14:"`

### S4 - Reactivity, nav-only mode and public API · ~2 files · ~14 KB · ~5k

**C15** - After first render, setting `totalPages` from 3 to 12 and `current` from 1 to 6 re-derives the rendered entries and the resume numbers within the same `detectChanges()` call — no one-tick stale render (AC 15, door 3)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C15:"`

**C16** - With `disablePages = true`, page-number entries are hidden, the controls render the translated `component.pagination.previous`/`component.pagination.next` catalog labels with the `dcf-nav dcf-nav-prev`/`dcf-nav-next` classes, and a 10-page set renders truncated (AC 16, doors 1 and 4)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C16:"`

**C17** - While not in bookmark mode and the row renders, the resume line shows the `component.pagination.resume` catalog value with `{0}` interpolated as the current page and `{1}` as the last page (AC 17, door 1 locale anchor)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C17:"`

**C18** - `NgxRenderingEngine.components('ngx-decaf-pagination')` resolves through the `@Dynamic()` registry, and `import * as api from 'src/lib/public-apis'` exposes `DcfPaginationComponent` (AC 18, door 1)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C18:"`

### S5 - End-of-task validation · 0 files · 0 KB · ~2k

**C19** - The end-of-task validation chain passes: `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng lint lib && npx ng test app --no-watch && npm run docs`, excluding the known pre-existing failures (`src/app/app.component.spec.ts` login-layout test, `card.component.spec.ts` row-layout test, `npm run docs` dependency-install problem BUG-21-09-2026-01/02)
Proof: `npx ng test app --no-watch <pagination-specs> --filter "C19:"` runs the suite; the chain itself is executed and its per-command results recorded in the builder's report

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| page-count shapes (4) | ≤ 5 all pages C1 · > 5 truncated C2 · non-truncated C4 · zero/NaN C5 | - |
| truncation edges (3) | current at start C3 · current at end C3 · current mid-range C2 | - |
| navigation actions (3) | page click C7 · `next()` C8 · `previous()` C9 | - |
| boundary guards (2) | at `last` C8 · at 1 C9 | - |
| event payload fields (3) | direction by comparison C7 · page = updated current C7 · `name` = Click C7 | - |
| duplicate suppression (2) | same page re-click C7 · duplicate index in model C6 | - |
| bookmark states (5) | numbers hidden C12 · resume hidden C12 · `'nil'` hides previous C13 · bookmarked advance C13 · empty bookmark disables next C13 | - |
| nav-only mode (3) | labels translated C16 · nav classes C16 · numbers hidden C16 | - |
| reactivity (2) | `totalPages` change C15 · `current` change C15 | - |
| registration (2) | `@Dynamic` registry C18 · `public-apis` export C18 | - |
| Landing doors (5) | 1 component identity C18 · 2 event contract C7 · 3 computed reactivity C15 · 4 Ionic-free + dcf classes C11/C16 · 5 keyboard/aria parity C7 (keydown.enter activation) and C16 (aria-labelled chevrons) | - |

- Claims naming a DOM class or attribute: C5, C11, C12, C13, C14, C16, C17 — each proof queries the rendered DOM
- Claims naming an emission: C7, C8, C9, C13 — each proof subscribes `clickEvent` and counts emissions
- No other check claims more than the single case its proof exercises

## Swept

- validation: C5 (zero/NaN totals), C2/C3 (truncation bounds), C6 (duplicate indices)
- failure modes: n/a - presentational component; invalid input degrades to the empty render (C5), nothing throws
- idempotency: C7 (navigating to the current page emits nothing)
- authorization: n/a - no authorization surface
- concurrency: n/a - single synchronous handler chain; derived state is pure computed reads
- data lifecycle: n/a - nothing is stored
- dependency failure: C16/C17 (i18n keys resolved from the shipped catalogs; missing translations surface as raw keys via the translate pipeline, no throw)
- state transitions: C8/C9 (current bounds), C11 (active/disabled classes), C12-C14 (bookmark on/off)
- observability: n/a - the upstream component logs nothing; no logging requirement in this slice

## Out of scope

- List integration, the table component itself, native-button restyle, Tailwind rewrite, server-side fetching — see plan `Out of scope`.

## Handoff

Under the budget — one builder, no ask:

- S1 ≈ 5k, S2 ≈ 5k, S3 ≈ 3k, S4 ≈ 5k, S5 ≈ 2k proofs + ~10k reading (`wc -c`: upstream pagination files ~20 KB, local base/interfaces/i18n excerpts ~35 KB, this spec set ~15 KB) + ~10k writing (component ts/html/scss, spec, story) + ~10k test/validation iterations ≈ ~45k, under the 150k budget — one builder
- Mechanism: one builder (fits, no ask)
- Story (not a gate, manual feedback): `src/stories/pagination.stories.ts` — init, middlePage, lastPage, fewPages, noTruncate, disabledPages, bookmarked (+ `nextBookmark` variant); plain `Meta`, no upstream `./setup`/`getComponentMeta`; type-checked by `npm run storybook:build`
- Boundary: `src/lib/components/pagination/**`, `src/lib/components/index.ts` (one export line), `src/stories/pagination.stories.ts`. No engine, base-directive or i18n edits; `src/app/` untouched
- Known pre-existing failures excluded from gating: `src/app/app.component.spec.ts` login-layout test, `card.component.spec.ts` row-layout test, `npm run docs` dependency-install problem (BUG-21-09-2026-01/02)
- Boundary actual: exactly as declared — `src/lib/components/pagination/{pagination.component.ts,html,scss,spec.ts}` (new), one line added to `src/lib/components/index.ts` (alphabetically between the modal lines and `./primitives/badge`; the builder's initial after-`./searchbar` placement was repositioned by the orchestrator to the repo's alphabetical convention; working-tree WIP lines untouched), `src/stories/pagination.stories.ts` (new). No engine/base/i18n/app edits; upstream read-only
- Settled mid-build: `npm run docs` excluded from C19 by orchestrator directive (chain recorded minus docs); C6 read together with C2's double-ellipsis contract — numeric entries dedupe by `index`, the two `null` ellipses dedupe by `class` (recorded in spec header and MIGRATION NOTES 6); useless constructor removed after lint warning (0 errors, 0 warnings gate)
- Abandoned: nothing
