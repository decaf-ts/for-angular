# Searchbar checks

Profile: light
Plan: `workdocs/ai/specs/features/searchbar/plan.md`

15 checks in 5 slices · 5 one-way doors · 0 open, of which 0 block

Proof convention: every test title starts with its check id followed by a colon (`C1: ...`), so
`--filter` selects exactly one check. `<searchbar-specs>` stands for
`--include 'src/lib/components/searchbar/**/*.spec.ts'`. All proofs run through the Angular
unit-test builder (`npx ng test app --no-watch ...`), never `npx vitest` (L-002).

## Checks

### S1 - Render and pass-through inputs · ~2 files · ~12 KB · ~4k

**C1** - The rendered DOM contains exactly one `ion-searchbar` inside an element carrying `dcf-searchbar-component`, the searchbar itself carries `dcf-searchbar`, and its `placeholder`, `debounce`, `disabled`, `type`, `inputmode`, `enterkeyhint`, `spellcheck` and `autocomplete` equal the bound inputs (AC 1, door 5)
Proof: `npx ng test app --no-watch <searchbar-specs> --filter "C1:"`

**C2** - With `placeholder` not overridden, the rendered placeholder equals the `component.searchbar.search` catalog value (`Search` in the en catalog) (AC 2)
Proof: `npx ng test app --no-watch <searchbar-specs> --filter "C2:"`

**C3** - `showCancelButton = 'always'` forwards `show-cancel-button` and `cancel-button-text` equal to `buttonCancelText`; set `showClearButton`, `clearIcon` and `searchIcon` are forwarded unchanged (AC 3, door 1)
Proof: `npx ng test app --no-watch <searchbar-specs> --filter "C3:"`

### S2 - Search events on both channels · ~2 files · ~14 KB · ~5k

**C4** - Dispatching `ionInput` with `'ab'` emits `searchEvent` exactly once with `'ab'`; dispatching `ionInput` with `'ab'` again emits nothing; the output also drives through `handleChange` (change event) with the same dedupe (AC 4, door 2)
Proof: `npx ng test app --no-watch <searchbar-specs> --filter "C4:"`

**C5** - `ionInput` with an empty string emits `searchEvent` with `undefined` (AC 5)
Proof: `npx ng test app --no-watch <searchbar-specs> --filter "C5:"`

**C6** - Dispatching `ionClear` resets `currentValue` to `undefined` and emits `searchEvent` with `undefined`; a following `ionInput` with the previously cleared value emits again (AC 6)
Proof: `npx ng test app --no-watch <searchbar-specs> --filter "C6:"`

**C7** - With `emitEventToWindow = true`, each accepted emission dispatches exactly one `searchbarEvent` window event whose `detail.value` equals the emitted value; with `emitEventToWindow = false`, no `searchbarEvent` is dispatched (AC 7, door 2)
Proof: `npx ng test app --no-watch <searchbar-specs> --filter "C7:"`

**C8** - Setting the `debounce` input to `250` yields `debounce === 250` forwarded onto the `ion-searchbar` instance property (AC 8)
Proof: `npx ng test app --no-watch <searchbar-specs> --filter "C8:"`

**C9** - A `keyup.enter` on the searchbar input has its default prevented (AC 9)
Proof: `npx ng test app --no-watch <searchbar-specs> --filter "C9:"`

**C10** - With the native element value set to `'term'`, `search()` emits `searchEvent` once with `'term'` (AC 10)
Proof: `npx ng test app --no-watch <searchbar-specs> --filter "C10:"`

### S3 - Placeholder from model indexes and visibility toggle · ~2 files · ~16 KB · ~6k

**C11** - With a fixture model whose `Model.indexes` resolve to `name` and `email` (with `${locale}.name.label` translatable and `email` unlabelled), the rendered placeholder equals the translated `component.searchbar.search_by` with `{0}` = `Name, email` — translated label first, raw index as fallback, joined by `, ` (AC 11, door 3)
Proof: `npx ng test app --no-watch <searchbar-specs> --filter "C11:"`

**C12** - With no `model`, with a model that resolves no indexes, and with an unregistered model name, the placeholder stays the `component.searchbar.search` translation and nothing throws (AC 12, door 3)
Proof: `npx ng test app --no-watch <searchbar-specs> --filter "C12:"`

**C13** - Dispatching `toggleSearchbarVisibility` on `window` flips `isVisible` to `true` and, after 125 ms (fake timers), calls `setFocus()` on the native searchbar; a second dispatch flips `isVisible` back to `false` with no further `setFocus` (AC 13, door 4)
Proof: `npx ng test app --no-watch <searchbar-specs> --filter "C13:"`

### S4 - Registration and public API · ~1 file · ~8 KB · ~2k

**C14** - `NgxRenderingEngine.components('ngx-decaf-searchbar')` resolves through the `@Dynamic()` registry, and `import * as api from 'src/lib/public-apis'` exposes `DcfSearchbarComponent` (AC 14, doors 1 and 5)
Proof: `npx ng test app --no-watch <searchbar-specs> --filter "C14:"`

### S5 - End-of-task validation · 0 files · 0 KB · ~2k

