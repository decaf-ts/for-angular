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

## Implementer completion report (reconstructed by the planner in fix round 1)

The first implementer stopped before writing its completion report and its `after-*` logs
(`REVIEW-21-12-2026.md`, finding 4). The planner reconstructed this report on 2026-12-21 from the
ticket-07 commits (`git show`), the working tree and the reviewer's head logs in `evidence/`. The
fix-round implementer appends its own results under `## Fix round 1 — implementer report`.

### Structure changed

- 14 Playwright spec files and 2 helpers under `tests/playwright/` changed; 7 tests deleted from 3
  files; 69 skipped tests rewritten to active tests against the model-route DOM; 108 left skipped;
  no new spec file.
- Helpers trimmed/stabilized: `tests/playwright/kanban/helpers.ts` lost the unused exports (46
  lines removed); `tests/playwright/features/helpers.ts` `openRoute` parks the pointer away from
  the collapsed sidebar rail after navigation (`75956ed3`, `71942054`).
- No `src/` change by ticket 07. Commits in `af499ee9..9f6956e3` touching
  `src/app/models/MathPageModel.ts` (+ its spec) belong to `BUG-21-12-2026-12`, out of scope.

### Counts (base `af499ee9`, 184 skipped)

- **deleted 7** (`5a08e736`, 3 files, 136 deletions):
  - `tests/playwright/kanban/kanban.board.spec.ts`: pointer same-column reorder; pointer
    cross-column drag; WIP-limited pointer drop; empty column and cleared board; add-card control
    (controls/host commits absent on `KanbanHandler`).
  - `tests/playwright/kanban/kanban.a11y.spec.ts`: empty board has no axe violations (no clear
    control; fixed 7-task list).
  - `tests/playwright/features/new-pages.a11y.spec.ts`: math live result region (model badge had
    no `aria-live`; `BUG-21-12-2026-12`).
- **rewritten 69** (mode-route DOM): calendar browser 4; new-pages browser 11; new-pages a11y 6;
  feature-flags 2 + i18n screenshots 14; dashboard-builder 3 + i18n screenshots 8; kanban board
  2; kanban keyboard 3; kanban a11y 2; scrum browser 8; scrum responsive-a11y 2; user-request 3;
  login 1.
- **left 108** (see reasons below): graph 99; scrum storybook 8; checkbox 20 px 1.

### Left-skipped tests (108) and reasons

- **Graph suite, 99 skipped tests in 21 files** — `/features/graph` is still the hand-written
  graph editor page (`src/app/pages/graph`), not a model page; skips cover graph-editor DOM,
  the unavailable real graph backend on `:3000`, the per-engine lane and the static Storybook
  lane. Per file: `a11y` 8, `base-node` 2, `boundary-drag` 1, `canvas-run` 2,
  `console-dock-layout` 2, `graph-node-inspection` 5, `graph-run-lifecycle.reported` 8,
  `graph-run` 9, `graph-storybook-play` 6, `graph.i18n-screenshots` 20, `mobile-responsive` 2,
  `node-boundary-input` 1, `node-face` 3, `node-foreach` 4, `node-geometry` 1,
  `node-split-code` 2, `node-until` 9, `node-while` 9, `palette-search` 1, `port-visibility` 1,
  `text-pipeline-backend` 3 (`SKIP-INVENTORY.md` LEAVE section, lines 219-248).
- **Scrum Storybook, 8 skipped tests** — `tests/playwright/scrum/scrum.storybook.spec.ts:99,111,121,130,139,149,158,170`
  verify stories against the built static Storybook (`dist/storybook/for-angular` on `:6107`);
  not model pages and no static build served.
- **Known control-size gap, 1 skipped test** — `tests/playwright/scrum/scrum.responsive-a11y.spec.ts:123`
  (checkbox labels at least 24 CSS px): the control exists at 20 CSS px
  (`ngx-decaf-checkbox h-5`); documents the known library gap, not a removed control.

### Commits (ticket 07 only; base `af499ee9`, reviewed head `9f6956e3`)

- `5a08e736` `test(playwright): remove obsolete skipped model-page specs`
- `9bc56ad6` `test(playwright): retarget calendar skipped specs to model routes`
- `75956ed3` `test(playwright): retarget new-pages skipped specs to model routes`
- `90294649` `test(playwright): retarget scrum skipped specs to model routes`
- `c72b9ba7` `test(playwright): retarget kanban skipped specs to model routes`
- `834ce18d` `test(playwright): retarget feature-flags skipped specs to model routes`
- `dd6b1952` `test(playwright): retarget dashboard-builder skipped specs to model routes`
- `b60bb502` `test(playwright): retarget user-request and login skipped specs`
- `71942054` `test(playwright): park the pointer away from the collapsed rail after a route opens`
  (ticket-07 helper stabilization, committed with `Status: in progress`)

### Proofs (recorded logs in `evidence/`; implementer `after-*` logs absent)

- Baseline at `af499ee9` (`evidence/baseline-playwright.log`): 334 tests — 149 passed, 1 failed
  (`tests/playwright/graph/graph-run-lifecycle.reported.spec.ts:255` STEP 1, pre-existing graph
  CORS environment failure), 184 skipped, 1.0m. `evidence/baseline-tsc.log` exit 0;
  `evidence/baseline-lint.log` `All files pass linting.`; `evidence/live-server.txt` HTTP 200.
