---
author: claude-code/planner
date: 2026-12-21
---

# Playwright specs: `master` vs `DECAF-26_newForAngular` (2026-12-21)

## Scope and method

- Repository: `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, branch
  `DECAF-26_newForAngular`, `HEAD` = `d4b244c0`.
- Compared refs: `master` = `eb5ed532` (2026-12-15, one commit after merge-base `920edc95`;
  `git log --oneline 920edc95..master` = `eb5ed532 fix(modal): restore dcf-safe-parsed-image sizing`)
  and `HEAD` (`git rev-parse --short HEAD` = `d4b244c0`; 933 commits after the merge-base).
- Read-only investigation: only `git ls-tree`, `git show <ref>:<path>`, `git diff`, `git log`,
  `git grep` and local file reads. No checkout/switch, no `git stash`, no master test run, no
  Playwright suite run. The dev server on port 8110 was not started/stopped/modified; the only
  network probe was `curl --max-time 3 http://localhost:8110/` which returned HTTP code `000`
  (server DOWN at investigation time).
- Counts are static declaration counts unless stated as runtime counts. Loop-parameterized specs
  expand at runtime: `feature-flags.i18n-screenshots.spec.ts` = 7 scenarios × 2 viewports = 14,
  `dashboard-builder.i18n-screenshots.spec.ts` = 4 × 2 = 8, `graph.i18n-screenshots.spec.ts` =
  10 × 2 = 20, `features/routes.smoke.spec.ts` = 13 route loop + 1 menu = 14.
- Skip counts at HEAD for the graph suite come from
  `workdocs/ai/tasks/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs/evidence/SKIP-INVENTORY.md`
  (recorded from the baseline `npm run playwright -- --reporter=list` at `af499ee9`: 334 tests,
  149 passed, 1 failed, 184 skipped). `git diff --stat af499ee9 HEAD -- tests/playwright/graph` is
  empty, and `scrum.storybook.spec.ts` did not change after `af499ee9`, so those per-file skip
  counts are still valid at HEAD.
- No runtime pass/fail claim is made here for master or branch specs: no suite was executed.

## Answer to the owner's suspicion

Suspicion (HANDOFF-21-12-2026-01): "something is missing in this branch compared with `master`".

Verdict: **confirmed for test coverage, refuted for screens — with qualifications.**

1. **No master spec file is missing or moved.** All 45 master spec files exist at the same path at
   HEAD; HEAD has 46 spec files because it adds `tests/playwright/gantt/gantt.spec.ts`
   (`git ls-tree -r --name-only master -- tests/playwright | grep -c '\.spec\.ts$'` = 45;
   HEAD = 46). `git diff --name-status master HEAD -- tests/playwright` lists only `M` for the
   45 master spec files (plus helpers) and `A` for
   `tests/playwright/gantt/gantt.spec.ts`, `tests/playwright/gantt/playwright.config.ts` and
   `tests/playwright/tsconfig.json`; no `D` and no `R`.
2. **Master had 0 statically skipped tests.** Its 5 `skip(` occurrences are runtime-conditional
   skips inside active tests: `git grep -n 'skip(' master -- tests/playwright` →
   `graph/node-geometry.spec.ts:76`, `graph/per-engine/fixtures-ui.spec.ts:687,809,908,1134`.
3. **HEAD skips 108 tests in the root project** (`playwright.config.ts` `testDir`
   `./tests/playwright`, ignoring `per-engine/**` and `gantt/**` at `playwright.config.ts:52`):
   **99 graph + 8 scrum.storybook + 1 checkbox target**. Plus the separate per-engine lane skips
   its whole `per-engine/fixtures-ui.spec.ts` describe (9 tests).
4. **107 tests active at master are skipped at HEAD**: the 99 graph tests across 21 files and the
   8 `scrum.storybook.spec.ts` tests. That is missing coverage compared with master.
5. **7 tests were deleted on purpose** (commit `5a08e736`, ticket 07) because the controls or
   behaviour do not exist on the model routes: 5 in `kanban.board.spec.ts`, 1 in
   `kanban.a11y.spec.ts`, 1 in `new-pages.a11y.spec.ts`.
6. **Several rewritten tests dropped sub-legs** (section "Sub-legs dropped / claims changed").
7. **Screens: no demo screen vanished without a replacement route**, but the screens moved from
   top-level hand-written pages to model routes under `/features/*` and `/builders/*`, and the
   legacy `/crud`, `/crud/:operation`, `/list-model`, `/list-model/:type` routes were removed
   with no direct parity route (`/fieldset` moved to `/demos/fieldset`). The demo page components
   `src/app/pages/{barcode,calendar,charts,code-editor,dashboard-builder,feature-flags,gantt,kanban,math,scrum,storyboard,user-request}/*.page.*`
   were removed; the screens are now rendered by `*PageModel` classes. Some behaviours changed
   on the model route (dashboard-builder save has no consumer, kanban has no add/clear/commit
   events, scrum has no no-sprint placeholder, calendar has no per-item remove).

## Per-file matrix (45 master specs + HEAD-only gantt)

Legend: "rewritten" = file modified and retargeted to the current route/DOM, tests active;
"skipped" = tests still present with the same title but marked `test.skip`/`describe.skip`.

