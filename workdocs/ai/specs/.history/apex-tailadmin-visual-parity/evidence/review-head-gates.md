# Reviewer — gates at the head under review

Lane Q head: `e03e0438` (`spec/wave4`, base `014ef1d1`). While the review ran, lane P committed
`4f5a9a72` and `95f99b8e` on the same worktree; `git diff --stat e03e0438..HEAD --
src/charts src/stories/charts workdocs/ai/specs/features/apex-tailadmin-visual-parity` is empty,
so every lane Q file below is the delivered one. Gates below ran against the worktree tree at that
state unless noted.

## Scoped unit suite (proves C1-C9)

`npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts'`

```text
 Test Files  7 passed (7)
      Tests  61 passed (61)
```

The run's JUnit report (`workdocs/reports/junit/junit.xml`, `tests="61" failures="0"`) carries
every check's proof title:

```text
buildApexBarOptions > rounds both bar ends and keeps the reference column width
buildApexBarOptions > hides the bar legend for a single series and shows it top-left for several
buildApexLineOptions > fills under a plain line with the reference gradient
buildApexLineOptions > keeps the reference gradient and the area type when area is on
buildApexLineOptions > hides the line legend unless it is asked for
buildApexPieOptions > draws the donut hole at 65 percent of the outer diameter
buildApexPieOptions > keeps one decimal in the donut total for a fractional thousand
buildApexPieOptions > is a donut by default with the compact total and the given caption in the hole
preserved apex look > keeps the remaining reference look and the radar and radial builders
```

Baseline at `014ef1d1` was 7 files, 55 tests; the 6 added tests are the C1-C9 proofs.
Conclusion: C1-C9 pass at head, exactly as `checks.md` names them.

## Type checks

```text
npx tsc -p tsconfig.spec.json --noEmit        -> TypeScript: No errors found (exit 0)
npx tsc -p tsconfig.lib.json --noEmit --sourceMap -> TypeScript: No errors found (exit 0)
```

## Lint

`rtk proxy npm run lint`

```text
Linting "for-angular"...
All files pass linting.
exit 0
```

## Storybook build (proves C10)

`npm run storybook:build`

```text
Vite ✓ built in 28.84s
Output directory: .../.claude/worktrees/wave4/dist/storybook/for-angular
Storybook build completed successfully
exit 0
```

Tree note: this build ran after lane P's `4f5a9a72` (01:40:17) and before `95f99b8e` (01:47:01).
Lane Q files are identical in both, so the apex stories built from the delivered source; the
build directory it produced is the one served for `review-head-live-dom.md`.

## Consumer app suite (regression around the changed defaults)

`npm run test:app -- --include='app/pages/charts/charts.page.spec.ts'` — the include did not narrow
the run, so the whole `src/app` suite executed:

```text
 Test Files  75 passed (75)
      Tests  439 passed (439)
exit 0
```

`src/app/pages/charts/charts.page.spec.ts` is among the 75 files (JUnit). Its `legend: { show:
true }` pin still holds because the page passes `legend: true`; no app spec regressed.

## Fix round 1 (head `645a186d`)

Re-ran for the F1 fix, same worktree, same commands.

```text
npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts'
 Test Files  7 passed (7)
      Tests  64 passed (64)          (was 61; +2 render proofs, +1 option proof)

npx tsc -p tsconfig.spec.json --noEmit          -> TypeScript: No errors found (exit 0)
npx tsc -p tsconfig.lib.json --noEmit --sourceMap -> TypeScript: No errors found (exit 0)
rtk proxy npm run lint                          -> All files pass linting. (exit 0)
npm run storybook:build                         -> Storybook build completed successfully (exit 0)
```

JUnit at this head carries the re-decided C3/C4 titles (plus every earlier proof):

```text
buildApexLineOptions > resolves the area type and the vertical reference gradient for a plain line
buildApexLineOptions > keeps the reference gradient and the area type when area is on
buildApexLineOptions > keeps a plain solid line when area is off
DcfApexLineChartComponent > renders the reference area fill and a solid stroke for a plain line
DcfApexLineChartComponent > keeps the reference fill for area true and renders a solid line for area false
```

`git diff e03e0438..645a186d` also touches `apex-config.ts` (flagged), `apex-families.spec.ts`, the
apex README, the line component spec and the spec documents. `src/charts/components/echarts/**`
and `src/stories/charts/**` are untouched by the fix; the only `src/stories` change in that range
is lane P's `progress.stories.ts`.

