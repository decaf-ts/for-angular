# Planner report — TICKET-21-12-2026-07 (Delete obsolete skipped Playwright specs for model pages)

Route: ticket (new `TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs.md`, written this
run through the handoff generator). Playbook: `refactoring` (structure changes, app behaviour does
not; test files only, 15 files < 10 production-file spec rule because no `src/` file changes).
Planner steps: trace of the demo routes (`AppRoutes.ts` → `*PageModel`/`*Handler`), every one of
the 184 skipped Playwright tests classified against the current route DOM (`evidence/SKIP-INVENTORY.md`):
delete 7, rewrite 69, leave 108 (99 graph + 8 scrum storybook + 1 known 20 px checkbox target).
Pin: existing non-skipped Playwright suite + `npx tsc --noEmit -p tests/playwright/tsconfig.json`
(exit 0) + `rtk proxy npm run lint` (pass), baseline `npm run playwright -- --reporter=list`:
334 tests — 149 passed, 1 failed (pre-existing graph CORS `:3000` failure,
`graph-run-lifecycle.reported.spec.ts:255`, archived `BUG-21-12-2026-09`), 184 skipped (1.0m).
Files: 15 test files listed in `IMPLEMENTER-PROMPT.md`. Score: 6/10. Regression test: required —
the rewritten/active Playwright specs are the guard (head: 327 tests, 218 passed, 108 skipped,
same 1 graph failure). Commit shas: none by planner (ticket route; implementer dispatched).
New out-of-scope finding: `BUG-21-12-2026-12` (math model route result badge lost
`aria-live="polite"`, the reason `new-pages.a11y.spec.ts:117` is deleted).

Flow folder:
`workdocs/ai/tasks/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs/`
(`REPORT.md`, `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, `evidence/SKIP-INVENTORY.md`,
`evidence/BEHAVIOR-CONTRACT.md`, baseline logs, `evidence/live-server.txt`).

Open owner questions / flagged decisions (also in `REPORT.md` `## Decision`):
- Kanban board `:69` loading/error/retry/read-only states and `:96` narrow viewport rewritten
  dropping the retry-clears and pointer-reorder legs (model handler wires neither) vs deleted.
- Scrum `:250` sprint-2 switching rewritten dropping the no-sprint placeholder/hidden-board leg
  (documented model-route divergence) vs deleted.
- Math a11y `:117` deleted (live region gone; `BUG-21-12-2026-12` filed) vs rewritten without the
  live-region leg.
- Feature-flags `:204`/`:257` rewritten against badge readouts and `baselineDenied`/
  `operationDelete` switches vs deleted.
- 22 i18n screenshot scenarios (`feature-flags` 14, `dashboard-builder` 8) rewritten to model DOM
  vs deleted.
- `login.spec.ts:7` included (rewrite without removed `.native-wrapper`) though `/login` is
  still a hand page.
- Kanban keyboard 3 tests rewritten against board live region/`aria-grabbed` (task ids `1`..`7`,
  last-event assertions dropped).

Documented symbols: none changed by planner (no code changed; implementer updates rewritten spec
module headers).

Tokens: not available.

STATUS: DONE
