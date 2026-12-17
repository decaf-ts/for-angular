# Evidence index — entry-component-contract-port-echarts-wrappers-final

Base commit: `89c017af` (branch `spec/wave6`, planning tree). Planner run: 2026-12-17.
The implementation worktree is moved by the orchestrator after the planner replies.

## Baseline gates (planning tree, before any change)

Commands run through the package scripts (never `ng`/`vitest` directly), from the repository root.

### Scoped charts suite

```text
$ npm run test:fast -- --include='**/charts/**/*.spec.ts'
 Test Files  22 passed (22)
      Tests  257 passed (257)
   Duration  7.25s
vite-runner memory (8 workers): min: 0.7 GB, avg: 3.3 GB, max: 9.0 GB
```

### Typechecks

```text
$ npx tsc -p tsconfig.spec.json --noEmit
TypeScript: No errors found
$ npx tsc -p tsconfig.lib.json --noEmit --sourceMap
TypeScript: No errors found
```

### Lint

```text
$ rtk proxy npm run lint
Linting "for-angular"...
All files pass linting.
```

### Shared roadmap gate

```text
$ node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs
check-roadmap: 173 rows, 48 ported, 0 pending, 78 done, 10 in spec, 37 excluded
exit=0
```

`roadmap.md` and `evidence/inventory.tsv` carry the orchestrator's rows 26-28/135 assignment as
uncommitted planning-tree changes; the planner did not edit either file.

## New contract gate (this spec)

```text
$ node workdocs/ai/specs/features/entry-component-contract-port-echarts-wrappers-final/check-echarts-wrappers-final-contract.mjs
check-echarts-wrappers-final-contract: rows 26, 27, 28, 135 assigned to entry-component-contract-port-echarts-wrappers-final
exit=0
```

Contract mode, before implementation (red by design; shows the gap this spec closes):

```text
$ node workdocs/ai/specs/features/entry-component-contract-port-echarts-wrappers-final/check-echarts-wrappers-final-contract.mjs --contract
ERROR contract: the line wrapper lacks src/charts/components/echarts/line/line-chart.component.spec.ts
ERROR contract: the pie wrapper lacks src/charts/components/echarts/pie/pie-chart.component.spec.ts
ERROR contract: the scatter wrapper lacks src/charts/components/echarts/scatter/scatter-chart.component.spec.ts
ERROR contract: README Tests does not name line-chart.component.spec.ts
ERROR contract: README Tests does not name pie-chart.component.spec.ts
ERROR contract: README Tests does not name scatter-chart.component.spec.ts
ERROR contract: theme.ts does not declare the colour chain type
ERROR contract: the curveColor.light value is not a token chain
ERROR contract: the curveColor.dark value is not a token chain
ERROR contract: the handleFill.light value is not a token chain
ERROR contract: the handleFill.dark value is not a token chain
ERROR contract: the handleStroke.light value is not a token chain
ERROR contract: the handleStroke.dark value is not a token chain
ERROR contract: curve theme.ts carries off-palette hex #3880ff,#5f9cff,#1f2937
ERROR contract: curve theme.ts carries a hex literal
ERROR contract: the curve editor does not import the shared resolver
ERROR contract: the curve editor does not use resolveEChartColorToken
ERROR contract: the curve editor carries off-palette hex #3880ff,#5f9cff,#1f2937
ERROR contract: the curve editor carries a hex literal outside the allowed whites/blacks
ERROR contract: src/charts/components/echarts/curve-editor/curve-editor.component.spec.ts does not prove the token-chain palette
ERROR contract: src/charts/components/echarts/curve-editor/curve-editor.component.spec.ts does not prove the terminal token expression
ERROR contract: curve README does not describe the token chains
ERROR contract: curve README does not state the terminal token fallback
ERROR contract: curve README Tests command is not the scoped test:fast call
ERROR contract: src/charts/components/echarts/echarts-theme.ts does not export resolveEChartColorToken
ERROR contract: src/charts/components/echarts/chart/chart.component.ts does not use the shared resolver
ERROR contract: src/charts/components/echarts/echarts-theme.spec.ts does not test the shared resolver

check-echarts-wrappers-final-contract: 27 error(s)
exit=1
```

## Spec validators

```text
$ python3 <spec-lean>/scripts/validate_plan.py <flow folder> --root <repo>
validate_plan: 0 error(s), 0 warning(s)
$ python3 <spec-lean>/scripts/validate_checks.py <flow folder> --root <repo>
validate_checks: 0 error(s), 2 warning(s)
```

The two `validate_checks` warnings are the standalone `tsc` Build proofs on C20 (the checker cannot
see a test selector in a typecheck); the typechecks are the repository's own gate commands, named
as lone proofs on purpose.

## Code state inspected (base `89c017af`)

- `src/charts/components/echarts/line|pie|scatter/<family>-chart.component.ts`: 37 lines each;
  selector, `@Dynamic()`, `OnPush`, `extends DcfChartComponent`, family getter, inherited
  `templateUrl: '../chart/chart.component.html'` / `styleUrl: '../chart/chart.component.scss'`;
  no spec in any of the three folders.
