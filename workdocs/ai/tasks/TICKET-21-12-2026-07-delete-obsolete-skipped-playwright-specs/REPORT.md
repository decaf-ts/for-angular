# REPORT — TICKET-21-12-2026-07 (Delete obsolete skipped Playwright specs for model pages)

**Base commit:** af499ee94d71fa759cef3d150f0e2562e02dde85

## Playbook: refactoring

Route: ticket (`workdocs/ai/artifacts/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs.md`,
written this run through the handoff generator; source: owner decision on the skipped Playwright
specs after `TICKET-11-12-2026-03` retargeted the active specs and `a09c7185` consolidated the
demo routes on the page models). Classification order: no existing spec; no data migration and no
public-contract break (test files only, no `src/`); not tiny-fix (more than 2 files); not a defect
fix (the skipped tests are the issue); test files do not count toward the >10 production-file
spec rule and the changed files are all `tests/playwright/**` → ticket route. `refactoring.md`
applies: the test-suite structure changes (obsolete skips deleted, obsolete selectors rewritten)
while product behaviour does not — the contract is that every non-skipped test stays green and
each rewritten test keeps its behaviour claim.

Evidence: `evidence/SKIP-INVENTORY.md` (per-test classification of all 184 skipped tests),
`evidence/BEHAVIOR-CONTRACT.md` (trace, pin, target shape, subtraction list), baseline logs
`evidence/baseline-playwright.log`, `evidence/baseline-tsc.log`, `evidence/baseline-lint.log`,
`evidence/live-server.txt`.

## Pin

- Pin: the existing non-skipped Playwright suite plus the Playwright tests typecheck and lint —
  already committed and green at base; no pin commit needed.
- Commands: `npm run playwright -- --reporter=list` (base: 149 passed, 184 skipped, 1 failed —
  the pre-existing graph CORS environment failure at
  `tests/playwright/graph/graph-run-lifecycle.reported.spec.ts:255`, archived
  `BUG-21-12-2026-09`), `npx tsc --noEmit -p tests/playwright/tsconfig.json` (exit 0),
  `rtk proxy npm run lint` (`All files pass linting.`).
- At the final head the same pin must show: 0 skipped below 108 (7 deleted + 69 rewritten
  active), the 69 rewritten specs passing, the 149 base active tests still passing, and only the
  same graph environment failure.

## Target shape and Decision

One obvious shape per the owner's method (no fix proposals subagent needed): classify every skip
in `tests/playwright/` against the current model pages and
(a) delete the test (and any helper code only it used) when the control or behaviour is gone,
(b) rewrite it against the real DOM when the behaviour still exists under other selectors,
(c) leave it skipped and list it when the skip has another reason (backend, Storybook/static
build environment, known library control-size gap).

Counts (all 184 skipped, `evidence/SKIP-INVENTORY.md`):

- **delete 7**: `kanban.board.spec.ts:17,35,42,55,116` (pointer reorder/commit events, WIP reject
  readout, clear board, add card — the model route has no host commit, no last-event readout and
  no clear/add controls), `kanban.a11y.spec.ts:79` (empty board unreachable without clear),
  `new-pages.a11y.spec.ts:117` (math live result region gone: `MathOutputModel.result` badge has
  no `aria-live`; filed `BUG-21-12-2026-12`).
- **rewrite 69**: calendar 4, new-pages browser 11, new-pages a11y 6, feature-flags 2 +
  i18n-screenshots 14, dashboard-builder 3 + i18n-screenshots 8, kanban board 2, kanban keyboard
  3, kanban a11y 2, scrum browser 8, scrum responsive-a11y 2, user-request 3, login 1. Each
  rewrite targets the model page DOM listed in the inventory (components, labels, `dcf-*` badge
  classes, `input[name=...]` switches, custom comboboxes, no hand-page `data-testid`). Sub-legs
  marked removed in the inventory are dropped (calendar per-item remove → add + clear-day;
  kanban retry-clear, pointer-reorder commit and narrow-viewport drag legs; scrum no-sprint
  placeholder leg).
- **leave 108**: graph suite 99 (21 files — `/features/graph` is still the hand-written graph
  editor page; backend `:3000`, per-engine and static-Storybook lanes), `scrum.storybook.spec.ts`
  8 (static Storybook lane), `scrum.responsive-a11y.spec.ts:123` 1 (known 20 px library checkbox
  target; control exists).

No `src/` change; no public API change; no dependency; no one-way door. Helpers used only by
deleted tests go (e.g. `kanban/helpers.ts` exports after re-checking active callers); empty
files go. No new spec file.

### Flagged decisions

