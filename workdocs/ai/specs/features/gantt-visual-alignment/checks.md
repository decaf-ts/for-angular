# Gantt visual alignment checks

Build: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `npx tsc -p tsconfig.spec.json --noEmit`; `rtk proxy npm run lint`
Run unit: `npm run test:fast -- --include='gantt/**/*.spec.ts'`
Run contract: `node workdocs/ai/specs/features/gantt-visual-alignment/check-gantt-visual-alignment-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/gantt-visual-alignment/check-gantt-visual-alignment-contract.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/gantt-visual-alignment/plan.md`

22 checks in 5 slices · 3 one-way doors · 0 open, of which 0 block

Run-unit gotcha, measured at the base commit: `test:fast` with an include that matches nothing
prints `No tests found` and still exits 0. A green exit is not a pass here; every unit proof below
names the `✓ for-angular-app <spec path>` line the run prints.

## Checks

### S1 - Timeline metrics and axis markers

**C1** - The style options declare `headerHeight: 36`, `rowHeight: 32` and `barHeight: 22`, and `gantt-theme.scss` declares the same three as `--gantt-header-height: 36px`, `--gantt-row-height: 32px` and `--gantt-bar-height: 22px` (AC 1)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, hour scale, locales, palette and contrast green, contract green

**C2** - A shown task row measures 32 px high and its bar's top offset equals `(rowHeight - barHeight) / 2` at 1280 px (AC 2)
Proof: browser - open the demo gantt at 1280 px, read `getBoundingClientRect().height` of two `.gantt-item` rows and the `.gantt-bar` offset; both rows read 32 px and the offset reads 4 px

**C3** - The today marker is a 3 px `border-radius: 999px` primary underline and the today tick text keeps 4.5:1 contrast in both palettes (AC 3)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, hour scale, locales, palette and contrast green, contract green
Proof: browser - in the day view at 1280 px read `getComputedStyle(.today-rect).height` (3px) and `.today-rect` background in light and `.dcf-palette-dark`; the today tick text stays legible in both

**C4** - The now line is 1 px primary and carries a 6 px dot with a 2 px surface ring at its top (AC 4)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, hour scale, locales, palette and contrast green, contract green
Proof: browser - read the `.today-line` box (width 1px after the vendor `scaleX(0.5)`) and its `::before` box (6px, round) in the demo gantt

**C5** - With the visible range moved off today, the now line and dot do not render and an in-range today tick still shows the marker (AC 6)
Proof: browser - set `[start]`/`[end]` to a past week, confirm no `.today-line` and no `.today-rect`; then set the range to include today and confirm both return

**C6** - The horizontal scrollbar is 6 px with a 999 px thumb radius and a transparent track, and it is the only horizontal scroller in the canvas (AC 5)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, hour scale, locales, palette and contrast green, contract green
Proof: browser - scroll the timeline at 390 px; the page itself does not move and the canvas scrolls through `.gantt-main-scrollbar`

### S2 - Side rows

**C7** - Each side row renders an 8 px round dot (`config.color` when present, primary otherwise), the title in semibold, and the progress column (AC 7)
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.component.spec.ts
Proof: browser - read the side rows in the demo gantt: dot box 8px, title weight 600, progress column present

**C8** - The row range renders as the locale `–` range for a task and as its single date for a milestone (AC 8)
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.utils.spec.ts

**C9** - The muted range text meets 4.5:1 against the row surface in both palettes (AC 9)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, hour scale, locales, palette and contrast green, contract green

### S3 - Bars and milestones

**C10** - Bars render with a 6 px radius, the 16% primary track and a 1 px 60% primary border reaching 3:1 against the surface (AC 10)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, hour scale, locales, palette and contrast green, contract green

**C11** - The progress fill is primary in light and the 70% primary/contrast-white mix in dark, at 3:1 against the surface in both (AC 11)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, hour scale, locales, palette and contrast green, contract green
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.component.spec.ts

**C12** - The default bar content renders `2 d · 55%` to the right of the bar, the duration alone without progress, and no tag for a milestone (AC 12)
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.utils.spec.ts
Proof: browser - read the `.dcf-gantt-bar-duration` text for a two-day 55% task, a two-day task without progress, and a milestone

**C13** - The milestone diamond is 12 px, 2 px radius, `color-mix(warning 75%, contrast-black)` at 3:1 in both palettes, with its date beside it (AC 13)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, hour scale, locales, palette and contrast green, contract green
Proof: browser - read the `.dcf-gantt-bar-milestone-diamond` box and the milestone date text in the demo gantt

**C14** - A projected `[ngx-decaf-gantt-bar]` replaces the default title/tag pair and its context keeps every member (AC 14)
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.component.spec.ts

**C15** - Drag, bar double-click, selection, dependency rejection and the detail panel behave as at the base; the scoped suite keeps its 75 passing tests, with the scale-count assertion at six (AC 15)
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.component.spec.ts
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt-mapping.spec.ts
Proof: browser - drag a bar, double-click it, press Enter on it, open and close the detail panel in the demo gantt; the emitted state matches the base behaviour

### S4 - Time-of-day axis

