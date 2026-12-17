# Entry component contract port — harness-ui slice: workflow canvas

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap row 81 of the shared `entry-component-contract-port` inventory, the
`HarnessWorkflowCanvas` (`ngx-decaf-harness-workflow-canvas`, added 2026-12-09 in `f5e824eb`):

- 2261 lines at `src/harness-ui/workflow/harness-workflow-canvas.component.ts`; `LAST_WORKFLOW_KEY`
  at line 30, imports at 1-56, selector at 60, `OnPush` at 62, imports list at 73, `host` class
  metadata at 74, inline template at 75-685 (611 lines), inline styles at 687-1420 (733 lines),
  class at 1423-2261 and the `clone` helper after it.
- No inputs and no outputs; 54 public members: 20 public signals (`loading`, `error`, `message`,
  `workflows`, `agents`, `selected`, `doc`, `name`, `selectedNodeId`, `addBlockKind`, `palette`,
  `validation`, `run`, `live`, `runs`, `runInput`, `starting`, `cancelling`, `streaming`,
  `edgeFrom`, `edgeTo`, `edgeBranch`), 12 computeds (`mix`, `selectedNode`, `stage`, `meta`,
  `liveRun`, `blocks`, `logEntries`, `status`, `isActive`, `canCancel`, `elapsedMs`), the public
  methods `ngOnInit`, `ngOnDestroy`, `select`, `reloadRuns`, `openRun`, `formatTime`,
  `formatDuration`, `durationOf`, `blockTokens`, `blockCost`, `newWorkflow`, `addBlock`,
  `addSelectedBlock`, `selectNodeById`, `patchBlock`, `removeBlock`, `addEdge`, `removeEdge`,
  `save`, `validate`, `publish`, `runWorkflow`, `cancelRun`, `resume`, and the private helpers
  `loadWorkflows`, `loadAgents`, `readLastWorkflowId`, `rememberWorkflow`, `loadRuns`,
  `loadRunEvents`, `beginLive`, `onRunEvent`, `reconcileRun`, `startTicking`, `stopTicking`,
  `stopStream` and `capValue`.
- 62 rendered `harness.workflow.*` translation keys; 30 static data-testids plus 7 dynamic testid
  expressions today; 87 BEM selectors in the stylesheet; off-palette hex
  (`#06b6d4`, `#15803d`, `#166534`, `#16a34a`, `#2563eb`, `#6b7280`, `#b91c1c`, `#1d4ed8`,
  `#92400e`, `#f59e0b`, `#fef3c7`, `#dbeafe`, `#dcfce7`, `#fee2e2`, `#991b1b`, `#8b5cf6`,
  `#f3f4f6`, `#4b5563`, `#22c55e`, `#fff`) and `--dcf-alias-*`/`color-mix`/Canvas/Highlight
  fallbacks; media queries and a local `@keyframes` pulse in the component stylesheet.
- Its spec (`harness-workflow-canvas.component.spec.ts`, 992 lines, 33 tests) reads the component
  source file from disk to assert the `:host` and `.harness-workflow__stagescroll` rules and to
  find template markers, and selects `.harness-workflow__*` classes throughout; the app page
  spec (`workflow-canvas.page.spec.ts`) and the canvas story plays select the same classes; the
  `workflow/i18n.spec.ts` mounts the canvas through the entry barrel.
- It meets none of the component contract: no external template or stylesheet, no `theme.ts`, no
  component `README.md`, no `@Dynamic()`, no `IDecafComponent`, host class metadata, and a styling
  source that cannot be themed through the class-slot contract or follow the media service's dark
  palette.

Row 80 (`HarnessBlockPalette`, 142 lines) is the other next pending row and stays outside this
spec: the canvas is 2261 lines, twice the program's largest delivered component (1144 lines), and
the program rules give a very large component a spec of its own. The palette keeps its flat file
and its inline styling, and the canvas keeps hosting it by tag, importing it from the parent path
after the move; a later spec ports it.

