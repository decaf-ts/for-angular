# Entry component contract port — harness-ui slice: workflow canvas checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/harness-workflow-canvas*.spec.ts' --include='**/workflow/i18n.spec.ts'`
Run unit-app: `npm run test:app`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/check-harness-workflow-canvas-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/check-harness-workflow-canvas-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/plan.md`

20 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - HarnessWorkflowCanvas

**C1** - The canvas folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports the class from the folder path (AC 1)
Proof: run contract | check-harness-workflow-canvas-contract: row 81 assigned to this spec, contract green
Proof: run contract-state | check-harness-workflow-canvas-contract: row 81 assigned to this spec

**C2** - The canvas class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` metadata, and its `.scss` holds only the `:host` block with no component class rule, media query or keyframes (AC 2)
Proof: run contract | check-harness-workflow-canvas-contract: row 81 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component.spec.ts

**C3** - The selector, the no-input/no-output surface, the 20 public signals, the 12 computeds, the 24 public methods, the internal helpers, the `clone` helper and the kept `OnPush` are unchanged, and the spec drives them through the rendered DOM and the fake API (AC 3)
Proof: run contract | check-harness-workflow-canvas-contract: row 81 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component.spec.ts

**C4** - `theme.ts` exposes `IHarnessWorkflowCanvasTheme` and `harnessWorkflowCanvasTheme` with the 82 scalar slots and the 8 keyed records (34 entries), the modifier slots repeat their base classes, and the spec walks every slot and record entry through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component.spec.ts
Proof: run contract | check-harness-workflow-canvas-contract: row 81 assigned to this spec, contract green

**C5** - The canvas `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values, zero `color-mix` literals, zero Canvas/Highlight/functional colour keywords other than white/black alpha, zero `--dcf-alias-*` fallbacks and zero relative `src/lib` imports; colours are palette utilities with `dark:` counterparts, the muted pairing is `text-gray-500 dark:text-gray-400`, the 768 px body rule is `md:` grid utilities, the pulse uses a Tailwind animation utility and disabled controls carry `disabled:cursor-not-allowed` (AC 5)
Proof: run contract | check-harness-workflow-canvas-contract: row 81 assigned to this spec, contract green

**C6** - The 39 static testids and the 10 dynamic testid expressions render, including the additive `workflow-mix`, `workflow-name-input`, `workflow-alert`, `workflow-status`, `workflow-validation`, `workflow-stage-scroll`, `workflow-edges`, `workflow-remove-edge`, `workflow-node-selected`, `workflow-node-<id>`, `workflow-chip-<id>` and `workflow-edge-<index>`; the stage `role="region"`/`tabindex`, the live `role="status"`, the gate `role="group"`, the error `role="alert"`, the nodes `aria-pressed`, the page `aria-busy`, the translated `aria-label` bindings and all 62 `harness.workflow.*` keys stay wired (AC 6)
Proof: run contract | check-harness-workflow-canvas-contract: row 81 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component.spec.ts

**C7** - The auto-selection order with its localStorage guards, the meta/cap and mix derivations, the toolbar add/select, the palette add, the click/Enter/Space selection, the patch/remove mutations, the edge add/remove, the validation rendering, the create/update save, the publish, the run start/stream/cancel/resume/reconcile, the history replay and the formatters are preserved, and the 33 behavior tests pass (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component.spec.ts

**C8** - The canvas implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component.spec.ts
Proof: run contract | check-harness-workflow-canvas-contract: row 81 assigned to this spec, contract green

**C9** - The canvas README documents what it is, the consumer API, the auto-selection order, the run lifecycle, the API calls, the localStorage key, the i18n keys, the data-testid contract, the gotchas and the spec command (AC 9)
Proof: run contract | check-harness-workflow-canvas-contract: row 81 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/workflow/harness-workflow-canvas/README.md` and read each named section

**C10** - `public-api.ts` and `WorkflowCanvasPage` import the canvas from its folder path, the canvas imports the flat palette from `../harness-block-palette.component` and the inspector from its parent-relative location, and no file imports the flat canvas path (AC 10)
Proof: run contract | check-harness-workflow-canvas-contract: row 81 assigned to this spec, contract green

