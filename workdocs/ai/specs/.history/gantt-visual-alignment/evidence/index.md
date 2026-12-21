# Evidence index - gantt visual alignment

Planner run at base `dccf716bb87f446097b5c774729e3aed8833882e` (2026-12-16). No screenshot is
produced or committed; evidence is the commands below with their verbatim output, plus the API
sources the feasibility table was read from.

## Baseline gates

| Command | Output | Result |
| --- | --- | --- |
| `npm run test:fast -- --include='gantt/**/*.spec.ts'` | `Test Files 4 passed (4)` · `Tests 75 passed (75)` · `Duration 7.34s`; files `gantt.utils.spec.ts` (5), `gantt-locale.spec.ts` (2), `gantt-mapping.spec.ts` (2), `gantt.component.spec.ts` (66) | green |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no output, exit 0 | green |
| `npx tsc -p tsconfig.spec.json --noEmit` | no output, exit 0 | green |
| `rtk proxy npm run lint` | `All files pass linting.` | green |
| `node workdocs/ai/specs/features/gantt-visual-alignment/check-gantt-visual-alignment-contract.mjs` | `check-gantt-visual-alignment-contract: spec artifacts present, state green` | green |
| `node workdocs/ai/specs/features/gantt-visual-alignment/check-gantt-visual-alignment-contract.mjs --contract` | 48 contract items open at revision 2 (metrics, radius, markers, today input, group mode, slots, hour scale, locale keys, one palette literal) | red by design before implementation |

Measured gotcha: a `test:fast` include that matches nothing prints `No tests found matching the
following patterns` and still exits 0. Every unit proof in `checks.md` names the pass line it
expects, so a filter that selects nothing reads as a failure, not a pass.

## API sources read for the feasibility table

- `node_modules/@worktile/gantt/types/worktile-gantt.d.ts` - `GanttStyleOptions` (headerHeight, rowHeight, barHeight, themes), `GanttItem` (color, barStyle, children), `GanttGroup`, `GanttViewType` (includes `hour`), `GanttViewOptions` (unitWidth, tickFormats, holiday), `GanttUpper` inputs (`groups`, `viewOptions`, `showTodayLine`), `NgxGanttBarComponent`.
- `node_modules/@worktile/gantt/styles/variables.scss` - the vendor palette variables the wrapper maps (`--gantt-color-*`), default row 44 px / bar 22 px, group background, today colour.
- `node_modules/@worktile/gantt/fesm2022/worktile-gantt.mjs` - compiled templates: `.today-rect` hidden unless the day view, `.today-line` inside `gantt-calendar-grid`, tick `.today`/`.weekend` classes, `#group`/`#groupHeader`/`#bar` content children, bar y `= (styles().rowHeight - styles().barHeight) / 2 - 1`, views map registering `GanttViewType.hour`.
- `node_modules/@worktile/gantt/components/calendar/calendar.scss`, `components/bar/bar.component.scss`, `components/table/gantt-table.scss`, `gantt.component.scss` - the vendor selectors the wrapper styles.

## Repository facts verified in this run

- `src/gantt/components/gantt/gantt-theme.scss:31-33` - local metrics at 44/44/24 px.
- `src/gantt/components/gantt/gantt.component.ts:168-205` - the `GANTT_GLOBAL_CONFIG` factory sets palette variables only, no metrics.
- `src/gantt/components/gantt/gantt.component.scss:13-21` - bar content radius 4 px, min 24 px.
- `src/gantt/components/gantt/gantt.component.html:123-196` - side columns, bar template, milestone diamond.
- `src/gantt/components/gantt/gantt-mapping.ts:84-115` - `VIEW_TYPES` (five scales) and the two mapping functions.
- `src/gantt/components/gantt/gantt-locale.ts:23` - the pt table already carries an `hour` tick format.
- `src/lib/i18n/data/en.json` / `pt.json` - `component.gantt` keys, nine of them preserved by the contract gate.
- `src/assets/theme/variables.scss:20-22,40-43,84-87` - primary `#5b2ecc`, warning `#ffa420`, contrast white/black.
- `src/gen-ui/components/genui-gantt/genui-gantt.component.scss:5-35,220-234,573-670` - the analog: row variables, now dot, bar and progress blocks.
- `src/stories/gantt/gantt.stories.ts`, `gantt-verification.stories.ts`, `src/app/pages/gantt/gantt.page.*` - the surfaces that show the change.

## Implementation-run evidence (2026-12-16)

The commands in `REPORT.md` "### Proofs" and "### Live measurements" were run from the final head:
scoped gantt suite (4 files, 88 tests), `rtk proxy npm run lint`, both `tsc` projects, the contract
gate in state and `--contract` mode (both green), `npm run storybook:build` and `npm run build:lib`,
plus the Storybook :6006 live measurements at 1280 px and 390 px in the light and dark palettes. No
screenshot is produced or committed (owner decision 2026-12-16).
