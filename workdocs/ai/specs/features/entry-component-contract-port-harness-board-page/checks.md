# Entry component contract port — harness-ui slice: board page checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/harness-board-page*.spec.ts'`
Run unit-app: `npm run test:app`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-harness-board-page/check-harness-board-page-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-harness-board-page/check-harness-board-page-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-harness-board-page/plan.md`

17 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - HarnessBoardPage

**C1** - The board folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports the class from the folder path (AC 1)
Proof: run contract | check-harness-board-page-contract: row 82 assigned to this spec, contract green
Proof: run contract-state | check-harness-board-page-contract: row 82 assigned to this spec

**C2** - The board class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` metadata, and its `.scss` holds only the `:host` layout block with no component class rule, media query or keyframes (AC 2)
Proof: run contract | check-harness-board-page-contract: row 82 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/board/harness-board-page/harness-board-page.component.spec.ts

**C3** - The selector, the `projectId` input, the no-output surface, the 14 signals, the 6 computeds, the 34 public methods, the private helpers and the kept `OnPush` are unchanged, and the spec drives them through the rendered DOM, the fake API and the router spy (AC 3)
Proof: run contract | check-harness-board-page-contract: row 82 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/board/harness-board-page/harness-board-page.component.spec.ts

**C4** - `theme.ts` exposes `IHarnessBoardPageTheme` and `harnessBoardPageTheme` with the 65 scalar slots and the 7 keyed records (17 entries), the modifier slots repeat their base classes, and the spec walks every slot and record entry through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/board/harness-board-page/harness-board-page.component.spec.ts
Proof: run contract | check-harness-board-page-contract: row 82 assigned to this spec, contract green

**C5** - The board `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values, zero `color-mix` literals, zero Canvas/CanvasText/GrayText/ActiveText/LinkText/Mark/Highlight keywords, zero `--dcf-alias-*` fallbacks and zero relative `src/lib` imports; colours are palette utilities with `dark:` counterparts, the muted pairing is `text-gray-500 dark:text-gray-400`, the 641/900/480 px rules are `min-[641px]:`/`max-[900px]:`/`max-[480px]:` utilities with the kanban column width on `[&_ngx-decaf-kanban-column]`, the dead rules and the no-op reduced-motion block are gone, and disabled controls carry `disabled:cursor-not-allowed`/`disabled:opacity-50` (AC 5)
Proof: run contract | check-harness-board-page-contract: row 82 assigned to this spec, contract green

**C6** - The 26 static testids and the 3 dynamic testid expressions render, including the additive `board-alert` and `board-error`; the toolbar `role="toolbar"`, the sources `role="group"`, the alerts `role="alert"`, the route `role="status"`, the drawer `role="region"`, the page `aria-busy`, the translated `aria-label` bindings, the hosted kanban board/card and every `harness.board.*`/`harness.common.*` key stay wired (AC 6)
Proof: run contract | check-harness-board-page-contract: row 82 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/board/harness-board-page/harness-board-page.component.spec.ts

**C7** - The load and catalog effects, the `paramMap` selection, the guarded route-state sync, the column-title fallback, the card anatomy, the drawer sections and routing actions, the new-task/intake/transition writes, the drag move/reject handling, the em-dash guards and the axe-clean render are preserved, and the 24 behavior tests pass (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/board/harness-board-page/harness-board-page.component.spec.ts

**C8** - The board implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/board/harness-board-page/harness-board-page.component.spec.ts
Proof: run contract | check-harness-board-page-contract: row 82 assigned to this spec, contract green

**C9** - `public-api.ts` and `BoardPage` import the board from its folder path, the moved spec imports `../../testing/harness-ui-testing` and replaces its `.harness-board`/`.harness-board__state--error` queries with the `board-page`/`board-error` testids, the app page spec replaces `.harness-board__alert` with the `board-alert` testid, and no file imports the flat board path (AC 9)
Proof: run contract | check-harness-board-page-contract: row 82 assigned to this spec, contract green
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/board/board.page.spec.ts

**C10** - The board README documents what it is, the consumer API, the API data flow, the `/chat` navigation, the consumer-owned i18n keys, the data-testid contract, the gotchas and the spec command (AC 10)
Proof: run contract | check-harness-board-page-contract: row 82 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/board/harness-board-page/README.md` and read each named section

### S2 - Story plays, entry README, evidence, roadmap and gates

**C11** - The board story keeps its 9 exports with the closing `Dark mode` entry and toggle, keeps the module JSDoc characteristics, its plays select `[data-testid="board-alert"]`, and its 3-test story spec passes unchanged (AC 11)
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-board-page.stories.spec.ts
Proof: run contract | check-harness-board-page-contract: row 82 assigned to this spec, contract green

**C12** - The entry README names `HarnessBoardPage` among the `theme.ts`-converted components, additively, and keeps the remaining-inline parity statement true (AC 12)
Proof: run contract | check-harness-board-page-contract: row 82 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/README.md` and read the converted-screens statement

**C13** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 13)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-harness-board-page/evidence/index.md` and read the implementation block

**C14** - Shared roadmap row 82 is `in spec entry-component-contract-port-harness-board-page` in `roadmap.md` and `evidence/inventory.tsv`, rows 81 and 83 stay outside the spec, and the roadmap and contract gates exit 0 in both modes at HEAD (AC 14)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract | check-harness-board-page-contract: row 82 assigned to this spec, contract green
Proof: run contract-state | check-harness-board-page-contract: row 82 assigned to this spec

