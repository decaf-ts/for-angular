# Charts ECharts preset unification - checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-charts: `npm run test:fast -- --include='**/charts/components/echarts/echarts-*.spec.ts'`
Run unit-genui: `npm run test:fast -- --include='**/genui-echart*.spec.ts' --include='**/gen-ui/sanitize.spec.ts' --include='**/genui-palette.spec.ts'`
Run contract: `node workdocs/ai/specs/features/charts-echarts-preset-unification/check-charts-preset-unification-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/charts-echarts-preset-unification/check-charts-preset-unification-contract.mjs`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Run lint: `rtk proxy npm run lint; echo "lint exit $?"`
Run build: `npm run build:lib; echo "build exit $?"`
Run storybook: `npm run storybook:build; echo "storybook exit $?"`
Plan: `workdocs/ai/specs/features/charts-echarts-preset-unification/plan.md`

14 checks in 2 slices · 4 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

Neighbour gates: **none relaxed.** `workdocs/ai/specs/features/*/check-*.mjs` was scanned on
2026-12-16; no neighbour gate pins `src/charts`, `src/gen-ui/components/genui-echart`, the
`sanitizeEChartOption` symbol or BUG-16-12-2026-02. The gen-ui echart-map gate pins the component
folder and its theme hooks, both preserved here; this spec edits no roadmap row.

## Checks

### S1 - charts ECharts option layer

**C1** - `src/charts/components/echarts/` carries `echarts-presets.ts`, `echarts-sanitize.ts`, `echarts-theme.ts`, `echarts-runtime.ts` and one spec per module; `src/charts/public-api.ts` exports the 14 names in the Landing table; `ECHART_PRESET_NAMES` holds exactly `bar`, `line`, `area`, `bigline`, `pie`, `scatter`, `funnel`, `gauge`, `radar`, `sankey`, `graph`, `heatmap`, `treemap`, `wordCloud`; `EChartPreset` is their union (AC 1)
Proof: run contract-state | check-charts-preset-unification-contract: state green
Proof: run contract | check-charts-preset-unification-contract: contract green
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/echarts-presets.spec.ts

**C2** - The `heatmap` preset emits category `xAxis` and `yAxis`, a `visualMap` and a `type: 'heatmap'` series with `[xIndex, 0, value]` data; the `wordCloud` preset emits one `type: 'wordCloud'` series with `{ name, value }` data and no `xAxis`/`yAxis` key (AC 2)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/echarts-presets.spec.ts

**C3** - `funnel`, `gauge`, `radar`, `sankey`, `graph` and `treemap` each emit their own series type, `radar` also carries `radar.indicator`, `sankey` and `graph` carry the node `links`, and the data/series/links mapping matches the gen-ui switch (AC 3)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/echarts-presets.spec.ts

**C4** - A raw `option` wins over the preset and reaches the builder sanitized; an unknown or missing preset falls back to the `bar` shape without throwing (AC 4)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/echarts-presets.spec.ts

**C5** - A table-driven spec compares all 12 presets that work today against the gen-ui `buildOption` output graph and finds them identical (AC 5)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/echarts-presets.spec.ts

**C6** - `sanitizeEChartOption(option, maxDepth = 10, maxArray = 500)` keeps the allowlist keys, forced `tooltip.renderMode: 'richText'`, the depth/array caps and the invalid-input fallback; `src/gen-ui/sanitize.ts` re-exports it from `@decaf-ts/for-angular/charts`, and `src/gen-ui/sanitize.spec.ts` stays byte-identical and green (AC 6)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/echarts-sanitize.spec.ts
Proof: run unit-genui | ✓ for-angular-app src/gen-ui/sanitize.spec.ts
Proof: run contract | check-charts-preset-unification-contract: contract green

**C7** - `ECHART_COLOR_CHAINS` holds the three chains ending in `--dcf-color-*`; `resolveEChartThemeColors` returns host tokens first, falls through the chain, and returns the palette expression without a view; `withEChartThemeDefaults` fills only unset keys, keeps authored values, and returns only missing keys in patch mode (AC 7)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/echarts-theme.spec.ts

**C8** - `resolveEChartRuntime(source)` awaits the supplied source, returns the resolved API, and rejects with a named error when the value has no `init`; concurrent callers do not receive a second execution of the source (AC 8)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/echarts-runtime.spec.ts

