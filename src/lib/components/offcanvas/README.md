# ngx-decaf-offcanvas (`DcfOffcanvasComponent`)

Tailwind-only side panel modelled on the UIkit Offcanvas. No Ionic overlay (`ion-modal`,
`ion-menu`, `ion-popover`) is involved: the component animates only its own subtree.

## Consumer API

| Input / model     | Type                           | Default   | Meaning                                                                              |
| ----------------- | ------------------------------ | --------- | ------------------------------------------------------------------------------------ |
| `isOpen`          | `model<boolean>`               | `false`   | Two-way open state (same name the modal uses).                                       |
| `side`            | `'left' \| 'right'`            | `'right'` | Anchored edge. Replaces UIkit `flip`. No top/bottom.                                 |
| `mode`            | `'slide' \| 'push' \| 'none'`  | `'slide'` | Presentation mode (see below).                                                       |
| `overlay`         | `boolean`                      | `false`   | Full-viewport page mask while open. Never rendered in `push`.                        |
| `width`           | `string`                       | `'290px'` | Panel width (any CSS length), capped at the viewport width.                          |
| `escClose`        | `boolean`                      | `true`    | Escape closes the open panel. An Escape an inner control already claimed (`defaultPrevented`) is honoured, not closed again. |
| `bgClose`         | `boolean`                      | `true`    | Outside click closes the panel (armed on `pointerdown`, confirmed on `click`). Ignored in `push`. |
| `showCloseButton` | `boolean`                      | `true`    | Header close button.                                                                 |
| `title`           | `string` (inherited)           | `''`      | Dialog title, translated, rendered as TEXT (never HTML — titles may be user data) and used as the accessible name. |
| `tag`             | `string \| undefined`          | —         | Component rendered in the body through `ngx-decaf-renderer`.                         |
| `model`           | inherited `model` signal       | —         | Decorated model rendered in the body through `ngx-decaf-renderer`.                   |
| `globals`         | `model<KeyValue \| undefined>` | —         | Renderer globals for `tag` (as `props`) or `model`.                                  |
| `className`       | inherited                      | `''`      | Extra classes appended to the root.                                                  |

| Output           | Meaning                                                                                         |
| ---------------- | ----------------------------------------------------------------------------------------------- |
| `willOpenEvent`  | Before the open state is applied. Not cancellable.                                              |
| `openEvent`      | After the open state and the scroll lock are applied; the focus move lands one microtask later. |
| `willCloseEvent` | Before the close state is applied. Not cancellable.                                             |
| `closeEvent`     | After the close state and the focus restore are applied.                                        |

Methods: `open()`, `close()`, `toggle()`. All three write `isOpen`; the lifecycle sequence runs
from the state effect, so a consumer binding `[(isOpen)]` gets the same outputs.

## Slots

| Slot                   | Placement                                            |
| ---------------------- | ---------------------------------------------------- |
| `[offcanvasHeader]`    | Header row, after the title.                         |
| default (`ng-content`) | Scrollable body, before the renderer content.        |
| `[offcanvasFooter]`    | Footer row; rendered only when content is projected. |

The header renders when there is a title, a projected header or the close button. Without any
body content source the body shows the translated `component.offcanvas.empty` message.

## Modes

- `slide` — root `position: fixed` on the chosen edge; the panel translates in/out over the page.
- `push` — root stays **in flow** (`position: relative`); its width animates `0 → width`, pushing
  the flex sibling by layout reflow. The consumer places the component as a sibling of the
  content inside a **flex container**. No mask is rendered, `body` is never touched, and an
  outside click never closes the panel (`bgClose` is ignored): it is part of the layout, so the
  user keeps working on the sibling content. Escape and the close button still close it.
- `none` — same fixed placement as `slide`, no transition.

## Accessibility

- Panel: `role="dialog"`, `aria-modal="true"` only while `overlay` is on, `aria-labelledby`
  pointing at the title, or a translated `aria-label` when there is no title.
- Focus moves into the panel on open (first `[autofocus]`, else the first focusable element, else
  the panel) and returns to the element that owned it before opening — only when focus is still
  in the panel, on the panel itself, or nowhere. If the user already moved focus to an outside
  control (for example the control they clicked to close it), that focus stays where it is.
- With `overlay`, Tab is contained inside the panel (Tab on the last focusable wraps to the
  first, Shift+Tab on the first wraps to the last, and a panel with no focusable keeps focus on
  itself) and focus that leaves is pulled back.
- Escape closes, the close button carries a translated `aria-label`, and the closed panel is
  `inert` + `aria-hidden`, so it leaves the tab order and the accessibility tree.
- Transitions are disabled by the global `prefers-reduced-motion` guard and by the
  `motion-reduce:transition-none` utilities in the theme.

## Gotchas (do not regress)

- **The panel shadow is state-driven (`panelState`), never part of the `panel` base.** A base
  `shadow-xl` still paints while the panel is translated off-screen and leaks a faint vertical
  shadow on the viewport edge (owner report on the `Closed` story); `closed` carries
  `shadow-none`, `open` carries `shadow-xl`, and `push` (in flow) paints none.
- **Scroll lock (`overlay` in `slide`/`none`) writes `body.style.overflow`.** The kit has no
  scroll-lock helper; the previous inline value is saved and restored exactly on close and on
  destroy. Nothing else outside the component's subtree is touched.
- **`push` never renders the mask and never animates twice.** With `overlay` on, `push` is still
  mask-free; the panel width transition is on the root (`transition-all`), the transform
  transition is on the panel. `push` also never closes on an outside click.
- **The outside close is confirmed on `click`, not `pointerup`.** `pointerdown` only arms the
  check; the bubble-phase `click` confirms it on the same target, after the target's own
  handlers. `pointerup` fires before `click`, so confirming there closed the panel and then let a
  toggle button's own handler flip it back open. A drag (press on one element, release on
  another) never matches the armed target, a lone `pointerup` closes nothing, and a
  `defaultPrevented` click does not close. Toggle controls should use `[(isOpen)]` plus
  `open.set(!open())` or `toggle()`.
- **Focus restore is conditional.** It only runs when focus is still inside the panel, on the
  panel, or nowhere; closing from an outside control leaves the user's focus untouched.
- **No cancelable lifecycle events.** `willOpenEvent` / `willCloseEvent` are notifications; this
  version has no cancelable output pattern to follow.
- **Renderer content mounts with the component**, not on first open (the panel is rendered from
  the start so the slide transition can run).
- **Use `[(isOpen)]` (or `open()`/`toggle()`) when the panel closes itself.** With a one-way
  `[isOpen]` binding whose host value stays `true`, Angular does not re-apply the unchanged bound
  value after the panel closed itself; two-way binding and the methods always work.

## Tests

`offcanvas.component.spec.ts` proves the theme contract (each slot and each side/state key through
the rendered DOM), open/close/toggle and output order, Escape, outside click (toggle-control
safety, lone `pointerup`, drag exemption, `defaultPrevented` veto, `push` exemption), overlay
mask/`aria-modal`/scroll lock, overlay Tab wrap and focusin containment, conditional focus
restore, `push` flow layout, projection and renderer content, and the destroy-time teardown.

```bash
npm run test:fast -- --include='**/offcanvas.component.spec.ts'
```
