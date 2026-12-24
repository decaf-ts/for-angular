---
author: claude/opus-5.6
session: cb063c12-582b-4d62-ae5f-020f42692857
date: 2026-12-24
---

# Apex components for scatter, funnel, heatmap and treemap

## Context

Found on 2026-12-24 while writing the spec
`workdocs/ai/specs/features/harness-gen-ui-plugin-migration/plan.md`: the harness drops ECharts from its Gen UI
and draws every chart with the Apex components of this library. The owner asked for the missing families to be
implemented here.

## What is missing

`ApexChartType` (`src/charts/components/apex/apex-config.ts:17`) covers `bar`, `line`, `pie`, `radar` and
`radial`. There is no Apex component for four families that ApexCharts itself draws:

| Family | ApexCharts | This library today |
| --- | --- | --- |
| scatter | `chart.type: 'scatter'` | only ECharts: `ngx-decaf-scatter-chart` and the `scatter` preset |
| funnel | `chart.type: 'funnel'` | only the ECharts preset `funnel` |
| heatmap | `chart.type: 'heatmap'` | only the ECharts preset `heatmap` |
| treemap | `chart.type: 'treemap'` | only the ECharts preset `treemap` |

Checked on 2026-12-24 by rendering each type with the full bundle of the installed `apexcharts` 8.9.2: the four
draw. `sankey`, `graph` and `wordCloud` answer `ApexCharts: unknown chart.type`, so they stay out of this ticket.

## What it blocks

The Gen UI of the harness shows the values of these four presets in a table until the components exist and a
version of the library that has them is installed there (criterion 29 of the spec above).

## Scope

One component per family, following the ones that exist (`apex/radar`, `apex/radial`):

- `ngx-decaf-apex-scatter-chart`, `ngx-decaf-apex-funnel-chart`, `ngx-decaf-apex-heatmap-chart` and
  `ngx-decaf-apex-treemap-chart`, in `src/charts/components/apex/<family>/`.
- `apex-config.ts`: the four names in `ApexChartType`, a typed configuration, its defaults and its decorated form
  model per family. Reuse the shared cartesian fields for scatter and heatmap, and the name/value fields of pie
  for funnel and treemap.
- `apex-options.ts`: one options builder per family and its case in `buildApexOptions`, with colours, font and
  text sizes from `IApexPalette` in light and dark.
- `src/charts/public-api.ts`, texts in `en` and `pt`, `src/charts/README.md`, the `apex-chart` README and
  stories in `src/stories/charts/apex-chart.stories.ts`.
- The accessible data table that `ngx-decaf-apex-chart` renders has to hold the values of the four families.

Out of scope: removing any ECharts component of this library.

## Where to start

- Files that name each family today, so the list of places to touch: `grep -rln "ApexRadar\|apex-radar" src`.
- How the ECharts presets read the data: `src/charts/components/echarts/echarts-presets.ts:148` (funnel), `:176`
  (scatter), `:195` (heatmap), `:203` (treemap).
- `apexcharts` is loaded by `import('apexcharts')` in `apex-chart.component.ts:399`: confirm that this entry
  registers the four types, because the check above used `dist/apexcharts.full.js`.
- Skills: `decaf-angular-component`, `decaf-angular-styling`, `decaf-angular-storybook`, `decaf-angular-testing`.

## Acceptance

- Each component renders its data, reacts to the dark palette and shows the empty and error states of the family.
- Specs cover the options builder and the component of each family; `npm run test:fast` scoped to
  `src/charts/**` passes, and `npm run build:lib` passes because the public entry gains exports.

## Closing

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it; in a
team-mode session the orchestrator's closing commit does it, after the reviewer approves.
