---
author: claude-code/claude-sonnet-5-5
session: 74127b4e-e42c-4afa-a9bc-3cb1f5c4f2c3
date: 2026-11-26
resolved_by: "claude-code/claude-sonnet-5-5"
resolved_session: "74127b4e-e42c-4afa-a9bc-3cb1f5c4f2c3"
resolved_at: "2026-11-26"
resolution: "fixed"
resolution_note: "axes and series applied before handle pixel conversion"
---

# BUG: curve editor handles are drawn off the curve on first render

## Context

- **Found during:** browser visual check of the charts demo routes on 2026-11-26. Not part of a spec-linked task.
- **Routes:** `/features/charts` and `/models/charts-model`.
- **Unrelated work in tree:** the uncommitted lazy-import changes do not touch the curve editor, so they are not the cause.

## Symptom

- On first render the curve editor handles sit off the curve.
- The mismatch persists for about 10 seconds without interaction.
- It becomes correct after a formula is typed.

## Evidence

- Browser observation, 2026-11-26.
- Code read: `src/charts/components/echarts/curve-editor/curve-editor.component.ts`. `renderCurve` calls `buildHandle` (which calls `dataToPixelPoint`) before `chart.setOption`.
- Hypothesis, not proven at runtime: on the first render the pixel conversion has no chart plot rect yet and falls back to `CURVE_EDITOR_DEFAULT_PLOT_RECT`. Handles are then placed with the default rect, not the real one.
- The pending diff does not change those methods.

## Expected

- Handles sit on the curve from the first paint.

## Suggested starting point

- Confirm at runtime whether `dataToPixelPoint` is hit before the chart has a plot rect. Log the rect used on the first `renderCurve`, and remove the log after.
- Fix ordering: build handles after `setOption` or after the chart's first layout, or recompute handles on the chart's `finished`/resize event.
- Check `CURVE_EDITOR_DEFAULT_PLOT_RECT` usage. Do not let the default rect stand in for a real rect.

## Status

Open. Not fixed.

---

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
