# `ngx-decaf-graph-edge-template`

Custom ng-diagram edge template for the graph canvas. It renders the kit-standard n8n look:
a 2px grey edge (darker on hover, brand-coloured when selected), a `context-stroke` arrowhead,
a small neutral label chip and the engine's run-state stroke colours. Editing (relinking,
deletion) is out of scope — the template only mirrors run state onto the line.

## Consumer API

Mounted by `ngx-decaf-graph-renderer` through its edge template map under the `graph-edge` key
(`src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.ts`).
Not placed by screen authors.

```ts
readonly edgeTemplateMap = new NgDiagramEdgeTemplateMap([['graph-edge', GraphEdgeTemplateComponent]]);
```

- Input: `edge` (required `Edge` from `ng-diagram`). `edge.data` reads `label?`,
  `positionOnEdge?` (number or `${number}px`, default `0.5`) and `engineEdgeId?`.
- Public computed state: `label`, `positionOnEdge`, `state`, `visualState`, `isRunning`,
  `isBlocked`, `isSucceeded`, `isFailed`, `isSkipped`, `markerId`.

## Behaviour contracts

- State resolves through the shared `graphExecutionState.edgeStates()` store keyed by
  `data.engineEdgeId`, falling back to the canvas edge id for runtime edges (the engine emits
  plan-edge ids while canvas edges carry positional ids).
- `running` and `succeeded` paint the success colour; `blocked` the warning colour at 0.8
  opacity; `failed` the danger colour at stroke width 2.5; `skipped` opacity 0.25. Any other or
  missing state keeps the resting neutral stroke.
- Idle hover darkens the stroke; a selected edge uses the brand primary; a temporary edge fades
  to 0.5 opacity.
- Every edge renders a label chip only when `data.label` is set; loop-chain edges use the same
  label path (SAA-1363 req 12).
- Each edge registers its own `<ng-diagram-marker>` arrowhead with a unique marker id and binds
  it through `targetArrowhead`; the marker stroke is `context-stroke`, so the arrowhead follows
  the edge's resolved stroke colour in every state (dark palette included).

## Styling

- All class strings live in `theme.ts` (`graphEdgeTemplateTheme`): `edge` (structural base,
  stroke width and transition, temporary opacity), `edgeIdle` (neutral stroke, hover and
  selected variants), `state` (per run state) and `label` (label chip). Light and dark are
  Tailwind utilities with `dark:` counterparts driven by `html.dcf-palette-dark`; no component
  stylesheet.
- The stroke slots write ng-diagram's `--edge-stroke`, `--edge-stroke-width` and
  `--edge-stroke-opacity` custom properties (the base edge reads them on its SVG path), using
  the kit palette (`--dcf-color-gray-*`, `--dcf-color-success/warning/danger/primary`).
- Idle and state classes are mutually exclusive: the template applies `edgeIdle` only when
  there is no run state, so no hover rule can fight a state colour.

## Gotchas (do not regress)

- Do not move the arrowhead marker to a component-wide element outside the edge: it must
  register and unregister with the edge that references it, so each edge needs its own marker id.
- `ng-diagram`'s base edge reads the stroke from the CSS custom properties on its host; do not
  switch to the `stroke` input or the hover/selected states stop reacting to the class map.
- The label keeps the `ng-diagram-default-edge-label` class as its stable hook.

## Stories and spec

- Stories (`graph-edge-template.stories.ts`): `defaultEdge`, `running`, `blocked`, `succeeded`,
  `failed`, `skipped`, `unlabelled`, `labelNearSource` and the closing dark-palette `DarkMode`.
- Spec: `graph-edge-template.component.spec.ts` (loop-chain edge-label parity).
  Run it with `npm run test:fast -- --include='diagrams/components/graph/components/graph-edge-template/**'`.
