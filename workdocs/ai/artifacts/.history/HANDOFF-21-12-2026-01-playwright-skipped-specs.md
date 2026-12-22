---
author: claude-code/implementer
session: handoff-tests-hf1
date: 2026-12-21
goal: "Compare master and this branch Playwright specs to find what is missing, then review TICKET-21-12-2026-07 commits and rerun the full Playwright suite."
resolved_by: "claude-code/deepseek-v4.1-flash-2"
resolved_session: "f2608031-6d68-4730-aad0-3b50a58854de"
resolved_at: "2026-12-21"
resolution: "resumed"
---

# Handoff — 2026-12-21 — Playwright skipped specs

## Goal of next session

Compare `master` and this branch (`DECAF-26_control-size-tokens`) Playwright spec by spec and list
what is missing here; then review the TICKET-21-12-2026-07 commits and rerun the full Playwright
suite with the owner-run dev server on port 8110.

## State of play

- Done:
  - `TICKET-11-12-2026-03` (retarget Playwright specs to the model routes) was reviewed and archived
    — `workdocs/ai/artifacts/.history/TICKET-11-12-2026-03-playwright-specs-target-removed-feature-routes.md`,
    `workdocs/ai/tasks/.history/TICKET-11-12-2026-03-playwright-specs-target-removed-feature-routes/`.
  - `TICKET-21-12-2026-07` (delete obsolete skipped specs, rewrite those with a live equivalent)
    is still OPEN — `workdocs/ai/artifacts/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs.md`,
    `workdocs/ai/tasks/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs/REPORT.md`.
    Its inventory is
    `workdocs/ai/tasks/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs/evidence/SKIP-INVENTORY.md`
    (git-ignored): 184 skipped tests classified — delete 7, rewrite 69, leave 108 (99 graph +
    8 scrum storybook + 1 checkbox 20 px). The graph skips carry `SKIP(port-map e2e)` comments.
  - Ticket 07 commits since `737b929c` (`git log --oneline 737b929c..HEAD`) cover new-pages,
    scrum, kanban, feature-flags, dashboard-builder, user-request and login.
  - Owner's open question (counts verified on 2026-12-21 with
    `git grep -c 'skip(' <ref> -- tests/playwright`, summed): `master` 5, `3ad641af` (branch before
    today) 145, `origin/DECAF-26_newForAngular` 145, `HEAD` 90 (working tree 90).
    Per-file on `master` vs `HEAD`: `tests/playwright/scrum/scrum.browser.spec.ts` 11 tests / 0
    skipped on master, 11 tests / 0 skipped at HEAD; `tests/playwright/graph/a11y.spec.ts` 9 tests /
    0 skipped on master, 2 tests / 8 skipped lines at HEAD; `tests/playwright/kanban/kanban.board.spec.ts`
    7 tests on master, 2 tests at HEAD; `tests/playwright/feature-flags.spec.ts` 10 tests / 0 skipped
    on master (the ticket brief said 9; grep finds 10), 10 tests / 0 skipped at HEAD.
  - The owner suspects something is missing in this branch compared with `master`. Nobody compared
    the `master` screens with the branch screens, and nobody ran `master`'s tests. Say so plainly:
    the suspicion is unverified.
- In flight:
  - Ticket 07 implementer was stopped by the owner before review. Nothing in its commits was
    reviewed by anyone, and the full `npm run playwright` was NOT rerun at the end.
  - One ticket 07 change is uncommitted and left uncommitted on purpose:
    `git diff -- tests/playwright/features/helpers.ts`:

    ```diff
    diff --git a/tests/playwright/features/helpers.ts b/tests/playwright/features/helpers.ts
    --- a/tests/playwright/features/helpers.ts
    +++ b/tests/playwright/features/helpers.ts
    @@ -45,7 +45,10 @@ async function expectNoDevOverlay(page: Page): Promise<void> {
       await expect(page.locator('vite-error-overlay')).toHaveCount(0);
     }
     
    -/** Navigates to a route and waits for its page-specific ready selector. */
    +/**
    + * Navigates to a route, waits for its page-specific ready selector and parks the
    + * pointer away from the collapsed glass sidebar rail.
    + */
     export async function openRoute(page: Page, path: string, ready: string): Promise<void> {
       for (let attempt = 0; attempt < 3; attempt += 1) {
         try {
    ```
