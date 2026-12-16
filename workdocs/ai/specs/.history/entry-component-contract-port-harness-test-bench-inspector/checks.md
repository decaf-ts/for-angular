# Entry component contract port — harness-ui slice: agent test bench and block inspector checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/harness-agent-test-bench*.spec.ts' --include='**/harness-block-inspector*.spec.ts' --include='**/harness-workflow-canvas*.spec.ts' --include='**/workflow/i18n.spec.ts'`
Run unit-app: `npm run test:app`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-harness-test-bench-inspector/check-harness-test-bench-inspector-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-harness-test-bench-inspector/check-harness-test-bench-inspector-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-harness-test-bench-inspector/plan.md`

26 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - HarnessAgentTestBench

**C1** - The bench folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports the class from the folder path (AC 1)
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green
Proof: run contract-state | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec

**C2** - The bench class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` class metadata, and its `.scss` holds only the host display rule (AC 2)
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green

**C3** - The bench selector, the `agent` input default, the `input`/`busy`/`error`/`result` signals, `run()` and its `testAgent` call, and the kept `OnPush` are unchanged, and the spec drives them through the rendered DOM and the fake API (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/studio/harness-agent-test-bench/harness-agent-test-bench.component.spec.ts
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green

**C4** - `theme.ts` exposes `IHarnessAgentTestBenchTheme` and `harnessAgentTestBenchTheme` with the 14 slots, the `bubbleSys`/`bubbleUser`/`bubbleAgent` variants compose the `bubble` base, and the spec asserts every slot through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/studio/harness-agent-test-bench/harness-agent-test-bench.component.spec.ts
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green

**C5** - The bench `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values, zero `color-mix` literals, zero non-white/black functional colour literals, zero `--dcf-alias-*` fallbacks and zero relative `src/lib` imports, and the `#fff` occurrence is a palette utility (AC 5)
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green

**C6** - The five existing bench data-testids plus the additive `agent-test-error` render, the translated section `aria-label` and the `role="alert"` error stay wired, and every rendered `harness.studio.test.*` key stays (AC 6)
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/studio/harness-agent-test-bench/harness-agent-test-bench.component.spec.ts

**C7** - The no-agent guard, the busy/error/result transitions, the user-bubble trim rule, the output and provider/model/cost/token meta lines, the `harnessErrorMessage` failure alert and the disabled run button are preserved, and the 3 behavior tests pass (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/studio/harness-agent-test-bench/harness-agent-test-bench.component.spec.ts

**C8** - The bench implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/studio/harness-agent-test-bench/harness-agent-test-bench.component.spec.ts
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green

**C9** - The bench README documents what it is, the consumer API and `run()`, the result meta and error mapping, the no-agent disabled rule, the i18n keys, the data-testid contract, the gotchas and the spec command (AC 9)
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/studio/harness-agent-test-bench/README.md` and read each named section

**C10** - Both bench importers point at the new folder - `public-api.ts` and the library's bench import from whichever folder the library occupies (flat or moved) - and no file imports the flat `studio/harness-agent-test-bench.component` path (AC 10)
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green

### S2 - HarnessBlockInspector

**C11** - The inspector folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports the class from the folder path (AC 11)
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green
Proof: run contract-state | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec

**C12** - The inspector class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` class metadata, and its `.scss` holds only the `:host` rule (AC 12)
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green

**C13** - The inspector selector, the `block`/`agents` inputs with their defaults, the `change`/`remove` outputs, the `routing`/`exec` computeds, the four patch methods and the kept `OnPush` are unchanged, and the spec drives them through the rendered DOM (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-block-inspector/harness-block-inspector.component.spec.ts
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green

**C14** - `theme.ts` exposes `IHarnessBlockInspectorTheme` and `harnessBlockInspectorTheme` with the 17 slots, and the spec asserts every slot through the rendered DOM from the theme constant (AC 14)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-block-inspector/harness-block-inspector.component.spec.ts
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green

**C15** - The inspector `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values, zero `color-mix` literals, zero non-white/black functional colour literals, zero `--dcf-alias-*` fallbacks and zero relative `src/lib` imports (AC 15)
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green

**C16** - The 25 `inspector-*` data-testids render (title, empty, kind, id, label/prompt/model inputs, routes and the four route rows, exec fieldset and its six inputs, agent select, command/condition/options/message inputs, remove), the translated section `aria-label`, the `role="status"` empty state and the `<fieldset>`/`<legend>` stay wired, and every rendered `harness.workflow.inspector.*` key stays (AC 16)
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-block-inspector/harness-block-inspector.component.spec.ts

**C17** - The empty/absent-remove state, the label patch, the llm/agent prompt and model fields, the routing summary with the agent-name resolution and non-empty routes, the exec projection, the config merge with empty-key drop, the tools and options comma parsing, the agent options, the kind-specific fields and `remove.emit(block.id)` are preserved, and the 7 behavior tests pass (AC 17)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-block-inspector/harness-block-inspector.component.spec.ts

**C18** - The inspector implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 18)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-block-inspector/harness-block-inspector.component.spec.ts
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green

**C19** - The inspector README documents what it is, the consumer API, the kind branches, the config merge and empty-key drop rule, the comma parsing rules, the i18n keys, the data-testid contract, the gotchas and the spec command (AC 19)
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/workflow/harness-block-inspector/README.md` and read each named section

**C20** - `public-api.ts` and the workflow canvas import the inspector from its folder path, the canvas spec selects `inspector-remove`/`inspector-id`, the canvas story plays and the app page spec select `inspector-kind`, and no file queries `.harness-inspector__*` (AC 20)
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-workflow-canvas.component.spec.ts
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts

### S3 - Stories, entry README, evidence, roadmap and gates

**C21** - Both story sets keep every export with the in-canvas toggle and the closing `Dark mode` entry, both module JSDoc blocks keep the characteristics enumeration, both story specs pass unchanged, and the bench Error play selects `agent-test-error` instead of the old class (AC 21)
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-agent-test-bench.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-block-inspector.stories.spec.ts
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green

**C22** - The entry README names `HarnessAgentTestBench` and `HarnessBlockInspector` among the `theme.ts`-converted components, additively, and keeps the remaining-inline parity statement true (AC 22)
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/README.md` and read the converted-screens statement

**C23** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 23)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-harness-test-bench-inspector/evidence/index.md` and read the implementation block

**C24** - Shared roadmap rows 78 and 79 are `in spec entry-component-contract-port-harness-test-bench-inspector` in `roadmap.md` and `evidence/inventory.tsv`, row 80 stays outside this spec, and the roadmap and contract gates exit 0 in both modes at HEAD (AC 24)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green
Proof: run contract-state | check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec

**C25** - The scoped lib run passes the bench component spec (3 behavior tests plus the theme and dark-mode tests), the bench story spec (3 tests), the inspector component spec (7 behavior tests plus the theme and dark-mode tests), the inspector story spec (3 tests), the workflow canvas component spec (33 tests), the workflow canvas story spec (2 tests) and `workflow/i18n.spec.ts` (4 tests), and the app run passes (AC 25)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/studio/harness-agent-test-bench/harness-agent-test-bench.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-agent-test-bench.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-block-inspector/harness-block-inspector.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-block-inspector.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-workflow-canvas.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-workflow-canvas.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/i18n.spec.ts
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts

**C26** - Lint passes and both TypeScript gates pass (AC 26)
Proof: run lint | All files pass linting.
Proof: run spec-types | TypeScript: No errors found
Proof: run lib-types | TypeScript: No errors found

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| bench contract artifacts (6) | `.ts` C1 · `.html` C1 · `.scss` C2 · `theme.ts` C4 · README C9 · spec C1 | - |
| bench theme slots (14) | root C4 · head C4 · title C4 · pill C4 · body C4 · bubble C4 · bubbleSys C4 · bubbleUser C4 · bubbleAgent C4 · error C4 · meta C4 · foot C4 · input C4 · button C4 | - |
| bench data-testids (6) | agent-test-result C6 · agent-test-output C6 · agent-test-meta C6 · agent-test-input C6 · agent-test-run C6 · agent-test-error C6 | - |
| bench i18n keys (5) | test.title C6 · test.dryRun C6 · test.sample C6 · test.placeholder C6 · test.run C6 | - |
| bench public API (7) | selector C3 · agent C3 · input C3 · busy C3 · error C3 · result C3 · run C3 | - |
| bench contract members (7) | `@Dynamic` C8 · className C8 · uid C8 · locale C8 · refreshing C8 · enableDarkMode C8 · elementClass C8 | - |
| bench importers (2) | public-api C1 · library bench import C10 | - |
| bench stories (6) | Default C21 · Run result C21 · No agent C21 · Busy C21 · Error C21 · Dark mode C21 | - |
| inspector contract artifacts (6) | `.ts` C11 · `.html` C11 · `.scss` C12 · `theme.ts` C14 · README C19 · spec C11 | - |
| inspector theme slots (17) | root C14 · title C14 · empty C14 · field C14 · kind C14 · id C14 · input C14 · label C14 · routes C14 · route C14 · routeLabel C14 · routeValue C14 · routeCode C14 · exec C14 · execLegend C14 · execInput C14 · remove C14 | - |
| inspector data-testids (25) | inspector-title C16 · inspector-empty C16 · inspector-kind C16 · inspector-id C16 · inspector-label-input C16 · inspector-prompt-input C16 · inspector-model-input C16 · inspector-routes C16 · inspector-route-block C16 · inspector-route-cheap C16 · inspector-route-fallback C16 · inspector-route-agent C16 · inspector-exec C16 · inspector-exec-max-out C16 · inspector-exec-exit C16 · inspector-exec-cap C16 · inspector-exec-tools C16 · inspector-exec-runner C16 · inspector-exec-persona C16 · inspector-agent-select C16 · inspector-command-input C16 · inspector-condition-input C16 · inspector-options-input C16 · inspector-message-input C16 · inspector-remove C16 | - |
| inspector i18n keys (24) | title C16 · empty C16 · label C16 · prompt C16 · model C16 · routing.label C16 · routing.block C16 · routing.cheap C16 · routing.fallback C16 · routing.agent C16 · exec.label C16 · exec.maxOut C16 · exec.exit C16 · exec.cap C16 · exec.tools C16 · exec.runner C16 · exec.persona C16 · agent C16 · pickAgent C16 · command C16 · condition C16 · options C16 · message C16 · remove C16 | - |
| inspector public API (11) | selector C13 · block C13 · agents C13 · change C13 · remove C13 · routing C13 · exec C13 · patch C13 · patchConfig C13 · patchTools C13 · patchOptions C13 | - |
| inspector contract members (7) | `@Dynamic` C18 · className C18 · uid C18 · locale C18 · refreshing C18 · enableDarkMode C18 · elementClass C18 | - |
| inspector stories (9) | Default C21 · Empty C21 · Agent block C21 · Command block C21 · Branch block C21 · Human block C21 · Notify block C21 · Block kinds C21 · Dark mode C21 | - |
| importers and consumers (7) | public-api bench C1 · public-api inspector C11 · library bench import C10 · canvas inspector import C20 · canvas spec C20 · canvas story C20 · app page spec C20 | - |
| additive hooks (1) | bench `agent-test-error` C6 | - |
| entry README (2) | bench C22 · inspector C22 | - |
| shared roadmap state (3) | `roadmap.md` rows 78-79 C24 · `inventory.tsv` rows 78-79 C24 · row 80 out of scope C24 | - |
| gates (8) | unit-lib C25 · unit-app C25 · contract C24 · contract-state C24 · roadmap C24 · lint C26 · spec typecheck C26 · lib typecheck C26 | - |

- Claims naming a selector, a testid, an importer path, a consumer selector or a theme slot: C1, C3, C6, C10, C11, C13, C16, C20 - each has a contract-gate or unit proof that would fail if the name or path were lost

## Swept

- validation: n/a - neither screen validates input; the bench posts the typed prompt and the inspector emits typed patches
- failure modes: C7 - a bench call failure renders the `role="alert"` banner through `harnessErrorMessage` and resets `busy`; C17 - the inspector renders the empty state without a block and emits nothing until a block is bound
- idempotency: C7/C17 - `run()` re-reads the current `agent`; every inspector patch is computed against the currently bound block and the parent applies it, so re-emitting the same value is safe
- authorization: n/a - no route guard or credential handling; the bench and the inspector render what the caller binds
- concurrency: C7 - the bench subscription is tied to the component `DestroyRef` through `takeUntilDestroyed`; C17 - the inspector is pure and synchronous
- data lifecycle: C7 - `busy`/`error`/`result` transition per run; C17 - clearing an exec field drops its config key instead of storing an empty string, and siblings keep their values until the parent applies the patch
- dependency failure: C7 - the bench degrades to the error alert; the inspector depends only on its inputs
- state transitions: C6/C16 - the bench no-agent/busy/result/error states, the inspector empty/kind-specific/routing/exec states, and the dark palette reaction
- observability: C6/C16 - `role="alert"`, `role="status"`, `aria-label`, the `<fieldset>`/`<legend>` structure and the `inspector-*`/`agent-test-*` testids are the observable structure

## Handoff

- **Base commit:** `3bc56f6c8a4b7058c6bcdb58492fd3bddcafb127` (branch `newForAngularMigrations`, 2026-12-16; HEAD moved from `ba71e815` to `c47e515e` and then to `3bc56f6c` - the rows 11-12 closing commits - during this planning run, and the baselines were measured at this content with the sibling state consistent in the working tree, preserved unchanged)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib run green (7 files, 55 tests); app run green (75 files, 439 tests); lint green; both typechecks green; roadmap gate green (`check-roadmap: 173 rows, 48 ported, 71 pending, 3 done, 14 in spec, 37 excluded`); the new contract gate is green in default mode after the rows 78-79 assignment and red in `--contract` mode before implementation by design (6 errors: both flat files still present, both folders missing, the entry README does not name the two components)
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of both stories in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
