# REPORT — entry component contract port, harness-ui slice (agent test bench and block inspector)

**Base commit:** `3bc56f6c8a4b7058c6bcdb58492fd3bddcafb127` (branch `newForAngularMigrations`, 2026-12-16; HEAD moved from `ba71e815` to `c47e515e` and then to `3bc56f6c` — the rows 11-12 closing credential and integrations commits — during this planning run, and the baselines were measured at this content with the sibling state consistent in the working tree; the row 13 workspace-picker and the decisions/plan-table follow-up changes present in the working tree were preserved unchanged)

## Cross-reference and owner decision

This is the eleventh spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/entry-component-contract-port/` (rows 1-2) and
`workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/` (row 3), and the in-flight
slices under `entry-component-contract-port-harness-provider-manager/` (row 4),
`entry-component-contract-port-harness-memory-recovery/` (rows 5-6),
`entry-component-contract-port-recovery-card-genui-visual/` (rows 7-8),
`entry-component-contract-port-harness-decisions-plan-table/` (rows 9-10),
`entry-component-contract-port-scoped-credentials-integrations/` (rows 11-12),
`entry-component-contract-port-workspace-picker/` (row 13) and
`entry-component-contract-port-harness-agent-studio/` (rows 76-77). This spec takes the next two
`pending` in-scope rows in roadmap order: 78 (`HarnessAgentTestBench`) and 79
(`HarnessBlockInspector`). Both were re-verified as not ported before choosing: both still sit flat,
with no `.html`, `.scss`, `theme.ts`, README, `@Dynamic()` or `IDecafComponent`. Row 80
(`HarnessBlockPalette`) stays outside.

Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui,
atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

The shared roadmap rows 78-79 are set to
`in spec entry-component-contract-port-harness-test-bench-inspector` in `roadmap.md` (status and
spec column) and in `evidence/inventory.tsv` (the parent gate compares the two files, so both move
together). Row 80 stays untouched.

## Playbook: feature

Route: **spec** via `spec-lean`. Two harness-ui screens — one studio dry-run panel and one workflow
editor — reach the component contract in three sequential slices; their theme contracts, READMEs,
stories, the consumer selector re-points, evidence and the shared roadmap state ship with them. The
task's classification is the spec route (the program's own rules, the sibling specs and the task's
delivery list: plan, checks, report, prompts, frontend prompt, evidence and the contract gate).

## Trace

- Entry surface: `src/harness-ui/public-api.ts:311` exports `HarnessAgentTestBench` from the flat
  `./studio/harness-agent-test-bench.component` path and `:333` exports `HarnessBlockInspector` from
  the flat `./workflow/harness-block-inspector.component` path.
- Current state - bench: single file `src/harness-ui/studio/harness-agent-test-bench.component.ts`
  (203 lines) with an inline template at line 21 (53 lines), inline styles at line 75 (96 lines)
  and the class at line 174; no `theme.ts`, no README, no `@Dynamic()` and no `IDecafComponent`;
  `OnPush` already set at line 19; input `agent` at line 178; signals `input`/`busy`/`error`/`result`
  at 179-182; `run()` at 184-202; five data-testids; `#2563eb` at 130/156/157, `#6b7280` at
  102/123/168, `#b91c1c` at 162 and `#fff` at 158, with `--dcf-alias-*`/`color-mix` fallbacks.
- Current state - inspector: single file `src/harness-ui/workflow/harness-block-inspector.component.ts`
  (401 lines) with an inline template at line 18 (209 lines), inline styles at line 227 (102 lines)
  and the class at line 331; no `theme.ts`, no README, no `@Dynamic()`, no `IDecafComponent` and no
  data-testid at all; `OnPush` already set at line 16; inputs `block`/`agents` at 332-333; outputs
  `change`/`remove` at 335-336; `routing` 338-350; `exec` 352-365; `patch`/`patchConfig`/`patchTools`/
  `patchOptions` 367-400; `#6b7280` at 245/258/262/289/316 and `#b91c1c` at 323/325, with the same
  alias/`color-mix` fallbacks.
- Public contract - bench: selector `ngx-decaf-harness-agent-test-bench` (line 17); input `agent`
  (`AgentProfileView | undefined`, default `undefined`); signals `input`, `busy`, `error`, `result`;
  `run()` posting `HarnessUiApi.testAgent(agent.id, { input })`; no outputs. 5 data-testids.
