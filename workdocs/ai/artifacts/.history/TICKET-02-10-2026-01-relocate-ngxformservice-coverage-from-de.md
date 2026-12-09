---
author: zcode/GLM-5.3-Flash
session: sess_df8818db-0907-4ee0-bb93-73d584dc9cc8
date: 2026-10-02
resolved_by: "zcode/GLM-5.3-Flash"
resolved_session: "sess_df8818db-0907-4ee0-bb93-73d584dc9cc8"
resolved_at: "2026-10-02"
resolution: "obsolete"
resolution_note: "Superseded: the three model specs were restored by the user the same day; coverage is no longer missing. Standing rule instead: lib specs use spec-local fixture models, never app models."
---

# TICKET — Relocate NgxFormService coverage from the deleted model spec

## Context

On 2026-10-02, while fixing intermittent suite-level test failures tracked by
[BUG-01-10-2026-01](BUG-01-10-2026-01-repository-directive-spec-intermittent-s.md), the team applied the standing decision that model classes receive no spec files in this repository; model testing is not the frontend's obligation. The following specs were removed:

- `src/app/forms/LoginForm.spec.ts`
- `src/app/models/CategoryModel.spec.ts`
- `src/app/models/DemoModel.spec.ts`

## What is missing

`DemoModel.spec.ts` contained 10 tests, but it did not test `DemoModel`. It used `DemoModel` and a local fixture model to test library service behavior:

- `NgxFormService.getFormData` checkbox coercion by declared design type, covering the Boolean and String branches.
- `NgxFormService.fromProps` control construction, converting flat decorator-driven props into `ValidatorFactory` validators.

Deleting the file removed this regression coverage from the suite. Nothing currently stands in its place; the coverage is gone.

## Suggested fix / starting point

Recreate the service coverage as a library-side spec, for example at
`src/lib/services/NgxFormService/NgxFormService.spec.ts`, or at the location consistent with existing library spec conventions. Move the tests from the deleted file, recoverable from git history of `src/app/models/DemoModel.spec.ts`, and keep the fixture model local to the spec. Do not recreate any `src/app` model spec files; that conflicts with the standing decision.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.
