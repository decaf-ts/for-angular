# Review — progress-bar-tailadmin-parity, lane P

- Worktree: `.claude/worktrees/wave4`, branch `spec/wave4`
- Base: `014ef1d1`; reviewed head: `4f5a9a72` (lane P commit, clean tree)
- Lane diff: `git diff 014ef1d1..HEAD -- src/lib/components/progress src/stories/progress.stories.ts workdocs/ai/specs/features/progress-bar-tailadmin-parity`
  (6 files, +607/-71; `src/charts/**` commits in the range belong to lane Q and were not judged)
- Prompt files `IMPLEMENTER-PROMPT.md` / `REVIEWER-PROMPT.md` absent from the worktree (git-ignored, do
  not travel with the branch; commit `90afac9f` message claims them). Reviewed against `plan.md`,
  `checks.md`, `REPORT.md` `## Decision` and `evidence/*`.

## Verdict

CHANGES REQUESTED — one blocking finding (F1, stale generated CSS). Every `checks.md` proof and every
named gate passes at this head; the repo CI gate `npm run check:lib-css` fails because the change
never regenerated the shipped CSS asset.

## Gates at the head (all from the worktree root)

| Command | Result |
| --- | --- |
| `npm run test:fast -- --include='lib/components/progress/progress.component.spec.ts'` | exit 0, `Test Files 1 passed (1)`, `Tests 27 passed (27)` (baseline was 9/9) |
| `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, `TypeScript: No errors found` |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, `TypeScript: No errors found` |
| `rtk proxy npm run lint` | exit 0, `All files pass linting.` |
| `npm run storybook:build` | exit 0, `Storybook build completed successfully` |
| built `index.json` | ids include `for-angular-progress--{default,label-outside,label-inside,sizes,gradient,palette,dark-mode}` |
| `npm run check:lib-css` | **exit 1**, `Stale generated CSS: src/assets/core.css` — see F1 |

## Checks (checks.md)

Reference read: print `workdocs/ai/reports/tailadmin-progressbar/progress-bar.png` (main checkout; the
print is git-ignored and absent from the worktree) plus the captured DOM in `evidence/REFERENCE.md`.

- C1 pass — browser (static Storybook build served on 127.0.0.1:6123): default story track 8px, fully
  rounded, solid `rgb(91, 46, 204)`, `background-image: none`, label above, `aria-valuetext="35%"`.
  The 9 baseline tests (read at `014ef1d1:...spec.ts`) all survive in the 27-test file; removed lines
  are the `setInputs` helper refactor, no assertion weakened.
- C2 pass — label-outside: `40%`, `70%`, `30%` at the end of the row (row children = track + span).
- C3 pass — label-inside: white `rgb(255,255,255)` 10px percent, centered in the fill, track 16px;
  indeterminate renders no percent in either position.
- C4 pass — computed track heights 6/8/12/16/20px for small/default/medium/large/xlarge; default h-2.
- C5 pass — gradient story: solid bar `background-image: none`; gradient bar
  `linear-gradient(to right, rgb(91,46,204) 0%, oklch(0.30292 0.144886 287.201) 100%)`.
- C6 pass — `role="progressbar"`, `aria-valuemin="0"`, resolved max, determinate now +
  `aria-valuetext` = rounded percent (`35%`, `70%` with max 10); indeterminate omits now and valuetext.
- C7 pass — computed WCAG ratio of `#5b2ecc` on white = **7.76:1** (plan wrote 7.77, same order).
  `primary-700` is `color-mix(in oklch, #5b2ecc 65%, black)` (`src/tailwind.theme.css:88`), darker, so
  its ratio is higher; both stops pass 4.5:1 for the white inner label.
- C8 pass (narrative, no screenshot per POLICY) — variants match the print's composition with our
  palette; dark story: `dcf-palette-dark` on the root, dark gray track, every new variant renders;
  no horizontal overflow at the story width; console carries only the favicon 404.
- C9 pass — spec covers all four operators at their boundary plus rounded-percent comparison
  (49.6 vs 49.4); browser palette story: 20% -> error, 40% -> warning, 70% -> success.
- C10 pass — unparsable and empty rules skipped, later entries still evaluate, never throws.
- C11 pass — empty palette and no match keep `bg-primary-500`.
- C12 pass — hex inline (`#dc2626` -> `rgb(220,38,38)`, `#f00` -> red) with no colour class/gradient;
  class tokens drop default and gradient. Exactly one colour source in every branch.
- C13 pass — indeterminate keeps its animation slot; README states class/`dark:` and hex-same-palette.
- C14 pass — template binds only theme members (`theme.*`, `trackClasses()`, `fillClasses()`,
  `fillBackgroundColor()`); the contract spec walks all 10 slots, all 5 `progressSizes` keys and the
  h-2/size fallback.
- C15 pass — five new stories + controls; dark story extends with the new variants.
- C16 pass — README documents the four inputs, rule grammar, first-match precedence, percent scale,
  hex vs class, dark caveat, compatibility and the do-not-regress list.
