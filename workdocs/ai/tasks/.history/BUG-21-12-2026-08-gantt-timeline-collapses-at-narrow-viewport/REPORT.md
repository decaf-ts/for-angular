# REPORT — BUG-21-12-2026-08 Gantt timeline collapses at narrow viewports

**Base commit:** `ab92b09cb247d495da33d5b913fa6a93c529f380` (branch `DECAF-26_control-size-tokens`).
Commits: `429450c9` (`test(gantt): reproduce the narrow-viewport side-table collapse`), `2a9ff216`
(`fix(gantt): collapse the side table at narrow viewports`).

## Playbook: small-fix

Route: bug (source artifact `workdocs/ai/artifacts/BUG-21-12-2026-08-gantt-timeline-collapses-at-narrow-viewport.md`, never duplicated). Cause evident in code and confirmed at runtime; one mechanism; 4 changed files (limit 4); no public API, schema or dependency change; cheap proof exists (scoped spec + browser probe).

## Decision

Fix at the component stylesheet boundary: below the `sm` breakpoint (`$dcf-media-sm: 640px`,
`src/assets/theme/breakpoints.scss:14`) hide the vendor side-table pieces (`.gantt-side`,
`.gantt-table-header`, `.gantt-table-scrollbar`) and re-anchor the inline-positioned drag backdrop
(`.gantt-drag-backdrop { left: 0 !important }`) so `.gantt-container` (`flex: 1`) gives the
timeline the full canvas width and `.gantt-main-scrollbar` stays the only horizontal scroller.
That is the narrowest layer: `gantt.component.scss` already styles the vendor-created timeline
elements, the component already treats `max-[640px]` as its narrow breakpoint (`theme.ts:452,472`),
and the visible result matches the closest analog, `harness-shell` hiding its side regions below
768 px (`src/harness-ui/shell/harness-shell/theme.ts:84-90`, spec `:222-226`).

Fix proposals: the one allowed subagent wrote `evidence/PROPOSALS.md` (P1 minimal/local, P2
effective `sideWidth` derived from `NgxMediaService.resizeSignal`, P3 container-measured compact
layout). Judged against right boundary, blast radius, testability and smallest diff: P1 wins
because P2 still needs the same hide rule (the vendor recomputes `tableWidth` only on a column
change, so a runtime width swap leaves stale side widths) and P3 adds a `ResizeObserver` lifecycle,
SSR fallback and stub work beyond the reported viewport bug. `PROPOSALS.md` judged P1's viewport
limitation honestly; that limitation is documented in the README and the flag below.

Layer proof: the vendor mounts bars lazily with `@defer (on viewport)` from track x = 280 px
(`node_modules/@worktile/gantt/fesm2022/worktile-gantt.mjs` main template); hiding the side table
at 390 px moves `.gantt-main-container` from 27 px to 308 px and mounts the first bar.

DECISION FLAGGED FOR REVIEW: P1 (hide the vendor side table at or below the 640 px `sm`
breakpoint, full-width timeline) vs P2/P3 (component-state effective `sideWidth` / container-measured
compact layout) — smallest change at the component stylesheet boundary, same visible narrow result,
no TS/lifecycle/API risk; owner must confirm the UX trade-off: below 640 px the Task/Progress side
table is not shown (task titles remain in bars, tooltips and the detail panel; the breakpoint
follows the gantt toolbar/canvas and `$dcf-media-sm`, so 641–671 px viewports keep the side table
and mount the first bar only after a small horizontal scroll).

## Files to change

- src/gantt/components/gantt/gantt.component.scss
- src/gantt/components/gantt/gantt.component.ts
- src/gantt/components/gantt/gantt.component.spec.ts
- src/gantt/components/gantt/README.md

## Complexity

3/10 — one stylesheet media rule plus a spec assertion, a JSDoc/README update; no public API,
theme slot, template or dependency change; desktop (>= 641 px) layout untouched; viewport-only
breakpoint leaves narrow in-page containers and the 641–671 px band as known limits.

