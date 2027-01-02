# GraphNodeTemplateComponent (`ngx-decaf-graph-node-template`)

LLM-facing guide for the canvas member node template. Read this before changing the component.

## What it is

The base node webcomponent of the graph editor (DECAF-50 §4.4, 08-graph-design.md "Base node
webcomponent"): it renders a node from its manifest-derived data — flat 96px-class tile (thin
translucent border, manifest corner radius, 40px brand or kit icon centred), node name below the
tile, small status mark, hover flat action row sitting outside above the tile (disable, pin, delete,
"..." actions menu, dark icons with no background, border or shadow), input/output port dots with
chip labels on the left/right edges and zoned connection ports. Entry nodes (triggers) take an n8n-style D silhouette: the left corners round by half the tile height while the
right corners keep the smaller manifest corner radius. The "..." button opens the
`ngx-decaf-context-menu` actions (disable/enable, pin/unpin, delete in danger
style). Built on the kit standard: the
Tailwind class map lives in [`theme.ts`](./theme.ts), icon actions use `ngx-decaf-button`
(`unstyled`, keeping the kit native button semantics and ARIA forwarding) and `ngx-decaf-icon`.
The stylesheet keeps only the ng-diagram wrapper neutralisation, the brand-icon asset references
and the touch reveal rules.

## Consumer API

Mounted through `ngx-decaf-graph-renderer`'s `NgDiagramNodeTemplateMap` (never placed by a screen
author). Input: `node` (required `Node<GraphDemoNodeData>`). Outputs: none — actions write the
canonical `GraphWorkflowDocumentStore` (pin, disable, delete) and double-click / Enter opens the
node details dialog (`graphInspection.openDialog`, projected inside `ngx-decaf-dialog` by the
renderer) or the switch case modal. The dialog intent does not open the inspector dock. `graphSelection`,
`graphExecutionState`, `graphValidity` and the document store drive the visual state.

## Behaviour contracts

- **Manifest-authoritative geometry**: the node fills the size `ng-diagram` projects from the
  manifest (`display.width`/`height`/`sizeRules`) and binds the manifest corner radius
  (`nodeBorderRadius()`); entry nodes (`isEntryNode`, sharing the picker's `isTriggerPaletteEntry`:
  `core.trigger.*`, `core.agent.trigger.*` or `Trigger` category) get the D silhouette with left
  corners at half the tile height and right corners at the manifest radius. The template never pins a node
  dimension. The name is positioned below the tile (`top-full`), so it never changes the tile box.
- **State precedence** (`visualState`): `disabled` > `pinned` > `cached` > `invalid` > run states
  (`skipped`/`failed`/`succeeded`/`blocked`/`running`) > `connecting` > `selected` > `idle`;
  a selected pinned/disabled node keeps the translucent selection halo (`selectedRing`).
- **Status mark**: rendered when `statusPill().state !== 'idle'` with `data-status`, translated
  label in an `sr-only` span (textContent is the human label) and a Tabler glyph so status is
  never colour-only. Labels resolve through `graph.editor.node.status.*` (English fallback).
- **Ports**: visible per the D2/G4-R3 rule (`visiblePorts`); input ports left, output ports right,
  default output sorted first; ghost output ports draw a dashed stub and no connectable handle;
  value-bound input ports render a value badge. Zoned connection ports keep their manifest
  side/align placement and category colour.
- **Brand logos**: catalogue nodes whose kind or `ti-brand-*` icon name matches a shipped logo
  (`graphNodeBrandIconOf`) render the logo under `src/diagrams/assets/brands/`; every other node
  keeps the kit icon path (`catalogue` sprite `<use>`, `url`/`data:` image or letter silhouette).
- **Actions**: disable/pin/delete are document commands (`updateNode`, `pinNode`/`unpinNode`,
  `removeNode`); a canvas-only ghost or boundary placeholder deletes through the model service.
  The flat action row and the node context menu (`ngx-decaf-context-menu`, opened by the "..."
  button) run the same existing actions; the delete row uses the menu's
  danger style. The action row sits above the tile with its padded box touching the top edge, so
  the pointer reaches it without a dead gap and hidden rows take no pointer events; the row keeps
  a lower z-index than the ports. Pinned and disabled nodes stay actionable; the action cluster is
  revealed on hover/focus, and on touch only for the focused/selected/pinned/disabled node.

## Gotchas (do not regress)

- `GraphDataPinning.spec.ts` reads the template and requires `graph-node__btn--pin` inside an
  `@if (isPinnable()) {` gate with no closing brace before it.
- Playwright and unit specs select `article.graph-node`, `.graph-node--*` modifiers,
  `button.graph-node__btn--{disable,pin,delete}`, `.graph-node__btn--pinned`, `.graph-node__name`,
  `.graph-node__status` (`[data-status]`), `.graph-node__icon-{svg,img,fallback}`,
  `div.graph-node__port--{in,out}` and `.graph-node__port-label`. Keep those hooks.
  `catalogue` icons render through the kit `ngx-decaf-icon`, so the class
  `graph-node__icon-svg` lands on the icon host wrapper and the glyph is its inner
  `svg.tabler-icon use` (old `svg.graph-node__icon-svg use` selectors move in the spec round).
- The article binds `[style.--graph-accent]` to the manifest category colour; node-face specs
  read the computed `--graph-accent`.
- Arrange measures every descendant box of `ng-diagram-node` (`measureNodeBoxes`); the absolute
  name below the tile and the port labels stay inside the measured union.
- Touch: the action cluster is counter-scaled by `--graph-canvas-inverse-scale` and its inner
  buttons carry `max-sm:size-11 pointer-coarse:size-11` so the rendered target stays >= 42px.
- `:host ::ng-deep .node` and the hidden `port-left`/`port-right` neutralise ng-diagram's base
  template wrapper; keep them while the package ships that template.
- `graph-node__icon-brand[data-brand]` rules in the SCSS reference
  `src/diagrams/assets/brands/*.svg` with relative `url()`; GitHub switches to the dark logo
  under `:host-context(.dcf-palette-dark)`.
- `graph-design.tokens.spec.ts` expects `var(--gx-node-` (kept in the connection port fallback).
- Only one node's "..." actions menu is open at a time: `GraphNodeMenuService` holds the open node
  id, so toggling the same trigger closes its own menu and opening another node's menu closes the
  previous one.

## Specs and stories

Specs beside the component: `graph-node-template.component.spec.ts`,
`graph-node-template.actions.spec.ts`, `graph-node-menu.service.spec.ts`,
`graph-node-template.disable.spec.ts`, `graph-node-status.spec.ts`,
`graph-port-visibility.spec.ts`, `graph-node-document-round-trip.spec.ts`. Stories beside the
component: `graph-node-template.stories.ts` (faces, ports, brands, `DarkMode`),
`graph-node-status-pill.stories.ts`, `graph-nodes.stories.ts`. Run the affected specs with
`npm run test:fast -- --include='diagrams/components/graph/components/graph-node-template/*.spec.ts'`.
