# `ngx-decaf-graph-renderer`

Canvas editor for workflow documents. It hosts `ng-diagram`, binds it to the workflow document
store through the diagram adapter and mutation translator, and owns the editor chrome: the
add-node palette offcanvas, the sticky-note annotation overlay, the empty-canvas context menu,
the right-hand inspector dock (workflow tabs or `ngx-decaf-graph-node-inspection`), the floating canvas
rail/dock, the run logs widget, the validity projection and global shortcuts. Built on the kit
standard: `ngx-decaf-button`, `ngx-decaf-icon`, `ngx-decaf-offcanvas`, `ngx-decaf-context-menu`,
`ngx-decaf-dropdown`, `ngx-decaf-alert`, `ngx-decaf-empty-state`, `ngx-decaf-card`,
`ngx-decaf-searchbar` and `ngx-decaf-tab`, with the Tailwind class maps in `theme.ts`. The
component stylesheet keeps the structural canvas layout, the inspector dock open/close keyframes
and the sticky-note tint variables.

## Consumer API

```html
<ngx-decaf-graph-renderer
  [graphRoot]="workflow()"
  [availableNodes]="nodes()"
  [outputs]="lastResult()"
  [runResultState]="runState()"
  [runFailed]="failed()"
  [runError]="error()"
  [validationIssues]="issues()"
  [canRun]="canRun()"
  [isRunning]="isRunning()"
  (nodeDragEndedEvent)="markDirty()"
  (edgeDrawnEvent)="markDirty()"
  (elementsRemovedEvent)="markDirty()"
  (retryRunResultEvent)="reloadRun()"
  (runWorkflowEvent)="run()"
>
  <ngx-decaf-graph-toolbar graphFloatingControls [workflowId]="workflowId()" (runWorkflowEvent)="run()" />
</ngx-decaf-graph-renderer>
```

Inputs: `graphRoot` (required), `outputs`, `availableNodes` (`GraphNodeManifest[]`),
`runResultState`, `runFailed`, `runError`, `validationIssues`, `canRun`, `isRunning`.
Outputs: `nodeDragEndedEvent`, `edgeDrawnEvent`, `elementsRemovedEvent`,
`retryRunResultEvent`, `runWorkflowEvent`. It projects only `[graphFloatingControls]` content
into the canvas floating-controls slot. Public signals `graphValidityStatus`, `graphValidityLabel`,
`graphIssues`, `graphInvalid` expose the editor validity projection.

Provide the graph services it injects (`GraphWorkflowDocumentStore`, `GraphNodeCatalogService`,
`GraphEngineCapabilityService`, `GraphCanvasControlService`, `GraphKeyboardShortcutsService`,
`GraphTranslateService`, `GraphInspectionStore`'s singleton) and
load `@decaf-ts/for-angular/diagrams/assets/theme/graph-theme.scss` globally for the `--gx-*`
tokens.

## Behaviour contracts

- The add-node palette is the kit offcanvas (`trigger`, `next`, `category`, `other-ways` and
  `commands` views from `graph-node-picker.ts`), searchable, with recents/favourites persisted,
  a two-step trigger → action flow, and search focus once opened. `N`, `/`, `Cmd/Ctrl+K` and `?`
  reach its surfaces through the global shortcuts.
- When the engine declares `workflowUpdate` NOT_SUPPORTED, node authoring is blocked (button
  disabled and palette no-ops) while the command palette stays openable; an undeclared
  capability fails open. A degraded or failed capability load renders a banner.
- Sticky notes are canvas annotations from `document.ui.annotations`: drag, text edit, colour
  presets, eight resize handles (minimum 150×80 canvas units) and a delete/colour context menu;
  every mutation goes through the document store and is blocked on read-only documents. The
  note's surface, ink and hairline edge tint derive from the stored `annotation.color` (light ink
  on dark fills; the dark palette deepens the fill).
- The inspector dock is a single full-height resizable dock that starts collapsed: workflow tabs
  (Parameters, Settings, Output, Docs) when no node is open, `ngx-decaf-graph-node-inspection` when
  one is. Double-clicking a node (or Enter/Space on it) opens the node details dialog (a
  headless `ngx-decaf-dialog` with `ngx-decaf-graph-node-view`, which owns the single header) without
  opening the dock; the dock still opens
  automatically for `graphInspection.open` (e.g. the toolbar retry-from-failed action, whose open
  revision re-opens it), and the rail toggle stays manual. Canvas shortcuts are blocked while the
  dialog is open. The canvas re-frames on dock open/close/resize/tab change, never for the run
  console.
