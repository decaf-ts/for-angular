---
author: claude-code/deepseek-v4.1-flash-2
session: bd1d9f92-8d79-48b1-b8c0-517f3e7dc8f9
date: 2026-12-21
---

# BUG-21-12-2026-08 - Gantt timeline collapses to zero width and renders no bars at narrow viewports

## What was being done when it was found

2026-12-21, planner run for the Gantt bar contrast task (`BUG-21-12-2026-07`) on branch
`DECAF-26_control-size-tokens`, base commit `90e0b4a3`. While probing the "narrow width"
condition at the live dev server (`npm start`, port 8110, reused) on `/features/gantt`, the
viewport was resized to 390 px (light and dark).

Owner-visible surface: `src/gantt/components/gantt` (the library Gantt component, used by
`/features/gantt`).

## Symptom and evidence

At 390×844 (light and dark), after reload:

- `.dcf-gantt-canvas` width 310 px;
- `.gantt-side` (side table) width 281 px;
- `.gantt-main` width **0 px** and `.gantt-main-container` 27 px wide while its scrollWidth is
  1680 px;
- `document.querySelectorAll('.dcf-gantt .gantt-bar').length === 0` — no bar is mounted/rendered,
  only the 5 side-table rows (`before-390-light.json` / `before-390-dark.json` under
  `workdocs/ai/tasks/BUG-21-12-2026-07-gantt-bar-label-scrim-hides-bar-colour-a/evidence/` have
  `"bars": []`; `before-390-light.png` shows the side table filling the canvas with no timeline).

Cause: `sideWidth` defaults to 280 px (`src/gantt/components/gantt/gantt.component.ts:306`) and
neither the component styles (`src/gantt/components/gantt/gantt.component.scss`) nor the vendor
layout (`node_modules/@worktile/gantt/gantt.component.scss`, `.gantt-side` fixed width +
`.gantt-container { flex: 1 }`) shrinks or collapses the side table at narrow viewports. With a
~310 px canvas the side table leaves 27 px minus the scrollbar, so the timeline view has 0 width
and the vendor mounts no bars. `README.md` claims responsive support down to a 320 px viewport.

Not caused by `BUG-21-12-2026-07` and not part of its contrast fix; discovered while checking
that task's narrow-width condition.

## Suggested fix / starting point

Decide the narrow-viewport layout in the component (e.g. a responsive default `sideWidth` below
`640px`, a collapsible side table, or a minimum timeline width with horizontal canvas scroll) and
cover it in `gantt.component.spec.ts` and `README.md`. This is a layout/UX decision, so confirm
the chosen behavior before implementing.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it; in a team-mode session the orchestrator's closing commit does it, after
the reviewer approves.
