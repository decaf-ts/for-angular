---
author: claude-code/DeepSeek-V4.1-Flash-2
session: 76959721-ad0b-41be-ade4-1d437c1ef715
date: 2026-12-21
---

# BUG-22-12-2026-01 - Apex charts axe `nested-interactive` on the `role="img"` wrapper

Found on 2026-12-21 while planning the charts a11y fix (branch `DECAF-26_newForAngular`, base
`9f6956e34a9427e897b1cc11975df57d4bba93fc`), from the failing test
`tests/playwright/features/new-pages.a11y.spec.ts:81` (charts page).

## Symptom and evidence

`npm run playwright -- tests/playwright/features/new-pages.a11y.spec.ts -g "charts page" --reporter=list`
fails:

```text
Error: serious/critical axe violations on charts: [{"target":["div[aria-label=\"Pie chart\"]"],"summary":"Fix any of the following:\n  Element has focusable descendants. Move them outside of the element, or remove them."},{"target":["div[aria-label=\"Radial chart\"]"],"summary":"Fix any of the following:\n  Element has focusable descendants. Move them outside of the element, or remove them."}]
Received: + Array [ + "nested-interactive", ] (expected Array [])
at audit (tests/playwright/features/new-pages.a11y.spec.ts:52:5)
at tests/playwright/features/new-pages.a11y.spec.ts:93:3
```

The offending nodes are the chart wrapper at
`src/charts/components/apex/apex-chart/apex-chart.component.html:17`
(`<div #canvas ... role="img" [attr.aria-label]="ariaLabel()" ...>`). ApexCharts 8.9.2 enables
its accessibility layer by default and injects focusable descendants into that wrapper: the SVG
gets `role="application"` + `tabindex` (`node_modules/apexcharts/src/modules/Core.js:146-158`)
and legend items get `role="button"` + `tabindex="0"`
(`node_modules/apexcharts/src/modules/legend/Legend.js:316-317`). `role="img"` forbids
interactive descendants, so axe reports `nested-interactive` (serious). The ECharts master
equivalent passes because it renders a canvas with no focusable descendants.

The reproduction, runs and axe cross-check are in
`workdocs/ai/tasks/BUG-22-12-2026-01-apex-charts-axe-nested-interactive-on-ro/evidence/REPRO.md`
(logs `before-a11y-charts.log`, `before-axe-charts.json`, `before-axe-charts.png`; the
masking run with `APEX_ACCESSIBILITY = { enabled: false }` is `baseline-a11y-charts.log`).

## Suggested fix / starting point

Owner direction (binding):

- Remove the `role="img"` nesting: the wrapper becomes `role="group"` (or `role="figure"`) with
  its `aria-label`, while ApexCharts keyboard navigation and legend focus stay enabled (SVG
  `role="application"`/`tabindex` and legend `role="button"`/`tabindex="0"` are kept). NEVER
  disable Apex accessibility and never exclude an axe rule/target in a test.
- Every accessible label/description this wrapper sets (the wrapper's own name and Apex's
  generated SVG/legend labels) must be translatable through the library's existing i18n locale-key
  mechanism: keys in `src/lib/i18n/data/en.json` and `src/lib/i18n/data/pt.json`, English
  fallback, keys added to every shipped locale file. The wrapper name already resolves through
  `component.chart.aria_label` + `component.chart.type.<family>`; Apex's built-in labels are
  English unless a translated `chart.accessibility.description` / `chart.locales` is passed
  (`Core.js:1311-1370`, `KeyboardNavigation.js:1861-1863`).

Start from the task folder prompt written by the planner:
`workdocs/ai/tasks/BUG-22-12-2026-01-apex-charts-axe-nested-interactive-on-ro/REPORT.md`
(`## Decision`) and `evidence/PROPOSALS.md`. Note: the working tree carries uncommitted
`APEX_ACCESSIBILITY = { enabled: false }` edits from a stopped implementer in
`src/charts/components/apex/**` that this fix supersedes and must revert; other uncommitted edits
(`src/calendar/**`, `tests/playwright/dashboard-builder.spec.ts`,
`tests/playwright/kanban/kanban.board.spec.ts`) belong to other tickets and stay untouched.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