- Head at `9f6956e3` (`evidence/review-head-playwright.log`): 327 tests — 216 passed, 108 skipped,
  3 failed, 1.3m, exit 1. Failures: `tests/playwright/features/new-pages.a11y.spec.ts:81` charts
  axe `nested-interactive`; `:152` calendar axe `color-contrast`; the same pre-existing graph
  CORS STEP 1 at `graph-run-lifecycle.reported.spec.ts:255`.
- `evidence/review-head-tsc.log`: `TSC_EXIT=0`. `evidence/review-head-lint.log`:
  `All files pass linting.` `LINT_EXIT=0`.
- Classification probes (REVIEW-21-12-2026): 108 runtime skipped match the LEAVE inventory; no
  `test.skip`/`describe.skip`/`SKIP(` added by the ticket diff; no `test.only`; no added
  `waitForTimeout`; no base-active test deleted.

### Deviations from the plan

1. Completion report and `after-*` continuation logs missing (REVIEW finding 4); reconstructed by
   the planner in this section.
2. `kanban/kanban.board.spec.ts` narrow-viewport test was rewritten to assert stacked columns
   (`scrollWidth <= clientWidth`) instead of the inventory's scrollable claim (REVIEW finding 3);
   fix round 1 restores the original claim and fixes the product regression.
3. `dashboard-builder.spec.ts` kept the title `compose a dashboard from the palette and persist
   it (create -> read)` without asserting persistence; fix round 1 applies the honest title and
   raises the flagged decision; the lost persistence is `BUG-22-12-2026-03`.
4. The head run has 216 passed instead of the expected 218 because the rewritten charts and
   calendar a11y tests fail (REVIEW findings 1-2, out of ticket-07 scope). Charts is fixed and
   closed under `BUG-22-12-2026-01` (`2ec6dfdb`, `7be48b7d`); calendar is in flight under another
   ticket (`src/calendar/**` uncommitted edits must never be staged here).
5. `71942054` carries `Status: in progress` in its body; it is ticket-07 helper work and stays in
   the ticket history.
6. Out-of-ticket commits in the same range: `BUG-21-12-2026-12`
   (`src/app/models/MathPageModel.ts` `ariaLive: 'polite'` + spec).

### Flagged decisions and REVIEW-21-12-2026 recommendations

1. Kanban board loading/error/retry/read-only + narrow viewport rewrite — REVIEW: accept with
   revision; the narrow claim was flipped (finding 3). Fixed in fix round 1.
2. Scrum sprint-2 switching dropping the no-sprint placeholder leg — REVIEW: accept (documented
   divergence in `ScrumPageModel.ts`).
3. Delete `new-pages.a11y.spec.ts:117` math live region test — REVIEW: accept; `ariaLive: 'polite'`
   was restored in `c17c6022`, consider re-adding the assertion in a follow-up.
4. Feature-flags rewrite against `.dcf-ff-badge-*` decision readouts — REVIEW: accept.
5. 22 i18n screenshot scenario rewrites — REVIEW: accept (all 22 pass at head).
6. Include `login.spec.ts:7` — REVIEW: accept.
7. Kanban keyboard live-region rewrite — REVIEW: accept (`aria-grabbed` is intentionally not
   rendered; WIP text is the real i18n string).
8. Unraised at first delivery, raised in fix round 1: dashboard-builder persistence claim/title —
   honest title renamed; persistence regression filed `BUG-22-12-2026-03`.

### Documented symbols

Module-header / JSDoc comments updated in all 14 rewritten spec files and both helpers:
`tests/playwright/dashboard-builder.spec.ts`,
`tests/playwright/dashboard-builder.i18n-screenshots.spec.ts`,
`tests/playwright/feature-flags.spec.ts`,
`tests/playwright/feature-flags.i18n-screenshots.spec.ts`,
`tests/playwright/features/calendar.browser.spec.ts`, `tests/playwright/features/helpers.ts`
(`openRoute` JSDoc), `tests/playwright/features/new-pages.a11y.spec.ts`,
`tests/playwright/features/new-pages.browser.spec.ts`,
`tests/playwright/kanban/kanban.a11y.spec.ts`, `tests/playwright/kanban/kanban.board.spec.ts`,
`tests/playwright/kanban/kanban.keyboard.spec.ts`, `tests/playwright/kanban/helpers.ts`,
`tests/playwright/login.spec.ts`, `tests/playwright/scrum/scrum.browser.spec.ts`,
`tests/playwright/scrum/scrum.responsive-a11y.spec.ts`,
`tests/playwright/user-requests/user-request.spec.ts`. Removed tests took their reason comments
with them. No production symbols documented (tests-only delivery).

### Tokens (first round)

- implementer: not available

---

## Fix round 1 — planner decision (REVIEW-21-12-2026)

**Fix-round base commit:** `0f96497912d40349e2ff3448ee39528020f4289c` (planner docs commit; the
baseline gates below were measured at `7be48b7d` before the planner docs commits `46b6d3ba` and
`0f964979`, whose tree carries the same code; branch `DECAF-26_newForAngular`, worked in place).
Task base stays `af499ee9`. Review: `REVIEW-21-12-2026.md` (CHANGES REQUESTED,
findings 1-4). Findings 1 (charts) and 2 (calendar) are out of scope: charts closed under
`BUG-22-12-2026-01` (`2ec6dfdb`, `7be48b7d`), calendar handled in flight by another ticket
(`src/calendar/**` edits belong to it and are never staged here).

