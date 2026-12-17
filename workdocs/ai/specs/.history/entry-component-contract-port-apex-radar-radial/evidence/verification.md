# Verification — entry component contract port, charts slice: apex radar and radial

Reviewer run: 2026-12-17. Worktree `.claude/worktrees/wave5`, branch `spec/wave5`, base `abba34bc`,
head `83f999dd` (lane 1 commits `f6063ad5` S1 radar and `bd90badc` S2 radial + README + report and
evidence; `83f999dd` belongs to another lane). Verdict: **APPROVED**, 0 blocking findings.

Placement note: the dispatch carried by the AI-memory reviewer prompt says the reviewer writes only
under `evidence/`; `REVIEWER-PROMPT.md` names `verification.md` in the spec folder and a `## Tokens`
line in `REPORT.md`. Resolution, identical to the sibling lanes
(`entry-component-contract-port-apex-line-pie/evidence/verification.md`): review evidence lives at
`evidence/verification.md`; `REPORT.md` and `checks.md` were not edited.

## Lane boundary

`git log --oneline abba34bc..HEAD -- src/charts` lists only `bd90badc` and `f6063ad5`. The lane diff
(`git diff abba34bc..HEAD -- src/charts workdocs/ai/specs/features/entry-component-contract-port-apex-radar-radial`)
is five files: the family README (`+5/-1`), the two new wrapper specs (161 lines each), `REPORT.md`
and `evidence/index.md`. The other commits in `abba34bc..HEAD` (`01731d16`, `60c0085b`, `dfdd8c1f`,
`e4012384`, `83f999dd`) touch `src/agent`, `src/primitives`, `src/terminal`, `src/slots` and the
storybook — other lanes, not lane 1 findings. Other lanes' uncommitted work was present in this
shared worktree during the gates below and broke none of them.

## Live scenario at HEAD

`npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'`
→ exit 0:

```text
Test Files  10 passed (10)
     Tests  69 passed (69)
  Duration  6.90s
```

The JUnit file list names all ten: the eight baseline apex specs, `radar/apex-radar-chart.component.spec.ts`,
`radial/apex-radial-chart.component.spec.ts` and `direct-apex-wrapper-import.spec.ts`. 69 = 65
baseline + 2 radar + 2 radial. Both new specs create their wrapper through
`@decaf-ts/for-angular/charts` and assert against the live ApexCharts instance; no screenshot is
produced or indexed (`POLICY.md`, 2026-12-16).

## Checks