When this ships, the workflow editor screen lives in its own folder with the six contract
artifacts, its look comes from component `theme.ts` slots with palette-only Tailwind classes in
light and dark, it registers through the decaf registry and reacts to the dark palette like the
rest of the library, its own spec, story and app page spec select a stable testid hook surface,
and its README documents the API, the behavior rules and the gotchas.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in the
eleven harness-ui slices delivered or in flight before this one
(`workspaces/harness-file-preview/`, `chat/harness-rewind-confirm/`, `chat/session-activities/`,
`providers/harness-provider-manager/`, `memory/harness-memory-skills/` +
`recovery/harness-recoverable-group/`, `recovery/harness-recovery-card/` +
`gen-ui/components/genui-visual/`, `chat/harness-decisions/` + `chat/harness-plan-table/`,
`projects/harness-scoped-credentials/` + `projects/harness-scoped-integrations/`,
`projects/harness-workspace-picker/`, and the planned `studio/harness-agent-editor/` +
`studio/harness-agent-library/` + `workflow/harness-block-inspector/`): external template and
styles, `theme.ts` class slots, `IDecafComponent`, `@Dynamic()`, README and the canonical story
with the closing `Dark mode` story. No new abstraction is introduced. The rules that change an
outcome stay in the component class: the load/auto-select order, the mix/meta/cap derivations, the
document mutations (add, patch, remove, edges), the save/validate/publish requests, the run
lifecycle (start, stream fold, cancel, resume, reconcile, ticker) and the localStorage guards.

1. `HarnessWorkflowCanvas` (exists) renders through
   `harness-workflow-canvas.component.html` (new), which binds the class slots of
   `harness-workflow-canvas/theme.ts` (new) and the `elementClass()` root string.
2. `harness-workflow-canvas.component.scss` (new) holds only the current `:host` layout block.
3. `src/harness-ui/public-api.ts` (exists) re-exports the class from the new folder path; the demo
   page `WorkflowCanvasPage` (exists) imports it from the folder path.
4. The palette (exists, flat; row 80 deferred) is imported from the parent path; the inspector
   (exists; rows 78-79 owns its folder move) is imported from the parent-relative location the
   tree carries at implementation time.
5. out: the same selector, no inputs or outputs, every signal, computed and public/private method,
   the same `HarnessUiApi` calls and payloads, the 30 existing static testids and 7 dynamic testid
   expressions, the additive canvas testids of criterion 6, every role, aria attribute, i18n key
   and the `decaf.harness.workflow.last` localStorage key.

```mermaid
flowchart LR
    A["HarnessWorkflowCanvas (exists)"] --> B["harness-workflow-canvas.component.html (new)"]
    B --> C["harness-workflow-canvas/theme.ts (new)"]
    A --> D["harness-workflow-canvas.component.scss (new)"]
    A --> E["HarnessUiApi (exists)"]
    A --> F["HarnessBlockPalette (exists, flat; row 80 deferred)"]
    A --> G["HarnessBlockInspector (exists; rows 78-79 owns its path)"]
    H["src/harness-ui/public-api.ts (exists)"] --> A
    I["src/app/pages/harness/workflow-canvas/WorkflowCanvasPage (exists)"] --> A
    J["harness-workflow-canvas.component.spec.ts (exists)"] --> A
    K["src/stories/harness-ui/harness-workflow-canvas.stories.ts (exists)"] --> A
    L["src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts (exists)"] --> A
    M["src/harness-ui/workflow/i18n.spec.ts (exists)"] --> A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - the selector, the signals, computeds, public and private methods, the rendered DOM structure, the roles, the aria attributes and the `HarnessUiApi` calls keep their names, types and payloads; only the file locations, the styling source and the hook surface change |
| stored data | nothing to migrate - the canvas persists nothing; it keeps the `decaf.harness.workflow.last` localStorage id with the same read and write guards, and the API types in `src/harness-ui/api/types.ts` are untouched |
| readers | `src/harness-ui/public-api.ts` re-exports the same class from the folder path; `WorkflowCanvasPage` imports it from the folder path; the moved spec, the canvas story plays and the app page spec select the new testids; `workflow/i18n.spec.ts` keeps importing through the entry barrel |

Data: none - the port changes no stored or fetched shape; the canvas issues the same
`workflows`/`agents`/`workflow`/`createWorkflow`/`updateWorkflow`/`validateWorkflowDocument`/
`publishWorkflow`/`workflowRuns`/`workflowRun`/`workflowRunEvents`/`runWorkflow`/
`cancelWorkflowRun`/`resumeWorkflowRun`/`streamWorkflowRun` requests with the same bodies.

## Surface

None consumed outside - no route, service, fetch or persisted shape is added; the selector
`ngx-decaf-harness-workflow-canvas`, the absence of inputs and outputs, the exported class and the
62 `harness.workflow.*` translation keys keep their names and types. The only public-contract
detail that moves is the module path of the class, which the entry re-exports unchanged and the
demo page updates in the same slice. The canvas additionally gains a stable `workflow-*` testid
hook surface for the selectors its own spec, story and app page spec used to find by BEM class.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts`
pattern, `@Dynamic()`, `IDecafComponent` and the secondary entry already exist in the repository.