- Public contract - inspector: selector `ngx-decaf-harness-block-inspector` (line 14); inputs
  `block` (`WorkflowBlock | undefined`) and `agents` (`AgentProfileView[]`, default `[]`); outputs
  `change` (`{ id, patch }`) and `remove` (`string`); computeds `routing` and `exec`; methods
  `patch`, `patchConfig`, `patchTools`, `patchOptions`. No data-testid hook; every spec and consumer
  selects BEM classes.
- Specs to migrate: bench spec (3 tests; class queries at 42, 71, 75, 84; barrel import at 3; testing
  helpers at 4-14, which become `../../testing/harness-ui-testing` and `../../api/types` paths);
  inspector spec (7 tests; class queries at 39, 42, 54, 55, 57, 77-79, 101-105, 151, 168, 174, 187,
  206; testing helpers at 3-11).
- Stories already carry the closing `Dark mode` export with the in-canvas toggle
  (`harness-agent-test-bench.stories.ts:117-135`, six exports, Error play class query at 110;
  `harness-block-inspector.stories.ts:135-153`, nine exports) and their story specs (3 tests each)
  import through the entry barrel.
- Consumers: the library imports the bench at
  `src/harness-ui/studio/harness-agent-library.component.ts:9` (rows 76-77 move that file and leave
  this line to this spec); the workflow canvas imports the inspector at
  `src/harness-ui/workflow/harness-workflow-canvas.component.ts:39` and hosts it at 678-683; the
  canvas spec queries `.harness-inspector__remove` (285) and `.harness-inspector__id` (323, 344);
  the canvas story plays query `.harness-inspector__kind` (49, 62); the app
  `workflow-canvas.page.spec.ts` queries `.harness-inspector__kind` twice (96, 104). The barrel-only
  `src/harness-ui/workflow/i18n.spec.ts:5` mounts the canvas (and through it the inspector) and needs
  no edit.
- The contract analog is the fresh same-entry `src/harness-ui/chat/session-activities/` (component,
  theme, template, README, spec; `@Dynamic()` at 49, `templateUrl`/`styleUrl` at 55-56,
  `IDecafComponent` at 58, the shared inputs at 65-73, `elementClass` at 93, dark effect at 95-100)
  and the `[class]="theme.slot"` convention at
  `src/harness-ui/providers/harness-provider-manager/harness-provider-manager.component.html:1-9`.
- i18n keys are already in `src/lib/i18n/data/{en,pt}.json`: five `harness.studio.test.*` keys and
  twenty-four `harness.workflow.inspector.*` keys; no key is added.

## Data shape

Two presentation screens. The bench maps its `agent` input and prompt signal into a
`testAgent(agent.id, { input })` request and renders the returned `AgentTestBenchResult`
(`output`, `provider`, `model`, `totalCost`, `currency`, summed tokens) or the mapped error. The
inspector projects its `block` input into the `routing` and `exec` display values and emits
`{ id, patch }` change events (label/prompt/model/agentId/command/condition/message/options or a
merged config) and `remove(block.id)`. The port changes neither the request nor the emitted shapes
nor the types in `src/harness-ui/api/types.ts`; only the storage location (folders), the styling
source (theme slots) and the hook surface (stable testids) change.

## Throughput

- Two components, one implementer, three sequential slices: S1 bench contract, S2 inspector
  contract, S3 stories/entry README/evidence/roadmap/gates.
- Parallel safety: this spec touches `src/harness-ui/public-api.ts` (one export line per slice) and
  `src/harness-ui/README.md` (one additive statement, once in S3), the two files every in-flight
  sibling slice also touches; every edit is additive on this spec's own lines. S2 owns the canvas
  import plus the canvas spec, canvas story and app page spec re-points; S1 owns the library's bench
  import (from whichever folder the library occupies). The two product folders
  (`studio/harness-agent-test-bench/`, `workflow/harness-block-inspector/`) are disjoint from every
  sibling folder.
- The scoped unit command runs once (7 files, 55 baseline tests) plus the app run (75 files, 439
  tests); the app run is needed because the workflow-canvas page spec asserts the inspector.

## Decision

