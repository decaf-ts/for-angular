# REPORT — Specification phase, Model Page + CategoryModel migration

Spec-lean artifacts authored for the feature defined in the delegated prompt. No source files
were modified; upstream and `refs/ui-decorators` untouched; nothing committed.

## What was specified

The real upstream Model page flow (`for-angular/src/app/pages/model/` — verified: the only model
page directory upstream, three files) with the real `CategoryModel`
(`for-angular/src/app/models/CategoryModel.ts`) on the unified renderer, plus the fixture removal
and engine cleanup the real model unlocks.

Key findings that shaped the spec (all verified against the code, not assumed):

1. **The real repository chain already exists locally.** `@decaf-ts/core` 0.31.2 exports
   `./ram` (`RamAdapter`), upstream seeds Category through exactly this chain
   (`for-angular/src/stories/seed.ts`), and the local lib already ports `provideDecafDbAdapter`,
   `getDbAdapterFlavour` and `getModelAndRepository`. The spec therefore deletes
   `FixtureRepository` outright and grounds the flow on the real adapter — no repository fixture
   survives. The stale `MIGRATION NOTES` entry in `src/lib/engine/helpers.ts` claiming
   `provideDecafDbAdapter` is unported gets removed (criterion 26).
2. **Upstream's list components are deliberately not ported.** `ListComponent` (1486 lines) +
   `ListItemComponent` (623) drag `NgxComponentDirective`, `Paginator` and action-sheet
   machinery. The list view is specified as page-level UI inside `ModelPage`, with item positions
   still derived from `@uilistprop` metadata (the `listMetadataOf` logic moves from test-only
   `fixture-rendering.ts` into a tested, exported `src/lib/components/list/` helper). Recorded as
   one-way door 1 with the full port as the named, rejected alternative.
3. **The exact fixture set.** Deleted: `fixture-models.ts`, `fixture-repository.ts`,
   `fixture-rendering.ts`, and from `fixture-components.ts` the four product-shaped classes
   (`CrudFormFixtureComponent`, `CrudFieldFixtureComponent`, `ListFixtureComponent`,
   `ListItemFixtureComponent`). Kept, with justification: the five neutral instruments
   (`FixturePlain`, `FixtureRead`, `FixtureNode`, `FixtureLeaf`, `FixtureModel`) — they are the
   only way lib engine isolation tests can exercise non-product component shapes, since lib specs
   must not import `src/app` (door 3). Instruments needing a classic `EventEmitter` or a
   handler-carrying model become spec-local definitions.
4. **`registerComponent(override)` stays.** Production-used by `LoginPage` and the login story
   pinning (criterion 25); `resetComponents()` has zero callers and is deleted; the `hydrate`
   bubbling comment's fixture reference is reworded.
5. **Oracle coverage is re-joined, not trusted.** 14 of the 15 retired oracle ids re-land on
   named proofs (new ModelPage/CategoryModel/seed/list-metadata specs, surviving engine specs
   re-targeted to spec-local instruments, login page suite, browser gate); REV-10 alone retires
   with its subject (the fixture observation subscription) and is documented as such in plan and
   checks. The gate keeps all 10 oracle assertions, retargeted; its empty state is now reached
   through real deletes instead of the `?empty=true` test hook.

Both gates pass: `validate_plan.py` 0 errors / 0 warnings, `validate_checks.py` 0 errors
(34 warnings are the proof-selector heuristic firing on grep/command proofs, which are the
correct proof type for removal and cleanup claims; all unit-check proofs name specific `it()`
titles).

## Decisions flagged for human review (defaults applied, see plan Assumptions)

- A1/A2: ModelPage inlines the flat-model subset of `NgxModelPageDirective` (no directive port);
  list view at page level (no upstream list component port) — both follow the Login precedent;
  the nested-model transaction recursion is explicitly deferred.
- A4: `?empty=true` retired; the gate proves the empty state through the UI.
- A7: raw test count will shift (354 − 20 fixture tests + new specs); the obligation frozen in
  checks is per-oracle-id coverage.

## Artifacts

| File                                                            | Purpose                                                                                                                                                                                               |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `workdocs/ai/specs/features/model-category-migration/plan.md`   | Problem, flow, impact, routes, 3 one-way doors, 34 criteria in 4 slices, assumptions, observable worksheet, sources — the human-reviewable shape                                                      |
| `workdocs/ai/specs/features/model-category-migration/checks.md` | 36 proof-backed checks, the Coverage join (routes, field set, CRUD set, 14 oracle ids, doors, cleanup set, 13 deleted symbols), swept dimensions, handoff arithmetic (76k < 150k budget: one builder) |
| `workdocs/ai/specs/features/model-category-migration/REPORT.md` | This complexity report                                                                                                                                                                                |

