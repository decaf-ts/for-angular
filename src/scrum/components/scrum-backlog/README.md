# DcfScrumBacklogComponent (`ngx-decaf-scrum-backlog`)

Backlog view composed from `DcfKanbanBoardComponent`. It renders unassigned
tasks in the synthetic `SCRUM_BACKLOG_COLUMN_ID` column.

## Inputs

`items`, `selectedId`, `readonly`, `loading`, `error` and `filter` are writable `model()` signals, and `handlers`/`events` are the engine-written handler registries (backward compatible with the template bindings below), so an event handler holding the instance can drive them on model routes.

`items`, required `config`, `sprints`, `selectedId`, `readonly`, `disabled`,
`loading`, `error`, `filter`, `label`, `columnTitle`, `emptyMessage`,
`loadingMessage`, `errorMessage`, `retryLabel`, `assignmentLabel`,
`assignmentPlaceholder`, `showDragHandles`, and `instanceId` retain the
upstream contract. Empty text inputs use translated `component.scrum.backlog.*`
defaults. `instanceId` prefixes board and assignment ids; otherwise `uid` does.

The component implements `className`, `elementClass`, `uid`, `locale`,
`refreshing`, and `enableDarkMode` from `IDecafComponent`. Its host palette
reacts to `NgxMediaService` when enabled.

## Outputs and projection

`backlogReorderedEvent` and `backlogReorderRejectedEvent` map Kanban ordering events.
`taskSelectedEvent`, `taskEditRequestedEvent`, `selectionClearedEvent` and
`retryRequestedEvent` are forwarded. `sprintAssignmentRequestedEvent` contains
the task, requested sprint and previous sprint id.
`sprintAssignmentRejectedEvent` reports
`disabled`, `readonly`, `loading`, `error`, `unchanged`, or `unknown-sprint`.
No task is mutated. The assignment select uses controlled mode and continues to
display each task's current sprint after a request until the host changes its
`items` input.

An optional `<ng-template ngx-decaf-kanban-card>` receives task, column, index,
selected and read-only context. The assignment select remains below projected
content and uses translated visible text that includes the task title.

## Accessibility

The select is named with the assignment label and task title, which remains
literal text even when a task title contains markup characters. Its click,
double-click, mouse, pointer, touch-start and keyboard events stop before
reaching the draggable/selectable Kanban card. The theme control slot is on a
wrapper around the select so it does not style the visible label; the select
keeps its own library focus-visible outline. The Kanban board provides region/list
semantics, keyboard ordering and focus treatment.

## Do not regress

- Keep only null, undefined and empty sprint ids in the backlog.
- Keep assignment controlled; never mutate items or accept an unlisted sprint.
- Keep assignment disabled while unavailable or when the sprint list is empty.
- Preserve the task title in each control's accessible name and event isolation.

Spec: `scrum-backlog.component.spec.ts`. Run it with the Scrum unit command in
`workdocs/ai/specs/.history/components/upstream-112026/scrum/checks.md`.
