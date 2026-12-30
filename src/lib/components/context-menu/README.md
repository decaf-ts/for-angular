# ngx-decaf-context-menu (`DcfContextMenuComponent`)

Context menu whose rows are data. It opens on a right click over its projected area (or on
Shift+F10, the ContextMenu key and a touch long press), or at a caller-given `point`, `anchor`
or `open` state. The first box is `ngx-decaf-dropdown` (top layer, flip, clamp, outside click,
Tab); a row with `children` opens a submenu box beside it while the first box stays open.

## Consumer API

```html
<ngx-decaf-context-menu [items]="items()" [label]="'files.menu'" (selectEvent)="run($event)">
  <div>Right click here</div>
</ngx-decaf-context-menu>
```

| Input | Default | Meaning |
| --- | --- | --- |
| `items` (required) | — | Rows (`IContextMenuItem[]`); the list may change while the menu is open. |
| `open` | `false` | Caller-controlled visibility (button path); with a projected area the component opens and closes itself. |
| `point` | `null` | Opens at a window point (CSS px). |
| `anchor` | `null` | Opens under this trigger when there is no `point`. |
| `placement` | `'bottom'` | `'top'` asks the first box above the trigger; the dropdown flips it. Ignored with `point` and `beside`. |
| `beside` | `false` | First box opens beside `anchor` (right, else left, else over it), takes no focus, closes on an outside press. |
| `searchable` | `false` | Field on top filters the rows: combobox + listbox, checked row starts pointed, empty message `component.context_menu.empty`. |
| `disabled` | `false` | Area handling off: the browser menu opens and the component never opens by itself. |
| `label` | `''` | Translation key of the menu name; also the search placeholder when given. Without it `component.context_menu.label` names the menu and `component.context_menu.search` is the placeholder. |
| `labelParams` | `undefined` | Values of the `label` translation. |
| `className`, `uid`, `theme`, `locale`, `refreshing`, `enableDarkMode` | — | Standard `IDecafComponent` contract; the menu reads `className`, `uid` (first box id), `theme`, `enableDarkMode`. |

Outputs: `selectEvent` (the chosen row; `closeEvent` comes first), `actionEvent` (the row whose
second action was used; the menu stays open), `closeEvent`. `contextMenuPoint(event)` gives the
point of a `contextmenu` event and of Shift+F10 / ContextMenu (`null` for any other key).

`IContextMenuItem`: `id` (unique), `label` (+ `literal` to show it as-is), `icon` (Tabler name or
image address), `title`, `danger`, `separatorBefore`, `disabled`, `checked` (+ `radio` for
`menuitemradio`, else `menuitemcheckbox`), `children`, `action` (`{ icon, label, params?, pressed? }`),
`key` (one letter, runs the row while the menu is open).

### Projected row

Give an optional `<ng-template #row let-item let-state="state">` inside the menu content. The
button keeps its role, keyboard, search and shortcut handling; the template draws its content
and receives `state: IContextMenuRowState` (`active`, `disabled`, `checked`, `hasChildren`,
`level`). Without it the default row (icon or image, label, check, key badge, chevron) is drawn.
The template renders inside the row `<button>`: keep its content non-interactive (text, icons,
images); an interactive element would nest controls and its click bubbles into row selection. Use
the item `action` for a second control.

## Area behaviour

- The projected content is the right-click area. Inside it the browser menu is suppressed and
  the menu opens at the pointer; outside it the browser menu opens as usual.
- Shift+F10 and the ContextMenu key open at the focused element; a touch long press (500 ms,
  cancelled by a lift or a move over 8 px) opens at the finger.
- Nested `ngx-decaf-context-menu` areas: the innermost wins (its own events; a disabled inner
  menu leaves the browser menu instead of opening the outer one).
- **Selected text and form fields**: a right click there opens this menu by default, like
  anywhere else in the area. To keep the browser menu on an element (a field, a text selection
  container), put `data-dcf-native-context-menu` on it or on an ancestor inside the area.
- Closing returns focus to the element that owned it before opening (the trigger row of a
  `beside` box: its `button` else the anchor).

## Gotchas (do not regress)

- Colours read the library tokens only: `--dcf-border-color`, `--dcf-color-surface`,
  `--dcf-text-color`, `--dcf-color-text-muted`, `--dcf-color-surface-hover`,
  `--dcf-color-danger-text`. Override the token to re-theme; `theme` replaces only the keys given.
- Labels wrap (`break-words`, no `truncate`) and the boxes cap at `w-64` and `calc(100vw-1rem)`
  so nothing overflows sideways at 320 px.
- In a searchable listbox the second action is exposed as `role="option"` (`aria-selected="false"`)
  because a listbox owns only `option`/`group`; in a menu it is `menuitem`/`menuitemcheckbox`.
- Every row click and key stops there (`stopPropagation`): the dropdown would close the menu or
  move in the wrong box. Keys with Ctrl, Alt or Meta and letters in a searchable menu stay out.
- The box rebuilds when the place changes (tracked by its position), so a second right click
  places it anew. Destroy clears every timer and the document pointerdown listener.
- The zero-size anchor marker and the submenu (and beside) boxes are `position: fixed` and
  compensate for a transformed or contained ancestor (for example the zoomable graph canvas): the
  viewport rect is converted into the containing block's coordinates, including its scale, and
  the submenu's edge clamp uses the containing block's own size (not the window), so the menu
  opens at the pointer, under the trigger, and the submenu beside its row at any zoom and pan. A
  `fixed` marker or box without the scale division lands far from its trigger once the canvas
  zooms.
- `@Dynamic()` registered; the component itself does not call the engine.

## Accessibility

`role="menu"` with `menuitem` / `menuitemcheckbox` / `menuitemradio` rows (or `role="dialog"`
with a `combobox` field over a `role="listbox"` when `searchable`), `aria-haspopup`/`aria-expanded`
on submenu rows, `aria-keyshortcuts` on rows with `key`, arrow/Home/End/Enter/Escape navigation,
no focus trap, focus returned on close, reduced motion through the global guard. Provide a
translated `label` when the menu context is not obvious.

## When to use it

A context menu (right click on an area), a row menu with many/recursive actions, or a searchable
action list. Use `ngx-decaf-dropdown` with `ngx-decaf-dropdown-item` when the rows are static
markup and no search/submenu/shortcut is needed; use `ngx-decaf-menu` for navigation trees.

## Theme override (`theme` input)

`[theme]` accepts a partial of `IContextMenuTheme`; `resolvedTheme` merges it one level deep over
`contextMenuTheme` (exported for slot lookups). Setting `theme` to `undefined` restores defaults.

## Tests

`context-menu.component.spec.ts` — right click in/out, opt-out, Shift+F10/ContextMenu, long press,
nested and disabled areas, rows changing while open, submenu by pointer/keys, submenu placement
inside a translated and zoomed ancestor, search, shortcuts, projected row template, focus return,
window edges, destroy cleanup, two menus, theme slots and override, `@Dynamic` + barrel, WCAG axe
in light and dark. Run:

```bash
npm run test:fast -- --include='**/context-menu.component.spec.ts'
```