## Slices

Two slices, each independently verifiable and committed separately.

1. **S1 - canvas contract.** Move the flat component and its spec into
   `src/harness-ui/workflow/harness-workflow-canvas/`; create the external template, the host
   `.scss` (the current `:host` block only) and `theme.ts`; bind every class through the theme and
   the root through `elementClass()`; delete every `--dcf-alias-*` fallback, `color-mix` literal,
   Canvas/Highlight keyword and off-palette hex; move the responsive rule to `md:` utilities, the
   pulse to an existing Tailwind animation utility and the disabled cursors into the slots; add
   `@Dynamic()`, `IDecafComponent` and the dark-palette effect; add the additive `workflow-*`
   testids and keep every existing testid, role, aria attribute and translation key; write the
   component README; update the spec (folder path, source/template/style constants, selector
   re-points, theme-contract and dark-mode tests); update `public-api.ts`, the demo page import,
   the palette import path, the inspector import path (parent-relative, in whichever state rows
   78-79 leaves it) and the app page spec selectors. Verification: the scoped lib run, the app
   run, the two typechecks and the contract gate.
2. **S2 - stories, entry README, evidence, roadmap and gates.** Re-point the canvas story plays at
   the new testids, keep every story export and the module JSDoc characteristics, update the entry
   README additively, fill the evidence index with the real gate output, keep the shared roadmap
   state current, and run every gate. Verification: all `checks.md` proofs green at the reviewed
   HEAD.

**Sequence at the shared files.** S1 and S2 are sequential because both edit
`src/harness-ui/README.md` (S2 adds the one prose statement; S1 creates the component README in the
new folder) and the story plays (S1 moves the component the plays select; S2 re-points them). The
shared files are also touched by the sibling slices in flight: row 13 (workspace picker) is being
implemented now, and rows 76-79 have their specs written. Every edit here is additive on this
spec's own lines - replace only the canvas export line in `public-api.ts`, add only the canvas
name in the entry README, and never reword, reorder or revert another slice's line. If a sibling's
change is present, it stays.

Two cross-spec edges are explicit. First, rows 78-79 (`in spec
entry-component-contract-port-harness-test-bench-inspector`) own the inspector folder move and
re-point the inspector selectors in the canvas component, the canvas spec, the canvas story and
the app page spec; this spec preserves those lines exactly as found and only changes the inspector
import to the parent-relative form (`../harness-block-inspector.component` while the inspector is
flat, `../harness-block-inspector/harness-block-inspector.component` after that slice lands). If
this spec lands first, that slice applies its re-point to the moved files. Second, row 80
(`HarnessBlockPalette`) stays flat and untouched: the canvas keeps hosting it by tag and imports
it from `../harness-block-palette.component` after the move; no palette file, story or spec is
edited here.

## Criteria

### S1: HarnessWorkflowCanvas (P1)

The workflow canvas reaches the contract layout, styling source and registration contract without
changing its behavior, and its consumers select stable hooks.

**Acceptance Criteria**

1. The system SHALL place `HarnessWorkflowCanvas` in
   `src/harness-ui/workflow/harness-workflow-canvas/` with
   `harness-workflow-canvas.component.ts`, `harness-workflow-canvas.component.html`,
   `harness-workflow-canvas.component.scss`, `theme.ts`,
   `harness-workflow-canvas.component.spec.ts` and `README.md`; the flat
   `src/harness-ui/workflow/harness-workflow-canvas.component.{ts,spec.ts}` SHALL be gone and
   `src/harness-ui/public-api.ts` SHALL export `HarnessWorkflowCanvas` from
   `./workflow/harness-workflow-canvas/harness-workflow-canvas.component`.
2. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
   `template:` or `styles:` property and no `host` metadata; the `.scss` SHALL hold only the
   current `:host` layout block (display, flex basis, width, height, max-height, min-height,
   overflow and overscroll) and no component class rule, media query or keyframes block.
