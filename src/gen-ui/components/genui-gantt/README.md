# GenuiGanttComponent (`ngx-decaf-genui-gantt`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The `gantt` renderer of the gen-ui entry (`src/gen-ui`, `@decaf-ts/for-angular/gen-ui`).
It draws a validated `GenuiGantt` node as clock (`HH:mm`), date (`YYYY-MM-DD`) or
datetime (`YYYY-MM-DD HH:mm`) bars, with progress overlays, milestones, collapsible
groups (each optionally carrying its own axis and now marker) and an optional root
"now" marker. The component takes its class hooks from `genuiGanttTheme`
(`theme.ts`), implements `IDecafComponent`, carries `@Dynamic()` and follows the
media service's dark palette; its stylesheet compiles the entry's
`_genui-palette.scss` dark mixin.

## Consumer API

```html
<ngx-decaf-genui-gantt [node]="node" [state]="state" />
```

| Member | Default | Contract |
| --- | --- | --- |
| `node` | required | Input `GenuiNode` narrowed to `GenuiGantt`. |
| `state` | required | Input `GenuiBlockState`; task actions fire through `state.fire(action, payload)`. |
| `collapsed` | `{}` | Public signal; group collapse keyed by row index. |
| `scrolled` | `false` | Public signal; whether the viewport is scrolled sideways. |
| `openTask` | `null` | Public signal; key of the expanded detail. |
| `hoveredTask` | `null` | Public signal; key of the hovered task. |
| `gantt`, `rows`, `rootAxis`, `rootNow`, `sharedAxis`, `view` | Computed | Node shape, rows, resolved axes, now position and the full template view model. |
| `t(key, params?)` | - | Localizes a gen-ui chrome key. |
| `formatAxisRange`, `startPct`, `endPct`, `lengthPct`, `timeText`, `durationText`, `fullDurationText`, `barTag`, `nearEnd`, `canFitProgressInside`, `eventColor`, `ink`, `ariaLabel`, `taskKey`, `isOpen`, `isHovered`, `activate`, `hover`, `clearHover`, `toggleGroup`, `onScroll`, `isToday`, `dayColumnStyle`, `tickStyle`, `nowStyle`, `taskStyle`, `summaryStyle`, `rowKey` | - | Axis, geometry, accessible-name, style-map and interaction helpers. |
| `className` | `''` | Caller classes appended to the root slot. |
| `uid` | `dcf-genui-gantt-<generated>` | `IDecafComponent` instance id. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |
| `elementClass` | Computed | Root slot plus caller classes. |

## Axis scales, day columns and groups

- The scale is detected per value and never mixed inside one axis. A date axis
  renders one inclusive day column per day (`dayColumns`) with weekend bands; a
  clock/datetime axis renders ruler ticks. `MAX_AXIS_TICKS` caps generation and a
  span the coarsest ladder step cannot fit degrades to a two-tick start/end axis.
- The root `axis` is optional: it is inferred from the rows, falling back to
  `00:00–24:00`. A group may carry its own `axis` and `now`/`nowLabel`; a group
  `now` is only valid together with a group `axis`.
- A group without a custom axis collapses into a summary bracket spanning its
  tasks (rendered when it has at least two tasks or when collapsed). A custom-axis
  group renders its own ruler instead and never a bracket.
- `isToday` highlights the day column holding the now marker; the root and each
  custom-axis group may render their own now dot (ruler) or now line (track).

## Milestones, progress and tooltip

- A `milestone` task renders the diamond control instead of a bar; its label side
  flips to `start` when the marker is near the right edge (`nearEnd`).
- `progress` renders `data-partial-progress` plus a `barProgress` overlay below
  100 and a `✓` tag at 100. `canFitProgressInside` moves the label inside only
  when the filled segment is wide enough.
- Hover or an actionless click opens the `role="tooltip"` popover with the task
  label, group, range, full duration, progress and hint. A task with an `action`
  fires `state.fire(action, { type: 'gantt', label, start, end, group? })` and
  clears the open detail.

## Limits, colour and ink

