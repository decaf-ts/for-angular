# Green tests — review of commit `0489f673`

Reviewer: clean context, 2027-01-01. Reviewed commit `0489f673`
(`DECAF-26 fix(graph): update stale Ionic selectors in graph specs`) against ticket
`workdocs/ai/artifacts/TICKET-01-01-2027-02-pre-existing-app-graph-spec-failures.md`.
Skills applied: `code-reviewer` (universal + typescript rules), `decaf-angular-testing`,
`decaf-angular-component`. Working tree left clean; no source file, commit or push touched.

## Verdict

APPROVED — the commit fixes the 4 failing app graph spec files (11 tests) with no weakened
assertion, and the breadcrumbs product change is correct. The tree-wide "everything passing"
order is NOT met: `npm run test:ui-skill` (2 failures) and `npm run playwright` (175 failures)
fail on pre-existing baseline problems outside this commit's diff and have no owner ticket.
Those are reported here; they are not defects of `0489f673`.

## Findings

### High (outside the diff, pre-existing, unticketed)

- `tests/playwright/graph/helpers.ts:79` — 150+ graph e2e specs fail with
  `TimeoutError: locator.waitFor` waiting for `ion-menu.dcf-collapsed` (10 s), e.g.
  `tests/playwright/graph/a11y.spec.ts:198`, `base-node.spec.ts:39`, `node-foreach.spec.ts:49`,
  `palette-search.spec.ts:23`. `dcf-collapsed` is only applied when `collapsed() && !fixed()`
  (`src/lib/components/imenu/imenu.component.html:10`), so the helper selector and the current
  desktop shell disagree. Not caused by `0489f673` (which changes only the three app graph spec
  files, two READMEs and `graph-breadcrumbs.component.ts`).
- `tests/playwright/features/routes.smoke.spec.ts:16` — `/features/graph` readiness selector is
  `.graph-page`, but the page root is now `ion-content[data-testid="graph-page"]`
  (`src/app/pages/graph/graph.page.html:1-3`, class dropped in `0bf4f2cf`); waits 45 s and fails.
  The rendered error-context snapshot shows the breadcrumb trail rendering on that route.
- `tests/playwright/features/calendar.browser.spec.ts:90`, `new-pages.browser.spec.ts:300`,
  `select-popover.spec.ts:91` — feature pages outside the graph area fail on unrelated behavior
  (event-title not cleared, extra resource request in the `/diagrams` store-mutation guard, hover
  mark). None imports the files in the diff.
- Governance (`../AGENTS.md`, "Baseline test failures are owned and fixed"): these baseline
  failures need a tree-wide owner ticket; no open artifact covers them
  (`workdocs/ai/artifacts/` holds only this ticket). Writing a ticket was outside the reviewer's
  allowed write.
- `bin/build-ui-skill.spec.mjs:277` and `:628` — `npm run test:ui-skill` fails 2/23:
  `api.json holds every exported component once` (`entryFiles(ROOT)` length 19, expected 16) and
  `the README audit has a row for every README` (`missing audit row for src/ascii/README.md`).
  Pre-existing: the commit touches neither `bin/`, `src/ascii` nor `public-apis.ts`.

### Low / nits (not blocking)

- `src/app/pages/graph/graph-breadcrumbs.component.ts:112` — `handleRenameInput` mutates the
  plain `draftName` without `markForCheck()`, unlike the other three state mutators. Safe today
  because it only runs from the template `(inputEvent)` listener (which marks the view dirty) and
  the input already owns its displayed value; add `markForCheck()` only if a programmatic caller
  ever writes it.
- `src/app/pages/graph/list/workflow-list.page.spec.ts:389-390` — `renderedRow` now waits only
  for a non-empty `aria-label` instead of the old `aria-disabled` consistency wait. No race: the
  `disabled` and `aria-label` bindings render in the same template pass (`button.component.html`
  `<button [disabled]="disabled()" [attr.aria-label]="...">`), and the tests assert `disabled`
  after the wait; a lag would fail the test, not pass it.
- `src/app/pages/graph/graph-breadcrumbs.component.ts:83-106` — behaviour change is internal
  reactivity only; `../workdocs/ai/project/technical-docs/design-specification/08-graph-design.md`
  describes the breadcrumbs UX and stays accurate, so no doc change was required; the two page
  READMEs were updated.

## Verified correct

- No test weakened: no `skip`/`only`, no assertion dropped without a stronger replacement.
  `graph-workflow-item.component.spec.ts:229-230` gained an explicit `runButton.disabled`
  assertion; `workflow-list.page.spec.ts:451` now clicks the native button (the old host
  `run.click()` never activated the inner button, so the test was vacuous).
