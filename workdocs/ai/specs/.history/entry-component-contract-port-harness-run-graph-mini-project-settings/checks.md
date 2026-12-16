# Entry component contract port — harness-ui slice: run graph mini and project settings checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/graph/run-graph-mini.component.spec.ts' --include='**/graph/run-graph-mini/run-graph-mini.component.spec.ts' --include='**/harness-run-graph-mini.stories.spec.ts' --include='**/projects/harness-project-settings.component.spec.ts' --include='**/projects/harness-project-settings/harness-project-settings.component.spec.ts' --include='**/harness-project-settings.stories.spec.ts' --include='**/harness-workspace-session.page.spec.ts'`
Run unit-app: `npm run test:app`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-harness-run-graph-mini-project-settings/check-harness-run-graph-mini-project-settings-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-harness-run-graph-mini-project-settings/check-harness-run-graph-mini-project-settings-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-harness-run-graph-mini-project-settings/plan.md`

23 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - RunGraphMini

**C1** - The mini folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports `RunGraphMini` from the folder path (AC 1)
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green
Proof: run contract-state | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec

**C2** - The mini class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` metadata, and its `.scss` holds only the `:host` block with no component rule, media query or keyframes (AC 2)
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/graph/run-graph-mini/run-graph-mini.component.spec.ts

