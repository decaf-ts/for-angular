# Model directive port (upstream NgxModelPageDirective)

## Problem

`src/app/pages/model/model.page.ts` reimplements CRUD-page orchestration (repository resolution,
read-by-id, create/update/delete dispatch, submit-event routing) as ad-hoc component code instead
of extending a reusable directive, unlike every other CRUD surface in this library (list, form,
form-field all extend a ported directive). Two symptoms already on record trace back to this gap:

- `BUG-22-09-2026-08`'s `mergeFormData` workaround exists because `model.page.ts` diffs a
  separately-`read()` record against raw submitted form data with a hand-written deep merge,
  instead of using upstream's `process()`/`transactionBegin()` pipeline, which resolves the full
  nested model tree from the submitted event data directly (`NgxModelPageDirective.ts:280-342`,
  `:355-420`). The merge is a symptom of missing orchestration, not a bug in the merge logic
  itself.
- Every future CRUD-page consumer of this library re-derives the same repository-resolution and
  transaction logic `model.page.ts` already duplicates, instead of inheriting it once.

Upstream splits this into `NgxPageDirective` (menu/title/router-hook concerns) and
`NgxModelPageDirective` (CRUD orchestration, extends the former). Per user direction
(2026-09-22), `NgxPageDirective` is explicitly out of scope for this port — this repo's menu
(`DcfMenuComponent`) and page shell already work without it, and porting it can be revisited later
if a concrete need surfaces. Only the CRUD-orchestration half is in scope, renamed to
`DcfModelDirective` (no "Page" in the name, since the page-level directive it upstream extends is
not being ported).

## Flow

Reuses `DcfRepositoryDirective` entirely — `DcfModelDirective` extends it directly rather than
duplicating `transactionBegin`/`transactionEnd`/`getModelConstrutor`/`getModelProperties`/
`getModelPropertyType`/`parsePkValue`/`getModelPkType`/the `repository` getter/`modelId`/
`modelName`/`pk`/`pkType`/`operation` signals, all of which already exist there
(`src/lib/directives/repository.directive.ts:164-278,373-470,660-767`). This mirrors the existing
sibling pattern: `DcfListDirective` already extends `DcfRepositoryDirective` directly with no
`DcfBaseDirective` in between (`src/lib/directives/list.directive.ts:110`).

1. Route resolves `modelName`/`operation`/`modelId` -> `ModelPage` (exists, will change) sets them
   on the directive's existing `modelId`/`modelName`/`operation` signals.
2. `DcfModelDirective` (door 1) — `refresh()`/`handleRead()` resolve the repository from
   `modelName` (via `DcfRepositoryDirective.repository`, already auto-resolving) and load the
   record for READ/UPDATE/DELETE, building the full model instance.
3. Renderer submit event -> `handleEvent()` (door 1) routes `ComponentEventNames.Submit` to
   `submit()`, which resolves the transaction repository, runs `transactionBegin`/
   `transactionEnd` (existing), dispatches CREATE/UPDATE/DELETE, and returns
   `IModelComponentSubmitEvent` (existing type, `src/lib/shared/interfaces.ts:417`).
4. out: `ModelPage` (exists, will change) drops its own repository-resolution, `handleRead`,
   `mergeFormData`, and submit-dispatch code, keeping only routing (`router`/`ActivatedRoute`),
   list-mode rendering, and toast/navigation side effects — none of which the directive owns.

## Impact

| Front               | What changes                                                                                                                                                                                                                                          |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| domain              | new term: `DcfModelDirective` — CRUD-page orchestration directive (repository resolution, read-by-id, submit dispatch), lives in `src/lib/directives/model.directive.ts`                                                                              |
| domain              | `ModelPage` narrows from "owns CRUD orchestration" to "owns routing + rendering", extending `DcfModelDirective` for the orchestration it currently hand-rolls                                                                                         |
| existing workaround | `mergeFormData` (`model.page.ts`, BUG-22-09-2026-08) becomes dead code once `submit()`'s `process()`/`transactionBegin()` pipeline resolves the full model tree from event data directly; removed in the same change, not left alongside the new path |
| stored data         | nothing to migrate — no schema or persisted-shape change                                                                                                                                                                                              |

