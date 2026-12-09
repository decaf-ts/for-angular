---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-24
resolved_by: "codex/gpt-6-luna"
resolved_at: "2026-11-24"
resolution: "fixed"
resolution_note: "popover element removed on the next frame; same-tick destroy no longer rejected by Ionic; regression spec added"
---

# BUG-24-11-2026-03 — List item popover teardown in same tick as open may be rejected by Ionic

## What was being done

On 2026-11-24, while closing BUG-24-11-2026-01 (modal component leaves its overlay behind when destroyed), the implementer noticed that the list item removes its inline popover differently from the modal.

## Symptom and evidence

Hypothesis, never reproduced. `DcfListItemComponent` dismisses its inline `ion-popover` and removes the element in the same tick (`src/lib/components/list/list-item/list-item.component.ts`, around lines 323-337). The modal teardown waits one frame before removing its element because an immediate removal makes Ionic reject (`src/lib/components/modal/modal.component.ts`, around line 160; the rejection says the framework delegate is missing). Destroying a list item in the same tick its actions popover is presented is therefore expected to produce the same Ionic rejection, surfacing as an unhandled promise rejection. It is recorded as a bug rather than a ticket because the modal case was confirmed.

## Suggested fix / starting point

Reproduce first with a spec that presents the actions popover and destroys the component in the same tick. If reproduced, mirror the modal (`requestAnimationFrame(() => element.remove())`) and keep the spec as the regression test. If it cannot be reproduced after a real attempt, close the artifact as obsolete with the evidence attached.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Fix (codex gpt-6-luna, 2026-11-24): reproduced first — opening the actions popover and destroying the item in the same tick raised `Unhandled Rejection: Error: framework delegate is missing` (24 tests passed, 1 unhandled error, exit 1). The teardown in src/lib/components/list/list-item/list-item.component.ts now removes the popover element on the next animation frame, the way the modal does, so Ionic can resolve the framework delegate of the in-flight presentation. No API or theme change; README updated; regression spec added ("does not reject when the item is destroyed in the same tick as opening its popover").

Verification (codex): list-item spec exit 0, 24 passed, no unhandled errors; modal spec exit 0, 27 passed; tsc spec and lib exit 0; ng lint lib "All files pass linting."; npm run docs exit 0.

Verification (orchestrator): `npx ng test app --no-watch --include="**/list-item.component.spec.ts" --include="**/modal.component.spec.ts"` -> Test Files 2 passed (2), Tests 51 passed (51), no unhandled rejection, exit 0. Not verified in a browser: no demo page destroys a list item while its popover opens.