3. The component SHALL keep its public contract: selector `ngx-decaf-harness-workflow-canvas`; no
   inputs and no outputs; the 20 public signals, 12 computeds, 24 public methods and the internal
   helpers of the Problem section, with their names, types and behavior; the kept `OnPush`
   strategy (already declared, never added or removed by this port); and the `clone` helper; the
   33 existing behavior tests SHALL stay and drive the canvas through the rendered DOM and the
   fake API.
4. The `theme.ts` module SHALL expose `IHarnessWorkflowCanvasTheme` and
   `harnessWorkflowCanvasTheme` (`as const satisfies`) with the 82 scalar slots (`root`, `header`,
   `heading`, `title`, `mix`, `counts`, `meta`, `actions`, `button`, `buttonPrimary`,
   `buttonDanger`, `alert`, `status`, `list`, `chip`, `chipActive`, `chipMeta`, `body`, `canvas`,
   `field`, `input`, `toolbar`, `toolbarField`, `toolbarHint`, `canvasframe`, `stagescroll`,
   `stage`, `wires`, `wireLabel`, `nodes`, `node`, `nodeActive`, `nodeHeld`, `nodeHead`,
   `nodeKind`, `nodeSelected`, `nodeGate`, `nodeLabel`, `nodeIo`, `port`, `portIn`, `portOut`,
   `legend`, `swatch`, `stageHint`, `edges`, `edgeForm`, `edgeList`, `edge`, `subtitle`, `link`,
   `linkNeutral`, `run`, `runForm`, `live`, `liveDot`, `runs`, `runsHead`, `hint`, `runList`,
   `runChip`, `runChipActive`, `runChipId`, `runChipStatus`, `runChipCost`, `empty`, `runResult`,
   `runHead`, `runSummary`, `runId`, `runTime`, `gate`, `costs`, `costsRowActive`, `logs`,
   `logList`, `logEntry`, `logHead`, `logEvent`, `logLine`, `logLineError`, `log`) and the eight
   keyed records `badge` (`deterministic`, `mixed`, `llm`), `wire` (`default`, `true`, `false`),
   `nodeTone` (`control`, `llm`, `agent`, `human`, `deterministic`), `swatchTone` (`llm`, `agent`,
   `human`, `deterministic`, `branch`), `nodeStatus` and `state` (each `pending`, `running`,
   `awaiting_human`, `succeeded`, `failed`, `blocked`, `cancelled`), `validation` (`valid`,
   `invalid`) and `logEntryEvent` (`run-end`, `cancel`); modifier slots SHALL repeat the base
   classes they compose; the component SHALL expose
   `protected readonly theme: IHarnessWorkflowCanvasTheme = harnessWorkflowCanvasTheme`; the
   component spec SHALL walk every scalar slot and every record entry through the rendered DOM,
   reading each class string from the theme constant and never hardcoding it.
5. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values,
   zero `color-mix` literals, zero Canvas/Highlight/functional colour keywords other than
   white/black alpha and zero relative `src/lib` imports; every colour SHALL be a Tailwind palette
   utility with its `dark:` counterpart in the same class string, the `--dcf-alias-*` fallbacks
   SHALL be gone, white text SHALL be `text-white`/`bg-white`, the muted pairing SHALL be
   `text-gray-500 dark:text-gray-400`, the `@media (max-width: 768px)` body rule SHALL become
   `md:` grid utilities, the pulse SHALL use an existing Tailwind animation utility (no local
   `@keyframes` and no per-component reduced-motion guard), and disabled controls SHALL carry
   `disabled:cursor-not-allowed` in their slots.
