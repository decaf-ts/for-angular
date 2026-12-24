---
author: claude/opus-5.6
session: cb063c12-582b-4d62-ae5f-020f42692857
date: 2026-12-24
---

# Gantt: height by rows, honest read-only help and `theme` input

## Context

Found on 2026-12-24 while writing the spec
`workdocs/ai/specs/features/harness-gen-ui-plugin-migration/plan.md`: the Gen UI of the harness will draw its Gantt
with `ngx-decaf-gantt`, read-only and inside a conversation. The owner decided that what is missing is done here, so
the component stays in one place and the harness needs no override of its internal classes.

## What is missing

1. **Height.** `ganttTheme.canvas` (`src/gantt/components/gantt/theme.ts:471`) fixes `h-[32rem]`, `min-h-[20rem]` and
   `max-[640px]:h-96`. Three tasks leave more than half of the 512 px empty. `height: auto` from outside does not
   work: tried on 2026-12-24, the vendor canvas collapses to its header and no row shows.
2. **Read-only help.** The visible help always says `E edits`, `Alt+Arrow moves`, `Alt+Shift+Arrow resizes` and
   `[ or ] changes progress`, and every bar carries the same `aria-keyshortcuts` (`gantt.component.ts:1356`), also
   with `readonly`, where moves and progress changes are refused. A keyboard or screen reader user is told about
   actions that do not work. This is a defect of today, not only of the new use.
3. **`theme` input.** `theme` is a getter that returns `ganttTheme` (`gantt.component.ts:466`), so a consumer cannot
   change a slot. The library contract is `theme = input<Partial<IGanttTheme>>()` merged by `mergeTheme`.

## Scope

- A new input, for example `autoHeight` (default `false`). When `true` the canvas is as tall as its content:
  header (36 px) plus 32 px for each visible row, group rows included, plus the horizontal scrollbar when there is
  one, with a maximum (default 512 px, 384 px at or below 640 px) and vertical scroll above it.
- Help text and `aria-keyshortcuts` that match what is allowed: editable, read-only and disabled. New keys in `en`
  and `pt`. A non-empty `keyboardHelp` still wins.
- An input to keep the help only for assistive technology, for example `showHelp` (default `true`). When `false` the
  paragraph uses the `srOnly` slot and stays the target of `aria-describedby`.
- `theme` input merged into `resolvedTheme()`, read by the template.

Out of scope: any change of the look or of the defaults for who uses the Gantt today.

## What must not regress

Defaults keep today's behaviour, so the page of the demo app, the stories and the current specs render as they do now.

| Risk | What to keep |
| --- | --- |
| Help hidden from who sees and uses the keyboard | visible by default; hiding is the choice of the consumer, and the text stays linked by `aria-describedby` |
| Last row behind the horizontal scrollbar | its height enters the calculation; the last bar is reachable and its focus ring is not cut |
| Collapsing a group | the height follows the visible rows and the focus stays on the group toggle; no announcement is added |
| Focus outside the visible part, when there is a maximum | moving to a bar with Tab scrolls it into view |
| Tooltip or focus ring cut by `overflow-hidden` on a short canvas | checked with one row; a minimum height is kept if needed |
| Loading, error and empty states | they do not use the canvas and keep their own height |
| Small screens (at or below 640 px the side table is hidden, BUG-21-12-2026-08) | the timeline still fills the canvas and the task title stays in the bar |
| Read-only still has to be useful | `Tab` reaches the bars, `Enter` and `Space` select, `E` opens the detail in read mode, `Escape` closes it and focus returns to the bar |
| Contrast, forced colours and reduced motion | slots unchanged when no `theme` is given |
| `theme` from getter to input | the default classes stay equal; search for who reads `component.theme.<slot>` before the change |

## Where to start

- `src/gantt/components/gantt/`: `gantt.component.ts` (metrics 36/32/22 in the vendor configuration, line 193;
  `handleKeydown`, line 764), `gantt.component.html` (canvas and help), `theme.ts`, `gantt.component.scss`, `README.md`
  ("Keyboard and accessibility").
- Translations: `component.gantt.keyboard_help`, `src/lib/i18n/data/en.json:762` and `pt.json:762`.
- Skills: `decaf-angular-component`, `decaf-angular-styling`, `decaf-angular-storybook`, `decaf-angular-testing`.

## Acceptance

- With no new input set, the rendered classes and the help text of an editable Gantt equal those of today.
- `autoHeight`: 3 tasks in 2 groups give 5 rows plus the header; collapsing one group removes its rows; 40 tasks stop at
  the maximum and scroll.
- Read-only: neither the help nor `aria-keyshortcuts` names moving, resizing or changing progress.
- `showHelp` false: the help is not on screen and `aria-describedby` still resolves to it.
- `theme` with one slot changes that slot only.
- Specs for each point, axe with no serious or critical finding in light and dark, `src/gantt` and `tests/gantt` specs
  green. jsdom has no layout, so the scrollbar, focus and clipping rows of the table above need the real page, looked
  at in the story by the owner.
- README and stories updated: read-only with `autoHeight`, and more tasks than the maximum.

## What it blocks

Slice S5 of the spec above. The harness needs a version of the library with this change.

## Closing

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it; in a
team-mode session the orchestrator's closing commit does it, after the reviewer approves.
