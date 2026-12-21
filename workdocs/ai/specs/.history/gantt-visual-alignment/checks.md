# Gantt visual alignment checks

Build: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `npx tsc -p tsconfig.spec.json --noEmit`; `rtk proxy npm run lint`
Run unit: `npm run test:fast -- --include='gantt/**/*.spec.ts'`
Run contract: `node workdocs/ai/specs/features/gantt-visual-alignment/check-gantt-visual-alignment-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/gantt-visual-alignment/check-gantt-visual-alignment-contract.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/gantt-visual-alignment/plan.md`

27 checks in 6 slices · 5 one-way doors · 0 open, of which 0 block

Run-unit gotcha, measured at the base commit: `test:fast` with an include that matches nothing
prints `No tests found` and still exits 0. A green exit is not a pass here; every unit proof below
names the `✓ for-angular-app <spec path>` line the run prints.

## Checks

### S1 - Timeline metrics and axis markers

**C1** - The style options declare `headerHeight: 36`, `rowHeight: 32` and `barHeight: 22`, and `gantt-theme.scss` declares the same three as `--gantt-header-height: 36px`, `--gantt-row-height: 32px` and `--gantt-bar-height: 22px` (AC 1)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, today input, groups, hour scale, locales, palette and contrast green, contract green

**C2** - A shown task row measures 32 px high and its bar's top offset equals `(rowHeight - barHeight) / 2` at 1280 px (AC 2)
Proof: browser - open the demo gantt at 1280 px, read `getBoundingClientRect().height` of two `.gantt-item` rows and the `.gantt-bar` offset; both rows read 32 px and the offset reads 4 px

**C3** - The today marker is a 3 px `border-radius: 999px` primary underline and the today tick text keeps 4.5:1 contrast in both palettes (AC 3)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, today input, groups, hour scale, locales, palette and contrast green, contract green
Proof: browser - in the day view at 1280 px read `getComputedStyle(.today-rect).height` (3px) and its background with the light and the `.dcf-palette-dark` palette; the today tick text stays legible in both

**C4** - `showTodayMarker` is an input defaulting to true; false hides `.today-rect` and keeps the date readable; true renders the marker (AC 4)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, today input, groups, hour scale, locales, palette and contrast green, contract green
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.component.spec.ts
Proof: browser - toggle `[showTodayMarker]` on and off in the demo gantt, light and dark: off shows no `.today-rect` and a legible tick, on shows the 3 px underline

**C5** - The now line is 1 px primary and carries a 6 px dot with a 2 px surface ring at its top (AC 5)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, today input, groups, hour scale, locales, palette and contrast green, contract green
Proof: browser - read the `.today-line` box (width 1px after the vendor `scaleX(0.5)`) and its `::before` box (6px, round) in the demo gantt

**C6** - With the visible range moved off today, the now line and dot do not render and an in-range today tick still shows the marker when `showTodayMarker` is true (AC 6)
Proof: browser - set `[start]`/`[end]` to a past week, confirm no `.today-line`; then set the range to include today and confirm the line and the marker return

**C7** - The horizontal scrollbar is 6 px with a 999 px thumb radius and a transparent track, and it is the only horizontal scroller in the canvas (AC 7)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, today input, groups, hour scale, locales, palette and contrast green, contract green
Proof: browser - scroll the timeline at 390 px; the page itself does not move and the canvas scrolls through `.gantt-main-scrollbar`

### S2 - Side rows

**C8** - Each side row renders an 8 px round dot (`config.color` when present, primary otherwise), the title in semibold, and the progress column (AC 8)
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.component.spec.ts
Proof: browser - read the side rows in the demo gantt: dot box 8px, title weight 600, progress column present

**C9** - The row range renders as the locale `–` range for a task and as its single date for a milestone (AC 9)
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.utils.spec.ts

**C10** - The muted range text meets 4.5:1 against the row surface in both palettes (AC 10)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, today input, groups, hour scale, locales, palette and contrast green, contract green

### S3 - Bars and milestones

**C11** - Bars render with a 6 px radius, the 16% primary track and a 1 px 60% primary border reaching 3:1 against the surface (AC 11)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, today input, groups, hour scale, locales, palette and contrast green, contract green

**C12** - The progress fill is primary in light and the 70% primary/contrast-white mix in dark, at 3:1 against the surface in both (AC 12)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, today input, groups, hour scale, locales, palette and contrast green, contract green
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.component.spec.ts