6. The template SHALL keep the 30 existing data-testids (`studio-workflows-page`, `workflow-meta`,
   `workflow-meta-cap`, `workflow-new`, `workflow-save`, `workflow-validate`, `workflow-publish`,
   `workflow-canvas-toolbar`, `workflow-add-block-kind`, `workflow-add-block`,
   `workflow-select-node`, `workflow-canvas-hint`, `workflow-stage-scroll-hint`,
   `workflow-add-edge`, `workflow-run-input`, `workflow-run-start`, `workflow-run-cancel`,
   `workflow-run-live`, `workflow-runs`, `workflow-runs-reload`, `workflow-runs-empty`,
   `workflow-run-detail`, `workflow-run-id`, `workflow-run-status`, `workflow-run-elapsed`,
   `workflow-run-total`, `workflow-run-pending`, `workflow-run-error`, `workflow-run-blocks`,
   `workflow-run-logs`) and the 7 dynamic expressions (`workflow-run-<id>`,
   `workflow-run-resume-<option>`, `workflow-block-<nodeId>`, `workflow-log-entry-<seq>`,
   `workflow-log-<nodeId>`, `workflow-log-output-<nodeId>`, `workflow-log-error-<nodeId>`), and
   SHALL add the stable hooks `workflow-mix`, `workflow-name-input`, `workflow-alert`,
   `workflow-status`, `workflow-validation`, `workflow-stage-scroll`, `workflow-edges`,
   `workflow-remove-edge`, `workflow-node-selected` plus the dynamic `workflow-node-<id>`,
   `workflow-chip-<id>` and `workflow-edge-<index>`; the stage region SHALL keep `role="region"`
   and `tabindex="0"`, the live indicator `role="status"`, the gate `role="group"`, the error
   paragraph `role="alert"`, the nodes `aria-pressed`, the page `aria-busy`, the translated
   `aria-label` bindings, the `<svg>` `aria-hidden`/`focusable="false"`, the table semantics and
   all 62 `harness.workflow.*` keys of the Problem section.
7. The component SHALL preserve every behavior: the route/last-used/first auto-selection and its
   localStorage guards, the header node/gate/cap meta and the mix badge, the toolbar add and
   select, the palette-driven add, the click/Enter/Space node selection, the patch and remove
   document mutations, the edge add/remove, the validation result rendering, the create/update
   save, the publish with revision and short hash, the run start (`wait:false`), the stream fold
   and ticker, the cancel, the human-gate resume, the reconcile, the history replay and the
   formatters; the 33 behavior tests SHALL pass.
8. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-harness-workflow-canvas-<generated value>`, a `locale` model, a
   `refreshing` model, an `enableDarkMode` input defaulting to `true`, and an `elementClass`
   computed joining the root slot with caller classes; the component SHALL carry `@Dynamic()` and
   SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()`
   inside `untracked`.
9. The component README SHALL document what it is, the consumer API (selector, no inputs/outputs,
   the signals, computeds and public methods), the auto-selection order, the run lifecycle, the
   `HarnessUiApi` calls, the localStorage key, the `harness.workflow.*` i18n keys, the data-testid
   contract (static, dynamic and additive), the gotchas and the scoped spec command.
10. The system SHALL update every in-repo importer of `HarnessWorkflowCanvas` to the new folder:
    `src/harness-ui/public-api.ts` and
    `src/app/pages/harness/workflow-canvas/workflow-canvas.page.ts`; no file SHALL import the flat
    `harness-workflow-canvas.component` path; the canvas SHALL import the flat palette from
    `../harness-block-palette.component` and the inspector from its parent-relative location
    (`../harness-block-inspector.component` while flat, or
    `../harness-block-inspector/harness-block-inspector.component` after rows 78-79 land).
11. The moved component spec SHALL import its helpers from `../../testing/harness-ui-testing` and
    its types from `../../api/`, SHALL read the `:host` rules from the moved
    `harness-workflow-canvas.component.scss`, the template markers from the moved
    `harness-workflow-canvas.component.html` and the stage-scroll overflow expectations from the
    theme's `stagescroll` slot, SHALL select the new testids instead of `.harness-workflow__*`,
    and SHALL add the theme-contract and dark-mode tests (media-service stub) to the 33 behavior
    tests.
12. The app page spec SHALL select the new testids instead of its six old canvas selectors:
    `[data-testid^="workflow-node-"]` for `.harness-workflow__node`,
    `[data-testid="workflow-stage-scroll"]` for `.harness-workflow__stagescroll`,
    `[data-testid="workflow-status"]` for `.harness-workflow__status`,
    `[data-testid="workflow-validation"]` for `.harness-workflow__validation`,
    `[data-testid="workflow-name-input"]` for `.harness-workflow__input[type="text"]` and a
    `workflow-chip-<id>` hook for `.harness-workflow__chip--active`; no file in `src/harness-ui`,
    `src/stories/harness-ui` or `src/app/pages/harness/workflow-canvas` SHALL select a
    `.harness-workflow__*` class after this slice; the inspector selector lines those files carry
    SHALL stay exactly as the tree has them (owned by rows 78-79).
13. The palette and the board page SHALL stay outside this spec: the flat
    `src/harness-ui/workflow/harness-block-palette.component.ts` SHALL remain and no
    `harness-block-palette/` folder SHALL be created; roadmap rows 80 and 82 SHALL stay `pending`.

