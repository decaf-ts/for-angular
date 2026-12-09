---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "zcode/GLM-5.4"
resolved_session: "sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d"
resolved_at: "2026-11-24"
resolution: "fixed"
resolution_note: "title above legend; x-axis name centered under the axis; verified with a runtime-injected title"
---

# BUG-23-11-2026-08 — ECharts chart: the canvas title lands on the legend and the x-axis name is clipped at the canvas edge

## What was being done

On 2026-11-23 the upstream `/charts` demo page was ported to `src/app/pages/charts/` (route `/features/charts`) and the orchestrator verified it in the in-app browser at 1280px, in dark mode and at 390px. This defect was found there.

## Symptom and evidence

When a chart config sends both `title` and `legend`, the title text is drawn over the legend item; and the x-axis name (the `xField` key) is drawn after the end of the axis, beyond the canvas width, so only its first letters are visible. Seen on `/features/charts` with the line chart: "Live chart" over the "Revenue" legend, and "ca..." (the key `category`) cut at the right edge, at 1280px and at 1600px.

- `src/charts/components/echarts/chart-options.ts` line 142: `{ type: 'category', name: xField }`.
- Same file, lines 174, 208, 242 and 266: `title: config.title ? { text: config.title, left: 'center' } : undefined`; lines 176, 210, 244 and 268: `legend: { show: config.legend !== false, top: 24 }` (line 176 also sets `selectedMode: true`).
- Measured in the browser on the live ECharts instance: title `top: 15`, legend `top: 24`, both `left: 'center'`; grid `right: 24`.
- Upstream has the same code: upstream `src/charts/components/charts/chart-options.ts` differs from the local file only in the module header, the types import and `selectedMode: true`.
- Dropping the canvas `title` from a config hides only the overlap; the clipped axis name remains.

Reproduce: open `/features/charts` on the dev server with the line chart family and look at the top of the ECharts canvas (title against legend) and at the right end of the x-axis.

## Suggested fix / starting point

Place the title above the legend (or move the legend below the title) and give the axis name room (`nameLocation: 'middle'` under the axis, or a grid right margin that fits it); cover both in the chart options spec. The charts page should then pass its canvas title.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Fix (implementer agent, 2026-11-24): src/charts/components/echarts/chart-options.ts builds title, legend and grid through shared helpers: with a title, title top 4, legend top 28, grid top 76; without a title the previous geometry (24 / 24). The x-axis name moved to the middle under the axis (`nameLocation: 'middle'`, `nameGap: 30`) with grid bottom 48. Seven tests added to chart-options.spec.ts; divergence from upstream recorded in the echarts README.

Verification (orchestrator, 2026-11-24): `npx ng test app --no-watch` run twice -> Test Files 338 passed (338); Tests 5109 passed | 1 skipped | 1 todo, both runs; `npx tsc -p tsconfig.spec.json --noEmit` exit 0; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` exit 0; `npx ng build app --configuration development` exit 0; `npm run docs` exit 0.

In-app browser on /features/charts with a canvas title injected at runtime through the component's `config` model: ECharts reports title top 4, legend top 28, grid top 76; the title and the legend no longer overlap and the axis name 'category' is fully visible, centered under the axis (nameLocation middle, nameGap 30, grid bottom 48). Without a title the geometry is unchanged (legend 24, grid 24). The charts page keeps no canvas title on purpose (the section heading already labels the chart).
