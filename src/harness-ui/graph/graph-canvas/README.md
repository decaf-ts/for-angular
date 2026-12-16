# GraphCanvas (`ngx-decaf-graph-canvas`)

## What it is

The harness task-graph canvas: renders a `TaskGraphView` projection as a layered,
directed SVG graph with arrowed `decomposes`/`depends` edges, a legend, a zoom
group, keyboard help, the cycle banner and a node inspector. It implements the
repository component contract: external template and styles, `theme.ts` class
slots, `IDecafComponent`, `@Dynamic()` and the media-service dark palette.

Files: `graph-canvas.component.ts` (logic only), `graph-canvas.component.html`,
`graph-canvas.component.scss` (the `:host` block only), `theme.ts` (the 47 scalar
slots plus the `nodeBox` and `priorityAccent` records) and
`graph-canvas.component.spec.ts`.

## Consumer API

| Member | Type | Default | Behavior |
| --- | --- | --- | --- |
| `projectId` | `string \| null` | `null` | Project whose task graph is loaded through `HarnessUiApi.graph` when no `graph` is supplied |
| `rootTaskId` | `string \| null` | `null` | Restricts the canvas to that task's `decomposes` subtree; an unknown root renders the empty state |
| `graph` | `TaskGraphView \| null` | `null` | Pre-supplied graph; takes precedence over loading and re-triggers validation |
| `height` | `number` | `420` | Declared pixel height of the scrollable viewport |
| `autoSelect` | `boolean` | `false` | Picks the first laid-out node on load so the inspector opens |
| `className` | `string` | `''` | Caller classes joined to the root slot through `elementClass` |
| `uid` | `string` | `dcf-harness-graph-canvas-<generated>` | Stable instance id |
| `locale` | `model<string>` | `''` | Application locale |
| `refreshing` | `model<boolean>` | `false` | Refreshing state |
| `enableDarkMode` | `boolean` | `true` | Follows `NgxMediaService.isDarkModeSignal()`; `false` keeps the light palette |

No outputs: interactions stay inside the component (pick, focus, reorder, zoom,
validate) and surface through the rendered state and the polite live
announcement.

## Data flow

- `HarnessUiApi.graph(projectId)` returns the `TaskGraphView`
  (`nodes`, `edges`, `order`); `reload()` re-requests it.
- `subtreeOf(view, rootTaskId)` narrows the graph to the root's decomposition.
- `layoutGraph(...)` (shared `../graph-layout`, byte-identical) assigns layers,
  wraps titles to two lines and computes node/edge geometry; `orderOverride`
  feeds the keyboard reorder back into the layout.
- `HarnessUiApi.validateGraph(edges)` runs on every load and on the `Validate`
  button; a `hasCycle` report renders the `role="alert"` cycle banner.
- The canvas persists nothing and accepts no free-form input.

## data-testid contract

`graph-canvas`, `graph-canvas-viewport`, `graph-canvas-svg`,
`graph-canvas-legend`, `graph-canvas-cycle`, `graph-canvas-alert`,
`graph-canvas-state`, `graph-canvas-validate`, `graph-canvas-reload`,
`graph-canvas-help-toggle`, `graph-canvas-help`, `graph-canvas-focus-title`,
`graph-canvas-zoom`, `graph-canvas-zoom-out`, `graph-canvas-zoom-reset`,
`graph-canvas-zoom-in`, `graph-canvas-inspector` and
`graph-canvas-inspector-close`. The node hooks stay as attributes:
`data-graph-node` (node id), `data-status` (`TaskStatus`) and `data-priority`
(`TaskPriority` or `none`). The project-authored ids carry the `dcf-` prefix:
`dcf-harness-graph-arrow` (marker referenced by `marker-end`),
`dcf-harness-graph-help` (viewport `aria-describedby`) and
`dcf-harness-graph-help-visible` (help toggle `aria-controls`).

## Keyboard map

- `Space` picks a node (second `Space` releases it) under the `role="button"` node.
- `ArrowUp`/`ArrowDown` reorders a picked node inside its layer; on an unpicked
  node they move focus between layer siblings. Edge moves announce the edge.
- `ArrowLeft`/`ArrowRight` move focus to the nearest node of the previous/next layer.
- `Enter` drops the picked node.
- On the focusable viewport itself the arrows scroll by 48 px and `+`/`-` zoom.
- Every gesture updates the `aria-live="polite"` announcement.

## i18n

All copy comes from the `harness.graph.*` keys (`title`, `canvas`, `validate`,
`cycle`, `loading`, `empty`, `help`, `helpToggle`, `fullTitle`, `nodeLabel`,
`status.*`, `priority.*`, `legend.*`, `zoom.*`, `inspector.*`, `announce.*`) plus
`harness.common.retry`. They live in `src/lib/i18n/data/en.json` and `pt.json`;
the canvas adds no key.

## Gotchas

- Do not regress the 13 px node-title floor: `theme.nodeTitle` carries
  `text-[13px]` and the 480 px media rule was removed as a duplicate.
- Zoom steps are 0.25 within 100-250%, the auto-fit is capped at 150% and never
  shrinks below 100%, and the overall scale never exceeds 300%.
- The inspector collapses below 900 px through
  `max-[900px]:grid-cols-[minmax(0,1fr)]` on `theme.stageInspector`; the root pads
  to `p-2` below 480 px.
- Edge kinds render as `[attr.stroke-dasharray]` (`6 5` for `depends`, absent for
  solid `decomposes`); Tailwind has no stroke-dasharray utility, so never move
  the pattern back into CSS.
- The node accent and box records are keyed by `TaskStatus`/`TaskPriority`, so a
  new union member fails compilation until it gets a theme entry. Every record
  entry repeats the base classes it composes.
- No off-palette colour: the brand blue is `primary-*`, statuses use
  `success-*`/`primary-*`/`warning-*`/`error-*`/`gray-*`. No `--dcf-alias-*`,
  `color-mix` or Canvas/CanvasText/Highlight keyword may return.
- Motion is covered by the global `a11y.scss` guard; do not add a component
  reduced-motion block.

## Spec

`graph-canvas.component.spec.ts`: 18 behavior tests (states, edges, titles,
keyboard, zoom, cycle, axe) plus the theme-contract walk (every slot and record
entry through the DOM from the theme constant), the `IDecafComponent` surface and
the dark-palette test. Run:

```bash
npm run test:fast -- --include='**/graph/graph-canvas/graph-canvas.component.spec.ts' --include='**/harness-graph-canvas.stories.spec.ts'
```