- Selectors match the real DOM: `src/lib/components/button/button.component.html` renders a
  native `<button [disabled]="disabled()">` with `[attr.aria-label]` from the translated
  `ariaLabel`, so `ngx-decaf-button button`, `runButton.disabled` and the aria-label assertions
  are the current contract. Disabled semantics now asserted on the native control instead of the
  removed Ionic host attributes (`disabled`/`button-disabled`/`aria-disabled`).
- `graph-breadcrumbs.component.ts:83-106` — `markForCheck()` is called before every early return
  in `startRename`, `commitRename` and `cancelRename`; the spec that caught the missed render
  is unchanged and passes.
- README gotchas (`src/app/pages/graph/executions/README.md:74`,
  `src/app/pages/graph/list/README.md:75`) now describe the current selector contract and the
  `TestBed.overrideComponent` swap present in `workflow-list.page.spec.ts`.
- Commit message follows the repo format (`DECAF-26 fix(graph): ...`, ticket line, `Status: in
  review`, no attribution lines).

## Checks

| Command | Result |
| --- | --- |
| `npm run test:app` | 50 files, 332 passed (332), 0 failed |
| `npm run test:fast` | 402 files passed (402), 7364 passed, 27 skipped, 1 todo (7392), 0 failed |
| `rtk proxy npm run lint` | `All files pass linting.` (exit 0) |
| `npm run test:patch-env` | 1 file, 6 passed |
| `npm run test:precommit-lib-css` | 1 file, 5 passed |
| `npm run test:tools` | 7 files, 98 passed |
| `npm run test:ui-skill` | 1 file failed, 2 failed, 21 passed (23) |
| `npm run playwright` | 362 tests: 156 passed, 175 failed, 1 skipped, 30 did not run (4.5 min) |