DECISION FLAGGED FOR REVIEW: rewrite `kanban.board.spec.ts:69` (loading/error/retry/read-only
states) and `:96` (narrow viewport) dropping the retry-clears and pointer-reorder assertions vs
deleting them — the states and the responsive board exist on the model route under the radio
control, so the surviving claims are kept; `KanbanHandler` does not wire `retryRequestedEvent`
or the move events, so those legs cannot be asserted.

DECISION FLAGGED FOR REVIEW: rewrite `scrum.browser.spec.ts:250` sprint-2 switching dropping the
no-sprint placeholder/hidden-board leg vs deleting it — sprint switching exists through the
sprint combobox; the model route keeps the last sprint and always renders the board (documented
divergence in `ScrumPageModel.ts`).

DECISION FLAGGED FOR REVIEW: delete `new-pages.a11y.spec.ts:117` (math live result region) vs
rewrite it without the live-region assertion — the live region is a behaviour the model route
lost; deleted per the owner rule and filed `BUG-21-12-2026-12` for `ariaLive: 'polite'` on the
result badge.

DECISION FLAGGED FOR REVIEW: rewrite the two `feature-flags.spec.ts` tests against the decision
readout badges and `input[name="baselineDenied"|"operationDelete"]` switches vs deleting them —
the model route renders no gated hosts, but the gate decisions (hidden field excluded from
controls/values/payload; `@hideOn(DELETE)` decision) are reported by `.dcf-ff-badge-baseline` /
`.dcf-ff-badge-form-state`, matching the active tests' approach.

DECISION FLAGGED FOR REVIEW: rewrite the 22 i18n screenshot scenarios (`feature-flags` 14,
`dashboard-builder` 8) to the model DOM vs deleting them — the routes and the documented keys
still exist; the specs generate the documentation screenshots and must keep working.

DECISION FLAGGED FOR REVIEW: include `login.spec.ts:7` in scope (rewrite without the removed
`.native-wrapper` click) although `/login` is still a hand page — the skip reason is the same
removed-DOM divergence and the login flow exists.

DECISION FLAGGED FOR REVIEW: rewrite the 3 `kanban.keyboard.spec.ts` tests against the board's
live region (`aria-grabbed`, announcements, WIP spoken reason) with task ids `1`..`7`, dropping
the last-event assertions — the keyboard behaviour lives in `NgxDecafKanbanBoard`, but the model
route has no event readout and does not commit moves.

## Throughput / order

Sequential, one implementer, no parallel batches: the rewritten specs share helpers
(`features/helpers.ts`, `scrum/helpers.ts`, `kanban/helpers.ts`) and the same dev server; the
spec files are disjoint but the helper cleanup depends on which tests survive. One implementer is
the smallest safe decomposition (test-only refactor, not worth parallel splits).

## Baseline gates (planner, at base `af499ee9`)

- `npm run playwright -- --reporter=list`: 334 tests — 149 passed, 1 failed
  (`tests/playwright/graph/graph-run-lifecycle.reported.spec.ts:255` STEP 1, console CORS errors
  on `:3000` — pre-existing environment failure recorded in `BUG-21-12-2026-09`), 184 skipped
  (1.0m; `evidence/baseline-playwright.log`). Per-file skip counts in `evidence/SKIP-INVENTORY.md`.
- `npx tsc --noEmit -p tests/playwright/tsconfig.json`: exit 0, no errors
  (`evidence/baseline-tsc.log`).
- `rtk proxy npm run lint`: exit 0, `All files pass linting.` (`evidence/baseline-lint.log`;
  note it covers `src/**`, not `tests/`).
- Dev server `http://localhost:8110/`: HTTP 200 at planner time (`evidence/live-server.txt`);
  owner-run — never start, restart or stop it, never `ng serve`.
- No full unit suite / build / docs at baseline: test-only change, the Playwright suite is the
  gate.

## Complexity

6/10 — test-only refactoring across 14 Playwright spec files (69 rewrites + 7 deletions) against
the model-page DOM, no production code, no public contract, no one-way door; the score reflects
the large DOM/selector surface and the risk of weakened assertions, not production risk.

## Regression test

required: the Playwright specs themselves are the guard. `npm run playwright -- --reporter=list`
at the head must show: the 7 deleted tests gone, the 69 rewritten tests active and passing
(skipped 184 → 108, passed 149 → 218, same single pre-existing graph CORS failure), the base 149
active tests still passing, with each rewritten test keeping its behaviour claim (no weakened or
silently dropped assertion beyond the inventory's marked sub-legs). `npx tsc --noEmit -p
tests/playwright/tsconfig.json` and `rtk proxy npm run lint` stay green.

## Tokens

- planner: not available
- implementer: not available