**C11** - The moved spec imports `../../testing/harness-ui-testing` and `../../api/`, reads the host rules from the moved `.scss`, the template markers from the moved `.html` and the stage-scroll expectations from the `stagescroll` slot, selects the new testids, and adds the theme-contract and dark-mode tests (AC 11)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component.spec.ts
Proof: run contract | check-harness-workflow-canvas-contract: row 81 assigned to this spec, contract green

**C12** - The app page spec selects `[data-testid^="workflow-node-"]`, `[data-testid="workflow-stage-scroll"]`, `[data-testid="workflow-status"]`, `[data-testid="workflow-validation"]`, `[data-testid="workflow-name-input"]` and a `workflow-chip-<id>` hook instead of its six old canvas BEM classes, no file selects `.harness-workflow__*`, and the inspector selector lines stay exactly as the tree carries them (AC 12)
Proof: run contract | check-harness-workflow-canvas-contract: row 81 assigned to this spec, contract green
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component.spec.ts

**C13** - The palette stays flat and untouched with no `harness-block-palette/` folder, and roadmap rows 80 and 82 stay `pending` (AC 13)
Proof: run contract-state | check-harness-workflow-canvas-contract: row 81 assigned to this spec

### S2 - Stories, entry README, evidence, roadmap and gates

**C14** - The canvas story keeps its 15 exports with the closing `Dark mode` entry and in-canvas toggle, keeps the module JSDoc characteristics, its story spec passes unchanged, and every play selects the new testids instead of the old canvas classes (AC 14)
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-workflow-canvas.stories.spec.ts
Proof: run contract | check-harness-workflow-canvas-contract: row 81 assigned to this spec, contract green

**C15** - The entry README names `HarnessWorkflowCanvas` among the `theme.ts`-converted components, additively, and keeps the remaining-inline parity statement true (AC 15)
Proof: run contract | check-harness-workflow-canvas-contract: row 81 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/README.md` and read the converted-screens statement

**C16** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 16)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/evidence/index.md` and read the implementation block

**C17** - Shared roadmap row 81 is `in spec entry-component-contract-port-harness-workflow-canvas` in `roadmap.md` and `evidence/inventory.tsv`, rows 80 and 82 stay `pending`, and the roadmap and contract gates exit 0 in both modes at HEAD (AC 17)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract | check-harness-workflow-canvas-contract: row 81 assigned to this spec, contract green
Proof: run contract-state | check-harness-workflow-canvas-contract: row 81 assigned to this spec

**C18** - The scoped lib run passes the moved canvas component spec (33 behavior tests plus the theme and dark-mode tests), the canvas story spec (2 tests) and `workflow/i18n.spec.ts` (4 tests) (AC 18)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-workflow-canvas.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/i18n.spec.ts

**C19** - The app unit run passes with the re-pointed `workflow-canvas.page.spec.ts` (AC 19)
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts

