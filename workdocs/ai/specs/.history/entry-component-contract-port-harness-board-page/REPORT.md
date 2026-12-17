# REPORT — entry component contract port, harness-ui slice (board page)

**Base commit:** `0d0581db4c41e5c18bb1094d033164058894ded7` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries the rows 78-79 test-bench/inspector implementation in flight and the sibling spec folders, preserved unchanged by this planning run)

## Cross-reference and owner decision

This is the thirteenth spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/entry-component-contract-port/` (rows 1-2),
`workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/` (row 3) and the in-flight
slices under `entry-component-contract-port-harness-provider-manager/` (row 4),
`entry-component-contract-port-harness-memory-recovery/` (rows 5-6),
`entry-component-contract-port-recovery-card-genui-visual/` (rows 7-8),
`entry-component-contract-port-harness-decisions-plan-table/` (rows 9-10),
`entry-component-contract-port-scoped-credentials-integrations/` (rows 11-12, delivered),
`entry-component-contract-port-workspace-picker/` (row 13, delivered),
`entry-component-contract-port-harness-agent-studio/` (rows 76-77, delivered),
`entry-component-contract-port-harness-test-bench-inspector/` (rows 78-79, implementing now),
`entry-component-contract-port-harness-block-palette/` (row 80, plan written) and
`entry-component-contract-port-harness-workflow-canvas/` (row 81, plan written). This spec takes
roadmap row 82, `HarnessBoardPage` (`ngx-decaf-harness-board-page`), re-verified as not ported
before choosing: it still sits flat with no `.html`, `.scss`, `theme.ts`, README, `@Dynamic()` or
`IDecafComponent`. Rows 78-81 stay outside.

Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

The shared roadmap row 82 is set to
`in spec entry-component-contract-port-harness-board-page` in `roadmap.md` (status and spec
column) and in `evidence/inventory.tsv` (status column; the parent gate compares the two files, so
both move together). Rows 81 and 83 stay outside.

## Playbook: feature

Route: **spec** via `spec-lean`. One harness-ui page — the task board — reaches the component
contract in two sequential slices; its theme contract, README, spec migration, consumer selector
re-points, story plays, evidence and the shared roadmap state ship with it. The task's
classification is the spec route (the program's rules, the sibling specs and the task's delivery
list: plan, checks, report, prompts, frontend prompt, evidence and the contract gate).

## Trace

- Entry surface: `src/harness-ui/public-api.ts:254` exports `HarnessBoardPage` from the flat
  `./board/harness-board-page.component` path; the demo page
  `src/app/pages/harness/board/board.page.ts:11` imports it from the flat path and hosts it at
  `board.page.html:9`.
- Current state: single file `src/harness-ui/board/harness-board-page.component.ts` (1726 lines);
  `NEXT_ACTIONS` at 50-56; selector 72; `OnPush` 74; imports list 75; host class metadata 76;
  inline template 77-488 (411 lines); inline styles 489-1134 (645 lines, 99 rule blocks);
  class 1135-1726.
- Public contract: selector `ngx-decaf-harness-board-page`; the `projectId` input; no outputs;
  14 public signals; 6 public computeds (`sources`, `columns`, `tasks`, `kanbanConfig`,
  `selectedTask`, `nextActions`) plus the private `statusToColumn`; 34 public methods
  (`columnTitle`, `columnTitleFor`, `shortId`, `initials`, `priorityCode`, `childTasks`,
  `subtaskProgress`, `cardMeta`, `relativeTime`, `formatTime`, `isRunning`, `statusLabel`,
  `statusTone`, `statusGlyph`, `drawerChildren`, `costForTask`, `tokenSummary`, `activityFor`,
  `reload`, `load`, `routeLabel`, `routeKind`, `onAgentPick`, `onWorkflowPick`, `routeWithAgent`,
  `routeWithWorkflow`, `chatAboutTask`, `openSession`, `clearRoute`, `newTask`, `intake`,
  `transition`, `onMoved`, `onMoveRejected`); the private `taskCost`, `compactTokens`, `loadCosts`,
  `loadRoutingCatalogs`.
- Hook surface: 24 static data-testids and 3 dynamic testid expressions already in the template;
  the spec selects the `.harness-board` root (62) and `.harness-board__state--error` (89) but
  otherwise drives every gesture through testids; the app page spec selects `.harness-board__alert`
  (110); the story plays select `.harness-board__alert` (64, 85).
- Styling: 99 rule blocks; 139 `--dcf-alias-*` references with `Canvas`/`CanvasText`/`GrayText`/
  `ActiveText`/`LinkText`/`Mark`/`Highlight` fallbacks; 20 `color-mix` literals; a
  `:host-context(body[data-ds-dark-theme])` override at 663-665; four `@media` blocks (641 px
  kanban column widths 620-626, 900 px workarea/drawer 1113-1121, 480 px padding 1122-1126,
  reduced-motion 1127-1131); three `#fff` uses (557, 989, 1108); two dead rules
  (`.harness-board__card-state` 698-700, `.harness-board__drawer-dismiss` 935-942).
