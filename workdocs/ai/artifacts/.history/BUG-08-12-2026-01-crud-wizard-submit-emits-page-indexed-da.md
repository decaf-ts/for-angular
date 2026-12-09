---
author: zcode/GLM-5.4 (found) — confirmed by claude/opus-5.5
session: 1a3cae29-f8a8-45e4-86c5-ae9389900aec
date: 2026-12-08
---

# BUG-08-12-2026-01 — crud-wizard submit emits page-indexed data instead of merged values

## Symptom

`DcfCrudWizardComponent` submit (src/lib/components/crud-wizard/crud-wizard.component.ts:243-246) calls `NgxFormService.getFormData(root, model)` on the root FormArray and emits `{ 0: {...page 1...}, 1: {...page 2...} }`. The upstream `SteppedFormComponent` merges the pages (`Object.assign({}, ...Object.values(...))`), so handlers receive one flat object.

## Impact

Every submit handler of a stepped model must flatten by hand. Workaround in place: `flattenPagedFormData` in src/app/handlers/StepsFormHandler.ts, also used in src/app/user-requests/user-request-rendering-context.ts — remove both once fixed.

## Suggested fix

Merge page values in the wizard before `submitEventEmit`, like upstream; add a spec in crud-wizard.component.spec.ts asserting a flat payload for a 2-page model. Upstream reference: /home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/stepped-form/.

---

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