Uncommitted edits present at planning time, from the stopped implementer:
`tests/playwright/dashboard-builder.spec.ts` (title renamed to
`compose a dashboard from the palette and switch to read mode (create -> view)`) — sound, keep and
commit; `tests/playwright/kanban/kanban.board.spec.ts` (a `DECISION FLAGGED FOR REVIEW` comment
claiming the stacked layout is the rendered one) — not sound: it contradicts the finding 3
decision below and is replaced by the restored test claim and the product fix.

### Finding 3 — kanban narrow viewport (product regression, fix here)

- Master (read-only checkout `/home/demerson/development/_outros/for-angular`) keeps the board row
  horizontal and the columns fixed-width at every viewport: `kanban-board.component.scss:18-26`
  sets `.dcf-kanban__board { display:flex; overflow-x:auto; ... }` with no narrow-viewport media
  query; `kanban-column.component.scss:1-14` sizes the column host
  (`flex: 0 0 18rem; min-width: 16rem; max-width: 22rem`). `kanban.page.html` wraps the board with
  no stacking rule.
- Branch: `src/kanban/components/kanban-board/theme.ts:44` carries
  `max-[640px]:flex-col max-[640px]:overflow-x-visible max-[640px]:overflow-y-visible` on the
  board slot (and `max-[640px]:h-auto`), stacking the four columns vertically below 640 px; the
  column theme `src/kanban/components/kanban-column/theme.ts:42` adds
  `max-[640px]:h-auto max-[640px]:w-full max-[640px]:max-w-none max-[640px]:basis-auto`. The
  branch's only existing column-host sizing is the harness board's descendant-variant pattern at
  `src/harness-ui/board/harness-board-page/theme.ts:209`
  (`min-[641px]:[&_ngx-decaf-kanban-column]:flex-[0_0_16.5rem] ... min-w-[15rem] ... max-w-[18rem]`).
  Reproduced by the stopped implementer on the live route at 420x800: 4 columns stacked at
  distinct tops, board `scrollWidth === clientWidth` (recorded in its uncommitted comment).
- Decision: this is a product regression vs master. Product fix in the component theme (Tailwind
  utilities only; `decaf-angular-styling`: upstream SCSS stays commented out, never activated):
  remove `max-[640px]:flex-col`, `max-[640px]:overflow-x-visible` and
  `max-[640px]:overflow-y-visible` from `kanbanBoardTheme.board` (keep `overflow-x-auto`, `snap-x`,
  `max-[640px]:h-auto`), and add the narrow-width column host sizing mirroring the harness
  analog: `max-[640px]:[&_ngx-decaf-kanban-column]:flex-[0_0_16.5rem]`,
  `max-[640px]:[&_ngx-decaf-kanban-column]:min-w-[15rem]`,
  `max-[640px]:[&_ngx-decaf-kanban-column]:max-w-[18rem]`. Desktop (`>= 641px`) layout stays
  unchanged; the three kanban README responsive statements are updated; `src/assets/core.css` is
  regenerated with `npm run build:lib-css` (new arbitrary variants) and `npm run check:lib-css`
  stays green. Do not touch `kanbanColumnTheme.root` (its narrow classes are harmless on the
  inner card) and do not activate the commented SCSS.
- Test: restore the original title and claim from base `af499ee9` in
  `tests/playwright/kanban/kanban.board.spec.ts`:
  `narrow viewport keeps columns horizontally scrollable and usable`; at 420x800 assert 4
  `.dcf-kanban-column` elements, `.dcf-kanban-board` `scrollWidth > clientWidth`, and cards
  visible (`[data-kanban-task-id]` count 7 / task `1` visible); keep the
  `responsive-narrow.png` screenshot and the `resetBoard` afterEach; drop only the pointer-reorder
  drag leg the inventory marks removed (`SKIP-INVENTORY.md:142`); selector is `.dcf-kanban-board`
  (model DOM), not the old `.dcf-kanban__board`. Delete the uncommitted `DECISION FLAGGED` comment
  and the stacked-layout title/assertions. Commit the restored failing test first (red proof
  against the current theme), then the theme fix (green).

### Finding 4 — implementer completion report

Appended above as `## Implementer completion report (reconstructed by the planner in fix round 1)`
with counts deleted 7 / rewritten 69 / left 108, left-skip reasons, the 9 ticket commits, proofs
from `evidence/`, deviations, flagged decisions and documented symbols. The fix-round implementer
appends its own results under `## Fix round 1 — implementer report` and records its `after-*`
logs in `evidence/`.

### Dashboard-builder persistence and title (honest title + flag)

- Master persisted the composition: `dashboard-builder.page.ts:20,72-79,85-86,108-112,129`
  (`localStorage` key `dashboard-builder:composition`; save persists, Read/Update/Delete restore or
  clear it; master spec `:27-45` and `:63-69` exercise save and the `Read` button).
