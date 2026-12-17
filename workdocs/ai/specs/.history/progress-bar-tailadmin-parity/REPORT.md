# Progress bar — TailAdmin parity, gradient and palette inputs

**Base commit:** 014ef1d1

## Route

Spec (`spec-fast`). The owner's task page fixes the spec route and forbids `BUG-*.md`/`TICKET-*.md`.
`plan.md` and `checks.md` are in the spec-lean schema; both validators exit 0 (structure and
`--execute`, which ran the `Build:` line once at the base: both `tsc` projects, lint and
`npm run storybook:build` all green).

## Playbook: feature

New behaviour on an existing component. Implementer and reviewer steps copied from
`skt-teams/references/playbooks/feature.md` into the two prompt files.

## Reference

The owner verifies side by side with these:

- URL: `https://angular-demo.tailadmin.com/progress-bar`
- Print: `workdocs/ai/reports/tailadmin-progressbar/progress-bar.png` (git-ignored, owner-supplied)
- Captured DOM and the item-by-item comparison with the base component: `evidence/REFERENCE.md`

No screenshot is produced or committed (`POLICY.md`, 2026-12-16). The standing step the owner asked
for ("deixa o print e a url") is a `checks.md` row (C17) so any reference-driven delivery repeats it.

## Check-first (what exists / what is missing at 014ef1d1)

