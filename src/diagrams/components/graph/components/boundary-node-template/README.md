# GraphBoundaryNodeTemplateComponent (`ngx-decaf-graph-boundary-node-template`)

LLM-facing guide for the canvas input/output boundary badge template. Read this before changing the component.

## What it is

The canvas template for the workflow boundary badges (DECAF-48 §4.5, DECAF-50 §4.22, D1/G3-11,
D2/G3-09, D3/G3-10): the input boundary (trigger) and the output boundary (result) projected from
`document.inputs`/`document.outputs`. On the kit standard it follows the n8n node look: a flat
56px tile with a thin 1.5px translucent border, the role icon centred and the small property label
below. The input (trigger) badge is D-shaped (`rounded-l-full rounded-r-lg`, large rounded left
corners and smaller right corners); the output badge keeps the regular `rounded-lg` tile. Visual classes live in [`theme.ts`](./theme.ts);
the stylesheet keeps only the ng-diagram wrapper neutralisation, the port-dot surface fallback,
the host token aliases and the touch reveal rules.

## Consumer API

Mounted through `ngx-decaf-graph-renderer`'s `NgDiagramNodeTemplateMap` (`core.boundary.input` /
`core.boundary.output`); never placed by a screen author. Input: `node` (required
`Node<GraphBoundaryNodeData>`). Outputs: none — double-click or Enter/Space opens the node details
dialog (`graphInspection.openDialog`, projected inside `ngx-decaf-dialog` by the renderer), the
delete action removes the node through `NgDiagramModelService`.
`graphSelection`, `graphExecutionState` and `graphBoundaryNodeTheme` drive the visual state.

## Behaviour contracts

- **Role geometry**: `input` renders the trigger style (D-shaped card with large rounded left
  corners and smaller right corners, `arrow-bar-to-right` glyph, `--dcf-color-tertiary` accent)
  and exposes its output port; `output` renders the result tile (`arrow-bar-to-left` glyph,
  `--dcf-color-primary` accent) and exposes its input port.
  `--graph-accent` carries the role accent for the icon glyph.
- **Visual state precedence** (`visualState`): run status (`running`, `blocked`, `succeeded`,
  `failed`, `skipped`, `cached`) > `selected` > `idle`, matching the member node template. The
  legacy `graph-badge--<state>` hook classes stay bound for Playwright selectors.
- **Ports**: input ports on the left edge, output ports on the right edge with the default
  (`value`/`default`) handles sorted last; port labels stay readable on chip labels outside the
  tile (D2/G3-09). `connectedPortIds` marks edges touching this badge.
- **Delete action**: an `ngx-decaf-button` (`unstyled`, native button semantics with translated
  `ariaLabel`) revealed on hover/focus-within; on touch it is counter-scaled and revealed on
  focus-within or selection with a 44px floor.
- **Keyboard**: Enter/Space on the badge surface opens the editor; keystrokes from the nested
  delete button are ignored.

## Gotchas (do not regress)

- Playwright and unit specs select `article.graph-badge`, `.graph-badge--{selected,input,output,running,blocked,succeeded,failed,skipped,cached}`,
  `.graph-badge__name`, `button.graph-badge__btn--delete`, `div.graph-badge__port--{in,out}`,
  `.graph-badge__port--connected` and `.graph-badge__port-label`. Keep those hooks.
- The base `theme.badge` slot carries no border color, ring, shadow or animation: the single
  `theme.state[...]` slot owns them, so a status face never competes with the resting border.
- Arrange measures every descendant box of `ng-diagram-node` (`measureNodeBoxes`); the absolute
  label below the tile and the port labels stay inside the measured union.
- `graph-design.tokens.spec.ts` requires `var(--gx-node-` in the component SCSS (kept in the port
  anchor dot rule); `entry-tokens.spec.ts` reads the `:host` token aliases and lists this
  stylesheet's files. Keep the host token block.
- `:host ::ng-deep .node` and the hidden `port-left`/`port-right` neutralise ng-diagram's base
  template wrapper; keep them while the package ships that template.

## Specs and stories

Specs beside the component: `boundary-node-template.component.spec.ts`. Stories beside the
component: `graph-boundary-nodes.stories.ts` (input/output, selected, connected, run statuses,
extra ports, `Dark mode`). Run the affected spec with
`npm run test:fast -- --include='diagrams/components/graph/components/boundary-node-template/*.spec.ts'`.
