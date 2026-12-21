# REPORT — scrum drag and drop flow (BUG-21-12-2026-01)

**Base commit:** 98886865f16aaecb871aa35d43176ef1e9e57c8f

## Playbook: bug-fix

Route: bug → `BUG-21-12-2026-01-scrum-drag-drop-empty-column-and-handler.md`
(`workdocs/ai/artifacts/`, written through the `handoff` skill).

## Task

Owner report (Portuguese, verbatim): "a medida que formos a ageitando nessa rodada, vou unificar
em features, so fica 1 ou ele ou de models, a rota vai ficar features/x
já fiz com scrum, mas ela está com problema, a função de arrastar e soltar nao está funcionando
bem, nao consigo soltar de in progess para to do, tem que deixar todo o fluxo funcional, verificar
se eh problema na pagina (handler) ou se da lib"

Scope: route `features/scrum` (`src/app/AppRoutes.ts`, `src/app/models/ScrumPageModel.ts`,
`src/app/handlers/ScrumHandler.ts`), determine whether the defect is in the demo page/handler or
in the library (`src/scrum`, `src/kanban`) and fix the root. Whole flow: drag between all column
pairs both directions, reorder inside a column, empty column as a target, keyboard move, backlog
to sprint, sprint switch, search filter, read-only/loading/error states, last-event badge, reset.
`src/app/AppRoutes.ts` has the owner's uncommitted changes: untouched.

## Hypotheses

- **H1 (kept) — library, empty column drop target hidden.** `kanbanColumnTheme.dropzoneEmpty`
  (`src/kanban/components/kanban-column/theme.ts:50`) is `'dcf-hidden justify-center'`, applied
  to the `ul[cdkDropList]` when the column has no visible items
  (`src/kanban/components/kanban-column/kanban-column.component.html:59`). Empty column →
  `display: none`, rect `0x0` → CDK drop list cannot receive a drop. Evidence: real pointer drag
  into an empty To do stays in In progress; removing `dcf-hidden` from the `ul` makes the same
  drag succeed (REPRO.md runs 1-2).
- **H2 (kept, app handler) — `ScrumHandler.sync()` throws on the sprint selector.**
  `src/app/handlers/ScrumHandler.ts:182-183` calls `.disabled.set()` / `.loading.set()` on
  `DcfSprintSelectorComponent`, whose `disabled`/`loading` are read-only `input(false)` signals
  (`src/scrum/components/sprint-selector/sprint-selector.component.ts:55-56`). Result:
  `TypeError: _ScrumHandler.selector?.disabled.set is not a function` on every sync-triggering
  event; the throw happens before `report()` and `board.sprintId.set()`, so the last-event badge
  never updates on accepted actions and the sprint switch never changes the board's sprint id.
  Evidence: REPRO.md run 3, console stack, selector text vs `data-sprint-id`.
- **H3 (kept, app handler) — reset copies current backlog items.** `ScrumHandler.initialTasks()`
  (`src/app/handlers/ScrumHandler.ts:207-209`) clones `ScrumHandler.backlog?.items()` (current
  state) instead of the initial seed rows, so `reset()` after an assignment keeps the mutated
  state. Evidence: REPRO.md run 4.
- **H4 (dropped) — WIP limit on To do (4) blocking the drop.** Drag into a full To do is refused
  with `wip-limit` and full feedback (live region announcement + badge
  `taskMoveRejected: task-6 wip-limit`); dragging into To do with 1 card is accepted. Expected
  behaviour, not the reported bug.
- **H5 (dropped) — CDK drop list wiring / handle.** Drops between occupied columns, column
  reorders, backlog reorders and keyboard move all work; the bug reproduces only when the target
  column is empty (H1).
- **H6 (dropped) — gesture start on card body.** Dragging the card body does nothing because
  `cdkDragHandle` limits drag to the grip (`src/kanban/components/kanban-card/kanban-card.component.html:15`),
  as documented in the component README; not the defect.
- **H7 (dropped, pre-existing library gap) — returning a task to the backlog.** The backlog
  assignment select rejects an empty value as `unchanged`
  (`src/scrum/components/scrum-backlog/scrum-backlog.component.ts`, `assignmentRejectionReason`)
  and the sprint board has no assignment control; there is no unassign path in the contract.
  Left out of this bug (see Flagged decisions).

## Decision

Fix proposals were written by the planner's one allowed subagent into
`evidence/PROPOSALS.md` (three lenses: P1 minimal/local, P2 boundary, P3 structural). Judged
against right boundary, blast radius, testability, smallest diff, and preserving current behaviour:

