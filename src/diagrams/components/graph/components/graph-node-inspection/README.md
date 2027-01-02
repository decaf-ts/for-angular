# `ngx-decaf-graph-node-inspection`

Node inspector rendered inside the graph renderer's right-hand dock. It shows the node driven by
the shared `graphInspection` store: header with the node icon, title, source class/kind and dock
actions, then the `Parameters`, `Settings`, `Output` and `Docs` tabs; the status pill and the
Pin, debug and disable/delete actions live in the footer. Member nodes
edit through `ngx-decaf-graph-node-inline-editor`; workflow boundary nodes edit the renderer's
workflow-input form through `ngx-decaf-graph-workflow-input-editor`; run panes render through
`ngx-decaf-graph-io-viewer`. Built on the kit standard: `ngx-decaf-card`, `ngx-decaf-badge`,
`ngx-decaf-alert`, `ngx-decaf-empty-state`, `ngx-decaf-button`, `ngx-decaf-tab` and
`ngx-decaf-icon`, with the Tailwind class map in `theme.ts` and no component stylesheet.

## Consumer API

Mounted by `ngx-decaf-graph-renderer` inside its inspector dock when `graphInspection.openNodeId()` is
set; consumers normally do not place it themselves.

```html
<ngx-decaf-graph-node-inspection
  [runState]="runResultState()"
  [validationIssues]="validationIssues()"
  [workflowInputForm]="workflowInputForm()"
  [workflowInputFields]="workflowInputFields()"
  [dockExpanded]="dockExpanded()"
  (retryEvent)="retryRunResultEvent.emit()"
  (expandEvent)="toggleDockExpand()"
/>
```

Inputs: `runState` (`'idle' | 'pending' | 'ready' | 'failed'`, default `'idle'`),
`validationIssues` (`GraphRunValidationIssue[]`), `workflowInputForm` (`FormGroup | null`),
`workflowInputFields` (`WorkflowInputFieldDefinition[]`) and `dockExpanded` (`boolean`).
Outputs: `retryEvent` (re-fetch the failed run result) and `expandEvent` (toggle the dock's
expanded width).

Injects `NgDiagramModelService`, `GraphTranslateService`, `GraphEngineCapabilityService`,
`GraphNodeExecutionService` and `GraphNodePinningService`, plus optional
`GraphWorkflowDocumentStore` and `GraphNodeCatalogService`.

## Behaviour contracts

- The open node comes only from the shared `graphInspection` store (`openNodeId`/`openPayload`);
  `close()` resets the tab override and nested-node expansion and calls `store.close()`.
- Tabs are ordered Parameters, Settings, Output, Docs. With a run payload the default tab is
  Output; without one it is Parameters. An explicit tab choice overrides the default.
- Parameters renders the inline editor for member nodes and the workflow-input editor for
  boundary nodes (input boundaries editable, output boundaries read-only). When the engine
  cannot update workflows (`canUpdateWorkflow` false) a read-only notice replaces the editor.
- `ngx-decaf-graph-node-inline-editor` accepts `flat` (default `false`): the node details dialog passes
  `true` for a compact Save/Cancel row without the repeated node title and passes the flat
  variant on to `ngx-decaf-graph-port-field`; this dock keeps the default look. Its
  `codeEditorHeight` / `codeEditorMinHeight` inputs pass CSS heights down to the port fields' code
  editors: the node dialog passes 320px, the dock leaves them empty for the 160px default.
- `ngx-decaf-graph-node-inline-editor` renders each manifest property once: a manifest parameter whose id
  matches a rendered input port appears only as the port field (code editor, port conversion,
  value/expression modes); the `Parameters` section lists only parameters without a port field.
  The hidden parameter copy of a shared id is never committed: a port edit writes both
  `inputBindings[id]` and `parameters[id]` (literal keeps the configured JSON type, expression
  writes the binding plus its `GraphValueTemplate`, template writes the template and drops any
  stale binding), and a stale copy is overwritten. Emptying a literal port writes an explicit
  empty literal binding `{ mode: 'literal', value: '' }` and marks `parameters[id]` with the
  `null` delete sentinel that `node.update` removes, so the cleared value stays empty on reopen
  and the executor never reads the old value; required-input validation still sees a binding and
  the port default is not applied. A port with no stored source is left unset. Initialisation
  shows the value the executor reads: a literal/expression binding wins over a persisted template
  or plain parameter copy, which are the fallbacks when no binding exists. The code node's
  `metadata.defaultCode` prefill applies only when the instance carries neither a binding nor a
  parameter copy for `code`. Opening and saving without edits keeps the stored value and aligns
  both surfaces of a shared id. Do not restore the parameter pass over port-matched ids: it
  overwrites the visible port edit with a hidden stale copy.
  Module: `graph-node-inline-editor.component.ts` (`configurableParameterDefs`, `save`, `seed`).
