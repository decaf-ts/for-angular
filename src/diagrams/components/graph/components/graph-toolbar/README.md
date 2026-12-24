# `app-graph-toolbar`

Floating control bar for the graph canvas: undo/redo, auto-arrange, zoom and fit, node
expand/collapse, save status menu with auto-save toggle, engine label, invalid badge,
Edit, retry-failed-node, Cancel and Run.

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
    (saveWorkflowEvent)="save()"
    (cancelWorkflowEvent)="cancel()"
    (restoreSnapshotEvent)="restore($event)"
    (arrangeWorkflowEvent)="arrange()"
    (editWorkflowEvent)="edit()"
  />
</app-graph-renderer>
```

Inputs: `workflowId` (required), `canRun`, `workflowRunnable`, `isRunning`, `invalid`,
`validationIssues`, `hasRun`. Outputs: `runWorkflowEvent`, `cancelWorkflowEvent`,
`saveWorkflowEvent`, `arrangeWorkflowEvent`, `editWorkflowEvent`, `restoreSnapshotEvent`
with a `GraphWorkflowSnapshot`.

## Behaviour contracts

- Run is disabled when `canRun` is false, a run or debug step is in flight, the graph
  is invalid, the workflow is not runnable, or the selected engine blocks running.
- Save is disabled while saving, when the graph is invalid, or when the selected engine
  blocks editing; both disabled controls explain why in their title.
- Undo/redo are disabled while auto-save is enabled; undo, redo and shortcut restores
  emit `restoreSnapshotEvent`, the host restores the document.
- The toolbar registers its workflow with `GraphHistoryService` and attaches
  `GraphKeyboardShortcutsService` on init and detaches it on destroy.

## Gotchas (do not regress)

- The toolbar only emits intents; persistence, run clients and snapshot restore live in
  the page.
- It injects `GraphHistoryService`, `GraphSaveService`, `GraphAutoSaveService`,
  `GraphKeyboardShortcutsService`, `GraphEngineCapabilityService`,
  `GraphCanvasControlService`, `GraphWorkflowDocumentStore` and
  `GraphNodeExecutionService`; provide them (and the active renderer for canvas
  controls) or zoom/expand controls stay neutral.
- Place it inside `<app-graph-renderer>` so the `graphFloatingControls` slot projects it.

## Accessibility

Buttons carry `aria-label` and title; the zoom percentage is a `role="status"` live
region; the save menu uses `aria-haspopup`, `aria-expanded` and menu roles; disabled
controls also expose `aria-disabled`. Icons are `aria-hidden`.

## Spec

`graph-toolbar.component.spec.ts`, `graph-toolbar-canvas-controls.spec.ts` and
`graph-toolbar-retry.spec.ts` beside this file.