## Complexity

- Score: 8
- Justification: 36 checks across 4 slices, 3 one-way doors, and a ~24-file mutation surface
  spanning four subsystems (lib engine, lib renderer/testing, app routes/pages, gate/stories/i18n)
  with the entire fixture-based oracle set re-pointed — but the handoff arithmetic fits one
  builder (~76k of a 150k budget) and there is no stored-data or concurrency impact, so not 9+.

## Batch 1 completion (spec slices 1–2)

Implemented and validated 2026-09-21 on `refs#1_newEngine`. Code commit: **`8c874ef`**
(`refs #1: feat(model-category) — port real CategoryModel, ModelPage on RamAdapter, list-metadata
helper and seed (spec slices 1–2)`); docs: `12ea992`; follow-up: **`3c69671`** — per user
directive, `model.page.spec.ts` now boots the rendering engine explicitly in TestBed by
mirroring the app config's providers: `provideDecafEnvironment(Environment)` (ENV window
contract) + `provideDecafDynamicComponents()` (the local equivalent of upstream's
`ForAngularCommonModule` import side effect: `new NgxRenderingEngine()` + the window LOADED
flag) alongside `provideDecafDbAdapter(RamAdapter)`. Previously the engine existed only through
`NgxRenderingEngine.instance()` lazy booting; it is now deterministic. Re-validated after the
change: 377/377, tsc spec/lib, lint, format:check all green.

### Gates (all foreground, in order)

| Gate                                     | Result                                             |
| ---------------------------------------- | -------------------------------------------------- |
| `npx tsc -p tsconfig.spec.json --noEmit` | OK (0 errors)                                      |
| `npx tsc -p tsconfig.lib.json --noEmit`  | OK (0 errors)                                      |
| `npx ng lint lib`                        | All files pass linting                             |
| `npx ng test app --no-watch`             | **377/377 passed** (56 files; 0 failed, 0 skipped) |
| `npm run format` + `format:check`        | All matched files use Prettier code style          |
| `npm run build:lib`                      | exit 0                                             |
| `npm run build:app`                      | exit 0                                             |
| `npm run build:app:prod`                 | exit 0                                             |

Browser gate (`node src/app/engine-demo/browser-gate.mjs`) is **not** part of this batch
(Batch 2 rewrites it against the real components).

### Root causes fixed (per failing test)

The inherited suite ran 377 tests with 14 failures in `model.page.spec.ts`. Five distinct root
causes, all fixed without deleting, weakening or skipping any assertion:

1. **Constructor identity assertion invalid under decaf-ts reactivity** —
   `resolves the model and its repository from the route model name`: `resolved.model.constructor`
   is a per-instance derived proxy class (`CategoryModel2`), never identical to the base class.
   Fixed to `toBeInstanceOf(CategoryModel)`; the resolver oracle semantics are unchanged.
2. **Spy leakage onto the singleton repository** — `exposes a loading state that does not stick`
   spies `select` on the cached per-model repository; with no `restoreMocks` in the vitest
   config the spy survived into later tests. Added `afterEach(() => vi.restoreAllMocks())`.
3. **Generated pk collides with seeded ids (production bug, flagged)** —
   `persists a valid CREATE submit and navigates back`: `@pk({type: Number})` marks the pk as
   generated, so a CREATE without an id draws `sequence.next()` starting at 1 and conflicts
   with the explicitly seeded ids 1/2 (`ConflictError 409`). Fixed in production
   (`src/app/repositories/seed.ts`): after seeding, the model's pk sequence is advanced past
   the highest seeded id (`syncCategoryPkSequence`), idempotently. This also fixes the real
   app: a UI CREATE after bootstrap would otherwise 409.
4. **Record values dropped when constructing through the per-instance derived class** —
   `renders the UPDATE form prefilled...` (empty input) and READ rendering: the page built
   instances via `resolved.model.constructor` (the per-instance proxy, whose constructor drops
   arguments). Fixed in `ModelPage.resolveState`: construct an empty instance and copy the
   stored record onto it; the CREATE submit path uses `Model.build(data, modelName)` (the
   upstream rebuild pattern), which constructs through the registered class and forwards data.
5. **`repository.update` throws on object-valued properties (production limitation, flagged)** —
   `persists a valid UPDATE submit and the list reflects it`: the update flow re-constructs the
   model, and the esbuild transforms drop property `design:type` metadata, so
   `ModelRegistry.fromModel` throws "No metadata found for property createdAt" for the Date
   property. Fixed in `ModelPage.onRendererEvent`: object-valued (Date) props are normalized to
   ISO strings before `repository.update`; reads render them as text. Recorded as MIGRATION
   NOTES entry 2 in `src/app/models/CategoryModel.ts`, alongside the display-type pins
   (`id` → NUMBER, `name` → TEXT) that fix the renderer under the same dropped-metadata root
   cause (plan A5).

