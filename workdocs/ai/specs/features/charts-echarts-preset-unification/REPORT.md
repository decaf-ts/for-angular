# REPORT — charts ECharts preset unification (planner)

**Base commit:** 9848661a

## Playbook: feature

Route: spec (`spec-lean` schema; one spec, two slices). Source artifact: open
`workdocs/ai/artifacts/BUG-16-12-2026-02-genui-echart-heatmap-and-wordcloud-prese.md`, used as the
source for the two broken presets and resolved inside this spec.

## Hypotheses

- **H1 (confirmed):** the gen-ui `buildOption` branch at
  `src/gen-ui/components/genui-echart/genui-echart.component.ts:263-274` emits a cartesian `bar`
  series with no axes for `heatmap` and `wordCloud`, so ECharts 6.1's `setOption` throws
  `xAxis "0" not found`. Reproduced 2/2 with an SSR instance; the corrected heatmap option builds
  and the corrected wordCloud option no longer throws. Evidence: `evidence/REPRO.md`.
- **H2 (confirmed):** the rest of gen-ui's ECharts layer (sanitizer, token chains, theme merge,
  runtime typing) is a second implementation of concerns the charts entry already owns for its
  config-driven families; it is the reason the presets drifted. Gap inventory in `plan.md`: 14 rows
  across 5 categories.

## Decision

One shape survives after reading the code: move the whole ECharts option layer into the charts
entry (`echarts-presets.ts`, `echarts-sanitize.ts`, `echarts-theme.ts`, `echarts-runtime.ts`,
exported from `src/charts/public-api.ts`) and make `genui-echart` its first consumer, per the
owner's named entry. Two forks were flagged instead of decided silently — see below.

DECISION FLAGGED FOR REVIEW: `wordCloud` series emitted without a dependency vs adding
`echarts-wordcloud` as a peer — the extension is absent from `package.json`/`node_modules` and its
echarts 6 support is unverified; installing a dependency is not authorized by this task. Chosen:
emit the correct axis-less `type: 'wordCloud'` series and leave the extension consumer/harness
provided; without it ECharts logs `Unknown series wordCloud` and draws nothing, while the broken
cartesian shape that throws is gone.