### S2 - gen-ui consumption and BUG resolution

**C9** - `genui-echart.component.ts` imports `buildEChartPresetOption`, `resolveEChartThemeColors`, `buildEChartThemeDefaults`, `withEChartThemeDefaults` and `resolveEChartRuntime` from `@decaf-ts/for-angular/charts`; it defines none of the local preset switch, `COLOR_CHAINS`, `EChartsApi`, `EChartsInstance`, `themeColors`, `themeDefaults` or `withThemeDefaults`; no relative import into `src/lib` exists (AC 9)
Proof: run contract | check-charts-preset-unification-contract: contract green
Proof: run unit-genui | ✓ for-angular-app src/gen-ui/components/genui-echart/genui-echart.component.spec.ts

**C10** - The component keeps selector `ngx-decaf-genui-echart`, the `node`/`state` inputs, the `host`, `failed`, `failureText`, `title`, `height` and `elementClass` members, `@Dynamic()`, the `IDecafComponent` surface, the `chart.failed` key, the three `genuiEchartTheme` hooks byte for byte, and dispose on destroy (AC 10)
Proof: run unit-genui | ✓ for-angular-app src/gen-ui/components/genui-echart/genui-echart.component.spec.ts
Proof: run contract | check-charts-preset-unification-contract: contract green

**C11** - A `heatmap` node reaches `setOption` with the AC 2 option and no `xAxis "0" not found` throw; a `wordCloud` node reaches `setOption` with the axis-less series; a wordCloud series the loaded runtime does not support leaves the localized `chart.failed` state reachable (AC 11)
Proof: run unit-genui | ✓ for-angular-app src/gen-ui/components/genui-echart/genui-echart.component.spec.ts

**C12** - `ECHART_PRESETS` stays a `ReadonlySet<string>` with the same 14 names derived from `ECHART_PRESET_NAMES`, and `GenuiEChart` keeps `preset`, `data`, `series`, `links`, `palette` and `option` (AC 12)
Proof: run contract | check-charts-preset-unification-contract: contract green
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/echarts-presets.spec.ts

**C13** - BUG-16-12-2026-02 sits at `workdocs/ai/artifacts/.history/BUG-16-12-2026-02-genui-echart-heatmap-and-wordcloud-prese.md` and no open copy remains under `workdocs/ai/artifacts/` (AC 13)
Proof: run contract | check-charts-preset-unification-contract: contract green

**C14** - The four READMEs name the moved option layer, the corrected presets, the optional wordCloud extension and the charts entry as the gen-ui consumer with every unchanged statement true; the scoped runs, both typechecks, lint, the storybook build and one library build exit 0 at the reviewed HEAD (AC 14)
Proof: run contract | check-charts-preset-unification-contract: contract green
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/echarts-presets.spec.ts
Proof: run unit-genui | ✓ for-angular-app src/gen-ui/components/genui-echart/genui-echart.component.spec.ts
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0
Proof: run lint | lint exit 0
Proof: run build | build exit 0
Proof: run storybook | storybook exit 0

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| Charts preset surface (14) | `heatmap` C2 · `wordCloud` C2 · `funnel` C3 · `gauge` C3 · `radar` C3 · `sankey` C3 · `graph` C3 · `treemap` C3 · `bar` C4/C5 · `line` C5 · `area` C5 · `bigline` C5 · `pie` C5 · `scatter` C5 | - |
| Gap categories (5) | series types C2 · preset/option builders C2/C3 · sanitization C6 · asset loading C8 · theme token chains C7 | - |
| Gate modes (2) | state C1 · contract C1/C9 | - |
| Build surfaces (5) | scoped charts C2 · scoped gen-ui C11 · spec types C14 · lib types C14 · lint C14 | - |
| BUG lifecycle (2) | open at start C13 · resolved at close C13 | - |

- Claims naming a public export: C1, C6, C7, C8, C12 - each is pinned by the contract gate and its module spec
- Claims that cross the entry boundary: C9, C10, C11 - the component spec mounts the real component with the charts builders

## Swept

- validation: C2, C4
- failure modes: C8, C11
- idempotency: C8
- authorization: n/a - no route, user scope or permission is touched
- concurrency: C8
- data lifecycle: C13
- dependency failure: C11
- state transitions: C7
- observability: C11

## Handoff

**Dispatched:** none yet - the implementer prompt is written at dispatch time by the orchestrator.
