# Part 2 report — renderer operation-from-globals + single props precedence + `provideDecafDbAdapter` providers

Date: 2026-09-28. Status: implemented + live-validated, uncommitted. Contract:
`analisys.md` §2 D1–D4 + §3 part-2 scope (the referenced `analisys.md`
does not exist; `analisys.md` is the file carrying D1–D4 — same decisions, followed). Continues
on the part-1 tree. Part 1 live validation (§5 of `analisys.md`) confirmed before starting.

## Files changed and how

### Renderer — D2 + D3 (`src/lib/components/renderer/renderer.component.ts`)

- **D2** — `renderTree` now resolves `operation = sources.operation ?? globals.operation`
  BEFORE choosing the source; the resolved operation is used both for the `useComponentSource`
  decision and as the request `operation`. Explicit `[operation]` wins. (The engine already
  fell back to `globals.operation`; the renderer's source choice did not.)
- **D3** — one merge: `context = { ...globals, ...props }` normalized once. Component sources
  get `context` as root props (engine still merges globals+source.props — result identical);
  model sources get `context` as the request `globals`, for EVERY model source including a lone
  `model` (which previously dropped `props`). The part-1 special case (props merged only when
  `component` was also present) removed. Resulting precedence everywhere:
  **decorator props < globals < props** (verified by spec; `@uihandlers` still applied last by
  `toFieldDefinition`, so `globals.handlers` never reaches the form root).
- **D4** — `ignoreOperation` still never influences the component-vs-model choice (unchanged
  from part 1, now asserted).
- `operation` input JSDoc updated (globals fallback documented).

### Page — `src/app/pages/alfred/category.page.html`

- `[operation]="currentOperation()"` dropped. `globals()` carries `operation` on CRUD views
  (`formGlobals`) and none on the list (`listProps`) — the D2 fallback alone now drives the
  branch. Template is exactly the `analisys.md` §2 target.

### `provideDecafDbAdapter` → `EnvironmentProviders` (`src/lib/engine/providers.ts`)

- Body wrapped in `makeEnvironmentProviders([...])`; return type `(Provider | EnvironmentProviders)[]`
  → `EnvironmentProviders`. Call-time adapter instantiation and the "already registered" →
  `Adapter.current` reuse untouched; window flavour token still set before bootstrap consumers.
- JSDoc notes the upstream divergence (upstream `provideDbAdapter` returns a plain array).
- Unused `Provider` import removed.
- Callers updated (spreads dropped):
  - `src/app/app.config.ts` (only the `provideDecafDbAdapter` spread; the pre-existing
    `provideDecafPageTransition()` line left untouched as instructed),
  - `src/tests/TestEngine.ts` (`providers.push(provideDecafDbAdapter(...))`),
  - `src/stories/{model-builder.page,renderer,list,model.page}.stories.ts` (4× `applicationConfig`
    providers).

### Specs + README

- `renderer.component.spec.ts` — 4 new cases: dual source with operation only in `globals` →
  model branch (session model + operation delivered); dual source, `globals` without operation →
  component branch; explicit `[operation]` beats a different `globals.operation` (READ wins over
  UPDATE, delivered); lone `model` receives `props` at the model root and props beat globals on
  the same key. Existing single-source cases untouched and green (lone component wins;
  definition branch untouched — no spec change needed, suite proves it).
- `providers.spec.ts` — both call sites wrapped in `[...]`; the "duplicate registration" test
  now asserts through `TestBed.inject(DB_ADAPTER_PROVIDER_TOKEN)` (an `EnvironmentProviders` is
  opaque — `toContainEqual` on the provider object no longer applies).
- `README.md` (renderer folder) — D2/D3 documented in Behavior contracts + Testing section.
- `decaf-angular-renderer` SKILL deliberately NOT edited (orchestrator consolidates it).

## Gates (foreground)

- `npx ng test app --watch=false` — **1283/1283 passed** (100 files; +4 from part 1's 1279 are
  the new renderer cases). No pre-existing failures.
- `npx ng lint lib` — all files pass. `npx tsc` spec/lib/app `--noEmit` — zero errors.
- Bundle freshness (L-046/L-083): dev server restarted via `npm start` after `rm -rf .angular/cache`
  (the running server predated the edits); served `category.page-*.js` chunk confirmed to carry
  the NEW template (no `[operation]` binding) before testing.

## Live CRUD on /Categories (L-079, playwright-cli 0.1.22; storage cleared before the run)

Storage cleared (localStorage+sessionStorage) → reload → fresh `SessionRamAdapter` seed.

| Scenario | Result | Proof |
| --- | --- | --- |
| List | PASS | items + title + Create button; `part2-01-list.png` |
| Create | PASS | click Create → `/Categories/create/` renders the crud FORM (not the list) via operation-from-globals; submit → toast path, redirect to `/Categories`, new row. `part2-02/03` |
| Update | PASS | row Edit → `/Categories/update/3` hydrated ("Part Two Record"); HARD reload keeps values; submit → redirect + updated row text. `part2-04/05` |
| Read | PASS | `/Categories/read/3` renders "Category.read" with the value as readonly text. `part2-06` |
| Delete | PASS | row trash → `/Categories/delete/3` confirmation; its **Delete** button → toast probe `document.querySelector('[role=status]')` = **true** (L-081), redirect, row gone (0 snapshot hits). `part2-07` |
| Back/forward | PASS | back → `/Categories/delete/3`, forward → `/Categories` |
| Console | 1 recurring error | pre-existing `<ion-refresher> must be used inside ion-content.` (known part-1 finding, out of scope) |

Test record deleted; no leftover data. Screenshots `part2-*.png` at repo root.

## Non-regression table (usage → branch before / after)

All `<ngx-decaf-renderer>` usages grepped in `src`; none changes branch.

| Usage | Inputs | Before | After |
| --- | --- | --- | --- |
| `category.page.html` | component + model + globals (no `[operation]` now) | dual via explicit `[operation]` | dual via `globals.operation` — same branches (list / model) |
| `model.page.html` | model + `[operation]` + globals | model | model (explicit op wins, identical) |
| `login.page.html` | model + globals + `[operation]` | model | model |
| `model-builder.component.html` | model + `[operation]` + globals `{operation}` | model | model (explicit == globals value) |
| `builder-dashboard.component.html` | model + `[operation]` | model | model |
| `modal.component.html` (model) | model + globals, no `[operation]` | model (engine read `globals.operation` itself) | model (renderer now resolves the same value first — same request) |
| `modal.component.html` (tag) | component + props | component | component |
| `list.component.html` | component + props | component | component (`context` = props when no globals) |
| `layout.component.html` | definition + session | definition | definition (branch untouched) |
| `renderer.stories.ts` (5 templates) | single component / single model | unchanged | unchanged |

## Findings outside part-2 scope (spec-linked, recorded here)

1. **List row BODY click navigates to `/{route}/{operations()[0]}/{uid}`** — with the page's
   `listProps.operations` = `[CREATE, READ, UPDATE, DELETE]`, a row click goes to
   `/Categories/create/<id>` (empty form) instead of an update/read view (`list-item.component.html:14`
   uses `operations()[0]`). Pre-existing list behavior, NOT introduced by part 2 (part-1
   validation used the row's Edit/Delete buttons; so did this run). Suggested direction: default
   the row-body action to UPDATE (or READ) rather than `operations()[0]`, or gate it like the
   create link. Needs a decision from the user/orchestrator.
2. `<ion-refresher>` console error on every list render — carried over from part 1 (category
   page renders the list outside `ion-content`).
3. Titles show raw i18n keys (`Category.title`) — carried over from part 1.
4. Transient interference during the live run: a parallel session's `src/lib/uiroutes/` edit
   briefly broke the shared dev-server build (vite overlay, TS2304 `DecafRoute`). Cleared on its
   own; this task never touched `uiroutes/`.

## Flagged decisions

- `DECISION FLAGGED FOR REVIEW: providers.spec "duplicate registration" test now asserts via TestBed.inject instead of inspecting the returned provider object vs asserting toContainEqual on the return value — an EnvironmentProviders instance is opaque, so the old assertion is impossible; the DI-level assertion proves the same reuse contract through the public path.`
- `DECISION FLAGGED FOR REVIEW: component sources receive context as props while request globals stay the raw globals (engine re-merges them) vs passing context as both — same resulting props object, chose the shape that keeps the engine's own globals→props merge observable and avoids double-merging semantics in the renderer.`
- No decision was needed on D2/D3 themselves — `analisys.md` fixed both.

## Difficulties

- The referenced contract file `analisys.md` does not exist under
  `.specs/features/engine/`; `analisys.md` in that folder carries the same D1–D4 decisions and
  part-2 scope and was used as the contract.
- playwright-cli was not installed globally (`npm install -g @playwright/cli@latest`, 0.1.22).
- The parallel `uiroutes` session broke the shared dev server mid-run (finding 4); waited for a
  clean rebuild and reloaded before continuing.