- i18n: 59 `harness.board.*`/`harness.common.*` keys; the `harness.board.*` family is
  consumer-owned per the entry README (`Catalog contract`), `harness.common.*` lives in
  `src/lib/i18n/data/{en,pt}.json`; no key is added.
- Specs to migrate: board spec (643 lines, 24 tests; barrel import at 7; testing helpers at 9-23);
  app page spec (4 tests; `.harness-board__alert` at 110); `workflow/i18n.spec.ts` does not mount
  the board.
- Story: `src/stories/harness-ui/harness-board-page.stories.ts` (145 lines; module JSDoc 11-18;
  meta 20-36; 9 exports 41-144; closing `Dark mode` 126-144 via `darkModeTemplate`) and its 3-test
  story spec.
- The contract analog is the fresh same-entry `src/harness-ui/chat/session-activities/` and the
  workspace picker `src/harness-ui/projects/harness-workspace-picker/` (component, theme, template,
  README, spec; `@Dynamic()`, `templateUrl`/`styleUrl`, `IDecafComponent`, `uid`, `elementClass`,
  dark effect inside `untracked`; the spec's `expectSlotRendered`, `mediaProvider`, contract
  surface and dark-mode tests).
- Tree state: the rows 78-79 implementation is mid-move in this checkout
  (`src/harness-ui/studio/harness-agent-test-bench/` staged, `harness-agent-test-bench.stories.ts`
  mid-edit). One scoped run attempted while those files were half-moved failed to compile
  (TS7031/TS7006 in that story); it went green when the edit settled. Not this spec's files.

## Data shape

One presentation page. The board reads the project-scoped `BoardView`, the cost rows, the agent
profiles and the workflows through `HarnessUiApi`, derives the columns, tasks, `kanbanConfig`, the
selection, the drawer sections and the next actions, and writes through the existing
`createTask`/`transitionTask`/`routeTask`/`unrouteTask`/`boardIntake` calls. The port changes
neither the requests nor the derived state shapes nor the types in `src/harness-ui/api/types.ts`
and `src/harness-ui/ai/types.ts`; only the storage location (folder), the styling source (theme
slots) and the hook surface (stable testids) change. Nothing persists locally; navigation stays
`/chat/<sessionId>`.

## Throughput

- One component, one implementer, two sequential slices: S1 board contract (the bulk), S2
  story plays/entry README/evidence/roadmap/gates.
- Parallel safety: this spec touches `src/harness-ui/public-api.ts` (one export line) and
  `src/harness-ui/README.md` (one additive prose statement), the two files every in-flight sibling
  slice also touches; every edit is additive on this spec's own lines. The product folder
  (`board/harness-board-page/`) is disjoint from every sibling folder; the kanban entry
  (`src/kanban/**`) is already `ported` and stays untouched.
- The scoped unit command runs once (2 files, 27 baseline tests); the app run (75 files) is needed
  because `board.page.spec.ts` mounts the board through the demo page.

## Decision