| # | Master spec (`tests/playwright/...`) | Master tests | Status at HEAD | Equivalent screen / route at HEAD | Evidence |
| - | ------------------------------------ | ------------ | -------------- | --------------------------------- | -------- |
| 1 | `dashboard-builder.i18n-screenshots.spec.ts` | 4 scenarios × 2 viewports = 8 active | rewritten, active (8) | `/builders/dashboard` → `BuilderDashboardModel` (`src/app/AppRoutes.ts:245-250`) | commit `dd6b1952`; scenario setup retargeted to `.dcf-builder-dashboard-*`; `read` enters view mode via Close |
| 2 | `dashboard-builder.spec.ts` | 3 active | rewritten, active (3); same titles | `/builders/dashboard` | commit `dd6b1952`; palette count 3→2; delete confirm now `ion-modal`; Save emits only, Close enters view mode; `BuilderDashboardModel.ts` has no handler |
| 3 | `feature-flags.i18n-screenshots.spec.ts` | 7 × 2 = 14 active | rewritten, active (14); same scenario ids | `/features/feature-flags` → `FeatureFlagsPageModel` (`AppRoutes.ts:225-229`) | commit `834ce18d`; assertions on `.dcf-ff-badge-*` and `input[name=...]` switches |
| 4 | `feature-flags.spec.ts` | 10 active | rewritten, active (10); 3 titles changed | `/features/feature-flags` | commit `834ce18d`; HEAD lines 154, 164, 203 vs master lines 161, 174, 212; host-DOM assertions replaced by decision readouts |
| 5 | `features/calendar.browser.spec.ts` | 6 active | rewritten, active (6); 1 title changed | `/features/calendar` → `CalendarPageModel` (`AppRoutes.ts:136-141`) | commit `9bc56ad6`; master:104 → HEAD:90 ("removes it again" → "clears it again"); per-item remove replaced by `Clear day events` |
| 6 | `features/new-pages.a11y.spec.ts` | 7 active | rewritten, 6 active + 1 deleted | `/features/barcode-model`, `/features/charts`, `/features/code-editor`, `/features/math`, `/features/storyboard`, `/features/diagrams`, `/features/calendar` | commit `75956ed3`; math test master:125 deleted in `5a08e736`; HEAD lines 55, 81, 96, 123, 137, 152 |
| 7 | `features/new-pages.browser.spec.ts` | 17 active | rewritten, active (17); same titles | same 6 routes + `/features/diagrams` (hand page) | commit `75956ed3`; selectors retargeted to model DOM |
| 8 | `features/routes.smoke.spec.ts` | 13 route loop + 1 menu = 14 active | rewritten, active (14); same titles | all `/features/*` and `/builders/dashboard` routes | paths and ready selectors updated; menu selector `a.dcf-menu-leaf-link[href="/features/…"]` |
| 9 | `graph/a11y.spec.ts` | 11 active | rewritten, 3 active / 8 skipped | `/features/graph` → `GraphPage` (hand page, `AppRoutes.ts:158-161`) | skips at HEAD lines 196, 208, 252, 272, 282, 297, 353; 1 runtime skip at 314 (workflow executions page) |
| 10 | `graph/add-node-empty-canvas.spec.ts` | 4 active | rewritten, active (4) | `/features/graph` | route retarget in `graph/helpers.ts`; no skips |
| 11 | `graph/base-node.spec.ts` | 19 active | rewritten, 17 active / 2 skipped | `/features/graph` | skips at HEAD lines 143, 269 |
| 12 | `graph/boundary-drag.spec.ts` | 4 active | rewritten, 3 active / 1 skipped | `/features/graph` | skip at HEAD line 22 |
| 13 | `graph/canvas-run.spec.ts` | 4 active | rewritten, 2 active / 2 skipped | `/features/graph` | skips at HEAD lines 421, 633 |
| 14 | `graph/console-dock-layout.spec.ts` | 2 active (viewport loop) | rewritten, 0 active / 2 skipped | `/features/graph` | skip at HEAD line 153 inside viewport loop |
| 15 | `graph/dock-layout.spec.ts` | 5 active | rewritten, active (5) | `/features/graph` | no skips |
| 16 | `graph/edges.spec.ts` | 9 active | rewritten, active (9) | `/features/graph` | no skips |
| 17 | `graph/graph-boot-no-env.spec.ts` | 2 active | rewritten, active (2) | `/features/graph` | no skips |
| 18 | `graph/graph-node-inspection.spec.ts` | 6 active | rewritten, 1 active / 5 skipped | `/features/graph` | skips at HEAD lines 192, 235, 279, 323, 358 |
| 19 | `graph/graph-run-lifecycle.reported.spec.ts` | 9 active (8 frontend + 1 backend) | rewritten, 1 active / 8 skipped | `/features/graph` | active STEP 1 at HEAD:255; skipped STEP 2–8 lines 273, 294, 311, 325, 364, 384, 398, 438 |
| 20 | `graph/graph-run.spec.ts` | 12 active | rewritten, 3 active / 9 skipped | `/features/graph` | skips at HEAD lines 224, 273, 295, 315, 364, 385, 446, 484, 514 |
| 21 | `graph/graph-storybook-play.spec.ts` | 7 active | rewritten, 1 active / 6 skipped | static Storybook lane | skips at HEAD lines 157, 167, 178, 188, 198, 206 |
| 22 | `graph/graph.i18n-screenshots.spec.ts` | 10 scenarios × 2 = 20 active | rewritten, 0 active / 20 skipped | screenshot lane (`docs-output/screenshots`) | skip at HEAD line 483 inside the scenario × viewport loop |
| 23 | `graph/mobile-responsive.spec.ts` | 9 active | rewritten, 7 active / 2 skipped | `/features/graph` | skip at HEAD line 475 (inventory count 2) |
| 24 | `graph/node-boundary-input.spec.ts` | 12 active | rewritten, 11 active / 1 skipped | `/features/graph` | skip at HEAD line 90 |
| 25 | `graph/node-face.spec.ts` | 5 active (faces loop; runtime expands) | rewritten, 2 active / 3 skipped | `/features/graph` | skip at HEAD line 75 inside face loop |
| 26 | `graph/node-foreach.spec.ts` | 16 active | rewritten, 12 active / 4 skipped | `/features/graph` | skips at HEAD lines 112, 129, 171, 178 |
| 27 | `graph/node-geometry.spec.ts` | 5 active + 1 runtime skip | rewritten, 4 active / 1 skipped | `/features/graph` | master runtime skip at line 76; HEAD skip at line 76 |
| 28 | `graph/node-log.spec.ts` | 8 active | rewritten, active (8) | `/features/graph` | no skips |
| 29 | `graph/node-split-code.spec.ts` | 11 active | rewritten, 9 active / 2 skipped | `/features/graph` | skips at HEAD lines 46, 62 |
| 30 | `graph/node-switch.spec.ts` | 10 active | rewritten, active (10) | `/features/graph` | no skips |
| 31 | `graph/node-until.spec.ts` | 10 active | rewritten, 1 active / 9 skipped | `/features/graph` | skips at HEAD lines 37, 44, 50, 56, 63, 68, 76, 83, 93 |
| 32 | `graph/node-while.spec.ts` | 10 active | rewritten, 1 active / 9 skipped | `/features/graph` | skips at HEAD lines 37, 44, 50, 56, 63, 68, 76, 83, 93 |
| 33 | `graph/palette-search.spec.ts` | 7 active | rewritten, 6 active / 1 skipped | `/features/graph` | skip at HEAD line 29 |
| 34 | `graph/per-engine/fixtures-ui.spec.ts` | 9 active + 4 runtime skips | rewritten, 9 skipped (`test.describe.skip` at HEAD:630) — own lane | `/features/graph/read/:workflowId` (separate config, ignored by root config) | HEAD still has 4 runtime `test.skip` lines (687, 807, 899, 1125) + whole describe skipped |
| 35 | `graph/port-visibility.spec.ts` | 7 active | rewritten, 6 active / 1 skipped | `/features/graph` | skip at HEAD line 49 |
| 36 | `graph/text-pipeline-backend.spec.ts` | 3 active | rewritten, 3 skipped (`test.describe.skip` at HEAD:144) | real backend `:3000` | `git diff master HEAD -- tests/playwright/graph/text-pipeline-backend.spec.ts` |
| 37 | `kanban/kanban.a11y.spec.ts` | 5 active | rewritten, 4 active / 1 deleted | `/features/kanban` → `KanbanPageModel` (`AppRoutes.ts:91-96`) | empty-board test master:82 deleted in `5a08e736`; commit `c72b9ba7` |
| 38 | `kanban/kanban.board.spec.ts` | 7 active | rewritten, 2 active / 5 deleted; 1 retitled | `/features/kanban` | deleted master:24, 41, 47, 59, 117 (`5a08e736`); HEAD:16 rewritten; HEAD:46 replaces master:98; commit `c72b9ba7` |
| 39 | `kanban/kanban.keyboard.spec.ts` | 3 active | rewritten, active (3); same titles | `/features/kanban` | commit `c72b9ba7`; last-event assertions dropped |
| 40 | `login.spec.ts` | 1 active (`testWithVideo`) | rewritten, active (1); same title | `/login` → `LoginPage` (hand page, `AppRoutes.ts:53-58`) | commit `b60bb502`; `.native-wrapper` click removed; `input[name=..."username"]`/`password`; waits `**/dashboard` |
| 41 | `scrum/scrum.axe.spec.ts` | 6 active | rewritten, active (6); same titles | `/features/scrum` → `ScrumPageModel` (`AppRoutes.ts:84-89`) | modified before ticket base (not in `af499ee9..HEAD`); 5-line selector refresh |
| 42 | `scrum/scrum.browser.spec.ts` | 11 active | rewritten, active (11); 1 title changed | `/features/scrum` | commit `90294649`; master:262 → HEAD:245; no-sprint placeholder leg dropped |
| 43 | `scrum/scrum.responsive-a11y.spec.ts` | 4 active | rewritten, 4 active + 1 new skipped | `/features/scrum` | commit `90294649`; new `test.skip` at HEAD:123 (checkbox 24 px) |
| 44 | `scrum/scrum.storybook.spec.ts` | 8 active | present; 8 skipped at HEAD (lines 99, 111, 121, 130, 139, 149, 158, 170) | static Storybook lane (`Components/Scrum`) | master lines 100..172 active; need `dist/storybook/for-angular` on port 6107 |
| 45 | `user-requests/user-request.spec.ts` | 3 active | rewritten, active (3); same titles | `/features/user-request` → `UserRequestPageModel` (`AppRoutes.ts:219-223`) | commit `b60bb502`; `.dcf-ur-trigger`/`.dcf-ur-output`, two-step modal |
| 46 | *(HEAD only)* `gantt/gantt.spec.ts` | not on master | new at HEAD (14 declarations), active in its own lane | `/features/gantt` → `GanttPageModel` (`AppRoutes.ts:123-128`) | own `tests/playwright/gantt/playwright.config.ts`; ignored by root config (`playwright.config.ts:52`) |

