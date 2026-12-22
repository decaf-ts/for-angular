---
author: claude-code/deepseek-v4.1-flash-2
session: 2abdbc1a-984c-46fc-aa64-3d04fa12e6da
date: 2026-12-21
---

# TICKET-21-12-2026-07: Delete obsolete skipped Playwright specs for model pages

## Found while

Owner decision after `TICKET-11-12-2026-03` (Playwright specs retargeted to the model routes) and
the route consolidation commit `a09c7185` (`refactor(app): consolidate demo routes on the model
pages`). During planning on 2026-12-21 at base `af499ee9`, `npm run playwright -- --reporter=list`
reported 184 skipped tests across 36 files (`tests/playwright/`), all tagged with the blanket
`SKIP(port-map e2e)` comment.

## What is missing

The skipped tests were never sorted after the hand-written feature pages were replaced by page
models. Many assert hand-written page DOM (`data-testid` hooks, `.barcode-page`, `.math-page`,
`.code-editor-page`, `.ngx-dashboard__*`, `ff-*` hosts) or controls the model routes no longer
render (kanban clear/add-card/last-event, calendar per-item remove, math live output region), so
they can never be unskipped as written. Others test behaviour that still exists on the model page
under different selectors and should be rewritten against the real DOM instead of staying
skipped. The suite carries 184 skipped tests that no longer document anything usable.

The planner classified every skip (`evidence/SKIP-INVENTORY.md` in the task folder):

- delete 7: 5 kanban board pointer/clear/add tests whose controls/host commits the model route
  does not have, 1 kanban empty-board axe test (no clear control), 1 math a11y test (model result
  badge has no `aria-live`; see `BUG-21-12-2026-12`);
- rewrite 69: calendar 4, feature-flags 2 + 14 i18n-screenshot scenarios, new-pages browser 11 +
  a11y 6, dashboard-builder 3 + 8 i18n-screenshot scenarios, kanban board 2, kanban keyboard 3,
  kanban a11y 2, scrum browser 8, scrum responsive-a11y 2, user-request 3, login 1;
- leave 108: graph suite 99 (still the hand-written graph editor page, backend/engine/static
  storybook lanes), `scrum.storybook.spec.ts` 8 (Storybook static build lane),
  `scrum.responsive-a11y.spec.ts:123` 1 (known 20 px library checkbox target, control exists).

No `src/` change is blocked; this is a test-only cleanup.

## Suggested starting point

Read `workdocs/ai/tasks/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs/REPORT.md`,
`evidence/SKIP-INVENTORY.md` and `evidence/BEHAVIOR-CONTRACT.md`, then rewrite/delete per the
inventory. Demo routes live in `src/app/AppRoutes.ts` (`/features/*` and `/builders/dashboard`);
model pages in `src/app/models/*PageModel.ts` with handlers in `src/app/handlers/`. Never delete a
non-skipped test; keep every non-skipped test passing.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