One shape is settled by the owner decision and the repository contract: move the flat component
into its own folder, move markup and styles out, express the look through a component `theme.ts`
(65 scalar slots plus 7 keyed records) with palette-only Tailwind classes, add `IDecafComponent` +
`@Dynamic()` + the media-service dark toggle, keep every behavior, i18n key and API call, write the
README, migrate the spec and keep the stories. No subagent proposals were needed: only one valid
shape exists under the contract.

DECISION FLAGGED FOR REVIEW: one component in this spec (row 82 only) vs also riding rows 80-81 —
rows 80-81 already have their own specs and are in flight; the board is 1726 lines, above the
program's largest delivered component (1144 lines), and takes its own spec.

DECISION FLAGGED FOR REVIEW: move the flat files into `board/harness-board-page/` vs keeping them
flat with `theme.ts` beside them — the component skill scopes `theme.ts` to one component, and
every delivered harness-ui slice used a folder.

DECISION FLAGGED FOR REVIEW: 65 scalar slots plus 7 keyed records (17 entries) vs a smaller
hand-grouped theme — the theme is derived selector by selector from the 99 rule blocks; modifier
and state slots repeat their base classes, which keeps every current visual state expressible and
every slot DOM-provable.

DECISION FLAGGED FOR REVIEW: drop the two dead rules (`.harness-board__card-state`,
`.harness-board__drawer-dismiss`) and the no-op reduced-motion block vs carrying them as slots —
neither selector is rendered by the template and the action rule has no transition to disable;
carrying them would make theme entries unprovable through the DOM.

DECISION FLAGGED FOR REVIEW: exact breakpoints through `min-[641px]:`/`max-[900px]:`/
`max-[480px]:` utilities, with the kanban column width rule as `[&_ngx-decaf-kanban-column]`
arbitrary variants in the `board` slot, vs rounding to default Tailwind breakpoints — 900 px is
not a default and rounding would move the layout switch; the codebase already uses arbitrary
variants.

DECISION FLAGGED FOR REVIEW: `pillTone.violet` (the `in_review` status) maps to the
`secondary-light-*` scale vs a new violet — there is no violet/info scale in the palette, and
`secondary-light-*` is the library's info family.

DECISION FLAGGED FOR REVIEW: two additive testids (`board-alert`, `board-error`) vs keeping the
old BEM class names as hooks — the styling contract prefixes project-authored hooks with `dcf-`,
and the story plays, the app page spec and the lib spec select the old names today; stable
testids keep every gesture proven without tying it to a style string.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and read
`Components/Harness/Board` in light and dark: the kanban columns with their cards (id, priority,
source, meta, subtask progress, avatar, status pill and cost), opening the drawer from a card,
the drawer's assignee/route chip, subtask graph, activity, budget, agent and workflow pickers and
routing buttons, the chat/open-session/clear actions and their feedback, the transition buttons,
source intake and its error alert, the project-scoped story, the loading, error and empty states,
and the closing `Dark mode` story rendering dark with the in-canvas toggle. It passes when the
scoped specs and the contract gate are green; the visual check is recorded as prose only, with no
PNG (`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`, 2026-12-16).

## Already there

Partially — the component, its spec, its story, its story spec and its consumers exist and behave
as specified; the contract artifacts (`theme.ts`, `.html`, `.scss`, README, `@Dynamic()`,
`IDecafComponent`, dark toggle, palette-only styling) and the two additive testid hooks are
missing.

## Baseline gates

At the planning tree (`0d0581db` plus the rows 78-79 in-flight implementation and the sibling spec
folders):

- Scoped lib unit: 2 files, 27 tests passed (5.62 s) — board component spec (24), board story spec
  (3).
