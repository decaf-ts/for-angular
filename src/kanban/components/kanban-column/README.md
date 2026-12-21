# DcfKanbanColumnComponent

`DcfKanbanColumnComponent<T>` renders one configured column, its task count, a CDK
drop list and an empty state. The board creates it for every configured column.
It is exported as `ngx-decaf-kanban-column` from the Kanban secondary entry point.

## Inputs and outputs

The column accepts its `column`, `config` and readonly `items`, followed by the
instance id, selected/grabbed task ids, `readonly`, `disabled`, drag-handle
visibility, `columnMoves`, keyboard-help id and optional card, header and empty templates. `columnMoves`
defaults to `true` and forwards the card's movement controls (`previous`/`next`;
set false for a single-column board to use `up`/`down`). It
implements `className`, `elementClass`, `uid`, `locale`, `refreshing` and
`enableDarkMode` from `IDecafComponent`.

`cardDroppedEvent`, `cardSelectedEvent`, `cardEditRequestedEvent`, `cardKeydownEvent` and `cardActionEvent`
forward card interactions to the board. The column does not update task data.

## Semantics and behavior

The group carries `data-column-id` and `data-column-title` (the upstream test hooks).
The heading id names the column group and its list. The list owns listitem
elements, with one card inside each item. The count's accessible name comes from
the `component.kanban.column_count` catalog key and includes the translated task
count; columns with limits use `component.kanban.column_count_limited` and include
the WIP limit.

The count displays `visible count / limit`. Filtering changes the visible count,
while the board resolves move indices against the full list. An over-limit column
uses a distinct count treatment and outline in addition to its numeric count.
Read-only and disabled states disable the drop list and card movement controls.

## Projected templates

The optional header template receives the column, visible count, WIP limit and
read-only value. The empty template receives its column and a zero count. The
card template is passed to each card and keeps the list ownership around it.

## Theme and accessibility

`kanbanColumnTheme` defines root, header, title, count, count state, dropzone,
receiving outline, read-only and empty-state slots. Default and over-limit count
colors are mutually exclusive. Text and borders remain visible in light, dark and
forced-colors modes. The receiving outline is visible to keyboard users and
motion transitions are removed when reduced motion is requested.

The CSS hooks use single-hyphen names: `dcf-kanban-column-header`,
`dcf-kanban-column-title`, `dcf-kanban-column-count`,
`dcf-kanban-column-dropzone` and `dcf-kanban-column-empty`. The empty dropzone
adds `justify-center` and stays laid out as a drop target, so an empty column
accepts drops.

The responsive column uses a fixed desktop width and fills the available width
below 640px. The paired SCSS handles the host's flex sizing and CDK animation
structure that Tailwind cannot apply to the component host.

## Verification and do not regress

`kanban-column.component.spec.ts` checks signal inputs and outputs, the translated
count name, over-limit state, theme slots and media palette reaction.

- Keep the heading id connected to both the group and its list.
- Keep every card inside a listitem and every list inside the named group.
- Keep the displayed count and accessible count name in sync.
- Keep state color utilities separate from the base count slot.
