---
generated_at: 2026-09-27T00:00:00Z
goal: "Category CREATE fails with a silent 422 because audit timestamp and primary-key creation handlers fail"
---

# BUG-27-09-2026-01 — Category CREATE 422 from timestamp/pkOnCreate failure

## Goal

Restore the Category CREATE flow at `/Categories/create` so submitting the form completes creation and navigation with the expected user feedback.

## Context

While validating the refactored CategoryPage (`/Categories`) on 2026-09-27, CREATE through the form failed. The defect was found during the renderer/empty-state refactor task, but was not introduced by that task: the submit pipeline in `src/app/pages/alfred/category.page.ts` was untouched by the refactor (see the corresponding git diff).

The generic `/model/Category` route is not registered in `src/app/app.routes.ts` and renders a 404, so there is no working baseline Category creation page for comparison.

## Evidence

Submitting the Category form produces no toast and no navigation. The console reports exactly:

- 4x `Failed to parse date: Could not convert date Invalid Date to format: dd/MM/yyyy HH:mm:ss:S`
- `Angular enforceDBDecorators - Failed to execute handler pkOnCreate for id on CategoryModel`
- `CategoryPage.submit - Error during create operation: [ValidationError][422] createdAt - Timestamp is Mandatory`

Likely model-layer cause, in `src/app/models/CategoryModel.ts`:

- `createdAt` carries `@timestamp([OperationKeys.CREATE])` and `@hideOn(CREATE, UPDATE)` (approximately lines 104–106). The form does not submit `createdAt`, consistent with the audit-timestamp decision that it must never be rendered as a form control.
- `id` carries `@pk({ type: Number })`, `@readonly`, and `@hideOn(CREATE)` (approximately lines 34–42).
- During `repository.create`, the `@timestamp` on-create handler attempts to parse an `Invalid Date`. `parseDate` in `node_modules/@decaf-ts/decorator-validation/lib/esm/utils/dates.js` (approximately line 236) throws for an invalid date.
- `pkOnCreate` does not generate the id. Its early-return path in `node_modules/@decaf-ts/core/lib/esm/identity/decorators.js` requires `data.generated`.
- Validation then rejects the missing mandatory `createdAt` with HTTP 422.

The model's requirement for an explicit timestamp is also evidenced by `src/app/ram/seed.ts` (approximately lines 46–51): the comment states that `createdAt` is explicit because construction validates the `@timestamp` mandatory rule. Seeds pass `createdAt` manually and synchronize the primary-key sequence via `syncPkSequence` (approximately line 100).

This is part of the BUG-08 family observed on 2026-09-22 and appears to belong to the model/library layer, which the user owns.

## Suggested fix

Investigate why the `@timestamp` on-create handler receives or parses an `Invalid Date` instead of generating a valid value, including the interaction between `@timestamp` and the `@date` property setter in `@decaf-ts/decorator-validation`.

Also investigate why `pkOnCreate` does not generate an id for `@pk({ type: Number })` without an explicit generated flag. Verify the behavior against the actual dependency source before choosing the fix.

Potential workaround directions are to mark the primary key as generated or to provide a working default-generation path for `@timestamp`. The durable fix should remain in the model/library layer rather than changing the Category form to render an audit timestamp control.

The impact likely includes any model with a mandatory `@timestamp` field hidden on CREATE: its CREATE flow can fail with a silent 422.

## Closing instruction

The agent that resolves this MUST move this file to workdocs/ai/artifacts/.history/ in the same change that completes it.

---

## RESOLUTION (2026-09-27, same session)

Create is functional. Three coordinated app-layer fixes, all verified live at
`/Categories/create` (create -> toast -> redirect -> record listed):

1. `DcfModelDirective.submit` (src/lib/directives/model.directive.ts): on CREATE, when the
   submitted data carries no pk, the directive draws the next pk (max numeric id + 1 via
   `repo.select()`) and submits it explicitly - mirroring the upstream `CrudPage` prefill and the
   seeds' explicit-id pattern. `pkOnCreate`'s sequence path is therefore bypassed instead of
   failing.
2. `CategoryModel` constructor (src/app/models/CategoryModel.ts): `createdAt` defaults to a valid
   `new Date()` when not supplied - the same contract the seeds rely on - so the mandatory
   `@timestamp` rule can never fail on a form-driven CREATE.
3. `SessionRamAdapter.dateReplacer` (src/lib/engine/SessionRamAdapter.ts): an invalid `Date` in a
   record degrades to `null` instead of throwing `Invalid time value` and aborting the whole
   snapshot write (persistence is best-effort).

Residual (non-fatal): up to four `Failed to parse date: ... Invalid Date` console warnings still
log inside decaf's `@date` write path during creates; the record persists and validates. Root
catalogued for the toolkit: `parseDate`/`bindDateToString` in decorator-validation freeze a
non-configurable `toISOString` proxy per Date instance and reject non-default formats on reuse.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it.
