# Model Page + CategoryModel Migration (with fixture and engine cleanup)

## Problem

The repository's only model-driven CRUD demonstration is fake. The Category routes
(`/model/CategoryModel/...`) render `CategoryFixtureModel` through four fixture components
(`CrudFormFixtureComponent`, `CrudFieldFixtureComponent`, `ListFixtureComponent`,
`ListItemFixtureComponent`) and a hand-rolled `FixtureRepository`, hosted by four demo-only
pages under `src/app/engine-demo/`. None of this is the library's product: a consumer of
`@decaf-ts/for-angular` cannot render a CRUD flow for their own decorated model the way the upstream
`for-angular` app does, and the repository has no proof that the unified renderer drives a real
decorated model against a real Decaf repository — only that it drives stand-ins.

The cost is threefold. First, the fixture components claim the production selectors
(`ngx-decaf-crud-form`, `ngx-decaf-crud-field`), which forces every page to pin its components in
its constructor and keeps a registration race alive by design (engine-demo/
`fixture-renderer-registrations.ts`). Second, the engine carries dead and fixture-motivated code
(`resetComponents()` has zero callers; the `hydrate` bubbling comment references fixtures). Third,
every new model page port starts from fixtures instead of a real precedent — the Login port
established the page pattern but stopped short of models with repositories and CRUD persistence.

When this ships, the repository has the real upstream `ModelPage` flow (upstream
`src/app/pages/model/` — the only model page directory there) running the real upstream
`CategoryModel` (upstream `src/app/models/CategoryModel.ts`) over the real Decaf repository chain
(`RamAdapter` + `Repository.forModel`) through the unified renderer, the product-shaped fixtures
are deleted, and the engine's dead code is gone.

## Flow