### S2: Stories, entry README, evidence, roadmap and gates (P1)

The canvas is proven by the contract gate, the deterministic specs and the recorded gate
commands, with the shared prose files and the series guide kept current.

14. The canvas story SHALL keep every current export - Default, Select node, Add block, Canvas
    scroll, Last used workflow, Save, Publish, Recorded run, Run, Validation valid, Validation
    invalid, Loading, Error, Empty, Dark mode - each SHALL keep the in-canvas toggle where it has
    one and the closing `Dark mode` entry, the module JSDoc SHALL keep enumerating the story
    characteristics, the story spec SHALL pass unchanged, and every play SHALL select the new
    testids (`workflow-node-*`, `workflow-stage-scroll`, `workflow-status`, `workflow-validation`,
    `workflow-name-input`) instead of `.harness-workflow__*`.
15. The entry `src/harness-ui/README.md` SHALL name `HarnessWorkflowCanvas` among the components
    converted to the `theme.ts` contract while keeping the remaining-inline parity statement true;
    the edit SHALL be additive on this slice's lines and SHALL NOT reword or revert another
    slice's statement.
16. The evidence index SHALL record the scoped lib unit run, the app unit run, lint, the spec
    typecheck and the lib typecheck commands with their exit status at the reviewed HEAD, plus
    both contract-gate modes and the parent roadmap gate.
17. The shared roadmap rows 80 and 81 SHALL read `pending` and
    `in spec entry-component-contract-port-harness-workflow-canvas` respectively in `roadmap.md`
    and `evidence/inventory.tsv`, row 82 SHALL stay `pending`, and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/check-harness-workflow-canvas-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
18. The scoped lib unit run SHALL pass the moved canvas component spec (33 behavior tests plus the
    theme-contract and dark-mode tests), the canvas story spec (2 tests) and
    `src/harness-ui/workflow/i18n.spec.ts` (4 tests, which mount the canvas and assert no raw
    `harness.workflow.*` key renders).
