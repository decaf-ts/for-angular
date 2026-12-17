# Review at lane 1 head — evidence

Reviewer run 2026-12-17. Worktree `.claude/worktrees/wave7`, branch `spec/wave7`, base `89c017af`,
lane 1 head `aa1b3ac1` (commits `71dd2f7e`, `f2dd15e5`, `51c8fb54`, `aa1b3ac1`); the branch tip
(`807fba4e`) holds later commits from lanes 2/3 only, and no `src/charts` file or spec-folder file
changed after `aa1b3ac1` (`git log 89c017af..HEAD -- src/charts` lists exactly the four lane
commits). Every command below ran from the worktree root.

## Gates at the reviewed head

```text
$ npm run test:fast -- --include='**/charts/**/*.spec.ts'
 Test Files  25 passed (25)
      Tests  271 passed (271)
   Duration  11.50s
```

```text
$ npx tsc -p tsconfig.spec.json --noEmit
TypeScript: No errors found
$ npx tsc -p tsconfig.lib.json --noEmit --sourceMap
TypeScript: No errors found
```

```text
$ rtk proxy npm run lint
Linting "for-angular"...
All files pass linting.
```

```text
$ node workdocs/ai/specs/features/entry-component-contract-port-echarts-wrappers-final/check-echarts-wrappers-final-contract.mjs
check-echarts-wrappers-final-contract: rows 26, 27, 28, 135 assigned to entry-component-contract-port-echarts-wrappers-final
exit=0

$ node workdocs/ai/specs/features/entry-component-contract-port-echarts-wrappers-final/check-echarts-wrappers-final-contract.mjs --contract
check-echarts-wrappers-final-contract: rows 26, 27, 28, 135 assigned to entry-component-contract-port-echarts-wrappers-final, contract green
exit=0

$ node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs
check-roadmap: 173 rows, 48 ported, 0 pending, 78 done, 10 in spec, 37 excluded
exit=0
```

The implementer's `REPORT.md` records 270 tests at its head; the reviewed head runs 271. The
difference is bookkeeping, not a red gate.

## Lane diff facts

- `git diff 89c017af..HEAD -- src/charts` touches exactly the 12 files the `REPORT.md` lists.
- The bar wrapper spec (`bar/bar-chart.component.spec.ts`) and the chart base spec
  (`chart/chart.component.spec.ts`) are unedited (`git diff --name-only` over both paths is empty);
  the base spec ran green inside the scoped suite.
- No apex-family file changed anywhere in `89c017af..HEAD`.
- `src/stories/charts/*` is unedited; the gate re-asserts the story exports and the curve editor's
  seven ids.
- No file was added under `workdocs/ai/artifacts/` by the lane (`git log --diff-filter=A` over the
  range is empty). No image exists in the spec folder (gate `assertNoScreenshots` green).
- The uncommitted `roadmap.md` / `evidence/inventory.tsv` edits in the worktree are the
  orchestrator's row-status assignment for all three lanes (rows 26/27/28/99/106-108/133/135/137);
  they are not part of the lane commits and the contract gate depends on them.

## The flagged gate correction

The delivered `CURVE_CLASS_CHAINS` expects light terminal `--dcf-color-primary` and dark terminal
`--dcf-color-primary-shade` for `curveColor`/`handleStroke`, with `--dcf-color-gray-1`/`-9` for
`handleFill`. That matches plan AC 10 and checks C14 literally, and it matches the chart base's own
light/dark ordering (`src/charts/components/echarts/chart/theme.ts`:
`CHART_LIGHT_SERIES_TOKENS[0] = ['--dcf-color-primary-shade', '--dcf-color-primary']`,
`CHART_DARK_SERIES_TOKENS[0] = ['--dcf-color-primary', '--dcf-color-primary-shade']`). The gate's
pre-correction terminals (light shade, dark base) contradicted both. The delivery therefore did not
bend to the gate: the gate was wrong and the plan's ordering won.

Probe that the corrected gate still discriminates (same regex logic as `assertCurveTheme`):

```text
head theme.ts chains:
  curveColor.light => [--dcf-color-primary-shade, --dcf-color-primary]
  curveColor.dark  => [--dcf-color-primary, --dcf-color-primary-shade]
  handleFill.light => [--dcf-background-color, --dcf-color-gray-1]
  handleFill.dark  => [--dcf-background-color, --dcf-color-gray-9]
  handleStroke.light => [--dcf-color-primary-shade, --dcf-color-primary]
  handleStroke.dark  => [--dcf-color-primary, --dcf-color-primary-shade]
  errors: []

simulated swap (light base-first, dark shade-first):
  errors: ["curveColor.light ends in --dcf-color-primary-shade expected --dcf-color-primary",
           "curveColor.dark ends in --dcf-color-primary expected --dcf-color-primary-shade"]
```

The full-chain equality is additionally pinned by the curve spec
(`curve-editor.component.spec.ts`, `toEqual` on every channel), which ran green.

## Notes (non-blocking)

1. Plan AC 2 and checks C2 name `var(--dcf-color-primary-shade)` as the no-token terminal of the
   chart series chain. The delivered base chain ends in `--dcf-color-primary`, and the delivered
   bar spec at base already asserts `var(--dcf-color-primary)`; the line spec mirrors the bar
   proof. The spec text is the side that is wrong (same terminal-end slip the implementer flagged
   for the gate) and belongs to the planner to correct; the implementation follows the only
   behaviour the approved base offers.
2. `curve-editor.component.ts` JSDoc for the `theme` property still says "per-palette ECharts
   colors" while the values are now token chains; `theme.ts`, the resolver and the README carry the
   correct wording. Minor.
3. Full suite, `build:lib` and the Storybook visual check were not run: they are outside the spec's
   declared gate set, the stories are untouched, no packaging surface changed beyond an added
   export on the existing entry file, and POLICY 2026-12-16 keeps the visual check prose-only.

## Verdict

APPROVED — every `checks.md` proof and baseline gate is green at the reviewed head, the wrapper
specs follow the delivered bar proof, the curve palette is token chains with zero hex and a working
terminal fallback, and the flagged gate correction is the correct call.

Reviewer tokens: not available.