**C13** - The default bar content renders `2 d · 55%` to the right of the bar, the duration alone without progress, and no tag for a milestone (AC 13)
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.utils.spec.ts
Proof: browser - read the `.dcf-gantt-bar-duration` text for a two-day 55% task, a two-day task without progress, and a milestone

**C14** - The milestone diamond is 12 px, 2 px radius, `color-mix(warning 75%, contrast-black)` at 3:1 in both palettes, with its date beside it (AC 14)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, today input, groups, hour scale, locales, palette and contrast green, contract green
Proof: browser - read the `.dcf-gantt-bar-milestone-diamond` box and the milestone date text in the demo gantt

**C15** - A projected `[ngx-decaf-gantt-bar]` replaces the default title/tag pair and its context keeps every member (AC 15)
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.component.spec.ts

**C16** - Drag, bar double-click, selection, dependency rejection and the detail panel behave as at the base; the scoped suite keeps its 75 passing tests, with the scale-count assertion at six (AC 16)
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.component.spec.ts
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt-mapping.spec.ts
Proof: browser - drag a bar, double-click it, press Enter on it, open and close the detail panel in the demo gantt; the emitted state matches the base behaviour

### S4 - Time-of-day axis

**C17** - The hour scale renders hourly ticks over the host range, the toolbar exposes six scales with `aria-pressed`, and the root carries `dcf-gantt-view-hour` (AC 17)
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt-mapping.spec.ts
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt-locale.spec.ts
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, today input, groups, hour scale, locales, palette and contrast green, contract green
Proof: browser - pick the hour scale, set 22:00-24:00, read the axis labels and the root class

**C18** - The hour-scale tag reads `1h 30m · 30%` and renders on the bar's left when the bar ends in the right third of the track (AC 18)
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.utils.spec.ts
Proof: browser - read the tag text and its side attribute in the hour scale

**C19** - At 1280 px and 390 px, light and dark, the document does not scroll horizontally and the canvas fits its container (AC 19)
Proof: browser - resize to 1280 and 390 px in both palettes and assert `document.documentElement.scrollWidth === clientWidth` plus the canvas box

### S5 - Grouped rows

**C20** - With a `group` accessor returning ids, the timeline renders one group row per id in declaration order, with the vendor caret, the title and a count badge equal to its task count, in the side table and in the timeline (AC 20)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, today input, groups, hour scale, locales, palette and contrast green, contract green
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt-mapping.spec.ts
Proof: browser - open the grouped story: one row per group, caret present, count equals the group's tasks

**C21** - The group row uses a `color-mix` palette surface and its title meets 4.5:1 in both palettes (AC 21)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, today input, groups, hour scale, locales, palette and contrast green, contract green
Proof: browser - read the group row background and title colour in light and dark

**C22** - With no task declaring a group the timeline renders no group row and the mapping sets no `group_id` (AC 22)
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt-mapping.spec.ts
Proof: browser - open the default demo gantt: no group row is rendered

**C23** - The group row keeps the vendor toggle as its only click handler, the projected content adds none, and the count badge is text inside the toggle row (AC 23)
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.component.spec.ts
Proof: browser - click the group title once: it toggles exactly once and no second handler fires

### S6 - Contract, copy and evidence

**C24** - `IGanttTheme` and `ganttTheme` carry `tableDot`, `tableRange`, `barDuration`, `barMilestoneDate`, `groupRow`, `groupTitle` and `groupCount` on top of every current slot, and the theme-slot spec renders every slot (AC 24)
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, today input, groups, hour scale, locales, palette and contrast green, contract green
Proof: run unit | ✓ for-angular-app src/gantt/components/gantt/gantt.component.spec.ts

**C25** - Both READMEs document the six scales, `showTodayMarker` and its default, the `group` accessor and its count, the duration tag, the markers, the new slots and the palette-only rule (AC 25)
Proof: walk - open `src/gantt/components/gantt/README.md` and `src/gantt/README.md` and read each named section against AC 25

**C26** - The stories include a day-scale story, an hour-scale story, a grouped story, a `showTodayMarker` false state and a dark-mode entry covering the marker on and off; the demo scale selector lists six scales (AC 26)
Proof: walk - open `src/stories/gantt/gantt.stories.ts`, `gantt-verification.stories.ts` and `src/app/pages/gantt/gantt.page.ts` against AC 26