| Check | Proof (at head) | Result |
| --- | --- | --- |
| C1 radar wrapper shape | `check-apex-radar-radial-contract.mjs --contract` → `contract green`, exit 0; `git diff abba34bc..HEAD -- src/charts/components/apex/radar/apex-radar-chart.component.ts` empty; folder holds only the class and its spec (no `theme.ts`, template or stylesheet); the class keeps selector `ngx-decaf-apex-radar-chart`, `@Dynamic()`, `OnPush`, `extends DcfApexChartComponent`, family `radar`, the base import from `../apex-chart/apex-chart.component` and the family `templateUrl`/`styleUrl` | pass |
| C2 radar spec proof | scoped run: `src/charts/components/apex/radar/apex-radar-chart.component.spec.ts (2 tests)`; spec read in full: barrel import, live `w.config.chart.type === 'radar'`, `colors[0] === '#4c25b8'`, live `w.config.labels` `['Jan','Feb']` → `['Jan','Mar']` after the `data` write, `isSignal` + set/read-back on `data`/`config`/`handlers`/`events`, the `config` write reaching the canvas `aria-label` (`Radar coverage`), the seven `apexChartTheme` slots read from the constant and required in the DOM of the state that renders them (`form` only after UPDATE, `emptyText` only after a completed empty load), `fixture.destroy()` before `vi.unstubAllGlobals()`, no `vi.mock('apexcharts')` | pass |
| C3 family README radar line | contract gate green; the Tests paragraph names `radar/apex-radar-chart.component.spec.ts` beside the base, bar, line, pie and helper specs | pass |
| C4 radial wrapper shape | same gate and folder listing as C1 for `radial`; family `radial`; wrapper `.ts` unchanged in the diff | pass |
| C5 radial spec proof | scoped run: `.../radial/apex-radial-chart.component.spec.ts (2 tests)`; live `w.config.chart.type === 'radialBar'`, `colors[0] === '#4c25b8'`, live `w.config.labels` `['Desktop','Mobile']` → `['Desktop','Tablet']` after the `data` write, same models/registries/aria-label/slots/teardown pattern as C2 | pass |
| C6 family README radial line | contract gate green; the Tests paragraph names `radial/apex-radial-chart.component.spec.ts` | pass |
| C7 delivery gates | contract default → `rows 22, 23 assigned to entry-component-contract-port-apex-radar-radial`, exit 0; contract `--contract` → same line plus `contract green`, exit 0; roadmap → `check-roadmap: 173 rows, 48 ported, 18 pending, 62 done, 8 in spec, 37 excluded`, exit 0; scoped run 10 files / 69 tests, exit 0; `rtk proxy npm run lint` → `All files pass linting.`, exit 0; `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → no diagnostics, exit 0 each | pass |

## Roadmap state

At the review tree, `roadmap.md` and `evidence/inventory.tsv` (uncommitted, orchestrator-owned)
carry rows 22 and 23 as `in spec entry-component-contract-port-apex-radar-radial` in both files;
row 21 stays `done 048e9584` and row 24 `pending`. The contract gate reads those working-tree files
and exits 0 in both modes; `check-roadmap.mjs` exits 0 with `8 in spec` (all four lanes).

## Contract items on the code

- `src/charts/components/apex/radar/` and `.../radial/` hold only their wrapper `.ts` and the new
  `.component.spec.ts`; no `theme.ts`, template or stylesheet was added to either folder.
- Both wrappers keep selector, `@Dynamic()`, `OnPush`, `extends DcfApexChartComponent`, their family
  value and the family `templateUrl`/`styleUrl` (files unchanged by the lane).
- The family README keeps `What it is`, `Consumer API`, `Families and configuration`,
  `Behavior contracts`, `Gotchas` and `Tests`, documents all six classes, gained both spec names and
  lost nothing: the one removed line is the rewrapped `data write). Page coverage lives in ...`
  sentence (verified in the diff hunk).
- `src/charts/README.md`, `src/charts/public-api.ts`, `src/stories/charts/apex-chart.stories.ts`,
  the family `apex-chart.component.html`/`.scss`/`theme.ts` and the base component are unchanged by
  the lane (`git diff --stat abba34bc..HEAD` empty for each). The story still registers both
  classes and keeps `Radar`, `Radial`, `RadialRings`, `SemiRadial`, `EditingRadar`, `EditingRadial`
  and the `Dark mode` entry.
- `evidence/index.md` records every gate command with its output; no image exists in the spec
  folder (the gate's `assertNoScreenshots` is green) and no image appears in the lane diff.

## Flagged decision judged: wrapper folders inherit the family artifacts

Sound. The delivered bar, line and pie wrapper folders carry only their class and spec, and the
radar/radial folders now match (`ls` of all five). The contract gate fails if a wrapper duplicates
`theme.ts`, a wrapper-named template or stylesheet. Duplicating the presentation would let five
skins drift; inheriting keeps one base. The roadmap's `no html; no scss; no theme.ts` text is an
audit view, cleared at close.

## Flagged decision judged: labels through `w.config.labels`

Sound at this head, not a weakened proof. Both specs assert the exact `w.config.labels` arrays on
the live instance before and after the `data` write, and the scoped run passes. The radar builder
emits top-level `labels` and sets no `xaxis.type` (`src/charts/components/apex/apex-options.ts:396`
carries only label styles); the radial builder emits `labels` from `nameField` and has no `xaxis`
at all. The line family's `w.globals.categoryLabels` normalization (the sibling lane's deviation)
does not apply here, so `w.config.labels` is the live rendered surface for both families.

## Tests judged, not only exit code

Each new assertion fails if its claim is false: the family type is compared with the live instance
(the base default is `bar`, so a missing wrapper override fails); the colour is exact; the label
arrays change only when the `data` write reaches the chart; the models are checked with `isSignal`
and a set/read-back; the `aria-label` changes only when the `config` write reaches
`resolvedConfig().title`; the slot walk reads `apexChartTheme` constants and requires the class in
the DOM of the state that renders it (`form` only after UPDATE, `emptyText` only after a completed
empty load); the fixture is destroyed while the stubs exist; `apexcharts` is not mocked; the wrapper
is loaded through the barrel. No baseline spec was changed, weakened or renumbered (the lane diff
adds files and one README paragraph).

## Code review

`code-reviewer` skill applied (`SKILL.md` + `rules/universal.md` + `languages/typescript.md`;
`pr_analyzer.py`, `code_quality_checker.py`).

- `pr_analyzer.py`: the two CRITICAL "hardcoded secret" hits are its hex heuristic firing on
  `FIRST_TOKEN = '#4c25b8'`, the design-token palette value also present in the delivered bar/pie
  specs — false positive, no secret. The commit-format warnings name other lanes' commits only;
  both lane commits match `DECAF-26 <type>(<scope>): <summary>` and carry body + Status lines.
- `code_quality_checker.py`: radar spec 96/100, radial spec 96/100 (delivered bar spec 96, base
  spec 94); the only smells are the fixed harness numbers (`1280`, `3000`) inside the copied
  fixture harness — test fixtures may hardcode expectations.
- No security, async, resource, exception or doc-staleness finding: no production file changed, no
  public API change, and the new module JSDoc plus the `expectSlotRendered`/`chart()` comments are
  present and match the code.

## Notes (non-blocking)

1. The lane's planner artifacts (`plan.md`, `checks.md`, `check-apex-radar-radial-contract.mjs`,
   `prompt-frontend.md`) are still untracked, as `REPORT.md` states; the close commit must fold them
   next to rows 22/23, as the sibling lanes do.
2. `roadmap.md` / `evidence/inventory.tsv` rows 22/23 are uncommitted orchestrator edits; present
   and correct here. At close: move both rows to `done <sha>` with `f6063ad5`/`bd90badc` and clear
   the gap text.
3. `evidence/index.md` quotes `TypeScript: No errors found` for the two `tsc` commands; plain
   `npx tsc` prints nothing on success (exit 0, zero diagnostics, re-run here). The quoted line is
   the program's evidence convention (sibling lane identical); the commands themselves are green.
4. The Storybook visual check was not performed: the lane changes no rendered artifact (`POLICY.md`
   2026-12-16); the story is unchanged and no visual claim is made.

## Tokens

- reviewer: not available (this harness exposes no token counts)