**C16** - The hour scale renders hourly ticks over the host range, the toolbar exposes six scales with `aria-pressed`, and the root carries `dcf-gantt-view-hour` (AC 16)
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt-mapping.spec.ts
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt-locale.spec.ts
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, hour scale, locales, palette and contrast green, contract green
Proof: browser - pick the hour scale, set 22:00-24:00, read the axis labels and the root class

**C17** - The hour-scale tag reads `1h 30m · 30%` and renders on the bar's left when the bar ends in the right third of the track (AC 17)
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.utils.spec.ts
Proof: browser - read the tag text and its side attribute in the hour scale

**C18** - At 1280 px and 390 px, light and dark, the document does not scroll horizontally and the canvas fits its container (AC 18)
Proof: browser - resize to 1280 and 390 px in both palettes and assert `document.documentElement.scrollWidth === clientWidth` plus the canvas box

### S5 - Contract, copy and evidence

**C19** - `IGanttTheme` and `ganttTheme` carry `tableDot`, `tableRange`, `barDuration` and `barMilestoneDate` on top of every current slot, and the theme-slot spec renders every slot (AC 19)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, hour scale, locales, palette and contrast green, contract green
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.component.spec.ts

**C20** - Both READMEs document the six scales, the duration tag, the markers, the new slots and the palette-only rule (AC 20)
Proof: walk - open `src/gantt/components/gantt/README.md` and `src/gantt/README.md` and read each named section against AC 20

**C21** - The stories include a day-scale story, an hour-scale story and a dark-mode entry, and the demo scale selector lists six scales (AC 21)
Proof: walk - open `src/stories/gantt/gantt.stories.ts`, `gantt-verification.stories.ts` and `src/app/pages/gantt/gantt.page.ts` against AC 21

**C22** - The gate passes in both modes at the reviewed head, the palette scan finds no literal in the five gantt files, the existing gantt locale keys are intact, and no screenshot is committed (AC 22)
Proof: run contract-state | check-gantt-visual-alignment-contract: spec artifacts present, state green
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, hour scale, locales, palette and contrast green, contract green
Proof: run lint | All files pass linting.
Proof: run lib-types | lib types exit 0
Proof: run spec-types | spec types exit 0

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| feasibility (21) | fixed Task column C7/C15 · day axis header band C1/C3 · today pill C3 · thin now line C4 · now dot C4 · ~32 px rows C1/C2 · group rows C15 (hierarchy and expand behaviour unchanged, no groups mode) · side-row dot C7 · semibold name C7 · muted date range C8/C9 · bar radius 6 px C10 · tinted track C10 · solid primary fill C11 · duration tag right C12 · amber diamond C13 · milestone date C13 · time-of-day axis C16 · hour tag left C17 · discreet scrollbar C6 · light/dark parity C3/C9/C11/C13/C18 · weekend band C22 (gate finds no `viewOptions.holiday` and no weekend rule) | - |
| theme slots added (4) | `tableDot` C19 · `tableRange` C19 · `barDuration` C19 · `barMilestoneDate` C19 | - |
| scales (6) | `day` C15 · `week` C15 · `month` C15 · `quarter` C15 · `year` C15 · `hour` C16 | - |
| views x palettes x widths (8 states) | day light 1280 C18 · day dark 1280 C18 · day light 390 C18 · day dark 390 C18 · hour light 1280 C16/C18 · hour dark 1280 C16/C18 · hour light 390 C18 · hour dark 390 C18 | - |
| locale keys added (3) | `view_hour` C16 · `duration_days` C12 · `duration_hours` C17 (each read in both catalogues by C22) | - |
| preserved gantt keys (9) | `task_column` C22 · `progress_column` C22 · `toolbar` C22 · `keyboard_help` C22 · `close` C22 · `bar_label` C22 · `empty` C22 · `loading` C22 · `retry` C22 | - |
| palette-audited gantt files (5) | `gantt.component.ts` C22 · `gantt.component.html` C22 · `gantt.component.scss` C22 · `theme.ts` C22 · `gantt-theme.scss` C22 | - |
| baseline spec files (4) | component spec C7/C11/C14/C15/C19 (66 tests) · mapping spec C15/C16 (2) · utils spec C8/C12/C17 (5) · locale spec C16 (2) | - |
| behaviour contracts (5) | drag C15 · double-click C15 · selection C15 · dependency rejection C15 · detail panel C15 | - |

## Swept

- validation: n/a - no new user input; the existing date/progress validation is unchanged and proven by C15
- failure modes: n/a - no new async path; the vendor lazy defer and the issue list are untouched (C15)
- idempotency: n/a - the component reads and emits, it persists nothing
- authorization: existing - the component exposes no authorization surface; the base gates are unchanged
- concurrency: n/a - the new helpers are pure functions over their arguments
- data lifecycle: n/a - read-only over host tasks (plan, Shape "Data: none")
- dependency failure: existing - an unknown locale falls back to `en-US` (`gantt-locale.spec.ts`, C16)
- state transitions: C5 (now markers follow the visible range), C15 (selection and detail states)
- observability: n/a - no logging or metric requirement in this slice

## Handoff

- **Settled mid-build:** none - the planner decided nothing beyond the flagged decisions in `REPORT.md`
- **Dispatched:** none yet - planned at base `dccf716b`
- **Boundary:** none
- **Abandoned:** none
- **Walked:** none yet - the browser proofs run at implementation and review time
