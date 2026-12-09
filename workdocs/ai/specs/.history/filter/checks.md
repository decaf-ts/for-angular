# Filter checks

Profile: light
Plan: `workdocs/ai/specs/features/filter/plan.md`

17 checks in 5 slices · 5 one-way doors · 0 open, of which 0 block

Proof convention: every test title starts with its check id followed by a colon (`C1: ...`), so
`--filter` selects exactly one check. `<filter-specs>` stands for
`--include 'src/lib/components/filter/**/*.spec.ts'`. All proofs run through the Angular
unit-test builder (`npx ng test app --no-watch ...`), never `npx vitest` (L-002). Check C8 may
stub `DcfSearchbarComponent` in the TestBed until the searchbar feature lands.

## Checks

### S1 - Three-step builder · ~2 files · ~18 KB · ~6k

**C1** - Focusing the input at step 1 opens the `dcf-active` dropdown listing the resolved model indexes; after committing a step-1 value it lists the six default conditions; at step 3 it offers none (AC 1)
Proof: `npx ng test app --no-watch <filter-specs> --filter "C1:"`

**C2** - Selecting `'name'` sets `lastFilter.index` and advances to step 2; selecting `'Contains'` sets `lastFilter.condition` and advances to step 3; typing `'ab'` + Enter commits `{ index: 'name', condition: 'Contains', value: 'ab' }` into `filterValue`, resets the step to 1 and clears the input (AC 2)
Proof: `npx ng test app --no-watch <filter-specs> --filter "C2:"`

**C3** - Enter with an empty input blurs the input and submits the current filters (AC 3)
Proof: `npx ng test app --no-watch <filter-specs> --filter "C3:"`

**C4** - With `multiple = false`, the first committed filter disables and blurs the input, submits immediately, and further selections are rejected until reset (AC 4)
Proof: `npx ng test app --no-watch <filter-specs> --filter "C4:"`

**C5** - The placeholder shows the translated `component.filter.select` at steps 1–2 and `component.filter.type` at step 3 (AC 5)
Proof: `npx ng test app --no-watch <filter-specs> --filter "C5:"`

### S2 - Submission envelope · ~2 files · ~12 KB · ~4k

**C6** - `submit()` with two committed filters emits `filterEvent` once with `{ query: filterValue, sort: { value: sortValue, direction: sortDirection } }`; with none, `query === undefined` while `sort` still carries value and direction (AC 6, door 2)
Proof: `npx ng test app --no-watch <filter-specs> --filter "C6:"`

**C7** - The embedded `ngx-decaf-searchbar` (or its stub) emitting `'term'` re-emits `searchEvent` with `'term'` unchanged (AC 7, door 3)
Proof: `npx ng test app --no-watch <filter-specs> --filter "C7:"`

**C8** - While no indexes resolve, only the searchbar renders (the builder is `dcf-hidden`); activating the search icon submits; activating the trash icon clears all filters and submits after the reset (AC 4 gate, AC 8; door 3)
Proof: `npx ng test app --no-watch <filter-specs> --filter "C8:"`

### S3 - Suggestions · ~1 file · ~10 KB · ~3k

**C9** - Typing `'con'` narrows the dropdown to options containing `'con'` case-insensitively; typing `'c'` (under 2 chars) restores the full list (AC 9)
Proof: `npx ng test app --no-watch <filter-specs> --filter "C9:"`

**C10** - With no matching option, the `dcf-empty` entry renders the translated `component.filter.no_suggestions`, and activating it restores the full option list (AC 10)
Proof: `npx ng test app --no-watch <filter-specs> --filter "C10:"`

**C11** - Blurring the input closes the dropdown after the two-phase delay (first phase closes, second clears the options), and an option click inside the window still commits (AC 11)
Proof: `npx ng test app --no-watch <filter-specs> --filter "C11:"`

### S4 - Removal, reset and sort · ~2 files · ~14 KB · ~5k

**C12** - With filters `{ value: 'João' }` and `{ value: 'x' }` committed, removing `'joao'` (different accents/case) drops only the first chip, re-enables the input and refocuses on indexes; removing the last remaining filter resets the step to 1 (AC 12)
Proof: `npx ng test app --no-watch <filter-specs> --filter "C12:"`

**C13** - `reset()` clears `filterValue`, options and input, restores step 1, and emits once after the 100 ms timer (fake timers); `reset(false)` emits nothing (AC 13)
Proof: `npx ng test app --no-watch <filter-specs> --filter "C13:"`

**C14** - Changing the sort select to a different value updates `sortValue` and emits; the direction toggle flips `sortDirection` (ASC ↔ DSC) and emits per flip (AC 14)
Proof: `npx ng test app --no-watch <filter-specs> --filter "C14:"`

**C15** - With `disableSort = false` the sort select renders options merged from caller `sortOptions` plus the translated model indexes, `sortValue` defaults to the model pk, and the direction icon is `ti-arrow-up` for ASC / `ti-arrow-down` for DSC; with `disableSort = true` no sort block renders (AC 15, door 4)
Proof: `npx ng test app --no-watch <filter-specs> --filter "C15:"`

### S5 - Registration and validation · ~1 file · ~8 KB · ~2k

**C16** - `NgxRenderingEngine.components('ngx-decaf-filter')` resolves through the `@Dynamic()` registry, and `import * as api from 'src/lib/public-apis'` exposes `DcfFilterComponent` (AC 16, door 1)
Proof: `npx ng test app --no-watch <filter-specs> --filter "C16:"`