| Reference variant | Base component |
| --- | --- |
| Default progress bar (3 stacked bars, no label) | exists (track `h-2 rounded-full`, solid primary fill) |
| Progress bar with label outside at the right | missing (the `label` renders above the bar, no percent) |
| Progress bar with label inside the fill | missing |
| Progress bar in multiple sizes (four heights) | missing (`h-2` only) |
| Gradient fill | missing (solid fill only) |
| Value-driven colour | missing (the owner's `palette` input has no reference equivalent) |

Existing and preserved: clamping, indeterminate animation, `role="progressbar"` + min/max/now, dark
palette sync, `IDecafComponent` members, barrel export, nine baseline tests.

## Decision

Colour application follows P2 from `evidence/PROPOSALS.md` (written by the planner itself under the
playbook's subagent-entry rule): `theme.fill` splits into geometry + one colour source (palette class
/ hex inline style / gradient slot / default `bg-primary-500`), so two background utilities never
compete on one element. P1 (append the palette class next to the default) loses to compiled CSS
order; P3 (CSS custom property) adds public surface and hides the colour from the theme contract.

`DECISION FLAGGED FOR REVIEW: five sizes with default = today's h-2 vs the print's four sizes starting at h-1.5 — default must keep the current height, so `small` covers h-1.5 and `default/medium/large/xlarge` cover h-2..h-5.`

`DECISION FLAGGED FOR REVIEW: gradient stops primary-500 -> primary-700 vs the print's brand-300 -> brand-600 — the print's light end fails 4.5:1 behind the white inner label; the chosen stops keep the white 10px text at 7.77:1 or better.`

`DECISION FLAGGED FOR REVIEW: palette rules compare the rounded displayed percent vs the raw value/max ratio — the rounded number is what the label shows, so a rule never disagrees with the visible percent; a consumer using max != 100 keeps writing 0-100 thresholds.`

`DECISION FLAGGED FOR REVIEW: bar ends stay rounded-full at every size vs the print's rounded-xs default card — the current component and the print's own sizes card use rounded ends; a radius input was not requested.`

`DECISION FLAGGED FOR REVIEW: hex palette colours apply unchanged in both palettes vs inverting them in dark — one authored colour is the consumer's choice; class colours can carry dark: variants. Documented in the README.`

## Throughput

- Blocking first steps: none - the plan, checks and prompts are written; the implementer starts on a clean tree at `014ef1d1`.
- Independent workstreams: none - one component folder plus its one story file; all edits share `theme.ts`, so they run in sequence.
- Shared mutable state: `theme.ts` slots and the spec file - one implementer, no parallel edits.
- Smallest safe decomposition: one implementer for the single component; splitting template/theme/tests would serialize on the same files.

## Baseline gates (at 014ef1d1)

- `npm run test:fast -- --include='lib/components/progress/progress.component.spec.ts'` - 9/9 pass.
- `npx tsc -p tsconfig.spec.json --noEmit` - exit 0.
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` - exit 0.
- `rtk proxy npm run lint` - "All files pass linting."
- `npm run storybook:build` - green via `validate_checks.py --execute` (runs the `Build:` line once).

Full outputs in `evidence/BASELINE.md`.

## Flow folder

- `plan.md` - problem, shape, doors, 18 criteria, assumptions, sources.
- `checks.md` - 18 checks in 3 slices, coverage join, nine dimensions swept, handoff.
- `IMPLEMENTER-PROMPT.md` / `REVIEWER-PROMPT.md` - dispatch prompts (feature playbook steps copied as written).
- `evidence/REFERENCE.md` (captured reference DOM + comparison), `evidence/PROPOSALS.md` (P1-P3 and verdict), `evidence/BASELINE.md`.

## Owner checklist — story

Story file: `src/stories/progress.stories.ts` (title `For Angular/Progress`). Verify after delivery:

- `for-angular-progress--default` - today's look, unchanged.
- `for-angular-progress--label-outside` - `40% / 70% / 30%` at the right.
- `for-angular-progress--label-inside` - white percent inside the gradient fill.
- `for-angular-progress--sizes` - the five track heights.
- `for-angular-progress--gradient` - gradient on vs off.
- `for-angular-progress--palette` - threshold-driven colour changes.
- `for-angular-progress--dark-mode` - the new variants in the dark palette.

## Complexity

Score 4/10 - one presentational component plus its theme/spec/story, no persistence, no async, no
shared type change; the only care points are the palette parser and keeping exactly one colour
source per render.

## Implementation

Worktree `.claude/worktrees/wave4`, branch `spec/wave4`, base `c2f07472`. All three slices landed in
one pass with a single commit: they share `theme.ts`, the component, the spec and the story, so no
intermediate state is both green and meaningful.

`DECISION FLAGGED FOR REVIEW: one commit covering slices 1-3 vs one commit per slice — the three
slices edit the same four files and the spec's own contract tests only make sense once all slots
exist; a per-slice split would have produced broken intermediate heads.`

`DECISION FLAGGED FOR REVIEW: the IMPLEMENTER-PROMPT.md referenced by the dispatch page is absent
from the spec folder (also REVIEWER-PROMPT.md); the work followed plan.md, checks.md, this
REPORT's Decision and the evidence/ files instead. Planner may have forgotten to commit the two
prompt files.`

What changed:

- `theme.ts` - `fill` split into geometry-only; added `row`, `fillColor`
  (`bg-primary-500`), `gradient` (`bg-linear-to-r from-primary-500 to-primary-700`),
  `percentLabel`, `innerLabel` slots; added `progressSizes` (`small h-1.5`, `default h-2`,
  `medium h-3`, `large h-4`, `xlarge h-5`) and the exported `ProgressLabelPosition`,
  `ProgressSize` and `IProgressPaletteEntry` types.
- `progress.component.ts` - four inputs (`gradient=false`, `palette=[]`,
  `labelPosition='above'`, `size='default'`); `displayedPercent` (rounded), `percentText`,
  `trackClasses`, `resolvedPaletteColor` (first-match, all four operators, unparsable rule and empty
  colour skipped), `fillClasses` (exactly one colour source: palette class, else gradient when on,
  else default), `fillBackgroundColor` (hex inline), `showOutsideLabel` / `showInnerLabel`;
  `aria-valuetext` on the progressbar.
- `progress.component.html` - bar row wrapper, percent at the end of the row or inside the fill.
- `progress.component.spec.ts` - 27 tests: 9 baseline preserved plus label positions, five sizes
  (table over `progressSizes`), gradient on/off, all four palette operators at boundary, rounded
  percent comparison, first-match precedence, unparsable skip, empty-colour skip, empty/no-match
  fallback, hex (3 and 6 digit) vs class application, indeterminate isolation, `aria-valuetext`,
  theme contract over every slot and size key.
- `README.md` - four inputs, rule grammar, first-match precedence, percent scale, hex vs class,
  dark caveat, backwards-compatibility guarantee.
- `src/stories/progress.stories.ts` - `LabelOutside`, `LabelInside`, `Sizes`, `Gradient`, `Palette`
  added; controls for the four inputs; `Dark mode` migrated to `enterDarkMode()` and extended with
  the new variants.

Proofs (verbatim):

Before (baseline at `014ef1d1`, `evidence/BASELINE.md`):

```
✓ for-angular-app  src/lib/components/progress/progress.component.spec.ts (9 tests)
 Test Files  1 passed (1)
      Tests  9 passed (9)
```

After (`npm run test:fast -- --include='lib/components/progress/progress.component.spec.ts'`):

```
✓ for-angular-app src/lib/components/progress/progress.component.spec.ts (27 tests)
 Test Files  1 passed (1)
      Tests  27 passed (27)
```

`npx tsc -p tsconfig.spec.json --noEmit` -> `TypeScript: No errors found` (exit 0).
`npx tsc -p tsconfig.lib.json --noEmit --sourceMap` -> `TypeScript: No errors found` (exit 0).
`rtk proxy npm run lint` -> `All files pass linting.`
`npm run storybook:build` -> `Storybook build completed successfully`; built `index.json` carries
`for-angular-progress--{label-outside,label-inside,sizes,gradient,palette}`.

C7 walk: WCAG relative luminance of `#5b2ecc` on `#ffffff` computes **7.76:1** (planner wrote 7.77,
same order); `primary-700` is that same base mixed with black, so its ratio is higher. Both stops
pass 4.5:1 for the white 10px inner label.

