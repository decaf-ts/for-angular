---
author: claude-code/deepseek-v4.1-flash-2
session: 03e7ee97-7970-4b28-824e-1011a51dd01d
date: 2026-12-16
---

# BUG-16-12-2026-02 - GenuiEchart heatmap and wordCloud presets fail to render

## Found while

Reviewer pass over spec `entry-component-contract-port-genui-echart-map` at head `0aca9bae` (2026-12-16). Out-of-scope finding: the port verified the contract, not the per-preset series shapes.

## Symptom and evidence

The echart `Presets` story renders the localized failure text instead of a chart for the `heatmap` and `wordCloud` presets.

Console:

```
xAxis "0" not found
```

thrown from `instance.setOption(...)`.

Cause: `GenuiEchartComponent.buildOption` (`src/gen-ui/components/genui-echart/genui-echart.component.ts`) emits a cartesian bar series with no axes for those presets. echarts needs:
- `heatmap`: `xAxis`/`yAxis` (category) plus `visualMap`;
- `wordCloud`: a `wordCloud` series with no axes at all.

`buildOption` is byte-identical to the base implementation (only `themeColors` changed by the port). The base threw on every render, so this defect stayed masked until the port made the story render.

## Reproduce

1. `npm run storybook`.
2. Open `Components/Gen UI/Echart` → `Presets` story.
3. Select `heatmap` or `wordCloud`.
4. The panel shows the localized failure text, and the console logs `xAxis "0" not found`.

## Suggested fix / starting point

In `src/gen-ui/components/genui-echart/genui-echart.component.ts`, `buildOption`:

- give `heatmap` its own series shape (`type: 'heatmap'`, category `xAxis`/`yAxis`, `visualMap`);
- give `wordCloud` a `wordCloud` series with no axes;

or drop those two presets until supported. Compare the echarts upstream example configs for each preset.

## Blocked

Nothing. The other presets render correctly.

## Closing instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
