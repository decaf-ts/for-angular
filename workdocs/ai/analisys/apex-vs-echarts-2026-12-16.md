# Apex vs ECharts — migration inventory for `gen-ui` and `charts`

Read-only investigation. No code, spec, story or test was changed; no `BUG-*.md` / `TICKET-*.md`
was filed (dispatch: the owner ordered the spec route).

- Repository: `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`
- Branch: `newForAngularMigrations`, base commit `0d5db8394f881b08645ec6b162e71571a254e00d` (clean tree)
- Date: 2026-12-16
- Method: `graphify query` (graph present), `codegraph_explore`, then the source files cited below,
  plus the local `dist/lib` FESM build for the bundle claim of `tests/package/bundle-isolation.spec.ts`.

## The owner's decision (verbatim)

"temos varios echarts, se o apex tiver equivalente, escreve as integracoes com apex, e gen ui passa a
usar apex em vez de echarts (feio demais)"

Reading: wherever the Apex family in `src/charts/components/apex/**` has an equivalent of an
ECharts-based surface, the integration is written against Apex; the `gen-ui` entry stops rendering
ECharts. This document inventories the surfaces, maps each to the Apex counterpart that exists
today, gives a verdict per item, and names the seams and one-way doors a later spec owns.

## Mental model

**Overview.** The chart capability lives in two secondary entry points. `@decaf-ts/for-angular/charts`
owns the engines: a CRUD-aware ECharts component family (line/bar/pie/scatter plus a curve editor),
a CRUD-aware ApexCharts family (bar/line/pie/radar/radial), and the engine-free layers both share
(config models, row/query helpers, virtual dataset). `@decaf-ts/for-angular/gen-ui` renders
model-authored UI nodes; its `echart` node is an Angular shell over the charts entry's ECharts
preset builder and sanitizer, while `plot` and `chart` are engine-free inline renderers.

**Key concepts.**

- *Family wrapper*: a component that only pins `chartType` on a base (`DcfChartComponent` /
  `DcfApexChartComponent`); inputs, CRUD form, accessible table and error state live in the base.
- *Config*: a plain object or decorated model per family (`LineChartConfig`, `BarChartConfig`,
  `PieChartConfig`, `ScatterChartConfig`; Apex adds `ApexPieChartConfig`, `ApexRadarChartConfig`,
  `ApexRadialChartConfig`).
- *Options builder*: pure function mapping config + rows -> engine options
  (`buildChartOption`, `buildApexOptions` and the per-family builders).
- *GenUI node*: the server-validated JSON the harness emits; `type: 'echart'` carries a `preset`
  (or a raw `option`), `data`, `series`, `links`, `title`, `height`.

**How it works today.**

- ECharts path: `DcfChartComponent` statically imports `echarts`
  (`src/charts/components/echarts/chart.component.ts:44`), loads rows (direct `data`, a dataset view
  or a `VirtualDataset` sub-query), builds an option with `buildChartOption`, then applies palette
  tokens, forced-colors decals, reduced-motion and a 3:1 contrast adjustment before `setOption`.
  The ECharts family owns the entire option graph, so any chart shape expressible as an ECharts
  option can be added without changing component inputs.
- Apex path: `DcfApexChartComponent` lazily `import('apexcharts')`
  (`src/charts/components/apex/apex-chart/apex-chart.component.ts:355`), reuses the ECharts data
  loading, config models (bar/line) and accessible table, and maps config + rows through
  `buildApexOptions`. Apex options are produced only by the builders in `apex-options.ts`; there is
  no raw-options escape hatch.
- gen-ui path: `GenuiEchartComponent` (`src/gen-ui/components/genui-echart/genui-echart.component.ts:79`)
  asks `GenuiAssetLoaderService` for the ECharts engine script (`:119`,
  `src/gen-ui/genui-asset-loader.service.ts:9,16-21`), and imports the option/preset/sanitizer/theme
  layer from `@decaf-ts/for-angular/charts` (`:18-25`). It re-applies an appearance-only theme patch
  on document theme mutations (`:176-189`).

## 1. Inventory

### 1.1 `charts` entry — ECharts surfaces

