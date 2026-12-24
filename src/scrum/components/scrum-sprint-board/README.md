# DcfScrumSprintBoardComponent (`ngx-decaf-scrum-sprint-board`)

Sprint-scoped view composed from `DcfKanbanBoardComponent`. The board owns its
card semantics, keyboard navigation, filtering and drag/drop behavior.

## Inputs

`items`, `sprintId`, `selectedId`, `readonly`, `loading`, `error` and `filter` are writable `model()` signals, and `handlers`/`events` are the engine-written handler registries (backward compatible with the template bindings below), so an event handler holding the instance can drive them on model routes.

`items`, required `config`, required `sprintId`, `selectedId`, `readonly`,
`disabled`, `loading`, `error`, `filter`, `label`, `emptyMessage`,
`loadingMessage`, `errorMessage`, `retryLabel`, `showDragHandles`, and
`instanceId` retain the upstream contract. Empty label/message inputs use
translated `component.scrum.sprint_board.*` defaults. `instanceId` is the
Kanban id prefix, otherwise the component `uid` is used.

The component implements `className`, `elementClass`, `uid`, `locale`,
`refreshing`, and `enableDarkMode` from `IDecafComponent`. The host palette
reacts to `NgxMediaService` when dark mode is enabled.

## Outputs and projection

`taskMovedEvent`, `taskReorderedEvent`, `taskSelectedEvent`, `taskEditRequestedEvent` and
`taskMoveRejectedEvent` retain their Kanban payload and add the current `sprintId`.
`selectionClearedEvent` and `retryRequestedEvent` are forwarded unchanged. The board only
receives tasks whose normalized sprint id matches `sprintId`.

An optional `<ng-template ngx-decaf-kanban-card>` receives task, column, index,
selected and read-only context. The root view exposes `data-sprint-id`.

## Accessibility

The composed Kanban board supplies the named region, list semantics, keyboard
path, focus indicator and move alternatives. This wrapper preserves its
translated accessible label and root sprint data attribute.

## Do not regress

- Keep item scoping in `scrumSprintIdOf`; do not duplicate the Kanban engine.
- Add `sprintId` to all task events and leave clear/retry events unchanged.
- Keep the card projection context and required config/sprint inputs.
- Keep `className` joined with the root theme and retain responsive min-width behavior.

Spec: `scrum-sprint-board.component.spec.ts`. Run it with the Scrum unit command
in `workdocs/ai/specs/.history/components/upstream-112026/scrum/checks.md`.