**C3** - The selector, the four inputs and defaults, the no-output surface, the three signals, the three computeds, the public `load` method, the kept `OnPush` and the current JSDoc are preserved, and the 7 behavior tests drive the mini through the rendered DOM (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/graph/run-graph-mini/run-graph-mini.component.spec.ts
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green

**C4** - `theme.ts` exposes `IHarnessRunGraphMiniTheme` and `harnessRunGraphMiniTheme` with the 11 scalar slots `root`, `title`, `state`, `stateError`, `viewport`, `svg`, `edge`, `edgeDepends`, `node`, `nodeTitle`, `nodeStatus`, and the spec walks every slot through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/graph/run-graph-mini/run-graph-mini.component.spec.ts
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green

**C5** - The mini `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values, zero `color-mix` literals, zero Canvas/CanvasText/Highlight keywords, zero `--dcf-alias-*` fallbacks and zero relative `src/lib` imports; colours are palette utilities with `dark:` counterparts, the 220 px scroll cap is a viewport utility, the edge dashes are `stroke-dasharray` attributes (solid base, `5 4` depends), and the `.scss` holds no component rule (AC 5)
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green

**C6** - The translated visible title (`label` or `miniTitle`), the `aria-busy` root, the `role="status"`/`role="alert"`/`role="group"`/`role="img"` states, the viewport and svg `aria-label`s, the per-node `<title>`, the 18-character truncation and every `harness.graph.*` key stay wired, and the `run-graph-mini*` testids render (AC 6)
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/graph/run-graph-mini/run-graph-mini.component.spec.ts

**C7** - The loading, error and empty states, the supplied-graph precedence, the `rootTaskId` subtree, the `label` override, the node/edge summary and the axe-clean render are preserved, and the 7 behavior tests pass (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/graph/run-graph-mini/run-graph-mini.component.spec.ts

**C8** - The mini implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/graph/run-graph-mini/run-graph-mini.component.spec.ts
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green

**C9** - `public-api.ts` exports the mini from its folder path, `HarnessWorkspaceSessionPage` imports it from the folder path, the moved spec imports the testing helpers and theme and selects the new testids, the app page spec selects `run-graph-mini-svg` and its `title` nodes instead of `.harness-run-graph__*`, the page and story tag queries stay unchanged, and no file imports the flat mini path (AC 9)
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/workspace-session/workspace-session.page.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspace-session.page.spec.ts

### S2 - HarnessProjectSettings

**C10** - The settings folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports `HarnessProjectSettings` from the folder path (AC 10)
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green
Proof: run contract-state | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec

**C11** - The settings class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` metadata, and its `.scss` holds only the `:host` block with no component rule, media query or keyframes (AC 11)
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-project-settings/harness-project-settings.component.spec.ts

**C12** - The selector, the no-input/no-output surface, the nine signals, the `selectedProject` computed, the `form`, the eight public methods, the three private helpers, the kept `OnPush` and the current JSDoc are preserved, and the 18 behavior tests drive the component through the rendered DOM (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-project-settings/harness-project-settings.component.spec.ts
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green

**C13** - `theme.ts` exposes `IHarnessProjectSettingsTheme` and `harnessProjectSettingsTheme` with the 22 scalar slots `root`, `title`, `error`, `empty`, `summary`, `facts`, `fact`, `factWide`, `factTerm`, `factValue`, `pill`, `form`, `confirm`, `confirmText`, `actions`, `actionsForm`, `field`, `fieldControl`, `fieldTextarea`, `button`, `buttonGhost`, `saved`, and the spec walks every slot through the rendered DOM from the theme constant (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-project-settings/harness-project-settings.component.spec.ts
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green

**C14** - The settings `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values (`#ffffff` included), zero `color-mix` literals, zero Canvas/CanvasText/ActiveText/Highlight/Mark keywords, zero `--dcf-alias-*` fallbacks and zero relative `src/lib` imports; colours are palette utilities with `dark:` counterparts, the text-like fields follow the single focus pattern, the 480 px form collapse and the `[hidden]` form rule are utilities, and the `.scss` holds no component rule (AC 14)
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green

**C15** - Every translated label, `aria-busy`, the `role="status"`/`role="alert"` states, `aria-live`, the edit trigger `aria-expanded`/`aria-controls`, the label/`for` wiring and every `harness.projects.*`/`harness.common.*` key stay wired; the six existing testids plus `project-settings`, `settings-edit-panel`, `settings-error`, `settings-empty`, `settings-saved`, `settings-facts` and the dynamic `settings-fact-<key>` render; the five ids carry the `dcf-` prefix with matching `for`/`aria-controls`; and the three hosted child components keep their bindings (AC 15)
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-project-settings/harness-project-settings.component.spec.ts

**C16** - The load/empty/error states, the first-project selection and workspace catalog, the summary facts and their refresh, the edit panel reveal/prefill/reset/focus restore, the save pipeline and saved status, the workspace confirmation state machine (direct first assign, inline confirm, frozen picker, confirmed target wins, cancel restore), the disabled states and both axe renders are preserved, and the 18 behavior tests pass (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-project-settings/harness-project-settings.component.spec.ts

**C17** - The settings component implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, toggles the dark palette class from the media signal inside `untracked`, and its moved spec replaces every class query with testids and the two inline-CSS claims with `fieldTextarea` and `factTerm` theme-slot assertions (AC 17)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-project-settings/harness-project-settings.component.spec.ts
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green

**C18** - `public-api.ts` exports the settings from its folder path, `projects.page.ts` imports it from the folder path, `projects.page.spec.ts` imports it from the folder path and selects the new testids/ids instead of `.harness-project-settings__*` and `#settings-description`, the settings story keeps its 7 exports and `Dark mode` with the play re-pointed to `settings-saved`, the page and story specs otherwise stay unchanged, and no file imports the flat path or selects the old classes (AC 18)
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/projects/projects.page.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-project-settings.stories.spec.ts

**C19** - The settings README documents what it is, the consumer API (no inputs, no outputs, `IDecafComponent` members), the API flow, the workspace confirmation rule, the testid and `dcf-` id contract, the hosted children, the gotchas and the scoped spec command (AC 19)
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/projects/harness-project-settings/README.md` and read each named section

### S3 - entry README, evidence, roadmap and gates

**C20** - The entry README names `RunGraphMini` and `HarnessProjectSettings` among the `theme.ts`-converted components, additively, and keeps the remaining-inline parity statement true (AC 20)
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/README.md` and read the converted-screens statement

**C21** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 21)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-harness-run-graph-mini-project-settings/evidence/index.md` and read the implementation block

**C22** - Shared roadmap rows 84 and 85 are `in spec entry-component-contract-port-harness-run-graph-mini-project-settings` in `roadmap.md` and `evidence/inventory.tsv`, row 83 stays the canvas spec's and row 86 stays outside, and the roadmap and contract gates exit 0 in both modes at HEAD (AC 22)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green
Proof: run contract-state | check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec

**C23** - The scoped lib run passes the moved mini spec (7 behavior tests plus the theme, contract-surface and dark-mode tests), the moved settings spec (18 behavior tests plus those three), both story specs (3 and 2 tests) and the workspace-session page spec (10 tests); the app run passes with the re-pointed page specs; lint and both typechecks exit 0 (AC 23)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/graph/run-graph-mini/run-graph-mini.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-project-settings/harness-project-settings.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-run-graph-mini.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-project-settings.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspace-session.page.spec.ts
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/workspace-session/workspace-session.page.spec.ts
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/projects/projects.page.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (12) | mini `.ts` C1 · mini `.html` C2 · mini `.scss` C2 · mini `theme.ts` C4 · mini README C19 · mini spec C1 · settings `.ts` C10 · settings `.html` C11 · settings `.scss` C11 · settings `theme.ts` C13 · settings README C19 · settings spec C10 | - |
| mini theme slots (11) | table-driven over all 11 slots by the moved spec, asserted by C4 | - |
| settings theme slots (22) | table-driven over all 22 slots by the moved spec, asserted by C13 | - |
| mini testids (6) | table-driven over all 6 testids by the contract gate, asserted by C6 | - |
| settings testids (13) | table-driven over all 13 hooks (12 static testids plus the dynamic `settings-fact-<key>` expression) by the contract gate, asserted by C15 | - |
| settings `dcf-` ids (5) | table-driven over the 5 prefixed ids by the contract gate, asserted by C15 | - |
| mini a11y wiring (7) | `aria-busy` root C6 · status states C6 · error alert C6 · viewport group/`tabindex`/`aria-label` C6 · svg `role="img"`/summary C6 · node `<title>` C6 · visible title C6 | - |
| settings a11y wiring (10) | `aria-busy` C15 · status states C15 · `role="alert"` error/confirm C15 · `aria-live` C15 · edit `aria-expanded`/`aria-controls` C15 · label/`for` wiring C15 · select label C15 · textarea label C15 · branch label C15 · visibility label C15 | - |
| mini i18n keys (11) | table-driven over all 11 keys by the contract gate, asserted by C6 | - |
| settings i18n keys (22) | table-driven over all 22 keys by the contract gate, asserted by C15 | - |
| hosted children (3) | workspace picker C15 · scoped credentials C15 · scoped integrations C15 | - |
| importers (6) | `public-api.ts` mini C1 · `public-api.ts` settings C10 · workspace page C9 · projects page C18 · app page specs C9/C18 · two story plays C9/C18 | - |
| stories (15) | table-driven over all 15 exports (8 mini + 7 settings) by the two story specs, asserted by C9 and C18 | - |
| shared roadmap state (3) | `roadmap.md` rows 84/85 C22 · `inventory.tsv` rows 84/85 C22 · row 83 sibling and row 86 outside C22 | - |
| gates (9) | unit-lib C23 · unit-app C23 · contract C22 · contract-state C22 · roadmap C22 · lint C23 · spec typecheck C23 · lib typecheck C23 · graph layout/tests C9 | - |

- Claims naming a selector, a testid, a theme slot, an importer path or a consumer selector (C1, C3, C4, C6, C9, C10, C12, C13, C15, C17, C18) each have a contract-gate or unit proof that would fail if the name or path were lost

## Swept

- validation: C14/C15 - the branch field keeps its `maxlength="240"`, the visibility select keeps its three values, and the form controls stay label-bound
- failure modes: C16 - the project/workspace load errors render the error state; a failed save re-enables the form and shows the message
- idempotency: C16 - a repeated save with no workspace change calls only `updateProject`; a confirmed change applies the frozen target once
- authorization: n/a - no route, guard, credential or remote call beyond the harness API
- concurrency: C16 - one save at a time (`saving()` guard), subscriptions torn down through `takeUntilDestroyed`; the picker is frozen while a confirmation is pending
- data lifecycle: C16 - the local project row is updated in place after a save; selection resets the form and the saved flag
- dependency failure: C16 - the workspace catalog failure leaves the picker with the current value shown as unknown
- state transitions: C16 - read-only -> editing -> saving -> saved, and the workspace confirmation pending/confirmed/cancelled transitions
- observability: C6/C15 - the status and alert roles, the aria wiring and the stable testids are the observable structure

## Handoff

- **Base commit:** `55f90bc1da70153bed4510292ceba19c69e31e8d` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries rows 80-81's in-flight implementations, row 80's `public-api.ts`/`README.md` edits and the sibling spec folders, preserved unchanged by this planner)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set, created after the coordinator's solo-spec correction); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib run green (5 files, 40 tests); app run green (75 files, 439 tests); lint green; both typechecks exit 0; roadmap gate green after the rows 84-85 assignment (`check-roadmap: 173 rows, 48 ported, 65 pending, 3 done, 20 in spec, 37 excluded`); the new gate is green in default mode after the assignment and red in `--contract` mode before implementation by design (the flat files and specs are still present and both folders are missing)
- **Abandoned:** the first planning pass paired rows 83-84 in a single spec; the coordinator's 2026-12-16 correction split row 83 into its own canvas spec and moved row 84 here with row 85
- **Walked:** not walked by the planner - the implementer may note visual checks of both stories in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
