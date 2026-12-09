# Model directive port checks

Profile: light
Plan: `workdocs/ai/specs/features/model-directive/plan.md`

12 checks in 3 slices · 2 one-way doors · 0 open

## Checks

### S1 - resolve/read for READ/UPDATE/DELETE/CREATE (P1) · 2 files (new) · ~33k

**C1** - WHEN `operation` is READ and `modelId` resolves to an existing record, the directive exposes it as a fully-built `Model` instance (S1, AC 1)
Proof: `npx ng test app --no-watch -- --include='**/model.directive.spec.ts'` -n `"/READ exposes the built record/"`

**C2** - WHEN `operation` is UPDATE and `modelId` resolves to an existing record, the directive exposes it as a fully-built `Model` instance (S1, AC 1)
Proof: `npx ng test app --no-watch -- --include='**/model.directive.spec.ts'` -n `"/UPDATE exposes the built record/"`

**C3** - WHEN `operation` is DELETE and `modelId` resolves to an existing record, the directive exposes it as a fully-built `Model` instance (S1, AC 1)
Proof: `npx ng test app --no-watch -- --include='**/model.directive.spec.ts'` -n `"/DELETE exposes the built record/"`

**C4** - IF `modelId` does not resolve to an existing record THEN the directive surfaces a not-found error state without an unhandled rejection (S1, AC 2)
Proof: `npx ng test app --no-watch -- --include='**/model.directive.spec.ts'` -n `"/unresolvable modelId surfaces not-found without throwing/"`

**C5** - WHEN `operation` is CREATE THEN the directive exposes a new, empty instance of the resolved model constructor (S1, AC 3)
Proof: `npx ng test app --no-watch -- --include='**/model.directive.spec.ts'` -n `"/CREATE exposes a new empty instance/"`

### S2 - submit() dispatches without a separate merge step (P1) · same 2 files · ~included above

**C6** - WHEN a submit event's role/operation is CREATE THEN `submit()` calls `repository.create()` with the model built from event data and returns `{ success: true }` (S2, AC 4)
Proof: `npx ng test app --no-watch -- --include='**/model.directive.spec.ts'` -n `"/CREATE calls repository.create and returns success/"`

**C7** - WHEN a submit event's role/operation is UPDATE THEN `submit()` calls `repository.update()` with the transaction-resolved model, and nested readonly/hidden fields (`category.id`, `category.createdAt`) survive the update with no explicit merge call in the test (S2, AC 5 - reproduces BUG-22-09-2026-08's exact case)
Proof: `npx ng test app --no-watch -- --include='**/model.directive.spec.ts'` -n `"/UPDATE preserves nested readonly fields without a merge step/"`

**C8** - WHEN a submit event's role/operation is DELETE THEN `submit()` calls `repository.delete()` and returns `{ success: true }` (S2, AC 6)
Proof: `npx ng test app --no-watch -- --include='**/model.directive.spec.ts'` -n `"/DELETE calls repository.delete and returns success/"`

**C9** - IF the repository call throws THEN `submit()` returns `{ success: false, message }` without throwing out of `submit()` (S2, AC 7)
Proof: `npx ng test app --no-watch -- --include='**/model.directive.spec.ts'` -n `"/repository throw is caught and returned as a failed result/"`

**C10** - `DcfModelDirective` extends `DcfRepositoryDirective` directly, not `DcfBaseDirective` (Landing door 1)
Proof: `npx ng test app --no-watch -- --include='**/model.directive.spec.ts'` -n `"/extends DcfRepositoryDirective directly/"`

**C11** - `DcfModelDirective` injects no `Router`/`Location`/navigation dependency; `submit()` never calls `location.back()` or `router.navigateByUrl()` (Landing door 2)
Proof: `! grep -E "@angular/router|Location" src/lib/directives/model.directive.ts`

### S3 - `ModelPage` adopts the directive, `mergeFormData` retires (P2) · 2 files (edited) · ~16k

**C12** - `ModelPage` extends `DcfModelDirective` and no longer defines its own `repository`, `handleRead`, or `mergeFormData` (S3, AC 8)
Proof: `! grep -E "handleRead|mergeFormData|get repository\(\)" src/app/pages/model/model.page.ts`

**C13** - Zero references to `mergeFormData` remain in `src/` after this slice (S3, AC 9)
Proof: `! grep -r "mergeFormData" src/`

**C14** - Existing `ModelPage` CRUD flows (create, read, update with nested relation, delete, list) pass unchanged against the new base
Proof: `npx ng test app --no-watch -- --include='**/model.page.spec.ts'`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| Resolve/read operations (4) | READ C1 · UPDATE C2 · DELETE C3 · CREATE C5 | - |
| Submit operations (3) | CREATE C6 · UPDATE C7 · DELETE C8 | - |
| Landing doors (2) | extends DcfRepositoryDirective C10 · no Router/Location in directive C11 | - |
| ModelPage adoption criteria (2) | extends + drops own impl C12 · zero mergeFormData refs C13 | - |

- Claims naming a persisted result (`repository.create/update/delete`): C6, C7, C8 - each has a proof that exercises the real call
- No other check claims more than the single case its proof exercises

## Swept

- validation: existing - `Model.build`/`@required`/`@oneToOne` validators already enforced by `CategoryModel`/`DemoModel`; this port introduces no new validation rule (C1, C5, C7 exercise the existing ones incidentally)
- failure modes: C4 (not-found), C9 (repository throw)
- idempotency: n/a - CRUD dispatch here mirrors `model.page.ts`'s current behavior; no idempotency guarantee is introduced or removed by this port
- authorization: existing - `isAllowed()`/`operations()` gating already lives on `DcfRepositoryDirective` and is inherited unchanged, not modified by this feature
- concurrency: n/a - no concurrent-access behavior is introduced; single in-flight submit per component instance, same as today
- data lifecycle: n/a - no schema or persisted-shape change (plan's Impact table)
- dependency failure: C9 (repository call throwing is the dependency-failure path)
- state transitions: C1, C2, C3, C5 (resolved-record state per operation) and C6, C7, C8 (submit outcome state)
- observability: n/a - `this.log` usage ports verbatim from `DcfRepositoryDirective`'s existing pattern; no new logging requirement in this slice

## Out of scope

See plan.md `## Out of scope` - `NgxPageDirective`, moving `Router`/navigation into the directive, and routing `DcfModelDirective`'s messages through `DcfBaseDirective.translate()`.

## Handoff

- S1+S2 = `src/lib/directives/model.directive.ts` (new, est. ~18k) + `src/lib/directives/model.directive.spec.ts` (new, est. ~15k) = ~33k chars / 4 ≈ 8k tokens, one file pair, no cut
- S3 = `src/app/pages/model/model.page.ts` (edited, 12.9k) + `src/app/pages/model/model.page.spec.ts` (edited, 2.7k) = ~16k chars / 4 ≈ 4k tokens
- Total ≈ 12k tokens, all in one area (`src/lib/directives` then `src/app/pages/model`), well under the 150k budget - **one builder, no ask**
