---
author: claude-code/claude-opus-5-6
session: b9012a37-dc91-48aa-8b38-800dd75f3101
date: 2026-12-22
---

# BUG-22-12-2026-07: form data emits empty keys of display elements

## Found while

Planner investigation of an owner report on 2026-12-22 (base `011afccb`, branch `DECAF-26_newForAngular`): the
submitted data carries properties of elements that are not form fields.

## Symptom and evidence

Proven with a unit spec over the real engine path (`NgxRenderingEngine.renderRequest`, local `@model()` fixtures).

- Every `@uielement` child gets a `FormControl`: the engine calls `NgxFormService.addControlFromProps` for each child
  (`src/lib/engine/NgxRenderingEngine.ts:882`), and the service only checks `props.path`
  (`src/lib/services/NgxFormService/NgxFormService.ts:444`). ui-decorators always sets `path` and `name` on a
  `@uielement` child.
- `getFormData` (`NgxFormService.ts:510`) then emits a key for `ngx-decaf-card-title`, `ngx-decaf-badge`,
  `ngx-decaf-button` (also `type: 'submit'`), `ngx-decaf-card`, `ngx-decaf-empty-state`, `ngx-decaf-alert`,
  `ngx-decaf-barcode`, `ngx-decaf-apex-bar-chart` and `ngx-decaf-section`.
- Usually the value is `undefined`. Two cases write a value the model never had: a `boolean` property shown by a badge
  emits `false`, and after the form is cleared, or a collection row is added, the display element emits `''`.
- On UPDATE a display element that shows a model property emits the stored value. That one must stay: inside a nested
  model or a collection nothing else sends it back (see the task `REPORT.md`, `## Decision`).

The read-only `master` checkout behaves the same way: `NgxFormService.ts:470,685,729` and
`NgxRenderingEngine.ts:287-289` have no field gate, only hidden and READ/DELETE.

## Suggested fix / starting point

Keep the control, and omit from the form data the empty value of an element whose component declares no `formControl`
input. Decision, rejected alternatives and regression net:
`workdocs/ai/tasks/BUG-22-12-2026-07-form-data-emits-empty-keys-of-display-el/REPORT.md`.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