| # | Surface | Where | Role |
| --- | --- | --- | --- |
| 1 | `DcfChartComponent` (`ngx-decaf-chart`) | `src/charts/components/echarts/chart.component.ts:70-80`; selector `:72`; line default `theme.ts:19` | CRUD-aware base: loading, CRUD config form, accessible table, palette/forced-colors/reduced-motion rendering |
| 2 | `DcfLineChartComponent` | `src/charts/components/echarts/line/line-chart.component.ts:32-37` | line family wrapper |
| 3 | `DcfBarChartComponent` | `src/charts/components/echarts/bar/bar-chart.component.ts:32-37` | bar family wrapper (stack, horizontal) |
| 4 | `DcfPieChartComponent` | `src/charts/components/echarts/pie/pie-chart.component.ts:32-37` | pie family wrapper (radius) |
| 5 | `DcfScatterChartComponent` | `src/charts/components/echarts/scatter/scatter-chart.component.ts:32-37` | scatter family wrapper |
| 6 | `DcfCurveEditorComponent` (`ngx-decaf-curve-editor`) | `src/charts/components/echarts/curve-editor/curve-editor.component.ts:130`; `echarts.init` `:450`; draggable graphic handles `:825-895` | interactive curve editor (ECharts graphics + `@cortex-js/compute-engine` formula flow) |
| 7 | ECharts option layer | `chart-options.ts:122,150,170,195,360`; `chart-config.models.ts:246,257,308,321,342` | config normalization, row grouping/categories/alignment, decorated config models, `buildChartOption` |
| 8 | ECharts preset builder (14 presets) | `echarts-presets.ts:18-33` (names), `:130-231` (builder) | `bar, line, area, bigline, pie, scatter, funnel, gauge, radar, sankey, graph, heatmap, treemap, wordCloud` |
| 9 | Raw-option sanitizer | `echarts-sanitize.ts:27-61` | allowlist cleanup + forced rich-text tooltip for author options |
| 10 | ECharts theme layer | `echarts-theme.ts:20-30,76-95,109-123,137-162` | token-chain color resolution and non-destructive theme merge/patch |
| 11 | ECharts runtime typing/resolution | `echarts-runtime.ts:14-40,67-80` | engine contract, per-source caching, `EChartRuntimeError` |
| 12 | Engine import | `chart.component.ts:44` (static), `curve-editor.component.ts:14,24` | the `echarts` package import that keeps the entry engine-bound |
| — | Shared, engine-free infrastructure | `virtual-dataset.ts:106,234,247,263,328`; `theme.ts:16,76,97,110,121,166`; `chart-options.ts:150,170,195`; `chart-config.models.ts` | used by both ECharts and Apex; not part of the migration |

All of items 1-11 are exported from `src/charts/public-api.ts` (components `:8-16`; presets
`:49-60`; sanitizer `:62`; theme `:64-70`; runtime `:72-73`; config types/models `:75-101`; option
helpers `:103-110`; virtual dataset `:112+`).

### 1.2 `gen-ui` entry — ECharts surfaces

| # | Surface | Where | Role |
| --- | --- | --- | --- |
| 13 | `GenuiEchartComponent` (`ngx-decaf-genui-echart`) | `src/gen-ui/components/genui-echart/genui-echart.component.ts:79`; render path `:197-210`; theme patch `:176-189` | Angular shell for `type: 'echart'`; imports the charts option layer at `:18-25` |
| 14 | `echart` node wiring | `src/gen-ui/components/genui-node/genui-node.component.ts:33,85`; template `genui-node.component.html:768-769` | maps `type: 'echart'` to the component |
| 15 | `GenuiEChart` node contract | `src/gen-ui/types.ts:1610-1620` | `preset`, `data`, `series`, `links`, `palette`, `option`, `title`, `height` |
| 16 | ECharts preset vocabulary | `src/gen-ui/schema.ts:3,167` (`ECHART_PRESETS`), `:40` (`'echart'` whitelist) | public, derived from `ECHART_PRESET_NAMES` of the charts entry |
| 17 | Sanitizer re-export | `src/gen-ui/sanitize.ts:199` | published re-export of `sanitizeEChartOption` |
| 18 | Engine asset route | `src/gen-ui/genui-asset-loader.service.ts:9,16-21,59-71` | fetches `echarts.js` from `/genui/assets` at runtime; engine not bundled |

