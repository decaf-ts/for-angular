# Verification — entry component contract port, charts slice: apex line and pie

Reviewer run: 2026-12-17. Worktree `.claude/worktrees/eccp-wave3`, branch `spec/eccp-wave3`,
base `c4170369`, head `048e9584` (lane F commits `c5e84ea4` S1, `048e9584` S2).
Verdict: **APPROVED**, 0 blocking findings. Every gate below ran at that head, from the worktree
root, one heavy job at a time; output lines are the ones the commands printed.

Placement note: the dispatch carried by the AI-memory reviewer prompt says the reviewer writes only
under `evidence/`; the `REVIEWER-PROMPT.md` names `verification.md` in the spec folder and a
`## Tokens` line in `REPORT.md`. This file is the resolution: review evidence lives at
`evidence/verification.md`, `REPORT.md` and `checks.md` were not edited. Sibling lanes resolved the
same conflict identically (`entry-component-contract-port-builder-dashboard/evidence/verification.md`).

## Lane boundary

`git log --oneline c4170369..HEAD -- src/charts` lists only lane F commits; the whole
`git diff c4170369..HEAD -- src/charts` is four files (two new specs, two READMEs, +331/-3). Other
lanes' uncommitted work in this worktree (`src/files`, `src/terminal`, `src/stories/...`,
`src/agent`, roadmap rows) was present during the gates below and broke none of them: the scoped
run, lint and both typechecks are green with it in the tree.

## Live scenario at HEAD

`npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'`

```text
Test Files  8 passed (8)
     Tests  56 passed (56)
  Duration  5.92s
```

A second run repeated the result: `Test Files 8 passed (8)`, exit 0, `Duration 6.57s`. The two new
wrapper specs each create their wrapper through `@decaf-ts/for-angular/charts` and assert against
the live ApexCharts instance; the `→` rows below are the ones the runner printed for them.

## Checks