One shape is settled by the owner decision and the repository contract: move both flat components
into their own folders, move markup and styles out, express the look through component `theme.ts`
slots with palette-only Tailwind classes, add `IDecafComponent` + `@Dynamic()` + the media-service
dark toggle, keep every behavior, i18n key and API call, write the READMEs and keep the stories. No
subagent proposals were needed: only one valid shape exists under the contract.

DECISION FLAGGED FOR REVIEW: two components in one spec vs separate specs — the two are the next
`pending` rows, both far below the established size ceiling (203 and 401 lines against the
1144-line precedent and the 801/856-line pair), their product folders are disjoint, and the shared
files (`public-api.ts`, entry README) are edited in sequence.

DECISION FLAGGED FOR REVIEW: move the flat files into per-component folders vs keeping them flat
with `theme.ts` beside them — the component skill scopes `theme.ts` to one component, every
delivered harness-ui slice used a folder, and the sibling agent-studio slice moves the two `studio/`
files the same way.

DECISION FLAGGED FOR REVIEW: 25 additive `inspector-*` data-testids replacing the class-only hook
surface (plus `agent-test-error` on the bench) vs keeping the old BEM class names as the theme hook
classes — the styling contract prefixes project-authored hooks with `dcf-`, and the inspector's own
spec, the canvas spec, the canvas story plays and the app page spec select the old names today;
stable testids keep every gesture proven without tying it to a style string. Precedent: the stable
hooks added by the rows 11-12 and 76-77 slices.

DECISION FLAGGED FOR REVIEW: keep the native `input`/`textarea`/`select`/`button`/`fieldset`/`dl`
markup vs replacing it with library primitives — the native controls carry the proven interaction,
disabled and accessibility contract and the story surface; the component skill's reuse rule applies
where an equivalent component exists, and every converted harness-ui sibling kept its native
controls.

DECISION FLAGGED FOR REVIEW: S1 updates the library's bench import from whichever location the
library occupies at implementation time (flat `./` before rows 76-77 land, moved `../` after) vs
requiring rows 76-77 to land first — the agent-studio slice records that "the row 78 spec will
later move that file and update this import line", and either landing order keeps the tree correct.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and read
`Components/Harness/Agent Test Bench` and `Components/Harness/Block Inspector` in light and dark:
the bench's default dry-run panel, the run-result output with its meta line, the busy state, the
error alert and the no-agent disabled run button; the inspector's default llm block with prompt,
model, routing and the execution fieldset, the empty state, the agent block with its picker, the
command/branch/human/notify blocks and the all-kinds gallery; both `Dark mode` stories enter dark
with the in-canvas toggle. It passes when the scoped specs and the contract gate are green; the
visual check is recorded as prose only, with no PNG
(`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`, 2026-12-16).

## Already there

Partially — both components, their specs and their stories exist and behave as specified; the
contract artifacts (`theme.ts`, `.html`, `.scss`, README, `@Dynamic()`, `IDecafComponent`, dark
toggle, palette-only styling) and the inspector's stable testid hook surface are missing.

## Baseline gates

At the planning tree (`c47e515e` plus the in-flight rows 12-13 working-tree changes and the sibling
spec folders):

- Scoped lib unit: 7 files, 55 tests passed (8.18 s) — bench component spec (3), bench story spec
  (3), inspector component spec (7), inspector story spec (3), workflow canvas component spec (33),
  workflow canvas story spec (2), `workflow/i18n.spec.ts` (4).