C8 / C15 browser check (static build of this worktree served on a temporary port, Playwright;
no screenshot produced, `POLICY.md`):

- `label-outside`: 40/100 -> `40%`, 7/10 -> `70%`, 30/100 -> `30%`, percent at the end of the row.
- `label-inside`: white `rgb(255,255,255)` 10px percent centered inside a fill whose computed
  `background-image` is `linear-gradient(to right, rgb(91,46,204) 0%, primary-700 100%)`; track
  height 16px (`large`, h-4).
- `sizes`: computed track heights 6/8/12/16/20px, i.e. `h-1.5/h-2/h-3/h-4/h-5`, all fully rounded.
- `default`: 8px track (`h-2`), rounded, solid `rgb(91,46,204)`, `aria-valuetext="35%"`.
- `gradient`: solid bar has `background-image: none`; the gradient bar has the two-tone
  `linear-gradient`.
- `palette`: 20% -> `bg-error-500` (rgb 220,38,38), 40% -> `bg-warning-500` (rgb 255,164,32),
  70% -> `bg-success-500` (rgb 0,191,165); the hex entry renders the inline colour with no colour
  class.
- `dark-mode`: enters with `dcf-palette-dark` on the document root, track resolves the dark
  `gray-700` surface, and every new variant renders.
- Responsive: no horizontal overflow at 390px (`scrollWidth === clientWidth`).
- Console: only the known `/favicon.ico` 404 in the static build (documented non-defect).

Difficulty: a parallel lane's `storybook:build` re-created the shared `dist/storybook` while the
first static server was reading it; the copy was taken once that build finished, then served from
`/tmp`. The long-running Storybook dev server on port 6006 belongs to another checkout (its index
never listed the new stories), so it was not used.

C17: reference URL `https://angular-demo.tailadmin.com/progress-bar` and print
`workdocs/ai/reports/tailadmin-progressbar/progress-bar.png` remain recorded here and in
`checks.md`; no image was added or committed.

Changed files:

- `src/lib/components/progress/theme.ts`
- `src/lib/components/progress/progress.component.ts`
- `src/lib/components/progress/progress.component.html`
- `src/lib/components/progress/progress.component.spec.ts`
- `src/lib/components/progress/README.md`
- `src/stories/progress.stories.ts`
- `workdocs/ai/specs/features/progress-bar-tailadmin-parity/REPORT.md`

## Fix round 1

Review finding F1 (blocking), quoted:

> `npm run check:lib-css` exits 1 at your head. Proof: `FAIL src/assets/core.css (committed 220842 bytes, fresh 221761 bytes)`; the fresh compile contains `.bg-linear-to-r`, `.from-primary-500`, `.to-primary-700` (your gradient slot) and the committed sheet does not; base `014ef1d1` is `ok` on all three assets. Impact: a consumer without Tailwind gets a colourless fill when `gradient=true`.

Fix: ran the package script `npm run build:lib-css` to regenerate the committed generated sheet,
then `npm run check:lib-css`. Only `src/assets/core.css` changed (one line) and it was committed
alone in `95f99b8e` (`DECAF-26 chore(assets): regenerate the library CSS for the progress gradient`,
`Status: in review`).

Verbatim gate output:

```
ok   src/assets/core.css
ok   src/assets/tailwind.consumer.css
ok   src/assets/tailwind.theme.css
All committed generated CSS matches its sources.
```

Control runs at `95f99b8e`:

```
 Test Files  1 passed (1)
      Tests  27 passed (27)
```

`rtk proxy npm run lint` -> `All files pass linting.`

## Review

_pending - filled by the reviewer._

## Tokens

- planner: input 112739, output 54921, cache read 8944840, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 153449, output 36779, cache read 13764226, cache write 0, cost_usd not available (session-usage.py)
- reviewer: input 90501, output 40221, cache read 9179860, cache write 0, cost_usd not available (session-usage.py)
