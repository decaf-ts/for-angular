---
author: claude/sonnet-5.5
session: 38b06d86-902d-44f8-a704-ff3e7bafca6b
date: 2026-10-07
resolved_by: "claude/sonnet-5.5"
resolved_session: "38b06d86-902d-44f8-a704-ff3e7bafca6b"
resolved_at: "2026-10-08"
resolution: "fixed"
resolution_note: "Cause was model-level plus the pk sequence path: the default @createdBy/@updatedBy handler throws on an adapter without user identification. Fixed by af94569 (sequence actor bound inside SessionRamAdapter, createdBy/updatedBy removed from alfred models); FieldSet child persistence by f926ddf. Rule: models in this app must not declare @createdBy/@updatedBy. Verified by a probe through ensureRamAdapter and real repositories (Category id 1, FieldSet id 1 with cascaded children)."
---

# BUG-07-10-2026-04 - Record save fails app-wide with AuthorizationError "This adapter does not support user identification"

## What was being done

Browser validation of the fieldset work on the demo app (create, list, update, read and delete gate). Real browser clicks on create forms.

## Symptom

Submitting any create form in the demo app fails. Verified on `/demos/categories/create` and `/demos/fieldset/create` on 2026-10-07 with real clicks.

- A toast with `errors.unauthorized` is shown.
- Nothing persists.

Console errors:

- `enforceDBDecorators - Failed to execute handler createdByOnCreateUpdate for createdBy on SequenceModel`
- `Failed to execute handler pkOnCreate for id on <Model>`
- `DcfRendererComponent.submit - Error during create operation: [AuthorizationError][401] This adapter does not support user identification`

## Evidence

- The throw comes from `node_modules/@decaf-ts/core/lib/esm/model/decorators.js` (createdBy handler, around line 126).
- It happens when the pk sequence (`@pk({ type: Number })` with an empty id) is drawn from the session RAM adapter and the `@createdBy` handler of `SequenceModel` runs.
- It reproduces on `CategoryModel`, which extends `AppBaseModel` and has no `@createdBy`. The model base class is therefore not the cause.
- Uncommitted working-tree changes in `src/alfred/AI/AIPersonalityTrait.ts`, `src/app/AppRoutes.ts` and `src/app/layouts/ProductLayout.ts` are unrelated (comment and rename only).
- Not bisected: whether HEAD itself reproduces is unknown.

Related prior notes in `workdocs/ai/LESSONS.md`: L-067 (pk prefill before `repo.create`) and L-201 (reported seed SequenceModel authorization error).

## Impact

- Blocks the save, list, update, read and delete browser gate of the fieldset work.
- Blocks every demo create flow.

## Suggested next step

- Bisect against HEAD in a clean worktree.
- Inspect how `SessionRamAdapter` provides identity, compared with the upstream for-angular ram/session adapter, and decide whether the pk sequence needs a user-identification stub.
- Do not patch around it in fieldset code.

## Closing

When resolved, move this file to `workdocs/ai/artifacts/.history/`.
