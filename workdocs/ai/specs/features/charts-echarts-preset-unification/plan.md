# Charts ECharts preset unification

**Approved**: 2026-12-16 - user: "já temos charts e o gen ui está implementando o próprio echarts (já temos); melhor complementar os charts que ele usa hoje que não estão na nossa lib charts, passar pra lá e colocar gen ui para utilizar dele." (team mode: plan review waived; verification is the team reviewer's)

## Problem

The `charts` entry (`@decaf-ts/for-angular/charts`) already wraps ECharts for four
config-driven families (line, bar, pie, scatter). The gen-ui `echart` node
(`src/gen-ui/components/genui-echart/genui-echart.component.ts`) carries a second, parallel
ECharts implementation: its own 14-preset option switch (line 197, `buildOption`), its own
sanitizer (`sanitizeEChartOption`, `src/gen-ui/sanitize.ts:207`), its own runtime typing
(`EChartsInstance`/`EChartsApi`, lines 26/32), its own theme token chains (`COLOR_CHAINS`, line 41;
`themeColors` line 304) and its own theme-default merge (`themeDefaults` line 332,
`withThemeDefaults` line 356). Two owners for one engine is why the gen-ui copy drifted: its
`heatmap`/`wordCloud` presets emit an axis-less bar series and throw `xAxis "0" not found`
(BUG-16-12-2026-02), while `treemap` in the same branch happens to work.

When this ships, every ECharts capability gen-ui uses lives in the charts entry: one preset
builder, one sanitizer, one theme-resolution layer and one runtime contract; `genui-echart`
consumes `@decaf-ts/for-angular/charts` and keeps only its Angular shell (`@Dynamic()`,
`IDecafComponent`, theme slots, node reading, i18n, dispose); and BUG-16-12-2026-02 is closed
because the heatmap and wordCloud option shapes are now built and tested in `src/charts`.

### Gap inventory

Every ECharts capability gen-ui uses that `src/charts` lacks, with its gen-ui source line and the
charts surface that should own it. The chart entry's existing option builder is
`buildChartOption(type, config, rows)` (`src/charts/components/echarts/chart-options.ts:373`),
which understands `line | bar | pie | scatter` only (`CHART_TYPES`,
`src/charts/components/echarts/theme.ts:64`).

| # | Category | gen-ui source | Capability missing from charts | Charts landing surface |
| --- | --- | --- | --- | --- |
| G1 | series types | `genui-echart.component.ts:218` | `funnel` series builder | `echarts-presets.ts` `buildEChartPresetOption` |
| G2 | series types | `:223` | `gauge` series builder | same |
| G3 | series types | `:230` | `radar` indicator + series builder | same |
| G4 | series types | `:253` | `sankey` nodes/links builder | same |
| G5 | series types | `:258` | `graph` force-layout builder | same |
| G6 | series types | `:263` | `heatmap` category axes + `visualMap` (broken today) | same |
| G7 | series types | `:264` | `treemap` series builder | same |
| G8 | series types | `:265` | `wordCloud` series with no axes (broken today) | same |
| G9 | preset/option builders | `:197-204` | preset switch over a gen-ui node shape, with `bar` default and raw `option` precedence | `EChartPresetInput`, `buildEChartPresetOption` |
| G10 | preset/option builders | `:204` | raw `option` pass-through (sanitized) | same |
| G11 | sanitization | `sanitize.ts:207` | `sanitizeEChartOption` (depth/array caps, forced rich-text tooltip) | `echarts-sanitize.ts` |
| G12 | asset loading | `genui-echart.component.ts:26,32` and `GenuiAssetLoaderService` | runtime contract (`EChartsApi`, `EChartsInstance`) and one cached runtime resolution | `echarts-runtime.ts` |
| G13 | theme token chains | `:41,304` | three chains `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` resolved from computed style | `echarts-theme.ts` `resolveEChartThemeColors` |
| G14 | theme token chains | `:332,356` | theme defaults filling only unset keys, and an appearance-only patch merge | `buildEChartThemeDefaults`, `withEChartThemeDefaults` |

Counts by category: series types 8 (G1-G8), preset/option builders 2 (G9-G10), sanitization 1
(G11), asset loading 1 (G12), theme token chains 2 (G13-G14) — 14 rows.

## Shape

Two surfaces: the charts entry gains a pure ECharts option layer, and the gen-ui component becomes
its first consumer. One module owns each rule; the component keeps the Angular shell only.

1. `src/gen-ui/components/genui-echart/genui-echart.component.ts` (exists) -> `buildEChartPresetOption` in `src/charts/components/echarts/echarts-presets.ts` (new) — preset and raw-option mapping
2. `echarts-presets.ts` (new) -> `sanitizeEChartOption` in `src/charts/components/echarts/echarts-sanitize.ts` (new) — raw options only
3. `genui-echart.component.ts` (exists) -> `resolveEChartThemeColors`, `buildEChartThemeDefaults`, `withEChartThemeDefaults` in `src/charts/components/echarts/echarts-theme.ts` (new)
4. `genui-echart.component.ts` (exists) -> `resolveEChartRuntime` in `src/charts/components/echarts/echarts-runtime.ts` (new), fed by `GenuiAssetLoaderService.load('echarts')` (exists)
5. `src/charts/public-api.ts` (exists, edited) -> re-exports the four modules; `src/gen-ui/sanitize.ts` (exists, edited) re-exports the sanitizer so its existing readers keep working
6. out: the mounted instance and its disposed lifecycle stay in the component; nothing is persisted, fetched or seeded

```mermaid
flowchart LR
    A["genui-echart.component.ts (exists)"] --> B["echarts-presets.ts (new)"]
    B --> C["echarts-sanitize.ts (new)"]
    A --> D["echarts-theme.ts (new)"]
    A --> E["echarts-runtime.ts (new)"]
    E --> F["GenuiAssetLoaderService.load('echarts') (exists)"]
    G["charts/public-api.ts (exists, edited)"] --> B
    G --> C
    G --> D
    G --> E
    A --> H["gen-ui/sanitize.ts (exists, edited, re-export)"]
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | new charts vocabulary: `EChartPreset` (14 names), preset input, theme colors, runtime API; gen-ui's `ECHART_PRESETS` set keeps the same 14 names but derives from the charts constant |
| stored data | nothing to migrate — no persisted shape, no schema, no seed |
| readers | `src/gen-ui/index.ts:44`, `src/gen-ui/components/genui-node/genui-node.component.ts:25`, `src/gen-ui/components/genui-palette.spec.ts` and the story set keep importing `GenuiEchartComponent` from its folder; `src/gen-ui/sanitize.spec.ts` keeps importing `sanitizeEChartOption` from `./sanitize`, now a re-export |
| bundling | gen-ui imports the charts entry, whose module graph statically imports `echarts`; the gen-ui README sentence "engines are not bundled here" is reworded to name the charts option layer. Flagged for the owner in `REPORT.md` — a pure sub-entry would avoid the static import and is not asked for here |
| palette | no colour literal added anywhere; the moved chains keep `--dcf-color-*` terminals and the gen-ui stylesheet keeps the `_genui-palette.scss` mixin |

Data: none - nothing is persisted, fetched or seeded by either surface; the instance is disposed on destroy.

## Surface

None - nothing consumed outside changes: no route, auth, fetch or persisted shape is added. The
additions are named exports of the existing `@decaf-ts/for-angular/charts` entry, and the gen-ui
selector `ngx-decaf-genui-echart`, its `node`/`state` inputs, its theme slots, its
`IDecafComponent` members and its `chart.failed` i18n key keep their names and types.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| charts ECharts option API | named exports from `@decaf-ts/for-angular/charts`: `EChartPreset`, `ECHART_PRESET_NAMES`, `EChartPresetInput`, `isEChartPreset`, `buildEChartPresetOption`, `sanitizeEChartOption`, `ECHART_COLOR_CHAINS`, `EChartThemeColors`, `resolveEChartThemeColors`, `buildEChartThemeDefaults`, `withEChartThemeDefaults`, `EChartsApi`, `EChartsInstance`, `resolveEChartRuntime` | re-exporting under `Genui*` names or adding a third module - two homes for one contract, which is the defect this spec removes |
| gen-ui sanitizer path | `src/gen-ui/sanitize.ts` keeps `export { sanitizeEChartOption } from '@decaf-ts/for-angular/charts'` with the same signature | deleting the gen-ui export - breaks `sanitize.spec.ts` and every consumer importing it from the gen-ui entry |
| `heatmap` option shape | category `xAxis` + single-row category `yAxis` + `visualMap` + `[xIndex, 0, value]` data | keeping the axis-less bar series - BUG-16-12-2026-02 |
| `wordCloud` runtime | builder emits `series: [{ type: 'wordCloud', data: [{ name, value }] }]` with no axes; no dependency added; the extension is registered by the consumer/harness | adding `echarts-wordcloud` as a dependency - not authorized in this task and its echarts 6 compatibility is unverified |

- Nothing else in this change is hard to reverse

## Slices

Two slices, sequentially dependent; the single implementer runs S1 then S2 (S2 imports S1's
surface, so it cannot start first).

1. **S1 — charts option layer.** Create `echarts-presets.ts`, `echarts-sanitize.ts`,
   `echarts-theme.ts`, `echarts-runtime.ts` and their four specs under
   `src/charts/components/echarts/`; export them from `src/charts/public-api.ts`; document them in
   the echarts README. The builders reproduce the 12 working presets' option graphs and give
   `heatmap`/`wordCloud` their own shapes; the sanitizer is moved byte-equivalent; the theme and
   runtime helpers are extracted byte-equivalent from the gen-ui component. Verification: the
   scoped charts run and the contract gate.
2. **S2 — gen-ui consumption, BUG resolution, docs and gates.** Rewire `genui-echart` to the charts
   entry, keep `GenuiAssetLoaderService` as the runtime source, re-export the sanitizer from
   `src/gen-ui/sanitize.ts`, derive `ECHART_PRESETS` from `ECHART_PRESET_NAMES`, extend the
   component spec with the two corrected presets and the parity set, update the three READMEs, move
   BUG-16-12-2026-02 to `.history`, and run every gate. Verification: the scoped gen-ui run, the
   contract gate, the typechecks, lint, storybook build and one final library build.

## Criteria

### S1: charts ECharts option layer (P1)

The charts entry owns the option builders, sanitizer, theme resolution and runtime contract gen-ui
uses today.

**Acceptance Criteria**

1. The system SHALL expose the 14 names in the Landing table from
   `src/charts/components/echarts/{echarts-presets,echarts-sanitize,echarts-theme,echarts-runtime}.ts`
   through `src/charts/public-api.ts`; `ECHART_PRESET_NAMES` SHALL list exactly `bar`, `line`,
   `area`, `bigline`, `pie`, `scatter`, `funnel`, `gauge`, `radar`, `sankey`, `graph`, `heatmap`,
   `treemap`, `wordCloud`, and `EChartPreset` SHALL be their union.
2. WHEN `buildEChartPresetOption` receives the `heatmap` preset THEN it SHALL return category
   `xAxis` and `yAxis`, a `visualMap`, and a `series` of `type: 'heatmap'` whose data entries are
   `[xIndex, 0, value]`; WHEN it receives `wordCloud` THEN it SHALL return a single
   `type: 'wordCloud'` series with `{ name, value }` data and no `xAxis` or `yAxis` key.
3. WHEN `buildEChartPresetOption` receives `funnel`, `gauge`, `radar`, `sankey`, `graph` or `treemap` THEN it SHALL emit
   that preset's own series type (`type: 'funnel'`, `'gauge'`, `'radar'` with `radar.indicator`,
   `'sankey'` with `links`, `'graph'` with `layout: 'force'`, `'treemap'`), with the same data,
   series and links mapping gen-ui uses today.
4. WHEN the input carries a raw `option` THEN the system SHALL return
   `sanitizeEChartOption(option)` and ignore the preset; IF neither a known preset nor an option is
   supplied THEN it SHALL fall back to the `bar` shape.
5. The system SHALL keep the 12 presets that work today (`bar`, `line`, `area`, `bigline`, `pie`,
   `scatter`, `funnel`, `gauge`, `radar`, `sankey`, `graph`, `treemap`) byte-identical to the
   gen-ui `buildOption` output for the same node, proved by a table-driven spec that compares every
   preset's option graph.
6. The system SHALL keep `sanitizeEChartOption(option, maxDepth = 10, maxArray = 500)` behaviour:
   allowlisted keys only, forced `tooltip.renderMode: 'richText'`, depth and array caps, and
   `{ tooltip: { renderMode: 'richText' } }` for invalid input; `src/gen-ui/sanitize.ts` SHALL
   re-export it from the charts entry and its existing tests SHALL stay unchanged and green.
7. The system SHALL expose the three token chains (`--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` →
   `--dcf-color-*`) through `ECHART_COLOR_CHAINS`, and `withEChartThemeDefaults` SHALL fill only
   unset keys, keep authored values, and return only missing keys when `patchOnly` is true.
8. The system SHALL expose `resolveEChartRuntime(source)` that awaits the supplied source once per
   call, returns the resolved `EChartsApi`, and rejects with a named error when the resolved value
   has no `init` function; no module-level global mutable besides the source cache.

### S2: gen-ui consumption and BUG resolution (P1)

`genui-echart` consumes the charts entry and BUG-16-12-2026-02 is closed.

**Acceptance Criteria**

9. The `src/gen-ui/components/genui-echart/genui-echart.component.ts` SHALL import
   `buildEChartPresetOption`, `resolveEChartThemeColors`, `buildEChartThemeDefaults`,
   `withEChartThemeDefaults` and `resolveEChartRuntime` from `@decaf-ts/for-angular/charts`, and
   SHALL contain no local preset switch, `COLOR_CHAINS`, `EChartsApi`, `EChartsInstance`,
   `themeColors`, `themeDefaults` or `withThemeDefaults`; no file SHALL import into `src/lib` by
   relative path.
10. The component SHALL keep its selector `ngx-decaf-genui-echart`, its required `node` input, its
    `state` input, its public `host`, `failed`, `failureText`, `title`, `height`, `elementClass`
    members, its `@Dynamic()` decorator, its `IDecafComponent` surface, its `chart.failed` i18n
    key, its three `genuiEchartTheme` slots byte for byte, and its dispose-on-destroy lifecycle.
11. WHEN the component receives a `heatmap` node THEN `setOption` SHALL receive the heatmap option
    from AC 2 and SHALL not throw `xAxis "0" not found`; WHEN it receives a `wordCloud` node THEN
    `setOption` SHALL receive the axis-less wordCloud series from AC 2.
12. The system SHALL keep `ECHART_PRESETS` in `src/gen-ui/schema.ts` as a `ReadonlySet<string>`
    with the same 14 names, derived from `ECHART_PRESET_NAMES`, and SHALL keep the `GenuiEChart`
    node shape (`preset`, `data`, `series`, `links`, `palette`, `option`) unchanged.
13. WHEN the change closes BUG-16-12-2026-02 THEN the artifact SHALL exist at
    `workdocs/ai/artifacts/.history/BUG-16-12-2026-02-genui-echart-heatmap-and-wordcloud-prese.md`
    and no open copy SHALL remain under `workdocs/ai/artifacts/`.
14. The system SHALL update `src/charts/components/echarts/README.md`, `src/charts/README.md`,
    `src/gen-ui/components/genui-echart/README.md` and `src/gen-ui/README.md` to name the moved
    option layer, the two corrected presets, the optional wordCloud extension and the charts entry
    as the gen-ui consumer, keeping every unchanged statement true.

## Out of scope

| Excluded | Why |
| --- | --- |
| Apex wrappers and the other gen-ui engines (mermaid, three, maplibre) | the request names the ECharts capability only |
| Adding `echarts-wordcloud` or any dependency | not authorized; compatibility with echarts 6.1 is unverified (flagged in the plan) |
| A new secondary entry point for the pure option layer | it is a packaging change the owner did not ask for; the bundling consequence is flagged instead |
| Changes under `src/lib` | the request targets the charts and gen-ui entries |
| The graph editor (`src/diagrams/components/graph/**`) | excluded from the port program (POLICY.md) |
| Seed data, stories beyond the existing echart story set | no new state or story is asked for; the story spec keeps its 3 tests |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| wordCloud runtime | builder emits the correct axis-less series; no dependency added; consumers/harness register the extension | installing `echarts-wordcloud` is not authorized and its echarts 6 support is unverified; the broken cartesian shape is what must stop | y |
| gen-ui import path | `@decaf-ts/for-angular/charts`, as the owner named it | a pure sub-entry would keep the static `echarts` import out of the gen-ui module graph, but that is a packaging change beyond this request; flagged in `REPORT.md` | y |
| asset source | `GenuiAssetLoaderService.load('echarts')` stays the runtime source, passed to `resolveEChartRuntime` | moving `GENUI_CONFIG.assetBaseUrl` into charts duplicates configuration for one engine | y |
| 12-preset parity | the option graphs stay byte-identical to today's gen-ui output | a rewrite would need a visual comparison the evidence policy forbids | y |
| charts component untouched | `DcfChartComponent` and `chart-options.ts` keep their config-driven builders | the new preset layer is additive; the four component families are not gen-ui consumers | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - this spec removes a duplicated implementation; it departs from no binding capture or
documented source.

## Sources

- `src/gen-ui/components/genui-echart/genui-echart.component.ts` lines 26-41, 197-275, 304-356 (`buildOption`, runtime typing, token chains, theme merge)
- `src/gen-ui/sanitize.ts:207` and `src/gen-ui/schema.ts:165` (`sanitizeEChartOption`, `ECHART_PRESETS`)
- `src/charts/components/echarts/chart-options.ts:373` and `src/charts/components/echarts/theme.ts:64` (existing builders and `CHART_TYPES`)
- `workdocs/ai/artifacts/BUG-16-12-2026-02-genui-echart-heatmap-and-wordcloud-prese.md`
- `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` (2026-12-16, no screenshots)
- `src/gen-ui/components/genui-echart/README.md` and `src/stories/gen-ui/genui-echart.stories.ts` (preset set, class-hook and i18n contract)