## Missing at HEAD compared with master

### Tests deleted (7)

Removed in `5a08e736 DECAF-26 test(playwright): remove obsolete skipped model-page specs`
(`git show --stat 5a08e736`: 3 files, 136 deletions). Line numbers are `master` lines.

| Master `file:line` | Test title | Reason recorded in TICKET-21-12-2026-07 |
| ------------------ | ---------- | --------------------------------------- |
| `kanban/kanban.board.spec.ts:24` | pointer same-column reorder emits taskReordered and keeps the board usable | model route (`KanbanHandler`) has no host commit and no last-event readout |
| `kanban/kanban.board.spec.ts:41` | pointer cross-column drag emits taskMoved with the target column | same |
| `kanban/kanban.board.spec.ts:47` | WIP-limited pointer drop is rejected and the card stays in its column | same |
| `kanban/kanban.board.spec.ts:59` | empty column and cleared board show empty messages | no clear-board control on the model route |
| `kanban/kanban.board.spec.ts:117` | add-card control appends a todo card and reports taskAdded | no add-card control / no last-event readout |
| `kanban/kanban.a11y.spec.ts:82` | Empty board has no critical/serious axe violations | kanban model page renders a fixed 7-task list; no clear/empty control |
| `features/new-pages.a11y.spec.ts:125` | math page: labelled formula field and live result region | deleted hand-page test; live region was missing on `MathOutputModel.result` (then filed as `BUG-21-12-2026-12`) |

