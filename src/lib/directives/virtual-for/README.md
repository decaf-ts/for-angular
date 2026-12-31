# DcfVirtualForDirective (`*dcfVirtualFor`)

Structural directive for long lists of rows with **variable height**, used in place of `@for`.
Only the rows around the viewport of a scroll container are drawn, with spacer elements above,
below and between non-contiguous rows so scrolling stays stable once rows are measured. The row
template stays with the consumer and `ngx-decaf-list` does not change. No Angular CDK dependency.

## Consumer API

```html
<div class="h-96 overflow-y-auto">
  <div *dcfVirtualFor="let row of rows(); key: keyOf; estimate: 48; overscan: 200">
    {{ row.label }}
  </div>
</div>
```

| Microsyntax key | Input | Default | Meaning |
| --- | --- | --- | --- |
| `of items` | `dcfVirtualForOf` | `[]` | Rows to render, in order |
| `key: keyFn` | `dcfVirtualForKey` | row position | `(item, index) => string \| number`; must be unique and stable. Use an arrow property so `this` survives |
| `estimate: n \| fn` | `dcfVirtualForEstimate` | `40` | Height assumed for a row not measured yet (`VirtualEstimate`: number or `(key, index) => number`) |
| `overscan: px` | `dcfVirtualForOverscan` | `160` | Pixels kept rendered above and below the viewport |
| `scroller: el` | `dcfVirtualForScroller` | auto | Scroll container override (`HTMLElement`) |

Exported as `dcfVirtualFor` (`#vf="dcfVirtualFor"`): `scrollTo(key: string): boolean` scrolls the
container so the row with that key starts at its top and re-renders the window. An unknown key
leaves the scroll untouched and returns `false`; an existing key returns `true` once a scroll
container is resolved, even when the container clamps the position or was already there.

Template context: `$implicit` (item, `let item`), `index` (`let i = index`) and `key`.

The pure helpers are exported from the library barrel so consumers can migrate hand-rolled
virtual lists: `windowRange`, `rowOffset`, `rowHeight`, `VirtualRowObserver`,
`VirtualEstimate`, `IVirtualWindow`, `IVirtualRowSink`.

## Behavior contracts

- **Heights by key**: an unmeasured row uses the estimate; the measured height (ResizeObserver)
  replaces it for that key and the spacers recalculate. A measured height of `0` is ignored and
  the estimate stays. A key kept across a filter or sort keeps its measured height and its DOM
  view; the measured height of a key that leaves the list is dropped so the map stays bounded.
- **Viewport fallback**: until the scroll container reports its height (no layout yet), the
  window assumes `800` px (`VIRTUAL_FOR_FALLBACK_VIEWPORT`); the window calculation treats any
  viewport below `1` px as `1` px.
- **Spacers**: plain `div[data-dcf-virtual-spacer][aria-hidden="true"]` siblings with an inline
  height. They work inside a plain scrollable `div`, an `ion-list` and content projected into
  `ngx-decaf-list`. For a non-empty list the leading and trailing spacers are always present (an
  empty list renders none); mid-list spacers appear only for real gaps (a focused row kept
  outside the window).
- **Scroll container resolution**: the `scroller` input when set, else the nearest ancestor that
  is a content scroller (`ion-content`: `getScrollElement()` when present, else its shadow
  `.inner-scroll`) or scrolls vertically (`overflow-y: auto | scroll | overlay`), else the page
  scroller. The offset of the first row slot is measured synchronously in `scrollTo` and, after the
  next paint, whenever a scroll or layout change scheduled it (one measure pending at a time); the
  scroll handler itself reads no geometry and uses the cached offset, so scrolling never forces a
  synchronous layout. Content above the list inside the scroller or its wrapper, the wrapper border
  and padding, the page scroller and content above changing height all shift the window correctly
  once the measure runs. A hidden or zero-layout slot rect is ignored (the last valid offset is
  kept). The viewport height is read when the scroller is selected and on `resize` and
  `ResizeObserver` events, never inside the scroll handler.
- **Short lists render everything**: a list whose total height fits the viewport draws every row;
  an empty list draws none.
- **Focused row is never destroyed**: the row holding keyboard focus stays rendered while the
  window scrolls away (a mid-list spacer holds its place). It is removed after focus leaves.
- **List changes do not jump scroll**: changing the items keeps the scroll position, reconciles
  views by key (surviving rows keep their DOM node) and updates only what changed.
- **No ResizeObserver**: rows keep the estimate; the viewport height read from `clientHeight` on
  scroller selection and `resize` still windows the list. The directive never throws where it is
  absent.

## Gotchas

1. **Keys must be unique**; a duplicate key collapses rows into one view. Keys are stringified
   (`String(key)`), so `1` and `'1'` are the same key. Use a stable identity (`row.id`), not the
   list index, or a filter will keep the old row's height.
2. **Pass the key function as an arrow property**, not a component method reference: the template
   evaluates `keyFn` without binding `this`.
3. **Do not put your own wrapper around rows**: the directive inserts the embedded views and the
   spacers as direct siblings of its template anchor; wrap the scroll container instead.
4. **`ion-content` with a closed shadow root**: neither `getScrollElement()` nor a shadow lookup
   can reach its scroller; pass it through `scroller:`.

## Testing

Specs: `virtual-for.directive.spec.ts` (directive behavior) and `virtual-list.spec.ts` (pure
helpers). Story: `virtual-for.stories.ts`.

```bash
npm run test:fast -- --include='lib/directives/virtual-for/**/*.spec.ts'
```
