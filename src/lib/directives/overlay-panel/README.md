# DcfOverlayPanelDirective (`[dcfOverlayPanel]`)

Shows a trigger-anchored panel in the browser top layer (native Popover API, `popover="manual"`),
so ancestor `overflow`, `z-index`, transforms and `ion-content` / `ion-card` cannot clip it. The
panel element stays where Angular rendered it: bindings, projection, palette classes and focus
order do not change.

## Consumer API

```html
<button #trigger type="button">Menu</button>
@if (open()) {
  <div class="absolute top-full left-0 ..." [dcfOverlayPanel]="true" [overlayAnchor]="trigger">…</div>
}
```

| Input | Default | Meaning |
| --- | --- | --- |
| `dcfOverlayPanel` | required | open state |
| `overlayAnchor` | required | `HTMLElement` or `ElementRef` of the trigger; `null` leaves the panel on its CSS |
| `overlayAlign` | `'start'` | `'start'`, `'end'` or `'auto'` |
| `overlayPlacement` | `'bottom'` | `'bottom'`, `'top'` or `'auto'` |
| `overlayMatchWidth` | `true` | panel `min-width` = anchor width |
| `overlayGap` | `4` | px between anchor and panel |

`auto` reads where the panel's own CSS puts it before promoting it: above or below, which edge it
shares with the anchor and (placement only) the gap.

## Behavior contracts

- Flips to the other side when the panel does not fit and that side has more room; `max-height`
  plus `overflow-y: auto` when it fits on neither.
- Clamped horizontally inside the viewport.
- Repositions on window resize, panel resize and scroll of any ancestor, including scroll
  containers inside shadow roots.
- Close and destroy remove the listeners and the observer, call `hidePopover()`, remove `popover`
  and restore the previous `style` attribute.
- No light dismiss: outside click and Escape stay with the owner of the panel.
- Without `HTMLElement.prototype.showPopover` the directive does nothing.

## Shared helper

The positioning logic lives in `overlay-panel.helpers.ts` (`openOverlayPanel(panel, anchor,
options)`), shared with `DcfTooltipDirective` so there is no second copy of flip/clamp/listeners.
Options: `align` (`start` / `end` / `center` / `auto`), `placement` (`top` / `bottom` / `auto`),
`matchWidth`, `gap`, `inheritColor` (default `true`, sets `color: inherit`), `constrain` (default
`true`: max-height plus overflow-y; `false` uses `panel.offsetHeight` and sets neither) and
`onPlace(side, left, anchorRect)` called after every placement. It returns the cleanup, or a
no-op cleanup without `showPopover`.

## Gotchas

1. **The panel keeps its CSS classes and its absolute positioning.** They are the fallback and the
   source for `auto`; do not remove them.
2. **Do not add inline `background`, `border` or `padding` resets**: they would beat the theme
   classes. Author CSS already beats the UA `[popover]` rules, and the Tailwind preflight resets
   border and padding. A panel without a background class gets the UA `Canvas` background.
3. **Scroll events do not leave a shadow root**, so a window capture listener alone misses
   `ion-content`. Keep the composed-ancestor listeners.

## Testing

Spec: `overlay-panel.directive.spec.ts`.

```bash
npm run test:fast -- --include='lib/directives/overlay-panel/**/*.spec.ts'
```