| Check | Proof (at head) | Result |
| --- | --- | --- |
| C1 line wrapper shape | `check-apex-line-pie-contract.mjs --contract` → `contract green`, exit 0; `find src/charts/components/apex/line src/charts/components/apex/pie -type f` → class + spec only, no `theme.ts`/template/scss; `git diff c4170369..HEAD -- src/charts/components/apex/line/apex-line-chart.component.ts` empty | pass |
| C2 line spec proof | scoped run: `✓ src/charts/components/apex/line/apex-line-chart.component.spec.ts (2 tests)`, `Tests 56 passed (56)`; spec read in full: barrel import, live `chart().w.config.chart?.type === 'line'`, `colors[0] === '#4c25b8'`, seven slots through the DOM in READ/UPDATE/empty states, `isSignal` + writes on `data`/`config`/`handlers`/`events`, data write asserted on the live categories, config write on the `[role="img"]` `aria-label`, `fixture.destroy()` before `vi.unstubAllGlobals()`, no `vi.mock('apexcharts')` | pass |
| C3 family README line | contract gate green; `grep -n 'apex-line-chart.component.spec.ts' src/charts/components/apex/apex-chart/README.md` → the Tests paragraph, beside base/bar/helper specs | pass |
| C4 pie wrapper shape | same gate and `find` as C1 for `pie`; wrapper `.ts` unchanged in the diff | pass |
| C5 pie spec proof | scoped run: `✓ src/charts/components/apex/pie/apex-pie-chart.component.spec.ts (2 tests)`; spec read in full: live `chart().w.config.chart?.type === 'donut'`, slice labels `['Desktop','Mobile']` then `['Desktop','Tablet']` after the `data` write, same slots/models/registries/aria-label/teardown pattern | pass |
| C6 family README pie | contract gate green; `grep` finds `apex-pie-chart.component.spec.ts` in the Tests paragraph | pass |
| C7 entry README sentence | `grep -rn 'restricted to bars' src/charts src/stories/charts` → no match (working tree, not only appended); the replacement reads "Every wrapper selects its family, and the base selector renders bars by default." — true: `APEX_DEFAULT_TYPE = 'bar'` (`src/charts/components/apex/apex-config.ts:26`) and five wrappers override `chartType`; the paragraph still points at `components/apex/apex-chart/README.md` (`src/charts/README.md:219`) | pass |
| C8 delivery gates | contract default → `rows 20, 21 assigned to entry-component-contract-port-apex-line-pie`, exit 0; contract `--contract` → same line plus `contract green`, exit 0; roadmap → `check-roadmap: 173 rows, 48 ported, 30 pending, 54 done, 4 in spec, 37 excluded`, exit 0; scoped run 8 files / 56 tests; `rtk proxy npm run lint` → `All files pass linting.`, exit 0; `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → no diagnostics, exit 0 each; `checks.md` C8 outputs match | pass |

## Roadmap state

`roadmap.md` and `evidence/inventory.tsv` (uncommitted worktree edits, orchestrator-owned) read
`in spec entry-component-contract-port-apex-line-pie` for rows 20 and 21 in both files; row 19 stays
`done ac45a540` and row 22 `pending`. `check-roadmap.mjs` exits 0.

## Contract items on the code

- `src/charts/components/apex/line/` and `.../pie/` hold only their wrapper `.ts` and the new
  `.component.spec.ts`; no `theme.ts`, template or stylesheet was added to either folder.
- Both wrappers keep selector, `@Dynamic()`, `OnPush`, `extends DcfApexChartComponent`, their family
  value and the family `templateUrl`/`styleUrl` (files unchanged by the lane).
- The family README keeps `What it is`, `Consumer API`, `Families and configuration`,
  `Behavior contracts`, `Gotchas` and `Tests`, documents all six classes and now names both wrapper
  specs in its Tests section.
- `src/charts/README.md` carries no "restricted to bars" statement and still points at
  `components/apex/apex-chart/README.md`.
- `src/charts/public-api.ts` and `src/stories/charts/apex-chart.stories.ts` are unchanged
  (`git diff --stat c4170369..HEAD` empty for both); the story registers both classes and keeps the
  `Dark mode` entry (`src/stories/charts/apex-chart.stories.ts:6-7,54-56,161-162`).
- `evidence/index.md` records every gate command with its output; no image exists in the spec folder
  (contract gate `assertNoScreenshots` green).

## Flagged decision judged: `w.globals.categoryLabels` vs `w.config.xaxis.categories`

Sound, not a weakened proof. The bar builder sets no `xaxis.type`; the line builder sets
`xaxis.type: 'category'` (`src/charts/components/apex/apex-options.ts:229-230`). A probe with the
real ApexCharts 8.9.2 browser build and the exact builder output shows the normalization:

```text
--- line ---
options.xaxis = {"type":"category","categories":["Jan","Feb"]}
w.config.xaxis.type = numeric
w.config.xaxis.categories = []
w.globals.categoryLabels = ["Jan","Feb"]
--- bar ---
options.xaxis = {"type":"(unset)","categories":["Jan","Feb"]}
w.config.xaxis.type = category
w.config.xaxis.categories = ["Jan","Feb"]
w.globals.categoryLabels = []
```

(`node /tmp/apex-probe/probe.cjs`, probe script outside the repo; options produced by esbuild-bundled
`src/charts/components/apex/apex-options.ts`.) For the line family `w.config.xaxis.categories` is
empty by ApexCharts' own normalization, so asserting it would be impossible; `globals.categoryLabels`
is the live rendered category surface, and the spec's `['Jan', 'Mar']` expectation against the
initial `['Jan', 'Feb']` fails if the `data` write does not reach the chart.

## Code review

`code-reviewer` skill applied (SKILL.md + `rules/universal.md` + `languages/typescript.md`;
`pr_analyzer.py`, `code_quality_checker.py`).

- No security, async, resource or exception-handling finding. The analyzer's two CRITICAL
  "hardcoded secret or connection string" hits are its hex-string heuristic firing on
  `FIRST_TOKEN = '#4c25b8'`, the design-token palette value also present in the delivered bar spec:
  false positive, no secret.
- `code_quality_checker`: line spec 96/100, pie spec 100/100; the only smells are magic numbers
  `1280` and `3000` inside the fixture harness, identical to the delivered bar baseline; test
  fixtures may hardcode expectations (skip rule), and naming them would diverge from the pattern
  this slice copies.
- Analyzer commit-format warnings (including `048e958`) do not apply: the repository rule is
  `DECAF-26 <type>(<scope>): <summary>`, and both lane commits match it; a validator requiring the
  type first is explicitly out of force (`workdocs/ai/project/instructions.md`).
- Tests judged, not only exit code: every new assertion fails if its claim is false — the family and
  colours come from the live instance (`undefined`/other type would fail), the slots are read from
  `apexChartTheme` and required in the DOM of the state that renders them (`form` only after UPDATE,
  `emptyText` only after a completed empty load), the registry assertions write and read back, and
  the data/config writes assert surfaces that change only when the write propagates.

## Notes (non-blocking)

1. The lane's spec-folder planner artifacts (`plan.md`, `checks.md`,
   `check-apex-line-pie-contract.mjs`, `prompt-frontend.md`) are still untracked, as `REPORT.md`
   states; the close commit must fold them next to rows 20/21.
2. `roadmap.md` and `evidence/inventory.tsv` rows 20/21 are uncommitted worktree edits; present and
   correct here, folded by the orchestrator at close.
3. The contract gate's wrapper-folder duplication check (`assertWrapper`) tests `theme.ts` and the
   wrapper-named template but not a wrapper-named `.scss`; folder listing proves no stylesheet
   exists in either wrapper folder, so the contract item holds. Gate script is planner-owned.
4. The Storybook check was not performed: the lane changes no rendered artifact (`POLICY.md`
   2026-12-16); the story is unchanged and the delivery states no visual claim.

## Tokens

- reviewer: not available (this harness exposes no token counts)
