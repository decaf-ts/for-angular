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

_pending - filled by the implementer._

## Review

_pending - filled by the reviewer._

## Tokens

- planner: not available (harness exposes no token counts; not estimated)
- implementer: _pending_
- reviewer: _pending_