- Dropping a workflow input on the canvas or pressing its `+` button moves the matching input
  boundary and persists `ui.boundaryPositions`; required validators from the generated model
  surface in the field panel and numeric inputs submit as numbers.
- The canvas fit padding is `[88, 24, 88, 24]` (top, right, bottom, left): the 88px top reserves the
  floating toolbar row so top-row nodes (and their hover action cluster above the tile) never sit
  under the centered Start/Cancel button; it stays constant while the run console opens/collapses.
- The renderer registers its viewport controller with `GraphCanvasControlService` (zoom in/out,
  fit, scale, bounds) and unregisters on destroy; it auto-arranges a loaded document once (see
  the graph parts README), and a run started while the layout computes aborts that arrange
  before any move, route or fit is applied. The canvas stays visually hidden (still measurable,
  `canvasRevealPending()` bound as `invisible`) until that load-time arrange settles, so only the
  final arranged and fitted view paints; it always reveals when the arrange finishes, aborts,
  is superseded, fails, or has unmeasured/no nodes, and when a run is already active. A watchdog
  (10 s) reveals the canvas even when the arrange promise never settles; a newer load still owns
  its own reveal. The toolbar/menu Arrange action never hides the canvas.
- Edge draws ending on empty canvas open the palette at the drop point; mandatory loop-chain
  edges and ghost nodes are protected by middlewares.
- Validity projects onto the canvas `data-graph-validity` attribute and a structured issue
  banner; the raw snapshot textarea renders only under the `GRAPH_DEV_MODE` flag.

## Styling

- Class strings live in `theme.ts`: `graphRendererPaletteTheme`,
  `graphRendererPaletteOffcanvasTheme`, `graphRendererDockTheme`, `graphRendererDockTabsTheme`
  and `graphRendererAnnotationTheme`. Every colour utility carries its `dark:` counterpart;
  sizes derive from `--dcf-control-height`.
- The dock surface uses the smallest kit radius (`rounded-sm`, `--radius-sm`) and opens/closes
  through the native `animate.enter`/`animate.leave` keyframe classes (`graphRendererDockTheme.animation`,
  bound on the dock element): a roughly 320 ms ease-in-out width/fade transition that collapses
  to 0 ms under `prefers-reduced-motion`.

## Gotchas (do not regress)

- There is no `theme` input / `resolvedTheme()` override surface yet (protected theme maps
  only). The public override surface is the open part of TICKET-29-12-2026-03; do not add one
  without the owner's decision.
- Place projected controls (the toolbar) inside the renderer with the `graphFloatingControls`
  attribute; the renderer only projects that slot.
- Declare the palette shortcuts dropdown beside its header button in the template: the overlay
  helper reads the panel's CSS position to derive placement.
- Findings in the sibling component READMEs (toolbar, canvas dock, canvas rail) belong to their
  folders; keep this README on the renderer contract.

## Accessibility

The palette is a dialog offcanvas with a labelled searchbox and buttons; the validation,
capability and run-failure banners use `role="alert"` with live regions; the annotation group is
labelled; palette and annotation copy resolves through the locale service (`graph.editor.*`),
while some template labels (e.g. the dock `aria-label`, `Run workflow`, `Close inspector`) are
still English literals; icons are `aria-hidden` (kit icon default).

## Spec and story

`graph-renderer.stories.ts` beside this file: `defaultCanvas`, `paletteOpen`,
`paletteSearchEmpty`, `catalogueLoading`, `catalogueDegraded`, `catalogueFailed`,
`runResultPending`, `runResultReady`, `runResultFailed`, `invalidWithIssues` and
`devModeSnapshot`. Also `graph-sticky-note.stories.ts`.

Specs beside this file: `graph-renderer-add-node.spec.ts`,
`graph-renderer-annotations.spec.ts`, `graph-renderer-arrange-on-load.spec.ts`,
`graph-renderer-canvas-controls.spec.ts`,
`graph-renderer-capabilities.spec.ts`, `graph-renderer-palette.spec.ts`,
`graph-renderer-palette-search.spec.ts`, `graph-renderer-palette-trigger-flow.spec.ts`,
`graph-renderer-side-panels.spec.ts`, `graph-renderer-validity.spec.ts`,
`graph-canvas-control.service.spec.ts`, `graph-node-picker.spec.ts` and
`graph-sticky-note.stories.spec.ts`. Run with
`npm run test:fast -- --include='diagrams/components/graph/components/graph-renderer/**/*.spec.ts'`.
