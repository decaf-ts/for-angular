# `@decaf-ts/for-angular/kanban`

`DcfKanbanBoardComponent` renders a controlled board from host-owned task data. It emits typed selection, edit, move, reorder, rejection and retry events. It does not mutate tasks or persist changes.

## Use

```ts
import { DcfKanbanBoardComponent, DcfKanbanCardDirective } from '@decaf-ts/for-angular/kanban';
import type { KanbanConfig } from '@decaf-ts/for-angular/kanban';

const config: KanbanConfig<Task> = {
  id: (task) => task.id, title: (task) => task.title, status: (task) => task.status,
  columns: [{ id: 'todo', title: 'To do' }, { id: 'done', title: 'Done' }],
};
```

```html
<ngx-decaf-kanban-board [items]="tasks()" [config]="config"
  (taskMovedEvent)="saveMove($event)" (taskSelectedEvent)="select($event)">
  <ng-template ngx-decaf-kanban-card let-task>
    <strong>{{ task.title }}</strong>
  </ng-template>
</ngx-decaf-kanban-board>
```

The host owns task data, column ordering, filtering, selection and persistence. On accepted moves, apply the emitted event to host state. Rejected moves carry a reason and leave host state unchanged.

## Inputs and outputs

The board accepts `items`, required `config`, `selectedId`, `readonly`, `disabled`, `loading`, `error`, `filter`, `label`, `emptyMessage`, `loadingMessage`, `errorMessage`, `retryLabel`, `keyboardHelp`, `showDragHandles` and `instanceId`. Blank copy inputs use the translated catalog values.

Outputs are `taskMovedEvent`, `taskReorderedEvent`, `taskSelectedEvent`, `taskEditRequestedEvent`, `selectionClearedEvent`, `taskMoveRejectedEvent` and `retryRequestedEvent`. Public payload types and the `kanbanConfigFromFields` helper are exported from this entry point. Internal move algorithms are not exported.

## Templates

`ngx-decaf-kanban-card`, `ngx-decaf-kanban-column-header` and `ngx-decaf-kanban-empty` mark projected templates. Their typed contexts expose the task/column, visible position or count, and selection/read-only state. The component README files describe child component contracts and slots.

Optionally bind the task list to the card template, `[ngx-decaf-kanban-card]="tasks"`: it only types `let-task` under strict templates. The bare attribute keeps working; `null` is not accepted.

## Accessibility

The board is a labelled region. Each column is a labelled group containing a semantic list and list items. Cards have translated accessible names and keyboard help descriptions. Keyboard users can focus and select cards, request edit, and move a grabbed card with Space, arrow keys, Enter and Escape. No single-pointer move menu is rendered: pointer movement uses drag and drop and the per-card move buttons. Disabled cards leave the tab order; read-only cards remain selectable. A single polite live region announces move state.

Focus indicators, reduced-motion behavior, forced-colors styles and narrow-screen reflow are included in component styles.
