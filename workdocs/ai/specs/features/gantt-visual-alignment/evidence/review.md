# Review evidence - gantt visual alignment

Reviewed head: `1741fd6c` (six slices). Base: `91104647` (`27e1724d^`). `b19fb33e`
(charts delivery) sits inside the range and is not this task's work. During the review another
delivery moved HEAD to `af589811` and then `4e769b1f` and edited `src/gen-ui/**`; those changes are
not reviewed here.

## Gates at the reviewed head

| Command | Result |
| --- | --- |
| `npm run test:fast -- --include='gantt/**/*.spec.ts'` | exit 0 - `Test Files 4 passed (4)` / `Tests 88 passed (88)` (component 75, utils 8, mapping 3, locale 2) |
| `rtk proxy npm run lint` | exit 0 - `All files pass linting.` |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 - `TypeScript: No errors found` |
| `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 - `TypeScript: No errors found` |
| `node .../check-gantt-visual-alignment-contract.mjs` | exit 0 - `spec artifacts present, state green` |
| `node .../check-gantt-visual-alignment-contract.mjs --contract` | exit 0 - `metrics, markers, slots, hour scale, locales, palette and contrast green, contract green` |
| `npm run build:lib` | exit 0 (new export `GanttGroupTemplateContext`) |
| `npm run storybook:build` | exit 0 after restoring `src/assets/core.css` to HEAD - `Storybook build completed successfully`. Before the restore it failed four times with `Vite Build failed` / `Failed to build the preview` and no error text; see the out-of-scope bug below |
| `npx sass --no-source-map src/assets/core.css` at HEAD | exit 0; HEAD hash `132d603d`, no `background-color:#...` |

## Live measurements (Storybook dev server on 127.0.0.1:6006, restarted after `ERR_NETWORK_CHANGED`)

- Day scale, 1280 px: `.gantt-item` 32 px (3 rows), `.gantt-bar` 22 px, bar top minus row top = 4 px,
  `.gantt-bar-content` radius 6 px; `documentElement.scrollWidth === clientWidth` (1280).
- Side rows: dot 8 px `rgb(91,46,204)`, title weight 600, range `Oct 5 – Oct 9`.
- Bar tags: `5 d · 100%`, `9 d · 65%`, `10 d · 40%`, `7 d · 20%`.
- Today marker (Date mocked to 2026-10-15): `.today-rect` 35x3 px, radius 999 px, top 33 px in the
  36 px band, `rgb(91,46,204)`; today tick text `15` fill gray-900. `showTodayMarker=false`, day
  view: root `dcf-gantt-today-marker-off`, `.today-rect` `display: none`, tick `15` still rendered.
- Now line 1 px (vendor `scaleX(0.5)`), primary; `::before` 6x6 px, radius 999 px, 2 px ring.
- Hour scale: root `dcf-gantt-view-hour`, six `[data-gantt-view]` buttons with `aria-pressed` on
  hour, hourly ticks `00:00`, `01:00`, ...; tags `1h 30m · 30%`, `2h 0m · 55%`, milestone date
  `Oct 13`, weekend task tag `2h 0m · 10%` with `data-side="left"`; bars 22 px, offset 4 px.
- Groups story: side rows `Delivery 4`, `Release 2` with the vendor caret, no nested interactive
  element; `.gantt-group` timeline rows show title + count but no caret; title contrast 15.44:1; one
  click collapses (`expanded` removed, items drop to the other group's 2).
- Milestone diamond: 12 px box rotated 45 deg (bbox ~17 px), radius 2 px, `color(srgb 0.75 0.48 0.09)`.
- 390 px, light and dark: `scrollWidth === clientWidth` (390, body 390), rows 32 px, bars 22 px; the
  fixed 280 px side table truncates the title and clips the range by 2 px (documented limitation).

## Findings

P1 - bar title contrast. `src/gantt/components/gantt/theme.ts` `barLabel` (dark chip removed).
Day scale, 1280, light: label 12 px / 500, color `rgb(16,24,40)`, progress fill `rgb(91,46,204)`,
fill width 173/175 px (98.9 %): contrast 2.29:1. Dark mode: label `rgb(255,255,255)` on fill
`rgb(140,109,219)`: 3.94:1. Base used `bg-[rgba(15,23,42,0.28)] text-white` (>4.5:1). WCAG 2.2 AA
floor for 12 px text is 4.5:1.

P2 - no committed story renders the today marker. Day scale (and every other story) has
`overlay.style.display === 'none'` and no `.gantt-calendar-header text.today` because the fixtures
are Oct 2026; AC 26's dark-mode entry "covering the today marker on" and the REPORT's live C3 row
(35x3 px, tick `16`) are only reproducible with the clock mocked.

P2 - `src/gantt/components/gantt/gantt.utils.ts:220-232` - `ganttDurationParts` documents `start`
and `end` but not `scale`.

P2 - AC 20 "vendor caret ... in the side table and in the timeline": live group story renders the
caret only in `.gantt-table-group`; `.gantt-group` timeline rows have title + count only.

## Out-of-scope bug (orchestrator must open a BUG)

`npm run build:lib` (prebuild -> `build:lib-css`) regenerates the committed `src/assets/core.css`
with `.bg-\[\#\.\.\.\]{background-color:#...}`, invalid CSS: `npx sass src/assets/core.css` then exits
65 (`Expected identifier`), and `npm run storybook:build` fails with no error text until the file is
restored. Cause is the comment literal `bg-[#...]` in `src/lib/tailwind.lib.css:18`, scanned by
Tailwind as a candidate. Exists at base; no active owner ticket found. The implementer's restore of
`core.css` to HEAD was correct and necessary.

## Commit hygiene

Six commits, own paths only (`src/gantt/**`, `src/stories/gantt/**`, `src/lib/i18n/data/{en,pt}.json`,
`src/app/pages/gantt/gantt.page.ts`, this spec folder). Titles `DECAF-26 <type>(scope): ...`, body
with `Spec: ..., slice N of 6` and `Status: in progress|in review`, no attribution lines.
Uncommitted: this file and `workdocs/ai/specs/features/charts-echarts-preset-unification/evidence/review.md`
(other delivery).

## Tokens

Reviewer: not available (harness exposes no per-run counters).