- C17 pass — URL and print path recorded in `checks.md` and `REPORT.md`; no image in the lane diff;
  worktree status clean; `.gitignore:289` matches `workdocs/ai/reports/**/*.png`.
- C18 pass for the named gates (table above). **Repo CI gate `check:lib-css` fails — F1.**

## Findings

### F1 (blocking) — `src/assets/core.css` stale: opt-in gradient missing from the shipped stylesheet

The lane adds `bg-linear-to-r from-primary-500 to-primary-700` to `theme.ts` but the committed
generated asset `src/assets/core.css` (the zero-setup utilities shipped in the package and imported
through `@decaf-ts/for-angular/assets/main.scss`) was not regenerated. The repo owns a CI workflow for
exactly this drift (`.github/workflows/core-css-freshness.yml`, "Core CSS Freshness", runs on PRs to
master; TICKET-16-12-2026-04).

Head `4f5a9a72` (worktree root):

```
$ npm run check:lib-css
FAIL src/assets/core.css (committed 220842 bytes, fresh 221761 bytes)
ok   src/assets/tailwind.consumer.css
ok   src/assets/tailwind.theme.css

Stale generated CSS: src/assets/core.css
Regenerate with: npm run build:lib-css
exit 1
```

Required output (base `014ef1d1`, sources materialized with `git archive` into a temp dir, same
`node_modules`):

```
$ node bin/check-lib-css.mjs
ok   src/assets/core.css
ok   src/assets/tailwind.consumer.css
ok   src/assets/tailwind.theme.css
All committed generated CSS matches its sources.
exit 0
```

Cause is this lane: `git diff --stat 014ef1d1..HEAD -- src/lib src/assets` shows only the five
`src/lib/components/progress` files and no `src/assets` change. Missing selectors in the committed
asset (present in a fresh compile of `src/lib/tailwind.lib.css` at HEAD): `.bg-linear-to-r`,
`.from-primary-500`, `.to-primary-700`; every other new lane class already existed in `core.css`.

Impact: a consumer without a Tailwind pipeline who sets `gradient=true` gets a fill with no
background. Storybook and the dev app compile Tailwind live, so this gate is the only catcher.

Fix: run `npm run build:lib-css` and commit the regenerated `src/assets/core.css` (rerun
`npm run check:lib-css` -> exit 0).

## Notes (non-blocking)

- N1 — the planner's `IMPLEMENTER-PROMPT.md` / `REVIEWER-PROMPT.md` are absent from the worktree
  (git-ignored). Commit `90afac9f` message says it adds them; the tree does not contain them. Review
  ran from `plan.md`/`checks.md`/`REPORT.md`.
- N2 — `REPORT.md` `## Review` and `## Tokens` stay pending: this dispatch confines reviewer writes
  to `evidence/`.
- N3 — AC10 ("an invalid colour shall never leave the fill without a colour") and AC11 ("any other
  value applied as class tokens") meet at a typo colour such as `bogus`: it is applied as a class and
  the fill then has no background. The code follows AC11 (class tokens are trusted) and the README
  wording is accurate for the skipped cases (unparsable rule, empty colour). Contract tension, not a
  code defect; no action at this head.
- N4 — `theme.track` carries both `w-full` and `flex-1`; redundant, harmless.
- N5 — the print's default card is gradient-filled; our default stays solid per the owner's
  "gradient padrao false" and the gradient is one input away. Matches the plan, not a finding.
- N6 — the two decisions flagged by the implementer (one commit for slices 1-3; prompt files absent)
  and the five planner decisions in `REPORT.md` were checked against plan, print and owner wording;
  all coherent, no rework.

## Reviewer tokens

- input/output: not available (harness exposes no counts; not estimated)

## Re-check — fix round 1

Head moved from `4f5a9a72` to `8567c777` (two commits: `95f99b8e` library CSS regeneration,
`8567c777` `## Fix round 1` section in `REPORT.md`). Scope check:
`git diff --stat 4f5a9a72..HEAD` = `src/assets/core.css` (2 lines: 1 add, 1 delete, one minified line)
and `REPORT.md` (+29) only; `git show --stat` confirms each commit touches only its claimed file.
Worktree status: only this `evidence/REVIEW.md` untracked.

`npm run check:lib-css` at `8567c777`:

```
ok   src/assets/core.css
ok   src/assets/tailwind.consumer.css
ok   src/assets/tailwind.theme.css
All committed generated CSS matches its sources.
exit 0
```

Committed sheet now 221761 bytes (the fresh size measured in round 1) and carries the three gradient
selectors the lane added:

```
.bg-linear-to-r     [present]
.from-primary-500   [present]
.to-primary-700     [present]
```

F1 closed. Round-1 blocker was the only blocking finding; no other change arrived with the fix.
Lane P verdict at `8567c777`: APPROVED.

Reviewer tokens (fix round): input/output not available (not estimated).