Notes: `test:graph`, `test:components`, `test:services` and `test`/`test:all` are the same
`ng test for-angular-app` suite (or strict subsets) already covered by `test:fast`; not run
separately. `coverage` is `test:all --coverage`, not run. Playwright used the dev server started
with `npm start` on port 8110 (reused by Playwright's `webServer`), the graph backend spawned by
the Playwright config, and the server was stopped afterwards; `src/environments/environment.ts`
was restored with `git checkout --`. No installs. Both Playwright runs failed the same 175 tests.

### `npm run test:ui-skill` failing tests

- `bin/build-ui-skill.spec.mjs` › decaf-angular-ui generator › api.json holds every exported component once (`bin/build-ui-skill.spec.mjs:277`)
- `bin/build-ui-skill.spec.mjs` › decaf-angular-ui skill validation › the README audit has a row for every README (`bin/build-ui-skill.spec.mjs:628`)

### `npm run playwright` failing tests (175)

- tests/playwright/features/calendar.browser.spec.ts:90:3 › Calendar feature page › adds a marker/event to the selected date and clears it again
- tests/playwright/features/new-pages.browser.spec.ts:300:3 › Diagrams feature page › renders the two-node preview without touching the /graph document store
- tests/playwright/features/select-popover.spec.ts:91:3 › every option shows a legible mark and text, light
- tests/playwright/features/select-popover.spec.ts:91:3 › every option shows a legible mark and text, dark
- tests/playwright/graph/a11y.spec.ts:198:3 › axe-core accessibility gate (SAA-894, WCAG 2.x AA) › graph editor page: canvas, toolbar and palette side panel
- tests/playwright/graph/a11y.spec.ts:237:3 › axe-core accessibility gate (SAA-894, WCAG 2.x AA) › un-ran member node edit surface (split-view CRUD inspection dock)
- tests/playwright/graph/a11y.spec.ts:209:3 › axe-core accessibility gate (SAA-894, WCAG 2.x AA) › node inspection dock with inline editor (post-run node)
- tests/playwright/graph/a11y.spec.ts:250:3 › axe-core accessibility gate (SAA-894, WCAG 2.x AA) › switch edit modal (controller-presented, palette-added switch)
- tests/playwright/graph/a11y.spec.ts:346:5 › axe-core accessibility gate (SAA-894, WCAG 2.x AA) › forced dark mode (editor dark palette, graph-theme.scss) › graph editor page under prefers-color-scheme: dark
- tests/playwright/graph/add-node-empty-canvas.spec.ts:29:3 › Graph — add node on empty canvas (G4-R5) › the node-highlight "+" button is absent on every node
- tests/playwright/graph/add-node-empty-canvas.spec.ts:46:3 › Graph — add node on empty canvas (G4-R5) › the selected node appears pre-connected to its first input port
- tests/playwright/graph/add-node-empty-canvas.spec.ts:36:3 › Graph — add node on empty canvas (G4-R5) › releasing an output drag over empty canvas opens the add-node palette
- tests/playwright/graph/base-node.spec.ts:39:3 › Graph — Base Node Behaviours (shared by all nodes) › all demo workflow nodes render on the canvas
- tests/playwright/graph/base-node.spec.ts:50:3 › Graph — Base Node Behaviours (shared by all nodes) › each node renders an article element with name
- tests/playwright/graph/base-node.spec.ts:60:3 › Graph — Base Node Behaviours (shared by all nodes) › each non-boundary node has pin and delete action buttons
- tests/playwright/graph/base-node.spec.ts:69:3 › Graph — Base Node Behaviours (shared by all nodes) › boundary nodes have delete but no pin button
- tests/playwright/graph/base-node.spec.ts:78:3 › Graph — Base Node Behaviours (shared by all nodes) › clicking a node selects it
- tests/playwright/graph/base-node.spec.ts:84:3 › Graph — Base Node Behaviours (shared by all nodes) › selecting another node deselects the previous
- tests/playwright/graph/base-node.spec.ts:92:3 › Graph — Base Node Behaviours (shared by all nodes) › deleting a node removes it from the canvas
- tests/playwright/graph/base-node.spec.ts:100:3 › Graph — Base Node Behaviours (shared by all nodes) › edges are rendered as SVG paths
- tests/playwright/graph/base-node.spec.ts:105:3 › Graph — Base Node Behaviours (shared by all nodes) › ports are rendered with data-port-id attributes
- tests/playwright/graph/base-node.spec.ts:110:3 › Graph — Base Node Behaviours (shared by all nodes) › node accent colour is set via CSS variable
- tests/playwright/graph/base-node.spec.ts:116:3 › Graph — Base Node Behaviours (shared by all nodes) › boundary input nodes have value output ports
- tests/playwright/graph/base-node.spec.ts:126:3 › Graph — Base Node Behaviours (shared by all nodes) › workflow output boundary badge has a real value input port (D2/G3-09)
- tests/playwright/graph/base-node.spec.ts:135:3 › Graph — Base Node Behaviours (shared by all nodes) › default port is visible even when unconnected (D2/G3-05)
- tests/playwright/graph/base-node.spec.ts:142:3 › Graph — Base Node Behaviours (shared by all nodes) › required input port is visible even when unconnected (D2/G3-06, refined by G4-R1)
- tests/playwright/graph/base-node.spec.ts:164:3 › Graph — Base Node Behaviours (shared by all nodes) › getNodeByTitle resolves the correct node id
- tests/playwright/graph/base-node.spec.ts:267:3 › Graph — Base Node pinning is data pinning (D4) › pin writes the canonical document, survives save/load and freezes downstream run values
- tests/playwright/graph/base-node.spec.ts:301:3 › Graph — Base Node pinning is data pinning (D4) › unpinning removes the pin from the saved document
- tests/playwright/graph/boundary-drag.spec.ts:21:3 › Graph — results boundary drag (G4-R4) › the results output node is draggable like any other node
- tests/playwright/graph/boundary-drag.spec.ts:34:3 › Graph — results boundary drag (G4-R4) › the results output node keeps its input connection across the drag
- tests/playwright/graph/boundary-drag.spec.ts:42:3 › Graph — results boundary drag (G4-R4) › member nodes remain draggable (regression baseline)
- tests/playwright/graph/canvas-run.spec.ts:420:3 › 12-step canvas→run E2E (DECAF-50 §4.19, P7-F cutover) › editor, persistence and engine share one canonical document
- tests/playwright/graph/canvas-run.spec.ts:628:3 › 12-step canvas→run E2E (DECAF-50 §4.19, P7-F cutover) › renders EVERY streamed log record in the run console (R4-2)
- tests/playwright/graph/canvas-run.spec.ts:662:3 › 12-step canvas→run E2E (DECAF-50 §4.19, P7-F cutover) › gates Run on an invalid graph: canvas invalid, issue banner, no run submitted (D5/§4.22)
- tests/playwright/graph/dock-layout.spec.ts:64:3 › single inspector dock at 1440x900 › canvas keeps >=70% of the viewport width and the dock is full height
- tests/playwright/graph/dock-layout.spec.ts:87:3 › single inspector dock at 1440x900 › tab order is canvas controls -> save -> run -> dock tabs with no removed controls
- tests/playwright/graph/edges.spec.ts:31:3 › Graph — Edge & Connection Behaviours › exactly 11 edges are rendered (root relations + Foreach body project)
- tests/playwright/graph/edges.spec.ts:35:3 › Graph — Edge & Connection Behaviours › each edge has a valid SVG path with a d attribute
- tests/playwright/features/routes.smoke.spec.ts:55:5 › all demo routes load › /features/graph mounts without a page error
- tests/playwright/graph/edges.spec.ts:47:3 › Graph — Edge & Connection Behaviours › each edge has a label element
- tests/playwright/graph/edges.spec.ts:52:3 › Graph — Edge & Connection Behaviours › edge labels contain every demo relation
- tests/playwright/graph/edges.spec.ts:60:3 › Graph — Edge & Connection Behaviours › ports are not deleted when edges are projected (port-guard)
- tests/playwright/graph/edges.spec.ts:71:3 › Graph — Edge & Connection Behaviours › connected member output ports carry the connected class
- tests/playwright/graph/edges.spec.ts:82:3 › Graph — Edge & Connection Behaviours › workflow-boundary output badge value port is connected (D2/G3-09)
- tests/playwright/graph/edges.spec.ts:87:3 › Graph — Edge & Connection Behaviours › default port on the log node carries the connected class
- tests/playwright/graph/graph-node-inspection.spec.ts:271:3 › D3 split-view node CRUD (DECAF-50 §4.22 D3 / §4.24 P0 #3) › failed run-result fetch renders an explicit state with retry and recovers
- tests/playwright/graph/graph-node-inspection.spec.ts:191:3 › D3 split-view node CRUD (DECAF-50 §4.22 D3 / §4.24 P0 #3) › double-click opens the same split view before and after a run (R4-8)
- tests/playwright/graph/graph-node-inspection.spec.ts:231:3 › D3 split-view node CRUD (DECAF-50 §4.22 D3 / §4.24 P0 #3) › ran node dock populates the Output viewers and keeps the CRUD tab (NOTHING APPEARS pin)
- tests/playwright/graph/graph-node-inspection.spec.ts:306:3 › D3 split-view node CRUD (DECAF-50 §4.22 D3 / §4.24 P0 #3) › workflow-input boundary double-click opens editable CRUD bound to the run form (G3-13)
- tests/playwright/graph/graph-node-inspection.spec.ts:340:3 › D3 split-view node CRUD (DECAF-50 §4.22 D3 / §4.24 P0 #3) › workflow-output boundary double-click renders its value read-only
- tests/playwright/graph/graph-run-lifecycle.reported.spec.ts:258:3 › SAA-2893 - Graph run lifecycle (UI E2E) › STEP 1 - canvas renders the canonical demo document
- tests/playwright/graph/graph-run-lifecycle.reported.spec.ts:431:3 › SAA-2893 - Graph run lifecycle wire contract › STEP 9 - run creation advertises run-scoped events and result URLs
- tests/playwright/graph/graph-run.spec.ts:223:3 › graph run console & node I/O (DECAF-48) › streams the engine run log into the on-canvas console and filters it
- tests/playwright/graph/graph-run.spec.ts:271:3 › graph run console & node I/O (DECAF-48) › applies run visual state to nodes and edges (running green, blocked neighbours, succeeded edge)
- tests/playwright/graph/dock-layout.spec.ts:109:3 › narrow editor stacks the dock below the canvas › dock becomes a full-width bottom sheet below the canvas at <=1100px
- tests/playwright/graph/console-dock-layout.spec.ts:152:5 › docked run console at 1280x800 › lowered bar stays in viewport and raised controls paint above the inspector dock
- tests/playwright/graph/console-dock-layout.spec.ts:152:5 › docked run console at 1440x1000 › lowered bar stays in viewport and raised controls paint above the inspector dock
- tests/playwright/graph/graph-run.spec.ts:292:3 › graph run console & node I/O (DECAF-48) › seeds every canvas edge as blocked at run start
- tests/playwright/graph/graph-run.spec.ts:311:3 › graph run console & node I/O (DECAF-48) › opens the node I/O dialog for a completed node (three-column view)
- tests/playwright/graph/graph-run.spec.ts:356:3 › graph run return-to-edit & faded-node interaction (R2-3(9)/(10)) › R2-3(9) Edit returns to edit mode: the Edit affordance disappears and the canvas unfades
- tests/playwright/graph/graph-run.spec.ts:376:3 › graph run return-to-edit & faded-node interaction (R2-3(9)/(10)) › R4-5 a skipped (executed) node gets a green outline without fading and keeps its actions usable
- tests/playwright/graph/graph-storybook-play.spec.ts:165:3 › graph Storybook Play › sticky-note Play adds and persists a note
- tests/playwright/graph/graph-run.spec.ts:435:3 › canonical run trio wire contract (DECAF-50 §4.19) › run action posts the exact editor document and follows the 202 eventsUrl from sequence zero
- tests/playwright/graph/graph-run.spec.ts:472:3 › canonical run trio wire contract (DECAF-50 §4.19) › applies every live node/edge event before the terminal event closes the stream (§4.19 step 11)
- tests/playwright/graph/graph-run.spec.ts:501:3 › canonical run trio wire contract (DECAF-50 §4.19) › rejects a 202 without resultUrl and never opens the event stream
- tests/playwright/graph/graph.i18n-screenshots.spec.ts:482:7 › UI i18n screenshots — graph › graph-canvas [desktop] -- Graph editor — canonical demo canvas with nodes and edges
- tests/playwright/graph/mobile-responsive.spec.ts:474:5 › graph mobile responsive @ 390x844 (iPhone 12 portrait) › Enter on a focused canvas node opens the node inspector; inspector chrome is 44x44
- tests/playwright/graph/mobile-responsive.spec.ts:474:5 › graph mobile responsive @ 320x568 (small phone) › Enter on a focused canvas node opens the node inspector; inspector chrome is 44x44
- tests/playwright/graph/node-boundary-input.spec.ts:21:5 › Boundary Input Node — input-count (value) › has a value output port (no input ports)
- tests/playwright/graph/node-boundary-input.spec.ts:28:5 › Boundary Input Node — input-count (value) › value port is connected to downstream node
- tests/playwright/graph/node-boundary-input.spec.ts:15:5 › Boundary Input Node — input-count (value) › renders with correct title (property name)
- tests/playwright/graph/node-boundary-input.spec.ts:37:5 › Boundary Input Node — input-count (value) › has delete button but no pin button
- tests/playwright/graph/node-boundary-input.spec.ts:43:5 › Boundary Input Node — input-count (value) › does not have action buttons from graph-node template
- tests/playwright/graph/node-boundary-input.spec.ts:15:5 › Boundary Input Node — input-text (value) › renders with correct title (property name)
- tests/playwright/graph/node-boundary-input.spec.ts:21:5 › Boundary Input Node — input-text (value) › has a value output port (no input ports)
- tests/playwright/graph/node-boundary-input.spec.ts:28:5 › Boundary Input Node — input-text (value) › value port is connected to downstream node
- tests/playwright/graph/node-boundary-input.spec.ts:37:5 › Boundary Input Node — input-text (value) › has delete button but no pin button
- tests/playwright/graph/node-boundary-input.spec.ts:43:5 › Boundary Input Node — input-text (value) › does not have action buttons from graph-node template
- tests/playwright/graph/node-boundary-input.spec.ts:56:3 › Boundary Input Nodes — collective behaviour › both boundary nodes exist on canvas
- tests/playwright/graph/node-boundary-input.spec.ts:62:3 › Boundary Input Nodes — collective behaviour › boundary nodes are positioned on the left side of the canvas
- tests/playwright/graph/node-boundary-input.spec.ts:80:3 › Boundary Input Nodes — collective behaviour › boundary nodes use the graph-badge class, not graph-node
- tests/playwright/graph/node-boundary-input.spec.ts:89:3 › Boundary Input Nodes — collective behaviour › double-click opens the editable workflow-input CRUD in the split-view center (D3/G3-10)
- tests/playwright/graph/node-boundary-input.spec.ts:103:3 › Boundary Input Nodes — collective behaviour › workflow-output boundary double-click renders its value read-only (D3)
- tests/playwright/graph/node-face.spec.ts:55:5 › Graph node face (D7/G3-24..25) › SplitTextCodeNode renders the manifest category accent (#0d9488)
- tests/playwright/graph/node-face.spec.ts:60:5 › Graph node face (D7/G3-24..25) › SplitTextCodeNode renders its manifest title
- tests/playwright/graph/node-face.spec.ts:65:5 › Graph node face (D7/G3-24..25) › SplitTextCodeNode does not render a description
- tests/playwright/graph/node-face.spec.ts:74:5 › Graph node face (D7/G3-24..25) › SplitTextCodeNode renders its catalogue icon as a sprite <use>
- tests/playwright/graph/node-face.spec.ts:55:5 › Graph node face (D7/G3-24..25) › GraphForeachLoopNode renders the manifest category accent (#eab308)
- tests/playwright/graph/node-face.spec.ts:60:5 › Graph node face (D7/G3-24..25) › GraphForeachLoopNode renders its manifest title
- tests/playwright/graph/node-face.spec.ts:65:5 › Graph node face (D7/G3-24..25) › GraphForeachLoopNode does not render a description
- tests/playwright/graph/node-face.spec.ts:74:5 › Graph node face (D7/G3-24..25) › GraphForeachLoopNode renders its catalogue icon as a sprite <use>
- tests/playwright/graph/node-face.spec.ts:55:5 › Graph node face (D7/G3-24..25) › ResultLogNode renders the manifest category accent (#0d9488)
- tests/playwright/graph/node-face.spec.ts:60:5 › Graph node face (D7/G3-24..25) › ResultLogNode renders its manifest title
- tests/playwright/graph/node-face.spec.ts:65:5 › Graph node face (D7/G3-24..25) › ResultLogNode does not render a description
- tests/playwright/graph/node-face.spec.ts:74:5 › Graph node face (D7/G3-24..25) › ResultLogNode renders its catalogue icon as a sprite <use>
- tests/playwright/graph/node-foreach.spec.ts:49:3 › GraphForeachLoopNode (core.loop.foreach) › renders with correct title
- tests/playwright/graph/node-foreach.spec.ts:55:3 › GraphForeachLoopNode (core.loop.foreach) › has the Loop category accent colour (#eab308)
- tests/playwright/graph/node-foreach.spec.ts:60:3 › GraphForeachLoopNode (core.loop.foreach) › has an items input port
- tests/playwright/graph/node-foreach.spec.ts:65:3 › GraphForeachLoopNode (core.loop.foreach) › input port label is "Items"
- tests/playwright/graph/node-foreach.spec.ts:71:3 › GraphForeachLoopNode (core.loop.foreach) › items input port is connected from upstream Code node
- tests/playwright/graph/node-foreach.spec.ts:75:3 › GraphForeachLoopNode (core.loop.foreach) › required output ports (item, completed) are visible (D2/G3-05)
- tests/playwright/graph/node-foreach.spec.ts:81:3 › GraphForeachLoopNode (core.loop.foreach) › required input port slice stays visible while unconnected (D2/G3-06)
- tests/playwright/graph/node-foreach.spec.ts:87:3 › GraphForeachLoopNode (core.loop.foreach) › double-click opens the unified split-view editor (R4-8)
- tests/playwright/graph/node-foreach.spec.ts:96:3 › GraphForeachLoopNode (core.loop.foreach) › un-ran foreach split view has a CRUD center with port fields (R4-8)
- tests/playwright/graph/node-foreach.spec.ts:111:3 › GraphForeachLoopNode — single loop discipline (G4-R2) › an empty Foreach loop contributes exactly one ghost and one item/loop edge pair
- tests/playwright/graph/node-foreach.spec.ts:127:3 › GraphForeachLoopNode — single loop discipline (G4-R2) › adding the first body node replaces the ghost with the canonical loop chain
- tests/playwright/graph/node-foreach.spec.ts:168:3 › GraphForeachLoopNode — R2-3(5) ghost affordance lifecycle › keeps the ghost visible while the loop holds no body node
- tests/playwright/graph/node-foreach.spec.ts:174:3 › GraphForeachLoopNode — R2-3(5) ghost affordance lifecycle › retires the ghost once the loop holds a body node
- tests/playwright/graph/node-geometry.spec.ts:53:3 › Graph node geometry — manifest-authoritative (D1/G3-01..03) › every demo node renders at its manifest display size
- tests/playwright/graph/node-geometry.spec.ts:64:3 › Graph node geometry — manifest-authoritative (D1/G3-01..03) › the node face fills the manifest height (no 96px template override)
- tests/playwright/graph/node-log.spec.ts:23:3 › LogFlowNode — ResultLogNode (core.flow.log) › renders with correct title
- tests/playwright/graph/node-geometry.spec.ts:88:3 › Graph node geometry — manifest-authoritative (D1/G3-01..03) › a palette switch grows by one manifest case row when a case is added
- tests/playwright/graph/node-log.spec.ts:29:3 › LogFlowNode — ResultLogNode (core.flow.log) › has the Utility category accent colour (#0d9488)
- tests/playwright/graph/node-log.spec.ts:34:3 › LogFlowNode — ResultLogNode (core.flow.log) › has a value input port
- tests/playwright/graph/node-log.spec.ts:39:3 › LogFlowNode — ResultLogNode (core.flow.log) › value input port is connected from the upstream Foreach node
- tests/playwright/graph/node-log.spec.ts:43:3 › LogFlowNode — ResultLogNode (core.flow.log) › value output port is visible (uielement port on the canvas)
- tests/playwright/graph/node-log.spec.ts:48:3 › LogFlowNode — ResultLogNode (core.flow.log) › double-click opens the unified split-view editor (R4-8)
- tests/playwright/graph/node-log.spec.ts:59:3 › LogFlowNode — ResultLogNode (core.flow.log) › un-ran split view has a CRUD center and omits the run panes (R4-8)
- tests/playwright/graph/node-split-code.spec.ts:16:3 › SplitTextCodeNode (core.utility.code) › renders with correct title
- tests/playwright/graph/node-split-code.spec.ts:22:3 › SplitTextCodeNode (core.utility.code) › has the Utility category accent colour (#0d9488)
- tests/playwright/graph/node-split-code.spec.ts:27:3 › SplitTextCodeNode (core.utility.code) › data input port is visible (from CodeInputSchema, no @uielement)
- tests/playwright/graph/node-split-code.spec.ts:32:3 › SplitTextCodeNode (core.utility.code) › result output port is connected to the downstream Foreach node
- tests/playwright/graph/node-split-code.spec.ts:36:3 › SplitTextCodeNode (core.utility.code) › code input port is NOT rendered/connectable (G4-R1, value-provided)
- tests/playwright/graph/node-split-code.spec.ts:45:3 › SplitTextCodeNode (core.utility.code) › renders the code field as an IDE-like CodeMirror editor (DECAF-50 r2)
- tests/playwright/graph/node-split-code.spec.ts:60:3 › SplitTextCodeNode (core.utility.code) › split view prefills the code field with the split code (G4-R1)
- tests/playwright/graph/node-split-code.spec.ts:72:3 › SplitTextCodeNode (core.utility.code) › split view marks the code checkbox selected but disabled (value provided) (G4-R3/R4-9)
- tests/playwright/graph/node-split-code.spec.ts:84:3 › SplitTextCodeNode (core.utility.code) › double-click opens the unified split-view editor (R4-8)
- tests/playwright/graph/node-split-code.spec.ts:93:3 › SplitTextCodeNode (core.utility.code) › un-ran split view has a CRUD center with port fields and omits the run panes (R4-8)
- tests/playwright/graph/node-switch.spec.ts:51:3 › Switch node (core.flow.switch), palette-added › renders with correct title
- tests/playwright/graph/node-switch.spec.ts:57:3 › Switch node (core.flow.switch), palette-added › has the Flow Control category accent colour (#f59e0b)
- tests/playwright/graph/node-switch.spec.ts:62:3 › Switch node (core.flow.switch), palette-added › has a value input port
- tests/playwright/graph/node-switch.spec.ts:67:3 › Switch node (core.flow.switch), palette-added › fresh switch has no default output while hasDefault is false (manifest default)
- tests/playwright/graph/node-switch.spec.ts:77:3 › Switch node (core.flow.switch), palette-added › double-click opens the switch edit modal
- tests/playwright/graph/node-switch.spec.ts:85:3 › Switch node (core.flow.switch), palette-added › switch edit modal shows condition editor
- tests/playwright/graph/node-switch.spec.ts:92:3 › Switch node (core.flow.switch), palette-added › switch edit modal has drag handles for conditions
- tests/playwright/graph/node-switch.spec.ts:104:3 › Switch node (core.flow.switch), palette-added › switch edit modal has a default toggle
- tests/playwright/graph/node-switch.spec.ts:112:3 › Switch node (core.flow.switch), palette-added › toggling default flips the default output port (canonical hasDefault parameter)
- tests/playwright/graph/node-until.spec.ts:36:3 › GraphUntilLoopNode (core.loop.until), palette-added › renders with the manifest display name
- tests/playwright/graph/node-until.spec.ts:42:3 › GraphUntilLoopNode (core.loop.until), palette-added › has the Loop category accent colour (#eab308)
- tests/playwright/graph/node-until.spec.ts:47:3 › GraphUntilLoopNode (core.loop.until), palette-added › has a state input port
- tests/playwright/graph/node-until.spec.ts:52:3 › GraphUntilLoopNode (core.loop.until), palette-added › input port label is "State"
- tests/playwright/graph/node-until.spec.ts:58:3 › GraphUntilLoopNode (core.loop.until), palette-added › state input port is not connected (fresh palette node)
- tests/playwright/graph/node-until.spec.ts:62:3 › GraphUntilLoopNode (core.loop.until), palette-added › manifest output ports state, iterations and body are visible (D2/G3-05)
- tests/playwright/graph/node-until.spec.ts:69:3 › GraphUntilLoopNode (core.loop.until), palette-added › required input port state stays visible while unconnected (D2/G3-06)
- tests/playwright/graph/node-until.spec.ts:75:3 › GraphUntilLoopNode (core.loop.until), palette-added › double-click opens the unified split-view editor (R4-8)
- tests/playwright/graph/node-until.spec.ts:84:3 › GraphUntilLoopNode (core.loop.until), palette-added › un-ran split view has a CRUD center with port fields (R4-8)
- tests/playwright/graph/node-while.spec.ts:36:3 › GraphWhileLoopNode (core.loop.while), palette-added › renders with the manifest display name
- tests/playwright/graph/node-while.spec.ts:42:3 › GraphWhileLoopNode (core.loop.while), palette-added › has the Loop category accent colour (#eab308)
- tests/playwright/graph/node-while.spec.ts:47:3 › GraphWhileLoopNode (core.loop.while), palette-added › has a state input port
- tests/playwright/graph/a11y.spec.ts:278:3 › axe-core accessibility gate (SAA-894, WCAG 2.x AA) › first-save workflow-create modal
- tests/playwright/graph/node-while.spec.ts:52:3 › GraphWhileLoopNode (core.loop.while), palette-added › input port label is "State"
- tests/playwright/graph/node-while.spec.ts:58:3 › GraphWhileLoopNode (core.loop.while), palette-added › state input port is not connected (fresh palette node)
- tests/playwright/graph/node-while.spec.ts:62:3 › GraphWhileLoopNode (core.loop.while), palette-added › manifest output ports state, iterations and body are visible (D2/G3-05)
- tests/playwright/graph/node-while.spec.ts:69:3 › GraphWhileLoopNode (core.loop.while), palette-added › required input port state stays visible while unconnected (D2/G3-06)
- tests/playwright/graph/node-while.spec.ts:75:3 › GraphWhileLoopNode (core.loop.while), palette-added › double-click opens the unified split-view editor (R4-8)
- tests/playwright/graph/node-while.spec.ts:84:3 › GraphWhileLoopNode (core.loop.while), palette-added › un-ran split view has a CRUD center with port fields (R4-8)
- tests/playwright/graph/palette-search.spec.ts:23:3 › Graph — palette search (G4-R6) › renders a search field on the node add list
- tests/playwright/graph/palette-search.spec.ts:28:3 › Graph — palette search (G4-R6) › filters the catalogue by title as the user types
- tests/playwright/graph/palette-search.spec.ts:36:3 › Graph — palette search (G4-R6) › shows the no-results message for a query that matches nothing
- tests/playwright/graph/palette-search.spec.ts:42:3 › Graph — palette search (G4-R6) › clears the query and restores the full catalogue
- tests/playwright/graph/palette-search.spec.ts:53:3 › Graph — palette search (G4-R6) › focuses the search field when the node add list opens (R4-3)
- tests/playwright/graph/palette-search.spec.ts:57:3 › Graph — palette search (G4-R6) › closes the node add list on an outside click (R4-3)
- tests/playwright/graph/port-visibility.spec.ts:24:3 › Graph — port visibility & boundary rendering (D2/G3-05..09) › default port on the log node is visible and connected
- tests/playwright/graph/port-visibility.spec.ts:30:3 › Graph — port visibility & boundary rendering (D2/G3-05..09) › every connected demo port is visible
- tests/playwright/graph/port-visibility.spec.ts:48:3 › Graph — port visibility & boundary rendering (D2/G3-05..09) › manifest input port stays visible while unconnected (G3-06)
- tests/playwright/graph/port-visibility.spec.ts:60:3 › Graph — port visibility & boundary rendering (D2/G3-05..09) › multi-output ports distribute vertically (D2)
- tests/playwright/graph/port-visibility.spec.ts:70:3 › Graph — port visibility & boundary rendering (D2/G3-05..09) › workflow-output edge binds the output badge value port (D2/G3-09)
- tests/playwright/graph/port-visibility.spec.ts:79:3 › Graph — port visibility & boundary rendering (D2/G3-05..09) › the output badge is a graph-badge, not a synthesized graph-node
- tests/playwright/graph/mobile-responsive.spec.ts:226:5 › graph mobile responsive @ 390x844 (iPhone 12 portrait) › inspector dock is a full-width bottom sheet below the canvas
- tests/playwright/graph/mobile-responsive.spec.ts:248:5 › graph mobile responsive @ 390x844 (iPhone 12 portrait) › every listed graph control is a 44x44 touch target
- tests/playwright/graph/mobile-responsive.spec.ts:425:5 › graph mobile responsive @ 390x844 (iPhone 12 portrait) › add-node palette popup stays inside the canvas
- tests/playwright/graph/mobile-responsive.spec.ts:226:5 › graph mobile responsive @ 320x568 (small phone) › inspector dock is a full-width bottom sheet below the canvas
- tests/playwright/graph/mobile-responsive.spec.ts:248:5 › graph mobile responsive @ 320x568 (small phone) › every listed graph control is a 44x44 touch target
- tests/playwright/graph/mobile-responsive.spec.ts:425:5 › graph mobile responsive @ 320x568 (small phone) › add-node palette popup stays inside the canvas

STATUS: DONE