- Settings lists the node facts and the run's structured validation issues. Docs shows the node
  description (node data, then catalogue manifest) plus kind and source class.
- Output renders the run inputs and outputs through `ngx-decaf-graph-io-viewer` when a payload exists
  (the error path keeps the outputs viewer without a download identity). A node with run state
  but no payload renders explicit pending/failed/empty copy; a failed fetch shows the
  `Retry result fetch` button emitting `retryEvent`. The panel never renders nothing.
- A loop node also lists its body nodes under Output. Each nested node expands to its own run
  payload; a `core.flow.break` node without a direct payload derives one from the enclosing
  loop's run result (`broken: true`, value = last collected result).
- The status pill folds the node state onto `idle | running | success | error | skipped |
  pinned` (canonical pin state fills in when the node has not run) and pairs a Tabler icon with
  the label so status never relies on colour alone.
- Pin/Unpin shows only for a member node with a run payload when the engine allows pinning
  (`canPinNodes`). It calls `GraphNodePinningService.pin/unpin(runId, nodeId)` against the run
  that produced the data, disables while a request is in flight and renders a failure in the
  alert slot. A user pin/unpin override wins over the run-state `pinned` fallback.
- Footer debug actions (Test step, Run from node, Retry from failed) show for member nodes when
  the engine allows testing steps. Retry from failed keys off the payload state, not the run
  state. They call `GraphNodeExecutionService.testStep/runFromNode/retryFromFailed` with the
  workflow-input values (form plus fields, else the document input defaults) and switch to the
  Output tab on a result.
- Disable/Delete write through `GraphWorkflowDocumentStore.updateNode/removeNode`; Delete closes
  the panel. Inline saves write `inputBindings`, `parameters`, `disabled` and `metadata` through
  `updateNode`, never a component-local copy.

## Styling

- Class strings live in `theme.ts` (`graphNodeInspectionTheme`, `graphNodeInspectionTabsTheme`):
  header, tabs host, pane, facts, issues, nested-node slots, footer and `iconSize`. Every colour
  utility carries its `dark:` counterpart; sizes derive from `--dcf-control-height`.
- No component stylesheet.

## Gotchas (do not regress)

- There is no `theme` input / `resolvedTheme()` override surface yet (protected `theme` class map
  only). The public override surface is the open part of TICKET-29-12-2026-03; do not add one
  without the owner's decision.
- `Retry from failed` keys off the payload `state === 'failed'`, not `runState`.
- A boundary node never exposes Delete, Disable, debug actions or Pin; output boundary values
  are read-only.
- Workflow store write failures are logged with `console.warn` and never thrown into the view.

## Accessibility

Header and footer actions are kit buttons with `aria-label` or visible text; the status badge
pairs icon and text. Action and status labels resolve through the locale service
(`graph.editor.node.*`), while the expand/close inspector labels, tab titles, Settings/Docs copy
and empty states are English literals today; icons are `aria-hidden` (kit icon default).

## Spec and story

`graph-node-inspection.stories.ts` beside this file: `memberWithRunPayload`,
`memberWithoutPayload`, `memberFailedRun`, `memberFailedNode`, `boundaryInput`, `boundaryOutput`,
`memberIdle`, `memberRunningBadge`, `memberBlockedBadge`, `memberSkippedBadge`,
`memberPendingNoPayload` and `memberReadyNoPayload`. Also
`graph-node-inline-editor.stories.ts`, `graph-node-pin.stories.ts`,
`graph-node-run-from-node.stories.ts`, `graph-node-inspection-status.stories.ts` and
`graph-workflow-input-editor.stories.ts`.

Specs beside this file: `graph-node-inspection.component.spec.ts`,
`graph-node-inspection.pin.spec.ts`, `graph-node-inspection-readonly.spec.ts`,
`graph-node-inspection.status.spec.ts`, `graph-node-run-from-node.spec.ts`,
`graph-node-inline-editor.component.spec.ts` and `graph-node-pinning.service.spec.ts`. Run with
`npm run test:fast -- --include='diagrams/components/graph/components/graph-node-inspection/**/*.spec.ts'`.

- Debug footer actions (`graph-node-inspection__debug-run`) carry the touch-target floor (`max-[640px]:min-h/min-w-(--gx-touch-target)` and `pointer-coarse:`) so the kit `small` size stays at least 42px on narrow/touch viewports.