## Regression test

required: the new `gantt.component.spec.ts` case `hides the vendor side table below the sm
breakpoint so the timeline keeps the canvas width` asserts the breakpoints import, the `@media
(max-width: $dcf-media-sm)` rule hiding `.gantt-side`, `.gantt-table-header`, `.gantt-table-scrollbar`
and the `.gantt-drag-backdrop` left reset (guards the narrow-collapse rule; jsdom cannot prove
layout). Real geometry is guarded by `evidence/REPRO.md` and `evidence/narrow-probe.cjs` at 390 px
and 1280 px.

## Baseline gates (at `ab92b09c`, before the task)

- `npm run test:fast -- --include='gantt/**/*.spec.ts'` — 4 files, 90 tests passed
  (`evidence/baseline-test-gantt.log`).
- `npm run test:fast -- --include='../tests/gantt/**/*.spec.ts'` — 3 files, 48 tests passed
  (`evidence/baseline-test-gantt-functional.log`).
- `npm run test:app -- --include='app/handlers/GanttHandler.spec.ts' ...` — 67 files, 385 tests
  passed (`evidence/baseline-test-gantt-app.log`; the script ran the full app set).
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
  — exit 0 (`evidence/baseline-typecheck-{spec,lib}.log`).
- `rtk proxy npm run lint` — all files pass (`evidence/baseline-lint.log`).
- `node workdocs/ai/specs/features/gantt-visual-alignment/check-gantt-visual-alignment-contract.mjs --contract`
  — exits 1 with only the 8 pre-existing renamed-output failures tracked by
  `TICKET-21-12-2026-05`; metrics, markers, slots, palette and contrast green
  (`evidence/baseline-contract-gate.log`).

## Reproduction and cause

`evidence/REPRO.md`: at 390×844 (light/dark) `.dcf-gantt-canvas` 310 px, `.gantt-side` 281 px
(inline `width: 281px`; Task column 184 px + Progress 97 px), `.gantt-main-container` clientWidth
27 px with scrollWidth 1680 px, 5 side rows, `.gantt-bar` count 0, no console errors; identical in
two runs. 1280 px reference: side 281 px, timeline 803 px, 3 bars mounted. 768 px: timeline 375 px,
1 bar. Cause: fixed `sideWidth` default 280 px (`gantt.component.ts:306`) plus the vendor's fixed
columns leave the flex timeline the remainder; the first bar sits at 280 px of the track and the
vendor's viewport-deferred bars never intersect a 27 px strip.

## Resolution

Changed at the named layer (component stylesheet):

- `src/gantt/components/gantt/gantt.component.scss`: added `@use "../../../assets/theme/breakpoints" as *;`
  and the `@media (max-width: $dcf-media-sm)` block hiding `.gantt-side`, `.gantt-table-header`,
  `.gantt-table-scrollbar` and re-anchoring `.gantt-drag-backdrop` with `left: 0 !important`.
- `src/gantt/components/gantt/gantt.component.ts`: updated the `sideWidth` JSDoc summary to state
  the at-or-below-640 px behavior (documentation comment only; no code change).
- `src/gantt/components/gantt/README.md`: documented the narrow layout under Inputs and the
  responsive accessibility sentence.
- `src/gantt/components/gantt/gantt.component.spec.ts`: added the regression test (committed alone
  first as `429450c9`).

Proof, before (red test commit `429450c9`; `evidence/red-test-gantt.log`):

```text
FAIL src/gantt/components/gantt/gantt.component.spec.ts > DcfGanttComponent > hides the vendor side table below the sm breakpoint so the timeline keeps the canvas width
AssertionError: expected '@use "@worktile/gantt/styles/index";\…' to match /@use ["']\.\.\/\.\.\/\.\.\/asset…/\.\.\
Test Files  1 failed | 3 passed (4)
Tests  1 failed | 90 passed (91)
```