### 1.3 Inspected and found NOT ECharts

- `GenuiPlotComponent` — samples expressions with `sampleExpr` and paints normalized SVG; no engine
  (`src/gen-ui/components/genui-plot/genui-plot.component.ts:44-48,100-137`; gen-ui README `:207`
  groups `plot` with the inline renderers).
- `type: 'chart'` node — inline DOM/SVG donut, line path and bar list, no engine
  (`src/gen-ui/components/genui-node/genui-node.component.html:266-292`; type at `types.ts:971`).

Both are excluded from the migration tally: no ECharts dependency, no change required.

## 2. Capability matrix

### 2.1 Apex family as it exists today

- Base `DcfApexChartComponent` (`src/charts/components/apex/apex-chart/apex-chart.component.ts:78`):
  same CRUD wiring as the ECharts base, same accessible data table and live status region
  (`apex-chart.component.html:12-64`), dark palette class toggle (`:223-230`), width-driven re-render
  (`:271-281,388-393`), lazy engine import (`:355`), palette from `--dcf-*` tokens (`:403-418`).
- Bindings: `config` `:85`, `dataset` `:87`, `datasetQuery` `:89`, `data` as a writable `model()`
  `:91`, `colors` `:96` (an Apex-only addition), `height` `:98`, `configChanged` `:100`,
  `chartError` `:102`.
- Families: `bar`, `line` (area via config), `pie` (donut default), `radar`, `radial` (radialBar;
  `semi` gauge look) — `src/charts/components/apex/apex-config.ts:17,26`; wrappers at
  `bar/apex-bar-chart.component.ts:32-37`, `line/...:32-37`, `pie/...:32-37`, `radar/...:32-37`,
  `radial/...:32-37`.
- Option builders: `buildApexBarOptions` `apex-options.ts:109-168` (stack, horizontal, legend,
  tooltip, width-driven labels), `buildApexLineOptions` `:184-241` (`smooth`, `area`), pie
  `:255-319` (`donut`, total in the hole), radar `:332-378` (`seriesField`, `filled`), radial
  `:392-452` (`semi`, percent values), dispatcher `:467-488`.
- Bar/line reuse the ECharts config models; pie/radar/radial have their own decorated models
  (`apex-config.ts:70-214,251-253`).
