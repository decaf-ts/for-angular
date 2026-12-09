---
date: 2026-12-08
---

# TICKET-08-12-2026-01 — Calendar: no date range selection

## What was being done

A consumer application (HR portal) needs staff to book holidays by picking a start and an end date on a calendar.

## What is missing

`ngx-decaf-calendar` selects one date only: `selectedDate = model<string | null>` and `dateSelected`
(`src/calendar/components/calendar/calendar.component.ts`), with `isSelected: key === selected` in
`calendar.utils.ts` (`buildMonthGrid`). There is no way to pick or paint an interval, nor to disable days.

## What stands in its place

The consumer uses two date fields (start, end). Painting a range through `calendarEvents` markers is possible but
gives dots, not a selected interval, and no range semantics for assistive technology.

## What is blocked by its absence

Holiday booking, and any period picker (reports, filters, scheduling).

## Suggested starting point

Additive, keeping today's behaviour as the default:

- `selectionMode = input<'single' | 'range'>('single')`.
- `selectedRange = model<{ start: string; end: string | null } | null>(null)` and a `rangeSelected` output emitted
  when the end is picked. First click sets the start; the second sets the end; a click before the start restarts
  from that day; a third click starts a new range. The range may span months, so it survives month navigation.
- `buildMonthGrid` marks `isRangeStart`, `isRangeEnd`, `isInRange`; add the matching `theme.ts` slots.
- Accessibility: `aria-multiselectable` on the grid, `aria-selected` on every day in the range, keyboard selection
  with Enter/Space through the existing roving tabindex, and start/end announced in the day label.
- Optional, same change: `isDateDisabled = input<(date: string) => boolean>` (e.g. weekends), `minDate`, `maxDate`.
- Specs in `calendar.component.spec.ts` and `calendar.utils.spec.ts`, README, demo page, story.

Not covered here: a per-person timeline (rows of people by days) is a different component, and showing a count
per day would need a day content template.

## Resolution (2026-12-08)

Range mode added to the calendar. The delegated run stopped on a usage limit before committing; verified and committed
by the orchestrator, which also added hover styles to range days (the hovered end day was unreadable).
Type check, tests and lint pass; range selection checked in the demo app (light theme).
