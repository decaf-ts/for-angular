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
| `maxHeight`       | `string \| undefined`          | —         | Panel maximum height (any CSS length); the body scrolls, header and footer stay visible. Ignored while `fullscreen` is on. |
| `offsetTop`       | `string \| undefined`          | —         | Distance the panel starts below its default top edge (any CSS length); the bottom stays inside the container. Ignored while `fullscreen` is on. |
| `escClose`        | `boolean`                      | `true`    | Escape closes the open panel. An Escape an inner control already claimed (`defaultPrevented`) is honoured, not closed again. |
| `bgClose`         | `boolean`                      | `true`    | Outside click closes the panel (armed on `pointerdown`, confirmed on `click`). Ignored in `push`. |
| `closeButton`      | `'icon' \| 'button' \| 'none'` | `'icon'`  | Header close control: icon-only button (like the modal's), text button with the translated close label, or none. Replaces the removed `showCloseButton` boolean. |
| `closeButtonProps` | `IOffcanvasCloseButtonProps`   | `{}`      | Close-button overrides: `color`, `fill`, `size`, `icon` (NAME), `text` (label), `ariaLabel`, `className`. Given keys override the variant defaults; omitted keys keep them. |
| `fullscreen`       | `boolean`                      | `false`   | Open panel covers the whole viewport height (see Fullscreen below).                  |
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
| `closeEvent`     | Once the panel has finished leaving: on the leave `transitionend` (`translate` or `transform` on the panel, `width` on the root in `push`) or after the 320 ms fallback. Emitted once per close; re-opening cancels it; destroy cancels it without emitting. |

Methods: `open()`, `close()`, `toggle()`. All three write `isOpen`; the lifecycle sequence runs
from the state effect, so a consumer binding `[(isOpen)]` gets the same outputs.

## Slots

| Slot                   | Placement                                            |
| ---------------------- | ---------------------------------------------------- |
| `[offcanvasHeader]`    | Header row, after the title.                         |
| default (`ng-content`) | Scrollable body, before the renderer content.        |
| `[offcanvasFooter]`    | Footer row; rendered only when content is projected. |

The header renders when there is a title, a projected header or a close control
(`closeButton` ≠ `none`). Without any body content source the body shows the translated
`component.offcanvas.empty` message.

## Modes

- `slide` — root `position: fixed` on the chosen edge; the panel translates in/out over the page.
- `push` — root stays **in flow** (`position: relative`); its width animates `0 → width`, pushing
  the flex sibling by layout reflow. The consumer places the component as a sibling of the
  content inside a **flex container**. No mask is rendered, `body` is never touched, and an
  outside click never closes the panel (`bgClose` is ignored): it is part of the layout, so the
  user keeps working on the sibling content. Escape and the close button still close it.
- `none` — same fixed placement as `slide`, no transition.

## Size limits (`maxHeight`, `offsetTop`)

Both inputs take any CSS length and are `undefined` by default. With neither passed the panel
renders exactly as without them (no inline margin or max-height is written).

- `maxHeight` caps the panel height (`max-height`). The panel keeps its column layout, so the body
  (`flex-1 min-h-0 overflow-y-auto`) scrolls and the header and footer stay visible.
- `offsetTop` is applied as `margin-top` on the panel and caps the height at
  `calc(100% - offsetTop)`, so the panel starts that far below its today's top edge and its bottom
  never overflows the area it occupies (the viewport in fixed placement, the flex container in
  `push`). The body scrolls when the content no longer fits.
- Both passed: `max-height` becomes `min(maxHeight, calc(100% - offsetTop))`; the offset still
  applies and the tighter height wins.
- `fullscreen` on: both inputs are IGNORED (no inline margin or max-height), because the panel is
  meant to cover the full viewport height. Toggling `fullscreen` while the panel is open applies or
  removes them reactively (the bindings are computed signals).

| Mode / side            | `maxHeight`                                   | `offsetTop`                                                        |
| ---------------------- | --------------------------------------------- | ------------------------------------------------------------------ |
| `slide`, `none` (both sides) | Caps the panel height; top edge unchanged. | Shifts the top edge down; bottom stays at the viewport bottom.  |
| `push` (both sides)    | Caps the panel inside the flex container.     | Shifts the top edge down inside the flex container; bottom stays at the container bottom. |
| `fullscreen`           | Ignored.                                      | Ignored.                                                           |

The side (`left`/`right`) does not change either geometry: both are anchored to the same top and
bottom edges, so the offset is always measured from the top.

## Fullscreen

With `fullscreen` on, the OPEN panel covers the full viewport height, including the application
header — a `position: fixed` element inside an Ionic `.ion-page` normally anchors to the page
area below the header and paints below it (verified on `/models/gantt-model`, see
`workdocs/ai/reports/gantt-offcanvas-2026-12-12.md`).

- **Technique: the Popover API top layer.** While open in `slide`/`none` mode the positioning
  ROOT is shown with `popover="manual"` + `showPopover()` (the `rootFullscreen` theme slot
  neutralizes the UA `[popover]` styles: opposite side `auto`, no UA border/padding/margins,
  transparent background). The top layer escapes BOTH the containing block (geometry: full
  viewport height) and the page stacking context (paints above the header) WITHOUT moving the
  DOM, so CSS custom properties inherited from ancestors (e.g. a Gantt's `--gantt-*`) keep
  resolving.
- **The exit is deferred:** on close the panel slides out in the top layer first;
  `hidePopover()` runs on `transitionend` (`translate` or `transform`) or after a 320 ms fallback (reduced
  motion and engines without transitions), so the leave animation is never cut. The same wait
  emits `closeEvent` after leaving the top layer.
- **Toggling while open works:** turning `fullscreen` on moves the open panel into the top layer;
  turning it off leaves the layer immediately (panel stays open, returns to the page).
- **`push` ignores it:** the panel is in flow and never leaves the layout.
- **Hosts without the Popover API** render today's fixed behaviour (the attribute is removed
  again when `showPopover()` fails, because an unshown popover renders `display: none`).
- **Body-appended overlays of consumer content paint below the top-layer panel while it is
  open.** The kit date-picker is safe: its flatpickr runs in `static` mode, so the calendar
  renders inside the panel. The kit toast/spinner are below the panel while it is open.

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
- Escape closes, the icon-variant close button carries a translated `aria-label`
  (`closeButtonProps.ariaLabel` overrides it; a text button names itself through its visible
  label), and the closed panel is `inert` + `aria-hidden`, so it leaves the tab order and the
  accessibility tree.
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
  mask-free; the panel width transition is on the root (`transition-all`), the translate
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
- **`fullscreen` never moves the DOM.** The escape is the Popover API top layer, not a host
  relocation to `document.body` (which would drop ancestor CSS custom properties and need
  destroy-time cleanup, see lesson L-262). Do not regress to a teleport; do not regress to
  `showPopover` without removing the attribute on failure — an unshown popover hides the panel.
- **Use `[(isOpen)]` (or `open()`/`toggle()`) when the panel closes itself.** With a one-way
  `[isOpen]` binding whose host value stays `true`, Angular does not re-apply the unchanged bound
  value after the panel closed itself; two-way binding and the methods always work.

## Tests

`offcanvas.component.spec.ts` proves the theme contract (each slot and each side/state key through
the rendered DOM), open/close/toggle and output order, Escape, outside click (toggle-control
safety, lone `pointerup`, drag exemption, `defaultPrevented` veto, `push` exemption), overlay
mask/`aria-modal`/scroll lock, overlay Tab wrap and focusin containment, conditional focus
restore, `push` flow layout, projection and renderer content, and the destroy-time teardown, plus
the fullscreen top-layer contract (default stays in the page, `popover="manual"` + `showPopover()`
while open, deferred exit on `transitionend`/timer, re-show cancels the pending exit, toggle
while open, `push` exemption, Escape and destroy cleanup), and the close-button API (each variant
renders what it says, props override the variant defaults, `none` renders none and hides the
header when nothing else carries it, the rendered control still closes), and the `maxHeight` /
`offsetTop` size limits (defaults write nothing, each input applies alone, both combine, both are
ignored under `fullscreen`, and toggling `fullscreen` while open applies/removes them).

```bash
npm run test:fast -- --include='**/offcanvas.component.spec.ts'
```

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-offcanvas [theme]="{ root: 'custom-class' }">…</ngx-decaf-offcanvas>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