Proof, after fix (`2a9ff216`; `evidence/green-test-gantt.log`):

```text
src/gantt/components/gantt/gantt.component.spec.ts (78 tests)
Test Files  4 passed (4)
Tests  91 passed (91)
```

Browser proof on the live dev server (8110, owner-run, reused; `evidence/narrow-probe.cjs after`):

- 390×844 light/dark: side 0×0 (display none), `.gantt-main-container` clientWidth **308 px**,
  scrollWidth 1680 px, bars **1** (`discovery`), `.gantt-table-header` and `.gantt-table-scrollbar`
  display none, `.gantt-main-scrollbar` width 308 px, `documentElement` scrollWidth == clientWidth
  (390), console errors `[]`, 5 `.gantt-item` rows.
- Scrolling `.gantt-main-scrollbar` to 260 px at 390 px mounts `discovery` and `adapter` bars.
- 1280×900 and 768×900: identical to the before probe (side 281 px, timeline 803/375 px, bars 3/1),
  document scrollWidth == clientWidth.
- Keyboard walk at 390 px: bar focusable (`role=button`, `tabindex=0`), Enter sets `aria-pressed=true`
  and announces `Discovery and compatibility gate selected`; `e` opens the detail offcanvas; Escape
  closes it and returns focus to the bar.

Screenshot pairs under `evidence/` (git-ignored, never committed): `before-390-{light,dark}.png` /
`after-390-{light,dark}.png` (plus `after-390-{light,dark}-scrolled.png`), and
`before-1280-{light,dark}.png` / `after-1280-{light,dark}.png`,
`before-768-{light,dark}.png` / `after-768-{light,dark}.png`. The dark shots were checked dark.

Post-fix gates:

- `npm run test:fast -- --include='../tests/gantt/**/*.spec.ts'` — 3 files, 48 tests passed.
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
  — exit 0.
- `rtk proxy npm run lint` — all files pass linting.
- Contract gate `--contract` — same 8 pre-existing `output ... removed` failures
  (`TICKET-21-12-2026-05`), no new failure; palette/metrics/slots green.

Frontend report:

- Reference Map: target `src/gantt/components/gantt/gantt.component.scss:14-31`; analog
  `src/harness-ui/shell/harness-shell/theme.ts:84-90` (hides side regions below 768 px) plus the
  gantt's own narrow slots `src/gantt/components/gantt/theme.ts:452,472` and token
  `src/assets/theme/breakpoints.scss:14`; no kit primitive change; tokens inherited: `$dcf-media-sm`
  and the existing `--gantt-color-*` palette; no new theme slot, class hook, locale key or markup.
- Deviations from the analog: the shell uses Tailwind `max-[769px]:hidden` on theme slots; the gantt
  side table is vendor DOM outside Angular theme slots, so the same intent uses a component
  stylesheet media query with the repo breakpoint token (640 px, matching the gantt toolbar/canvas).
- Quality checklist: decoration — verified no additions; states — verified loading/error/empty and
  wide layout untouched (existing specs + probe); accessibility — verified bar role/name/focus/
  keyboard/live region at 390 px and side table removed from layout, full axe scan not checked
  (no markup/ARIA change); visual — BEFORE/AFTER pairs saved under `evidence/` (wide and 390, light
  and dark), dark confirmed; gaps — ANALOG is a generic shell side-panel hide, not a Gantt side
  table, and there is no side-list toggle at narrow (flagged decision).

Deviations: the `sideWidth` JSDoc in `gantt.component.ts` was updated in the same fix commit (within
the 4-file limit); the browser probe script was extended with document scroll measurements (evidence
only, git-ignored).

## Tokens

- planner: input 1589654, output 137579, cache read 30977500, cache write 0, cost_usd - (session-usage.py)
- implementer: n/a (small-fix: the planner fixed it in this run)
