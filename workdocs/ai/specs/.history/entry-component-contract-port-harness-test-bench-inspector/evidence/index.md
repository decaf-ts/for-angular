# Evidence index — entry component contract port, harness-ui slice (agent test bench and block inspector)

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`3bc56f6c8a4b7058c6bcdb58492fd3bddcafb127` (the rows 11-12 closing credential and integrations
commits, which landed during this planning run; the first scoped measurements ran while row 12's
move was mid-flight and the final baselines ran at this content with the move complete and
consistent). The working tree also carries the in-flight row 13 workspace-picker and
decisions/plan-table follow-up changes and the sibling spec folders, which this planner preserved
unchanged.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o
roadmap, commita e para, eu reviso e libero pra vc continuar".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen rows

- Roadmap row 78 of 173, newest-to-oldest order: `HarnessAgentTestBench`
  (`ngx-decaf-harness-agent-test-bench`), added 2026-12-09 in `f5e824eb`, entry `harness-ui`. Source:
  `src/harness-ui/studio/harness-agent-test-bench.component.ts` (203 lines; inline template at 21,
  inline styles at 75, class at 174), component spec (3 tests), story
  `src/stories/harness-ui/harness-agent-test-bench.stories.ts` (meta at 19, six exports including
  the closing `Dark mode` at 117-135) and its 3-test story spec, export at
  `src/harness-ui/public-api.ts:311`.
- Roadmap row 79: `HarnessBlockInspector` (`ngx-decaf-harness-block-inspector`), added 2026-12-09 in
  `f5e824eb`, same order. Source:
  `src/harness-ui/workflow/harness-block-inspector.component.ts` (401 lines; inline template at 18,
  inline styles at 227, class at 331), component spec (7 tests), story
  `src/stories/harness-ui/harness-block-inspector.stories.ts` (meta at 67, nine exports including
  the closing `Dark mode` at 135-153) and its 3-test story spec, export at
  `src/harness-ui/public-api.ts:333`.
- Roadmap notes for both rows: no `.html`, `.scss`, `theme.ts`, README, `@Dynamic()` or
  `IDecafComponent`; off-palette hex `#2563eb,#6b7280,#b91c1c` (bench, plus `#fff`) and
  `#6b7280,#b91c1c` (inspector) with `--dcf-alias-*`/`color-mix` fallbacks; `saaskit: none` for
  both.
- Not taken: row 80 (`HarnessBlockPalette`) — the next pending row; it takes its own spec. Rows 4-13
  are already `in spec` under six sibling specs, and rows 76-77 are `in spec` under the
  agent-studio slice this spec sequences against.
- Planner assignment applied to the shared roadmap: rows 78-79 are
  `in spec entry-component-contract-port-harness-test-bench-inspector` in the parent `roadmap.md`
  (status and spec column) and in `evidence/inventory.tsv` (status column). Row 80 stays untouched.
- Re-verification before choosing: both components still sit flat on 2026-12-16 (no folder, no
  `.html`, no `.scss`, no `theme.ts`, no README, no `@Dynamic()`, no `IDecafComponent`), so neither
  is already ported.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `HarnessAgentTestBench`, `HarnessBlockInspector`, `harness-agent-test-bench` and
  `harness-block-inspector` across the checkout: matches only in `README.md:887,890` and
  `workdocs/5-HowToUse.md:633,636`, both catalog tables naming the same tags and the same API
  (`agent` input; `block`/`agents` inputs, `change`/`remove` outputs).
- No component source file exists for either class in the reference checkout, so there is no
  partially migrated counterpart to compare; the port is contract alignment in this repository.
  The roadmap records `saaskit: none` for both rows; the catalog mention is documentation only and
  was inspected as the owner asked.

## Shared-checkout note

The checkout is shared with the in-flight sibling slices of the series: HEAD moved from `ba71e815`
to `c47e515e` during this planning run (the rows 11-12 credential commit), row 12's integrations
move and row 13's workspace-picker changes are present in the working tree, rows 5-10 are `in spec`,
and rows 76-77 are `in spec` under the agent-studio slice. This planner changed only this spec
folder, roadmap rows 78-79 and inventory rows 78-79, and preserved every sibling line in
`src/harness-ui/public-api.ts`, `src/harness-ui/README.md`, the roadmap and the inventory. The
baselines were re-run green after the sibling state became consistent, so the recorded numbers match
the current tree.

