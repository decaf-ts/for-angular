# Entry component contract port — harness-ui slice: decisions and plan table checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/harness-decisions*.spec.ts' --include='**/harness-plan-table*.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-harness-decisions-plan-table/check-harness-decisions-plan-table-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-harness-decisions-plan-table/check-harness-decisions-plan-table-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-harness-decisions-plan-table/plan.md`

21 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - HarnessDecisionsComponent

**C1** - The decisions folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports the class and the `HarnessDecision` type from the folder path (AC 1)
Proof: run contract | check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec, contract green

**C2** - The decisions class renders through `templateUrl`/`styleUrl` with no inline `template:` or `styles:` property and the `.scss` holds only the host display rule (AC 2)
Proof: run contract | check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec, contract green

**C3** - The selector, the `decisions` input default `[]`, the `choose`/`discuss` outputs with their payloads, the kept `OnPush`, the protected helpers and the exported `HarnessDecision` shape are unchanged, and the spec drives the input and the DOM (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/chat/harness-decisions/harness-decisions.component.spec.ts
Proof: run contract | check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec, contract green

**C4** - The decisions spec imports the `decision` fixture from `../../evals/eval-fixtures`, the fixture module is unchanged, and the 7 component tests pass (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/chat/harness-decisions/harness-decisions.component.spec.ts
Proof: run contract | check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec, contract green

**C5** - `theme.ts` exposes `IHarnessDecisionsTheme` and `harnessDecisionsTheme` with the 29 slots and the three keyed maps (`kindTone` 2 keys, `statusTone` 2, `accent` 5), and the spec asserts every slot and key through the rendered DOM from the theme constant (AC 5)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/chat/harness-decisions/harness-decisions.component.spec.ts
Proof: run contract | check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec, contract green

**C6** - The decisions `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values, zero `color-mix`/`Highlight` literal fallbacks and zero relative `src/lib` imports (AC 6)
Proof: run contract | check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec, contract green

**C7** - Every decisions data-testid is preserved (`chat-decisions`, `chat-decisions-count`, `chat-decision-<id>` with `data-status`, `chat-decision-option-<id>-<index>`, `chat-decision-discuss-<id>`, `chat-decision-chosen-<id>`, `chat-decisions-empty`) and `chat-decision-status-<id>` plus `chat-decision-option-index-<id>-<index>` render; the spec queries testids and the theme constant only (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/chat/harness-decisions/harness-decisions.component.spec.ts
Proof: run contract | check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec, contract green

**C8** - The empty state with count 0, count, question/kind/header/status, options with consequence and estimate, the recommendation badge, A/B/C badges, `choose`, `discuss` for pending only, read-only settled cards with chosen/`decidedBy`, disabled settled options and the pass/fail tone are preserved, and the 7 component tests pass (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/chat/harness-decisions/harness-decisions.component.spec.ts

**C9** - The decisions component implements `IDecafComponent` (`className`, `uid` defaulting to the generated id, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 9)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/chat/harness-decisions/harness-decisions.component.spec.ts
Proof: run contract | check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec, contract green

**C10** - The decisions README documents what it is, the consumer API, the decision/option/status and recommendation/chosen rules, the i18n keys, the data-testid contract, the gotchas and the spec command (AC 10)
Proof: run contract | check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/chat/harness-decisions/README.md` and read each named section

### S2 - HarnessPlanTableComponent

**C11** - The plan-table folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports the class and the two types from the folder path (AC 11)
Proof: run contract | check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec, contract green

**C12** - The plan-table class renders through `templateUrl`/`styleUrl` with no inline `template:` or `styles:`, keeps its selector, the `steps` input default `[]`, no outputs and the kept `OnPush`, renders the explicit empty state with no table for an empty input, and renders a semantic numbered table with `th scope="col"` and `data-status` rows in order (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/chat/harness-plan-table/harness-plan-table.component.spec.ts
Proof: run contract | check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec, contract green

**C13** - `theme.ts` exposes `IHarnessPlanTableTheme` and `harnessPlanTableTheme` with the 13 slots and `stateTone` keyed by all three statuses, the spec asserts every slot and key through the DOM, the `#15803d` fallback is gone, and the own files carry zero off-palette hex values and zero relative `src/lib` imports (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/chat/harness-plan-table/harness-plan-table.component.spec.ts
Proof: run contract | check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec, contract green

**C14** - `chat-plan-table`, `chat-plan-count`, `chat-plan-step-<index>` with `data-status` and `chat-plan-empty` are preserved, `chat-plan-state-<index>` renders, and the spec's `.plan-state` query is replaced with testid/theme-constant assertions with its 3 tests kept (AC 14)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/chat/harness-plan-table/harness-plan-table.component.spec.ts
Proof: run contract | check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec, contract green

**C15** - The plan-table component implements `IDecafComponent` with the six members, carries `@Dynamic()` and the media-service dark toggle, and its README documents what it is, the consumer API, the empty/numbering/status rules, the i18n keys including the `harness.chat.plan.state.` prefix, the data-testid contract, the gotchas and the spec command (AC 15)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/chat/harness-plan-table/harness-plan-table.component.spec.ts
Proof: run contract | check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/chat/harness-plan-table/README.md` and read each named section

### S3 - Stories, entry README, evidence, shared roadmap and gates

**C16** - Both stories keep all 10 current exports (decisions: Default, Approval, States, Empty, Long content; plan table: Default, Empty, Long content) and each closes with a `Dark mode` story that enters dark and carries the in-canvas toggle; both module JSDoc blocks keep the characteristics enumeration; both story specs pass unchanged (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-decisions.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-plan-table.stories.spec.ts
Proof: run contract | check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec, contract green

**C17** - The entry README names the decisions surface and the plan table among the `theme.ts`-converted components, additively, and keeps the remaining-inline parity statement true (AC 17)
Proof: run contract | check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/README.md` and read the converted-screens statement

**C18** - The evidence index records the scoped lib unit run, lint, the spec typecheck and the lib typecheck with their exit status at the reviewed HEAD, plus both contract-gate modes and the roadmap gate (AC 18)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-harness-decisions-plan-table/evidence/index.md` and read the gate blocks

**C19** - Shared roadmap rows 9 and 10 are `in spec entry-component-contract-port-harness-decisions-plan-table` in `roadmap.md` and `evidence/inventory.tsv`, row 11 stays outside this spec, and the roadmap and contract gates exit 0 at HEAD (AC 19)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract | check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec, contract green
Proof: run contract-state | check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec

**C20** - The scoped lib run passes the four lib specs (decisions component 7 tests, decisions story 3, plan-table component 3, plan-table story 3): 4 files, 16 tests (AC 20)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/chat/harness-decisions/harness-decisions.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-decisions.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/chat/harness-plan-table/harness-plan-table.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-plan-table.stories.spec.ts

**C21** - Lint passes and both TypeScript gates pass (AC 21)
Proof: run lint | All files pass linting.
Proof: run spec-types | TypeScript: No errors found
Proof: run lib-types | TypeScript: No errors found

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| decisions contract artifacts (6) | `.ts` C1 · `.html` C1 · `.scss` C2 · `theme.ts` C5 · README C10 · spec C1 | - |
| decisions theme slots (29) | root C5 · header C5 · title C5 · count C5 · card C5 · cardHead C5 · kind C5 · kindTone C5 · headerText C5 · status C5 · statusTone C5 · accent C5 · question C5 · options C5 · option C5 · optionChosen C5 · optionRecommended C5 · optionIndex C5 · optionIndexActive C5 · optionContent C5 · optionLabel C5 · recommendation C5 · consequence C5 · estimate C5 · actions C5 · button C5 · chosen C5 · chosenBy C5 · empty C5 | - |
| decisions kindTone keys (2) | question C5 · approval C5 | - |
| decisions statusTone keys (2) | pass C5 · fail C5 | - |
| decisions accent keys (5) | pending C5 · answered C5 · approved C5 · rejected C5 · cancelled C5 | - |
| decisions public API (3) | `decisions` C3 · `choose` C3 · `discuss` C3 | - |
| decisions exported type (1) | `HarnessDecision` C3 | - |
| decisions contract members (7) | `@Dynamic` C9 · className C9 · uid C9 · locale C9 · refreshing C9 · enableDarkMode C9 · elementClass C9 | - |
| decisions data-testids (9) | chat-decisions C7 · chat-decisions-count C7 · chat-decision-`<id>` C7 · chat-decision-option-`<id>-<index>` C7 · chat-decision-discuss-`<id>` C7 · chat-decision-chosen-`<id>` C7 · chat-decisions-empty C7 · chat-decision-status-`<id>` C7 · chat-decision-option-index-`<id>-<index>` C7 | - |
| plan-table contract artifacts (6) | `.ts` C11 · `.html` C11 · `.scss` C12 · `theme.ts` C13 · README C15 · spec C11 | - |
| plan-table theme slots (13) | root C13 · header C13 · icon C13 · title C13 · count C13 · table C13 · columnHeader C13 · columnNumber C13 · columnState C13 · number C13 · label C13 · state C13 · empty C13 | - |
| plan-table stateTone keys (3) | pending C13 · in_progress C13 · completed C13 | - |
| plan-table public API (2) | selector C12 · `steps` C12 | - |
| plan-table exported types (2) | `HarnessPlanStep` C12 · `HarnessPlanStepStatus` C12 | - |
| plan-table contract members (7) | `@Dynamic` C15 · className C15 · uid C15 · locale C15 · refreshing C15 · enableDarkMode C15 · elementClass C15 | - |
| plan-table data-testids (5) | chat-plan-table C14 · chat-plan-count C14 · chat-plan-step-`<index>` C14 · chat-plan-empty C14 · chat-plan-state-`<index>` C14 | - |
| export paths (2) | public-api decisions C1 · public-api plan-table C11 | - |
| stories (10) | decisions Default C16 · Approval C16 · States C16 · Empty C16 · Long content C16 · Dark mode C16 · plan-table Default C16 · Empty C16 · Long content C16 · Dark mode C16 | - |
| entry README (2) | decisions C17 · plan table C17 | - |
| gates (6) | unit-lib C20 · lint C21 · spec typecheck C21 · lib typecheck C21 · contract C19 · roadmap C19 | - |
| shared roadmap state (3) | `roadmap.md` rows 9-10 C19 · `inventory.tsv` rows 9-10 C19 · row 11 out of scope C19 | - |
| evidence index (1) | gate and command blocks C18 | - |

- Claims naming a selector, a type or a testid: C1, C3, C11, C12, C14 - each has a contract-gate or unit proof that would fail if the name were lost

## Swept

- validation: n/a - neither component validates input; decisions renders what the host supplies and gates only on `status`
- failure modes: C8 - settled decisions disable their options and hide the discuss action; an absent or blank header/consequence/estimate renders nothing extra
- idempotency: n/a - presentation-only; choosing or discussing only emits an intent to the host
- authorization: n/a - no data access, route or host API
- concurrency: n/a - both components are pure projections of their inputs
- data lifecycle: n/a - nothing is persisted; no local state survives a re-render
- dependency failure: C8, C12 - a missing translation key resolves through the shipped catalog; an empty input renders the explicit empty state, never a fabricated card or table
- state transitions: C8, C12 - pending → settled decisions switch to read-only with their chosen line; plan step statuses paint their tone while the row keeps `data-status`
- observability: C7, C14 - `role="status"` on both empty states, `role="list"` on the options and the semantic table with `th scope="col"` remain the observable structure

## Handoff

- **Base commit:** `7c37a2258652cf04bb467c8ae881503cec744ec5` (branch `newForAngularMigrations`, 2026-12-16; the sibling rows 5-6 slice committed `7c37a225` during this planning run)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib unit green (4 files, 16 tests); lint green; both typechecks green; roadmap gate green (173 rows); the new contract gate is green in default mode after the rows 9-10 assignment and red in `--contract` mode before implementation by design
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of both Storybook stories in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