- App unit (`npm run test:app`): 75 files passed (25.02 s).
- Lint (`rtk proxy npm run lint`): `All files pass linting.`
- `npx tsc -p tsconfig.spec.json --noEmit`: `TypeScript: No errors found`, exit 0;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`: `TypeScript: No errors found`, exit 0.
- Parent roadmap gate after the row 82 assignment:
  `check-roadmap: 173 rows, 48 ported, 68 pending, 3 done, 17 in spec, 37 excluded`, exit 0.
- New contract gate: green in default mode (`row 82 assigned to this spec`, exit 0), red in
  `--contract` mode before implementation by design (2 errors: the flat file is still present and
  the folder is missing; the remaining contract items are audited once the folder exists).
  Commands and outputs: `evidence/index.md`.
- Spec validators: `validate_plan.py` 0 errors / 0 warnings; `validate_checks.py` 0 errors / 0
  warnings.

## Complexity

**8/10** — a 1726-line page (411 template lines, 645 style lines, 591 class lines) moves into a
folder and is rebuilt on 65 theme slots plus 7 keyed records (17 entries) with palette-only
Tailwind classes, keeping the kanban width override as arbitrary variants and the exact
641/900/480 px breakpoints, gains `IDecafComponent`/`@Dynamic()`/dark-mode wiring, a 59-key i18n
surface, a 26-static/3-dynamic testid contract and a README; its 643-line, 24-test spec is
migrated (three class-only selectors re-pointed, theme/contract/dark tests added) and the board
story plays plus the app page spec are re-pointed, while the full public contract and every
behavior stay intact; no route, persistence or public symbol change.

## Tokens

- planner: not available
- implementer: not available (the harness exposes no per-run token counters for this run)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None blocking — the one-component scope, the folder move, the theme/testid contract, the dead-rule
drop, the breakpoint mapping and the violet mapping are flagged above for the owner and do not
stop the deliverable.

## Implementation (implementer)

### What was built and why

- **Slice 1** (commit `9d1c4b6d`, `DECAF-26 feat(harness-ui): move the board page to the
  component contract`): moved `harness-board-page.component.{ts,spec.ts}` into
  `src/harness-ui/board/harness-board-page/`; created `harness-board-page.component.html` (the
  411-line inline template moved out, every class bound through `theme` slots and the root
  through `elementClass()`), `harness-board-page.component.scss` (only the former `:host`
  layout block: `display: block`, `height: 100%`, `min-height: 0`; the host text colour lives in
  `theme.root`) and `theme.ts` (`IHarnessBoardPageTheme` + `harnessBoardPageTheme` with the 65
  scalar slots and the 7 keyed records, 17 entries; the nine modifier slots `chipAction`,
  `stateError`, `cardBusy`, `cardSelected`, `avatarSm`, `pillRun`, `pillCost`, `actionPrimary`,
  `actionGhost` repeat the base classes they compose). Every `--dcf-alias-*` reference, every
  `color-mix` literal, the Canvas/GrayText/ActiveText/LinkText/Mark/Highlight fallbacks, the
  `:host-context(body[data-ds-dark-theme])` override, the three `#fff` uses and the two dead
  rules (`.harness-board__card-state`, `.harness-board__drawer-dismiss`) are gone; the 641 px
  kanban-column widths moved to `min-[641px]:[&_ngx-decaf-kanban-column]:flex-[0_0_16.5rem]`
  (+ `min-w`/`max-w` companions) in the `board` slot, the 900 px rule to `max-[900px]:flex-col`
  / `max-[900px]:w-full max-[900px]:max-h-[46%]` and the 480 px padding to `max-[480px]:p-2`.
  Added `@Dynamic()`, the `IDecafComponent` members (`className`, generated `uid`, `locale`,
  `refreshing`, `enableDarkMode`, `elementClass`) and the media-service dark effect inside
  `untracked`; kept `OnPush`, the selector, the `projectId` input, every signal, computed,
  public/private method, kanban binding, role, aria attribute, i18n key and the three
  `data-priority`/`data-source`/`data-tone` style attributes. Added the `board-alert` and
  `board-error` testid hooks (26 static testids, 3 dynamic expressions). Re-pointed
  `public-api.ts` (one export line), the demo page import and the app page spec (folder import
  and `[data-testid="board-alert"]`). The spec moved and now imports
  `../../testing/harness-ui-testing`, `../../api/types`, `../../ai/types` and `./theme`; the
  `.harness-board` root query became `[data-testid="board-page"]` and the
  `.harness-board__state--error` query `[data-testid="board-error"]`; four tests were added
  (two theme walks over all 65 slots and all 17 record entries, the `IDecafComponent` surface,
  the dark-palette reaction with the `NgxMediaService` stub), for 28 board tests.