- The installed `apexcharts` library (8.9.2, `node_modules/apexcharts/package.json`) supports many
  more chart types than the repo integrates — `line, area, bar, column, pie, donut, radialBar,
  scatter, bubble, heatmap, candlestick, boxPlot, histogram, radar, polarArea, rangeBar, rangeArea,
  waterfall, dumbbell, streamgraph, raincloud, treemap, sunburst, icicle, funnel, pyramid, gauge`
  (`node_modules/apexcharts/types/apexcharts.d.ts:1984-2033`; some types require extra feature
  imports, per the same file's comments). **Capability exists in the engine, integration does not.**

### 2.2 Charts-entry components

| ECharts item | Apex counterpart today | Concrete mapping | Gap | Verdict |
| --- | --- | --- | --- | --- |
| `DcfChartComponent` (line default) | `DcfApexLineChartComponent` (or any Apex wrapper) | same `config`/`dataset`/`datasetQuery`/`data`/`height`/`configChanged`/`chartError`; `data` becomes writable (superset) | base Apex default is `bar` (`apex-config.ts:26`), not line; swap by tag must pick `ngx-decaf-apex-line-chart` | partial |
| `DcfLineChartComponent` | `DcfApexLineChartComponent` | `LineChartConfig` `{title,xField,yField,seriesField,legend,tooltip,smooth,area}` consumed field-for-field by `buildApexLineOptions` (`apex-options.ts:184-241`); `smooth` -> curve, `area` -> `chart.type: 'area'` + gradient fill | no `prefers-reduced-motion` handling; no forced-colors decals; no contrast adjustment; ECharts shows symbols for <=32 rows (`chart-options.ts:255`), Apex hides markers (`apex-options.ts:214-220`) | partial |
| `DcfBarChartComponent` | `DcfApexBarChartComponent` | `BarChartConfig` `{stack,horizontal,legend,tooltip}` -> `chart.stacked`, `plotOptions.bar.horizontal`, legend/tooltip (`apex-options.ts:109-168`) | same accessibility/engine gaps; compact tick formatting differs (`apexCompact`, `:70-73`) | partial |
| `DcfPieChartComponent` | `DcfApexPieChartComponent` | `PieChartConfig` `{nameField,valueField,legend,tooltip}` mapped; `donut` switch instead of `radius` | `radius` is ignored; default shape flips from flat pie (`radius: '60%'`, `chart-options.ts:340`) to donut (`apex-config.ts:222`) | partial |
| `DcfScatterChartComponent` | none | — | ApexCharts supports `scatter` (`apexcharts.d.ts:1997`), but the repo has no scatter wrapper, config model or builder | no equivalent |
| `DcfCurveEditorComponent` | none | — | interactive draggable graphic handles (`curve-editor.component.ts:825-895`) plus compute-engine formula sampling have no Apex counterpart in this repo | no equivalent |

### 2.3 `gen-ui` presets and node paths

Preset semantics come from `buildEChartPresetOption` (`echarts-presets.ts:130-231`). Apex needs
rows plus a family config, so every mapped preset needs a small adapter in the gen-ui shell.

| GenUI preset / path | Apex counterpart | Concrete mapping | Gap | Verdict |
| --- | --- | --- | --- | --- |
| `bar` (`:222-229`) | Apex bar | `{label,value}[]` -> rows `{x: label, y: value}`; config `{xField:'x', yField:'y'}`; optional `series` -> `seriesField` | look changes (rounded end columns, compact ticks); a11y gaps | partial |
| `line` (`:213-221`) | Apex line | same rows; config `{}` | look, markers hidden; a11y gaps | partial |
| `area` (`:213-221`) | Apex line | rows; config `{area: true}` | gradient/look; a11y gaps | partial |
| `bigline` (`:213-221`) | Apex line | identical to `line` in the ECharts builder (case fall-through) | same as line | partial |
| `pie` (`:141-147`) | Apex pie | `{label,value}[]` -> rows `{name,value}`; config `{nameField:'name', valueField:'value', donut:false}` to preserve a flat pie | Apex default is a donut with a total; `radius` has no equivalent | partial |
| `scatter` (`:176-182`) | none | — | no Apex scatter integration in this repo | no equivalent |
| `funnel` (`:148-152`) | none | — | `apexcharts` supports `funnel` (`apexcharts.d.ts:2020`), but no builder/wrapper/config model exists | no equivalent |
| `gauge` (`:153-159`) | Apex radial | rows `{name,value}`; config `{nameField:'name', valueField:'value', semi:true}` (`apex-options.ts:392-452`) | ECharts gauge scales 0..max(100, values); Apex radial treats the value as a 0-100 percent and draws a radialBar, not a gauge dial | partial |
| `radar` (`:160-175`) | Apex radar | preset `series` -> rows `{x: axisLabel, y: value, series: seriesLabel}`; config `{xField:'x', yField:'y', seriesField:'series', filled:true}` | axis maximum derives differently (ECharts `max(1, values)` vs Apex auto-scale) | partial |
| `sankey` (`:183-187`) | none | — | ApexCharts has no `sankey` type (`apexcharts.d.ts:1984-2033`); links are not consumable | no equivalent |
| `graph` (`:188-194`) | none | — | no force/graph type in ApexCharts; `links` have no consumer | no equivalent |
| `heatmap` (`:195-202`) | none | — | `apexcharts` supports `heatmap` (type union), no repo integration | no equivalent |
| `treemap` (`:203-207`) | none | — | `apexcharts` supports `treemap` (type union), no repo integration | no equivalent |
| `wordCloud` (`:208-212`) | none | — | ApexCharts has no word-cloud type | no equivalent |
| `GenuiEchartComponent` shell (`:79-211`) | none directly; reusable pieces exist | the shell can build Apex config + rows and either host `DcfApex*ChartComponent` or call `buildApexOptions` on its own lazy `apexcharts` instance | shell semantics (preset expansion, raw option, theme patch on a live ECharts instance) have no Apex counterpart; rewrite required | partial |
| raw `option` (`:130-132` + `echarts-sanitize.ts:27-61`) | none | — | Apex options are builder-owned; no `option` input exists on `DcfApexChartComponent`; an ECharts option graph is not translatable; a future Apex raw-options path would need its own sanitizer because `ApexOptions` carries formatter functions and events | no equivalent |

### 2.4 What ECharts offers that the Apex family does not

- Series/option shapes beyond bar, line/area, pie/donut, radar, radialBar: scatter (component and
  preset), funnel, gauge, sankey, graph, heatmap, treemap, wordCloud, and arbitrary raw options.
- Preset expansion (`ECHART_PRESET_NAMES`, 14 names) and the raw-option sanitizer with forced
  rich-text tooltip.
- Interaction-state-preserving theme patches on a live instance (`genui-echart.component.ts:176-189`,
  `echarts-theme.ts:137-162`).
- Engine-level accessibility behavior in the ECharts base: `prefers-reduced-motion`
  (`chart.component.ts:258-263,394-395`), forced-colors decals/symbols and system colors
  (`:374-377,388-392,405,416-438,445`), dark-mode 3:1 contrast adjustment (`:390-393,452-488`),
  OKLCH->hex conversion (`:490-515`). The Apex base has none of these: its palette resolution is
  `apex-chart.component.ts:403-418` and it has no `matchMedia`, decal or contrast logic.
- An interactive editor surface (`ngx-decaf-curve-editor`) with draggable graphic handles and a
  compute-engine formula loop.

## 3. Equivalence verdicts

Definitions used: **equivalent** = drop-in, no documented gap; **partial** = works with a named
gap; **no equivalent** = ECharts stays. Counted items: 6 charts-entry components + 14 gen-ui presets
+ the gen-ui shell + the raw-option path = 22.

| Group | Items | Equivalent | Partial | No equivalent |
| --- | --- | --- | --- | --- |
| Charts-entry components | 6 | 0 | 4 (base chart, line, bar, pie) | 2 (scatter, curve editor) |
| GenUI presets | 14 | 0 | 7 (bar, line, area, bigline, pie, radar, gauge) | 7 (scatter, funnel, sankey, graph, heatmap, treemap, wordCloud) |
| GenUI shell / raw option | 2 | 0 | 1 (shell) | 1 (raw option) |
| **Total** | **22** | **0** | **12** | **10** |

Why zero `equivalent`: bar and line are API drop-ins (same inputs, same config fields), but they
still carry the parity gaps in section 2.2 (Apex base has no reduced-motion/forced-colors/contrast
behavior). If the spec decides those gaps are out of scope, bar and line upgrade to `equivalent`;
nothing else does.

**Premise check (pushback).** "gen ui passa a usar apex em vez de echarts" is only fully reachable
for 7 of the 14 presets with today's Apex family; 6 presets and the raw option have no equivalent,
and `sankey`/`graph`/`wordCloud` have no Apex type at all. A full switch therefore means either
(a) dropping/degrading those authored node behaviors, (b) writing new integrations (scatter and
funnel/heatmap/treemap are feasible on `apexcharts` 8; sankey/graph/wordCloud are not), or (c) a
mixed engine state. That trade-off belongs to the spec, not to this inventory.

## 4. Migration shape (seams for a later spec)

### 4.1 The ECharts family in `src/charts` stays

It is published API: components and helpers exported from `src/charts/public-api.ts:8-16,49-110`,
documented in `src/charts/components/echarts/README.md` and `src/charts/README.md`, with `echarts`
declared as an optional peer (`package.json:141`, `:207-209`) and allowed for the `./charts` entry
by the bundle wall (`tests/package/bundle-isolation.spec.ts:71`). Nothing in the owner's decision
asks to remove it; `DcfScatterChartComponent` and `DcfCurveEditorComponent` keep needing it.

### 4.2 The gen-ui renderer

- Keep the published names and hooks: selector `ngx-decaf-genui-echart`, class
  `GenuiEchartComponent`, node `type: 'echart'`, theme hooks `genui-echart` / `genui-echart__title`
  / `genui-empty` (`src/gen-ui/components/genui-echart/theme.ts`) — the story and the wiring spec
  query them.
- For mapped presets (`bar, line, area, bigline, pie, radar, gauge`), build Apex config + rows from
  the node and either host the relevant `DcfApex*ChartComponent` or call `buildApexOptions` on the
  shell's own lazily imported `apexcharts` instance. Hosting the component buys the CRUD form and
  accessible table but drags `DcfFormDirective`, renderer providers and i18n into a leaf node;
  calling the builders keeps the shell a leaf but re-implements table/aria. This is a spec decision.
- For unmapped presets and raw `option`, the spec must choose: localized unsupported state (breaks
  authored harness specs silently), an ECharts fallback (contradicts the direction, keeps the engine
  and the cross-entry import), or new Apex integrations (scatter, funnel, heatmap, treemap are
  supported by `apexcharts`; sankey/graph/wordCloud are not).
- The node contract itself (`GenuiEChart`, `types.ts:1610-1620`) mirrors the server-side guard
  (`src/gen-ui/index.ts` module doc: "the authoritative validator is the server-side guard in
  `@decaf-ts/harness-genui`"). The `palette` field on `GenuiEChart` (`types.ts:1618`) is currently
  not read by the renderer; do not rely on it in a mapping.

### 4.3 `ECHART_PRESETS`

`schema.ts:3` imports `ECHART_PRESET_NAMES` from the charts entry and `:167` re-exports the set.
With Apex rendering the presets, the *names* do not change (the node vocabulary must stay stable);
only the renderer changes. Keeping the derivation keeps one source of truth but keeps the
cross-entry import; moving the constant into gen-ui removes the import but duplicates the list.
Pick one in the spec; do not do both.

### 4.4 `sanitize.ts` re-export

`sanitize.ts:199` re-exports `sanitizeEChartOption`. It is needed only while gen-ui accepts raw
ECharts options. If raw options are retired for the Apex path, deprecating the re-export is a gen-ui
public-API change (and `sanitize.spec.ts:1,184-239` changes with it).

### 4.5 Engine asset loader

`GenuiEngine` includes `'echarts'` (`genui-asset-loader.service.ts:9,18`). Removing it is a gen-ui
public-API break. Keep it while any ECharts fallback remains; with Apex the engine is a bundled
package dependency instead (`package.json:253-260`), so no asset route is needed for the mapped path.

### 4.6 Cross-entry import and the bundle wall

- Today gen-ui imports `@decaf-ts/for-angular/charts` from `schema.ts:3`, `sanitize.ts:199` and
  `genui-echart.component.ts:18-25`.
- The packed FESM proves the import survives the build:
  `dist/lib/fesm2022/decaf-ts-for-angular-gen-ui.mjs:1-2` imports and re-exports from
  `@decaf-ts/for-angular/charts` (local build, 2026-12-16).
- `tests/package/bundle-isolation.spec.ts:259-268` asserts that a secondary entry's
  `@decaf-ts/for-angular/*` imports equal `CROSS_ENTRY_SPECIFIERS[exportKey] ?? []`; there is no
  `'./gen-ui'` row (`:102-108`), so the expected list is `[]` and the spec fails at base exactly as
  the dispatch stated. The first wall test (`:240-256`) fails too, because its allowed set is
  `CORE + root + CROSS_ENTRY + FEATURE('./gen-ui') + ENTRY_EXTRA`, and the cross-entry row is the
  only place a `charts` import can be declared.
- If the Apex migration keeps importing the charts entry, the fix is one row next to `:102-108`:
  `'./gen-ui': ['@decaf-ts/for-angular/charts']`. That single row satisfies both tests (the feature
  list for `./gen-ui` at `:87-91` stays `twitter-text`-only, because the import specifier is the
  cross-entry one). If the migration avoids the charts entry, no allowlist row is needed.
- Consequence of keeping it: the charts FESM statically imports `echarts`
  (`chart.component.ts:44`; verified `dist/lib/fesm2022/decaf-ts-for-angular-charts.mjs:4`
  `import * as echarts from 'echarts'`). So a gen-ui consumer resolves the charts entry and needs
  the optional `echarts` peer installed even if every chart renders through Apex. The Apex component
  README claim that such a consumer "never needs `echarts`"
  (`src/charts/components/apex/apex-chart/README.md:11`) is therefore not true while both families
  share one FESM. True decoupling would require making the ECharts imports lazy
  (`import('echarts')` like the Apex component does) or moving the Apex family to an
  ECharts-free entry point — a package-layout change, not a gen-ui change.

### 4.7 Files a later spec would touch

```text
src/gen-ui/components/genui-echart/genui-echart.component.ts
src/gen-ui/components/genui-echart/genui-echart.component.html
src/gen-ui/components/genui-echart/genui-echart.component.scss
src/gen-ui/components/genui-echart/genui-echart.component.spec.ts
src/gen-ui/components/genui-echart/theme.ts            (only if hooks change; keep otherwise)
src/gen-ui/components/genui-echart/README.md
src/gen-ui/components/genui-node/genui-node.component.ts
src/gen-ui/schema.ts
src/gen-ui/sanitize.ts
src/gen-ui/genui-asset-loader.service.ts               (only if the engine union changes)
src/gen-ui/index.ts                                    (only if exports change)
src/gen-ui/types.ts                                    (only if the node contract changes)
src/gen-ui/README.md
src/stories/gen-ui/genui-echart.stories.ts
src/gen-ui/sanitize.spec.ts                            (only if the re-export is removed)
tests/package/bundle-isolation.spec.ts                 (allowlist row, if the import stays)
```

If the mapping lives in gen-ui, a new `preset -> { rows, config }` module fits under
`src/gen-ui/components/genui-echart/`. If the Apex family is to be reused whole, the alternative is
a new component under the same folder; either way no `src/charts` change is required unless the
ECharts static import or the family split is addressed.

### 4.8 Tests and stories that would need rewriting

- `src/gen-ui/components/genui-echart/genui-echart.component.spec.ts` — imports the charts
  preset/theme helpers (`:9-14`) and stubs a fake ECharts instance and the asset loader.
- `src/stories/gen-ui/genui-echart.stories.ts` — six story entries covering all 14 presets, the raw
  option, failure and dark mode; `Presets` renders every preset at once.
- `src/gen-ui/sanitize.spec.ts` — only if the re-export goes.
- Untouched by the gen-ui switch: `src/charts/components/echarts/*.spec.ts` (chart, wrappers,
  presets, runtime, sanitize, theme), `src/charts/components/apex/*.spec.ts`,
  `src/charts/direct-apex-wrapper-import.spec.ts`, `src/app/pages/charts/charts.page.spec.ts`
  (which asserts both families at `:285,361,377,395,500`).

## 5. Risks and one-way doors

1. **Node contract mirrored from the server guard.** `type: 'echart'`, the preset vocabulary and
   the `option` shape are validated server-side (`src/gen-ui/index.ts` module doc;
   `types.ts:1610-1620`). Dropping presets or the raw option silently changes what authored
   harness specs render. Coordinate with `@decaf-ts/harness-genui` before trimming behavior.
2. **Published gen-ui API.** `GenuiEchartComponent`, `ECHART_PRESETS`, the `sanitizeEChartOption`
   re-export and the `GenuiEngine` union are all exported (`src/gen-ui/index.ts`). Renaming or
   removing them is breaking; keep names, change internals.
3. **Published charts API and the ECharts family.** Removing or renaming ECharts components/helpers
   would be a major break of `@decaf-ts/for-angular/charts`; the owner's decision is integration,
   not deletion.
4. **Bundle wall.** gen-ui -> charts is today's failing cross-entry import; the spec must either
   declare the allowlist row (deliberately widening the wall) or avoid the import. Adding the row
   also keeps the echarts peer requirement in gen-ui consumers (section 4.6).
5. **Accessibility regression.** The Apex family does not implement reduced motion, forced-colors
   decals/symbols or the 3:1 contrast adjustment the ECharts base does. Switching gen-ui to Apex
   without porting those behaviors regresses the accessibility contract documented in
   `src/charts/components/echarts/README.md`.
6. **Security of the raw option path.** Today raw options pass `sanitizeEChartOption`
   (`echarts-sanitize.ts:27-61`). Apex options contain functions and event hooks; a future Apex
   raw-options path needs its own allowlist, and dropping the path entirely leaves existing raw
   option nodes without a renderer.
7. **Test/build consequences.** `apexcharts` is real under the unit-test runner: the builder
   pre-bundles it, so `vi.mock('apexcharts')` cannot intercept the lazy import, and jsdom needs a
   canvas stub (`src/charts/components/apex/apex-chart/README.md:90-95`). A gen-ui spec rewrite must
   follow that.
8. **Dependency/bundle picture.** `apexcharts` is a package dependency loaded lazily
   (`package.json:256`; verified dynamic-only `import('apexcharts')` in the charts FESM);
   `echarts` is an optional peer imported statically by the charts FESM. "gen-ui stops using
   ECharts" is a runtime-rendering statement, not yet a dependency statement.
9. **Visual parity.** Preset looks change by design (the owner called ECharts "feio"); still,
   gauge/area/pie/radar need a Storybook pass per preset before the spec is accepted, and the
   `Presets` story renders all of them on one page.
10. **New integrations are features, not equivalents.** `apexcharts` 8 supports funnel, heatmap,
    treemap, scatter, polarArea and gauge, but the repo has no wrappers, config models, builders,
    tests or stories for them. Writing them is new feature work with its own spec and bundle wall
    implications (some types need extra feature imports per `apexcharts.d.ts`).

## Appendix A — evidence and commands

- Graph and symbol exploration: `graphify query "echarts apex chart components gen-ui ECHART_PRESETS
  relationship"`; `codegraph_explore "DcfApexChartComponent EChartComponent ECHART_PRESETS
  genui-echart genui-plot charts apex wrappers"`.
- Source read: every file cited above, at base `0d5db839`.
- Bundle evidence: local `dist/lib` build (timestamp 2026-12-16 12:58) inspected with
  `grep -o "from '[^']*'"` on
  `dist/lib/fesm2022/decaf-ts-for-angular-charts.mjs` and
  `dist/lib/fesm2022/decaf-ts-for-angular-gen-ui.mjs`.
- ApexCharts capability evidence: `node_modules/apexcharts/package.json` (version 8.9.2) and
  `node_modules/apexcharts/types/apexcharts.d.ts:1984-2033`.
- No gate was run; the dispatch required none beyond reading the code.

## Appendix B — gotchas met

- The gen-ui README says the ECharts engine "is never bundled" (`src/gen-ui/README.md:205-208`) and
  that a gen-ui consumer "resolves that entry (whose module graph imports `echarts`)" (`:210-214`).
  Both statements are true together, but the practical consequence is easy to miss: the engine
  *asset* is lazy, while the npm `echarts` peer is pulled into the consumer build graph by the
  charts FESM's static import.
- The Apex component README's "never needs `echarts`" claim (line 11) contradicts the single-FESM
  layout (section 4.6). Treat the README as intent, the FESM as current behavior.
- Specs load the Apex wrapper through `@decaf-ts/for-angular/charts`, never by path; a second entry
  importing the wrapper directly creates a chunk cycle and leaves `tableRowLimit` undefined
  (`src/charts/components/apex/apex-chart/README.md:88-92`;
  `src/charts/direct-apex-wrapper-import.spec.ts`).
- `GenuiEChart.palette` (`types.ts:1618`) is declared but unused by the current renderer; the theme
  comes from tokens. Do not build a migration around it.
- The `GenUI` `chart` node already renders bars/line/donut inline without an engine
  (`genui-node.component.html:266-292`); it is the natural degradation target for some unmapped
  presets, but it cannot express sankey, graph, heatmap, treemap or wordCloud semantics.