- Blocked:
  - Known failure, environment not this repository:
    `tests/playwright/graph/graph-run-lifecycle.reported.spec.ts:255` fails because of CORS on the
    backend at port `3000`.
  - Full Playwright run needs the owner-run dev server on port `8110`; never start, restart or stop
    it, and never run `ng serve`.

## Open decisions

- Q: What is missing in this branch compared with `master`?
  - Options considered: spec-by-spec comparison of `master` vs branch (unanswered), checking
    `master` screens (never done), running `master`'s tests (never done).
  - Lean: do the spec-by-spec comparison first, then decide.
  - Forcing constraint: the `master` skip count (5) vs branch count (145 before today, 90 now)
    suggests screens/specs may be absent here.
- Q: Should the ticket 07 flagged decisions (listed in `REPORT.md` `## Decision`) be confirmed?
  - Options considered: confirm as-is, revise, revert.
  - Lean: no lean yet — owner must confirm each flagged decision:
    - rewrite `kanban.board.spec.ts:69` and `:96` dropping retry-clears and pointer-reorder legs
      (`KanbanHandler` does not wire `retryRequestedEvent` or move events) vs deleting them;
    - rewrite `scrum.browser.spec.ts:250` sprint-2 switching dropping the no-sprint placeholder leg
      vs deleting it (model route keeps the last sprint and always renders the board);
    - delete `new-pages.a11y.spec.ts:117` (math live result region) vs rewrite without the
      live-region assertion — deleted, `BUG-21-12-2026-12` already fixed it (archived in
      `workdocs/ai/artifacts/.history/BUG-21-12-2026-12-math-model-route-result-badge-has-no-ari.md`);
    - rewrite the two `feature-flags.spec.ts` tests against `.dcf-ff-badge-baseline` /
      `.dcf-ff-badge-form-state` readouts and `input[name="baselineDenied"|"operationDelete"]`
      switches vs deleting them;
    - rewrite the 22 i18n screenshot scenarios (`feature-flags` 14, `dashboard-builder` 8) to the
      model DOM vs deleting them;
    - include `login.spec.ts:7` in scope (rewritten without the removed `.native-wrapper` click);
    - rewrite the 3 `kanban.keyboard.spec.ts` tests against the board live region with task ids
      `1`..`7`, dropping last-event assertions.
  - Forcing constraint: ticket 07 stays OPEN until the owner reviews.

## Skills to use

- `handoff` — update this handoff when the next session ends.
- `playwright-tests` — spec-by-spec comparison and Playwright suite rules.
- `code-reviewer` — review the ticket 07 commits before closing it.
- `decaf-angular-testing` — validation chain before closing work.

## Artifacts

- Branch: `DECAF-26_control-size-tokens`
- Ticket 07 artifact: `workdocs/ai/artifacts/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs.md`
- Ticket 07 task folder: `workdocs/ai/tasks/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs/`
- Skip inventory: `workdocs/ai/tasks/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs/evidence/SKIP-INVENTORY.md`
- Ticket 03 archive: `workdocs/ai/artifacts/.history/TICKET-11-12-2026-03-playwright-specs-target-removed-feature-routes.md`
- Known failure: `tests/playwright/graph/graph-run-lifecycle.reported.spec.ts:255`
- Uncommitted diff: `tests/playwright/features/helpers.ts`
- Next steps, in order: (a) compare `master` and branch Playwright specs to list what is missing
  here; (b) review ticket 07 commits and run full `npm run playwright` with the owner-run dev
  server on `8110`; (c) decide about the 99 graph `port-map e2e` skips.
