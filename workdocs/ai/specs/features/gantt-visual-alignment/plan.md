# Gantt visual alignment

**Approved**: 2026-12-16 - user: "keep using OUR gantt (@worktile/gantt in src/gantt), but bring its look closer to the gen-ui gantt, which the owner prefers visually. The owner will send prints; the visual target below was extracted from the prints already supplied." (team mode: plan review waived; verification is the team reviewer's)

Revision 2 (2026-12-16): the owner answered the five flagged decisions - the hour scale is added, the
today marker becomes an input-controlled visual, the vendor groups mode is in scope, the milestone mix
stands after the contrast computation, and the numeric target is authoritative with no print files in
the repository.

## Problem

The published `ngx-decaf-gantt` renders the `@worktile/gantt` vendor look unchanged: 44 px rows and a
44 px header, 4 px bar radii, a translucent dark chip painted over each bar title, a 3 px vendor-blue
"today" line, the vendor's orange today rect that only appears in the day view and cannot be switched
off, dashed grey unit separators, flat side rows with no colour or date context, a bar that carries no
duration or progress outside the detail panel, and no way to describe the same timeline as labelled
groups. The same product already ships the hand-rolled gen-ui gantt
(`src/gen-ui/components/genui-gantt/`), whose 32 px rows, tinted track with a solid primary progress
fill, plain bar labels with a `2 d · 55%` tag, thin now line, grouped rows with a caret and a count and
a colour dot beside each task name the owner reads at a glance. Two timelines from one product do not
look related, and a consumer reading dates off the vendor timeline has to open the detail panel to
learn how long a task lasts.

When this ships, a reader of `ngx-decaf-gantt` gets the same reading affordances the owner already
approved in the gen-ui gantt - row rhythm, bar fill and duration tag, the now marker, the today marker
and its visibility control, grouped rows, and a discreet scrollbar - in the light and the dark palette,
on the day and the time-of-day axis, at 1280 px and 390 px, with drag, selection, bar double-click and
the detail panel behaving exactly as they do today.

## Shape

Reuse the existing wrapper surface - `theme.ts` slots, `gantt-theme.scss` vendor variables,
`gantt.component.scss` vendor-internal selectors, the `GANTT_GLOBAL_CONFIG` factory, the projected bar
template and the vendor `groups` input - instead of adding a second timeline or forking the vendor.
Every rule that changes what a reader sees runs in `src/gantt` (theme slot, stylesheet, template or the
`GanttConfig` projection) or in a pure helper in `gantt.utils.ts`, so the repo's Vitest specs reach it.

1. host `[items]` / `[config]` -> `DcfGanttComponent` (exists) - maps tasks through `buildGanttMapping` (exists)
2. `buildGanttMapping` (exists) -> groups host tasks into vendor `GanttGroup` entries through the new optional `GanttConfig.group` accessor, and sets `group_id` on each item (door 4)
3. `DcfGanttComponent` -> `GANTT_GLOBAL_CONFIG` factory (exists) - declares the timeline metrics (`headerHeight: 36`, `rowHeight: 32`, `barHeight: 22`) the vendor uses to position bars, and its palette variables
4. `gantt-theme.scss` (exists) - declares the same three metrics as `--gantt-*` variables and maps every vendor palette variable onto a `--dcf-color-*` token
5. `<ngx-gantt>` (exists, `@worktile/gantt` 21) - renders rows, group rows, the day/hour axis, the today marker, the now line and the bars
6. `gantt.component.scss` (exists) - styles the vendor internals it creates (bar radius, track, fill, today marker and its off state, now line and dot, group rows, scrollbar) through `.dcf-gantt` scoped selectors
7. `gantt.component.html` (exists) - renders the side-cell dot, title, muted range, the bar duration tag, the milestone diamond with its date, the `#group`/`#groupHeader` contents and the sixth scale button; the root carries `dcf-gantt-today-marker-off` when `showTodayMarker` is false
8. `gantt.utils.ts` (exists) - formats the row range, the duration tag (`2 d`, `1h 30m`) and counts group members; pure, so the specs prove it without the vendor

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
| domain | `GanttViewScale` meant `day \| week \| month \| quarter \| year`, now also `hour` - read by `ganttViewType`/`ganttViewScale` (`gantt-mapping.ts`) and by the toolbar in `gantt.component.html`; `GanttConfig` gains an optional `group` accessor, read only by `buildGanttMapping`; nothing else branches on either |
| stored data | nothing to migrate - the component is read-only over host tasks and persists nothing |
| readers | the gantt demo page (`src/app/pages/gantt/`) and the two story files (`src/stories/gantt/`) show the new look; the published entry README documents the added slots, the `showTodayMarker` input, the group accessor and the hour scale |

```mermaid
erDiagram
    GanttTask ||--o{ GanttTask : "parent of"
    GanttTask ||--o{ GanttDependency : "depends through"
    GanttTask }o--|| GanttGroup : "grouped into"
```

Data: none - the component reads host tasks, emits change events and persists nothing.
New: nothing - read only.

## Surface

None - nothing consumed outside; the component inputs and outputs keep their names, signatures and
events. The additive surface is: one member on an exported type union (`hour`), one optional accessor on
`GanttConfig` (`group`), one exported template-context type, one input (`showTodayMarker`, default
`true`), seven required theme slots, and three locale keys.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| The time-of-day axis is exposed by widening the public scale union | `export type GanttViewScale = 'day' \| 'week' \| 'month' \| 'quarter' \| 'year' \| 'hour';` plus `hour: GanttViewType.hour` in `VIEW_TYPES`, an `hour` entry in `GANTT_VIEW_SCALES`, and `view_hour` in both locale catalogues | Keeping the five scales and styling the vendor `hour` view without a toolbar entry - the axis would be unreachable through the component's own controls, and the owner's target names the time-of-day axis explicitly |
| Groups are described through the public task config | `group?: (task: T) => string \| null \| undefined;` on `GanttConfig` and `GanttFieldMap`, resolved by `buildGanttMapping` into `GanttGroup[]` (declaration order) + `item.group_id`; no group means the current tree output unchanged | Mapping groups from the existing `parent` accessor - it already builds the `children` hierarchy, and reusing it would collapse two different concepts (nesting vs labelled grouping) into one, changing expand behaviour for every existing consumer |
| The group template context is exported | `export interface GanttGroupTemplateContext<T> { $implicit; group; title; count; expanded }` in `theme.ts`, exported through the entry's `public-api.ts`, plus the `groupRow`, `groupTitle` and `groupCount` slots | Leaving the group content untyped - the projected `#group`/`#groupHeader` templates would read vendor internals (`GanttGroupInternal`), which the wrapper exists to hide |
| The theme contract grows by seven required slots | `tableDot`, `tableRange`, `barDuration`, `barMilestoneDate`, `groupRow`, `groupTitle`, `groupCount` in `IGanttTheme` and in `ganttTheme`, each asserted by the theme-slot test | Optional slots - an optional slot escapes the "every slot rendered" contract this repo's theme tests enforce |
| The today marker's visibility becomes an input | `readonly showTodayMarker = input(true);` on `DcfGanttComponent`, the root class `dcf-gantt-today-marker-off` when false, and `.dcf-gantt-today-marker-off .today-rect { display: none; }` | Keeping the vendor-only marker - it is painted above the tick text, cannot be switched off, and its orange is off-palette; the owner requires the control |

Three locale keys are added to both shipped catalogues (`view_hour`, `duration_days`,
`duration_hours`). No dependency is added, no vendor file is patched, and no stored data changes.

## Criteria

### S1: timeline metrics and axis markers (P1)

The timeline adopts the owner's rhythm: 32 px rows, a slim header band, an accessible today marker
controlled by an input, a thin now line with a dot, and a discreet scrollbar.

**Acceptance Criteria**

1. The timeline SHALL declare `headerHeight: 36`, `rowHeight: 32` and `barHeight: 22` in the `GANTT_GLOBAL_CONFIG` style options and the same three values as `--gantt-header-height`, `--gantt-row-height` and `--gantt-bar-height`, measured on the vendor root.
2. WHEN a task row renders THEN the row box SHALL measure 32 px high and the bar SHALL be centred in it, so the bar's top offset equals `(rowHeight - barHeight) / 2`.
3. The today marker SHALL render as a 3 px high primary underline under the today tick, with `border-radius: 999px`, the today tick text SHALL keep a contrast of at least 4.5:1 against the axis band in both palettes, and the marker SHALL use palette tokens only.
4. The component SHALL expose a `showTodayMarker` input defaulting to `true`; WHEN it is `false` THEN the today marker SHALL NOT render (the root carries `dcf-gantt-today-marker-off` and `.today-rect` is hidden) and the today tick date SHALL stay readable; WHEN it is `true` THEN the marker SHALL render as in AC 3.
5. The now line SHALL render 1 px wide in `var(--gantt-color-primary)` and SHALL carry a 6 px round dot at its top with a 2 px surface ring.
6. IF the current time falls outside the visible range THEN the now line and its dot SHALL NOT render, and the today marker SHALL still render for the today tick inside the range when `showTodayMarker` is true.
7. The horizontal scrollbar SHALL render at 6 px with a 999 px thumb radius and a transparent track, and SHALL remain the only horizontal scroller inside the canvas.

### S2: side rows read like the gen-ui gantt (P1)

A row shows what it is and when it runs without opening the detail panel.

**Acceptance Criteria**

8. Each side row SHALL render an 8 px round dot coloured by `config.color(task)` when it returns a colour and `var(--gantt-color-primary)` otherwise, followed by the task title in `semibold`, and the existing progress column SHALL stay rendered.
9. The side row SHALL render the task range at the right edge in the muted token, formatted for the active locale as `<start> – <end>` from `gantt.utils.ts`, and a milestone SHALL render its single date only.
10. The muted range text SHALL meet a contrast of at least 4.5:1 against the row surface in both palettes.

### S3: bars and milestones (P1)

The bar carries its own duration and progress; the milestone reads as a dated amber marker.

**Acceptance Criteria**

11. The bar SHALL render with a `6px` radius, a track of `color-mix(in srgb, var(--gantt-color-primary) 16%, var(--gantt-color-background))` and a 1 px track border of `color-mix(in srgb, var(--gantt-color-primary) 60%, var(--gantt-color-background))`; the track border SHALL reach at least 3:1 against the row surface.
12. The progress fill SHALL be `var(--gantt-color-primary)` in the light palette and `color-mix(in srgb, var(--gantt-color-primary) 70%, var(--dcf-color-contrast-white))` in the dark palette, at a contrast of at least 3:1 against the row surface in both.
13. The default bar content SHALL render its title, and SHALL append a duration tag to the right of the bar: `<duration> · <progress>%`, for example `2 d · 55%`; a task without progress SHALL render the duration alone, and a milestone SHALL render `diamond + date` with no duration tag.
14. The milestone diamond SHALL measure 12 px with a 2 px radius, filled with `color-mix(in srgb, var(--dcf-color-warning) 75%, var(--dcf-color-contrast-black))` (`#bf7b18`, 3.46:1 on white and 5.12:1 on the dark surface), at a contrast of at least 3:1 against the row surface in both palettes.
15. WHEN the bar template context is projected (`[ngx-decaf-gantt-bar]`) THEN the projected content SHALL replace the default title/tag pair, and its context members (`task`, `taskId`, `title`, `start`, `end`, `progress`, `progressPercent`, `milestone`, `selected`, `readOnly`, `tooltip`) SHALL keep their names and values.
16. The component SHALL keep drag, bar double-click, selection, dependency rejection and the detail panel behaving exactly as at the base commit, and with no task declaring a group the timeline SHALL render no group rows and the mapping output SHALL be unchanged; the 75 scoped gantt tests of the baseline SHALL keep passing, with the scale-count test updated from five to six buttons and no other assertion relaxed.

### S4: the time-of-day axis (P1)

The hour scale joins the toolbar and reads like the day view, with the duration tag on the bar's left.

**Acceptance Criteria**

17. WHEN the user picks the hour scale THEN the timeline SHALL render hourly unit ticks (`22:00`, `23:00`, `24:00`) over the range the host sets, the toolbar SHALL expose six scale buttons with `aria-pressed`, and the root SHALL carry `dcf-gantt-view-hour`.
18. In the hour scale the bar tag SHALL read `<hours>h <minutes>m · <progress>%` (for example `1h 30m · 30%`, per the owner's print) and SHALL render on the bar's left when the bar ends in the right third of the track.
19. WHEN the viewport is 1280 px or 390 px, in both palettes, THEN the document SHALL NOT scroll horizontally and the canvas SHALL fit its container: `document.documentElement.scrollWidth === document.documentElement.clientWidth`.

### S5: grouped rows (P1)

The same timeline reads as labelled groups, as in the owner's print.

**Acceptance Criteria**

20. WHEN `GanttConfig.group(task)` returns an id for at least one task THEN the timeline SHALL render one group row per distinct id in declaration order, each with the vendor caret, the group title and a count badge equal to the number of its tasks, in the side table (`#group`) and in the timeline (`#groupHeader`).
21. The group row SHALL use the palette for its raised surface (`color-mix` over the background token) and its title SHALL meet a contrast of at least 4.5:1 in both palettes.
22. IF no task declares a group THEN the timeline SHALL render exactly as at the base commit, with no group row and no `group_id` on any item.
23. The group row SHALL keep the vendor's expand/collapse toggle as its only click handler, the projected `#group` content SHALL add no second handler, and the count badge SHALL be text inside the toggle row (no nested interactive control).

### S6: contract, copy and evidence (P2)

The visual contract is written down where the next reader looks.

**Acceptance Criteria**

24. The theme contract SHALL carry `tableDot`, `tableRange`, `barDuration`, `barMilestoneDate`, `groupRow`, `groupTitle` and `groupCount` in both `IGanttTheme` and `ganttTheme` in addition to every current slot, and the theme-slot spec SHALL render and assert every slot through the DOM.
25. The component README (`src/gantt/components/gantt/README.md`) and the entry README (`src/gantt/README.md`) SHALL document the six scales, the `showTodayMarker` input and its default, the `group` accessor and its count, the duration tag, the markers, the new slots and the palette-only styling rule.
26. The story set (`src/stories/gantt/`) SHALL include a day-scale story, an hour-scale story, a grouped story, a `showTodayMarker` false state and a dark-mode entry covering the today marker on and off, and the demo page scale selector SHALL list six scales.
27. The gate `check-gantt-visual-alignment-contract.mjs` SHALL pass in both modes at the reviewed head, the palette scan SHALL find no literal in the five gantt files, the existing gantt locale keys SHALL be intact, and no screenshot SHALL be committed.

## Out of scope

| Excluded | Why |
| --- | --- |
| Weekend banding and dashed unit separators replaced by tokens | The vendor paints the band from `tick.rect.background`, which the day view does not set, so it needs `viewOptions.holiday` and a product rule nobody has stated |
| Tooltip/popover, jump-chip, summary chip of the gen-ui gantt | Not in the owner's target; the vendor tooltip is a `title` attribute today and stays so |
| Per-task bar colours on the bar body | `config.color` already reaches the vendor bar and the new side-row dot; the target uses one primary track/fill pair |
| Any `@worktile/gantt` fork, patch, or dependency change | Owner decision: keep using the vendor package |
| Committed screenshots | Repository policy: evidence is the contract gate, the deterministic specs and the recorded gate commands (`REPORT.md` may note a visual check in prose) |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| The owner's prints are the binding visual target but stay out of the repository | Encode the target as the numeric criteria above; a contradiction between a later print and a number returns as a new flagged decision, never a silent change | Owner answer 2026-12-16 (decision 5): the numeric target is authoritative, prints stay out | y |
| "Time-of-day view" means the vendor `hour` scale | Expose `hour` (door 1) rather than a second axis component | Owner answer 2026-12-16 (decision 1); `GanttViewType.hour` is registered and the pt locale already carries an hour tick format (`gantt-locale.ts:23`) | y |
| The today marker needs a visibility input, and the accessible visual is an underline | `showTodayMarker` default `true`; 3 px pill underline under the tick | Owner answer 2026-12-16 (decision 2): the display must be input-controlled and the date must stay readable; the vendor overlay paints above the tick text, so a filled pill would hide the date | y |
| The amber of the target is the warning token, darkened only to meet the contrast floor | `color-mix(warning 75%, contrast-black)` = `#bf7b18`, 3.46:1 on white and 5.12:1 on the dark surface | Owner answer 2026-12-16 (decision 4): the mix stands unless the current palette already clears 3:1. Computed: the current diamond token (primary `#5b2ecc`) is 7.76:1 on white but 2.47:1 on the dark surface (floor 3:1), and the raw warning is 1.98:1 on white - the current palette does NOT clear the floor, so the mix applies | y |
| Grouped rows are the vendor groups mode, fed by an optional task accessor | `GanttConfig.group` + `GanttGroup[]` + `group_id`, styled to the print; no group means today's tree output unchanged | Owner answer 2026-12-16 (decision 3): use the vendor groups mode, styled to the prints | y |
| Row metrics are 36/32/22 px | Freeze them in the style options and the CSS variables | The target says "~32 px rows"; the bar must still fit a 12 px diamond and an 8 px dot, and 22 px is the vendor default bar height | n |

**Open questions:** none - every flagged decision is answered; the print files stay out of the repository by owner decision.

## Differences from the source

The owner's prints are not in the repository (owner decision 5); departures this description implies are
confirmed against that decision.

| Source shows | Product shows | Confirmed |
| --- | --- | --- |
| A filled today pill around the day label | A 3 px primary underline under the today tick, switchable with `showTodayMarker` | y - owner decision 2: the display is controlled by an input and the date must stay readable |
| Group rows with caret and count | The same, through the vendor groups mode fed by `GanttConfig.group`; no group row when no task declares a group | y - owner decision 3 |
| An amber diamond | The warning token mixed 75% with contrast-black (`#bf7b18`), because the raw amber is 1.98:1 on white | y - owner decision 4 |

## Sources

- Owner task request and its five answers, 2026-12-16 - the visual target and the settled decisions (`REPORT.md`, "## Decision") - settles S1-S6.
- `src/gen-ui/components/genui-gantt/` (`genui-gantt.component.html`, `.scss`, `theme.ts`) - reference analog, the look the owner prefers - settles row rhythm, bar track/fill, duration tag, now dot, diamond and group rows.
- `node_modules/@worktile/gantt` 21 (`types/worktile-gantt.d.ts`, `styles/variables.scss`, `fesm2022/worktile-gantt.mjs` templates) - the feasibility table's API source - settles what is reachable without a fork.
- `workdocs/ai/specs/.history/entry-component-contract-port-genui-gantt-schedule/` - the gate/checks shape this spec copies.

## Feasibility table

API source: `node_modules/@worktile/gantt/types/worktile-gantt.d.ts` (`GanttStyleOptions`, `GanttItem`, `GanttGroup`, `GanttViewType`, `GanttViewOptions`, `GanttUpper` inputs including `groups`, `NgxGanttBarComponent`) and its compiled templates in `fesm2022/worktile-gantt.mjs`. Verdicts: **achievable** = an exposed option/CSS hook already exists; **template-only** = reachable, but needs our own template, helper or an additive surface; **unreachable** = needs a vendor fork.

| Visual element (owner's target) | `@worktile/gantt` surface | Verdict | Where |
| --- | --- | --- | --- |
| Fixed Task column | `ngx-gantt-table [width]`, `ngx-gantt-column [name]` | achievable | `gantt.component.html` (exists) |
| Day axis header band | `gantt-calendar-header` SVG (`.primary-text`, `.secondary-text`, `.header-line`), `GanttStyleOptions.headerHeight` | achievable | `gantt-theme.scss`, `.scss` |
| Today pill on the axis | `.today-rect` span inside `.gantt-calendar-today-overlay`, day view only, JS-positioned, no visibility input | template-only (limited: overlay paints above the tick text; the wrapper adds the input) | `.ts`, `.html`, `.scss`, AC 3-4 |
| Today marker visibility control | none in the vendor; owned by the wrapper (`showTodayMarker` + root class) | template-only | `.ts`, `.html`, `.scss`, AC 4 |
| Thin now line | `.today-line` span inside `gantt-calendar-grid`, `showTodayLine` input | achievable | `.scss`, AC 5 |
| Dot at the top of the now line | no element; the span accepts a pseudo-element | achievable | `.scss` `::before`, AC 5 |
| ~32 px rows | `GanttStyleOptions.rowHeight` (and CSS var) - the vendor positions bars with `styles().rowHeight` | achievable (both places) | factory + `gantt-theme.scss`, AC 1-2 |
| Group rows: caret + count + raised background | `GanttGroup`, `[groups]` (`originGroups`), `#group` / `#groupHeader` templates, `.gantt-table-group-title` | template-only (additive `GanttConfig.group`, door 2-3) | `.ts`, `.html`, `.scss`, AC 20-23 |
| Coloured dot in the side row | `#cell` template context (`item`), `GanttItem.color` | template-only | `.html`, `gantt.utils.ts`, AC 8 |
| Semibold task name | `#cell` template | achievable | `.html` slot class, AC 8 |
| Muted date range on the right | `#cell` template + Intl formatting | template-only | `.html`, `gantt.utils.ts`, AC 9 |
| Bar radius ~6 px | `.gantt-bar-content { border-radius }` (vendor 4 px) | achievable | `gantt.component.scss`, AC 11 |
| Tinted track | `.gantt-bar-content` background, inline from vendor | achievable (`!important`, already used) | `.scss` / `gantt-theme.scss`, AC 11 |
| Solid primary progress fill | `.gantt-bar-content-progress` (absolutely positioned, inline width) | achievable (`!important`) | `.scss`, AC 12 |
| Duration tag right of the bar (`2 d · 55%`) | our bar template content; the vendor bar is the date width | template-only | `.html` + `gantt.utils.ts`, AC 13 |
| Amber diamond milestone | `barMilestoneDiamond` slot + `.dcf-gantt-bar-milestone` overrides | achievable (contrast-mixed) | `theme.ts`, AC 14 |
| Milestone date next to the diamond | bar template | template-only | `.html`, AC 13-14 |
| Time-of-day axis (`22:00–24:00`) | `GanttViewType.hour` registered, hourly `unitTicks`, `tickFormats.unit` | template-only (door 1) | mapping + toolbar + locale, AC 17 |
| `1h 30m · 30%` left of the bar | bar template + a root view class | template-only | `.html`, `.scss`, `gantt.utils.ts`, AC 18 |
| Discreet horizontal scrollbar | `.gantt-scrollbar`, `.gantt-main-scrollbar` (the only x-scroller) | achievable | `.scss`, AC 7 |
| Same structure light and dark | palette variables + `.dark` / `.dcf-palette-dark` blocks | achievable | `gantt-theme.scss`, AC 3-21 |
| Weekend band tint | `tick.rect.background` (not set by the day view), `viewOptions.holiday` | unreachable without a product rule | out of scope |

Summary: 22 elements - 11 achievable, 10 template-only (2 behind doors 1-3), 1 unreachable.
