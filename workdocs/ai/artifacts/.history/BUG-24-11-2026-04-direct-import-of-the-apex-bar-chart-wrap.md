---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-24
resolved_by: "codex/gpt-6-luna"
resolved_session: "01a20c84-00fe-7df2-a8ac-4644fd4b7e16"
resolved_at: "2026-11-24"
resolution: "fixed"
resolution_note: "direct Apex import now guarded by a permanent spec; two specs wait for the real condition; getter for tableRowLimit; 9 consecutive green full-suite runs"
---

# BUG-24-11-2026-04 — Direct import of the Apex bar chart wrapper breaks chart specs in the same worker

## What was being done

On 2026-11-23, while writing the specs of the Apex label rotation fix (BUG-23-11-2026-09), a spec that only imported the Apex bar chart wrapper directly made another spec fail.

## Symptom and evidence

When a spec imports the wrapper directly from `./bar/apex-bar-chart.component` instead of through the charts public API, a second bundle entry reaches the wrapper, and the chunk cycle that follows leaves `DcfChartComponent.tableRowLimit` undefined while `chart.component.spec.ts` runs in the same worker.

Evidence: the comment in `src/charts/components/apex/apex-chart.component.spec.ts` (lines 11-14); both classes define `tableRowLimit` (`src/charts/components/echarts/chart.component.ts` line 174, `src/charts/components/apex/apex-chart.component.ts` line 183).

Impact: test-order fragility in the charts specs and a hidden import cycle in the charts sources.

## Suggested fix / starting point

Reproduce with a temporary spec that only imports the wrapper, run together with `chart.component.spec.ts` in one worker. Find the cycle with a dependency graph of `src/charts/**`. When it is in the sources, break it by moving what the wrapper and the base chart share into a leaf module, and add a regression spec that imports the wrapper directly. When it is only in the unit-test builder, record the evidence and describe the real fix.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Additional evidence (orchestrator, 2026-11-24). The bug is real in the whole unit-test build and does not show in a two-file run: a delegate ran the temporary direct-import spec together with chart.component.spec.ts alone and got 49 passing tests.

A. With a temporary spec that only imports `./components/apex/bar/apex-bar-chart.component` directly, `npx ng test app --no-watch` failed one test (1 run of 1): chart.component.spec.ts > DcfChartComponent > data table > renders at most two hundred rows and states the total in the caption when truncated — `expected ' Sales  Showing {{shown}} of 205 rows…' to contain 'Showing 200 of 205 rows.'`. The rows are truncated to 200, so the computed sees CHART_TABLE_ROW_LIMIT, but the caption's `shown` parameter arrives undefined: `tableRowLimit` reads undefined when the template evaluates it.

B and C. On the clean tree, without any temporary file, 2 of 7 full-suite runs failed, each in a different spec under src/charts/components/echarts/: chart-wrappers.spec.ts > renders line, bar, pie and scatter from the matching wrapper — `Cannot read properties of undefined (reading 'series')` (setOption was not called when the test read it); curve-editor.component.spec.ts > keeps a formula supplied by the caller when the interpolation changes — `expected … to have a length of 2 but got 3`. Each spec passes alone. Whether B and C share this bug's root cause is not yet known.

## Fix (codex gpt-6-luna, fix round of 2026-11-24). Signature A: `tableRowLimit` is a getter over `CHART_TABLE_ROW_LIMIT` in DcfChartComponent (src/charts/components/echarts/chart.component.ts) and DcfApexChartComponent (src/charts/components/apex/apex-chart.component.ts) instead of a class field that captures the constant when the instance is created; a permanent spec, src/charts/direct-apex-wrapper-import.spec.ts, keeps a direct source entry for the Apex wrapper in the suite; the comment in apex-chart.component.spec.ts was updated. Signature B: chart-wrappers.spec.ts waits for the real `setOption` call before reading it, because the chart awaits `resolveRows()` before `renderChart()`. Signature C: curve-editor.component.spec.ts waits for setup and for the interpolation-triggered render instead of asserting an exact count of curve events; it still proves the supplied formula is kept and that the new render is linear. The public API is unchanged: same property name, same value.

Measurement (codex): clean tree, 2 failures in 10 full-suite runs (B in run 8, C in run 9); with the direct-import spec, A in 3 runs of 3 before the fix; after the fix, 3 consecutive full-suite runs green with the guard spec.

Measurement (orchestrator): clean tree, 2 failures in 7 full-suite runs before the fix (B and C); A in 1 run of 1 with a temporary direct-import spec. After the fix: `npm run build:lib` exit 0, `npx ng build app --configuration development` exit 0, 6 consecutive full-suite runs green with the guard spec (340 files, 5131 passed, 1 skipped, 1 todo), no unhandled error; `npx tsc -p tsconfig.spec.json --noEmit` exit 0, `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` exit 0, `npx ng lint lib` -> "All files pass linting.", `npm run docs` exit 0.

Caveat, kept for the record: the mechanism of signature A is not explained. The source graph (26 files) and the emitted static import graph of the test build (627 spec and chunk files) contain no cycle, so the "chunk cycle" explanation first written here is not supported. The getter removes the eager read, and the reproduction has not failed in 9 consecutive full-suite runs (3 by the implementer, 6 by the orchestrator). If a chart caption ever shows a raw placeholder again, start from the order in which the unit-test module runner evaluates the theme chunk relative to the chart base chunk.

Decision flagged by the implementer: getters instead of breaking a source import cycle, because no cycle exists to break.
