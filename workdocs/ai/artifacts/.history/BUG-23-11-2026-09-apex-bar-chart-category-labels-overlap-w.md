---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "zcode/GLM-5.4"
resolved_session: "sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d"
resolved_at: "2026-11-24"
resolution: "fixed"
resolution_note: "labels rotate below 480px of container width; five of five visible at 390px"
---

# BUG-23-11-2026-09 — Apex bar chart: category labels collide and disappear at narrow widths

## What was being done

On 2026-11-23 the upstream `/charts` demo page was ported to `src/app/pages/charts/` (route `/features/charts`) and the orchestrator verified it in the in-app browser at 1280px, in dark mode and at 390px. This defect was found at 390px.

## Symptom and evidence

On `/features/charts` at 390px wide, the Apex bar chart draws five bars but the x-axis labels read "Week 1Week 2" glued together and the "Week 3" label is missing.

- `src/charts/components/apex/apex-options.ts` lines 76-80 build `xaxis: { categories: categories.map(String), axisBorder: { show: false }, axisTicks: { show: false } }` with no label settings, so ApexCharts keeps its defaults (no rotation, automatic hiding of overlapping labels).
- The same chart is fine at 1280px.

Reproduce: open `/features/charts` on the dev server at a 390px wide viewport and read the x-axis labels of the Apex bar chart.

## Suggested fix / starting point

Set label options for narrow containers (rotate or trim) and re-check at 390px, 768px and 1280px; add a spec assertion on the generated options.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Fix (implementer agent, 2026-11-24): src/charts/components/apex/apex-options.ts exposes the x-axis label settings; the Apex chart component measures its container (at view init and through a ResizeObserver) and re-applies the options with the width: below 480px of container width the labels are rotated (-45, overlapping labels kept), at or above it they stay horizontal. No new input. Tests added to apex-options.spec.ts and apex-chart.component.spec.ts (the component ones fail without the fix); README created for the Apex components with the divergence.

Verification (orchestrator, 2026-11-24): `npx ng test app --no-watch` run twice -> Test Files 338 passed (338); Tests 5109 passed | 1 skipped | 1 todo, both runs; `npx tsc -p tsconfig.spec.json --noEmit` exit 0; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` exit 0; `npx ng build app --configuration development` exit 0; `npm run docs` exit 0.

In-app browser on /features/charts: container 295px wide (390px viewport) -> labels rotated -45, all five visible ('Week 1' to 'Week 5'); container 643px (768px viewport) and 1071px (1280px viewport) -> horizontal labels, all five visible.