- **D1 (empty drop target) → P1.** Remove `dcf-hidden` from
  `kanbanColumnTheme.dropzoneEmpty` (`src/kanban/components/kanban-column/theme.ts:50`), keeping
  the alignment class. Right boundary: the theme slot's job is visual classes; the template
  already applies it only when the column is empty (`kanban-column.component.html:59`), so
  dropping the hiding token restores the `ul[cdkDropList]` box with a one-token diff. Verified
  sufficient by the cross-check in REPRO.md. P2 (template/overlay restructure) and P3 (theme
  invariant) carry visual/a11y risk for no extra proof this bug needs.
- **D2 (selector sync throw) → P2.** Make `DcfSprintSelectorComponent.disabled` and `loading`
  writable `model(false)` signals
  (`src/scrum/components/sprint-selector/sprint-selector.component.ts:55-56`), aligning
  `IScrumSelector` in the handler. Right boundary: the model route has no template bindings, so
  handler-driven state must be writable; siblings already expose `loading`/`readonly`/`error`
  as models (`scrum-backlog.component.ts:103,114,119`,
  `scrum-sprint-board.component.ts:87,97,102`) and the selector already exposes
  `selectedSprintId` as a model (`:52`). P1 (drop the two writes from `sync()`) is smaller but
  loses the selector's disabled/loading presentation during the Loading toggle (the original
  page bound `[disabled]="loading()" [loading]="loading()"`), a behaviour regression. The change
  is an additive API widening (`input` → `model` keeps template input bindings working); docs
  and spec update with it.
- **D3 (reset seed) → P1.** Capture the initial rows on the backlog render hook in
  `ScrumHandler` and have `initialTasks()` clone that snapshot
  (`src/app/handlers/ScrumHandler.ts:207-209`, capture next to `:240`). Right boundary for a
  demo-only defect with the smallest diff and no new module or model→handler import; P2 (shared
  seed module) and P3 (store) add files/surface beyond this bug. Testable directly in
  `ScrumHandler.spec.ts` (mutate, reset, expect seed).

Close calls flagged in `## Flagged decisions`: D2 shape and the missing backlog-return path.

## Baseline gates (base 98886865)

Recorded verbatim in `evidence/baseline-gates.txt`:

- Kanban + Scrum specs: `npm run test:fast -- --include='src/kanban/**/*.spec.ts' --include='src/scrum/**/*.spec.ts'` → 7 files, 144 tests passed.
- Scrum functional spec: `npm run test:fast -- --include='../tests/scrum/**/*.spec.ts'` → 1 file, 29 tests passed.
- App specs (`npm run test:app`, 75 files): 74 passed, 1 failed — baseline failure
  `src/app/AppRoutes.spec.ts` (owner's uncommitted `src/app/AppRoutes.ts`, out of scope, do not touch).
- Lint: `rtk proxy npm run lint` → All files pass linting.
- Typecheck: no standalone script; the test runs compile TS clean. No library build needed.

## Complexity

- Score: 5
- Justification: 3 source files across src/kanban, src/scrum and src/app/handlers (+ specs/docs); no data migration; one public API widening (sprint selector `disabled`/`loading` from `input()` to `model()`); shared library components with existing consumers (kanban column, scrum selector) and 3 distinct defects → medium regression risk.

## Regression test

required: (1) `src/kanban/components/kanban-column/kanban-column.component.spec.ts` — an empty column keeps its `ul[cdkDropList]` rendered and not `dcf-hidden` (guards the empty-column drop target); (2) `src/scrum/components/sprint-selector/sprint-selector.component.spec.ts` — `disabled`/`loading` are writable models whose `.set()` disables the control / shows loading (guards the handler-driven state contract); (3) `src/app/handlers/ScrumHandler.spec.ts` — reset after a sprint assignment/move restores the initial seed rows (guards reset).

## Flagged decisions

- DECISION FLAGGED FOR REVIEW: "backlog to sprint and back" is not implemented as a return path vs adding an unassign/back-to-backlog control — the scrum contract has no unassign operation (backlog assignment select rejects empty as `unchanged`, `sprintAssignmentRequestedEvent.sprintId` is a non-empty sprint id, sprint board has no assignment control); adding one is new behaviour/public contract, outside the reported bug and this bug-fix.
- DECISION FLAGGED FOR REVIEW: fix the selector contract by making `disabled`/`loading` writable `model(false)` (P2) vs dropping the handler's two sync writes (P1) — the model route has no template bindings, so handler-driven state must be writable (matches backlog/sprint-board `loading` and selector `selectedSprintId` models); dropping the writes would lose the selector disabled/loading state during the demo loading toggle (the original page bound `[disabled]="loading()" [loading]="loading()"`).

## Implementer completion report

### What changed and why

- **D1 (library, kanban column):** `src/kanban/components/kanban-column/theme.ts:50`
  `dropzoneEmpty: 'dcf-hidden justify-center'` → `'justify-center'`. The template applies that
  slot only when `items().length === 0` (`kanban-column.component.html:59`), so the empty
  `ul[cdkDropList]` stays laid out (`display: flex`, 64px high in the browser) and receives
  drops. Template and the `theme.empty` empty-state block unchanged. JSDoc of
  `IKanbanColumnTheme.dropzoneEmpty` and the component README updated.
- **D2 (library, sprint selector):**
  `src/scrum/components/sprint-selector/sprint-selector.component.ts:55-58` `disabled` and
  `loading` changed from `input(false)` to writable `model(false)` (matching
  `selectedSprintId`), each with JSDoc. `ScrumHandler.sync()` writes they already called now
  work; `IScrumSelector` in `ScrumHandler.ts:81-87` already typed both as `IWritable<boolean>`,
  so no handler typing change was needed. Template bindings `[disabled]`/`[loading]` keep
  working. README updated.
- **D3 (app handler):** `src/app/handlers/ScrumHandler.ts` adds `static seed: IDemoTask[] = []`,
  captured on the backlog render hook (`ScrumHandler.seed = (target.items() ?? []).map(...)`,
  next to the existing `tasks` capture at `:242`), and `initialTasks()` now returns fresh copies
  of `ScrumHandler.seed` instead of `backlog?.items()`. `reset()` restores the initial rows,
  sprint, selection, search, checkboxes and badge.

### Changed files

| File | Change |
| --- | --- |
| `src/kanban/components/kanban-column/theme.ts` | `dropzoneEmpty` drops `dcf-hidden`; property JSDoc updated |
| `src/kanban/components/kanban-column/README.md` | Empty dropzone description updated (stays a drop target) |
| `src/scrum/components/sprint-selector/sprint-selector.component.ts` | `disabled`/`loading` are `model(false)` with JSDoc |
| `src/scrum/components/sprint-selector/README.md` | Inputs contract updated (writable models) |
| `src/app/handlers/ScrumHandler.ts` | Pristine `seed` capture + `initialTasks()` clones it; JSDoc updated |
| `src/kanban/components/kanban-column/kanban-column.component.spec.ts` | Guarding test for the empty-column drop list |
| `src/scrum/components/sprint-selector/sprint-selector.component.spec.ts` | Guarding test for writable `disabled`/`loading` |
| `src/app/handlers/ScrumHandler.spec.ts` | Guarding test: reset restores seed after assignment + move |

No other files changed. `src/app/AppRoutes.ts` and the `add-properties` files were not touched.
Flow evidence added (untracked, not committed): `evidence/after-empty-drop.txt`,
`evidence/after-handler-sync-reset.txt`.

### Commits

- `e5993d0` — `DECAF-26 test(scrum): reproduce empty-column drop, selector writes and reset seed`
  (the three failing tests alone).
- `ea7ba13` — `DECAF-26 fix(scrum): keep empty columns droppable and sync the sprint selector`
  (the five source/doc files; `Status: in review`).

### Proof — failing tests before, passing after

Test commit (before fix), lib scoped run
(`npm run test:fast -- --include='src/kanban/...spec.ts' --include='src/scrum/...spec.ts'`):

```
 FAIL  src/kanban/components/kanban-column/kanban-column.component.spec.ts > DcfKanbanColumnComponent > keeps the drop list laid out and droppable when the column is empty
AssertionError: expected true to be false // Object.is equality
  src/kanban/components/kanban-column/kanban-column.component.spec.ts:157:55
    157|     expect(dropList.classList.contains('dcf-hidden')).toBe(false);

 FAIL  src/scrum/components/sprint-selector/sprint-selector.component.spec.ts > DcfSprintSelectorComponent > keeps disabled and loading writable so a host handler can drive them
TypeError: disabled.set is not a function
  src/scrum/components/sprint-selector/sprint-selector.component.spec.ts:178:14

 Test Files  2 failed (2)
      Tests  2 failed | 23 passed (25)
```

Test commit (before fix), app run:

```
 FAIL  src/app/handlers/ScrumHandler.spec.ts > ScrumHandler > restores the initial seed rows after a sprint assignment and a board move
AssertionError: expected 'sprint-1' to be null
  src/app/handlers/ScrumHandler.spec.ts:167:32

 Test Files  2 failed | 73 passed (75)
      Tests  2 failed | 440 passed (442)
```
(the other failure is the known baseline `src/app/AppRoutes.spec.ts`.)

After fix:
- lib scoped run: `Test Files 2 passed (2)`, `Tests 25 passed (25)`.
- app run (full gate below): `441 passed / 1 failed` (only the known AppRoutes baseline).

### Proof — REPRO before/after (verbatim excerpts; full files in `evidence/`)

Before (`evidence/before-empty-drop.txt`, `evidence/before-handler-sync-reset.txt`):

```
To do empty: {"display":"none","rect":{"x":0,"y":0,"width":0,"height":0,...},"class list includes dcf-hidden"}
after drag task-6 -> empty To do: cards unchanged, live region ""
Console: [ERROR] ERROR TypeError: _ScrumHandler.selector?.disabled.set is not a function
Sprint switch: {"sel":"Sprint 2 — Next","boardRoot":"sprint-1",...,"badge":"No scrum event yet."}
Loading checkbox: {"boardLoading":true,"selDisabled":false,"selLoading":false,"comboboxDisabled":null,"badge":"No scrum event yet.","spinner":true}
Reset: {"backlogIds":["task-2","task-3","task-4"],"badge":"No scrum event yet."}
```

After (`evidence/after-empty-drop.txt`, `evidence/after-handler-sync-reset.txt`):

```
Empty To do drop list: {"cls":false,"display":"flex","rect":{"x":143,"y":692.171875,"w":228.953125,"h":64}}
drag task-6 -> empty To do: todo ["Reuse Kanban drag/drop mechanics","Typed sprint assignment events"], doing [], badge "taskMoved: task-6 -> todo @ 0"
from review: task-7 moved into todo; from done: task-5 moved into todo; console 0 errors
occupied todo->doing and doing->todo: both moved; reorder in doing swapped the two cards
keyboard: focused [data-kanban-task-id="task-5"] (Done), Space, ArrowLeft, Enter -> review ["task-5","task-7"], done []
Sprint switch: {"sel":"Sprint 2 — Next","boardRoot":"sprint-2",...,"badge":"sprintSelected: sprint-2"}
Loading checked: {"comboboxDisabled":"true","status":"Loading sprints...","spinner":true,"badge":"loading: true"}
Reset after assigning task-1: backlog titles 4 rows, badge "Scrum demo reset.", boardRoot "sprint-1"
Console: Total messages: 57 (Errors: 0, Warnings: 6)
```

### Proof — gates (head `ea7ba13`, foreground, one at a time)

| Gate | Result | Duration |
| --- | --- | --- |
| `npm run test:fast -- --include='src/kanban/**/*.spec.ts' --include='src/scrum/**/*.spec.ts'` | 7 files, 146 tests passed | test 4.67s (32.6s wall) |
| `npm run test:fast -- --include='../tests/scrum/**/*.spec.ts'` | 1 file, 29 tests passed | test 3.20s (28.1s wall) |
| `npm run test:app` | 74 passed / 1 failed (known baseline `src/app/AppRoutes.spec.ts` from owner's uncommitted `AppRoutes.ts`); 441 tests passed / 1 failed | 21.57s test (49.7s wall) |
| `rtk proxy npm run lint` | All files pass linting | 12.0s |

No standalone typecheck script; both scoped test runs compiled TypeScript clean. Full suite,
library build and Storybook build were not run (not requested by the flow).

### Visual verification (before / after, paired by state)

Session: Chromium via `playwright-cli`, `http://localhost:8110/features/scrum`, existing dev
server reused (port 8110 returned 200; never started a second one). Screenshots under
`workdocs/ai/reports/scrum-dnd-shots/` (git-ignored, never committed):

- `before-1280-light.png` / `after-1280-light.png`
- `before-1280-dark.png` / `after-1280-dark.png` (dark palette verified: `html.dcf-palette-dark`,
  column background resolved to the dark oklch tone)
- `before-390-light.png` / `after-390-light.png`
- `before-390-dark.png` / `after-390-dark.png`
- `before-empty-1280-light.png` / `after-empty-1280-light.png` (empty To do column: hidden
  before, laid-out drop target after)

### Reference Map (frontend rules)

- **Target:** `src/kanban/components/kanban-column/theme.ts:50` (`dropzoneEmpty`),
  `src/kanban/components/kanban-column/kanban-column.component.html:57-66` (`ul[cdkDropList]`),
  `src/scrum/components/sprint-selector/sprint-selector.component.ts:52-56`,
  `src/app/handlers/ScrumHandler.ts:167-185,203-209,239-241`.
- **Analog:** populated drop list `src/kanban/components/kanban-column/kanban-column.component.html:57-66`
  using `theme.dropzone` (`theme.ts:48-49`); model-signal pattern
  `src/scrum/components/scrum-sprint-board/scrum-sprint-board.component.ts:87,97,102` (opened
  lines 80-125), `src/scrum/components/scrum-backlog/scrum-backlog.component.ts:103,114,119`
  (opened lines 95-125) and `src/scrum/components/sprint-selector/sprint-selector.component.ts:52`.
- **Kit primitives:** existing `ul[cdkDropList]` and `ngx-decaf-select`; no new primitive,
  wrapper or stylesheet.
- **Styles/tokens inherited:** `kanbanColumnTheme.dropzone` utilities and `justify-center`
  alignment; no new colour, size or spacing; dark variants untouched.
- **Repository rules applied:** `decaf-angular-component` (theme slot + README),
  `decaf-angular-styling` (Tailwind utility only, no new BEM hook), `decaf-angular-testing`,
  `decaf-angular-storybook` (checked `src/stories/scrum/scrum.stories.ts:170-173`: the selector
  still binds `[disabled]`/`[loading]`, which keep working with `model()` — no story edit needed),
  `playwright-cli`.
- **Gaps:** none.

### Deviations from the plan / difficulties

- No deviation from the Decision.
- The sprint-selector guarding test casts `component.disabled`/`component.loading` to a writable
  `{ set(value: boolean): void }` so the test commit still compiles and fails at runtime with
  `TypeError: disabled.set is not a function` instead of blocking every spec build at compile
  time. After the fix the same test passes unchanged.
- The selector story needed no change: `[disabled]`/`[loading]` template bindings continue to
  work after the `input()` → `model()` widening.
- `IScrumSelector.sprints` in `ScrumHandler.ts:84` is typed `IWritable` although the component's
  `sprints` remains an `input()`; it is never written by the handler and was left untouched
  (pre-existing typing, out of the Decision's scope).

### Quality checklist

- Decoration: n/a (no new decoration; `keep it quiet`).
- States: empty column drop target — verified (browser); loading/disabled selector states —
  verified (spec + browser); read-only/error/WIP-limit untouched — verified unchanged in
  `REPRO.md` cross-checks.
- Accessibility: `aria-disabled="true"` on the combobox while disabled/loading and the polite
  `role="status"` loading text — verified (spec + browser); keyboard move walk (focus card,
  Space, ArrowLeft, Enter) — verified (browser); no new interactive element, no contrast or
  forced-colors change.
- Responsive: 1280 px and 390 px, light and dark screenshots paired above.

### Kit findings worth a ticket

None new. The missing backlog return/unassign path is already flagged by the planner in
`## Flagged decisions`.

### Flagged decisions

No new `DECISION FLAGGED FOR REVIEW`. The planner's two flagged decisions (`## Flagged
decisions`) stand.

### Documented symbols

- `kanbanColumnTheme.dropzoneEmpty` and `IKanbanColumnTheme.dropzoneEmpty` JSDoc
  (`src/kanban/components/kanban-column/theme.ts:15,50`) + `src/kanban/components/kanban-column/README.md`.
- `DcfSprintSelectorComponent.disabled` and `DcfSprintSelectorComponent.loading` JSDoc
  (`src/scrum/components/sprint-selector/sprint-selector.component.ts:55-58`) +
  `src/scrum/components/sprint-selector/README.md`.
- `ScrumHandler.seed` and `ScrumHandler.initialTasks` JSDoc
  (`src/app/handlers/ScrumHandler.ts:144-145,206-212`).

Documentation reference consulted: `skt-code-documenter` `SKILL.md` (neighbouring JSDoc
conventions kept; no separate documentation prompt applied for these comment-only updates).

## Tokens

- planner: not available
- implementer: not available (harness exposes no token counts)
- reviewer: not available