Note on the math test: commit `c17c6022 DECAF-26 fix(math): announce the evaluation result politely`
added `ariaLive: 'polite'` to `MathOutputModel.result`
(`src/app/models/MathPageModel.ts:129`, plus a unit spec in `src/app/models/MathPageModel.spec.ts`).
The behaviour the deleted test protected now exists again on the model route; only the test is gone.

### Tests active at master but skipped at HEAD (107 root + 9 separate lane)

All of these have identical master/HEAD titles and a `// SKIP(port-map e2e): …` comment on the
HEAD side. Evidence: `git grep -n 'SKIP(port-map e2e)' HEAD -- tests/playwright` (77 comment
lines); master `git grep -n 'skip(' master -- tests/playwright` shows only the 5 conditional
runtime skips.

Graph suite — 99 skipped tests in 21 files (counts from `SKIP-INVENTORY.md`, base `af499ee9`;
unchanged at HEAD by `git diff --stat af499ee9 HEAD -- tests/playwright/graph`):

| File | Skipped | HEAD skip lines | Active at HEAD |
| ---- | ------- | --------------- | -------------- |
| `graph/a11y.spec.ts` | 8 | 196, 208, 252, 272, 282, 297, 314 (runtime), 353 | 3 |
| `graph/base-node.spec.ts` | 2 | 143, 269 | 17 |
| `graph/boundary-drag.spec.ts` | 1 | 22 | 3 |
| `graph/canvas-run.spec.ts` | 2 | 421, 633 | 2 |
| `graph/console-dock-layout.spec.ts` | 2 | 153 (viewport loop) | 0 |
| `graph/graph-node-inspection.spec.ts` | 5 | 192, 235, 279, 323, 358 | 1 |
| `graph/graph-run-lifecycle.reported.spec.ts` | 8 | 273, 294, 311, 325, 364, 384, 398, 438 | 1 (STEP 1) |
| `graph/graph-run.spec.ts` | 9 | 224, 273, 295, 315, 364, 385, 446, 484, 514 | 3 |
| `graph/graph-storybook-play.spec.ts` | 6 | 157, 167, 178, 188, 198, 206 | 1 |
| `graph/graph.i18n-screenshots.spec.ts` | 20 | 483 (scenario × viewport loop) | 0 |
| `graph/mobile-responsive.spec.ts` | 2 | 475 | 7 |
| `graph/node-boundary-input.spec.ts` | 1 | 90 | 11 |
| `graph/node-face.spec.ts` | 3 | 75 (face loop) | 2 |
| `graph/node-foreach.spec.ts` | 4 | 112, 129, 171, 178 | 12 |
| `graph/node-geometry.spec.ts` | 1 | 76 | 4 |
| `graph/node-split-code.spec.ts` | 2 | 46, 62 | 9 |
| `graph/node-until.spec.ts` | 9 | 37, 44, 50, 56, 63, 68, 76, 83, 93 | 1 |
| `graph/node-while.spec.ts` | 9 | 37, 44, 50, 56, 63, 68, 76, 83, 93 | 1 |
| `graph/palette-search.spec.ts` | 1 | 29 | 6 |
| `graph/port-visibility.spec.ts` | 1 | 49 | 6 |
| `graph/text-pipeline-backend.spec.ts` | 3 | 144 (`test.describe.skip`) | 0 |

Graph files fully active at HEAD (no skips): `add-node-empty-canvas.spec.ts` (4),
`dock-layout.spec.ts` (5), `edges.spec.ts` (9), `graph-boot-no-env.spec.ts` (2),
`node-log.spec.ts` (8), `node-switch.spec.ts` (10).

