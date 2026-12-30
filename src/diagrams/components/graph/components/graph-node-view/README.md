# `app-graph-node-view`

Three-column node details view for the graph editor (n8n's node details view): the run inputs on
the left, the node settings in the center (`Parameters`, `Settings` and `Docs` tabs) and the run
outputs on the right, with the loop body nodes under the output viewer. It fills its host and is
projected inside `ngx-decaf-dialog` by `app-graph-renderer`, which opens it when
`graphInspection.dialogNodeId()` is set (double-click / Enter on a member node or boundary badge);
the switch node keeps its cases modal before it has run. The component never imports the dialog
and leaves the inspector dock (`app-graph-node-inspection`) working from its own
`graphInspection.openNodeId()` intent. Built on the kit standard (`ngx-decaf-tab`, `ngx-decaf-badge`, `ngx-decaf-alert`,
`ngx-decaf-empty-state`, `ngx-decaf-button`, `ngx-decaf-icon`, `ngx-decaf-card`) and reuses
`app-graph-io-viewer`, `app-graph-node-inline-editor` and `app-graph-workflow-input-editor`.

## Consumer API

```html
<app-graph-node-view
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
`app-graph-renderer` projects it inside a `size="full"` `ngx-decaf-dialog` with the fullscreen
toggle and a generic dialog header title (`graph.editor.node.view.dialog_title`) so the node title
is not duplicated between the dialog header and the view header; closing the dialog (X, Escape,
mask) calls `graphInspection.closeDialog()`.

Injects `NgDiagramModelService`, `GraphTranslateService`, `GraphEngineCapabilityService`,
`GraphNodeExecutionService`, `GraphNodePinningService`, plus optional `GraphWorkflowDocumentStore`
and `GraphNodeCatalogService`.

## Column behaviour

- Always three columns (input | settings | output), also for a node that has not run: the side
  columns render explicit empty states. Trigger nodes (`isTriggerPaletteEntry`) have no input
  column (`inputless` pane type).
- Center defaults: 420px regular, 640px for wide editors (`core.utility.code`), 480px when there
  is no input column; the side columns share the rest equally.
- Minimums: center 368px, sides 120px (280px when the column has content: the input column when a
  payload landed, the output column when a payload or loop body nodes exist).
- Resize by dragging either edge of the center column; move the center column by its top drag
  handle; double-click on any handle resets. All handles are focusable `role="separator"`
  controls: ArrowLeft/ArrowRight resize or move by 16px, Home/End jump to the bounds.
- Widths persist in `localStorage` per pane type (`dcf.graph-node-view.panelWidth_<PANE>`); they
  never persist before the host is measured (`ResizeObserver`). Below 900px the columns stack and
  the handles hide.
- Columns touch, divided by one hairline border; each column scrolls on its own. The small
  header carries the node icon, title, kind and `ngx-decaf-badge` status.

## Content and actions

- Input column: `app-graph-io-viewer` for `inputs`; `ngx-decaf-empty-state` when no run data;
  `ngx-decaf-alert` plus `Retry result fetch` when the fetch failed (`retryEvent`).
- Center: `ngx-decaf-tab` with Parameters (inline editor for member nodes, workflow-input editor
  for boundary nodes, read-only notice when the engine blocks editing), Settings (facts plus
  validation issues) and Docs (description, kind and source class). There is no Output tab.
- Output column: `app-graph-io-viewer` for `outputs` (error path keeps the viewer), the same
  empty/failed states and the loop body nodes below (`core.flow.break` derives its payload from
  the enclosing loop result).
- Footer: Pin/Unpin, Test step, Run from node, Retry from failed, Disable/Enable and Delete node,
  with the pin/debug error alerts. Inline saves, disable and delete write the canonical document
  through `GraphWorkflowDocumentStore.updateNode/removeNode`; Delete closes the store.

## Shared state

The run-view logic (payload, empty reason, retry/failed state, status pill colour/icon, loop body
nodes, meta, inline-save patch and debug inputs) lives in
`../graph-node-shared/graph-node-inspection-state.ts` and is used by both this view and
`app-graph-node-inspection`.

## Styling

- Class strings, layout constants and the tab override live in `theme.ts` (`graphNodeViewTheme`,
  `graphNodeViewTabsTheme`); every colour utility carries its `dark:` counterpart and sizes derive
  from `--dcf-control-height`. The component stylesheet only makes the host fill its container.
- Every user-facing string is a `graph.editor.node.*` locale key in
  `src/assets/i18n/en.json` and `pt.json`.

## Gotchas (do not regress)

- Widths use percentages of the measured container; normalization always keeps the total at 100
  and never drops a column below its current minimum (side minimums rise to 280px with content).
- `persistSize()` guards on `measured()`; never write widths before the container is measured.
- The move handle only renders when there is an input column.
- An in-flight resize/move drag is cleared when the open node changes (an effect on
  `dialogNodeId`), so a missed pointer release never carries over to the next node.

## Spec and stories

- [`graph-node-view.component.spec.ts`](./graph-node-view.component.spec.ts) proves the three
  columns and their widths, the trigger layout, the empty/failed/payload run states, the tabs and
  validation issues, keyboard resize/move, double-click reset, width persistence, the stacked
  layout, loop body nodes, the footer actions, the read-only notice and the `theme.ts` contract.
- [`../graph-node-shared/graph-node-inspection-state.spec.ts`](../graph-node-shared/graph-node-inspection-state.spec.ts)
  proves the shared run-view projections.
- [`graph-node-view.stories.ts`](./graph-node-view.stories.ts) covers a node never run, run data,
  pending and failed fetches, an error payload, trigger, code, boundary and loop nodes, validation
  issues and dark mode.
- Run with `npm run test:fast -- --include='diagrams/components/graph/components/graph-node-view/**/*.spec.ts' --include='diagrams/components/graph/components/graph-node-shared/**/*.spec.ts'`.