DECISION FLAGGED FOR REVIEW: `genui-echart` imports `@decaf-ts/for-angular/charts` (owner's words)
vs a new pure secondary entry point for the option layer — the charts entry's module graph imports
`echarts` statically, so a gen-ui consumer now carries that import, and the gen-ui README sentence
"engines are not bundled here" must be reworded. Chosen: follow the owner's named entry; a pure
sub-entry is a packaging change not asked for and stays out of scope. The reviewer should check the
README wording and, if bundle size is a concern, hand it back to the owner with a measurement.

## Throughput

- Blocking first steps: S1 (charts option layer) must land before S2; S2 imports its exports.
- Independent workstreams: none worth splitting — S1's four modules are new files but share
  `echarts-presets.ts` expectations and the public API, and S2 edits one component. One implementer
  runs both slices.
- Shared mutable state: `src/charts/public-api.ts`, `src/gen-ui/sanitize.ts`,
  `src/gen-ui/schema.ts` and the three READMEs are single-writer files in this change.
- Smallest safe decomposition: one spec, two sequential slices; no parallel implementers.

## Baseline gates (HEAD dccf716b)

- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` -> exit 0
- `npx tsc -p tsconfig.spec.json --noEmit` -> exit 0
- scoped `test:fast` over `src/charts/components/echarts/**`, `genui-echart*`, `gen-ui/sanitize.spec.ts`,
  `genui-palette.spec.ts` -> 11 files, 215 tests passed, 0 failures
- lint runs in the checks Build line at the reviewed HEAD (not run by the planner)

## Complexity

7/10 — one new pure option layer of four modules plus a consumer rewiring, a closed bug, and five
shared surface files; no schema migration, no dependency, no route or auth change, but the preset
parity and the two corrected shapes need table-driven proofs.

## Tokens

- Planner: not available (the harness exposes no token counters for this run)

## Files in this spec folder

- `plan.md`, `checks.md`, `REPORT.md`
- `check-charts-preset-unification-contract.mjs` (state and `--contract` modes)
- `evidence/REPRO.md`, `evidence/baseline.md`
- `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`

---

# REPORT — implementer

**Commits:** `acf899a` (slice 1), `b19fb33e` (slice 2). Branch `newForAngularMigrations`.

## What was built and why

### Slice 1 — charts ECharts option layer (`acf899a`)

- `src/charts/components/echarts/echarts-presets.ts` — `ECHART_PRESET_NAMES` (literal list of the
  fourteen names), `EChartPreset`, `EChartPresetInput` (+ `EChartPresetDatum/Series/Link`),
  `isEChartPreset` and `buildEChartPresetOption`. The twelve presets that predate the layer are the
  gen-ui switch verbatim; `heatmap` now emits category `xAxis`/`yAxis`, `visualMap`
  (`{ min, max, calculable }`) and `[xIndex, 0, value]` data; `wordCloud` emits one axis-less
  `type: 'wordCloud'` series with `{ name, value }` data. A raw `option` wins and is sanitized;
  unknown/missing preset falls back to `bar`.
- `echarts-sanitize.ts` — `sanitizeEChartOption` moved byte-equivalent (`maxDepth = 10`,
  `maxArray = 500`, allowlist keys, forced `tooltip.renderMode: 'richText'`).
- `echarts-theme.ts` — `ECHART_COLOR_CHAINS`, `EChartThemeColors`,
  `resolveEChartThemeColors(element, view)`, `buildEChartThemeDefaults(option, colors)`,
  `withEChartThemeDefaults(option, defaults, patchOnly)`.
- `echarts-runtime.ts` — `EChartsApi`, `EChartsInstance`, `resolveEChartRuntime(source)` with a
  per-source promise cache and an `EChartRuntimeError` (`name`) when the value has no `init`.
- `src/charts/public-api.ts` exports the fourteen Landing names; both charts READMEs document the
  layer.
- Specs: `echarts-presets.spec.ts` (24 tests: names, 12-preset parity against a verbatim copy of
  the old switch including empty data, the new preset shapes, precedence, BUG reproduction),
  `echarts-sanitize.spec.ts` (5), `echarts-theme.spec.ts` (8), `echarts-runtime.spec.ts` (4).

### Slice 2 — gen-ui consumption (`b19fb33e`)

- `genui-echart.component.ts` imports `buildEChartPresetOption`, `resolveEChartThemeColors`,
  `buildEChartThemeDefaults`, `withEChartThemeDefaults` and `resolveEChartRuntime` from
  `@decaf-ts/for-angular/charts`; the local switch, `COLOR_CHAINS`, `EChartsApi`/`EChartsInstance`,
  `themeColors`, `themeDefaults`, `withThemeDefaults` and `buildOption` are gone. Selector,
  `node`/`state` inputs, `host`/`failed`/`failureText`/`title`/`height`/`elementClass`,
  `@Dynamic()`, `IDecafComponent`, `chart.failed`, the three `genuiEchartTheme` slots, the
  appearance-only patch replay and dispose-on-destroy are unchanged.
- `src/gen-ui/sanitize.ts` re-exports `sanitizeEChartOption` from the charts entry;
  `sanitize.spec.ts` is untouched and green.
- `src/gen-ui/schema.ts` derives `ECHART_PRESETS` from `ECHART_PRESET_NAMES`; `GenuiEChart` is
  unchanged.
- Spec adapted: the harness no longer reaches private helpers (they moved), so the same
  authored-precedence, patch and token-chain assertions now call the charts functions; three new
  tests prove a `heatmap`/`wordCloud` node hands the corrected option to `setOption` and that a
  rejecting engine still reaches the localized `chart.failed` state.
- READMEs updated (`gen-ui`, `genui-echart`); BUG-16-12-2026-02 moved to `workdocs/ai/artifacts/.history/`.

## Deviations

1. `echarts-presets.spec.ts` imports `echarts/index.js`, not `echarts`: `vitest.config.ts` aliases
   `^echarts$` to `tools/tests/echarts-mock.ts`, and the BUG reproduction needs the real engine.
   The alias matches the bare specifier only; no shared config was touched.
2. `resolveEChartThemeColors` takes the computed-style reader (`document.defaultView`) as an
   explicit second argument instead of reading the global, so it stays testable and SSR-safe.
   Behaviour is otherwise identical.
3. The theme helpers take the resolved colors (`buildEChartThemeDefaults(option, colors)`) instead
   of resolving them from an element; the runtime helper caches per source function (the component
   passes one stable closure per instance).

## Difficulties

- `npm run storybook:build` failed twice in the shared checkout with no error text from the
  Storybook CLI while other agents' uncommitted edits (gantt) were present. Isolated proof: a
  detached worktree at slice-1 HEAD plus these exact slice-2 files built clean. The retry in the
  main tree after those edits settled exited 0 (`Vite ✓ built in 27.54s`).

## Flagged decisions

- (planner) `wordCloud` series emitted without a dependency vs adding `echarts-wordcloud`.
- (planner) `genui-echart` imports `@decaf-ts/for-angular/charts` vs a pure secondary entry point;
  the gen-ui module graph now reaches the charts entry (whose graph imports `echarts`), while the
  engine asset itself is still lazily loaded. Confirmed live: Storybook logs only
  `[ECharts] Unknown series wordCloud`, which is the missing extension, not a build or runtime defect.

DECISION FLAGGED FOR REVIEW: the preset spec imports the real engine through `echarts/index.js` vs
adding a second alias or a shared real-engine test setup — the subpath keeps the change inside one
spec file and respects the existing stub alias; the alternative was rejected as a wider tooling
change nobody asked for.

## Changed files

```
src/charts/components/echarts/echarts-presets.ts (+ .spec.ts)
src/charts/components/echarts/echarts-sanitize.ts (+ .spec.ts)
src/charts/components/echarts/echarts-theme.ts (+ .spec.ts)
src/charts/components/echarts/echarts-runtime.ts (+ .spec.ts)
src/charts/public-api.ts
src/charts/README.md
src/charts/components/echarts/README.md
src/gen-ui/components/genui-echart/genui-echart.component.ts (+ .spec.ts, README.md)
src/gen-ui/sanitize.ts
src/gen-ui/schema.ts
src/gen-ui/README.md
workdocs/ai/artifacts/.history/BUG-16-12-2026-02-genui-echart-heatmap-and-wordcloud-prese.md
```

No file outside the prompt's list was needed; no dependency was added; no `src/lib` path import
exists; no screenshot was produced (POLICY 2026-12-16).

## Proof results (verbatim)

```
$ npm run test:fast -- --include='**/charts/components/echarts/echarts-*.spec.ts' --include='**/genui-echart*.spec.ts' --include='**/gen-ui/sanitize.spec.ts' --include='**/genui-palette.spec.ts'
 Test Files  8 passed (8)
      Tests  116 passed (116)

$ npx tsc -p tsconfig.lib.json --noEmit --sourceMap
TypeScript: No errors found
lib types exit 0
$ npx tsc -p tsconfig.spec.json --noEmit
TypeScript: No errors found
spec types exit 0

$ rtk proxy npm run lint
All files pass linting.
lint exit 0

$ node .../check-charts-preset-unification-contract.mjs
check-charts-preset-unification-contract: state green (14 presets, 14 exports)
state exit 0
$ node .../check-charts-preset-unification-contract.mjs --contract
check-charts-preset-unification-contract: contract green (14 presets, 14 exports)
contract exit 0

$ npm run build:lib
Built Angular Package ... Build at: 2026-12-16T15:23:01.962Z - Time: 43417ms
build exit 0

$ npm run storybook:build
Vite ✓ built in 27.54s
storybook exit 0
```

BUG-16-12-2026-02 proof, from `echarts-presets.spec.ts` (real ECharts 6.1 SSR):

```
✓ reproduces the previous failure: the old axis-less bar series throws
✓ renders the corrected heatmap option
✓ accepts the corrected wordCloud option instead of throwing
```

Live scenario (Storybook dev server on :6006, reused; no screenshot): the
`Libraries/Gen UI/Echart` → `Presets` story renders 14 chart hosts with
`failures: 0`; the only console error is `[ECharts] Unknown series wordCloud`, the documented
missing extension.

## Tokens

- Implementer: not available (the harness exposes no token counters for this run)

## Fix round 1 (review)

- `src/gen-ui/genui-asset-loader.service.ts` — the class JSDoc and the inline comment claimed the
  heavy engines stay out of the package, which stopped being true once gen-ui imported the charts
  entry (whose graph imports `echarts`). Both now say the engine *asset* is fetched as a script
  while the option layer comes from the charts entry.
- `buildEChartPresetOption` — `option: null` was treated as absent; it now counts as a supplied
  option, matching the previous gen-ui switch (`sanitizeEChartOption(null)` →
  `{ tooltip: { renderMode: 'richText' } }`). New parity case in `echarts-presets.spec.ts`.
- `REPORT.md` drift fixed: base commit `9848661a`, `echarts-theme.spec.ts` = 8 tests.