Separate lane — `graph/per-engine/fixtures-ui.spec.ts`: 9 tests in `test.describe.skip`
(HEAD:630; 4 runtime `test.skip` lines remain at 687, 807, 899, 1125); ignored by the root config
(`playwright.config.ts:52`), so it is not part of the 99.

Scrum Storybook — `scrum/scrum.storybook.spec.ts`: 8 tests skipped at HEAD lines 99, 111, 121,
130, 139, 149, 158, 170 (master lines 100..172 were active). Requires a static Storybook build at
`dist/storybook/for-angular` served on port 6107.

Skip reason comments at HEAD:
- graph files: `// SKIP(port-map e2e): our /features/graph page differs from the upstream graph
  editor (DOM, palette, run button) and the real graph backend :3000 is not available; see
  port-map e2e skips.` (`graph-run-lifecycle.reported.spec.ts` has a shorter variant; its
  STEP 2–8 comments say `serial chain depends on STEP 2 (run start)`).
- `graph-storybook-play.spec.ts:166`: `needs the static Storybook index (dist/storybook)`.
- `scrum.storybook.spec.ts`: `needs a static Storybook build at dist/storybook; not served in
  this run`.
- `scrum.responsive-a11y.spec.ts:123` (new at HEAD, not in master): `checkbox labels are at
  least 24 CSS px on the model route` — skip comment says the model route renders the library
  checkbox at 20 CSS px (`ngx-decaf-checkbox h-5`), the hand page's toolbar label supplied the
  24 px target.

### Sub-legs dropped / claims changed in rewritten tests

These are differences between the master test body and the HEAD test body where the same file
(and usually the same title) stays active:

1. `kanban/kanban.board.spec.ts` host states — master:72 → HEAD:16. Master asserted Retry clears
   the alert and emits `retryRequested` in the last-event readout, and that keyboard Space on a
   read-only card emits `taskMoveRejected: task-1 readonly`. HEAD asserts loading/error/read
   states through the radio, the alert with its Retry button rendering, the badge text, and
   handles gone in read-only; it does not assert retry clears or any last-event (there is no
   readout; `src/app/handlers/KanbanHandler.ts:140-158` identifies the board by the presence of
   `taskMovedEvent` but subscribes neither `taskMovedEvent` nor `retryRequestedEvent`).