**C17** - The end-of-task validation chain passes: `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng lint lib && npx ng test app --no-watch && npm run docs`, excluding the known pre-existing failures (`src/app/app.component.spec.ts` login-layout test, `card.component.spec.ts` row-layout test, `npm run docs` dependency-install problem BUG-21-09-2026-01/02)
Proof: `npx ng test app --no-watch <filter-specs> --filter "C17:"` runs the suite; the chain itself is executed and its per-command results recorded in the builder's report

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| builder steps (3) | step 1 index C1/C2 · step 2 condition C1/C2 · step 3 value commit C2 | - |
| commit triggers (3) | suggestion click C2 · Enter C2/C3 · single-mode auto-submit C4 | - |
| `filterEvent` payload (3) | `query` with filters C6 · `query` undefined C6 · `sort` envelope C6/C14 | - |
| clear paths (3) | value chip C12 · trash icon C8 · `reset()` C13 | - |
| suggestion states (3) | narrowed C9 · full list C9 · no match C10 | - |
| sort controls (4) | field change C14 · direction flip C14 · pk default C15 · disabled C15 | - |
| fallback mode (2) | searchbar-only render C8 · builder hidden C8 | - |
| dropdown lifecycle (2) | open on focus C1 · two-phase close C11 | - |
| registration (2) | `@Dynamic` registry C16 · `public-apis` export C16 | - |
| Landing doors (5) | 1 component identity C16 · 2 query contract C6 · 3 searchbar fallback C7/C8 · 4 index resolution C15 · 5 subscriptions/Ionic C8 (resize-driven breakpoint via the debounced width) and C11 (lifecycle-bound close) | - |

- Claims naming DOM classes or text: C1, C5, C8, C9, C10, C12, C15 — each proof queries the rendered DOM
- Claims naming an emission: C6, C7, C13, C14 — each proof subscribes the output and counts emissions
- No other check claims more than the single case its proof exercises

## Swept

- validation: C2 (step gating and value trim), C4 (single-mode lock), C12 (accent-insensitive match)
- failure modes: C10 (no matching suggestions degrade to the restore entry)
- idempotency: C13 (`reset(false)` emits nothing; reset re-submits once)
- authorization: n/a - no authorization surface
- concurrency: n/a - single synchronous handler chain; one debounced resize subscription
- data lifecycle: n/a - nothing is stored
- dependency failure: C8 (no model/indexes degrades to the searchbar fallback), C7 (searchbar stubbed until the searchbar feature lands)
- state transitions: C2 (step machine), C4 (input lock), C11 (dropdown open/close), C14 (direction flip)
- observability: n/a - the upstream component logs nothing; no logging requirement in this slice

## Out of scope

- Query execution, the table spec, server-side suggestions, Tailwind chips, dropdown keyboard navigation — see plan `Out of scope`.

## Handoff

Under the budget — one builder, no ask:

- S1 ≈ 6k, S2 ≈ 4k, S3 ≈ 3k, S4 ≈ 5k, S5 ≈ 2k proofs + ~15k reading (`wc -c`: upstream filter files ~32 KB, local base/searchbar-contract/i18n excerpts ~35 KB, this spec set ~15 KB) + ~10k writing (component ts/html/scss, spec, story) + ~10k test/validation iterations ≈ ~60k, under the 150k budget — one builder
- Mechanism: one builder (fits, no ask)
- Dependency note: door 3 consumes the searchbar feature. If searchbar is unbuilt when this starts, C7/C8 stub it in the TestBed (recorded in the builder's Boundary); every other slice is unaffected
- Story (not a gate, manual feedback): `src/stories/filter.stories.ts` — default variant plus a model-bound variant; plain `Meta`; type-checked by `npm run storybook:build`
- Boundary: `src/lib/components/filter/**`, `src/lib/components/index.ts` (one export line), `src/stories/filter.stories.ts`. No edits to the base directive, searchbar or engine; `src/app/` untouched
- Known pre-existing failures excluded from gating: `src/app/app.component.spec.ts` login-layout test, `card.component.spec.ts` row-layout test, `npm run docs` dependency-install problem (BUG-21-09-2026-01/02)

Builder execution (2026-09-22):

- Boundary actual: `src/lib/components/filter/{filter.component.ts,filter.component.html,filter.component.scss,filter.component.spec.ts}`, `src/lib/components/index.ts` (one line, `./filter/filter.component` after `empty-state` per the committed file's order), `src/stories/filter.stories.ts`. Nothing else touched; no i18n edits; no git writes.
- Settled mid-build: searchbar landed before the build, so the real `DcfSearchbarComponent` is embedded and C7/C8 drive it (no stub); `npm run docs` excluded from C17 by orchestrator directive (BUG-21-09-2026-01/02) — C17 recorded as chain-minus-docs (tsc spec OK, tsc lib OK, lint OK, full suite 679 passed / 3 known pre-existing failures, flake green alone); spec TestBed adds `provideZoneChangeDetection` (TestBed defaults zoneless, committed plain-field state needs zone CD) and `provideIonicAngular` (ion-select chevron loader throws Invalid URL mid-CD without it); input id made instance-unique (`dcf-filter-field-<uid>`, MIGRATION NOTES 9) after jsdom's id-cache broke scoped queries across fixtures.
- Abandoned: none — no checks skipped, weakened or dropped; no Landing rows added mid-build; all 17 per-check proofs green (one `--filter` run each) plus the full filter suite green in one run.
