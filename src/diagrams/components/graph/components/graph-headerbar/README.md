# `ngx-decaf-graph-headerbar`

Graph page header bar: project chip, editable workflow name, tags, Editor/Executions/
Evaluations tabs and an actions menu (Import JSON, Export JSON, Start from template,
Duplicate workflow, Workflow settings) rendered with the kit `ngx-decaf-context-menu` on the
"..." trigger, plus the version-history control when the selected engine advertises
versioning.

## Consumer API

```html
<ngx-decaf-graph-headerbar
  [projectName]="'Personal'"
  [workflowName]="name()"
  (documentImportedEvent)="onImported($event)"
  (documentExportedEvent)="onExported($event)"
  (templatesRequestedEvent)="onTemplates()"
  (versionHistoryRequestedEvent)="openHistory()"
/>
```

Inputs: `projectName` (default `'Personal'`), `workflowName` (default `'My workflow 2'`).
Outputs: `documentImportedEvent` (`GraphWorkflowDocument`), `documentExportedEvent`
(`{ filename, json }`), `templatesRequestedEvent`, `versionHistoryRequestedEvent`.

## Behaviour contracts

- Import reads the chosen file through `GraphWorkflowTransferService.importFile`: a
  canonical document loads directly, any other JSON falls back to the n8n mapper, and a
  validation failure is shown in the alert line.
- Export serialises the current document store document, downloads it and emits
  `documentExportedEvent`; the Export action is disabled with no document.
- Start from template opens the embedded `ngx-decaf-graph-templates-gallery`;
  selecting a template applies it through the transfer service and emits
  `documentImportedEvent`.
- The header tabs only change the local `activeTab` signal and emit nothing.
- The version-history button renders only when `GraphEngineCapabilityService`
  advertises versioning.

## Gotchas (do not regress)

- The gallery is embedded here; `templatesRequestedEvent` is the notification for hosts
  that also want to react, not a request to open it yourself.
- The actions menu is `ngx-decaf-context-menu` (caller `open` path anchored to the trigger);
  its rows are data (`actionMenuItems()`) and Export is disabled with no document. Outside
  clicks close it (through the menu `closeEvent` and the headerbar document listener), cancel
  tag editing and cancel the name edit.
- Requires `GraphWorkflowDocumentStore`, `GraphWorkflowTransferService`,
  `GraphEngineCapabilityService` and `GraphTranslateService`.

## Accessibility

Buttons carry `aria-label`s; the actions trigger also carries `aria-haspopup="menu"`,
`aria-controls` and `aria-expanded`; the name and tag inputs are labelled and accept Enter and
Escape; the hidden file input is `tabindex="-1"` and `aria-hidden`; transfer errors render
as `role="alert"`. The header tabs are plain buttons without `role="tab"` or
`aria-selected`, so a host using them for navigation must supply the tab semantics.

## Spec

`graph-headerbar.component.spec.ts` and `graph-headerbar.transfer.spec.ts` beside this
file.