- Branch lost it: `BuilderDashboardModel` (`src/app/models/BuilderDashboardModel.ts:25-31`) has no
  handler and `AppRoutes.ts:245-250` wires no consumer; `handleSave` only emits `saveEvent` and
  `submitEventEmit` (`src/builders/dashboard/builder-dashboard.component.ts:907-916`); Close
  enters view mode without saving (`:743-745`). Regression filed as
  `BUG-22-12-2026-03-dashboard-builder-save-persistence-lost.md`.
- Decision for this round: honest title + flagged decision. Keep the uncommitted rename to
  `compose a dashboard from the palette and switch to read mode (create -> view)` in
  `tests/playwright/dashboard-builder.spec.ts` (module header already states the route has no save
  consumer; add a pointer to `BUG-22-12-2026-03`), commit it, and record the flag with restoring
  persistence as the alternative (tracked in `BUG-22-12-2026-03`, out of this Playwright-scope
  ticket unless the owner promotes it). Do not restore persistence in this round.

### Suspected regressions for owner decision (not fixed in this round)

Rewritten ticket-07 tests that dropped claims/branches only because the branch differs from master
(`workdocs/ai/analisys/playwright-master-vs-branch-21-12-2026.md`, "Sub-legs dropped / claims
changed", items 1-7). Do not fix these without the owner's ok; each stays as is unless instructed:

1. `tests/playwright/kanban/kanban.board.spec.ts` host states (master:72 -> HEAD:16): dropped
   Retry clearing the alert and emitting `retryRequested` in the last-event readout, and the
   read-only Space rejection readout `taskMoveRejected: task-1 readonly`; `KanbanHandler`
   subscribes neither `retryRequestedEvent` nor the move/rejection events and the model route has
   no last-event readout (`src/app/handlers/KanbanHandler.ts:140-158`).
2. `tests/playwright/kanban/kanban.keyboard.spec.ts` (3 tests): last-event assertions dropped for
   the same route gap (`KanbanHandler` has no event readout).
3. `tests/playwright/scrum/scrum.browser.spec.ts:245` sprint switching: no-sprint placeholder /
   hidden-board leg dropped (documented divergence in `ScrumPageModel.ts`); related, `ScrumHandler.sync`
   sets the card error to the raw literal `'error'`, so the assertions `toContainText('error')` are
   weaker than the inventory's human message `The sprint could not be loaded. Try again.`
   (`ScrumHandler.ts`, review note).
4. `tests/playwright/features/calendar.browser.spec.ts:90` add event: master removed only the
   added event via `Remove Coverage event` keeping `Design review`; HEAD clears the whole day via
   `Clear day events` (no per-item remove on the model route, `CalendarHandler.ts:232`).
5. `tests/playwright/feature-flags.spec.ts` 3 tests (HEAD:154/164/203): master asserted the gated
   hosts exist/disappear in the DOM; HEAD asserts only decision readout badges because the model
   route renders no gated hosts (`FeatureFlagsHandler.ts:175-232`).
6. `tests/playwright/dashboard-builder.spec.ts` (3 tests) and
   `dashboard-builder.i18n-screenshots.spec.ts`: palette 3 -> 2 entries
   (`src/app/dashboard-palette.ts`), inline confirm card -> `ion-modal`, save emits only and Close
   enters view mode; persistence/read-back lost — tracked in `BUG-22-12-2026-03`.
7. `tests/playwright/features/new-pages.a11y.spec.ts`: math live-region test deleted
   (master:125) although `MathOutputModel.result` regained `ariaLive: 'polite'` in `c17c6022`
   (`src/app/models/MathPageModel.ts:129`); the live-region claim is untested on the model route
   (consider re-adding a rewritten assertion).

### Complexity (fix round 1)

5/10 — 6 planned code/doc files (one component theme file + generated `core.css` + three READMEs +
two Playwright spec files, plus `REPORT.md`): a shared kanban theme class string consumed by the
scrum board/backlog and harness board (regression risk, guarded by scoped consumer specs), no
public API change, no one-way door, no backend. Requires the primary implementer (score 5) and the
scoped consumer gate on `scrum.responsive-a11y.spec.ts`.

### Regression test (fix round 1)

required: the restored `tests/playwright/kanban/kanban.board.spec.ts` narrow-viewport test
(`narrow viewport keeps columns horizontally scrollable and usable`, asserting
`scrollWidth > clientWidth` on `.dcf-kanban-board` at 420x800) guards the kanban narrow-layout
regression; it must be committed alone first and seen failing on the current branch theme, then
passing after the theme fix. `tests/playwright/dashboard-builder.spec.ts` keeps the honest
create -> view claim active. Existing unit guards: `src/kanban/components/kanban-*/kanban-*.spec.ts`
(theme slots) and `tests/playwright/scrum/scrum.responsive-a11y.spec.ts` (shared-theme consumer).

### Files to change (fix round 1)

- tests/playwright/kanban/kanban.board.spec.ts
- tests/playwright/dashboard-builder.spec.ts
- src/kanban/components/kanban-board/theme.ts
- src/kanban/components/kanban-board/README.md
- src/kanban/components/kanban-column/README.md
- src/kanban/README.md
- src/assets/core.css
- workdocs/ai/tasks/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs/REPORT.md

### Fix-round baseline gates (planner, at `7be48b7d` with the stopped implementer's uncommitted edits; code base `0f964979`)

- `npm run playwright -- --reporter=list tests/playwright/kanban/kanban.board.spec.ts tests/playwright/dashboard-builder.spec.ts`:
  5 passed (2 kanban.board incl. the stacked-layout test, 3 dashboard-builder), 8.5s, exit 0
  (`evidence/fix-baseline-playwright.log`). The stacked narrow test passing is the broken layout
  baseline.
- `rtk proxy npx tsc --noEmit -p tests/playwright/tsconfig.json`: exit 0
  (`evidence/fix-baseline-tsc.log`).
- `rtk proxy npm run lint`: exit 0, `All files pass linting.` (`evidence/fix-baseline-lint.log`).
- Dev server `http://localhost:8110/`: HTTP 200 (owner-run; never start/restart/stop it, never
  `ng serve`). No full suite, no library build, no storybook build.

## Fix round 2 — planner decision (premise change + BUG-22-12-2026-03)

**Fix-round 2 base commit:** `7af332babffc7e820837af7239a9ce2af4661f3d` (HEAD when this round
starts; branch `DECAF-26_newForAngular`, worked in place; task base stays `af499ee9`; round-1
review base stays `0f964979`). Other-ticket commits in `dc9e4fa2..7af332ba` — calendar
`b0e8eaad`/`c20caa5b`/`7af332ba` (BUG-22-12-2026-02) — are out of scope and are never touched or
staged here. `src/calendar/**` belongs to that ticket: never touch it.

### Owner correction (binding, overrides the round-1 planner decision)

Owner sentence, verbatim: "the master components were other components". Master's kanban,
calendar and dashboard-builder components are NOT valid references. The criteria for this round
are: our own component contract (README, theme.ts, specs, git log of `src/kanban/**`), the skip
inventory, and WCAG. Calendar is another ticket (BUG-22-12-2026-02): never touch `src/calendar/**`.

### Finding 3 — kanban narrow viewport (premise reversed: stacking is our contract)

Evidence from our own contract at `7af332ba` / base `af499ee9`:

- `src/kanban/components/kanban-board/theme.ts:44` — board slot carries
  `max-[640px]:flex-col max-[640px]:overflow-x-visible max-[640px]:overflow-y-visible` (columns
  stack below 640 px); JSDoc `:11` "mobile stack" and `:36` "narrow-screen column stack".
- `src/kanban/components/kanban-column/theme.ts:42` — column root carries
  `max-[640px]:h-auto max-[640px]:w-full max-[640px]:max-w-none max-[640px]:basis-auto`.
- `src/kanban/components/kanban-board/README.md:119` — "The component styles retain
  narrow-screen stacking"; `src/kanban/components/kanban-column/README.md:54-56` — "fixed desktop
  width and fills the available width below 640px"; `src/kanban/README.md:42` — "narrow-screen
  reflow".
- History: those classes/docs came in with the entry-point sync `73499f29` (2026-12-10) and are
  unchanged at `af499ee9`; `git log -S 'max-[640px]:flex-col' -- src/kanban/components/kanban-board/theme.ts`
  → `73499f29` only. No component spec promises horizontal scrolling; the scrollable claim comes
  only from the retired hand-written demo page test (`tests/playwright/kanban/kanban.board.spec.ts`
  at `af499ee9`, skipped, `.dcf-kanban__board` selector).
- WCAG 1.4.10 Reflow: content at 320 CSS px must not require two-dimensional scrolling; stacking
  the four columns is the reflow-friendly layout, horizontal scrolling at 420 px is not.
- `evidence/SKIP-INVENTORY.md:142` took the scrollable claim from the skipped base test; the owner
  correction supersedes it (the inventory stays as the historical record).

Decision: stacking is intentional and documented in our component contract. Keep the product code
at HEAD (no `src/kanban` change, no `src/assets/core.css` regeneration). Discard the uncommitted
round-1 product edits (restore to HEAD, path by path):
`src/kanban/components/kanban-board/theme.ts`, `src/kanban/components/kanban-board/README.md`,
`src/kanban/components/kanban-column/README.md`, `src/kanban/README.md`, `src/assets/core.css`.
Revert `dc9e4fa2c835ccd8ffc6014368c07dd2ec6edbfc` (restored the scrollable test) with a NEW commit
(never rewrite history) so the stacked narrow test from `c72b9ba7` is back:
`narrow viewport stacks the four columns without horizontal overflow` — 4 `.dcf-kanban-column`,
`.dcf-kanban-board` `scrollWidth <= clientWidth + 1`, 4 distinct ascending column tops, cards
visible (`[data-kanban-task-id]` first and task `1`), `responsive-narrow.png` screenshot and the
`resetBoard` afterEach kept. No red-first step for this revert: the stacked test passes on HEAD's
theme and the reverted test is the equivalence proof that the product contract is unchanged.

DECISION FLAGGED FOR REVIEW (owner-approved premise): keep the documented stacked narrow layout
and revert the scrollable test claim vs restoring horizontal scrolling. Owner's binding
correction: "the master components were other components" — our READMEs/theme and WCAG 1.4.10
Reflow define the contract; master kanban is not a reference and the base skipped hand-page test
does not bind the model route.

### BUG-22-12-2026-03 — dashboard-builder save persistence (fix here and close)

- User-visible promise: the editor renders a Save Dashboard button
  (`src/builders/dashboard/builder-dashboard.component.html:262-269`,
  `component.dashboard.save` = "Save Dashboard"); `src/builders/dashboard/README.md`
  ("Persistence shape") says Save emits the serialized `DashDocument` through `saveEvent` plus
  `submitEventEmit` and "storage belongs to the consumer (repository/adapter)". The route
  `BuilderDashboardModel` (`src/app/models/BuilderDashboardModel.ts`) wires NO consumer, so Save
  is a no-op for the user: no storage, no state change, no feedback; nothing can be read back.
  So it is a bug to fix in this round, in the demo app only.
- Fix (demo app; no `src/builders/**` or library changes): add
  `src/app/handlers/BuilderDashboardHandler.ts` (per `decaf-angular-pages` +
  `decaf-angular-renderer/references/handler-driven-state.md`) and wire
  `@uihandlers({ [ComponentEventNames.Render]: BuilderDashboardHandler, [ComponentEventNames.Submit]: BuilderDashboardHandler })`
  on `BuilderDashboardModel` (`toFieldDefinition` puts class handlers into root props; the
  handler class defines instance members `render` and `handle` — the `SubmitEvent` key resolves
  to the `handle` fallback). Handler contract:
  - `STORAGE_KEY = 'dashboard-builder:composition'`.
  - `render(component, name, value)`: detect the builder by shape (`placements` writable signal,
    `mode` + `cols` model signals, `saveEvent`/`restoreDocument`), reset the static capture when
    a new instance renders, read the stored document (guarded `localStorage` + `JSON.parse`; any
    failure or a payload whose `placements` is not an array is ignored), and when present restore
    through public signals: `cols.set(saved.cols)` (positive-integer guard),
    `placements.set(saved.placements)`, `mode.set('view')`. The view renders `viewModel()` from
    the live placements mirror; clicking Edit re-materializes GridStack from the same mirror. No
    saved document: leave edit mode untouched.
  - `handle(event, data, clazz, role)` (the submit fallback; do NOT call `clazz.submit` — this
    route has no repository and the handler owns storage): for `OperationKeys.DELETE` remove the
    key and reset the captured builder (`placements.set([])`, `mode.set('edit')`); for any other
    role, when `data` is a `DashDocument`-shaped payload (`name` string, `placements` array),
    write `JSON.stringify(data)` to `localStorage` and set the captured builder
    `mode.set('view')` (Save -> read surface, palette gone, the original create -> read flow).
  - Update `BuilderDashboardModel.ts` module header to state the handler owns localStorage
    persistence and restores the saved composition on route entry.
  - Unit spec `src/app/handlers/BuilderDashboardHandler.spec.ts` (fake builder with signals +
    localStorage): restore on render (cols/placements/mode view); no saved document leaves edit;
    invalid JSON ignored; submit persists and switches to view; DELETE clears; a new instance
    resets statics.
  - Playwright `tests/playwright/dashboard-builder.spec.ts`: restore the original test title
    `compose a dashboard from the palette and persist it (create -> read)` and prove create ->
    read again: compose one tile, Save -> `.dcf-builder-dashboard-palette` count 0,
    `.dcf-builder-dashboard-read` visible, `localStorage['dashboard-builder:composition']` holds
    a `DashDocument` with 1 placement; navigate to the route again through the app menu
    (`loginAndNavigate`; a direct `page.reload()` 404s — no SPA fallback) and assert the saved
    composition is rendered again in view mode (`.dcf-builder-dashboard-read ngx-decaf-card`
    count 1, palette absent, read surface visible). Update the module header (no more "no save
    consumer"). Keep the delete-confirmation and read-mode tests. Never weaken.
  - The uncommitted title rename in `tests/playwright/dashboard-builder.spec.ts` is replaced by
    this restored test.
- Palette 3 -> 2 entries (`src/app/dashboard-palette.ts`): not part of this bug; no change.
- Close: after the reviewer approves, the orchestrator moves
  `workdocs/ai/artifacts/BUG-22-12-2026-03-dashboard-builder-save-persistence-lost.md` to
  `workdocs/ai/artifacts/.history/` in the closing commit (no bug stays open).

### Finding 4 — implementer completion report

The reconstructed completion report is present in this file (`## Implementer completion report
(reconstructed by the planner in fix round 1)`): counts deleted 7 / rewritten 69 / left 108,
left-skip reasons, the ticket commits, proofs with log paths, deviations, flagged decisions and
documented symbols. Findings 1-2 of REVIEW-21-12-2026 are resolved out of scope (charts
`2ec6dfdb`/`7be48b7d`; calendar `c20caa5b`, BUG-22-12-2026-02). The round-2 implementer appends
`## Fix round 2 — implementer report` (created/changed files, commits, proofs, deviations,
flagged decisions, documented symbols, tokens) and fills the round-2 Tokens line.

### Complexity (fix round 2)

4/10 — demo-app only: one new handler (+ unit spec), one model decorator/import, the restored
dashboard-builder Playwright test and the kanban test revert; no library, no `src/kanban` product
change, no public contract, no one-way door. The score reflects the custom Angular handler
signals + localStorage integration and the red-first persistence proof.

### Regression test (fix round 2)

required: `tests/playwright/dashboard-builder.spec.ts` `compose a dashboard from the palette and
persist it (create -> read)` is the regression test for BUG-22-12-2026-03 (persistence shipped
once, lost in route consolidation): it must be committed first and fail on the current code (Save
persists nothing; re-entry does not restore), then pass after the handler + `@uihandlers` wiring;
`src/app/handlers/BuilderDashboardHandler.spec.ts` proves the handler contract. The reverted
`tests/playwright/kanban/kanban.board.spec.ts` stacked narrow test stays active and passing.

### Files to change (fix round 2)

- src/app/handlers/BuilderDashboardHandler.ts
- src/app/handlers/BuilderDashboardHandler.spec.ts
- src/app/models/BuilderDashboardModel.ts
- tests/playwright/dashboard-builder.spec.ts
- tests/playwright/kanban/kanban.board.spec.ts
- workdocs/ai/tasks/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs/REPORT.md

### Fix-round 2 baseline gates (planner, at `7af332ba` with the stopped implementer's uncommitted edits)

- `npm run playwright -- --reporter=list tests/playwright/kanban/kanban.board.spec.ts tests/playwright/dashboard-builder.spec.ts`:
  5 passed, 7.2s, exit 0 (`evidence/fix2-baseline-playwright.log`). At that moment the working
  tree carried the round-1 scrollable kanban product edits + the `dc9e4fa2` scrollable test; the
  plan discards those and reverts `dc9e4fa2`, restoring the stacked test against the unchanged
  HEAD theme (passes as it did at `c72b9ba7`).
- `rtk proxy npx tsc --noEmit -p tests/playwright/tsconfig.json`: exit 0
  (`evidence/fix2-baseline-tsc.log`).
- `rtk proxy npx tsc -p tsconfig.app.json --noEmit`: exit 0
  (`evidence/fix2-baseline-tsc-app.log`).
- `rtk proxy npm run lint`: exit 0, `All files pass linting.` (`evidence/fix2-baseline-lint.log`).
- `npm run test:fast -- --include='**/builder-dashboard.component.spec.ts'`: 1 file, 33 passed
  (`evidence/fix2-baseline-unit-builder.log`).
- `npm run test:app`: 67 files, 390 passed, 19.56s (`evidence/fix2-baseline-test-app.log`);
  includes the `BuilderDashboardModel` consumers `src/app/AppRoutes.spec.ts` and
  `src/app/models/ngx-providers.spec.ts`.
- Dev server `http://localhost:8110/`: HTTP 200 (owner-run; never start/restart/stop it, never
  `ng serve`). No full unit suite, no full Playwright in the implementer, no library/app builds,
  no Storybook build, no `npm run docs`.

## Fix round 2 — implementer report

Base `7af332babffc7e820837af7239a9ce2af4661f3d`; four commits, in place on `DECAF-26_newForAngular`.

### Files created / changed / deleted

- Restored to HEAD (uncommitted round-1 scrollable product edits discarded, no content change):
  `src/kanban/components/kanban-board/theme.ts`,
  `src/kanban/components/kanban-board/README.md`,
  `src/kanban/components/kanban-column/README.md`, `src/kanban/README.md`,
  `src/assets/core.css` (`git diff -- src/kanban src/assets/core.css` empty afterwards).
- Changed: `tests/playwright/kanban/kanban.board.spec.ts` (revert of `dc9e4fa2`; byte-identical to
  `git show dc9e4fa2^:tests/playwright/kanban/kanban.board.spec.ts`).
- Changed: `tests/playwright/dashboard-builder.spec.ts` (restored title
  `compose a dashboard from the palette and persist it (create -> read)`, persistence + menu
  re-entry assertions, module header; `loginAndNavigate` gained an optional ready selector).
- Created: `src/app/handlers/BuilderDashboardHandler.ts`,
  `src/app/handlers/BuilderDashboardHandler.spec.ts`.
- Changed: `src/app/models/BuilderDashboardModel.ts` (`@uihandlers` render + submit wiring,
  module header, `static ngxProviders` and `../dashboard-palette` import kept).
- Changed: `REPORT.md` (this section and the round-2 Tokens line). Evidence logs created under
  `evidence/`: `fix2-after-kanban-revert.log`, `fix2-before-dashboard-builder.log`,
  `fix2-after-playwright.log`, `fix2-after-test-app.log`, `fix2-after-unit-lib.log`,
  `fix2-after-check-lib-css.log`, `fix2-after-tsc.log`, `fix2-after-tsc-app.log`,
  `fix2-after-lint.log`.
- No `src/kanban/**` product change, no `src/builders/**` or `src/lib/**` change, no
  `src/app/dashboard-palette.ts` change, no seeds, no `src/calendar/**` touch, no deletion of
  tracked files.

### Commits

- `f712490f` `DECAF-26 test(playwright): restore kanban stacked narrow viewport claim` — revert of
  `dc9e4fa2` with a new commit.
- `cde844f1` `DECAF-26 test(playwright): restore dashboard builder save persistence claim` — red
  test first.
- `ec5c312d` `DECAF-26 fix(dashboard-builder): persist and restore saved dashboard composition` —
  handler + `@uihandlers` wiring + unit spec.
- (this commit) `DECAF-26 docs(report): record ticket 07 fix round 2` — report + Tokens line.

### Proofs (output pasted verbatim from `evidence/fix2-*.log`)

1. Kanban revert (`npm run playwright -- --reporter=list tests/playwright/kanban/kanban.board.spec.ts`,
   `evidence/fix2-after-kanban-revert.log`):

   ```
   Running 2 tests using 2 workers

     ✓  1 [chromium] › tests/playwright/kanban/kanban.board.spec.ts:46:1 › narrow viewport stacks the four columns without horizontal overflow (1.8s)
     ✓  2 [chromium] › tests/playwright/kanban/kanban.board.spec.ts:16:1 › host-controlled loading, error, retry, and read-only states (2.1s)

     2 passed (5.4s)
   ```

2. Dashboard red proof before the handler
   (`npm run playwright -- --reporter=list tests/playwright/dashboard-builder.spec.ts`,
   `evidence/fix2-before-dashboard-builder.log`):

   ```
   Running 3 tests using 3 workers

     ✓  3 [chromium] › tests/playwright/dashboard-builder.spec.ts:80:1 › read mode renders the saved composition with no editing affordances (2.5s)
     ✓  1 [chromium] › tests/playwright/dashboard-builder.spec.ts:65:1 › delete confirmation removes a placed component (3.1s)
     ✘  2 [chromium] › tests/playwright/dashboard-builder.spec.ts:36:1 › compose a dashboard from the palette and persist it (create -> read) (7.5s)

     1) [chromium] › tests/playwright/dashboard-builder.spec.ts:36:1 › compose a dashboard from the palette and persist it (create -> read) 

       Error: expect(locator).toHaveCount(expected) failed
       Expected: 0
       Received: 1
     1 failed
     2 passed (10.9s)
   ```

   (Save left the editor open: no handler persisted or switched to view mode.)

3. Final scoped Playwright head (`evidence/fix2-after-playwright.log`):

   ```
     1 skipped
     16 passed (12.2s)
   ```

   Includes `compose a dashboard from the palette and persist it (create -> read)` passing and
   `narrow viewport stacks the four columns without horizontal overflow` passing; the one skip is
   the pre-existing `scrum.responsive-a11y.spec.ts:123` control-size gap.

4. `npm run test:app` (`evidence/fix2-after-test-app.log`): `Test Files  68 passed (68)`,
   `Tests  398 passed (398)` (baseline 67 files / 390 tests + the 8 new handler tests).

5. `npm run test:fast -- --include='**/builder-dashboard.component.spec.ts' --include='**/kanban-*.spec.ts'`
   (`evidence/fix2-after-unit-lib.log`): `Test Files  5 passed (5)`, `Tests  126 passed (126)`
   (builder 33 + kanban 93).

6. `npm run check:lib-css` (`evidence/fix2-after-check-lib-css.log`):

   ```
   ok   src/assets/core.css
   ok   src/assets/tailwind.consumer.css
   ok   src/assets/tailwind.theme.css
   All committed generated CSS matches its sources.
   ```

7. `rtk proxy npx tsc --noEmit -p tests/playwright/tsconfig.json` (`evidence/fix2-after-tsc.log`)
   and `rtk proxy npx tsc -p tsconfig.app.json --noEmit` (`evidence/fix2-after-tsc-app.log`): both
   exit 0, no output.

8. `rtk proxy npm run lint` (`evidence/fix2-after-lint.log`): `All files pass linting.` exit 0.

### Deviations

1. `loginAndNavigate` in `tests/playwright/dashboard-builder.spec.ts` takes an optional ready
   selector (default `.dcf-builder-dashboard-palette`); the second, restored-entry navigation waits
   for `.dcf-builder-dashboard-read` because the palette is correctly absent once the composition
   is restored in view mode.
2. The branch advanced with another ticket's commits during this round (`21a63464`, calendar
   `BUG-22-12-2026-02`); they were never staged, touched or reverted here.

### Flagged decisions

- DECISION FLAGGED FOR REVIEW (owner-approved premise, recorded per the plan): keep the
  documented stacked narrow layout and revert the scrollable test claim vs restoring horizontal
  scrolling. Owner's binding correction, verbatim: "the master components were other components".
  Our READMEs/theme and WCAG 1.4.10 Reflow define the contract; master kanban is not a reference.
- `BuilderDashboardHandler` shape detection also requires writable `placements`/`mode`/`cols`
  signals plus `saveEvent` and `restoreDocument`; `render` skips an already-captured instance
  (same object) so a repeated hook neither re-restores nor clobbers edits; a new component
  instance replaces the static capture and restores the stored document.

### Documented symbols

- `src/app/handlers/BuilderDashboardHandler.ts`: module header, `BuilderDashboardHandler` class,
  `STORAGE_KEY`, `load`, `save`, `clear`, `render`, `handle`, and the private helper JSDoc of
  `isDashDocument`/`isBuilder`.
- `src/app/models/BuilderDashboardModel.ts`: module header and class JSDoc updated for the
  `@uihandlers` wiring and handler-owned localStorage persistence/restore.
- `tests/playwright/dashboard-builder.spec.ts`: module header updated (save persistence via
  `BuilderDashboardHandler`, restore on re-entry; "no save consumer" note removed).
- `tests/playwright/kanban/kanban.board.spec.ts`: header restored by the revert.

## Tokens

- planner: not available
- implementer: not available
- planner (fix round 1): not available
- implementer (fix round 1): not available
- planner (fix round 2): not available
- implementer (fix round 2): not available