Reuses the unified renderer pipeline (`DcfRendererComponent` → `NgxRenderingEngine`), the real
production components ported with Login (`DcfCrudFormComponent`, `DcfCrudFieldComponent`,
`DcfLayoutComponent`, form elements), the local repository helpers
(`getModelAndRepository`, `getDbAdapterFlavour`, `provideDecafDbAdapter`), and the installed
`@decaf-ts/core/ram` `RamAdapter` (upstream's own seeding pattern, `src/stories/seed.ts`).

1. App bootstrap → `app.config.ts` (exists) — `provideDecafDbAdapter(RamAdapter)` registers the
   real in-memory adapter; an app-level seed module (new, no door — placement per conventions)
   inserts the two canonical Category records, idempotent per page load.
2. URL `model/:modelName` → `ModelPage` (new, no door — placement per upstream path
   `src/app/pages/model/`) — resolves the model constructor from the route param through
   `Model.get`, resolves the repository via `getModelAndRepository`, derives list positions from
   `@uilistprop` metadata through the list-metadata helper (moved from fixture-rendering.ts into
   `src/lib/components/list/`), renders the list view; item actions navigate or delete.
3. URL `model/:modelName/:operation[/:modelId]` → `ModelPage` (same page) — for READ/UPDATE/DELETE
   fetches the record via `repository.read`, renders the real model through
   `<ngx-decaf-renderer>` (`DcfRendererComponent`, exists) with `{operation, operations, modelId}`
   globals; a missing record renders the 404 empty state (upstream behavior).
4. Form submit → `DcfCrudFormComponent` (exists) validates and dispatches the submit event →
   `ModelPage.handleEvent` applies CREATE/UPDATE/DELETE to the repository, requests toast
   feedback, navigates back to `model/:modelName`.
5. out: rendered list/form states, repository mutations (in-memory, per page load), and the
   browser gate (`browser-gate.mjs`, exists) asserting the same user-observable contract.

Not ported: upstream `ListComponent`/`ListItemComponent` (the list view is page-level UI inside
`ModelPage`, door 1) and upstream `NgxModelPageDirective`/`NgxPageDirective` (the page inlines the
flat-model subset of their behavior, door 2).

## Impact

| Front         | What changes                                                                                                                                                                                                                                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| domain        | new term: `ModelPage` — the model-generic CRUD page resolved from `model/:modelName` routes, lives in `src/app/pages/model/`                                                                                                                                                                                                    |
| domain        | existing term: `CategoryModel` meant "fixture stand-in metadata" (`CategoryFixtureModel`), now means the real upstream model — who branches on it today: the four engine-demo pages, `category-demo.repository.ts`, `fixture-renderer-registrations.ts`, and every fixture spec; all are deleted or re-targeted in this feature |
| domain        | existing term: `listMetadataOf` meant "test-only metadata helper", now means the production list-metadata helper in `src/lib/components/list/` — who branches on it today: `category-list.page.ts` (deleted) and `renderer.category-list-fixture.spec.ts` (retired)                                                             |
| stored data   | nothing to migrate — the repository is in-memory `RamAdapter`, reseeded on every full page load; no persisted rows exist                                                                                                                                                                                                        |
| test corpus   | fixture specs (`renderer.login-fixture.spec.ts`, `renderer.category-form-fixture.spec.ts`, `renderer.category-list-fixture.spec.ts`) retire; their oracle ids re-land on production-component specs (Coverage join in checks.md). Raw test count is expected to shift; the obligation is per-oracle-id coverage, not count      |
| published API | `NgxRenderingEngine.resetComponents()` is removed from the engine barrel surface (user-confirmed cleanup; lib is pre-release 0.0.1, no external consumers)                                                                                                                                                                      |

## Relations

None - no stored-data shape change. `RamAdapter` state is process-local and reseeded per page
load; no schema, no persistence, no migration.

## Surface

Only routes this feature adds or whose signature changes. The four hardcoded demo routes
(`model/CategoryModel`, the create matcher, `model/CategoryModel/read/:id`,
`model/CategoryModel/update/:id`) are replaced by the upstream-shaped parameterized routes.

| Route                                                               | In                      | Out                                                                                                                     | Status       |
| ------------------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------ |
| `GET /model/:modelName`                                             | route param `modelName` | list view: seeded records with item positions from ui-list metadata, CREATE action, per-item read/update/delete actions | `200`, `404` |
| `GET /model/:modelName/create/` (trailing slash tolerated, matcher) | `modelName`             | CREATE form from model metadata: fields per `@uielement`, `id`/`createdAt` hidden, BACK + CREATE actions                | `200`, `404` |
| `GET /model/:modelName/read/:modelId`                               | `modelName`, `modelId`  | READ form: all fields readonly                                                                                          | `200`, `404` |
| `GET /model/:modelName/update/:modelId`                             | `modelName`, `modelId`  | UPDATE form: editable fields prefilled from the record, BACK + UPDATE actions                                           | `200`, `404` |

`404` is the rendered not-found empty state (unknown model or unknown pk), not an HTTP status:
the routes are SPA screens. `/login` is unchanged and is therefore not a Surface row.

The `?empty=true` query contract of the old demo list route is retired: the empty list state is
reached through real deletes (see Assumptions A4).

## Landing

| One-way door                                                                    | Literal shape                                                                                                                                                                                                                                                                                                | Alternative rejected                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| List view rendered at page level, not by a ported list component                | `ModelPage` template renders the list body itself (Tailwind/Ionic markup, item rows built from `list-metadata` positions); no `ListComponent` is registered under `ngx-decaf-list`; the model's `@uilistmodel('ngx-decaf-list-item')` tag stays declared but locally unresolvable until the real list port   | Porting upstream `ListComponent` + `ListItemComponent` (~2100 lines plus `NgxComponentDirective`, `Paginator`, popover/action-sheet dependencies) — rejected because it is a feature-sized port whose Category-used subset is small, and it cannot be honestly gutted without inventing a fake "real" component; the page-level list reverses into a component when that port happens |
| `RamAdapter` becomes the app's registered db flavour                            | `app.config.ts` gains `provideDecafDbAdapter(RamAdapter, {...})`; the canonical seed module inserts records `{id: 1, name: 'First', sets: 'all', ...}` and `{id: 2, name: 'Second', sets: 'month', ...}` at bootstrap; every future model page resolves repositories through `getDbAdapterFlavour()` = `ram` | Keeping a hand-rolled repository (`FixtureRepository` shape) — rejected because it forges the repository contract the feature exists to prove, and upstream's own demo uses the `ram` flavour with the same seeding pattern (`for-angular/src/stories/seed.ts`)                                                                                                                       |
| Product-shaped fixtures are forbidden in `src/lib/components/renderer/testing/` | The testing folder keeps only the neutral instruments (`FixturePlainComponent`, `FixtureReadComponent`, `FixtureNodeComponent`, `FixtureLeafComponent`, `FixtureModel` — `fixture-*` selectors, no production selector claims); any model/component fixture duplicating a production artifact is deleted     | Keeping the CRUD/list/login fixtures as the engine's test instruments — rejected because they duplicate production components under clashing selectors, which is the root cause of the registration-pinning machinery this feature removes                                                                                                                                            |

- Nothing else in this change is hard to reverse: route matchers, page internals, seed values and
  spec placement are all refactor-reversible.

## Criteria

### S1: Real CategoryModel on the real repository chain (P1)

The upstream model renders locally through the unified renderer against a real Decaf repository.

**Acceptance Criteria**

1. WHEN the app bootstraps THEN the system SHALL register a `RamAdapter` under flavour `ram` and
   seed exactly two Category records — `{id: 1, name: 'First', sets: 'all'}` and
   `{id: 2, name: 'Second', sets: 'month'}` — idempotently per page load.
2. WHEN a model name is resolved from the `model/:modelName` route THEN the system SHALL resolve
   the registered `CategoryModel` constructor through `Model.get` and its repository through
   `getModelAndRepository` (flavour from `getDbAdapterFlavour()`), with pk `id` (type Number).
3. The ported `CategoryModel` SHALL carry the upstream metadata verbatim in observable terms:
   `@uimodel('ngx-decaf-crud-form')`, `@uilistmodel('ngx-decaf-list-item', {icon: 'ti-cup'})`,
   `id` (pk, `@hideOn(CREATE)`, `@readonly`, list position `uid`), `name` (required, list
   `title`), `sets` (radio, options `all/fifteen/month/year`, translatable false, default `all`),
   `description` (textarea, list `description`), `createdAt` (`@timestamp([CREATE])`,
   `@hideOn(CREATE)`, list `info`).
4. WHEN a Category field label or placeholder is rendered THEN the system SHALL resolve it through
   the translation strategy using the upstream `category.*` keys, producing the upstream oracle
   strings (`Category name` / `Type the category`, `Category Description` / `Describe the category
(optional)`); the local `en.json`/`pt.json` SHALL carry those keys.
5. The list positions `uid`, `title`, `description`, `info` SHALL be derived from the model's
   `@uilistprop` metadata by the production list-metadata helper exported from
   `src/lib/components/list/` (moved out of the deleted `fixture-rendering.ts`), covered by a
   colocated spec before barrel export.

**Independent test:** seed the adapter in TestBed, render `CategoryModel` through
`DcfRendererComponent` in CREATE, and assert fields/placeholders/defaults; call the list-metadata
helper on `CategoryModel` and assert the position map.

### S2: Real ModelPage on the parameterized routes (P1)

The upstream Model page flow drives list and CRUD operations through the unified renderer.

**Acceptance Criteria**

6. WHEN `model/:modelName` is opened THEN the system SHALL render the list view with the seeded
   records (2 items, positions `uid`/`title`/`description`/`info` from metadata), a CREATE action,
   and per-item read/update/delete actions carrying the item pk.
7. WHILE list data is loading THEN the system SHALL expose a loading state, and it SHALL NOT
   remain stuck after the repository answers.
8. IF the list load rejects THEN the system SHALL render a failure state with the error message
   and exit the loading state.
9. WHEN the list holds no records THEN the system SHALL render the empty state `No data found`.
10. WHEN the CREATE action is activated THEN the system SHALL navigate to
    `model/:modelName/create/` (trailing slash tolerated by the route matcher).
11. WHEN `model/:modelName/create/` is opened THEN the system SHALL render the CREATE form with
    `name`, the `sets` radio defaulting to `all`, `description`, BACK and CREATE actions, and
    SHALL NOT render `id` or `createdAt` (hidden on CREATE).
12. WHEN the user activates an item's read (resp. update) action THEN the system SHALL navigate to
    `model/:modelName/read/:id` (resp. `update/:id`) carrying that record's pk.
13. WHEN `model/:modelName/read/:id` is opened THEN the system SHALL render the record's fields
    readonly; IF the pk matches no record THEN the system SHALL render the 404 empty state
    (upstream `errorMessage` behavior) instead of a form.
14. WHEN `model/:modelName/update/:id` is opened THEN the system SHALL render the form prefilled
    with the stored record.
15. WHEN a valid CREATE (resp. UPDATE) submit is dispatched THEN the system SHALL persist the
    record through the repository (`create` resp. `update`), request success feedback through the
    local toast abstraction, and navigate back to `model/:modelName`.
16. IF the submit is invalid THEN the system SHALL NOT persist and SHALL NOT navigate.
17. WHEN an item's delete action is activated THEN the system SHALL remove that record from the
    repository and the list SHALL reflect the removal without navigation.
18. WHEN the BACK action is activated on an operation route THEN the system SHALL navigate back to
    `model/:modelName`.
19. The ModelPage SHALL render the model through `<ngx-decaf-renderer>` with the model source and
    `{operation, operations, modelId}` globals, SHALL NOT import anything from
    `src/lib/components/renderer/testing/`, and SHALL NOT use the legacy
    `NgxModelPageDirective`/`ModelRendererComponent` pipeline.

**Independent test:** TestBed integration over the routed page with the seeded `RamAdapter`:
drive each route param combination and assert the rendered states and repository effects.

### S3: Fixture removal and engine cleanup with coverage kept (P1)

Product-shaped fixtures die; the engine loses its dead and fixture-motivated code; every existing
oracle id keeps a live proof.

**Acceptance Criteria**

20. The system SHALL delete, with all their references:
    `src/lib/components/renderer/testing/fixture-models.ts` (LoginFixtureModel, LoginFixtureHandler,
    loginHandlerEffects, resetLoginHandlerEffects, CategoryFixtureModel),
    `src/lib/components/renderer/testing/fixture-repository.ts` (FixtureRepository),
    `src/lib/components/renderer/testing/fixture-rendering.ts` (listMetadataOf — logic moved per
    AC 5), and from `fixture-components.ts` the classes `CrudFormFixtureComponent`,
    `CrudFieldFixtureComponent`, `ListFixtureComponent`, `ListItemFixtureComponent`.
21. The system SHALL delete the app demo files `src/app/engine-demo/category-list.page.ts`,
    `category-create.page.ts`, `category-read.page.ts`, `category-update.page.ts`,
    `category-demo.repository.ts`, and `fixture-renderer-registrations.ts`, and SHALL point
    `app.routes.ts` at the parameterized ModelPage routes only.
22. The system SHALL reduce `src/lib/components/renderer/testing/fixture-components.ts` to the
    neutral instruments (`FixturePlainComponent`, `FixtureReadComponent`, `FixtureNodeComponent`,
    `FixtureLeafComponent`, `FixtureModel`), none of which claims a production selector.
23. The system SHALL delete `NgxRenderingEngine.resetComponents()` after verifying zero callers
    repo-wide.
24. The system SHALL reword the engine `hydrate` bubbling comment (NgxRenderingEngine.ts ~line 691) to production terms with no fixture reference.
25. The system SHALL keep `NgxRenderingEngine.registerComponent(name, constructor, override =
false)` unchanged: the override parameter is production-used (LoginPage and the login story
    pin their components under the shared selectors).
26. The system SHALL delete the stale MIGRATION NOTES entry in `src/lib/engine/helpers.ts`
    claiming `provideDecafDbAdapter` is unported, once the builder re-verifies that
    `provideDecafDbAdapter` exists in `src/lib/engine/providers.ts`.
27. The system SHALL keep a live proof for every oracle id proven by the retired fixture specs
    (FORM-01..04, LIST-01..04, RENDER-02/03/06, REV-06, REV-10, REV-11, Blocker-5) in the
    Coverage join of checks.md — re-targeted to production-component integration specs,
    spec-local test instruments, or explicitly retired with its subject (REV-10 only).
28. The system SHALL keep lib engine isolation tests free of `src/app/**` imports: spec-local
    throwaway components or models (defined inside the spec file) stand in where a classic
    `EventEmitter` output or a handler-carrying decorated model is the instrument under test.
29. The system SHALL leave the production components as the unconditional owners of the selectors
    `ngx-decaf-crud-form` and `ngx-decaf-crud-field` (no competing registration), so
    `pinFixtureRendererComponents` has no successor.

**Independent test:** repo-wide import audit greps (no deleted symbol importable), the re-targeted
specs green, and the Coverage join in checks.md accounting for every retired oracle id.

### S4: Browser gate and full regression on real components (P1)

The executable gate proves the same user-observable contract against the real page, model and
repository.

**Acceptance Criteria**

30. The browser gate SHALL keep every existing oracle assertion, re-targeted to the real
    components: login labels/placeholders/values/LOGIN (3 checks unchanged), category list
    populated with 2 items, CREATE route fields with `id`/`createdAt` hidden and radio default
    `all`, BACK to list, READ readonly, UPDATE prefill + persist (`First` → `First v2` visible on
    the list), DELETE removing exactly record `id: 1` (remaining uid `2`), and the empty state
    `No data found`.
31. The gate's empty-state check SHALL reach the empty list through real deletes against the
    seeded repository, not through a query-parameter test hook.
32. WHEN any gate check runs THEN the browser console SHALL record no errors.
33. The full validation chain SHALL pass: `npx tsc -p tsconfig.spec.json --noEmit`,
    `npx tsc -p tsconfig.lib.json --noEmit`, `npx ng lint lib`,
    `npx ng test app --no-watch` (no test skipped or weakened; per-oracle coverage per AC 27),
    `npm run build:lib`, `npm run build:app`, `npm run build:app:prod`,
    `npm run format:check`, `npm run storybook:build`, and
    `node src/app/engine-demo/browser-gate.mjs` (10/10).
34. The system SHALL ship a Storybook story for the production ModelPage under `src/stories/`
    exercising the Category list and form states with the `RamAdapter` seed (upstream `seed.ts`
    pattern), and the storybook build SHALL pass with it.

**Independent test:** run the gate and the validation chain at HEAD.

## Out of scope

| Excluded                                                                                            | Why                                                                                                                                                                                                                                                                                                        |
| --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Porting upstream `ListComponent`/`ListItemComponent`/`NgxComponentDirective`/`Paginator`            | Feature-sized port with its own dependency tree (door 1 records the page-level decision and its reversal path)                                                                                                                                                                                             |
| Porting `NgxModelPageDirective`/`NgxPageDirective` as library engine directives                     | Login precedent (standalone pages); the flat-model subset the page needs is inlined; nested-model transaction recursion (`process`, `getTransactionRepository` relational branch) is deferred until a relational model page is ported — the builder records this limitation in the ModelPage documentation |
| Live repository-observation subscription in the list (fixture `observe` mechanism)                  | Subject of the subscription was the fixture itself; the list re-fetches on route activation, which is what the gate oracle asserts. REV-10 (observer unsubscribe) retires with its subject and revives with the real list port                                                                             |
| Upstream `HeaderComponent`, `CardComponent`, `ContainerComponent`, `EmptyStateComponent` page shell | Login precedent: Tailwind page shell; the 404 state renders as page-level empty-state markup                                                                                                                                                                                                               |
| Delete-confirmation dialog (upstream action-sheet flow)                                             | The established local oracle is single-click delete (current gate); confirmation arrives with the real list port                                                                                                                                                                                           |
| `npm run docs`                                                                                      | Pre-existing better-docs/React conflict, deferred by project decision                                                                                                                                                                                                                                      |
| Real authentication, backend HTTP adapter, persisted storage                                        | Demo remains in-memory; matches upstream's seeded demo shape                                                                                                                                                                                                                                               |
| Modifying upstream, `refs/ui-decorators`, dependency installs, second renderer                      | Repository rules                                                                                                                                                                                                                                                                                           |

## Assumptions

| Assumption                                                  | Chosen default                                                                                                                                                               | Rationale                                                                                                                                                                                                                                                                                               | Confirmed? |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| A1 — ModelPage extends no upstream page directive           | Standalone page inlining the flat-model subset (resolve/refresh/submit/toast/back)                                                                                           | Login precedent (flagged decision there: "Omit legacy NgxPageDirective"); `NgxPageDirective` is unported and drags location/translate/spinner hooks the page does not need                                                                                                                              | n          |
| A2 — List view lives in the page, not a component           | Page-level list body; list-metadata helper is the only lib-side addition                                                                                                     | Door 1; smallest honest implementation while every oracle assertion stays covered. **Confirmed by user (2026-09-21): no list-component port in this migration; the real `ListComponent`/`ListItemComponent` port is deferred to dedicated future work with special attention — `TICKET-21-09-2026-01`** | y          |
| A3 — Delete is single-click                                 | No confirmation step                                                                                                                                                         | Current gate oracle; upstream's confirm flow belongs to the unported list item                                                                                                                                                                                                                          | n          |
| A4 — `?empty=true` retires                                  | Gate reaches the empty state by deleting both seeded records through the UI                                                                                                  | Removes a test hook from production routing; the assertion (empty state text) is unchanged                                                                                                                                                                                                              | n          |
| A5 — CategoryModel needs no upstream-side code changes      | Port verbatim; if the esbuild test transform drops `design:type` metadata the fixture comment flagged, pin display types explicitly and record it in a MIGRATION NOTES block | Fixture evidence (`fixture-models.ts` comment); verify at build, adapt only if the rendered metadata disagrees                                                                                                                                                                                          | n          |
| A6 — Upstream oracle at `http://localhost:8110` may be down | Use the recorded upstream oracle strings (engine REPORT precedent: "oracle unavailable — local checks stand alone")                                                          | Engine remediation hit the same condition; the fixture metadata already mirrors the upstream browser oracle                                                                                                                                                                                             | n          |
| A7 — Test count may decrease                                | Obligation is per-oracle-id coverage (AC 27), not raw count                                                                                                                  | Fixture specs test fixtures; "count must not decrease" was the Login rule for additive work                                                                                                                                                                                                             | n          |
| A8 — Login page constructor pinning stays                   | Keep the `registerComponent(..., true)` calls in LoginPage and the login story                                                                                               | Defense-in-depth with zero cost once fixtures stop claiming the selectors; removing it is a separate cleanup                                                                                                                                                                                            | n          |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface                                          | Decision                                           | Landing                                                                                                  |
| ------------------------------------------------ | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| screen `model/:modelName` (list)                 | populated state                                    | AC 6, AC 1                                                                                               |
| screen `model/:modelName` (list)                 | loading state                                      | AC 7                                                                                                     |
| screen `model/:modelName` (list)                 | error state                                        | AC 8                                                                                                     |
| screen `model/:modelName` (list)                 | empty state                                        | AC 9                                                                                                     |
| screen `model/:modelName` (list)                 | destructive action (delete) confirms               | n/a - single-click delete is the established local oracle (A3); confirmation deferred with the list port |
| screen `model/:modelName/create/`                | empty/default state (radio default, hidden fields) | AC 11                                                                                                    |
| screen `model/:modelName/create/`                | validation-blocked submit                          | AC 16                                                                                                    |
| screen `model/:modelName/read/:modelId`          | readonly state                                     | AC 13                                                                                                    |
| screen `model/:modelName/{read,update}/:modelId` | 404 empty state                                    | AC 13                                                                                                    |
| screen `model/:modelName/update/:modelId`        | prefilled state                                    | AC 14                                                                                                    |
| screen `model/:modelName/{create,update}/*`      | success feedback (toast)                           | AC 15                                                                                                    |
| screen `model/:modelName/{create,update}/*`      | failure feedback                                   | AC 15 (error toast path), AC 16                                                                          |
| all `model/:modelName*` routes                   | unauthorised state                                 | n/a - demo app has no auth gate; login is a mock flow (Login port scope)                                 |
| all `model/:modelName*` routes                   | density and ordering                               | existing - upstream field order and list positions carried by metadata (AC 3, AC 5)                      |
| Storybook `model.page` stories                   | states showcased                                   | AC 34                                                                                                    |

## Sources

- User directive (this feature's prompt): migrate the real Model page + real CategoryModel on the
  unified renderer, with fixture removal (exact set) and engine cleanup (`resetComponents`,
  hydrate comment, `registerComponent` override evaluation).
- Precedent: `workdocs/ai/specs/.history/login-form/prompt.md` + `REPORT.md` — the Login port
  pattern (commits `0bead0f`/`da2ff4b`), fixture boundary, pinning race fix, flagged decisions.
- Upstream ground truth (read-only):
  `for-angular/src/app/pages/model/model.page.{ts,html,scss}`,
  `for-angular/src/app/models/CategoryModel.ts`, `for-angular/src/lib/engine/NgxModelPageDirective.ts`,
  `for-angular/src/app/app.routes.ts`, `for-angular/src/assets/i18n/en.json`,
  `for-angular/src/stories/seed.ts`.
- Local engine context: `workdocs/ai/specs/features/engine/REPORT.md` (oracle ids FORM/LIST/
  RENDER/REV/Blocker), `src/lib/engine/NgxRenderingEngine.ts`, `src/lib/engine/providers.ts`,
  `src/lib/engine/helpers.ts`, `src/lib/components/renderer/**`, `src/app/engine-demo/**`.