**C27** - The gate passes in both modes at the reviewed head, the palette scan finds no literal in the five gantt files, the existing gantt locale keys and the nine preserved keys are intact, and no screenshot is committed (AC 27)
Proof: run contract-state | check-gantt-visual-alignment-contract: spec artifacts present, state green
Proof: run contract | check-gantt-visual-alignment-contract: metrics, markers, slots, today input, groups, hour scale, locales, palette and contrast green, contract green
Proof: run lint | All files pass linting.
Proof: run lib-types | lib types exit 0
Proof: run spec-types | spec types exit 0

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| feasibility (22) | fixed Task column C8/C16 · day axis header band C1/C3 · today pill C3 · today marker visibility C4 · thin now line C5 · now dot C5 · ~32 px rows C1/C2 · group rows C20/C21/C22/C23 · side-row dot C8 · semibold name C8 · muted date range C9/C10 · bar radius 6 px C11 · tinted track C11 · solid primary fill C12 · duration tag right C13 · amber diamond C14 · milestone date C14 · time-of-day axis C17 · hour tag left C18 · discreet scrollbar C7 · light/dark parity C3/C4/C10/C12/C14/C19/C21 · weekend band C27 (gate finds no `viewOptions.holiday`) | - |
| theme slots added (7) | `tableDot` C24 · `tableRange` C24 · `barDuration` C24 · `barMilestoneDate` C24 · `groupRow` C24 · `groupTitle` C24 · `groupCount` C24 | - |
| scales (6) | `day` C16 · `week` C16 · `month` C16 · `quarter` C16 · `year` C16 · `hour` C17 | - |
| views x palettes x widths (8 states) | day light 1280 C19 · day dark 1280 C19 · day light 390 C19 · day dark 390 C19 · hour light 1280 C17/C19 · hour dark 1280 C17/C19 · hour light 390 C19 · hour dark 390 C19 | - |
| today-marker states (4) | light on C4 · light off C4 · dark on C4 · dark off C4 | - |
| group states (3) | grouped side row C20 · grouped timeline row C20 · ungrouped C22 | - |
| locale keys added (3) | `view_hour` C17 · `duration_days` C13 · `duration_hours` C18 (each read in both catalogues by C27) | - |
| preserved gantt keys (9) | `task_column` C27 · `progress_column` C27 · `toolbar` C27 · `keyboard_help` C27 · `close` C27 · `bar_label` C27 · `empty` C27 · `loading` C27 · `retry` C27 | - |
| palette-audited gantt files (5) | `gantt.component.ts` C27 · `gantt.component.html` C27 · `gantt.component.scss` C27 · `theme.ts` C27 · `gantt-theme.scss` C27 | - |
| baseline spec files (4) | component spec C8/C12/C15/C16/C23/C24 (66 tests) · mapping spec C16/C17/C20/C22 (2) · utils spec C9/C13/C18 (5) · locale spec C17 (2) | - |
| behaviour contracts (6) | drag C16 · double-click C16 · selection C16 · dependency rejection C16 · detail panel C16 · group toggle C23 | - |

## Swept

- validation: n/a - no new user input; the existing date/progress validation is unchanged and proven by C16, and a `group` id that is empty or duplicated falls back to the ungrouped output (C22)
- failure modes: n/a - no new async path; the vendor lazy defer and the issue list are untouched (C16)
- idempotency: n/a - the component reads and emits, it persists nothing
- authorization: existing - the component exposes no authorization surface; the base gates are unchanged
- concurrency: n/a - the new helpers are pure functions over their arguments
- data lifecycle: n/a - read-only over host tasks (plan, Shape "Data: none")
- dependency failure: existing - an unknown locale falls back to `en-US` (`gantt-locale.spec.ts`, C17)
- state transitions: C4 (marker shown/hidden), C6 (now markers follow the range), C16 (selection and detail), C23 (group expanded/collapsed)
- observability: n/a - no logging or metric requirement in this slice

## Handoff

- **Settled mid-build:** the owner answered the five flagged decisions before the build (hour scale added,
  `showTodayMarker` input, vendor groups mode in scope, milestone mix stands after the contrast computation,
  numeric target authoritative with prints out of the repository) - encoded in revision 2 of `plan.md`
- **Dispatched:** none yet
- **Boundary:** none
- **Abandoned:** none
- **Walked:** none yet - the browser proofs run at implementation and review time
