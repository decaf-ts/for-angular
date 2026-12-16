# Gantt visual alignment

**Approved**: 2026-12-16 - user: "keep using OUR gantt (@worktile/gantt in src/gantt), but bring its look closer to the gen-ui gantt, which the owner prefers visually. The owner will send prints; the visual target below was extracted from the prints already supplied." (team mode: plan review waived; verification is the team reviewer's)

## Problem

The published `ngx-decaf-gantt` renders the `@worktile/gantt` vendor look unchanged: 44 px rows and a 44 px header, 4 px bar radii, a translucent dark chip painted over each bar title, a 3 px vendor-blue "today" line, the vendor's orange today rect that only appears in the day view, dashed grey unit separators, and a bar that carries no duration or progress outside the detail panel. The same product already ships the hand-rolled gen-ui gantt (`src/gen-ui/components/genui-gantt/`), whose 32 px rows, tinted track with a solid primary progress fill, plain bar labels with a `2 d · 55%` tag and a thin now line the owner reads at a glance. Two timelines from one product do not look related, and a consumer reading dates off the vendor timeline has to open the detail panel to learn how long a task lasts.

When this ships, a reader of `ngx-decaf-gantt` gets the same reading affordances the owner already approved in the gen-ui gantt — row rhythm, bar fill and duration tag, the now marker, the today marker and a discreet scrollbar — in the light and the dark palette, on the day and the time-of-day axis, at 1280 px and 390 px, with drag, selection, bar double-click and the detail panel behaving exactly as they do today.

## Shape

Reuse the existing wrapper surface — `theme.ts` slots, `gantt-theme.scss` vendor variables, `gantt.component.scss` vendor-internal selectors, the `GANTT_GLOBAL_CONFIG` factory and the projected bar template — instead of adding a second timeline or forking the vendor. Every rule that changes what a reader sees runs in `src/gantt` (theme slot, stylesheet or template) or in a pure helper in `gantt.utils.ts`, so the repo's Vitest specs reach it.

1. host `[items]` / `[config]` -> `DcfGanttComponent` (exists) - maps tasks through `buildGanttMapping` (exists)
2. `DcfGanttComponent` -> `GANTT_GLOBAL_CONFIG` factory (exists) - declares the timeline metrics (`headerHeight: 36`, `rowHeight: 32`, `barHeight: 22`) the vendor uses to position bars, and its palette variables
3. `gantt-theme.scss` (exists) - declares the same three metrics as `--gantt-*` variables and maps every vendor palette variable onto a `--dcf-color-*` token
4. `<ngx-gantt>` (exists, `@worktile/gantt` 21) - renders rows, the day/hour axis, the today marker, the now line and the bars
5. `gantt.component.scss` (exists) - styles the vendor internals it creates (bar radius, track, fill, today marker, now line and dot, scrollbar) through `.dcf-gantt` scoped selectors
6. `gantt.component.html` (exists) - renders the side-cell dot, title, muted range, the bar duration tag, the milestone diamond with its date, and the sixth scale button
7. `gantt.utils.ts` (exists) - formats the row range and the duration tag (`2 d`, `1h 30m`); pure, so the specs prove it without the vendor

```mermaid
flowchart LR
    A["host items/config"] --> B["DcfGanttComponent (exists)"]
    B --> C["buildGanttMapping (exists)"]
    C --> D["ngx-gantt (exists)"]
    B --> E["GANTT_GLOBAL_CONFIG factory (exists)"]
    E --> D
    F["gantt-theme.scss (exists)"] --> D
    G["gantt.component.scss (exists)"] --> D
    B --> H["gantt.component.html (exists)"]
    H --> D
    H --> I["gantt.utils.ts format helpers (exists)"]
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | `GanttViewScale` meant `day \| week \| month \| quarter \| year`, now also `hour` - read by `ganttViewType`/`ganttViewScale` (`gantt-mapping.ts`) and by the toolbar in `gantt.component.html`; nothing else branches on it |
| stored data | nothing to migrate - the component is read-only over host tasks and persists nothing |
| readers | the gantt demo page (`src/app/pages/gantt/`) and the two story files (`src/stories/gantt/`) show the new look; the published entry README documents the added slots and the hour scale |

```mermaid
erDiagram
    GanttTask ||--o{ GanttTask : "parent of"
    GanttTask ||--o{ GanttDependency : "depends through"
```

Data: none - the component reads host tasks, emits change events and persists nothing.
New: nothing - read only.

## Surface

None - nothing consumed outside; the component inputs and outputs keep their names, signatures and events. Landing door 1 adds one member to an exported type union and nothing else.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| The time-of-day axis is exposed by widening the public scale union | `export type GanttViewScale = 'day' \| 'week' \| 'month' \| 'quarter' \| 'year' \| 'hour';` plus `hour: GanttViewType.hour` in `VIEW_TYPES`, an `hour` entry in `GANTT_VIEW_SCALES`, and `view_hour` in both locale catalogues | Keeping the five scales and styling the vendor `hour` view without a toolbar entry - the axis would be unreachable through the component's own controls, and the owner's target names the time-of-day axis explicitly |
| The theme contract grows by four required slots | `tableDot`, `tableRange`, `barDuration`, `barMilestoneDate` in `IGanttTheme` and in `ganttTheme`, each asserted by the theme-slot test | Optional slots - an optional slot escapes the "every slot rendered" contract this repo's theme tests enforce, and a consumer implementing `IGanttTheme` silently loses it |
| Three locale keys are added to both shipped catalogues | `component.gantt.view_hour`, `component.gantt.duration_days` (`"{value} d"`), `component.gantt.duration_hours` (`"{hours}h {minutes}m"`) in `src/lib/i18n/data/en.json` and `pt.json` | A hard-coded `d`/`h` in the helper - it would print English units in Portuguese and break the no-hardcoded-copy rule |

No dependency is added, no vendor file is patched, and no stored data changes.

## Criteria

### S1: timeline metrics and axis markers (P1)

The timeline adopts the owner's rhythm: 32 px rows, a slim header band, a primary today marker, a thin now line with a dot, and a discreet scrollbar.

**Acceptance Criteria**

1. The timeline SHALL declare `headerHeight: 36`, `rowHeight: 32` and `barHeight: 22` in the `GANTT_GLOBAL_CONFIG` style options and the same three values as `--gantt-header-height`, `--gantt-row-height` and `--gantt-bar-height`, measured on the vendor root.
2. WHEN a task row renders THEN the row box SHALL measure 32 px high and the bar SHALL be centred in it, so the bar's top offset equals `(rowHeight - barHeight) / 2`.
3. The today marker SHALL render as a 3 px high primary underline under the today tick, with `border-radius: 999px`, and the today tick text SHALL keep a contrast of at least 4.5:1 against the axis band in both palettes.
4. The now line SHALL render 1 px wide in `var(--gantt-color-primary)` and SHALL carry a 6 px round dot at its top with a 2 px surface ring.
5. The horizontal scrollbar SHALL render at 6 px with a 999 px thumb radius and a transparent track, and SHALL remain the only horizontal scroller inside the canvas.
6. IF the current time falls outside the visible range THEN the now line and its dot SHALL NOT render, and the today marker SHALL still render for the today tick inside the range.

### S2: side rows read like the gen-ui gantt (P1)

A row shows what it is and when it runs without opening the detail panel.

**Acceptance Criteria**

7. Each side row SHALL render an 8 px round dot coloured by `config.color(task)` when it returns a colour and `var(--gantt-color-primary)` otherwise, followed by the task title in `semibold`, and the existing progress column SHALL stay rendered.
8. The side row SHALL render the task range at the right edge in the muted token, formatted for the active locale as `<start> – <end>` from `gantt.utils.ts`, and a milestone SHALL render its single date only.
9. The muted range text SHALL meet a contrast of at least 4.5:1 against the row surface in both palettes.

### S3: bars and milestones (P1)

The bar carries its own duration and progress; the milestone reads as a dated amber marker.

**Acceptance Criteria**

10. The bar SHALL render with a `6px` radius, a track of `color-mix(in srgb, var(--gantt-color-primary) 16%, var(--gantt-color-background))` and a 1 px track border of `color-mix(in srgb, var(--gantt-color-primary) 60%, var(--gantt-color-background))`; the track border SHALL reach at least 3:1 against the row surface.
11. The progress fill SHALL be `var(--gantt-color-primary)` in the light palette and `color-mix(in srgb, var(--gantt-color-primary) 70%, var(--dcf-color-contrast-white))` in the dark palette, at a contrast of at least 3:1 against the row surface in both.
12. The default bar content SHALL render its title, and SHALL append a duration tag to the right of the bar: `<duration> · <progress>%`, for example `2 d · 55%`; a task without progress SHALL render the duration alone, and a milestone SHALL render `diamond + date` with no duration tag.
13. The milestone diamond SHALL measure 12 px with a 2 px radius, filled with `color-mix(in srgb, var(--dcf-color-warning) 75%, var(--dcf-color-contrast-black))`, at a contrast of at least 3:1 against the row surface in both palettes.
14. WHEN the bar template context is projected (`[ngx-decaf-gantt-bar]`) THEN the projected content SHALL replace the default title/tag pair, and its context members (`task`, `taskId`, `title`, `start`, `end`, `progress`, `progressPercent`, `milestone`, `selected`, `readOnly`, `tooltip`) SHALL keep their names and values.
15. The component SHALL keep drag, bar double-click, selection, dependency rejection and the detail panel behaving exactly as at the base commit: the 75 scoped gantt tests of the baseline SHALL keep passing, with the scale-count test updated from five to six buttons and no other assertion relaxed.

### S4: the time-of-day axis (P2)

The hour scale joins the toolbar and reads like the day view, with the duration tag on the bar's left.

**Acceptance Criteria**

16. WHEN the user picks the hour scale THEN the timeline SHALL render hourly unit ticks (`22:00`, `23:00`, `24:00`) over the range the host sets, the toolbar SHALL expose six scale buttons with `aria-pressed`, and the root SHALL carry `dcf-gantt-view-hour`.
17. In the hour scale the bar tag SHALL read `<hours>h <minutes>m · <progress>%` (for example `1h 30m · 30%`) and SHALL render on the bar's left when the bar ends in the right third of the track.
18. WHEN the viewport is 1280 px or 390 px, in both palettes, THEN the document SHALL NOT scroll horizontally and the canvas SHALL fit its container: `document.documentElement.scrollWidth === document.documentElement.clientWidth`.

### S5: contract, copy and evidence (P2)

The visual contract is written down where the next reader looks.

**Acceptance Criteria**

19. The theme contract SHALL carry `tableDot`, `tableRange`, `barDuration` and `barMilestoneDate` in both `IGanttTheme` and `ganttTheme` in addition to every current slot, and the theme-slot spec SHALL render and assert every slot through the DOM.
20. The component README (`src/gantt/components/gantt/README.md`) and the entry README (`src/gantt/README.md`) SHALL document the six scales, the duration tag, the today/now markers, the new slots and the palette-only styling rule.
21. The story set (`src/stories/gantt/`) SHALL include a day-scale story, an hour-scale story and a dark-mode entry, and the demo page scale selector SHALL list six scales.
22. The gate `check-gantt-visual-alignment-contract.mjs` SHALL pass in both modes at the reviewed head, and no screenshot SHALL be committed.

## Out of scope

| Excluded | Why |
| --- | --- |
| Vendor `groups` mode (a distinct group row with caret and item count, plus the gen-ui summary bracket) | The component's hierarchy is `children` (`gantt-mapping.ts`), and the vendor group mode is a different input (`groups` + `item.group_id`) with different expand and drop behaviour; switching it is a behaviour change this visual slice may not make (`AC 15`). Parent rows keep the existing side caret. Owner decides as a separate task |
| Weekend banding and dashed unit separators replaced by tokens | The vendor paints the band from `tick.rect.background`, which the day view does not set, so it needs `viewOptions.holiday` and a product rule nobody has stated |
| Tooltip/popover, jump-chip, summary chip of the gen-ui gantt | Not in the owner's target; the vendor tooltip is a `title` attribute today and stays so |
| Per-task bar colours on the bar body | `config.color` already reaches the vendor bar; the target uses one primary track/fill pair |
| Any `@worktile/gantt` fork, patch, or dependency change | Owner decision: keep using the vendor package |
| Committed screenshots | Repository policy: evidence is the contract gate, the deterministic specs and the recorded gate commands (`REPORT.md` may note a visual check in prose) |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| The owner's prints are the binding visual target, but no image file is in the repository at planning time | Encode the target as the numeric criteria above; the owner may send the prints during the build, and a contradiction is a flagged decision, not a silent change | The dispatch carried the extracted target; inventing pixel values the prints do not show would be worse than freezing the delivered description | n |
| "Time-of-day view" means the vendor `hour` scale | Expose `hour` (door 1) rather than a second axis component | `GanttViewType.hour` is registered in the vendor bundle and the pt locale table already carries an hour tick format (`gantt-locale.ts:23`) | n |
| The amber of the target is the warning token, darkened only to meet the contrast floor | `color-mix(warning 75%, contrast-black)` = `#bf7b18`, 3.46:1 on white and 5.12:1 on the dark surface | The raw token `#ffa420` is 1.98:1 on white and fails WCAG 1.4.11 for a meaningful graphic | n |
| Row metrics are 36/32/22 px | Freeze them in the style options and the CSS variables | The target says "~32 px rows"; the bar must still fit a 12 px diamond and an 8 px dot, and 22 px is the vendor default bar height | n |
| The today marker is an underline, not a filled pill around the date | 3 px pill under the tick | The vendor's `gantt-calendar-today-overlay` paints above the tick SVG text, so a 24 px pill hides the date it marks | n |

**Open questions:** none - the print files arrive from the owner as a flagged decision, not as a blocker; every other question is settled above.

## Differences from the source

The target is described here in prose because no image file is in the repository at planning time; the departures that this description already implies are recorded as flagged decisions in `REPORT.md` (today marker, group rows, amber mixing) and are confirmed by the owner before the spec closes.

## Sources

- Owner task request, 2026-12-16 - the visual target extracted from the prints the owner supplied (`REPORT.md`, "## Decision") - settles S1-S4.
- `src/gen-ui/components/genui-gantt/` (`genui-gantt.component.html`, `.scss`, `theme.ts`) - reference analog, the look the owner prefers - settles row rhythm, bar track/fill, duration tag, now dot and diamond.
- `node_modules/@worktile/gantt` 21 (`types/worktile-gantt.d.ts`, `styles/variables.scss`, `fesm2022/worktile-gantt.mjs` templates) - the feasibility table's API source - settles what is reachable without a fork.
- `workdocs/ai/specs/.history/entry-component-contract-port-genui-gantt-schedule/` - the gate/checks shape this spec copies.

## Feasibility table

API source: `node_modules/@worktile/gantt/types/worktile-gantt.d.ts` (`GanttStyleOptions`, `GanttItem`, `GanttGroup`, `GanttViewType`, `GanttViewOptions`, `GanttUpper` inputs, `NgxGanttBarComponent`) and its compiled templates in `fesm2022/worktile-gantt.mjs`. Verdicts: **achievable** = an exposed option/CSS hook already exists; **template-only** = reachable, but needs our own template, helper or an additive surface; **unreachable** = needs a vendor fork or a behaviour change this slice excludes.

| Visual element (owner's target) | `@worktile/gantt` surface | Verdict | Where |
| --- | --- | --- | --- |
| Fixed Task column | `ngx-gantt-table [width]`, `ngx-gantt-column [name]` | achievable | `gantt.component.html` (exists) |
| Day axis header band | `gantt-calendar-header` SVG (`.primary-text`, `.secondary-text`, `.header-line`), `GanttStyleOptions.headerHeight` | achievable | `gantt-theme.scss`, `.scss` |
| Today pill on the axis | `.today-rect` span inside `.gantt-calendar-today-overlay`, day view only, JS-positioned | template-only (limited: overlay paints above the tick text) | `.scss`, AC 3 |
| Thin now line | `.today-line` span inside `gantt-calendar-grid`, `showTodayLine` input | achievable | `.scss`, AC 4 |
| Dot at the top of the now line | no element; the span accepts a pseudo-element | achievable | `.scss` `::before`, AC 4 |
| ~32 px rows | `GanttStyleOptions.rowHeight` (and CSS var) - the vendor positions bars with `styles().rowHeight` | achievable (both places) | factory + `gantt-theme.scss`, AC 1-2 |
| Group rows: caret + count + raised background | `GanttGroup`, `[groups]`, `#group` / `#groupHeader` templates - a separate mode from `children` | unreachable in this slice | out of scope, AC 15 |
| Coloured dot in the side row | `#cell` template context (`item`), `GanttItem.color` | template-only | `.html`, `gantt.utils.ts`, AC 7 |
| Semibold task name | `#cell` template | achievable | `.html` slot class, AC 7 |
| Muted date range on the right | `#cell` template + Intl formatting | template-only | `.html`, `gantt.utils.ts`, AC 8 |
| Bar radius ~6 px | `.gantt-bar-content { border-radius }` (vendor 4 px) | achievable | `gantt.component.scss`, AC 10 |
| Tinted track | `.gantt-bar-content` background, inline from vendor | achievable (`!important`, already used) | `.scss` / `gantt-theme.scss`, AC 10 |
| Solid primary progress fill | `.gantt-bar-content-progress` (absolutely positioned, inline width) | achievable (`!important`) | `.scss`, AC 11 |
| Duration tag right of the bar (`2 d · 55%`) | our bar template content; the vendor bar is the date width | template-only | `.html` + `gantt.utils.ts`, AC 12 |
| Amber diamond milestone | `barMilestoneDiamond` slot + `.dcf-gantt-bar-milestone` overrides | achievable (contrast-mixed) | `theme.ts`, AC 13 |
| Milestone date next to the diamond | bar template | template-only | `.html`, AC 12-13 |
| Time-of-day axis (`22:00–24:00`) | `GanttViewType.hour` registered, hourly `unitTicks`, `tickFormats.unit` | template-only (door 1) | mapping + toolbar + locale, AC 16 |
| `1h 30m · 30%` left of the bar | bar template + a root view class | template-only | `.html`, `.scss`, `gantt.utils.ts`, AC 17 |
| Discreet horizontal scrollbar | `.gantt-scrollbar`, `.gantt-main-scrollbar` (the only x-scroller) | achievable | `.scss`, AC 5 |
| Same structure light and dark | palette variables + `.dark` / `.dcf-palette-dark` blocks | achievable | `gantt-theme.scss`, AC 3-13 |
| Weekend band tint | `tick.rect.background` (not set by the day view), `viewOptions.holiday` | unreachable without a product rule | out of scope |

Summary: 21 elements - 11 achievable, 8 template-only (2 of them behind door 1), 2 unreachable in this slice.
