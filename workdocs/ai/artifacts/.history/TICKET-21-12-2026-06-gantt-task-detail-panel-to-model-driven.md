---
author: claude-code/deepseek-v4.1-flash-2
session: 2913dcc7-f433-4eba-b5ca-99e0a0eae800
date: 2026-12-21
---

# TICKET-21-12-2026-06 - Gantt task detail panel to model-driven crud-form

## Found while

Planner run for C1 of the archived `TICKET-11-12-2026-04-convert-hand-written-forms-to-crud-form`
(survey `workdocs/ai/analisys/forms-survey-ticket-1112-04.md`, section C1) on branch
`DECAF-26_control-size-tokens`, base `c4c629be`. Owner decision (survey D2): do it; only C1, C6
(graph run-input panel) stays out of scope. No open ticket covered this item (the source ticket is
archived; condition 1 `BUG-11-12-2026-07` is fixed and archived).

## What is missing

The built-in task detail panel of `ngx-decaf-gantt` (`src/gantt`, library entry) is still a
hand-written form with host-drawn errors, against the owner rule that an error belongs to the
field and forms are model-driven `ngx-decaf-crud-form` with handlers:

- `src/gantt/components/gantt/gantt.component.html:313-449` (offcanvas detail at `:292-458`):
  two direct `ngx-decaf-date-picker` fields (`start` `:329-348`, `end` `:367-386`), one direct
  `ngx-decaf-input type=number` progress field (`:415-435`), and two host-drawn
  `<p role="alert" id="gantt-<field>-<id>-error">` elements (`:390-405`, `:437-448`).
- Logic in `src/gantt/components/gantt/gantt.component.ts`: signals `detailDateError` /
  `detailProgressError` (`:474-478`), `handleDetailDateChange` (`:799-813`),
  `handleDetailProgressChange` (`:815-825`), `rejectionText` (`:827-829`); theme slot
  `fieldError` (`src/gantt/components/gantt/theme.ts:443, 500`).
- No `GanttTaskDetailModel` or `GanttTaskDetailHandler` exists in `src/gantt` (verified: the
  folder has only the component, theme, mapping/utils/locale modules and template directives).

## Suggested fix / starting point

Convert the panel to one library-owned model + handler rendered through
`ngx-decaf-renderer` + `ngx-decaf-crud-form` (details in the planner flow folder
`workdocs/ai/tasks/TICKET-21-12-2026-06-gantt-task-detail-panel-to-model-driven/REPORT.md`,
`evidence/BEHAVIOR-CONTRACT.md` and `evidence/PROPOSALS.md`):

1. `GanttTaskDetailModel` (`@uimodel('ngx-decaf-crud-form', { buttons: { clear: false }, theme: { buttonsGrid: 'hidden' } })`,
   `@uihandlers` no-op submit) with direct-tag fields `@uielement('ngx-decaf-date-picker', …)`
   for `start`/`end` and `@uielement('ngx-decaf-input', { type: 'number', min: '0', max: '100', step: 1 })`
   for `progress`, each with `@uion({ [ComponentEventNames.Change]: () => GanttTaskDetailHandler })`
   and `errorPrefix: ''`; hold the chart host per model instance.
2. `GanttTaskDetailHandler` (library-owned, `src/gantt`, no `src/app` handlers) receives the
   field change, calls the chart's existing validation/commit methods through the typed host,
   and on rejection writes the translated `component.gantt.detail_rejected` message into the
   field's own control (`setErrors`) so the field renders `ngx-decaf-field-error`; clears only
   that field's error on the next change; no-op `SubmitEvent`.
3. Gantt template replaces the three fields and two error paragraphs with
   `<ngx-decaf-renderer [model]="detailModel()" [definition]="detailDefinition()" [operation]="detailOperation()" />`
   inside the existing `.dcf-gantt-detail-fields`; `detailDefinition()` drops `end` for a
   milestone; `detailOperation()` is `read` when read-only/disabled/non-editable; delete
   `detailDateError`/`detailProgressError`/`handleDetail*`/`rejectionText`/`fieldError` slot and
   the direct field imports; add `DcfRendererComponent` import and the renderable providers
   catalog required by `decaf-angular-component`.
4. Rewrite `src/gantt/components/gantt/gantt.component.spec.ts:994` ("shows the rejection reason
   next to the field and emits the rejection output") against the crud-form field error slot and
   adapt the DOM-coupled detail assertions (`:1041-1084` `[role="group"]`/labels, `:1024`
   `fieldError` slot) while keeping the behaviour claims; add a spec for the new model/handler.
5. Update `src/gantt/components/gantt/README.md` and `src/gantt/README.md`, and update the
   Storybook story under `src/stories/gantt/` to expose the detail panel.

Public component surface (`inputs`, outputs, `applyDateChange`, `setProgress`,
`requestTaskEdit`) and the commit/rejection/read-only/milestone/keyboard behaviour stay
unchanged. Work in place on the current branch; commit format `DECAF-26 ...`; no push; no
dependency installs; screenshots never committed; dev server on port 8110 is owner-run (never
start/restart/stop).

## Suggested skills

- `decaf-angular-component` — library entry component rules, `theme.ts`, dynamic registration.
- `decaf-angular-renderer` — renderer/engine contract, handler-driven state.
- `decaf-angular-testing` — spec rules and validation chain.
- `decaf-angular-styling` — Tailwind/theme override rules for the detail panel.
- `decaf-angular-storybook` — story coverage for the component change.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
