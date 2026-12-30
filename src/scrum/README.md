# `@decaf-ts/for-angular/scrum`

Scrum task views compose the published Kanban board. The sprint selector and
backlog assignment controls use `ngx-decaf-select`; the sprint board and backlog
delegate task movement, selection, filtering and card rendering to
`@decaf-ts/for-angular/kanban`.

## Components

- `DcfSprintSelectorComponent` (`ngx-decaf-sprint-selector`) emits host-controlled sprint choices.
- `DcfScrumBacklogComponent` (`ngx-decaf-scrum-backlog`) displays tasks without a sprint in one column.
- `DcfScrumSprintBoardComponent` (`ngx-decaf-scrum-sprint-board`) displays tasks assigned to one sprint.

Import component classes and types from `@decaf-ts/for-angular/scrum`. Both board
components project `<ng-template ngx-decaf-kanban-card>` with task, column,
index, selected and read-only context; bind the item list to the template
(`[ngx-decaf-kanban-card]="items"`) to type `let-task` under strict templates.
The backlog keeps the sprint assignment control below projected content.

## Controlled state

The host owns task and sprint data, selected task, accepted reorder or move
operations, assignment changes and sprint lifecycle policy. Components emit
requests and never mutate supplied tasks. A sprint selector restores its
displayed value after a request; the host updates `selectedSprintId` to commit.
The backlog assignment control restores the task's current sprint after each
request. Refused assignments emit one `sprintAssignmentRejectedEvent` with the
reason: `disabled`, `readonly`, `loading`, `error`, `unchanged` or
`unknown-sprint`.

## Accessibility

Selector and assignment inputs render `ngx-decaf-select` with visible labels.
Loading and empty-selector messages use translated status text. The backlog
assignment accessible label includes the translated label and task title, and
pointer and keyboard events stop at the select boundary before reaching the
Kanban card. Board regions are named by the Kanban component; sprint boards also
expose `data-sprint-id` on their root element.

## Translation

Default labels and status messages use `component.scrum.*` catalog keys in
English and Portuguese. Passing an input overrides its default. Sprint names
and task titles remain host-provided display text.

## Do not regress

- Keep selection and assignment controlled; never mutate the task collection.
- Keep sprint scoping and backlog normalization in `scrumSprintIdOf`.
- Keep Kanban indices, filtering and drag/keyboard behavior delegated to `/kanban`.
- Preserve the translated assignment label with the task title and event isolation.
- Keep assignment disabled when there are no sprints or the board cannot accept changes.

Component contracts and executable examples live in the three component READMEs
and their adjacent specs. The story set is `src/scrum/components/scrum-backlog/scrum.stories.ts`.