Additionally, per the mid-batch user directive, the spec now seeds ONCE in `beforeAll`
(`seedCategories()`, upstream `stories/seed.ts` precedent) instead of delete-all/re-seed in
`beforeEach`; mutating tests (empty state, CREATE submit, UPDATE submit, item delete) restore
the seeded state in-test (do + undo), and the delete test targets the id-1 record explicitly
rather than by list insertion order. Explicit engine registration of the production
crud-form/crud-field/layout/input/textarea/radio/password components in the spec `beforeEach`
mirrors the page's pins, and the form tests assert the engine-materialized
`ngx-decaf-crud-form`/`ngx-decaf-crud-field` DOM.

### Production changes made (flagged for review)

- `src/app/models/CategoryModel.ts` — pinned display types for `id`/`name`; MIGRATION NOTES
  block documenting the dropped `design:type` root cause and both workarounds (A5).
- `src/app/repositories/seed.ts` — `syncCategoryPkSequence`: advances the pk sequence past the
  seeded ids after seeding (fixes UI CREATE 409).
- `src/app/pages/model/model.page.ts` — READ/UPDATE instances built from empty construction +
  record copy; CREATE submit via `Model.build(data, modelName)`; Date props normalized to ISO
  strings before `repository.update`.

### DECISION FLAGGED FOR REVIEW

1. `DECISION FLAGGED FOR REVIEW: READ readonly asserted as static value view vs readonly/disabled
input attribute — the ported `DcfInputFieldComponent`renders READ as a static, non-editable
value view (no`<input>`is mounted), matching the pre-existing reviewed component design and
the ported upstream behavior. The inherited assertion expected an`input[readonly|disabled]`,
which the real components never render; it was adapted to assert the same oracle
("READ form renders readonly"): form materialized through the engine, no editable
input/textarea inside the field, stored value displayed. Batch 2's browser gate must
re-target its `isDisabled()` READ oracle to the same static view.
2. `DECISION FLAGGED FOR REVIEW: seed-once in beforeAll vs per-test reset — user directive
   (2026-09-21) replaced the inherited delete-all/re-seed per test; mutating tests restore state
   via do/undo instead.
3. `DECISION FLAGGED FOR REVIEW: Date persisted as ISO string on UPDATE vs Date-typed storage —
imposed by the dropped `design:type` metadata under the esbuild transforms; observable output
   (displayed text) is unchanged; documented in MIGRATION NOTES and reversible if the metadata
   gap is ever closed.

### Not covered in this batch

- Slices 3–4: fixture removal/engine cleanup, browser gate rewrite, Storybook story
  (`TICKET-21-09-2026-01` records the future real list-component port).
- Uncommitted foreign WIP left in the tree deliberately: `README.md` +
  `src/environments/environment.ts` (`env: 'localhost'` → `'production'`, not authored in this
  batch — verify intent before committing), plus gitignored batch runtime artifacts.

## Completion (spec slices 3–4)

Implemented and validated 2026-09-21 on `refs#1_newEngine`, autonomous overnight run. The
repository now runs the REAL ModelPage + CategoryModel flow end to end: every fixture under
`src/lib/components/renderer/testing/` and every demo fixture page is gone, the engine carries
no dead or fixture-motivated code, page-level behavior is proven by the Playwright browser gate
(user policy 2026-09-21: page TestBed specs banned — `model.page.spec.ts` retired, not ported),
and the full validation chain plus the browser gate are green at HEAD.

### Gates (all foreground, in order, at final state)