**SessionRamAdapter claim, resolved:** porting `DcfModelDirective` does **not** remove the need
for the `$date` tagging fix in `SessionRamAdapter.ts` (commit `048f8c7`). Reasoning: `SessionRamAdapter`
is a local-only addition with no upstream counterpart — it write-through-persists RAM storage to
`localStorage` via `JSON.stringify`/`JSON.parse` inside `persistToStorage()`/`getClient()`, a
concern entirely internal to that adapter and orthogonal to which component or directive calls
`repository.create()`/`update()`. The bug fixed there (a record's own `toJSON` pre-empting the
date-tagging replacer) reproduces regardless of whether `model.page.ts` or a ported
`DcfModelDirective` drives the CRUD call — verified by a regression unit test using a record with
its own `toJSON` (`SessionRamAdapter.spec.ts`), independent of any page-level architecture. What
this port _does_ likely retire is a **different** workaround on the same bug report thread
(`mergeFormData`), which is a real and separate improvement, not the same fix restated.

## Relations

`None - no stored-data shape change`

## Surface

`None - internal library directive, not a route or API other code outside this repo consumes`

## Landing

| One-way door                                                                                                                             | Literal shape                                                                                                                                                                                                                                          | Alternative rejected                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DcfModelDirective extends DcfRepositoryDirective<M>`, not `DcfBaseDirective`                                                            | `export abstract class DcfModelDirective<M extends Model> extends DcfRepositoryDirective<M>`                                                                                                                                                           | Extending `DcfBaseDirective` instead: rejected because `DcfBaseDirective` and `DcfRepositoryDirective` are siblings here (both extend `LoggedClass` directly, not each other — a local architecture divergence from upstream's linear `NgxRepositoryDirective -> NgxComponentDirective` chain), so extending `DcfBaseDirective` would require duplicating `transactionBegin`/`transactionEnd`/`getModelConstrutor`/`parsePkValue`/the `repository` getter that already live in `DcfRepositoryDirective` — the exact redundancy `instructions.md`'s shared-symbol-reuse convention forbids. The two things `DcfBaseDirective` would have given for free — `translate()` and `router`/`route` — are each needed in exactly one place (`submit()`'s status message, `ModelPage`'s own navigation) and are cheaper as a direct `inject(TranslateService)` in the new directive than as an inherited apparatus that duplicates transaction logic to get. |
| `ModelPage` keeps owning `Router`/`ActivatedRoute` and navigation itself, rather than the directive gaining router/location dependencies | `ModelPage` still does `inject(Router)`, `inject(ActivatedRoute)`, `router.navigateByUrl(...)` for `onCreateClick`/`onViewClick`/`onUpdateClick`/`handleNavigationBack`; `DcfModelDirective.submit()` returns the result/message and does not navigate | Giving the directive its own `Router`/`Location` injection to call `location.back()` post-submit like upstream's `NgxModelPageDirective.submit()`: rejected because `NgxPageDirective` (which upstream's `location.back()` navigation-on-success behavior conceptually pairs with) is explicitly out of scope this round, and folding navigation into the directive now would need re-deciding once/if `NgxPageDirective` is ported later — kept in the component, the one-way cost of guessing wrong is avoided                                                                                                                                                                                                                                                                                                                                                                                                                                    |

## Criteria

### S1: `DcfModelDirective` resolves and reads a record for READ/UPDATE/DELETE (P1)

Given `modelName`/`operation`/`modelId` are set, the directive loads the correct model instance
the way `model.page.ts`'s current `resolveState()` READ/UPDATE/DELETE branch does today.

**Acceptance Criteria**

1. WHEN `operation` is READ, UPDATE or DELETE and `modelId` resolves to an existing record THEN the directive SHALL expose that record as a fully-built `Model` instance (via `Model.build`, matching current `model.page.ts` behavior)
2. IF `modelId` does not resolve to an existing record THEN the directive SHALL surface a not-found error state without throwing an unhandled rejection
3. WHEN `operation` is CREATE THEN the directive SHALL expose a new, empty instance of the resolved model constructor

**Independent test:** unit-test the directive standalone (TestBed harness, no `ModelPage`)
against a seeded repository, asserting the exposed record for each of READ/UPDATE/DELETE/CREATE.

### S2: `submit()` dispatches CREATE/UPDATE/DELETE without a separate merge step (P1)

Given a submit event carrying the full nested form data, the directive persists it through
`transactionBegin`/`transactionEnd` and the resolved transaction repository, without
`model.page.ts`'s `mergeFormData` step.

**Acceptance Criteria**

4. WHEN a submit event's role/operation is CREATE THEN the directive SHALL call `repository.create()` with the model built from the event data and return `{ success: true, ... }` on success
5. WHEN a submit event's role/operation is UPDATE THEN the directive SHALL call `repository.update()` with the transaction-resolved model (readonly/hidden nested fields such as `category.id`/`category.createdAt` preserved, reproducing the exact case `BUG-22-09-2026-08` fixed with `mergeFormData`) and return `{ success: true, ... }` on success
6. WHEN a submit event's role/operation is DELETE THEN the directive SHALL call `repository.delete()` and return `{ success: true, ... }` on success
7. IF the repository call throws THEN the directive SHALL return `{ success: false, message }` without throwing out of `submit()`

**Independent test:** unit-test `submit()` directly for CREATE/UPDATE/DELETE against a seeded
`SessionRamAdapter`-backed repository (nested `@oneToOne` relation, matching `DemoModel`/
`CategoryModel`'s shape), asserting the persisted record's nested readonly fields survive an
UPDATE with no explicit merge call in the test.

### S3: `ModelPage` adopts `DcfModelDirective`, `mergeFormData` is removed (P2)

**Acceptance Criteria**

8. WHEN `ModelPage` is instantiated THEN it SHALL extend `DcfModelDirective` and no longer define its own `repository`, `handleRead`, or `mergeFormData` implementations
9. The system SHALL have zero references to `mergeFormData` in `src/` after this slice (`grep -r mergeFormData src/` returns nothing)

**Independent test:** existing `ModelPage`/`model.page.spec.ts` CRUD flows (create, read, update
with nested relation, delete, list) pass unchanged against the new base.

## Out of scope

| Excluded                                                                                                 | Why                                                                                                                                                              |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NgxPageDirective` (menu/title/router-hook base)                                                         | Explicit user direction (2026-09-22): "PageDirective, deixa de fora, se ela vir a fazer falta, pensamos" — this repo's menu and page shell work without it today |
| Moving `Router`/navigation into the directive                                                            | See `Landing` — deferred until/if `NgxPageDirective` is ported, to avoid a decision made twice                                                                   |
| Translating `DcfModelDirective`'s status messages through the shared `translate()` on `DcfBaseDirective` | `DcfBaseDirective` is not the chosen base (see `Landing`); the directive injects `TranslateService` directly for the one call site that needs it                 |