**C20** - Lint passes and both TypeScript gates exit 0 (AC 20)
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (6) | `.ts` C1 · `.html` C1 · `.scss` C2 · `theme.ts` C4 · README C9 · spec C1 | - |
| theme scalar slots (82) | table-driven over all 82 slots by the moved spec, asserted by C4 | - |
| theme keyed records (8) | table-driven over all 8 records and 34 entries by the moved spec, asserted by C4 | - |
| static data-testids (39) | studio-workflows-page C6 · workflow-meta C6 · workflow-meta-cap C6 · workflow-new C6 · workflow-save C6 · workflow-validate C6 · workflow-publish C6 · workflow-canvas-toolbar C6 · workflow-add-block-kind C6 · workflow-add-block C6 · workflow-select-node C6 · workflow-canvas-hint C6 · workflow-stage-scroll-hint C6 · workflow-add-edge C6 · workflow-run-input C6 · workflow-run-start C6 · workflow-run-cancel C6 · workflow-run-live C6 · workflow-runs C6 · workflow-runs-reload C6 · workflow-runs-empty C6 · workflow-run-detail C6 · workflow-run-id C6 · workflow-run-status C6 · workflow-run-elapsed C6 · workflow-run-total C6 · workflow-run-pending C6 · workflow-run-error C6 · workflow-run-blocks C6 · workflow-run-logs C6 · workflow-mix C6 · workflow-name-input C6 · workflow-alert C6 · workflow-status C6 · workflow-validation C6 · workflow-stage-scroll C6 · workflow-edges C6 · workflow-remove-edge C6 · workflow-node-selected C6 | - |
| dynamic testid expressions (10) | workflow-run-&lt;id&gt; C6 · workflow-run-resume-&lt;option&gt; C6 · workflow-block-&lt;nodeId&gt; C6 · workflow-log-entry-&lt;seq&gt; C6 · workflow-log-&lt;nodeId&gt; C6 · workflow-log-output-&lt;nodeId&gt; C6 · workflow-log-error-&lt;nodeId&gt; C6 · workflow-node-&lt;id&gt; C6 · workflow-chip-&lt;id&gt; C6 · workflow-edge-&lt;index&gt; C6 | - |
| i18n keys (62) | table-driven over all 62 keys by the contract gate, asserted by C6 | - |
| public members (54) | table-driven over all 54 signals, computeds and methods by the contract gate, asserted by C3 | - |
| contract members (7) | `@Dynamic` C8 · className C8 · uid C8 · locale C8 · refreshing C8 · enableDarkMode C8 · elementClass C8 | - |
| importers and consumers (6) | public-api C1 · app page import C10 · palette import C10 · inspector import C10 · flat-path absence C10 · i18n barrel unchanged C18 | - |
| canvas stories (15) | Default C14 · Select node C14 · Add block C14 · Canvas scroll C14 · Last used workflow C14 · Save C14 · Publish C14 · Recorded run C14 · Run C14 · Validation valid C14 · Validation invalid C14 · Loading C14 · Error C14 · Empty C14 · Dark mode C14 | - |
| behavior tests (33) | table-driven over all 33 tests in the moved spec file, asserted by C3 and C7 | - |
| entry README (1) | canvas name C15 | - |
| shared roadmap state (3) | `roadmap.md` row 81 C17 · `inventory.tsv` row 81 C17 · rows 80 and 82 outside C13 | - |
| gates (8) | unit-lib C18 · unit-app C19 · contract C17 · contract-state C17 · roadmap C17 · lint C20 · spec typecheck C20 · lib typecheck C20 | - |

- Claims naming a selector, a testid, an importer path or a consumer selector: C1, C3, C6, C10,
  C12, C14 - each has a contract-gate or unit proof that would fail if the name or path were lost

## Swept

- validation: C7 - the document validation result (valid flag and issue list) renders from the API response; the port adds no client-side rule
- failure modes: C7 - every API failure maps through `harnessErrorMessage` into the alert; the agents load falls back to an empty list; the run events reconcile against the persisted view
- idempotency: C7 - a patch, edge add or remove applies against the current document; save, publish and run re-read the current selection, so repeating a gesture is safe
- authorization: n/a - no route guard or credential handling; the canvas renders what the API returns
- concurrency: C7 - the stream is aborted on selection change and destroy, events for another run are ignored, and reconciliation guards on the terminal status; the ticker is single-instance
- data lifecycle: C7 - the `decaf.harness.workflow.last` key is read and written behind storage guards, and the document is cloned before editing so the selected row is not mutated
- dependency failure: C7 - a failed load, stream or reconcile leaves the alert and the last rendered state instead of throwing; the ticker stops on a terminal run
- state transitions: C6/C7 - loading, message and error; idle, starting, live streaming, awaiting gate, terminal; the dark palette reaction
- observability: C6 - `role="status"`, `role="alert"`, `role="group"`, `aria-busy`, `aria-pressed` and the stable `workflow-*` testid surface are the observable structure

## Handoff

- **Base commit:** `96a264b8a14c9436c2c3197225b5d78bb5306be1` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries row 13's in-flight workspace-picker implementation, its `public-api.ts` edit and the sibling spec folders, preserved unchanged by this planner)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib run green (3 files, 39 tests); app run green (75 files, 439 tests); lint green; both typechecks exit 0; roadmap gate green (`check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded` after the row 81 assignment); the new contract gate is green in default mode after the assignment and red in `--contract` mode before implementation by design (flat file still present, folder missing)
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of the canvas story in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
