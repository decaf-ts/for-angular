---
author: claude-code/claude-opus-5-6
session: b9012a37-dc91-48aa-8b38-800dd75f3101
date: 2026-12-22
---

# BUG-22-12-2026-08: form reset erases the model value of a display element

## Found while

Planning BUG-22-12-2026-07 on 2026-12-22 (base `011afccb`). Out of that task's scope; not fixed there.

## Symptom and evidence

`NgxFormService.reset` (`src/lib/services/NgxFormService/NgxFormService.ts:947`) writes `''` to every non-check control,
including the control of a display element such as `ngx-decaf-badge`. Probe on an UPDATE form whose `badge` property
holds `active`: after `NgxFormService.reset(form)`, `getFormData(form)` returns `badge: ''`. `Model.merge` ignores
`undefined` and `null` but not `''`, so submitting after a reset overwrites the stored value with an empty string,
although the user cannot see or edit it as a field. `handleReset` calls it when `allowClear` is on
(`src/lib/directives/form/form.directive.ts`).

Reproduce: render a local `@model()` with `@uielement('ngx-decaf-badge')` on UPDATE through
`NgxRenderingEngine.renderRequest`, call `NgxFormService.reset`, read `getFormData`.

## Suggested fix / starting point

After BUG-22-12-2026-07 lands, the service knows which controls belong to display elements. Skipping them in `reset`
is one condition. Check first a custom field that receives `formControl` through a plain property instead of an input:
it is also marked as display, and it must still be cleared.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
