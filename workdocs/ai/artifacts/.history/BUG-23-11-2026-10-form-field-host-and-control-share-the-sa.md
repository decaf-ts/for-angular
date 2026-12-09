---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "zcode/GLM-5.4"
resolved_session: "sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d"
resolved_at: "2026-11-23"
resolution: "fixed"
resolution_note: "standalone field control id is uid-control; zero duplicate ids on six routes"
---

# BUG-23-11-2026-10 — Standalone kit fields: the host element and the native control receive the same id, so labels point at the host

## What was being done

On 2026-11-23 the upstream `/charts` demo page was ported to `src/app/pages/charts/` (route `/features/charts`) and the orchestrator verified it in the in-app browser at 1280px, in dark mode and at 390px. This defect was reported by the implementer of the charts page during that port.

## Symptom and evidence

For a kit field rendered without `name` or `for` (standalone, outside a form group), the host element gets `id="<uid>"` and the native control also gets `id="<uid>"`: a duplicate id in the page, and a `<label for>` that targets it resolves to the host element instead of the input or select.

- Reported by the implementer of the charts page; confirm before relying on it.
- `src/lib/directives/base/base.directive.ts` line 63 sets `id=uid` on the host (`host: { '[attr.id]': 'uid()' }`); `src/lib/directives/form-field/form-field.directive.ts` line 180 falls back to the uid for the control id (`inputId`) when `name` and `for` are empty.
- Read in the source while writing this report, not reproduced in a browser: both bindings are as described, and the field templates bind the control's `id` and the label's `for` to `inputId()`.
- On `/features/charts` it was reported for the two selects and the four checkboxes.

Reproduce: render one standalone kit field (no `name`, no `for`) on a page and compare the `id` of the host element with the `id` of the native control.

## Suggested fix / starting point

Give the control a distinct id (for example `${uid}-control`) when no `for`/`name` is given, add the "no duplicate ids, every `for` resolves to a control" assertion to the form-field specs (the testing skill already asks for it), and probe one standalone field on a page.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Fix (implementer agent, 2026-11-23): `inputId` in src/lib/directives/form-field/form-field.directive.ts derives `${uid}-control` for a field without `name`/`for`, so the host keeps the bare uid and the native control gets its own id; specs added in form-field.directive.spec.ts and base.directive.spec.ts.

## Verification (orchestrator, 2026-11-23): `npx ng test app --no-watch` ->  Test Files 337 passed (337); Tests 5034 passed | 1 skipped | 1 todo (5036); `npx tsc -p tsconfig.spec.json --noEmit` exit 0; `npx ng build app --configuration development` exit 0 (dev server clean). In-app browser, whole document: zero duplicate ids and zero dangling `label[for]` on /features/charts, /models/code-editor-model, /models/scrum-model, /models/math-model, /demos/categories and /features/scrum. An earlier full run failed once on the unrelated flaky focus test tab.component.spec.ts (BUG-23-11-2026-07, still open); it passes 3 of 3 alone.