- App unit (`npm run test:app`): 75 files, 439 tests passed (30.33 s).
- Lint (`rtk proxy npm run lint`): `All files pass linting.`
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`:
  `TypeScript: No errors found`, exit 0.
- Parent roadmap gate after the rows 78-79 assignment:
  `check-roadmap: 173 rows, 48 ported, 71 pending, 3 done, 14 in spec, 37 excluded`, exit 0.
- New contract gate: green in default mode (`rows 78-79 assigned to this spec`), red in
  `--contract` mode before implementation by design (6 errors: both flat files still present, both
  folders missing, and the entry README does not name the two components). Commands and outputs:
  `evidence/index.md`.
- Spec validators: `validate_plan.py` 0 errors / 0 warnings; `validate_checks.py` 0 errors / 0
  warnings.

## Complexity

**5/10** — two independent screens (604 lines combined, 198 of them inline styles) move into folders
and are rebuilt on 31 theme slots (14 + 17) with palette-only Tailwind classes, gain
`IDecafComponent`/`@Dynamic()`/dark-mode wiring, two READMEs and theme/dark spec assertions; the
inspector's missing hook surface becomes a 25-testid contract that its own spec, the workflow canvas
spec, the canvas story plays and the app page spec must follow, and the bench's library import is a
cross-spec edge with rows 76-77; the full public contract (bench input/signals/run, inspector
inputs/outputs/computeds/methods, 31 testids across the two screens, 29 i18n keys and the `testAgent`
payload) stays intact; no route, consumer, persistence or public symbol change.

## Implementation (delivered 2026-12-16)

Three slices, one commit each, all gates rerun at the final head.

- **S1 — `147b21d3`, bench contract.** `HarnessAgentTestBench` moved into
  `src/harness-ui/studio/harness-agent-test-bench/` with `harness-agent-test-bench.component.ts`,
  `.html`, `.scss`, `theme.ts`, `.spec.ts` and `README.md`; the flat `.component.{ts,spec.ts}` are
  deleted. The class renders through `templateUrl`/`styleUrl`, keeps `OnPush`, the `agent` input,
  the `input`/`busy`/`error`/`result` signals and `run()`, and gains `IDecafComponent`
  (`className`, generated `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`),
  `@Dynamic()` and the media-service dark effect inside `untracked`. `theme.ts` holds the 14 slots
  (`bubbleSys`/`bubbleUser`/`bubbleAgent` repeat the `bubble` base) with palette-only Tailwind
  strings; every `--dcf-alias-*` fallback, `color-mix` literal and off-palette hex is gone and
  `#fff` became `text-white`. The five tests ids stay and `agent-test-error` is added. The spec
  moved with its relative imports (`../../testing/harness-ui-testing`, `../../api/types`), its four
  class queries now select testids, and it gained the theme-slot proof (every slot through the DOM
  from the theme constant) plus the media-stub dark-mode and `IDecafComponent` surface tests; the
  three behavior tests are unchanged. `public-api.ts` and the library bench import were updated;
  rows 76-77 had landed, so the library import became
  `../harness-agent-test-bench/harness-agent-test-bench.component`.
- **S2 — `098c9005`, inspector contract.** `HarnessBlockInspector` moved into
  `src/harness-ui/workflow/harness-block-inspector/` with the same six artifacts. The class keeps
  its selector, `block`/`agents` inputs, `change`/`remove` outputs, `routing`/`exec` computeds and
  the four patch methods, and gains the same `IDecafComponent`/`@Dynamic()`/dark wiring. `theme.ts`
  holds the 17 slots; the previously unused `label` slot now paints every field label span. The
  template exposes the 25 `inspector-*` testids, keeps the section `aria-label`, the `role="status"`
  empty state and the `<fieldset>`/`<legend>` execution block, and renders every
  `harness.workflow.inspector.*` key. The spec's class queries now select testids, and it gained
  the theme-slot proof (16 slots from a full llm block plus `empty` from an unbound mount), the
  media-stub dark-mode test and the `IDecafComponent` surface test; the seven behavior tests are
  unchanged in intent. The canvas import, its spec's three queries (`inspector-remove`,
  `inspector-id`), the canvas story's two plays and the app page spec's two queries
  (`inspector-kind`) were re-pointed; no `.harness-inspector__*` selector remains.
- **S3 — evidence and prose.** The bench story's Error play selects `[data-testid="agent-test-error"]`;
  the entry README names both components additively; `evidence/index.md` carries the real gate
  lines; this report records the delivery.

**Changed files.** `src/harness-ui/studio/harness-agent-test-bench/`
(`harness-agent-test-bench.component.{ts,html,scss,spec.ts}`, `theme.ts`, `README.md`),
`src/harness-ui/workflow/harness-block-inspector/`
(`harness-block-inspector.component.{ts,html,scss,spec.ts}`, `theme.ts`, `README.md`), the deleted
flat `src/harness-ui/studio/harness-agent-test-bench.component.{ts,spec.ts}` and
`src/harness-ui/workflow/harness-block-inspector.component.{ts,spec.ts}`, `src/harness-ui/public-api.ts`
(both export lines), `src/harness-ui/studio/harness-agent-library/harness-agent-library.component.ts`
(bench import line), `src/harness-ui/workflow/harness-workflow-canvas.component.ts` (inspector import
line), `src/harness-ui/workflow/harness-workflow-canvas.component.spec.ts` (three queries),
`src/stories/harness-ui/harness-workflow-canvas.stories.ts` (two plays),
`src/stories/harness-ui/harness-agent-test-bench.stories.ts` (Error play), `src/harness-ui/README.md`
(additive statement), `src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts` (two
queries), `evidence/index.md` and this report.