## Baseline gates at the planning tree

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-agent-test-bench*.spec.ts' --include='**/harness-block-inspector*.spec.ts' --include='**/harness-workflow-canvas*.spec.ts' --include='**/workflow/i18n.spec.ts'` | 7 files, 55 tests passed; 8.18 s |
| App unit | `npm run test:app` | 75 files, 439 tests passed; 30.33 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 71 pending, 3 done, 14 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-test-bench-inspector/check-harness-test-bench-inspector-contract.mjs` | `check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-harness-test-bench-inspector-contract.mjs --contract` | expected RED before the implementation — 6 errors: both flat files still present, both folders missing, the entry README does not name `HarnessAgentTestBench` or `HarnessBlockInspector` |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-harness-test-bench-inspector --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-harness-test-bench-inspector --root .` | 0 error(s), 0 warning(s), exit 0 |

Scoped lib unit files: `harness-agent-test-bench.component.spec.ts` (3 tests),
`harness-agent-test-bench.stories.spec.ts` (3), `harness-block-inspector.component.spec.ts` (7),
`harness-block-inspector.stories.spec.ts` (3),
`harness-workflow-canvas.component.spec.ts` (33),
`harness-workflow-canvas.stories.spec.ts` (2) and `harness-ui/workflow/i18n.spec.ts` (4).

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/harness-agent-test-bench*.spec.ts' --include='**/harness-block-inspector*.spec.ts' --include='**/harness-workflow-canvas*.spec.ts' --include='**/workflow/i18n.spec.ts'` | 7 files, 55+ tests passed |
| 2 | App unit | `npm run test:app` | 75 files, 439+ tests passed |
| 3 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 4 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` |
| 5 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` |
| 6 | Contract (state) | `node .../check-harness-test-bench-inspector-contract.mjs` | `rows 78-79 assigned to this spec`, exit 0 |
| 7 | Contract (gate) | `node .../check-harness-test-bench-inspector-contract.mjs --contract` | exit 0 after the implementation |
| 8 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |

## Implementation evidence (filled by the implementer at delivery)

Implementer run: 2026-12-16, branch `newForAngularMigrations`, commits `147b21d3` (S1, bench),
`098c9005` (S2, inspector) and the S3 evidence commit. Slices are sequential; the scoped and app
runs below are the final-head reruns after S3's selector/README edits.

- Scoped lib unit at the reviewed HEAD:
  `npm run test:fast -- --include='**/harness-agent-test-bench*.spec.ts' --include='**/harness-block-inspector*.spec.ts' --include='**/harness-workflow-canvas*.spec.ts' --include='**/workflow/i18n.spec.ts'`
  -> `Test Files 7 passed (7)`, `Tests 61 passed (61)`, duration 6.98 s (bench component 6,
  bench story 3, inspector component 10, inspector story 3, canvas component 33, canvas story 2,
  i18n 4).
- App unit: `npm run test:app` -> `Test Files 75 passed (75)`, `Tests 439 passed (439)`,
  duration 22.20 s.
- Lint: `rtk proxy npm run lint` -> `All files pass linting.`, exit 0.
- Spec typecheck: `npx tsc -p tsconfig.spec.json --noEmit` -> no output, exit 0.
- Lib typecheck: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` -> no output, exit 0.
- Contract gate: `node .../check-harness-test-bench-inspector-contract.mjs` ->
  `check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec`, exit 0;
  with `--contract` ->
  `check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green`,
  exit 0.
- Parent roadmap gate: `node .../check-roadmap.mjs` ->
  `check-roadmap: 173 rows, 48 ported, 68 pending, 3 done, 17 in spec, 37 excluded`, exit 0 (the
  pending/in-spec counts moved from the planning baseline because sibling slices landed during the
  run).
- Visual check (prose, no screenshots per `POLICY.md` 2026-12-16): the repository Storybook dev
  server already up on `localhost:6006` was reused; `Components/Harness/Agent Test Bench`
  (Default, Run result, No agent, Error, Dark mode) and
  `Components/Harness/Block Inspector` (Default, Empty, Agent block, Block kinds, Dark mode) were
  walked light and dark: the bench renders the conversation, the meta line and the `role="alert"`
  failure, and its run button is disabled without an agent; the inspector renders the llm fields,
  the routing rows, the execution fieldset, the agent picker and the nine-kind gallery; both
  `Dark mode` stories enter dark (host carries `dcf-palette-dark`). The workflow-canvas `Select
  node` play passes against the re-pointed `inspector-kind` testid. At 390 px there is no
  horizontal overflow, the bench prompt row keeps its single line and the inspector keeps its
  14rem host minimum.
