# GenuiScheduleComponent (`ngx-decaf-genui-schedule`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The `schedule` renderer of the gen-ui entry (`src/gen-ui`, `@decaf-ts/for-angular/gen-ui`).
It draws a validated `GenuiSchedule` node as a week board (one column per row, the
default) or as a shared-clock timeline, packing overlapping events into tracks and
choosing clock ticks that do not collide. The component takes its class hooks from
`genuiScheduleTheme` (`theme.ts`), implements `IDecafComponent`, carries `@Dynamic()`
and follows the media service's dark palette; its stylesheet compiles the entry's
`_genui-palette.scss` dark mixin.

## Consumer API

```html
<ngx-decaf-genui-schedule [node]="node" [state]="state" />
```

| Member | Default | Contract |
| --- | --- | --- |
| `node` | required | Input `GenuiNode` narrowed to `GenuiSchedule`. |
| `state` | required | Input `GenuiBlockState`; event actions fire through `state.fire(action, payload)`. |
| `openEvent` | `null` | Public signal; key (`row:event`) of the expanded detail. |
| `hoveredEvent` | `null` | Public signal; key of the hovered event. |
| `schedule` | Computed | The node narrowed to `GenuiSchedule`. |
| `timeline` | Computed | Whether `view: "timeline"` is active. |
| `axis` | Computed | Clock bounds, span, ticks and interior guides. |
| `rows` | Computed | Rows with events positioned into non-overlapping tracks. |
| `columns` | Computed | Grid template columns matching each row's track count. |
| `isEmpty` | Computed | Whether there are no rows to draw. |
| `t(key, params?)` | - | Localizes a gen-ui chrome key. |
| `at`, `tickLabel` | - | Axis percentage and clock label helpers used by the template. |
| `eventColor`, `eventKey`, `startPct`, `lengthPct`, `trackStart`, `trackWidth`, `showLabel`, `eventName` | - | Per-event geometry, validated colour and accessible name helpers. |
| `isOpen`, `isHovered`, `activate`, `hover`, `clearHover` | - | Event interaction helpers. |
| `className` | `''` | Caller classes appended to the root slot. |
| `uid` | `dcf-genui-schedule-<generated>` | `IDecafComponent` instance id. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |
| `elementClass` | Computed | Root slot plus caller classes. |

## Week board, timeline and track packing

- Week mode draws one board column per row plus a sticky axis column; each grouped
  row is one column holding its events, and a bare row is a single-event column.
- Timeline mode draws every row as a lane on one shared clock, with a left heading
  column and the events positioned horizontally.
- `positionEvents` sorts events by start then by longest-first, assigns the first
  free track and gives every event in the cluster the cluster's track count, so
  overlapping events never collide. `columns` sizes each column from that count.

## Action versus detail

An event with an `action` fires
`state.fire(action, { type: 'schedule', label, start, end, group? })` and clears the
open detail. An event without an action toggles its tooltip (`role="tooltip"`) and
binds `aria-expanded`; events with an action do not bind `aria-expanded`.

## Limits and i18n

- Rows are sliced to `GENUI_LIMITS.maxScheduleRows` and group items to
  `GENUI_LIMITS.maxScheduleItemsPerGroup`; an oversized payload is clamped, never
  rejected.
- Model-supplied `color` values pass `safeScheduleColor`; an invalid value produces
  no `--event-color` and the default tone paints the event.
- Every visible string resolves through the existing `block.schedule.*` keys
  (`block.schedule`, `block.schedule.time`, `block.schedule.empty`). No new key.

## Class and data hook contract (do not regress)

| Slot (`theme.ts`) | Hook | Element |
| --- | --- | --- |
| `root` | `genui-schedule` | Figure root, joined with `className`. |
| `title` | `genui-schedule__title` | Optional figcaption. |
| `empty` | `genui-schedule__empty` | Empty-state paragraph. |
| `shell` / `viewport` / `board` | `genui-schedule__shell` / `__viewport` / `__board` | Scroll shell, region and grid board. |
| `axis` / `ruler` / `tick` / `guide` | `genui-schedule__axis` / `__ruler` / `__tick` / `__guide` | Clock axis, tick labels and guides. |
| `row` / `heading` / `track` | `genui-schedule__row` / `__heading` / `__track` | Row, heading and event track. |
| `event` | `genui-schedule__event` | Event control, `data-genui-schedule-event`. |
| `tooltip` | `genui-schedule__tooltip` | Detail popover. |

The figure carries `data-genui-schedule` and `data-view` (`week`/`timeline`); tracks
carry `data-genui-schedule-track`; event controls carry `data-tone` and the
`--start`/`--length`/`--track*`/`--event-color` custom properties.

## Visual contract

- The shell is one neutral surface with a hairline edge; the column heads and the ruler
  are a 3% surface step, and the two hairline strengths are `--genui-schedule-grid-line`
  (guides, 6%) and `--genui-schedule-row-line` (separators, 9%).
- An event's tone shows up **once**, as its 2px leading `border-inline-start`; the fill
  stays an 8% tint of the same tone over the surface (`--dsl-g-tint` overrides the lot).
  A model `color` replaces that tone. No third colour signal (no outline + bar + fill).
- The week body is `--minutes * 4rem/hour` (`--minutes` is bound from `axis().span`), so
  a 4-hour timetable is 16rem tall instead of being stretched over a fixed 24-hour scale.
- Event text degrades by container size: hint at 50px, time at 35px, meta at 6rem wide,
  all text at 21px tall or 3.5rem wide. A block too small for its own text stays a plain
  tonal block; the `aria-label` and the tooltip still carry the detail.
- Weights stop at 500; clock values use `font-variant-numeric: tabular-nums`.

## Gotchas

- **Never rename the published class hooks or the data attributes.** The component
  spec, the palette spec and consumers select on `genui-schedule*` /
  `data-genui-schedule*` verbatim.
- **Colors live in the stylesheet, not in `theme.ts`.** The slot values are hook class
  names; the `.scss` resolves colors through `--dsl-g-*` → `--dsw-alias-*` →
  `--decaf-*` → `--dcf-color-*` and compiles `_genui-palette.scss`. A literal hex is a
  palette violation.
- **The clock axis must be a clock axis.** Schedule events use `HH:mm` values; a date
  range belongs to the gantt renderer. `24:00` is accepted only as an end bound.
- **No `ChangeDetectionStrategy` is added** (program policy); the component relies on
  signal reads in the template.

## Spec

```bash
npm run test:fast -- --include='**/genui-schedule*.spec.ts' --include='**/genui-palette.spec.ts'
```

`genui-schedule.component.spec.ts` proves the week board and timeline geometry, the
action payload and the actionless tooltip, the colour allowlist and fallback, the row
and item limits, the empty state, the block dispatch, every theme slot through the
DOM, the `IDecafComponent` surface and the dark palette reaction.