**C15** - The end-of-task validation chain passes: `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng lint lib && npx ng test app --no-watch && npm run docs`, excluding the known pre-existing failures (`src/app/app.component.spec.ts` login-layout test, `card.component.spec.ts` row-layout test, `npm run docs` dependency-install problem BUG-21-09-2026-01/02)
Proof: `npx ng test app --no-watch <searchbar-specs> --filter "C15:"` runs the suite; the chain itself is executed and its per-command results recorded in the builder's report

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| emission sources (4) | `ionInput` C4 · `ionInput` empty C5 · `ionClear` C6 · `search()` C10 | - |
| event channels (2) | `searchEvent` output C4 · `searchbarEvent` window C7 | - |
| dedupe states (3) | same value suppressed C4 · cleared value re-emits C6 · window mirrors accepted values only C7 | - |
| `emitEventToWindow` (2) | true C7 · false C7 | - |
| forwarded input groups (3) | text/behaviour props C1 · cancel/clear/search buttons+icons C3 · `debounce` C8 | - |
| placeholder sources (4) | default translated C2 · model with indexes C11 · model without indexes C12 · unregistered model C12 | - |
| index label resolution (2) | translated label C11 · raw index fallback C11 | - |
| visibility transitions (2) | hidden -> visible + focus C13 · visible -> hidden, no focus C13 | - |
| registration (2) | `@Dynamic` registry C14 · `public-apis` export C14 | - |
| Landing doors (5) | 1 component identity C1 · 2 event contract C4/C7 · 3 indexes resolution C11 · 4 visibility toggle C13 · 5 Ionic input stays C1/C3 | - |

- Claims naming a DOM property or attribute: C1, C3, C8 — each proof reads the rendered `ion-searchbar` instance properties
- Claims naming a window event: C7, C13 — each proof adds a spy listener on `window` before dispatching
- No other check claims more than the single case its proof exercises

## Swept

- validation: C4/C5 (value normalisation), C11 (index label fallback), C12 (unregistered model)
- failure modes: C12 (missing model/indexes degrade to the default placeholder without throwing)
- idempotency: C4 (identical values emit once)
- authorization: n/a - a search input carries no authorization surface
- concurrency: n/a - single synchronous handler chain per event; no shared state beyond `currentValue`
- data lifecycle: n/a - nothing is stored
- dependency failure: C12 (unresolvable model name falls back; `getModelAndRepository` warns and returns `undefined`)
- state transitions: C13 (`isVisible`), C6 (`currentValue` reset)
- observability: n/a - the upstream component logs nothing; no logging requirement in this slice

## Out of scope

- List integration, server-side querying, `queryKeys` behaviour, wrapper markup, Tailwind-only rewrite — see plan `Out of scope`.

## Handoff

Under the budget — one builder, no ask:

- S1 ≈ 4k, S2 ≈ 5k, S3 ≈ 6k, S4 ≈ 2k, S5 ≈ 2k proofs + ~12k reading (`wc -c`: upstream searchbar files ~22 KB, local base/helpers/i18n excerpts ~40 KB, this spec set ~14 KB) + ~10k writing (component ts/html/scss, spec, story) + ~10k test/validation iterations ≈ ~45k, under the 150k budget — one builder
- Mechanism: one builder (fits, no ask)
- Story (not a gate, manual feedback): `src/stories/searchbar.stories.ts` — Default, WithCancelButton, Disabled, WithWrapper; plain `Meta`, no upstream `./setup`/`getComponentMeta`; type-checked by `npm run storybook:build`
- Boundary: `src/lib/components/searchbar/**`, `src/lib/components/index.ts` (one export line), `src/stories/searchbar.stories.ts`. No engine, base-directive or i18n edits; `src/app/` untouched
- Known pre-existing failures excluded from gating: `src/app/app.component.spec.ts` login-layout test, `card.component.spec.ts` row-layout test, `npm run docs` dependency-install problem (BUG-21-09-2026-01/02)

### Builder execution (2026-09-22)

- Boundary (actual): `src/lib/components/searchbar/{searchbar.component.ts,html,scss,spec.ts}`, `src/lib/components/index.ts` (one export line, between `./renderer` and `./toast`), `src/stories/searchbar.stories.ts`, plus the Handoff lines in this file. Engine, base directive, i18n, `src/app/` untouched; no commits made.
- Settled mid-build: `value` narrowing override kept via `as unknown as ModelSignal<unknown>` cast (ModelSignal is invariant in its type parameter; MIGRATION NOTES entry 6); base `component` viewChild redeclared with `{ read: ElementRef }` because the default read on an `ion-searchbar` host yields the Ionic wrapper instance (entry 7); `autocomplete`/`type` coalesced in the template (`?? 'off'`/`?? 'search'`) since Ionic 9 wrapper inputs are non-optional; `placeholder`/`isVisible` are writable models (upstream reassigns them); C11 fixture models drop `@pk()` (installed packages register a primary key as an index, polluting `Model.indexes`) and seed the label under `locale: 'component.searchbar'` set explicitly (runtime constructor names are mangled, so the name-derived locale is not seedable); C15 recorded as chain-minus-docs per orchestrator directive, `npm run docs` not run.
- Abandoned: none - every planned check landed as written; no assertion weakened, skipped or deleted; upstream `mode` input stays commented out and the `isModalChild` re-detect branch stays, both as upstream parity.