2. `kanban/kanban.board.spec.ts` narrow viewport — master:98 → HEAD:46. Master asserted
   `scrollWidth > clientWidth` (horizontally scrollable columns) plus pointer reorder
   `taskReordered`. HEAD (retitled "narrow viewport stacks the four columns without horizontal
   overflow") asserts `scrollWidth <= clientWidth + 1`, 4 distinct column tops (stacked), and a
   visible card; the pointer-reorder leg is dropped. The claim moved from horizontal scroll to
   stacked layout.
3. `kanban/kanban.keyboard.spec.ts` (3 tests, same titles, HEAD lines 38-?): rewritten against
   the board live region, `aria-grabbed`, task ids `1`..`7`; the last-event (`lastEvent`)
   assertions of master are dropped.
4. `scrum/scrum.browser.spec.ts` sprint switching — master:262 → HEAD:245. Master also cleared
   the selector (`''`), asserted `sprintSelected: none`, `[data-testid="scrum-no-sprint"]`
   visible and the board count 0. HEAD keeps the sprint-2 switch, badge, `data-sprint-id` and
   card ids; the no-sprint placeholder/hidden-board leg is dropped (documented divergence in
   `src/app/models/ScrumPageModel.ts`).
5. `features/calendar.browser.spec.ts` add event — master:104 → HEAD:90. Master added an event
   and removed only that event through `Remove Coverage event`, keeping the pre-existing
   "Design review" event. HEAD adds the event and removes everything on the day through
   `Clear day events` (count goes to 0 events); per-item remove does not exist on the model
   route (`src/app/handlers/CalendarHandler.ts:232`).
6. `feature-flags.spec.ts` 3 tests — master:161/174/212 → HEAD:154/164/203. Master asserted the
   gated hosts exist/disappear in the DOM (`[data-testid="ff-class-host"]`, `ff-field-*`,
   baseline `ff-*`). HEAD asserts only decision readout badges (`.dcf-ff-badge-class`,
   `.dcf-ff-badge-field`, `.dcf-ff-badge-baseline`, `.dcf-ff-badge-form-state`) because the model
   route renders no gated hosts (`FeatureFlagsHandler.ts:175-232`).
7. `dashboard-builder.spec.ts` (3 tests) and `dashboard-builder.i18n-screenshots.spec.ts`:
   palette items 3 → 2; delete confirmation inline card → `ion-modal`; `save` emits only and
   Close switches to view mode (`BuilderDashboardModel.ts` has no handler or persistence
   consumer), so the master "persist it (create -> read)" leg no longer proves persistence or
   read-back. Palette scan test titles are unchanged.
8. `features/new-pages.browser.spec.ts` / `new-pages.a11y.spec.ts`: rewritten to model DOM;
   the only removed test is the math a11y test above. `features/new-pages.browser.spec.ts`
   retains all 17 titles.
9. `login.spec.ts`: rewritten without the removed `.native-wrapper` click; still active and
   waits for `**/dashboard` + title `/Dashboard/i`.

### Routes and screens (master → HEAD)

Master route lines: `git show master:src/app/app.routes.ts | grep -n "path: '"`.
HEAD route lines: `src/app/AppRoutes.ts`.

| Master route (master line) | HEAD route (AppRoutes.ts line) | Screen at HEAD |
| -------------------------- | ------------------------------ | -------------- |
| `''` → `login` (11) | `''` redirect `login` (42) | — |
| `login` (16) | `login` (53) | `LoginPage` hand page (`src/app/pages/login/login.page.ts`) exists; renders `LoginForm` |
| `dashboard` (20) | `dashboard` (70) | `DashboardLayout` model (`src/app/layouts/DashboardLayout.ts`) exists |
| `dashboard-builder` (24) | `builders/dashboard` (245) | `BuilderDashboardModel` exists; hand page removed |
| `kanban` (28) | `features/kanban` (91) | `KanbanPageModel` exists; hand page removed |
| `scrum` (32) | `features/scrum` (84) | `ScrumPageModel` exists; hand page removed |
| `gantt` (36) | `features/gantt` (123) | `GanttPageModel` exists; hand page removed |
| `graph` (40) | `features/graph` (158) | `GraphPage` hand page still exists |
| `chat` (44) | `features/chat` (131) | `ChatPage` hand page still exists |
| `graph/create`, `graph/read/:workflowId`, `graph/update/:workflowId` (48, 53, 58) | `features/graph/create`, `features/graph/read/:workflowId`, `features/graph/update/:workflowId` (168, 173, 178) | `GraphPage` |
| `workflows` (63), `workflows/:workflowId/runs` (67), `workflows/:workflowId` (71) | `features/workflows` (183), `features/workflows/:workflowId/runs` (188), `features/workflows/:workflowId` (193) | `WorkflowListPage` / `WorkflowExecutionListPage` / `GraphPage` |
| `medication-schedule` (76), `medication-schedule/:operation` (81), `medication-schedule/:operation/:modelId` (85) | `features/medication-schedule` (205) | `MedicationScheduleModel` exists; operation is handled in-page (no `:operation` route) |
| `model-builder` (89) | `builders/model` (253) | `ModelBuilderPageModel` exists; hand page removed |
| `fieldset` (93) | `demos/fieldset` (393) | `FieldSetModel` exists; hand page removed |
| `crud` (97), `crud/:operation` (101) | **no route** | `CrudPage` removed; no direct equivalent route (demos group at 370 has `categoriesLazy`/`noOperation`/etc.) |
| `list-model` (105), `list-model/:type` (109) | **no route** | `ListModelPage` removed; no direct equivalent route (demos `listOnly` at 388 uses `ListOnlyModel`) |
| `model/:modelName` (113), `model/:modelName/:operation` (117), `model/:modelName/:operation/:modelId` (121) | same paths (511, 517, 523) | `ModelPage` hand page |
| `steps-form` (125) | `features/steps-form` (212) | `SteppedForm` form model exists; hand page removed |
| `user-request` (129) | `features/user-request` (219) | `UserRequestPageModel` exists; hand page removed |
| `barcode` (135) | `features/barcode-model` (115) | `BarcodePageModel` exists; hand page removed |
| `feature-flags` (139) | `features/feature-flags` (225) | `FeatureFlagsPageModel` exists; hand page removed |
| `charts` (143) | `features/charts` (144) | `ChartsPageModel` exists; hand page removed |
| `code-editor` (147) | `features/code-editor` (151) | `CodeEditorPageModel` exists; hand page removed |
| `math` (151) | `features/math` (99) | `MathPageModel` exists; hand page removed |
| `storyboard` (155) | `features/storyboard` (106) | `StoryboardPageModel` exists; hand page removed |
| `diagrams` (159) | `features/diagrams` (163) | `DiagramsPage` hand page still exists |
| `calendar` (163) | `features/calendar` (136) | `CalendarPageModel` exists; hand page removed |

Evidence for removed pages: `git ls-tree -r --name-only master -- src/app/pages | awk -F/ '{print $4}' | sort -u`
lists `barcode`, `calendar`, `charts`, `code-editor`, `crud`, `dashboard`, `dashboard-builder`,
`diagrams`, `feature-flags`, `fieldset`, `gantt`, `graph`, `kanban`, `list-model`, `login`,
`math`, `medication-schedule`, `model`, `model-builder`, `scrum`, `steps-form`, `storyboard`,
`user-request`; at HEAD `ls src/app/pages` has `access`, `barcode` (empty), `category`, `charts`
(empty), `chat`, `code-editor` (empty), `cron-selector`, `diagrams`, `feature-flags` (only
`feature-flags.models.ts`), `form-elements`, `gantt` (empty), `graph`, `handler-forms`, `harness`,
`kanban` (empty), `layout-replica`, `login`, `math` (empty), `model`, `scrum` (empty),
`steps-form`, `storyboard` (empty), `user-request` (empty). Model files exist for all model
routes (`ls src/app/models/*PageModel.ts`, plus `MedicationScheduleModel.ts`,
`FieldSetModel.ts`, `BuilderDashboardModel.ts`).

## Step B/C — planning only (no execution)

### (b) Review TICKET-21-12-2026-07 commits and rerun `npm run playwright`

- **Route:** ticket — `workdocs/ai/artifacts/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs.md`
  stays OPEN until the review approves; archive only after the closing step.
- **Playbook:** `refactoring` was used for the implementation; the remaining part is the
  reviewer step in `workdocs/ai/tasks/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs/REVIEWER-PROMPT.md`
  (use the `code-reviewer` agent).
- **Review range:**
  - The requested `git log --oneline 737b929c..HEAD` = 6 implementation commits:
    `75956ed3` (new-pages), `90294649` (scrum), `c72b9ba7` (kanban), `834ce18d`
    (feature-flags), `dd6b1952` (dashboard-builder), `b60bb502` (user-request + login),
    plus `71942054` (helpers pointer park), `71f44eeb` (handoff docs), `d4b244c0` (reports).
  - **Important:** two ticket-07 commits landed BEFORE `737b929c` and are unreviewed:
    `5a08e736` (the 7 deletions) and `9bc56ad6` (calendar retarget). A review limited to
    `737b929c..HEAD` would miss the 7 deleted tests and the calendar rewrite. Recommend
    reviewing `git diff af499ee9..HEAD -- tests/playwright` (ticket REPORT base `af499ee9`):
    16 files = 14 spec files + `features/helpers.ts` + `kanban/helpers.ts`.
    Ticket-07 spec files: `dashboard-builder.i18n-screenshots.spec.ts`,
    `dashboard-builder.spec.ts`, `feature-flags.i18n-screenshots.spec.ts`,
    `feature-flags.spec.ts`, `features/calendar.browser.spec.ts`,
    `features/new-pages.a11y.spec.ts`, `features/new-pages.browser.spec.ts`,
    `kanban/kanban.a11y.spec.ts`, `kanban/kanban.board.spec.ts`,
    `kanban/kanban.keyboard.spec.ts`, `login.spec.ts`, `scrum/scrum.browser.spec.ts`,
    `scrum/scrum.responsive-a11y.spec.ts`, `user-requests/user-request.spec.ts`
    (plus helpers `features/helpers.ts`, `kanban/helpers.ts`).
  - The handoff says `tests/playwright/features/helpers.ts` has an uncommitted diff; that is
    stale — `git status --short` is clean and the change is committed in `71942054`
    (`tests/playwright/features/helpers.ts` +4/-1).
  - In the same commit range, outside ticket 07: `58cbdfb2` + `c17c6022` (math spec and
    `src/app/models/MathPageModel.ts` `ariaLive: 'polite'`, BUG-21-12-2026-12), `737b929c`
    (archiving that bug) — review separately or note as out of ticket scope.
- **Full Playwright rerun (needs owner server):**
  - `npm run playwright -- --reporter=list` (config `playwright.config.ts`, baseURL
    `http://localhost:8110` at line 66). Port 8110 was DOWN at investigation time
    (`curl --max-time 3 http://localhost:8110/` → `000`). The config's `webServer` block
    (`playwright.config.ts:126-143`) declares `npm run start:backend` on `:3000` and
    `npm run start` on `:8110` with `reuseExistingServer`, but the repository rule says the dev
    server is owner-run and must never be started/stopped by the agent; owner must have 8110
    up before the rerun.
  - Expected at HEAD (from REPORT.md / `SKIP-INVENTORY.md`): 327 tests — 218 passed, 108
    skipped, 1 failed (`tests/playwright/graph/graph-run-lifecycle.reported.spec.ts:255`,
    pre-existing environment failure, archived `BUG-21-12-2026-09`, CORS on `:3000`). The base
    run at `af499ee9` was 334 tests / 149 passed / 184 skipped / 1 failed; 7 deleted + 69
    rewritten active gives the 327/218/108 target.
  - Other gates: `npx tsc --noEmit -p tests/playwright/tsconfig.json` (exit 0 at base) and
    `rtk proxy npm run lint` (pass at base, covers `src/**` not `tests/`).
  - This was NOT executed in this investigation.
- **Owner decisions needed:**
  1. Confirm or revise the 7 `DECISION FLAGGED FOR REVIEW` items in
     `workdocs/ai/tasks/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs/REPORT.md`
     (`## Decision`): kanban board loading/retry/narrow legs, scrum sprint no-sprint leg, math
     a11y deletion, feature-flags readout rewrite, 22 i18n screenshot rewrites, login inclusion,
     kanban keyboard live-region rewrite.
  2. Dashboard-builder persistence: `BuilderDashboardModel` has no save consumer, so the
     rewritten test cannot prove "persist it (create -> read)". Accept the route as-is or file a
     bug to restore persistence?
  3. Math live-region test: `c17c6022` restored `ariaLive: 'polite'` at
     `src/app/models/MathPageModel.ts:129` after the test was deleted (`5a08e736`). Re-add a
     rewritten a11y assertion for the model badge under ticket 07 or a follow-up?
  4. Server window for the full `npm run playwright` rerun (8110 is DOWN now); confirm whether
     the run is expected to keep the one known graph CORS failure and the 108 skips.
  5. Whether the review accepts the weakened/changed claims listed above (especially kanban
     narrow viewport stacked vs scrollable, calendar clear-day vs per-item remove,
     feature-flags badge-only assertions, dashboard-builder no persistence).

### (c) The 99 graph `SKIP(port-map e2e)` skips

- **Route:** ticket — new `TICKET-21-12-2026-<next>` (test-only retarget/delete of graph specs,
  plus separate `BUG-*` artifacts if any missing graph behaviour is a bug), not spec: no product
  contract is defined by the graph E2E retarget. (If the owner treats graph screen parity as a
  feature, it becomes a spec; recommend ticket first.)
- **Playbook:** `investigation` first to classify all 99 skips against the current
  `/features/graph` DOM (same shape as the ticket-07 SKIP-INVENTORY: retarget vs delete vs
  leave, per test), then `refactoring` for the retarget/delete implementation and the
  `code-reviewer` review. No `src/` change inside the test-only scope.
- **Files touched (planned):** the 21 graph spec files with skips (table above) +
  `tests/playwright/graph/helpers.ts`; optionally
  `tests/playwright/graph/per-engine/fixtures-ui.spec.ts` (separate `per-engine` config, 9
  tests `describe.skip`) and `graph-storybook-play.spec.ts` (static Storybook lane); no
  production files unless a graph parity bug is filed (then `src/app/pages/graph/**` or
  `src/diagrams/components/graph/**`).
- **Composition of the 99:**
  - 21 files with `// SKIP(port-map e2e): our /features/graph page differs from the upstream
    graph editor (DOM, palette, run button) and the real graph backend :3000 is not available`
    (77 comment lines across the 99 tests; see `git grep -n 'SKIP(port-map e2e)' HEAD -- tests/playwright`).
  - static Storybook lane: `graph-storybook-play.spec.ts` 6 (`dist/storybook` index).
  - real backend `:3000`: `text-pipeline-backend.spec.ts` 3 (`describe.skip`),
    `graph-run-lifecycle.reported.spec.ts` 8 (STEP 2–9), and the run/inspection tests in
    `graph-run`, `canvas-run`, `graph-node-inspection`, `a11y` (runtime skip at line 314).
  - per-engine lane (outside the 99): `per-engine/fixtures-ui.spec.ts` 9 in `describe.skip`.
- **Why the skips exist (record):** `graph/helpers.ts` retargeted `GRAPH_URL` from
  `/graph` to `/features/graph` (`git diff master HEAD -- tests/playwright/graph/helpers.ts`),
  and `git diff --stat master HEAD -- src/app/pages/graph src/diagrams` shows the graph editor
  was heavily reworked between master and HEAD (243 files, +6555/-8611); the graph page is still
  the hand-written `src/app/pages/graph/graph.page.ts` (not a model page, `AppRoutes.ts:158-161`).
- **Owner decisions needed:**
  1. Scope: process the graph E2E lane now (new ticket) or keep it deferred (ticket 07 left the
     99 skips untouched)?
  2. Backend `:3000`: is a real graph backend supposed to run for this lane (`npm run
     start:backend` exists in `package.json`; `BUG-21-12-2026-09` recorded CORS errors on
     `:3000` at `graph-run-lifecycle.reported.spec.ts:255` and port contention), or do
     backend-dependent tests stay skipped?
  3. Static Storybook: should the lane build/serve `dist/storybook/for-angular` (needed by the 6
     graph-storybook-play tests and the 8 scrum.storybook tests) or stay skipped?
  4. Graph page parity: are the missing `/features/graph` DOM/palette/run behaviours a
     deliberate divergence (retarget or delete specs) or bugs (file `BUG-*` and fix `src/`)?
  5. The 1 checkbox 24 px skip (`scrum/scrum.responsive-a11y.spec.ts:123`): fix the library
     checkbox size under the control-size tokens work or keep the skip?
  6. i18n screenshot lanes (graph 20, feature-flags 14, dashboard-builder 8): run only normal
     mode or also the `UI_REPORT_MODE`/`mapping.json` lane?

## Evidence commands used

```bash
git rev-parse --abbrev-ref HEAD; git rev-parse --short HEAD; git rev-parse --short master
git ls-tree -r --name-only master -- tests/playwright | grep '\.spec\.ts$'   # 45 files
git ls-tree -r --name-only HEAD   -- tests/playwright | grep '\.spec\.ts$'   # 46 files (gantt added)
git diff --name-status master HEAD -- tests/playwright
git diff --stat master HEAD -- tests/playwright/graph
git grep -n 'skip(' master -- tests/playwright          # 5 conditional runtime skips
git grep -n 'SKIP(port-map e2e)' HEAD -- tests/playwright # 77 comment lines
git show master:tests/playwright/<path>                 # per-test comparison, no checkout
git show master:src/app/app.routes.ts | grep -n "path: '"
git log --oneline 920edc95..master                      # eb5ed532 only
git log --oneline 737b929c..HEAD                       # ticket 07 retarget commits + docs
git log --oneline af499ee9..HEAD                       # includes 5a08e736, 9bc56ad6, c17c6022
git show --stat 5a08e736 9bc56ad6 75956ed3 90294649 c72b9ba7 834ce18d dd6b1952 b60bb502 71942054
git diff --stat af499ee9 HEAD -- tests/playwright/graph # empty (inventory skip counts still valid)
curl -s -o /dev/null -w '%{http_code}' --max-time 3 http://localhost:8110/  # 000 (DOWN)
```

## Open follow-ups

- No code, test, or server change was made by this investigation. The analysis file is the only
  artifact.
- The two flagged-decision classes not yet re-verified at runtime (kanban, scrum, calendar,
  feature-flags, dashboard-builder, i18n screenshots) stay unverified until the owner-run
  `npm run playwright` rerun.
- Two legacy demo routes have no parity route at HEAD: `/crud` (`/crud/:operation`) and
  `/list-model` (`/list-model/:type`). No Playwright spec referenced them directly, but the
  screen removal should be confirmed as intentional with the owner.
