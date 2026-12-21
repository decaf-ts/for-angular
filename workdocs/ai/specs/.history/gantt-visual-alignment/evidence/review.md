# Review evidence - gantt visual alignment

Round 1: head `1741fd6c`, base `91104647` (`27e1724d^`). Round 2: fix `6af44f20` on top.
Intervening `gen-ui`/`assets` commits (`2cfc1c3e`..`2b7e3d81`) are other deliveries.

## Round 2 gates at `6af44f20`

| Command | Result |
| --- | --- |
| `npm run test:fast -- --include='gantt/**/*.spec.ts' --include='stories/gantt/**/*.spec.ts'` | exit 0 - 5 files, `Tests 90 passed (90)` (component 75, utils 8, mapping 3, locale 2, story range 2) |
| `rtk proxy npm run lint` | exit 0 - `All files pass linting.` |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 |
| `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 |
| `node .../check-gantt-visual-alignment-contract.mjs` | exit 0 - `spec artifacts present, state green` |
| `node .../check-gantt-visual-alignment-contract.mjs --contract` | exit 0 - `... palette and contrast green, contract green` |

## Round 2 live checks (Storybook 127.0.0.1:6006, own browser context)

- Scrim (`gantt-theme.scss` `.dcf-gantt-bar-label`): `background: color(srgb .976 .981 .986 / .9)`,
  radius 3 px, padding `0 4px`, z-index 1. Light ink `rgb(16,24,40)`: over the 0.99-progress fill
  `#5b2ecc` composited `rgb(233,230,246)` -> 14.4:1 (measured 12.36 with a double-alpha canvas),
  over the 16 % track -> 16.2:1. Dark ink white: over fill `rgb(26,31,57)` -> 15.81:1, over track
  -> 17.66:1. Every default label (0.2/0.4/0.65/0.99 fill) carries the scrim.
- Anchored `Day scale` story without clock mocking: `.today-rect` 35x3 px primary, tick `16`,
  header 36 px. `barCount 0` - the anchored range 2026-12-09..2026-12-30 excludes the Oct fixtures,
  so the day-scale story renders no task bars (Default still has 4 labels).
- Caret: `.gantt-group [data-gantt-group-caret]` exists, `aria-hidden="true"`,
  `data-expanded` true -> false and `rotate-90` toggles on one click on the side-table title;
  caret `border-left-color` currentColor.
- Rows 32 px, bars 22 px, no page overflow at 1280 light and dark.

## Round 2 findings

- P2 - `src/assets/core.css` (committed at `6af44f20`) lacks every caret utility: `.size-0{`,
  `.border-y-transparent{`, `.border-l-\[5px\]{`, `.border-y-\[4px\]{`,
  `[border-left-color\:currentColor]` all absent (node substring check); the Storybook preview CSS
  `dist/storybook/for-angular/assets/iframe-*.css` has all five. Consumers importing the shipped
  utilities get a malformed caret. Fix: run `npm run build:lib-css` and commit `core.css`.
- P2 - `src/stories/gantt/gantt.stories.ts:249` - `Day scale` args range (today +/- weeks) excludes
  the Oct task fixtures: live `barCount 0`, the day story is now a marker-only demo. Fix: anchor the
  story items to the same range (or span both).
- P2 - `src/stories/gantt/gantt-story-range.spec.ts:1` - imports only `./gantt-story-range`
  (`grep -n 'DayScale|gantt.stories'` -> no match), so it stays green if `DayScale.args` stops using
  `TODAY_ANCHORED_DAY_ARGS`. The anchor math is proven, the binding is not.
- Round 1 P1 (bar title contrast) closed; `@param scale` documented; caret now present in the
  timeline group row; today marker renders in the committed story.
- Round 1 out-of-scope: `npm run build:lib` regenerating `core.css` with `background-color:#...`
  was addressed by another delivery (`2cfc1c3e`); no action here.

## Round 1 gates at `1741fd6c` (kept for the record)

scoped gantt suite 4 files / 88 tests, lint, both tsc, gate state + `--contract`, `build:lib` green;
`storybook:build` green after restoring `core.css` to HEAD.

## Commit hygiene

`6af44f20` touches only `src/gantt/**`, `src/stories/gantt/**` and this spec folder; title
`DECAF-26 fix(gantt): ...`, body `Spec: gantt-visual-alignment, review round 1` + `Status: in review`,
no attribution lines.

## Tokens

Reviewer: not available (harness exposes no per-run counters).
