---
author: claude-code/deepseek-v4.1-flash-2
session: 2abdbc1a-984c-46fc-aa64-3d04fa12e6da
date: 2026-12-21
---

# BUG-21-12-2026-12: math model route result badge has no aria-live region

## Found while

Classifying the skipped Playwright tests for `TICKET-21-12-2026-07` on 2026-12-21 at base
`af499ee9`, while comparing
`tests/playwright/features/new-pages.a11y.spec.ts:117` ("math page: labelled formula field and
live result region") with the model route.

## Symptom and evidence

The retired hand-written math page exposed the evaluation output as an `aria-live="polite"`
region; the new `/features/math` model page renders the result as a plain `ngx-decaf-badge` with
no live region:

- `src/app/models/MathPageModel.ts` (`MathOutputModel.result`): `@uielement('ngx-decaf-badge', {
  color: 'light', size: 'small', content: '', className: 'w-full' })` — no `ariaLive`.
- `src/lib/components/badge/badge.component.html:3` sets `[attr.aria-live]="ariaLive()"`, which
  renders nothing when the input is unset (`src/lib/components/badge/badge.component.ts:135`).
- The barcode count badge (`BarcodePageModel.ts`, `ariaLive: 'polite'`) and code-editor status
  badge (`CodeEditorPageModel.ts`, `ariaLive: 'polite'`) do set it; the math result badge does not.

A screen-reader user typing a formula gets no announcement when the evaluation result changes.
The skipped a11y test that guarded this behaviour cannot be unskipped against the model route and
is deleted in `TICKET-21-12-2026-07`.

## Suggested fix

Add `ariaLive: 'polite'` to the result badge in `MathOutputModel` (and assert it in
`src/app/models/MathPageModel.spec.ts` if one is added, or restore the a11y Playwright leg).

## Closing instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
