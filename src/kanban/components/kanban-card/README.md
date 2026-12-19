# DcfKanbanCardComponent

`DcfKanbanCardComponent<T>` renders one host task with a translated accessible
name, state styling and selection, edit and movement outputs. It is normally
rendered inside the board's column list and is also shared by the scrum backlog
and sprint board. It is exported as `ngx-decaf-kanban-card`.

## Inputs and outputs

Inputs provide `task`, `config`, `column`, visible `index` and `count`,
`selected`, `grabbed`, `readOnly`, `disabled`, handle visibility, an optional
projected template and the keyboard-help id. The shared component signals are
`className`, `elementClass`, `uid`, `locale`, `refreshing` and `enableDarkMode`.
`columnMoves` defaults to `true` and selects the move buttons: `previous` and
`next` for a multi-column board, or `up` and `down` when false for a single
column.

The card emits `cardSelectedEvent` on activation, `cardEditRequestedEvent` on double-click,
`cardKeydownEvent` for board keyboard behavior and `cardActionEvent` when a move direction
is chosen from its move buttons. It does not mutate the task or update its position.

## Accessible interaction

The focusable card is a named group. Its catalog-built name includes task title,
column title, visible position, count and selected state. `aria-describedby`
references the board's visible keyboard instructions. No `aria-grabbed` state is
rendered; the board announces keyboard pickup and movement in its live region.

The decorative drag glyph is hidden from assistive technology and its translated
tooltip includes task and position context. Movement stays available through
keyboard interaction and pointer dragging.

Clicking the card selects it; double-clicking the card requests editing unless
disabled or read-only. Separate translated `ngx-decaf-button` controls request
up, down, previous-column or next-column movement. They sit absolutely at the
card's top right, are hidden until card hover or keyboard focus inside the card,
and stay visible on devices without hover. The root `group` class drives these
visibility states, leaving the card body the full width. Each button is named
with task and position and is isolated from card selection, editing and keyboard
shortcuts.

The board handles Enter, Escape, `E`, `F2` and arrow keys. Disabled cards leave
the tab order and expose `aria-disabled`; read-only cards remain selectable and
show no move controls. Neither mode renders the drag handle or move buttons.

## Theme and verification

`kanbanCardTheme` defines mutually exclusive default, selected, grabbed,
read-only and disabled border, background and text colors. The styles keep focus
visible, map state boundaries in forced-colors mode, and disable non-essential
transitions under reduced motion. The drag preview receives the dedicated
`dcf-kanban-drag-preview` style.

`kanban-card.component.spec.ts` checks signal bindings, emitted interactions,
translated names, move directions and button behavior, state slots and
dark-palette reaction.

## Do not regress

- Keep only one border, background and text color utility active for a state.
- Keep the drag glyph provided by `ngx-decaf-icon` decorative and hidden from assistive technology.
- Keep one named button per available move direction and route every action
  through the board's shared validation path.
- Keep the keyboard-help reference valid whenever the card is focusable.
- Do not expose a drag handle or move controls when movement is unavailable.
