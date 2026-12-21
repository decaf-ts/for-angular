---
author: claude/sonnet-5.5
session: 97590f32-9525-4748-b713-c38529255c78
date: 2026-12-21
---

# BUG-21-12-2026-09: Playwright graph baseline failures and tests tsconfig errors

## Found while

Recording the baseline for TICKET-11-12-2026-03 at `3ad641af` (`npm run playwright`, then
`npx tsc --noEmit -p tests/playwright/tsconfig.json`). Not caused by the feature-route changes.

## Symptom and evidence

Four graph e2e tests fail, twice in a row:

- `tests/playwright/graph/a11y.spec.ts:237`: axe `target-size` (serious) on
  `#node-inspection-tab-docs` and `#node-inspection-tab-output`.
- `tests/playwright/graph/add-node-empty-canvas.spec.ts:36` and `:46`:
  `.graph-renderer__palette-list` not found after dragging an output port to empty canvas.
- `tests/playwright/graph/graph-run-lifecycle.reported.spec.ts:255`: console errors, CORS block on
  the graph backend requests (may be local backend configuration).

Type check: 5 `TS4111` errors in `graph-run-lifecycle.reported.spec.ts:167`,
`graph-run.spec.ts:185-186` and `text-pipeline-backend.spec.ts:175,178`.

Logs: `workdocs/ai/tasks/TICKET-11-12-2026-03-playwright-specs-target-removed-feature-routes/evidence/`
(`baseline-playwright.log`, `baseline-graph-rerun.log`, `baseline-tsc.log`).

## Suggested starting point

Treat each group separately: tab target size in the node inspection dock, the add-node palette
on an empty-canvas drop, backend CORS setup for the lifecycle spec, bracket access for `TS4111`.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it;
in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
