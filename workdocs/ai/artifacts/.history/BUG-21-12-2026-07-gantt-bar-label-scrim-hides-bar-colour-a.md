---
author: claude-code/deepseek-v4.1-flash-2
session: bd1d9f92-8d79-48b1-b8c0-517f3e7dc8f9
date: 2026-12-21
---

# BUG-21-12-2026-07 - Gantt bar label scrim hides the bar colour and the duration tag fails 4.5:1 on the fill

## What was being done when it was found

2026-12-21, planner run for the owner report on the Gantt bar interior and accessibility in
`/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, branch `DECAF-26_control-size-tokens`,
base commit `90e0b4a3`. Reproduced in a real browser against the live dev server (`npm start`,
port 8110, reused) at `/features/gantt` (currently `GanttPageModel`, the default library bar) at
1280 and 768 light and dark, across every view scale, with a computed-contrast probe.

Owner report (Portuguese, verbatim):

> "a parte interna do gannt ta claramente difrente" / "nao to falando do texto, falo da cor de
> fundo das barras" / "isso claramente nao passa na acessibilidade"

Full evidence (probe, geometry, contrast matrix, screenshots paths):
`workdocs/ai/tasks/BUG-21-12-2026-07-gantt-bar-label-scrim-hides-bar-colour-a/evidence/REPRO.md`.
Screenshots are git-ignored under `workdocs/ai/reports/gantt-contrast-shots/` (never commit).

## Symptom and evidence

### 1. Duration/progress tag sits on the progress fill and fails WCAG 2.2 AA 4.5:1

Task `adapter` (65 %), 1280 light: the tag `9 d · 65%` renders at x 1108–1164, inside the 360 px
bar and over the solid fill (`#5b2ecc`, progress width 233 px):

- light: muted `#364153` on `#5b2ecc` = **1.33:1** (floor 4.5:1) — FAIL
- dark: muted `#f3f4f6` on the dark 70 % fill `#8c6ddb` = **3.58:1** — FAIL

Worst duration contrast per scale (light / dark): day 1.33 / 3.58; week 1.33 / 3.58; month
9.07 / 12.66; quarter 9.07 / 12.66; year 9.07 / 12.66; hour 1.33 / 3.58.

Root cause: `src/gantt/components/gantt/gantt.component.html:185-227` puts the marker (title +
duration) as a flex item inside `.gantt-bar-content`; with no width it shrink-wraps to the label
(`src/gantt/components/gantt/theme.ts:485-486` `max-w-full`). The duration tag is `position:
absolute; left: 100%` (`src/gantt/components/gantt/gantt.component.scss:94-106`) with its
containing block the marker (`src/gantt/components/gantt/gantt-theme.scss:101-105`), so when the
label is narrower than the bar the tag lands right after the title inside the bar instead of past
the bar's end.

### 2. The title passes contrast only because a 90 % scrim covers the bar

`src/gantt/components/gantt/gantt-theme.scss:88-98` paints
`color-mix(in srgb, var(--gantt-color-background) 90%, transparent)` behind the title. Measured on
task `discovery` (100 %), 1280 light: bar 200 px, fill 198 px, label 190 px → the scrim covers
190/200 px = 95 % of the bar, hiding the fill colour and progress. The title itself clears 4.5:1
(14.4:1 light / 15.91:1 dark) only because of that scrim. No flat ink clears 4.5:1 over both the
empty track and the progress fill (light: main `#101828` 2.29 on fill, muted `#364153` 1.33;
dark: main `#ffffff` 3.94 on fill, muted `#f3f4f6` 3.58), and the dark fill's 3:1 floor against
the row surface pins it mid-tone so no single ink can pass both.

### 3. The features/gantt page template fails the same criterion

`src/app/pages/gantt/gantt.page.html:62-67` projects a bar template with
`bg-transparent text-[0.7rem] [color:var(--gantt-color-text-main)]` rendering
`{{ task.title }} · {{ progressPercent }}%` inside the bar: light main `#101828` on fill `#5b2ecc`
= **2.29:1**, dark `#ffffff` on `#8c6ddb` = **3.94:1**. The file is unrouted after the owner's
uncommitted `src/app/AppRoutes.ts` route unification (HEAD `90e0b4a3` routes it at
`/features/gantt`), but it still exists in the tree and must pass if the page stays.

Notes: there is no critical/violated bar state in this component (dependency violations are
listed in the issues region, not painted on bars). At 390 px the timeline collapses to 0 px wide
and render 0 bars; that pre-existing layout defect is tracked separately in
`BUG-21-12-2026-08-gantt-timeline-collapses-at-narrow-viewport.md`.

## Suggested fix / starting point

Make the bar interior show only its track and progress fill (remove the label scrim) and move
every bar text out of the track/fill onto the canvas surface, or another layout that by
construction never puts text over both the track and the fill — see the planner's proposal
selection in
`workdocs/ai/tasks/BUG-21-12-2026-07-gantt-bar-label-scrim-hides-bar-colour-a/REPORT.md`
(`## Decision`) and `evidence/PROPOSALS.md`. Anchor the bar text to the bar box (not the
shrink-wrapped label) and flip it to the left when the bar ends in the right third of the track.
Keep the existing palette-only and contract-gate constraints (track 16 % primary over background,
60 % border, dark fill 70 % primary/white, 6 px bar radius, no off-palette literals in gantt
source files). Update `src/gantt/components/gantt/README.md` and `src/stories/gantt/gantt.stories.ts`
(`CustomTemplates` bar uses the same transparent text-main pattern).

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it; in a team-mode session the orchestrator's closing commit does it, after
the reviewer approves.
