# HarnessWorkflowCanvas (`ngx-decaf-harness-workflow-canvas`)

Guide for LLM agents using this component. Read this before writing consumer code or touching the
component internals.

## What it is

The workflow editor canvas of the harness workspace (`src/harness-ui`, entry
`@decaf-ts/for-angular/harness-ui`). It loads the workflow list and the agent profiles, edits one
`WorkflowDocument` through the block palette, the stage, the edge editor and the block inspector,
and drives validate/save/publish/run/resume against `HarnessUiApi`. Styling comes from
`harnessWorkflowCanvasTheme` (`theme.ts`); the component implements `IDecafComponent`, carries
`@Dynamic()` and OnPush, and follows the media service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-workflow-canvas />
```

The canvas has **no component-specific inputs and no outputs**: it reads the workflow list and
agents from `HarnessUiApi` and auto-selects the workflow to edit. It carries only the shared
`IDecafComponent` surface.

| Member | Default | Contract |
| --- | --- | --- |
| `className` | `''` | Caller classes appended to the root theme slot. |
| `elementClass` | Computed | Root slot plus caller classes; bound on the rendered `<section>`. |
| `uid` | Generated | Unique instance id (`dcf-harness-workflow-canvas-*`). |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from `NgxMediaService.isDarkModeSignal()`. |

Public signals: `loading`, `error`, `message`, `workflows`, `agents`, `selected`, `doc`, `name`,
`selectedNodeId`, `addBlockKind`, `palette`, `validation`, `run`, `live`, `runs`, `runInput`,
`starting`, `cancelling`, `streaming`, `edgeFrom`, `edgeTo`, `edgeBranch`. Computeds: `mix`,
`selectedNode`, `stage`, `meta`, `liveRun`, `blocks`, `logEntries`, `status`, `isActive`,
`canCancel`, `elapsedMs`. Public methods: `ngOnInit`, `ngOnDestroy`, `select`, `reloadRuns`,
`openRun`, `formatTime`, `formatDuration`, `durationOf`, `blockTokens`, `blockCost`, `newWorkflow`,
`addBlock`, `addSelectedBlock`, `selectNodeById`, `patchBlock`, `removeBlock`, `addEdge`,
`removeEdge`, `save`, `validate`, `publish`, `runWorkflow`, `cancelRun`, `resume`.

## Auto-selection order

On load the canvas reads the route `workflowId` param, then the id remembered in local storage,
then the first saved workflow, and selects the first match through `select()`. The id is written to
`localStorage` under `decaf.harness.workflow.last` behind `try`/`catch` guards, so restricted
browsing contexts still select. Because guards run before resolvers, a lazy route cannot hand the
canvas a resolved model; the canvas reads the raw param.

## Run lifecycle

`runWorkflow()` posts `{ input, wait: false }`, seeds the live state from the returned run and opens
the SSE stream when the run is not terminal. Streamed `workflow/*` events fold into `live` through
`applyWorkflowRunEvent`; a terminal status stops the ticker and streaming and reconciles against
`workflowRun`. `cancelRun()` calls `cancelWorkflowRun` and reconciles; `resume(decision)` reopens
the stream and calls `resumeWorkflowRun`; `openRun(id)` loads a recorded run, replays its event
history and resumes streaming when the run is still active. Events for another run are ignored.

## API calls

`workflows`, `agents`, `workflow`, `createWorkflow`, `updateWorkflow`, `validateWorkflowDocument`,
`publishWorkflow`, `workflowRuns`, `workflowRun`, `workflowRunEvents`, `runWorkflow`,
`cancelWorkflowRun`, `resumeWorkflowRun` and `streamWorkflowRun`, with the request bodies the
component declares. The canvas never fetches directly; the `HarnessUiApi` token supplies the
client.

## i18n

Every rendered label resolves through `DcfTranslatePipe` under the `harness.workflow.*` namespace
(62 keys: title, badge, meta, action, field, toolbar, stage, edges, validation, run and runs).
The keys already exist in `src/lib/i18n/data/{en,pt}.json`; this component adds none.

## data-testid contract

- Static: `studio-workflows-page`, `workflow-meta`, `workflow-meta-cap`, `workflow-new`,
  `workflow-save`, `workflow-validate`, `workflow-publish`, `workflow-canvas-toolbar`,
  `workflow-add-block-kind`, `workflow-add-block`, `workflow-select-node`, `workflow-canvas-hint`,
  `workflow-stage-scroll-hint`, `workflow-add-edge`, `workflow-run-input`, `workflow-run-start`,
  `workflow-run-cancel`, `workflow-run-live`, `workflow-runs`, `workflow-runs-reload`,
  `workflow-runs-empty`, `workflow-run-detail`, `workflow-run-id`, `workflow-run-status`,
  `workflow-run-elapsed`, `workflow-run-total`, `workflow-run-pending`, `workflow-run-error`,
  `workflow-run-blocks`, `workflow-run-logs`, `workflow-mix`, `workflow-name-input`,
  `workflow-alert`, `workflow-status`, `workflow-validation`, `workflow-stage-scroll`,
  `workflow-edges`, `workflow-remove-edge`, `workflow-node-selected`.
- Dynamic: `workflow-run-<id>`, `workflow-run-resume-<option>`, `workflow-block-<nodeId>`,
  `workflow-log-entry-<seq>`, `workflow-log-<nodeId>`, `workflow-log-output-<nodeId>`,
  `workflow-log-error-<nodeId>`, `workflow-node-<id>`, `workflow-chip-<id>`,
  `workflow-edge-<index>`.

Query node cards with `li[data-testid^="workflow-node-"]`: the selected badge carries
`data-testid="workflow-node-selected"`, so a bare `[data-testid^="workflow-node-"]` also matches it.

## Gotchas

- **Do not regress the stage accessibility contract.** The stage region keeps `role="region"` and
  `tabindex="0"`; nodes are `li[role="button"]` with `aria-pressed` and Enter/Space activation; the
  node list is `role="presentation"` (interactive `li` children would fail axe
  `aria-required-children` under `role="list"`); the error paragraph is `role="alert"`, the live
  indicator `role="status"`, the gate `role="group"` and the page `aria-busy`.
- **The document is cloned before editing** (`clone()`), so palette, inspector and edge edits never
  mutate the selected workflow row in place.
- **An empty branch omits `branch`** from the appended edge; `removeBlock` also removes every edge
  that referenced the removed node.
- **`state[data-status]`, `node[data-tone]` and the log-entry `data-event` attributes are now
  style-only markers** — the colours come from the keyed `theme.ts` records selected in the
  template, not from `.scss` attribute rules.
- **The `.scss` holds only the `:host` layout block**; there is no component class rule, media
  query or keyframes. The pulse is `animate-pulse` and the narrow layout comes from `md:` grid
  utilities.

## Spec and gates

Scoped run:

```bash
npm run test:fast -- --include='**/harness-workflow-canvas*.spec.ts' --include='**/workflow/i18n.spec.ts'
```

The spec (`harness-workflow-canvas.component.spec.ts`) proves the auto-selection guards, the
toolbar/palette node gestures, the document mutations, validation, save/publish, the run lifecycle,
the history replay, every theme slot and record entry through the DOM, and the dark palette
reaction.
