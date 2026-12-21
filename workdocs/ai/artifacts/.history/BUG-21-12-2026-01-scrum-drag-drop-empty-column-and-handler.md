---
author: claude-code
session: 9d7f5a70-5b02-4452-ad62-cdfd9368b400
date: 2026-12-21
---

# BUG-21-12-2026-01 - Scrum board cannot drop into an empty column; handler sync throws on the sprint selector; reset does not restore the seed

## What was being done when it was found

2026-12-21, planner run for the owner report on the scrum model route (`features/scrum`,
`src/app/models/ScrumPageModel.ts`, `src/app/handlers/ScrumHandler.ts`) in
`/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, branch `DECAF-26_control-size-tokens`,
base `98886865f16aaecb871aa35d43176ef1e9e57c8f`. Owner report (verbatim): "a função de arrastar e
soltar nao está funcionando bem, nao consigo soltar de in progress para to do, tem que deixar todo o
fluxo funcional, verificar se eh problema na pagina (handler) ou se da lib".

Reproduced in a real browser (`npm start`, port 8110, real pointer drag through `playwright-cli`).
Full evidence: `workdocs/ai/tasks/BUG-21-12-2026-01-scrum-drag-drop-empty-column-and-handler/evidence/REPRO.md`.

## Bug 1 (library) - an empty Kanban column is not a drop target

Symptom: dragging a card from In progress into an empty To do column does nothing (card stays in In
progress, no `taskMovedEvent`). This is the owner's "não consigo soltar de in progress para to do".

Evidence: with the To do column empty, its CDK drop list `<ul id="...-todo-drop" cdkDropList>` carries
`dcf-hidden` and computes `display: none` (rect `0x0`). The class comes from
`kanbanColumnTheme.dropzoneEmpty` in `src/kanban/components/kanban-column/theme.ts:50`:
`dropzoneEmpty: 'dcf-hidden justify-center'`, applied by
`src/kanban/components/kanban-column/kanban-column.component.html:59`
(`[ngClass]="[theme.dropzone, items().length ? '' : theme.dropzoneEmpty]"`).
Cross-check: removing `dcf-hidden` from that `<ul>` makes the same drop succeed.

## Bug 2 (demo handler) - `ScrumHandler.sync()` throws on the sprint selector

Symptom: `TypeError: _ScrumHandler.selector?.disabled.set is not a function` on every sync-triggering
event (drag move, reorder, sprint selection, backlog assignment, search, checkbox toggle, reset).
`ScrumHandler.sync()` (`src/app/handlers/ScrumHandler.ts:181-184`) calls `disabled.set` and
`loading.set` on `DcfSprintSelectorComponent`, whose `disabled` and `loading` are read-only
`input(false)` signals (`src/scrum/components/sprint-selector/sprint-selector.component.ts:55-56`),
not `model()` signals. The throw happens before the last-event badge update and before
`board.sprintId.set(...)`, so:

- the last-event badge never updates on accepted actions (stays "No scrum event yet.");
- switching sprint in the selector changes the selector text but the board keeps the old sprint
  (`data-sprint-id` stays `sprint-1`);
- the loading checkbox shows the board spinner but the selector never becomes disabled/loading.

The existing `src/app/handlers/ScrumHandler.spec.ts` fakes the selector with writable signals, which
is why the suite stayed green.

## Bug 3 (demo handler) - Reset does not restore the initial tasks

Symptom: assign backlog `task-1` to Sprint 1, click Reset: `task-1` stays out of the backlog instead
of returning. `ScrumHandler.initialTasks()` (`src/app/handlers/ScrumHandler.ts:207-209`) returns copies
of the CURRENT `ScrumHandler.backlog?.items()` instead of the initial seed rows, so `reset()` copies
the mutated state. The badge also stays unchanged because of Bug 2.

## Suggested fix / starting point

- Bug 1: keep the empty column's drop list rendered and visible (remove `dcf-hidden` from
  `dropzoneEmpty`, or restructure the empty state over the drop zone); add a column spec assertion
  that the empty drop list is not hidden.
- Bug 2: make `disabled` and `loading` writable `model(false)` signals on
  `DcfSprintSelectorComponent` (matching `selectedSprintId`, backlog/board `loading`, and the
  handler-driven convention), instead of dropping the sync lines. Cover with a sprint-selector spec.
- Bug 3: capture the initial rows on the backlog render hook (seed) and clone them in
  `initialTasks()`. Cover with a `ScrumHandler.spec.ts` reset-after-mutation test.

Note (outside this bug): the scrum components have no unassign / back-to-backlog control; the
backlog assignment select rejects an empty value as `unchanged` and the sprint board has no
assignment select, so "backlog to sprint and back" has no supported return path in the contract.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it; in a team-mode session the orchestrator's closing commit does it, after
the reviewer approves.