19. The app unit run SHALL pass with the re-pointed `workflow-canvas.page.spec.ts`.
20. The lint gate and the two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| `HarnessBlockPalette` (roadmap row 80) and every other harness-ui or gen-ui row | The palette is the next `pending` row; this spec is canvas-only because the canvas is very large (2261 lines, twice the program's largest delivered component) and the program rules give a very large component its own spec. The palette keeps its flat file and inline styling and is imported from the parent path |
| The inspector and the test bench (rows 78-79) | In spec under `entry-component-contract-port-harness-test-bench-inspector`; this spec only keeps their import path and selector lines valid |
| `HarnessBoardPage` (row 82) | Next pending row after the palette; it takes its own spec |
| Changing inputs, outputs, signals, computeds, helpers, API calls or payloads; adding i18n keys or a route | The contract is alignment, not a redesign; the 62 keys already exist in `en.json` and `pt.json` |
| Replacing the native `input`/`select`/`button`/`table`/`ol` markup with library primitives | The native controls carry the proven interaction, disabled and accessibility contract and the story surface; the component skill's reuse rule applies where an equivalent exists, and every converted harness-ui sibling kept its native controls |
| Adding `ChangeDetectionStrategy.OnPush` | The canvas already declares it; POLICY 2026-12-16 makes it optional on existing components and this port keeps it |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, the app run, lint and the two typechecks settle this slice; the reviewer may run a wider gate |
| Screenshots or capture files | POLICY 2026-12-16: no before/after screenshots; evidence is the gates and the deterministic specs |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| One component in this spec | Row 81 only (`HarnessWorkflowCanvas`, 2261 lines); row 80 (`HarnessBlockPalette`, 142 lines) stays pending | The canvas is twice the program's largest delivered component; the roadmap rule gives a very large component a spec of its own, and the task allows one component when one is very large. The palette adds no load relief by riding along and gets its own small spec next | n |
| Folder move | `src/harness-ui/workflow/harness-workflow-canvas/` | The component skill scopes `theme.ts` to one component; every delivered harness-ui slice moved its flat files into folders (`chat/session-activities/`, `providers/harness-provider-manager/`, `projects/harness-workspace-picker/`), and the sibling inspector slice moves the neighbouring `workflow/` file the same way | n |
| Theme shape | 82 scalar slots plus 8 keyed records (34 entries) as listed in criterion 4 | Derived selector by selector from the current stylesheet (87 BEM selectors, including variants and attribute-keyed states); modifier and state slots repeat the base classes they compose, like the bench bubbles; the implementer may add a slot but never rename or drop one | n |
| Additive testids | The 9 static hooks and the 3 dynamic expressions of criterion 6, replacing the class-only hook surface | The canvas spec, the canvas story plays and the app page spec select `.harness-workflow__*` today; its spec reads the source file; stable testids keep every gesture proven without tying it to a style string. Precedent: the stable hooks added by the rows 11-12 and 76-79 slices | n |
| Structure preservation | Keep the DOM structure, every existing data-testid, the roles, aria attributes and every behavior; only the class source, the markup location and the hook surface change | The contract is alignment, not a redesign; no design source binds this change | n |
| Native controls kept | The canvas keeps its native `input`, `select`, `button`, `table`, `ol`/`li` markup; no library primitive replaces them | The native controls carry the proven interaction, disabled and accessibility contract and the story surface, and every converted harness-ui sibling kept its native controls | n |
| Inspector sequencing | Preserve the inspector import and selector lines as found; update only the import to the parent-relative form for the state the tree holds | Rows 78-79 own the inspector folder move and re-point those selectors; either landing order keeps the tree correct, as that slice records | n |
| Palette sequencing | The palette stays flat and untouched; the canvas imports it from `../harness-block-palette.component` after the move | Row 80 is out of this spec; a later slice moves the palette and updates that import line, the same pattern every folder move in the series used | n |
| Animation and responsive mapping | The pulse uses `animate-pulse`; the 768 px body rule becomes `md:grid-cols-*` utilities; disabled cursors move into the slots | `decaf-angular-styling` requires palette utilities, a global reduced-motion guard and no component media/keyframes blocks; these utilities already exist | n |
| `uid` input | A public `uid` input defaulting to `dcf-harness-workflow-canvas-<generated value>` | The `IDecafComponent` member; there is no existing id to collapse, so a generated default adds an opt-in override without changing behavior | n |
| App run scope | `npm run test:app` (the whole app suite) proves the re-pointed `workflow-canvas.page.spec.ts` | The page spec is the app surface that asserts the canvas; the owner rule names `npm run test:app` as the app command, and the suite is green at the planning tree | n |
| `@decaf-ts/for-angular` counterpart | None with source; the reference checkout names the class only in its README/how-to catalog tables with the same tag | The owner asked to check before porting; the checkout was searched on 2026-12-16 and holds no source file for this component, so there is no partially migrated implementation to compare | y |

**Parallel safety.** The slice runs in this checkout, where row 13 (workspace picker) is being
implemented, rows 5-13 are planned or delivered with their spec folders open, and rows 76-79 have
their specs written. All of them touch `src/harness-ui/public-api.ts`; this spec edits it once
(one export line). S2 edits `src/harness-ui/README.md` once, additively. The product folder
`workflow/harness-workflow-canvas/` is disjoint from every sibling folder, and the palette file,
every `chat/`, `memory/`, `recovery/`, `providers/`, `projects/`, `studio/`, `board/` and
`src/gen-ui` path stays untouched.

**Open questions:** none blocking - the one-component scope, the folder move, the theme/testid
contract and the inspector/palette sequencing are flagged above for the owner's review and do not
stop the deliverable.

## Differences from the source

None - no visual design source binds this change; the current component state is evidence, and the
contract in `decaf-angular-component` defines the target.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` row 81, `evidence/inventory.tsv` row 81, `check-roadmap.mjs`); the delivered slice templates under `workdocs/ai/specs/.history/entry-component-contract-port/` and `workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/`.
- Previous slices (same shape): `workdocs/ai/specs/features/entry-component-contract-port-harness-test-bench-inspector/`, `entry-component-contract-port-harness-agent-studio/`, `entry-component-contract-port-scoped-credentials-integrations/`, `entry-component-contract-port-workspace-picker/`, `entry-component-contract-port-harness-decisions-plan-table/`, `entry-component-contract-port-harness-memory-recovery/` and `entry-component-contract-port-recovery-card-genui-visual/` (`plan.md`, `checks.md`, `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, their contract gates).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract, secondary-entry rules, native-control reuse, README), `decaf-angular-styling` (palette, dark, `dcf-` hooks, text-field focus, reduced motion), `decaf-angular-storybook` (closing `Dark mode`, module JSDoc characteristics), `decaf-angular-testing` (theme slot proof through the DOM).
- Current state: `src/harness-ui/workflow/harness-workflow-canvas.component.ts` (selector 60, `OnPush` 62, imports 73, host metadata 74, template 75-685, styles 687-1420, class 1423-2261, `clone` after it; 87 BEM selectors; off-palette hex `#06b6d4`/`#15803d`/`#166534`/`#16a34a`/`#2563eb`/`#6b7280`/`#b91c1c`/`#1d4ed8`/`#92400e`/`#f59e0b`/`#fef3c7`/`#dbeafe`/`#dcfce7`/`#fee2e2`/`#991b1b`/`#8b5cf6`/`#f3f4f6`/`#4b5563`/`#22c55e`/`#fff`; `--dcf-alias-*`/`color-mix` fallbacks; `@keyframes harness-workflow-pulse` and the 768 px media query in the component styles); spec `harness-workflow-canvas.component.spec.ts` (33 tests; barrel import at 6; testing helpers at 7-25; `WORKFLOW_SOURCE` at 26; style/template assertions at 366-402; `.harness-workflow__*` queries at 86, 98, 108, 118, 133, 150, 206, 260, 268, 283, 318, 320, 342, 353, 371, 422, 425, 452, 460, 720, 949, 968; inspector queries at 285, 323, 344); story `src/stories/harness-ui/harness-workflow-canvas.stories.ts` (module JSDoc 12-19, meta 23, 15 exports 39-235, `Dark mode` 219-235, plays selecting `.harness-workflow__node` 44/45/57, `.harness-palette__item` 58, `.harness-workflow__stagescroll` 69/70, `.harness-workflow__input` 87, `.harness-workflow__status` 100/112, `.harness-workflow__validation` 153/172) and its 2-test story spec.
- Consumers: `src/harness-ui/public-api.ts:331`; `src/app/pages/harness/workflow-canvas/workflow-canvas.page.ts:10`; `src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts:54,88,94,97,122` (`.harness-workflow__node`), `:109` (`.harness-workflow__stagescroll`), `:134` (`.harness-workflow__status`), `:140` (`.harness-workflow__validation`), `:153` (`.harness-workflow__input`), `:155` (`.harness-workflow__chip--active`), `:89` (`.harness-palette__item`, palette stays flat) and `:96,104` (`.harness-inspector__kind`, owned by rows 78-79); `src/harness-ui/workflow/i18n.spec.ts:5,59,91` (barrel-only, unchanged); `src/harness-ui/workflow/harness-workflow-canvas.component.ts:38` (palette import) and `:41` (inspector import, owned by rows 78-79).
- Contract analog: `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49-100` (`@Dynamic()`, `templateUrl`/`styleUrl`, `implements IDecafComponent`, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`, dark effect inside `untracked`); `theme.ts:35`/`:57` (interface/const); `harness-session-activities.component.html:4` (`[class]="elementClass()"`); `harness-session-activities.component.scss` (host rule only); `README.md` (section shape); `src/harness-ui/providers/harness-provider-manager/harness-provider-manager.component.html:2-105` (`[class]="theme.slot"` binding convention and conditional slot selection); `src/lib/shared/interfaces.ts:194` (`IDecafComponent`); `src/lib/services/media/media.service.ts:39` (`NgxMediaService`); `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`); `src/stories/utils/dark-mode.ts:1` (`darkModeTemplate`); the theme-slot proof helper `expectSlotRendered` and the media-service stub at `src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts:64` and `:75-91`; the testing helpers `createFakeHarnessApi` (`:98`), `harnessTestProviders` (`:118`), `mountHarness` (`:151`), `harnessRoot` (`:168`), `settleFixture` (`:185`), `normalizeText` (`:199`), `buttonByText` (`:236`) and `expectNoAxeViolations` (`:256`) in `src/harness-ui/testing/harness-ui-testing.ts`.
- i18n catalogs: `src/lib/i18n/data/en.json` and `pt.json` already hold every rendered key - the 62 `harness.workflow.*` keys of the Problem section; en and pt share the key set; no key is added by this slice.
- `@decaf-ts/for-angular` reference checkout: searched on 2026-12-16 for `HarnessWorkflowCanvas`, `harness-workflow-canvas` and `ngx-decaf-harness-workflow-canvas`; matches only in its `README.md` and `workdocs/` catalog tables (same tag), no component source, so there is no partially migrated counterpart.
