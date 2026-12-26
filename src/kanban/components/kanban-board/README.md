# DcfKanbanBoardComponent

`DcfKanbanBoardComponent<T>` renders configured columns and host-owned tasks as a
controlled board. It groups by `config.status`, preserves configured column order,
and emits interaction events without changing the supplied task collection.

The board is published from `@decaf-ts/for-angular/kanban` as
`ngx-decaf-kanban-board`.

## Usage

```ts
import { DcfKanbanBoardComponent } from '@decaf-ts/for-angular/kanban';
import type { KanbanConfig } from '@decaf-ts/for-angular/kanban';

const config: KanbanConfig<Task> = {
  id: (task) => task.id,
  title: (task) => task.title,
  status: (task) => task.status,
  columns: [{ id: 'todo', title: 'To do' }, { id: 'done', title: 'Done' }],
};
```

```html
<ngx-decaf-kanban-board
  [items]="tasks()"
  [config]="config"
  [selectedId]="selectedId()"
  (taskMovedEvent)="applyMove($event)"
  (taskSelectedEvent)="selectedId.set($event.task.id)"
/>
```

## Controlled state

The host owns tasks, selection, filters and accepted changes. `taskMovedEvent` and
`taskReorderedEvent` report requested indices in the full, unfiltered lists. Apply the
event to host state when it is accepted; the board never mutates `items`.

The required `config` contains stable task `id`, display `title`, status `status`
accessors and ordered column definitions. A column can include a `wipLimit`.
Unknown task statuses are omitted from the rendered columns.

## Inputs

| Input | Default | Contract |
| --- | --- | --- |
| `items` | `[]` | Read-only task collection. |
| `config` | Required | Task accessors and ordered columns. |
| `selectedId` | `null` | Host-controlled selected task id. |
| `readonly` | `false` | Keeps selection, suppresses editing and moving. |
| `disabled` | `false` | Suppresses all card interaction. |
| `loading` | `false` | Shows the translated loading status inside a bordered `ngx-decaf-card` instead of columns. |
| `error` | `null` | Shows an alert and retry action when set. |
| `filter` | `null` | Hides tasks while retaining full-list move indices. |
| `label` | Translated | Accessible name of the board region. |
| `emptyMessage` | Translated | Empty board and column message. |
| `loadingMessage` | Translated | Loading status text. |
| `errorMessage` | Translated | Error text override. |
| `retryLabel` | Translated | Retry button name. |
| `keyboardHelp` | Translated | Keyboard instructions; visually hidden (`sr-only`), still announced to screen readers. |
| `showDragHandles` | `true` | Controls the decorative pointer drag handle. |
| `instanceId` | `''` | Prefix for ids; otherwise `uid` is used. |

The component also implements `className`, `elementClass`, `uid`, `locale`,
`refreshing` and `enableDarkMode` from `IDecafComponent`.

When rendered from a model, the Decaf rendering engine supplies resolved
`handlers` and `events` callback registries. A model `render` hook can use the
board instance to coordinate host-owned state; these registries are not task
state or normal template inputs.

## Outputs

`taskMovedEvent` reports cross-column moves; `taskReorderedEvent` reports same-column
reorders. `taskSelectedEvent`, `taskEditRequestedEvent` and `selectionClearedEvent` report
selection actions. `taskMoveRejectedEvent` carries a reason for refused moves, and
`retryRequestedEvent` reports activation of the retry control.

Rejection reasons are `cancelled`, `disabled`, `invalid-index`, `readonly`,
`unchanged`, `unknown-column` and `wip-limit`. A WIP rejection includes the
configured limit. Rejected actions emit neither accepted move output.

## Projected templates

`ngx-decaf-kanban-card` receives task, column, visible index, selected and
read-only values. `ngx-decaf-kanban-column-header` receives the column, visible
count, WIP limit and read-only state. `ngx-decaf-kanban-empty` renders either a
column's empty state or the board empty state, identified by its `board` value.

The optional binding `[ngx-decaf-kanban-card]="tasks"` only types `let-task` under
strict templates. The bare attribute keeps working; `null` is not accepted.

## Keyboard and accessibility

The labelled board section is a named region. Each column is a group named by its
heading, and cards are inside list/listitem elements. The keyboard instructions
are visually hidden (`sr-only`, upstream parity since commit 38e2e0a6) but stay in
the DOM as the `aria-describedby` target of every focusable card, so screen
readers keep reading them. Card names include translated
task, column, position and selected-state text.

Tab reaches cards and their move buttons. Each editable card has translated
buttons for up, down, previous-column and next-column actions. The controls sit at
the card's top right and appear on hover or keyboard focus; they stay visible on
devices without hover. Move controls do not trigger card selection, editing or
shortcuts. Enter selects a card; a second Enter requests edit. `E` or `F2` requests edit, Escape clears selection,
and arrows move focus between cards. Space starts a move; arrows preview a
position or column; Enter commits; Escape cancels and restores focus. Read-only
and disabled modes suppress drag handles and move buttons; disabled cards are not
focusable.

The loading card uses `borders`, `size="blank"` and `color="light"`; the blank
size makes its card surface transparent regardless of color. `theme.loading`
provides layout classes only. Loading uses a status role and errors use an alert
role. One persistent polite live region announces move outcomes. The drag glyph is
hidden from assistive technology; its translated tooltip includes task and position context.

## Theme and verification

`kanbanBoardTheme` contains the board, state, help, live-region and retry slots. The retry button sizes from `--dcf-control-height` (`min-h-(--dcf-control-height) min-w-(--dcf-control-height)`) and carries no `.dcf-touch-target`.
The component styles retain narrow-screen stacking, focus outlines, forced-colors
mapping and reduced-motion behavior. Card and column themes document their own
state colors and focus treatment.

`kanban-board.component.spec.ts` proves component signals, controlled rendering,
move validation, keyboard behavior, translated text and accessible DOM. The helper
index rules are covered by `kanban-board.utils.spec.ts`.

## Do not regress

- Resolve move indices against unfiltered lists even when a filter hides cards.
- Never mutate the host's task collection or accept a move past a WIP limit.
- Keep focus on the moved card after commit and on the original card after cancel.
- Keep translated defaults distinct from English literals in the component spec.
- Preserve one polite announcement region and valid list/listitem ownership.
- Keep theme base and state color utilities mutually exclusive per card state.