**Gate results at the final head** (one heavy job at a time):

| Gate | Result |
| --- | --- |
| Scoped lib unit | `Test Files 7 passed (7)`, `Tests 61 passed (61)`, 6.98 s |
| App unit (`npm run test:app`) | `Test Files 75 passed (75)`, `Tests 439 passed (439)`, 22.20 s |
| Lint (`rtk proxy npm run lint`) | `All files pass linting.`, exit 0 |
| Spec typecheck (`npx tsc -p tsconfig.spec.json --noEmit`) | no output, exit 0 |
| Lib typecheck (`npx tsc -p tsconfig.lib.json --noEmit --sourceMap`) | no output, exit 0 |
| Contract gate, default and `--contract` | `rows 78-79 assigned to this spec[, contract green]`, exit 0 |
| Parent roadmap gate | `check-roadmap: 173 rows, 48 ported, 68 pending, 3 done, 17 in spec, 37 excluded`, exit 0 |

**Live scenario (prose only, no screenshots — `POLICY.md` 2026-12-16).** The repository Storybook
dev server already running on `localhost:6006` was reused (never a second server). Walked light and
dark: `Components/Harness/Agent Test Bench` — Default, Run result (output plus
`provider / model · cost currency · tokens` meta line), No agent (run button disabled), Error
(`role="alert"` banner) and Dark mode (host carries `dcf-palette-dark`, in-canvas toggle);
`Components/Harness/Block Inspector` — Default (llm fields, routing rows, execution fieldset,
remove), Empty (`role="status"`), Agent block (agent picker, resolved agent route), Block kinds
(nine inspectors, each with its `inspector-kind`/`inspector-id`) and Dark mode (dark host plus
toggle). The workflow-canvas `Select node` play passes against the re-pointed `inspector-kind`
testid. At 390 px there is no horizontal overflow, the bench prompt row keeps one line with the
button beside it and the inspector keeps its `min-width: 14rem` host.

**Deviations from the plan.** None in scope or behavior. Notes: (a) the bench result wrapper lost
its unused `harness-test-bench__result` class (no rule existed; the testid is the contract and
`result` is not a themed slot); (b) the solid primary run button keeps its fill in both palettes
(`bg-primary-500 text-white`, per `decaf-angular-styling`) while every other colour carries its
`dark:` counterpart; (c) the library bench import was updated from the already-moved library path
because rows 76-77 had landed before S1; (d) the roadmap gate counts moved from the planning
baseline (68 pending / 17 in spec against 71 / 14) because sibling slices landed during the run.

DECISION FLAGGED FOR REVIEW: duplicated literal strings for `bubbleSys`/`bubbleUser`/`bubbleAgent`
(base classes repeated in each slot) vs composing them from the `bubble` slot at runtime — the
duplication keeps the `as const satisfies` literal contract and the theme-slot proof reads each
slot as one string; the criterion requires the variants to repeat the base.

DECISION FLAGGED FOR REVIEW: the inspector `routeValue` slot now paints
`text-gray-900 dark:text-white` where the old rule inherited `CanvasText` — criterion 15 requires
palette utilities with dark counterparts for every colour, so the inherited colour had to become
explicit.

DECISION FLAGGED FOR REVIEW: each slice commit also carries `graphify-out/GRAPH_REPORT.md` and
`graphify-out/graph.json` — the repository's lefthook `pre-commit` job runs `graphify update` and
stages the graph (repository/global rule, not this slice's edit).

## Tokens

- planner: not available
- implementer: not available (the harness exposes no token counts for this run)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None blocking — the two-row scope, the folder moves, the 25-testid inspector contract, the native
controls and the library-import sequencing are flagged above for the owner and do not stop the
deliverable.