| Gate                                        | Result                                                                                                                                                                                      |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npx tsc -p tsconfig.spec.json --noEmit`    | OK (0 errors)                                                                                                                                                                               |
| `npx tsc -p tsconfig.lib.json --noEmit`     | OK (0 errors)                                                                                                                                                                               |
| `npx ng lint lib`                           | All files pass linting                                                                                                                                                                      |
| `npx ng test app --no-watch`                | 0 failed, 0 skipped — 340/340 in 52 files for this spec's surface (358/358 in 53 files on the shared tree, the +18 being a parallel run's `list.directive.spec.ts`, unrelated to this spec) |
| `npm run format` + `format:check`           | All matched files use Prettier code style                                                                                                                                                   |
| `npm run build:lib`                         | exit 0                                                                                                                                                                                      |
| `npm run build:app`                         | exit 0                                                                                                                                                                                      |
| `npm run build:app:prod`                    | exit 0                                                                                                                                                                                      |
| `npm run storybook:build`                   | exit 0 (includes the new `model.page.stories.ts`)                                                                                                                                           |
| `node src/app/engine-demo/browser-gate.mjs` | **13/13 PASS, exit 0**, every check ends in `assertCleanConsole` (zero console errors)                                                                                                      |

### Test-count accounting (A7, C36)

372 (55 files) after the TestEngine centralization commit `c37dfe8`
→ 355 (53 files) after Slice 3 (−4 `renderer.category-form-fixture.spec.ts`, −13
`renderer.category-list-fixture.spec.ts`)
→ 340 (52 files) after Slice 4 (−16 retired `model.page.spec.ts` TestBed page tests, +1
resolver test moved to `CategoryModel.spec.ts`). Every dropped test is mapped per oracle id
below; no engine/lib unit coverage was lost — the engine and renderer isolation suites survive
on the neutral instruments plus spec-local instruments.

### Oracle-id → proof mapping (removed page tests and retired fixture specs)

| Removed proof (test)                                            | Oracle ids                                               | New proof                                                                                                                                                                                                                                                                   |
| --------------------------------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `model.page.spec.ts` 'resolves the model and its repository...' | C2                                                       | `CategoryModel.spec.ts` 'resolves through getModelAndRepository with pk id' (model-level unit, vitest)                                                                                                                                                                      |
| 'renders the seeded records with metadata positions...'         | C6, LIST-02                                              | gate 'model list shows the seeded records with metadata positions and actions'                                                                                                                                                                                              |
| 'exposes a loading state that does not stick'                   | C7                                                       | PARTIAL: every gated list check proves loading exits; transient-indicator half retired (see DECISION FLAGGED 1)                                                                                                                                                             |
| 'renders the failure state when the list load rejects'          | C8, LIST-03                                              | RETIRED — fault injection not UI-reachable (see DECISION FLAGGED 1); revives with the real list port                                                                                                                                                                        |
| 'renders the No data found empty state'                         | C9, LIST-01                                              | gate 'empty state shows "No data found" after deleting every record through the UI'                                                                                                                                                                                         |
| 'navigates to the create route...'                              | C10, LIST-01                                             | gate CREATE-route + BACK checks (click the list CREATE action)                                                                                                                                                                                                              |
| 'renders the CREATE form with hidden id and createdAt...'       | C11, FORM-03                                             | gate 'CREATE route renders fields, hides id/createdAt and defaults the radio to all'                                                                                                                                                                                        |
| 'navigates item read and update actions carrying the item pk'   | C12, Blocker-5                                           | gate READ/UPDATE navigation checks (URLs `read/1`, `update/1`)                                                                                                                                                                                                              |
| 'renders the READ form readonly'                                | C13, FORM-04                                             | gate 'item READ action navigates to the readonly record route' (static value view)                                                                                                                                                                                          |
| 'renders the 404 empty state for an unknown pk or model name'   | C14                                                      | gate 'unknown record route renders the 404 empty state'                                                                                                                                                                                                                     |
| 'renders the UPDATE form prefilled...'                          | C15                                                      | gate UPDATE check (input value `First`)                                                                                                                                                                                                                                     |
| 'persists a valid CREATE submit and navigates back'             | C16, LIST-04                                             | gate 'valid CREATE submit persists a new record and returns to the list'                                                                                                                                                                                                    |
| 'blocks persistence and navigation on an invalid submit'        | C16                                                      | gate 'empty CREATE submit is blocked by validation'                                                                                                                                                                                                                         |
| 'persists a valid UPDATE submit and the list reflects it'       | C17, LIST-04                                             | gate UPDATE check (list shows `First v2`)                                                                                                                                                                                                                                   |
| 'removes exactly the targeted record on item delete'            | C18, LIST-04                                             | gate 'item DELETE action removes exactly the targeted record' (remaining uid `2`)                                                                                                                                                                                           |
| 'navigates back to the list route on BACK'                      | C19                                                      | gate 'BACK from CREATE returns to the list'                                                                                                                                                                                                                                 |
| `renderer.category-form-fixture.spec.ts` (4 tests)              | FORM-03 + back-emission                                  | gate CREATE + BACK checks; back-emission contract subsumed by the page's back navigation                                                                                                                                                                                    |
| `renderer.category-list-fixture.spec.ts` (13 tests)             | LIST-01..04, RENDER-02/03/06, FORM-04, Blocker-5, REV-10 | LIST + FORM + Blocker-5 → gate (above); RENDER-02/03/06 + REV-06 → `NgxRenderingEngine.spec.ts` / `renderer.component.spec.ts` surviving on neutral + spec-local instruments; LIST-03 → retired (DECISION FLAGGED 1); REV-10 → retired with its subject (plan Out of scope) |

REV-10 remains the single oracle with no proof by design (its subject — the fixture observation
subscription — is deleted with the fixture; it revives with the real list component port,
`TICKET-21-09-2026-01`).

### Production changes made in slices 3–4 (flagged for review)

- `src/app/pages/model/model.page.scss` — `ion-content { display: block; height: 100vh; }`:
  without the Ionic global stylesheets (deliberate Tailwind-first architecture, commit
  `a28af7c`), the page's ion-content had zero height and its painted children failed pointer
  hit-testing — every click on the page was swallowed. The gate's first run exposed it
  (8 timeouts, `ion-router-outlet intercepts pointer events`); fix verified live and by the gate.
- `src/app/app.config.ts` — bundled i18n loader (`BundledI18nLoader` over `en.json`/`pt.json`,
  `lang: 'en'`, `fallbackLang: 'en'`): the app previously never loaded any catalog, so the
  Category fields rendered raw keys (`category.name.placeholder`) instead of the upstream oracle
  strings that AC 4 mandates for rendered output. Login was unaffected (literal placeholders).
- `src/lib/components/crud-form/crud-form.component.html` — removed the `(click)="submit()"`
  binding from the submit `ion-button` (the `type="submit"` + `(ngSubmit)` path remains): the
  double binding fired `submit()` twice per click, and the gate caught the real-browser effect —
  ONE CREATE click persisted TWO records (`Third`/`Third`). Pre-existing production defect,
  invisible while only fixture forms exercised submits; TestBed coverage was unaffected because
  it dispatched submit events programmatically.
- `src/app/engine-demo/browser-gate.mjs` — dev-server teardown now kills the whole spawned
  process group (`detached: true` + `process.kill(-pid)`): `npx ng serve` grandchildren
  previously survived the gate and held port 4300, breaking subsequent runs.

### DECISION FLAGGED FOR REVIEW

1. `DECISION FLAGGED FOR REVIEW: retire the loading/failure fault-injection oracles (C7 half,
C8/LIST-03) vs keep a minimal page TestBed — the 2026-09-21 user policy bans page TestBed
specs, and the in-memory RamAdapter has no UI-reachable failure mode, so no browser gate
check can reach those states; the direct assertions retired with `model.page.spec.ts`.
Partial proof kept: every gated list check proves loading exits. Coverage revives with the
real list component port (same rule as REV-10).`
2. `DECISION FLAGGED FOR REVIEW: gate BACK oracle clicks the page's form-back-button vs the
form's internal back button — the internal back button runs location.back() under
allowClear:false (history-dependent, non-deterministic on a fresh gate load); the page
button is the deterministic navigateByUrl contract C19 proves.`
3. `DECISION FLAGGED FOR REVIEW: fixed the DcfCrudFormComponent double-submit binding (lib
production code) vs gate-only workaround — a real user click created two records, breaking
AC 15/16's observable contract; removing the redundant (click) binding keeps the standard
ngSubmit path. Flagged because it is a lib component change beyond the literal kill list.`
4. `DECISION FLAGGED FOR REVIEW: wired the bundled i18n loader into app.config vs asserting raw
keys in the gate — AC 4 mandates the rendered UI resolves the upstream oracle strings;
without a loader the app rendered raw keys everywhere.`
5. `DECISION FLAGGED FOR REVIEW: gate grew from the planned 10 to 13 checks — the extra checks
(404 empty state, blocked CREATE, valid CREATE) prove retired page oracles (C14, C16) that
would otherwise have lost their proof with model.page.spec.ts.`
6. `DECISION FLAGGED FOR REVIEW: C2 resolver oracle moved to CategoryModel.spec.ts vs retiring
it — resolver resolution is model/engine-level, not page behavior, so it stays in vitest
under the page-TestBed ban.`

### Parallel-run conflict note

A parallel agent worked in the same tree on the real list-component port
(`src/lib/directives/list.directive.ts` + spec, `src/lib/directives/index.ts`). Its intermediate
state twice broke `ng serve` compilation and delayed the browser-gate runs; its 18 new tests
landed green before the final chain. None of its files are staged in this spec's commits; no
file was edited by both runs.

### Archive

Per user directive (2026-09-21), with every gate green the spec folder is archived in the final
commit: `workdocs/ai/specs/features/model-category-migration` →
`workdocs/ai/specs/.history/model-category-migration`.