## Assumptions

| Assumption                                                                                                                                                                 | Chosen default                                  | Rationale                                                                                                                                                                                                                 | Confirmed?                                   |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Naming: class `DcfModelDirective`, file `src/lib/directives/model.directive.ts`                                                                                            | as stated                                       | Matches this repo's `Dcf` prefix + file-per-directive convention (`base.directive.ts`, `repository.directive.ts`, ...); "model" not "model-page" per user's explicit rename                                               | y - user said "aqui vira só model directive" |
| `enableCrudOperations()`, `getTransactionRepository()`, `process()` port 1:1 from upstream, adapted to signal-based `operation`/`modelId`/`pk` instead of plain properties | port with signal adaptation, no behavior change | These are the remaining pieces of `NgxModelPageDirective` with no local equivalent yet; the signal adaptation is mechanical (same pattern already used porting `repository`/`modelId`/`pk` onto `DcfRepositoryDirective`) | n                                            |
| `ionViewWillEnter()` (Ionic lifecycle hook calling `refresh()`) ports as-is                                                                                                | port as-is                                      | No architecture conflict found; Ionic lifecycle hooks are already used elsewhere in ported directives                                                                                                                     | n                                            |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface | Decision                                                                                | Landing                                                                                                                                                                         |
| ------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| n/a     | `DcfModelDirective` is a directive, not a screen, API, command, document, or collection | n/a - no user-facing surface of the kinds this list covers; `ModelPage`'s existing screen states (empty/loading/error) are unchanged by this port, still owned by the component |

`None - no new user-facing surface; ModelPage's existing screen states are preserved, not
introduced, by this change`

## Sources

- `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/engine/NgxModelPageDirective.ts` - the directive being ported (CRUD orchestration only, per scope above)
- `workdocs/ai/artifacts/BUG-22-09-2026-08.md` - the `mergeFormData` workaround this port retires
- User direction, 2026-09-22 - `NgxPageDirective` out of scope; class becomes `DcfModelDirective`