- Rows are sliced to `GENUI_LIMITS.maxScheduleRows` and group items to
  `GENUI_LIMITS.maxScheduleItemsPerGroup`; an oversized payload is clamped.
- Model-supplied `color` values pass `safeScheduleColor`; an invalid value
  produces no `--event-color` and the default tone paints the bar.
- `ink()` computes WCAG relative luminance over a literal hex fill and returns
  `var(--dcf-color-contrast-black)` above the `0.179` threshold or
  `var(--dcf-color-contrast-white)` below it; non-hex fills keep the stylesheet's
  `--bar-ink` default. Never reintroduce a hex ink here (palette rule).

## Class and data hook contract (do not regress)

| Slot (`theme.ts`) | Hook | Element |
| --- | --- | --- |
| `root` | `genui-gantt` | Figure root, joined with `className`. |
| `header` / `title` / `summary` / `summaryNow` | `genui-gantt__header` / `__title` / `__summary` / `__summary-now` | Figcaption, title, task-count summary and now chip. |
| `empty` | `genui-gantt__empty` | Empty-state paragraph. |
| `shell` / `viewport` / `board` | `genui-gantt__shell` / `__viewport` / `__board` | Scroll shell, region and sized board. |
| `ruler` / `tick` / `dayLabel` | `genui-gantt__ruler` / `__tick` / `__day-label` | Root and per-group rulers; the weekend modifier stays `__day-label--weekend`. |
| `group` / `groupToggle` / `groupCount` | `genui-gantt__group` / `__group-toggle` / `__group-count` | Group container, collapse button and count badge. |
| `taskRow` / `taskTime` / `track` | `genui-gantt__task-row` / `__task-time` / `__track` | Task row, time label and track (`data-genui-schedule-track`). |
| `weekend` / `guide` / `nowLine` / `nowDot` | `genui-gantt__weekend-band` / `__guide` / `__now-line` / `__now-dot` | Bands, tick guides and now markers. |
| `bar` / `barBody` / `barProgress` | `genui-gantt__bar` / `__bar-body` / `__bar-progress` | Bar control (`data-genui-schedule-event`), painted body and progress fill. |
| `milestone` / `diamond` / `summaryBracket` | `genui-gantt__milestone` / `__diamond` / `__summary-bracket` | Milestone control, diamond marker and collapsed bracket. |
| `tooltip` | `genui-gantt__tooltip` | Detail popover. |

The figure carries `data-genui-gantt`; task controls carry
`data-genui-schedule-event` and the `--start`/`--length`/`--progress`/
`--event-color`/`--bar-ink` custom properties.

## i18n keys

Every visible string resolves through the existing `block.gantt.*` keys
(`block.gantt`, `tasks`, `empty`, `duration`, `days`, `taskCount`, `progress`,
`milestone`, `now`, `toggleGroup`, `clickAction`). No new key, no raw enum.

## Gotchas

- **Never rename the published class hooks or the data attributes.** The
  component spec, the palette spec and consumers select on `genui-gantt*` /
  `data-genui-gantt` / `data-genui-schedule-*` verbatim, including the
  `data-genui-schedule-track`/`-event` hooks the gantt reuses.
- **Colors live in the stylesheet, not in `theme.ts`.** The `.scss` resolves
  colors through `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*`
  and compiles `_genui-palette.scss`; a literal hex is a palette violation.
- **Date-axis ends are inclusive.** `endPct` adds one day for the date scale, so
  a task ending on the same day as it starts still has one column of width.
- **No `ChangeDetectionStrategy` is added** (program policy).
- **The chart does not read the backend.** `node` and `state` are caller
  supplied; nothing is fetched or persisted.

## Spec

```bash
npm run test:fast -- --include='**/genui-gantt*.spec.ts' --include='**/genui-palette.spec.ts'
```

`genui-gantt.component.spec.ts` proves the clock/date/datetime axes, milestones
and progress, group collapse with the summary bracket, the custom-axis group, the
action payload, the colour allowlist and fallback, the limits, the empty state,
every theme slot through the DOM, the `IDecafComponent` surface and the dark
palette reaction.
