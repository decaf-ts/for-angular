# REPORT — BUG-21-12-2026-07 gantt bar label scrim and text contrast

**Base commit:** `90e0b4a3` (branch `DECAF-26_control-size-tokens`).

## Decision

No planner `REPORT.md` was present in the flow folder; the prompt page
(`prompts/gantt-bar-contrast-implementer.md`, `01a298df-bd39-7983-a3c6-3b356db07d8e`)
authorised the fix directly. `DECISION FLAGGED FOR REVIEW`: implemented proposal **P1**
(positioning-only, text block moved outside the painted bar) vs P2/P3 (component-owned text
lane / theme slots) — smallest diff, no public API change, contract gate untouched.

## Changes

- `src/gantt/components/gantt/gantt.component.html`: `data-side` moved from the duration span
  to `.dcf-gantt-bar-marker` so the whole text block flips together.
- `src/gantt/components/gantt/gantt.component.scss`: `.dcf-gantt-bar-marker` is absolutely
  positioned just past the bar's right edge (`left: 100%`, 12 rem lane bound), flipping to
  `right: 100%` on `data-side='left'`; duration tag flows in the marker instead of absolute
  `left: 100%`; milestone marker stays in flow so the diamond remains at the task date.
- `src/gantt/components/gantt/gantt-theme.scss`: removed the 90 % surface scrim from
  `.dcf-gantt-bar-label`; label/marker keep main ink, no background.
- `src/gantt/components/gantt/gantt.component.spec.ts`: `data-side` assertion moved to the marker.
- `src/gantt/components/gantt/README.md`: "Bars, markers and duration" updated.

## Documentation comments

No TS/TSDoc/JSDoc symbol changed; README section updated. No public symbol added.

## Validation

- `npm run test:fast -- --include='gantt/**/*.spec.ts'`: 4 files, 89 tests passed.
- `rtk proxy npm run lint`: all files pass linting.
- Contract gate `--contract`: fails only on the pre-existing `output task* removed` checks
  (tracked by `TICKET-21-12-2026-05-gantt-visual-alignment-contract-gate-fai.md`); palette,
  metrics, slots and contrast floors pass.
- Browser probe (`probe-runner.cjs after`, dev server 8110 reused), computed contrast
  worst-case, all scales, light / dark, 1280 and 768 (390 mounts 0 bars, BUG-21-12-2026-08):

| Text | Light | Dark |
| --- | --- | --- |
| title | 15.62 (canvas 16.98, weekend 15.62) | 13.93 (17.75 / 13.93) |
| duration | 9.07 (9.86 / 9.07) | 12.66 (16.13 / 12.66) |
| milestone date | 9.07 (9.86 / 9.07) | 12.66 (16.13 / 12.66) |

All backgrounds are canvas/weekend backdrop only; track and progress fill are never behind
text; progress widths unchanged (e.g. `adapter` 233/360 px).

## Tokens

- planner: not available
- implementer: not available

## Status

Commit `56a0eca6` — `DECAF-26 fix(gantt): render bar text outside the painted bar`.
BUG artifact not moved to `.history/` (not in this task's scope).