**C15** - The scoped lib run passes the moved board component spec (24 behavior tests plus the theme-contract, `IDecafComponent`-surface and dark-mode tests) and the board story spec (3 tests) (AC 15)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/board/harness-board-page/harness-board-page.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-board-page.stories.spec.ts

**C16** - The app unit run passes with the re-pointed `board.page.spec.ts` (AC 16)
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/board/board.page.spec.ts

**C17** - Lint passes and both TypeScript gates exit 0 (AC 17)
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (6) | `.ts` C1 · `.html` C1 · `.scss` C2 · `theme.ts` C4 · README C10 · spec C1 | - |
| theme scalar slots (65) | table-driven over all 65 slots by the moved spec, asserted by C4 | - |
| theme keyed records (7) | table-driven over all 7 records and 17 entries by the moved spec, asserted by C4 | - |
| static data-testids (26) | board-page C6 · board-project-chip C6 · board-new-task C6 · board-alert-dismiss C6 · board-retry C6 · board-columns C6 · board-card-progress C6 · board-drawer C6 · board-drawer-close C6 · board-drawer-assignee C6 · board-drawer-route-kind C6 · board-drawer-graph C6 · board-drawer-activity C6 · board-drawer-cost C6 · board-drawer-agent-select C6 · board-route-agent C6 · board-drawer-workflow-select C6 · board-route-workflow C6 · board-route-chat C6 · board-open-session C6 · board-route-clear C6 · board-route-status C6 · board-route-error C6 · board-drawer-dismiss C6 · board-alert C6 · board-error C6 | - |
| dynamic testid expressions (3) | board-intake-&lt;id&gt; C6 · board-card-&lt;id&gt; C6 · board-action-&lt;status&gt; C6 | - |
| i18n keys (59) | table-driven over all 59 rendered `harness.board.*`/`harness.common.*` keys by the contract gate, asserted by C6 | - |
| public members (55) | table-driven over all 55 members (the `projectId` input, 14 signals, 6 computeds and 34 methods) by the contract gate, asserted by C3 | - |
| contract members (7) | `@Dynamic` C8 · className C8 · uid C8 · locale C8 · refreshing C8 · enableDarkMode C8 · elementClass C8 | - |
| importers and consumers (6) | public-api C1/C9 · app page import C9 · app page spec C9 · story plays C11 · flat-path absence C9 · story spec unchanged C15 | - |
| board stories (9) | Default C11 · Project scoped C11 · Task drawer C11 · Intake C11 · Intake error C11 · Loading C11 · Error C11 · Empty C11 · Dark mode C11 | - |
| behavior tests (24) | table-driven over all 24 tests in the moved spec file, asserted by C3 and C7 | - |
| entry README (1) | board name C12 | - |
| shared roadmap state (3) | `roadmap.md` row 82 C14 · `inventory.tsv` row 82 C14 · rows 81 and 83 outside C14 | - |
| gates (8) | unit-lib C15 · unit-app C16 · contract C14 · contract-state C14 · roadmap C14 · lint C17 · spec typecheck C17 · lib typecheck C17 | - |

- Claims naming a selector, a testid, an importer path or a consumer selector (C1, C3, C6, C9,
  C11): each has a contract-gate or unit proof that would fail if the name or path were lost

## Swept

- validation: C7 - the board has no client-side validation; the server owns transition validity and a rejected move surfaces through the alert and reload, the rejection reason rendered through `harness.board.moveRejected`
- failure modes: C7 - the board load, the cost rows and both routing catalogs fall back quietly or surface `harnessErrorMessage` in the error state/alert; a route failure renders `board-route-error` with the mapped message (the real 422 body shape is covered); an intake or transition failure sets `actionError` and reloads
- idempotency: C7 - every write (new task, intake, transition, route, unroute) guards on `busy()`/`routeBusy()`, resets its feedback and reloads the board, so repeating the gesture is safe
- authorization: n/a - no route guard or credential handling in this component; the page renders what the API returns
- concurrency: C7 - `routeBusy` gates every routing action; the selection-sync effect guards with `lastRoutedSelectionId`; `takeUntilDestroyed` closes every subscription on destroy
- data lifecycle: C7 - nothing persists locally; the page derives from the fetched `BoardView` and the cost rows, and the drawer mirrors the selected task
- dependency failure: C7 - a failed board load renders the error state with retry; a failed catalog load leaves an empty picker; `aiCostRows` is feature-detected and falls back to an empty list
- state transitions: C6/C7 - loading, empty, error and loaded; idle, routing and routed; selected/unselected drawer; `NEXT_ACTIONS` per status; the dark palette reaction
- observability: C6 - `role="toolbar"`, `role="group"`, `role="alert"`, `role="status"`, `role="region"`, `aria-busy` and the stable `board-*` testid surface are the observable structure

## Handoff

- **Base commit:** `0d0581db4c41e5c18bb1094d033164058894ded7` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries the rows 78-79 test-bench/inspector implementation in flight and the sibling spec folders, preserved unchanged by this planner)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib run green (2 files, 27 tests); app run green (75 files); lint green; both typechecks exit 0; roadmap gate green (`check-roadmap: 173 rows, 48 ported, 68 pending, 3 done, 17 in spec, 37 excluded` after the row 82 assignment); the new contract gate is green in default mode after the assignment and red in `--contract` mode before implementation by design (flat file still present, folder missing)
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of the board story in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
