# Review evidence — charts ECharts preset unification

Date: 2026-12-16. Reviewed head: `b19fb33e` (branch `newForAngularMigrations`). Delivery commits:
`acf899a` (slice 1), `b19fb33e` (slice 2). Branch point of slice 1: `9848661a` (the planner REPORT
names `dccf716b`, which is an older ancestor).

Method: diff `9848661a..HEAD` for the two delivery commits (the range also carries the concurrent
gantt/gen-ui commits `bdbbc396`, `9b2318d3`, `91104647`, `27e1724d`, `12fe336a`, which belong to a
different workstream and are not part of this review). Read-only on product code.

## Gates at the reviewed head

```
$ npm run test:fast -- --include='**/charts/components/echarts/echarts-*.spec.ts' \
    --include='**/genui-echart*.spec.ts' --include='**/gen-ui/sanitize.spec.ts' \
    --include='**/genui-palette.spec.ts'
 Test Files  8 passed (8)
      Tests  116 passed (116)
exit 0

$ npx tsc -p tsconfig.lib.json --noEmit --sourceMap        -> No errors found, exit 0
$ npx tsc -p tsconfig.spec.json --noEmit                   -> exit 2 in the shared tree, error
  src/gantt/components/gantt/gantt.component.spec.ts(406,9): error TS18046: 'button' is of type 'unknown'
  (uncommitted gantt edit of another workstream; not part of the delivery)
$ npx tsc -p tsconfig.spec.json --noEmit  (clean head worktree, symlinked node_modules)
                                                           -> No errors found, exit 0
$ rtk proxy npm run lint       (clean head worktree)       -> All files pass linting, exit 0
$ node .../check-charts-preset-unification-contract.mjs    -> state green (14 presets, 14 exports), exit 0
$ node .../check-charts-preset-unification-contract.mjs --contract
                                                           -> contract green (14 presets, 14 exports), exit 0
$ npm run build:lib            (clean head worktree)       -> exit 0
$ npm run storybook:build      (main tree, reviewed content) -> Vite built in 31.80s, exit 0
```

Worktree note: the same `npm run storybook:build` fails inside a temporary worktree whose
`node_modules` is a symlink (`Vite Build failed`, no error text, `Failed to build the preview`),
while `npx storybook build --debug` in that same worktree succeeds (`Vite built in 26.16s`). The
exact gate command passes in the repository tree at the reviewed content; the worktree failure is
an environment artifact, not the delivery.

## Revert proof for the heatmap fix

Temporary worktree at HEAD with the `heatmap` case of `echarts-presets.ts` restored to the legacy
axis-less bar shape, then:

```
$ npm run test:fast -- --include='**/echarts-presets.spec.ts'
 × gives heatmap category axes, a visualMap and [xIndex, 0, value] data
 × renders the corrected heatmap option
   AssertionError: expected [Function] to not throw an error but 'Error: xAxis "0" not found' was thrown
exit 1
```

The neighbouring test `reproduces the previous failure: the old axis-less bar series throws` passes
against the real engine (`echarts/index.js` resolves `node_modules/echarts` 6.1.0; `vitest.config.ts`
aliases only the bare `^echarts$` specifier to `tools/tests/echarts-mock.ts`). The spec therefore
exercises the real ECharts engine and fails when the fix is reverted.

## Findings (non-blocking, P2)

1. `src/gen-ui/genui-asset-loader.service.ts:33,40-41` — the class JSDoc ("Keeps Mermaid, ECharts,
   Three.js, and MapLibre out of this package") and the inline comment remain from before the change;
   after `b19fb33e` the gen-ui module graph statically reaches `echarts` through
   `@decaf-ts/for-angular/charts` (`src/charts/components/echarts/chart.component.ts:44`), as the
   reworded `src/gen-ui/README.md` now states. Fix: reword to the engine *asset* being fetched as a
   script while the option layer comes from the charts entry.
2. `src/charts/components/echarts/echarts-presets.ts:131` — `option: null` is treated as absent and
   falls back to the preset shape; the previous gen-ui `buildOption` (`acf899a^`) sanitized any
   non-`undefined` option, so `option: null` produced `{ tooltip: { renderMode: 'richText' } }`. The
   parity spec never passes `option: null`. Fix: restore the `!== undefined` check, or document null
   as "no option".

## Rules and hygiene

- Public API: the 14 Landing names are exported from `src/charts/public-api.ts` and defined in their
  modules; signatures match the plan (`sanitizeEChartOption(option, maxDepth = 10, maxArray = 500)`,
  `resolveEChartRuntime(source)`, `withEChartThemeDefaults(option, defaults, patchOnly)`).
- gen-ui imports only from `@decaf-ts/for-angular/charts`; `@Dynamic()`, the selector, inputs,
  `IDecafComponent`, `chart.failed`, the three theme slots (theme/template/scss untouched) and the
  dispose path are preserved. No relative `src/lib` import. No superseded module left behind
  (`COLOR_CHAINS`, `themeColors`, `themeDefaults`, `withThemeDefaults`, local `buildOption` gone).
- No dependency change; no colour literal in the new modules (token chains end in `--dcf-color-*`);
  no new SCSS/BEM; no screenshot in any commit.
- BUG-16-12-2026-02 exists only at `workdocs/ai/artifacts/.history/`; no open copy.
- Commits: two, each touching only its own paths (`src/charts/**` + READMEs; `src/gen-ui/**` + the
  BUG move). Titles `DECAF-26 <type>(<scope>)`, bodies carry `Spec:`/`BUG-` and `Status:`; no
  attribution line.
- Uncommitted at review time: `REPORT.md` (the implementer section) — must be committed by the
  orchestrator; the gantt files in the tree belong to the other workstream.

## Notes

- wordCloud: the axis-less series reaches `setOption` without throwing (proved); without the
  `echarts-wordcloud` extension ECharts logs `Unknown series wordCloud` and draws nothing. The
  missing extension and its consumer-registered remedy are documented in
  `src/charts/components/echarts/README.md:152-154` and
  `src/gen-ui/components/genui-echart/README.md:59-62`, so a consumer is not left with an
  unexplained blank chart.
- REPORT inaccuracies: base commit (`dccf716b` vs `9848661a`) and `echarts-theme.spec.ts` test count
  (9 vs the 8 that run).