- **Slice 2** (this change): story plays re-pointed at `[data-testid="board-alert"]` (lines 64
  and 85; every export, the closing `Dark mode` toggle and the module JSDoc keep their content),
  one additive line in `src/harness-ui/README.md` naming `HarnessBoardPage` among the
  `theme.ts`-converted components (no sibling line reworded), the evidence index filled with the
  real gate output, and this REPORT update.

### Reference Map (frontend prompt)

- Target: [harness-board-page.component.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/harness-ui/board/harness-board-page/harness-board-page.component.ts),
  [harness-board-page.component.html](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/harness-ui/board/harness-board-page/harness-board-page.component.html),
  [theme.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/harness-ui/board/harness-board-page/theme.ts).
- Analog: [harness-session-activities.component.ts:49-100](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/harness-ui/chat/session-activities/harness-session-activities.component.ts)
  (`@Dynamic`, `templateUrl`/`styleUrl`, `IDecafComponent`, `theme`, `className`/`uid`/`locale`/
  `refreshing`/`enableDarkMode`, `elementClass`, dark effect in `untracked`) and its theme
  ([theme.ts:57](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/harness-ui/chat/session-activities/theme.ts),
  `dcf-` hooks + palette + `dark:` pairs, muted pairing at `:84-87`).
- Kit primitives: the native `button`/`select`/`span` markup and the hosted
  `ngx-decaf-kanban-board`/`ngx-decaf-kanban-card` are kept (`harness-board-page.component.html`),
  with the shared text-field focus pattern from
  [harness-workspace-picker theme.ts:40-46](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/harness-ui/projects/harness-workspace-picker/theme.ts).
- Tokens inherited: `src/tailwind.theme.css` palette scales (`primary-*`, `success-*`,
  `warning-*`, `error-*`, `secondary-light-*`, `gray-*`, `white`), `shadow-theme-sm`
  ([src/tailwind.theme.css:148-151](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/tailwind.theme.css)).
- Contracts: [harness-ui README](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/harness-ui/README.md)
  (catalog contract; `harness.board.*` is consumer-owned), `decaf-angular-component` (theme.ts,
  README, secondary-entry rules), `decaf-angular-styling` (palette, dark pairing, focus pattern),
  `decaf-angular-testing` (theme walk through the DOM, no tautological assertions).
- Gaps: none in the kit; the story fake carries no child tasks, so the drawer's subtask graph is
  only reachable in the component spec (see Live scenario).

### Deviations from the plan

- The selected card uses `ring-2 ring-primary-500/25` instead of the old `border-color` +
  `box-shadow`: the old rule set `border-color` on an element with no border width, so only the
  shadow ring was visible; the ring reproduces that visual without a layout shift.
- The keyed tone records are mutually exclusive with their base colours (review round 1, B1):
  `priorityTone`, `sourceTone`, `pillTone`, `nodeTone` and `nodeIcon` entries are complete class
  sets and the template picks one (`toneClass(...) || theme.base`); `routeTone` and `tlTone` carry
  only the colour over a base stripped of that family (`routeChip` has no colour utilities, `tl`
  no `before:bg-*`), composed with `compose`. The first cut concatenated base and tone, and
  equal-specificity Tailwind order made the neutral base win (see Review round 1). The nine
  modifier slots still repeat their base classes, as the criterion requires.
- Three protected helpers were added (`compose`, `toneClass`, `cardClass`) so the template keeps
  one `[class]` binding per element; the plan explicitly allows a class-joining helper.
- `data-priority`, `data-source`, `data-tone`, `data-route` and `data-node-status` are kept on
  the elements even though the styling now comes from classes (they stay inspectable and cost
  nothing); they were never part of the testid contract.
