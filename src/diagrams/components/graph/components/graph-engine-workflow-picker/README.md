# `ngx-decaf-graph-engine-workflow-picker`

Modal picker over the served engine capability manifest: lists engines, lists the
selected engine's workflows and emits the picked workflow with its canonical document.

## Consumer API

```html
<ngx-decaf-graph-engine-workflow-picker
  [open]="pickerOpen()"
  (workflowSelectedEvent)="loadWorkflow($event)"
  (dismissEvent)="pickerOpen.set(false)"
/>
```

Inputs: `open` (default `false`). Outputs: `workflowSelectedEvent`
(`GraphEngineWorkflowSelection`), `dismissEvent` (void). Script methods:
`openAndLoad()`, `onEngineChange(event)`, `onWorkflowRun(workflow)`, `onDismiss()`.

## Behaviour contracts

- `open` only shows the dialog; the host calls `openAndLoad()` to load the manifest and
  the selected engine's workflow list through `GraphEngineCapabilityService`.
- A row's Run button is disabled when the engine cannot run workflows or the row is
  marked non-runnable; the label key explains which block applies.
- Selecting a runnable workflow resolves its document and emits
  `workflowSelectedEvent`; the component owns no document state and does not close
  itself.
- Load failures surface the capability failure message in a `role="alert"` paragraph.

## Gotchas (do not regress)

- Quote the injection requirement: it injects `GraphEngineCapabilityService`, so the
  engine capability source must be provided.
- Copy is translated through `graph.engines.picker.*` keys, not hardcoded.

## Accessibility

The dialog is `role="dialog"` with `aria-modal="true"` and a translated `aria-label`;
the close button is labelled; the engine select has a `<label>`; the failure paragraph
is `role="alert"`; Run buttons carry `aria-disabled`, `aria-label` and title. Focus
management is not built in.

## Spec

`graph-engine-workflow-picker.component.spec.ts` beside this file.
