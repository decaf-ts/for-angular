# `app-graph-toolbar`

Floating control bar for the graph canvas: undo/redo, Arrange, node expand/collapse,
the centered Start/Cancel run affordance, engine label, invalid badge, Edit,
retry-failed-node and the debug error chip. Save and its Auto-save switch moved to
the far right of the graph page's breadcrumb top row (`app-graph-page`). Fit, Zoom in
and Zoom out live in the bottom-left canvas control dock (`app-graph-canvas-dock`).
Built on the kit standard: `ngx-decaf-button` and `ngx-decaf-icon`, with the Tailwind
class map in `theme.ts` and no component stylesheet.

## Consumer API

```html
<app-graph-renderer [graphRoot]="workflow()">
  <app-graph-toolbar
    graphFloatingControls
    [workflowId]="workflowId()"
    [canRun]="canRun()"
    [isRunning]="isRunning()"
    [invalid]="invalid()"
    [validationIssues]="issues()"
    (runWorkflowEvent)="run()"
    (cancelWorkflowEvent)="cancel()"
    (restoreSnapshotEvent)="restore($event)"
    (editWorkflowEvent)="edit()"
    (arrangeWorkflowEvent)="onArrangeWorkflow()"
  />
</app-graph-renderer>
```

Inputs: `workflowId` (required), `canRun`, `workflowRunnable`, `isRunning`, `invalid`,
`validationIssues`, `hasRun`. Outputs: `runWorkflowEvent`, `cancelWorkflowEvent`,
`editWorkflowEvent`, `restoreSnapshotEvent` with a `GraphWorkflowSnapshot`, and
`arrangeWorkflowEvent`. Save is no longer a toolbar output; the page owns the Save
split control and calls its save path directly.

## Behaviour contracts

- Run is disabled when `canRun` is false, a run or debug step is in flight, the graph
  is invalid, the workflow is not runnable, or the selected engine blocks running.
- Start/Cancel is horizontally centered on the canvas box on the same top row as
  Expand all / Collapse all; Start carries the `player-play` Tabler icon before its
  label and the button keeps its `ariaLabel`/title; Cancel replaces Start in that
  centered slot while a run is in flight.
- Undo/redo are disabled while auto-save is enabled; undo, redo and shortcut restores
  emit `restoreSnapshotEvent`, the host restores the document.
- Arrange sits after Undo/Redo behind a divider; it is disabled while `isRunning` is
  true and emits `arrangeWorkflowEvent` (the page owns the history/autosave entry).
- The toolbar registers its workflow with `GraphHistoryService` and attaches
  `GraphKeyboardShortcutsService` on init and detaches it on destroy.

## Styling

- Class strings live in `theme.ts` (`graphToolbarTheme`): `root`, `left`, `center`,
  `right`, `cluster`, `divider`, `chip`, `invalidChip`, `errorChip`,
  `button`, `buttonTheme`, `clusterButtonTheme`, `iconSize`. The engine label chip,
  the invalid and debug-error status chips and the Edit button share one `cluster`
  (rendered when any of them is visible); all three chips are flat inside it (no own
  border, surface or radius, non-clickable), the two error chips differing only by
  their error text colour, and the Edit button follows the same cluster look.
  Buttons inside a cluster use `clusterButtonTheme` for concentric
  corners (`rounded-md`, round shape kept square) so their hover/active
  backgrounds match the `rounded-lg` container; the centered Start/Cancel uses
  `buttonTheme`.
- Light and dark are Tailwind utilities with `dark:` counterparts (driven by
  `html.dcf-palette-dark`); no component SCSS.
- Floating n8n control look with the kit surface radius: each control cluster and secondary
  action is a white rounded container (`rounded-lg`, thin border, `shadow-theme-xs`); the engine
  label chip and the invalid and error status chips are flat inside the status cluster (no own
  border, surface or radius), the error chips keeping only their error text colour;
  Run is the one filled primary (`ngx-decaf-button color="primary" fill="solid"`) and
  Cancel the filled error action. Sizes derive from `--dcf-control-height`: icon buttons
  use `ngx-decaf-button shape="round"`, glyphs are `calc(var(--dcf-control-height)*5/9)`,
  readout and chip text `calc(var(--dcf-control-height)*7/18)`.

## Gotchas (do not regress)

- BUG-29-12-2026-01: every button carries `theme.button` (`shrink-0 whitespace-nowrap`)
  and every cluster and chip `shrink-0`, so labels never wrap or clip inside a control; a narrow
  canvas (about 920 px with the dock open) makes the clusters wrap as units instead.
- The root element keeps the `.graph-float-controls` class as the toolbar hook; the
  add-node palette is now a right-side offcanvas, so `app-graph-renderer` no longer
  observes or measures the toolbar.
- The toolbar only emits intents; persistence, run clients and snapshot restore live in
  the page.
- It injects `GraphHistoryService`, `GraphAutoSaveService`,
  `GraphKeyboardShortcutsService`, `GraphEngineCapabilityService`,
  `GraphCanvasControlService`, `GraphWorkflowDocumentStore` and
  `GraphNodeExecutionService`; provide them (and the active renderer for node
  expansion) or expand/collapse controls stay neutral.
- Place it inside `<app-graph-renderer>` so the `graphFloatingControls` slot projects it.
- Save and Auto-save live in `app-graph` (see
  `src/app/pages/graph/README.md`); the Auto-save switch is
  `ngx-decaf-checkbox [switcher]="true"` bound one-way with `(changeEvent)` (never
  `[(checked)]`, which emits on first render).
- Deferred to the pending spec round: the specs beside this file and
  `src/theme/entry-tokens.spec.ts` still reference the removed BEM hooks
  (`.graph-float-btn--*`, `.graph-float-zoom-level`) and the removed
  `graph-toolbar.component.scss` entry; `src/app/pages/graph/graph.page.spec.ts` still
  selects `button.graph-float-btn--run`.

## Accessibility

Buttons carry `aria-label` and title through the kit `ngx-decaf-button` (`ariaLabel`,
`title`); disabled controls use the native `disabled` property; icons are `aria-hidden`
(kit icon default).

## Spec and story

`graph-toolbar.stories.ts` beside this file: `readyToRun`, `running`, `invalidGraph`,
`backendUnavailable`, `afterRun`, `autoSaveEnabled`, `engineUnsupported`,
`nodeExpansion`, `notRunnable`, `narrowCanvas` and the closing `DarkMode`.

Specs beside this file: `graph-toolbar.component.spec.ts`,
`graph-toolbar-canvas-controls.spec.ts` and `graph-toolbar-retry.spec.ts`.
