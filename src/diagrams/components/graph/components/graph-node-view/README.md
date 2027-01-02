# `ngx-decaf-graph-node-view`

Three-column node details view for the graph editor (n8n's node details view layout): the run
inputs on the left, the node settings in the raised center column (`Parameters` and `Settings`
tabs, with the Docs link in the header) and the run outputs on the right, with the loop body
nodes under the output viewer. It fills its host and is projected inside a headless
`ngx-decaf-dialog` by `ngx-decaf-graph-renderer`, which opens it when `graphInspection.dialogNodeId()`
is set (double-click / Enter on a member node or boundary badge); the switch node keeps its cases
modal before it has run. The component never imports the dialog and leaves the inspector dock
(`ngx-decaf-graph-node-inspection`) working from its own `graphInspection.openNodeId()` intent. Built
on the kit standard (`ngx-decaf-badge`, `ngx-decaf-alert`, `ngx-decaf-button`,
`ngx-decaf-icon`) and reuses `ngx-decaf-graph-io-viewer`, `ngx-decaf-graph-node-inline-editor` (flat variant)
and `ngx-decaf-graph-workflow-input-editor`.

## Single header

One header, drawn by the view itself (the hosting dialog is `headless`, so it renders no second
title or frame): node icon and node name on the left with the status badge; on the right the
Docs link (only when the node has a description) and the node actions as icon buttons with
tooltips — Pin/Unpin, Run from node, Retry from failed (failed node only), Disable/Enable,
Delete (member nodes if the engine allows editing) and Close (`data-testid="graph-node-view-close"`,
which calls `graphInspection.closeDialog()`). There is no footer bar. The inline editor's
Save/Cancel row is compact and carries no repeated node title.

## Consumer API

```html
<ngx-decaf-graph-node-view
  [runState]="runResultState()"
  [validationIssues]="validationIssues()"
  [workflowInputForm]="workflowInputForm()"
  [workflowInputFields]="workflowInputFields()"
  (retryEvent)="retryRunResultEvent.emit()"
/>
```

Inputs mirror the inspector dock: `runState` (`'idle' | 'pending' | 'ready' | 'failed'`, default
`'idle'`), `validationIssues` (`GraphRunValidationIssue[]`), `workflowInputForm`
(`FormGroup | null`) and `workflowInputFields` (`WorkflowInputFieldDefinition[]`). Output:
`retryEvent` (re-fetch the failed run result). The open node and payload come from the dialog
intent of the shared `graphInspection` store (`dialogNodeId`/`dialogPayload`/`inspections`).
`ngx-decaf-graph-renderer` projects it inside a `size="full"` `[headless]="true"` `ngx-decaf-dialog`
with a generic accessible name (`graph.editor.node.view.dialog_title`); closing the dialog (X,
Escape, mask) calls `graphInspection.closeDialog()`.

Injects `NgDiagramModelService`, `GraphTranslateService`, `GraphEngineCapabilityService`,
`GraphNodeExecutionService`, `GraphNodePinningService`, plus optional `GraphWorkflowDocumentStore`
and `GraphNodeCatalogService`.

## Column behaviour

- Always three columns (input | settings | output), also for a node that has not run: the flat,
  recessive side panes carry a small uppercase `INPUT` / `OUTPUT` label and small centered empty
  states (icon, one short line, an existing action — Run from node / Execute step — and the short
  hint). Trigger nodes (`isTriggerPaletteEntry`) have no input column (`inputless` pane type).
- The center column is visually raised (own surface, shadow and hairlines). Its side hairlines run
  from the header's bottom border to the bottom of the view, with no top gap. Its tab bar holds
  the `Parameters` and `Settings` tabs plus the `Execute step` action on the right; Docs opens
  from the header docs link. The tabs follow the kit tab contract: `role="tablist"`/`role="tab"`/
  `role="tabpanel"` with per-instance `id`, `aria-controls` and `aria-labelledby`, a roving
  `tabindex`, ArrowLeft/ArrowRight (wrap) and Home/End move focus, Enter/Space activates the
  focused tab. While Docs is open neither tab is selected; clicking or activating a tab returns.
- Center defaults: 420px regular, 640px for wide editors (`core.utility.code`), 480px when there
  is no input column; the side columns share the rest equally.
- Minimums: center 368px, sides 120px (280px when the column has content: the input column when a
  payload landed, the output column when a payload or loop body nodes exist).
- Resize by dragging either edge of the center column: the grabbed edge follows the pointer, so
  dragging either edge outward grows the center column and dragging it inward shrinks it. Move
  the center column by its `|||` drag tab, which sits on the header's bottom line and rises into
  the header; double-click on any handle resets. Hovering, focusing or dragging a resize handle
  paints only that column hairline in the primary colour (no glow strip; the hit area stays 8px
  wide, invisible). All handles are focusable `role="separator"` controls: ArrowLeft/ArrowRight
  move the focused edge outward/inward by 16px (the same rule as dragging), Home/End jump to the
  bounds.
- Widths persist in `localStorage` per pane type (`dcf.graph-node-view.panelWidth_<PANE>`); they
  never persist before the host is measured (`ResizeObserver`). Below 900px the columns stack and
  the handles hide.

## Content and actions

- Input column: `ngx-decaf-graph-io-viewer` for `inputs` (no inner title; the pane label names it);
  the small empty state when no run data; `ngx-decaf-alert` plus `Retry result fetch` when the
  fetch failed (`retryEvent`).
- Center: Parameters carries the flat inline editor for member nodes (label above the control,
  borderless port rows whose mode chips show on hover or focus and stay keyboard reachable), the
  workflow-input editor for boundary nodes and the read-only notice when the engine blocks
  editing; Settings carries the facts plus validation issues; Docs carries the description, kind
  and source class.
- Output column: `ngx-decaf-graph-io-viewer` for `outputs` (error path keeps the viewer), the same
  empty/failed states and the loop body nodes below (`core.flow.break` derives its payload from
  the enclosing loop result).
- Error presentation: a debug failure that produced no node result (backend unreachable, HTTP
  error; `GraphNodeExecutionService.lastError`) renders as the same danger `ngx-decaf-alert` in
  the Output column (`data-testid="graph-node-view-debug-error"`), bound to the same shared
  `graphIoErrorAlertTheme` as the viewer error (top-aligned icon, no border, no shadow, no
  vertical divider), only when
  `lastErrorNodeId` is the open dialog node and the payload does not already show the same
  failure message (no duplicate alert; an older payload error never hides a newer transport
  failure). There is no debug-error banner between the header and the columns; the
  header `errorBar` remains for the pin failure only. A later run clears the attribution (the
  service resets `lastError`/`lastErrorNodeId` at the start of every run), so the alert never
  survives a later successful run of the node.
- Inline saves, disable and delete write the canonical document through
  `GraphWorkflowDocumentStore.updateNode/removeNode`; Delete closes the store/dialog.

## Shared state

The run-view logic (payload, empty reason, retry/failed state, status pill colour/icon, loop body
nodes, meta, inline-save patch and debug inputs) lives in
`../graph-node-shared/graph-node-inspection-state.ts` and is used by both this view and
`ngx-decaf-graph-node-inspection`.

## Styling

- Class strings, layout constants and the raised/recessive column treatments live in `theme.ts`
  (`graphNodeViewTheme`); every colour utility carries its `dark:` counterpart and sizes derive
  from `--dcf-control-height`. The component stylesheet only makes the host fill its container.
- Every user-facing string is a `graph.editor.node.*` locale key in
  `src/assets/i18n/en.json` and `pt.json`.

## Gotchas (do not regress)

- Widths use percentages of the measured container; normalization always keeps the total at 100
  and never drops a column below its current minimum (side minimums rise to 280px with content).
- `persistSize()` guards on `measured()`; never write widths before the container is measured.
- The move handle only renders when there is an input column and sits above the header
  (`z-30`), overlapping the header by half a control height; never clip it with an ancestor
  overflow or lower its stacking below the header.
- Resize drag math is edge-relative: the left edge uses `left + dx, main - dx` and the right edge
  `right - dx, main + dx`, with clamps `[-growLimit, shrinkLimit]` on the left and
  `[-shrinkLimit, growLimit]` on the right. Flipping the left sign without flipping its clamps
  makes dragging left shrink instead of grow.
- An in-flight resize/move drag is cleared when the open node changes (an effect on
  `dialogNodeId`), so a missed pointer release never carries over to the next node.
- The dialog is `headless` on purpose: the view owns the single header, so the dialog must not
  render its own title row above it.
- Flat port-field styling is gated by the `flat` input: `ngx-decaf-graph-node-inspection` keeps the
  default field-card look.
- Do not drop the hidden `tabpanel` placeholders for the inactive tab: `aria-controls` must
  always resolve, and the tab list is keyboard-operated (never bind a tab list without the
  keyboard handler).

## Spec and stories

- [`graph-node-view.component.spec.ts`](./graph-node-view.component.spec.ts) proves the three
  columns and their widths, the trigger layout, the single header actions, the empty/failed/
  payload run states, the Parameters/Settings tabs and header Docs link, validation issues,
  keyboard resize/move, double-click reset, width persistence, the stacked layout, loop body
  nodes, the read-only notice and the `theme.ts` contract.
- [`../graph-node-shared/graph-node-inspection-state.spec.ts`](../graph-node-shared/graph-node-inspection-state.spec.ts)
  proves the shared run-view projections.
- [`graph-node-view.stories.ts`](./graph-node-view.stories.ts) covers a node never run, run data,
  pending and failed fetches, an error payload, a debug failure alert in the Output column,
  trigger, code, boundary and loop nodes, validation issues, the Docs pane and dark mode.
- Run with `npm run test:fast -- --include='diagrams/components/graph/components/graph-node-view/**/*.spec.ts' --include='diagrams/components/graph/components/graph-node-shared/**/*.spec.ts'`.

- The debug action button (`data-node-test-step`) carries the touch-target floor (`max-[640px]:min-h/min-w-(--gx-touch-target)` and `pointer-coarse:`) so the kit `small` size stays at least 42px on narrow/touch viewports.