- The entry README line was appended after the canvas line (additive, no sibling statement
  reworded), and `public-api.ts` keeps every sibling export untouched.

### Quality checklist

- Decoration: no new shadow, gradient or eyebrow; the kanban grid and the drawer carry the
  identity (verified in the story).
- States: loading, empty, error+retry, loaded, action alert with dismiss, busy/route-busy
  disabling, route success/error, intake error, drawer open/closed, all `NEXT_ACTIONS`, the
  priority/source/route/node tones and the dark palette — each has a spec proof; visually
  verified: loaded board, drawer, action alert (Intake error story), dark story.
- Accessibility: toolbar/sources/alerts/status/region roles, `aria-busy`, translated
  `aria-label`s, `aria-hidden` markers, focus-visible rings and disabled semantics kept; the
  axe test (WCAG A/AA) passes; not re-audited with a screen reader.
- Localization: every key kept; no key added or renamed.

### Review round 1 (B1, fixed)

Finding: the tone records were concatenated over bases that already paint the same property
(`pill`/`priority` = `bg-gray-100 text-gray-500`, `routeChip`/`graphIcon` = `dark:bg-white/10`,
`graphNode` = `dark:bg-white/[0.03]`, `tl` = `before:bg-gray-400`). Equal specificity left the
winner to the compiled Tailwind order and the neutral base won.

Browser-probed computed values in the shared Storybook (`Components/Harness/Board`, `P0`
critical priority = the danger tone; `P3` medium = neutral; dark story for the dark palette):

| Case | Before | After |
| --- | --- | --- |
| Light P0 critical `background-color` | `oklch(0.967 0.003 264.542)` (gray-100, neutral) | `oklch(0.915417 0.0430753 27.326)` (error-100) |
| Light P0 critical `color` | `oklch(0.551 0.027 264.364)` (gray-500, neutral) | `oklch(0.37512 0.139865 27.326)` (error-700) |
| Light P3 neutral | `oklch(0.967 0.003 264.542)` / `oklch(0.551 0.027 264.364)` | unchanged |
| Dark P0 critical `background-color` | `oklab(0.999994 0.0000455678 0.0000200868 / 0.1)` (white/10, same as neutral) | `oklab(0.577107 0.191166 0.0987778 / 0.15)` (error-500/15) |
| Dark P0 critical `color` | `oklch(0.707 0.022 261.325)` (gray-400, same as neutral) | `oklch(0.703973 0.150639 27.326)` (error-400) |
| Dark running pill `background-color` | neutral white/10 (tone dead) | `oklab(0.466031 0.0659164 -0.212933 / 0.15)` (primary-500/15) |
| Dark neutral pill | `oklab(0.999994 … / 0.1)` / `oklch(0.707 0.022 261.325)` | unchanged |

Fix: `priorityTone`, `sourceTone`, `pillTone`, `nodeTone` and `nodeIcon` are now complete class
sets picked exclusively (`toneClass(...) || theme.base`); `routeChip` lost its colour utilities and
`tl` its `before:bg-*`, with `routeTone`/`tlTone` carrying only the colour over those layout bases.
The spec adds `expectToneExclusive` (the tone element must not carry any base colour utility the
tone does not declare) over every exclusive pair, plus assertions that the composed bases carry no
colour of the family their tones paint; a `todo` child task was added to the rich fixture so the
neutral `graphNode`/`graphIcon` bases render and are provable. README gotcha updated.

### Live scenario (result)

Checked in the shared Storybook dev server already up on port 6006 (no server started or
stopped; no screenshots): `Components/Harness/Board` renders the ten story cards with the theme
classes (root `dcf-harness-board-page` over `bg-gray-50 dark:bg-gray-950`, card `dcf-harness-
board-page__card` over `bg-white dark:bg-white/[0.03]`), no `.harness-board` class anywhere;
clicking a card opens the drawer with the assignee section, the agent/workflow pickers, the
activity timeline, the budget table and the routing actions; the `Intake error` story renders
the `board-alert` hook with the dismiss control; the closing `Dark mode` story enters with
`dcf-palette-dark` on the document and on the host and paints the gray-950 ground; at 390 px the
workarea stacks (`flex-direction: column`), the drawer goes full width with `max-height: 46%`,
and the toolbar keeps its role. The drawer's subtask graph and progress are not reachable in the
story data (the story tasks carry no `parentId`); the component spec proves them with child
tasks. No console errors on the walked stories.