- `src/charts/components/echarts/bar/bar-chart.component.spec.ts`: 187 lines, the delivered wrapper
  proof pattern (family + token colours, seven slots, inherited models/registries).
- `src/charts/components/echarts/chart/README.md`: Components table at 29-41 already lists all four
  wrappers; Tests section at 169-180 names only `../bar/bar-chart.component.spec.ts` among the
  wrapper specs and carries the scoped command.
- `src/charts/components/echarts/curve-editor/theme.ts`: 117 lines; `curveEditorTheme` at 54-70 with
  `#3880ff` / `#5f9cff` (curve and handle stroke) and `#ffffff` / `#1f2937` (handle fill); class
  slots `dcf-curve-editor block relative w-full min-h-[200px]` and
  `dcf-curve-editor__chart h-full w-full`.
- `curve-editor.component.ts`: 906 lines; `curveEditorTheme.curveColor[palette]` at 859-860,
  `curveEditorTheme.handleFill/handleStroke[palette]` at 894-895; `palette()` at 821;
  `implements IDecafComponent`, `@Dynamic()`, `OnPush`.
- `chart.component.ts`: 548 lines; private `paletteOption` chain walk at 362-390 and
  `toEchartsColor` at 507-532 (the strict algorithm to extract).
- `echarts-theme.ts`: soft `resolveEChartThemeColors` consumed by
  `src/gen-ui/components/genui-echart/genui-echart.component.ts:181,203`; not touched by this spec.
- `src/assets/theme/variables.scss`: `--dcf-color-primary`/`-shade` at 131-132, gray tokens at
  204-212, `--dcf-background-color` at 276 (light) and 325 (dark), `--dcf-text-color` at 278/323.
- `@decaf-ts/for-angular` (read-only reference), inspected 2026-12-17: curve-editor `theme.ts`
  byte-identical to this checkout; wrapper class files differ only by the local chart-folder
  template paths delivered in row 24. Nothing to migrate from there.

## Stories (paths, titles, ids) — for the delivery report

| Component | Story file | Title | Ids |
| --- | --- | --- | --- |
| `DcfLineChartComponent` (row 26) | `src/stories/charts/chart.stories.ts` | `Libraries/Charts` | `libraries-charts--default`, `--editing`, `--virtual-dataset-source`, `--empty-data`, `--caller-classes`, `--dark-mode` |
| `DcfPieChartComponent` (row 27) | `src/stories/charts/chart.stories.ts` | `Libraries/Charts` | `libraries-charts--pie` |
| `DcfScatterChartComponent` (row 28) | `src/stories/charts/chart.stories.ts` | `Libraries/Charts` | `libraries-charts--scatter` |
| `DcfCurveEditorComponent` (row 135) | `src/stories/charts/curve-editor.stories.ts` | `Libraries/Charts/Curve Editor` | `libraries-charts-curve-editor--default`, `--linear`, `--formula-driven`, `--unlocked-endpoints`, `--custom-ranges`, `--empty`, `--dark-mode` |

Bar context (delivered, unchanged): `libraries-charts--bar`, `--stacked-bar`, `--horizontal-bar`.

## Implementation (worktree `.claude/worktrees/wave7`, branch `spec/wave7`)

```text
$ npm run test:fast -- --include='**/charts/**/*.spec.ts'
 Test Files  25 passed (25)
      Tests  270 passed (270)
   Duration  10.27s
vite-runner memory (7 workers): min: 0.7 GB, avg: 3.4 GB, max: 7.0 GB
```

```text
$ npx tsc -p tsconfig.spec.json --noEmit
exit=0 (no output = no errors)
$ npx tsc -p tsconfig.lib.json --noEmit --sourceMap
exit=0 (no output = no errors)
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
```

```text
$ node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs
check-roadmap: 173 rows, 48 ported, 0 pending, 78 done, 10 in spec, 37 excluded
exit=0
```

Implementation note: the gate's `CURVE_CLASS_CHAINS` terminals were corrected to match plan AC 10
(light terminal `--dcf-color-primary`, dark terminal `--dcf-color-primary-shade` for
`curveColor`/`handleStroke`); the planner's array had them swapped. Flagged in `REPORT.md`.

No screenshot or capture exists in this folder (POLICY 2026-12-16).

## Decisions recorded by the planner

- Playbook: `feature` (new/changed behaviour; four slices, spec route).
- Token-walker placement: P2 from `PROPOSALS.md` (shared helper in `echarts-theme.ts`).
  Close call against P1 (private copy): flagged in `REPORT.md` `## Decision`.
- Wrapper artifact set: `.ts` + `.spec.ts`, presentation inherited from `../chart/` (delivered rows
  19-24; no wrapper README — the family README documents the wrappers, per the component skill's
  "children documented in the parent README").
- No screenshots (POLICY 2026-12-16); no `prompt-frontend.md` (the dispatch's Produce list omits it;
  the change is not a visual design task and the stories are untouched).
