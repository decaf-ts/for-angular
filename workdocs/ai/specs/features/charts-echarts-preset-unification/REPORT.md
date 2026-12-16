# REPORT — charts ECharts preset unification (planner)

**Base commit:** dccf716b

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
