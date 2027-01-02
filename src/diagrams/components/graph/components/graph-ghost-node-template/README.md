# GraphGhostNodeTemplateComponent (`ngx-decaf-graph-ghost-node-template`)

LLM-facing guide for the canvas ghost node template. Read this before changing the component.

## What it is

The canvas placeholder rendered for loop/switch expansion ghosts (DECAF-50 §4.20): non-deletable
chrome tied to its parent via `GraphRendererNodeData.ghostParentId`. On the kit standard it follows
the n8n placeholder node look: a flat 56px tile with a 1.5px dashed border, the round plus
affordance centred and the small "Add node" label below. Visual classes live in
[`theme.ts`](./theme.ts); the stylesheet keeps only the ng-diagram wrapper neutralisation, the
port-dot surface fallback and the host token aliases.

## Consumer API

Mounted through `ngx-decaf-graph-renderer`'s `NgDiagramNodeTemplateMap` (`graph.ghost`); never placed by
a screen author. Input: `node` (required `Node<GraphRendererNodeData>`). Outputs: none — click or
Enter/Space requests the add-node palette (`ghostNodeStore.requestAddNode(parentId, anchor)`),
recording the pointer coordinates or the ghost centre as the pending anchor; the offcanvas-hosted
palette no longer positions from it. `ghostNodeStore` also drives `muted()`.

## Behaviour contracts

- **Hover-only visibility** (R2-3(5)): an empty loop (no loop body) or a ghost with no parent loop
  keeps the ghost always visible; once the loop holds a real body node the ghost is muted
  (`opacity-0`, legacy `graph-ghost-node--muted` hook) until the loop or the ghost itself is
  hovered (`hoveredLoopId` / `hoveredGhostId`). Hover handlers never clear another ghost's hover.
- **Activation**: `onAddNode` prevents default and propagation, then requests the palette,
  recording the pointer as the pending anchor; keyboard activation falls back to the ghost centre.
- **Ports**: one input port on the left edge (`id="in"`), one output port on the right edge
  (`id="out"`); both stay connectable (`pointer-events-auto`) while the containers pass pointer
  events through.

## Gotchas (do not regress)

- Playwright and unit specs select `article.graph-ghost-node` and `.graph-ghost-node--muted`, and
  the spec's overridden template binds `[class.graph-ghost-node--muted]="muted()"`. Keep the hook
  classes and the `muted` projection.
- Arrange measures every descendant box of `ng-diagram-node` (`measureNodeBoxes`); the absolute
  label below the tile stays inside the measured union and the tile stays 56px.
- `graph-design.tokens.spec.ts` requires `var(--gx-node-` in the component SCSS (kept in the port
  anchor dot rule); `entry-tokens.spec.ts` reads the `:host` token aliases and lists this
  stylesheet's files. Keep the host token block.
- `:host ::ng-deep .node` and the hidden `port-left`/`port-right` neutralise ng-diagram's base
  template wrapper; keep them while the package ships that template.

## Specs and stories

Specs beside the component: `graph-ghost-node-template.component.spec.ts`. Stories beside the
component: `graph-ghost-node-template.stories.ts` (empty loop, muted, revealed on hover,
`Dark mode`). Run the affected spec with
`npm run test:fast -- --include='diagrams/components/graph/components/graph-ghost-node-template/*.spec.ts'`.