### Changed files

- `src/harness-ui/board/harness-board-page/harness-board-page.component.ts` (moved, rewritten
  decorator/imports, `IDecafComponent`, dark effect, three protected helpers)
- `src/harness-ui/board/harness-board-page/harness-board-page.component.html` (new, the template)
- `src/harness-ui/board/harness-board-page/harness-board-page.component.scss` (new, `:host` only)
- `src/harness-ui/board/harness-board-page/theme.ts` (new, 65 slots + 7 records)
- `src/harness-ui/board/harness-board-page/harness-board-page.component.spec.ts` (moved, imports
  and selectors updated, 4 tests added)
- `src/harness-ui/board/harness-board-page/README.md` (new)
- `src/harness-ui/board/harness-board-page.component.ts` and `.component.spec.ts` (deleted)
- `src/harness-ui/public-api.ts` (one export line)
- `src/harness-ui/README.md` (one additive statement)
- `src/app/pages/harness/board/board.page.ts` (import path)
- `src/app/pages/harness/board/board.page.spec.ts` (import path and `board-alert` selector)
- `src/stories/harness-ui/harness-board-page.stories.ts` (two play selectors)
- `workdocs/ai/specs/features/entry-component-contract-port-harness-board-page/evidence/index.md`
- `workdocs/ai/specs/features/entry-component-contract-port-harness-board-page/REPORT.md`

### Gates at the reviewed HEAD

- Scoped lib unit: 2 files, 31 tests passed (board spec 28, story spec 3), 5.57 s.
- App unit: 75 files, 439 tests passed, 22.27 s.
- Lint: `All files pass linting.` (one intermediate failure on `@typescript-eslint/array-type`,
  fixed).
- `npx tsc -p tsconfig.spec.json --noEmit`: `TypeScript: No errors found`, exit 0.
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`: `TypeScript: No errors found`, exit 0.
- Contract gate default: `check-harness-board-page-contract: row 82 assigned to this spec`,
  exit 0; `--contract`: `check-harness-board-page-contract: row 82 assigned to this spec,
  contract green`, exit 0.
- Parent roadmap gate: `check-roadmap: 173 rows, 48 ported, 62 pending, 3 done, 23 in spec,
  37 excluded`, exit 0 (the pending/in-spec split keeps moving because sibling slices are being
  assigned rows meanwhile; this slice edited no roadmap line).

### Flagged decisions (implementer)

DECISION FLAGGED FOR REVIEW: the selected card ring (`ring-2 ring-primary-500/25`) vs carrying
the old `border-color` + `box-shadow` pair literally — the old `border-color` painted nothing
without a base border width, so the ring is the faithful visual; a literal border would shift the
card by 1 px when selected.

DECISION FLAGGED FOR REVIEW: the keyed records hold tone classes only, composed with the base
slot in the template, vs every record entry repeating its base slot — the criterion's
base-repetition requirement names the nine modifier slots, and composing records keeps each
tone provable without duplicating five base strings; the rendered outcome is identical.

DECISION FLAGGED FOR REVIEW: three protected helpers (`compose`, `toneClass`, `cardClass`) vs
inline ternary chains in the template — the plan allows a class-joining helper; protected methods
stay out of the public surface, so the 55-member public contract is unchanged.

DECISION FLAGGED FOR REVIEW: the story data has no child tasks, so the drawer's subtask graph is
not reachable in Storybook vs extending the story fake — the story fake is shared with sibling
slices and outside this spec's file list; the component spec proves the graph, progress and both
node tones with local fixtures, and the visual check notes the gap.
