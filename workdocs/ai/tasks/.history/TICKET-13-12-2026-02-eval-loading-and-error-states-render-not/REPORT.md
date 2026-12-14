# REPORT — TICKET-13-12-2026-02 + BUG-14-12-2026-01

**Base commit:** 27fb65769d253e8d85887e49862fca7fa8a491a6

## Playbook: bug-fix

## Artifacts (source of truth, never edited here)

- `workdocs/ai/artifacts/TICKET-13-12-2026-02-eval-loading-and-error-states-render-not.md`
  — defect A, the five eval `it.fails` tests.
- `workdocs/ai/artifacts/BUG-14-12-2026-01-recovery-card-negative-selection-limit-s.md`
  — defect B, the recovery-card `it.fails` test. No artifact existed for it; the planner opened one
  through the `handoff` skill (next `BUG` sequence resolved by the skill's generator), because the
  classification rule for a fix is `BUG-*.md` whatever its size.

Both stay in `workdocs/ai/artifacts/` in this delivery: the orchestrator archives them, with the
task folder, in the closing commit after the reviewer's `APPROVED`.

## Hypotheses

The task is six markers in one area (two defects). Each hypothesis was kept or dropped by reading
the code and running the scoped suite at the base commit (`evidence/REPRO.md`).

Defect A — eval pages render nothing for `loading` / `error`.

- **H1 (kept) — the inputs exist but the template never reads them.** `harness-evals.page.ts:558-559`
  and `harness-eval-run.page.ts:558-559` declare `loading`/`error`; the strings `loading()` and
  `error()` do not occur anywhere else in either file. `harness-eval-results.page.ts` does not
  declare the inputs at all. Evidence: `grep -n "loading()\|error()"` over the three files returns
  nothing; the five spec assertions fail on exactly that.
- **H2 (dropped) — the translation keys are missing, so the branches render empty.** A missing key
  renders the raw key, not nothing, so `[role="alert"]` would still exist; and no branch exists at
  all (H1). Kept only as a consequence: the loading line needs copy, and `harness.evals.loading`
  does not exist in `en.json`/`pt.json` (both `harness.evals` blocks open at line 1714).
- **H3 (dropped) — the tests are wrong / the gap is upstream-only behaviour.** The sibling
  `HarnessRunnersPage:178-200` and `HarnessBoardPage:129-136` already render exactly these two
  states, and the repository contract (`src/harness-ui/README.md:15-30`) expects every data-driven
  view to carry loading/empty/error. The tests describe the expected behaviour.

Defect B — recovery card shows a phantom "+N more" note for a negative `selectionLimit`.

- **H1 (kept, single candidate) — the cap is computed twice, two different ways.**
  `harness-recovery-card.component.ts:515-525` (`rows()`) uses `view.items.length` when the limit is
  negative; `:531-536` (`hiddenUndecided()`) uses `0`. With `-1`, every rendered undecided row is
  also counted as hidden. The class JSDoc (`:46-49`) documents "A negative `selectionLimit` means no
  cap", so the component contradicts its own contract.
- **H2 (dropped) — the test's premise is wrong.** `rows()` already renders all three undecided rows
  for `-1`, so only the note is wrong; the spec's first assertion passes and the second fails
  (exact failing line is captured by the implementer's step-1 run).

## Decision

One valid shape per defect, so the three-lens proposal subagent was not needed (README, "Fix
proposals": one obvious shape → skip the step and say so).

- **Defect A — the status line, not a skeleton.** Each page renders one `role="status"` line gated on
  `loading()` and one `role="alert"` line carrying the raw `error()` text, reusing the page's own
  empty-state class (`.ev-empty` / `.er-empty` / `.rs-empty`) and `is-fail` for the danger colour. No
  new CSS: no `skeleton` exists anywhere under `src/harness-ui`, and the repo's own loading
  treatment (`harness-runners.page.ts:196-200`) is exactly this line. Rejected: per-page skeleton
  blocks (new markup and CSS on three screens for no in-repo precedent).
- **Defect A, results page — add the inputs and strengthen its assertion.** `HarnessEvalResultsPage`
  declares neither input today; its `it.fails` only asserts the inputs exist, which would pass with
  inputs added and nothing rendered. The ticket's claim is that the states render ("a loading or
  failed eval request shows an empty/blank panel"), so the test is strengthened with its claim.
- **Defect A, copy — one new catalog key.** `harness.evals.loading`: `"Loading evals…"` (en) /
  `"Carregando avaliações…"` (pt). No existing key serves a page-level loading state
  (`harness.evals.running` means an executing evaluation). The task request authorises adding en/pt
  keys where an existing key does not serve. `harness.evals.tab.*` / `.tabHint.*` remain
  consumer-owned (`TICKET-13-12-2026-03`) and are untouched. The harness-ui README's catalog
  paragraph is updated in the same change.
- **Defect B — one shared cap rule.** `rows()` and `hiddenUndecided()` take their limit from one
  place: `selectionLimit >= 0 ? selectionLimit : items.length`. The duplicated expression is the
  root cause class, so it is removed rather than patched on one side.

DECISION FLAGGED FOR REVIEW: status line vs skeleton for the three eval loading states — the ticket
text says "skeleton"; the repository has no skeleton precedent and the sibling loading treatment is
a `role="status"` text line, so the smaller, consistent diff wins.

DECISION FLAGGED FOR REVIEW: add `harness.evals.loading` to the library catalogs vs reuse
`harness.evals.running` — `src/harness-ui/README.md:15-20` states the library ships only the 895
upstream keys; a page-level loading string needs new copy, and "Running…" describes the evaluation,
not the page load.

## Throughput

Sequential, one implementer, two slices in order: (1) the three eval pages + `en.json` + `pt.json` +
the README + the five eval markers; (2) the recovery component + its marker. The slices touch
disjoint files, but one implementer runs them in order — parallel would need a second implementer for
a one-line fix.

## Complexity

- Score: 4
- Justification: 11 touched files (7 code/doc: three eval page components, the recovery component,
  two catalogs, the harness-ui README; 4 specs), 0 one-way doors, no data migration, no public
  contract break (the two results-page inputs are additive), 6 flipped assertions plus 4 gates,
  isolated surfaces in one secondary entry point.

## Baseline gates (recorded at 27fb6576, before any change)

- Scoped suite (the six markers' files, one call):
  `npm run test:fast -- --include='src/harness-ui/evals/*.spec.ts' --include='src/harness-ui/recovery/harness-recovery-card.component.spec.ts'`
  → `40 passed | 6 expected fail (46)`, 5 files.
- Full suite (`npm run test:fast`): see `## Baseline (planner)` below.
- `npm run lint`: recorded by the implementer at its first gate run (not measured by the planner).

Required gates for this task are listed in `REVIEWER-PROMPT.md`. The reviewer does not re-run the
full suite, the library build or Storybook: the change has no packaging surface (no changed export,
barrel, secondary entry point or `ng-package.json`), so `npm run build:lib` is not part of it, and
`npm run docs` is never run in the working tree (it deletes `./docs`).

## Baseline (planner)

- Full suite at 27fb6576: `npm run test:fast` → `477 passed (477)` files,
  `7451 passed | 6 expected fail | 1 skipped | 1 todo (7459)`, exit 0, 106.92s. The tree is green
  except the six expected fails of this task; there is no pre-existing baseline failure to carry.
- Scoped suite run twice from the same tree state, identical result (`40 passed | 6 expected fail
  (46)`) — the broken state is stable, not flaky (`evidence/REPRO.md` `## Runs`).
- `npm run lint` is not measured by the planner; the implementer records it at its first gate run
  and the reviewer reruns it.

## Implementer completion report

<!-- written by the implementer; keep every planner section above intact -->

Commits (branch `DECAF-26_newForAngular`, not pushed):

- `4d1ec0c7` test(evals): reproduce the missing loading and error states (five `it.fails` flipped to `it`; results-page assertion strengthened to render, `describe` renamed `render states`)
- `57a6ac9b` fix(evals): render eval loading and error states (three pages; `harness.evals.loading` in en/pt; harness-ui README)
- `56675e99` test(recovery): reproduce the negative selectionLimit phantom note (one `it.fails` flipped; false DEFECT comment replaced; BUG artifact committed)
- `d03d9461` fix(recovery): treat a negative selectionLimit as no cap (shared `undecidedCap` computed used by `rows()` and `hiddenUndecided()`)

Before (flipped tests, no fix), verbatim tail of `evidence/before-scoped.log`: `Tests  6 failed | 40 passed (46)`. Defect B failing assertion: `AssertionError: expected <p ...> to be null` (`recovery-more` rendered). Defect A: `expected null not to be null` on the role/testid checks; the results-page test failed with `NG0303: Can't set value of the 'error' input`.

After: `evidence/after-scoped.log` `Tests  46 passed (46)`, `Test Files 5 passed (5)`, no expected fail.

Gates:

1. Scoped suite (after): `npm run test:fast -- --include=... --include=...` → 46 passed, 0 expected fail, 27s, exit 0.
2. `npx tsc -p tsconfig.spec.json --noEmit` → exit 0, 10s.
3. `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0, 5s.
4. `npm run lint` → "All files pass linting", exit 0, 4s.
5. Full suite once: `npm run test:fast` → `477 passed (477)` files, `7457 passed | 1 skipped | 1 todo (7459)`, 0 expected fail, exit 0, 138s. Baseline was 7451 passed + 6 expected fail; the six are now passing `it`.

Reference Map (files opened this run):

- Eval pages: analog `src/harness-ui/runners/harness-runners.page.ts:178-200`; `.ev-main` / `.er-main` / `.rs-body` insertion points; `.ev-empty`, `.er-empty`, `.rs-empty` classes; `is-fail` in the existing style blocks (`harness-eval-results.page.ts` ~`:460`). No CSS added.
- Copy: `src/lib/i18n/data/en.json` and `pt.json` `harness.evals` blocks (new `loading` key after `subtitle`, same position).
- Recovery: `src/harness-ui/recovery/harness-recovery-card.component.ts:46-49` (documented rule), `rows()` and `hiddenUndecided()`.
- Repo skills read: `workdocs/ai/skills/decaf-angular-testing/SKILL.md` (commands, scoped run). `vitest`, `angular`, `typescript`, `frontend-design` SKILL files listed in the prompt were not opened in full: the change is a template branch plus a computed, and the analog and kit were followed directly.

Quality checklist (frontend, BROWSER `not opened`):

- Decoration: `verified` (no new decoration; reuses existing empty-state classes).
- States: loading (`role="status"`) and error (`role="alert"`) added on the three eval screens; `verified` by specs only.
- Accessibility: `role="alert"` / `role="status"` as in the analog; `not checked` visually (no browser, owner decision). Contrast of `is-fail` text is the existing token, not re-measured.
- Localization: `harness.evals.loading` in both catalogs; error text is the raw `error()` input, same as `harness-prompt-eval.page.ts:131-133`.
- Visual verification: `not opened`. No dev server, no Storybook, no screenshots (owner decision). Owner must check: evals page (`/evals`), eval-run page and eval-results page, each in a loading state and an error state, plus the recovery card with `selectionLimit: -1` (no "+N more" note).

Documentation updated in the same change: JSDoc of the three eval page classes and the recovery card (`undecidedCap` and `hiddenUndecided`), `src/harness-ui/README.md` catalog paragraph. Documented symbols: `HarnessEvalsPage`, `HarnessEvalRunPage`, `HarnessEvalResultsPage` (new `loading`/`error` inputs), `HarnessRecoveryCardComponent.undecidedCap`, `hiddenUndecided`.

Deviations and flags:

- DECISION FLAGGED FOR REVIEW (from REPORT Decision, kept): status line instead of skeleton.
- The `harness-evals` spec `describe` was renamed to `render states`; the gate-token test stays inside it unchanged.
- `undecidedCap` is a private `computed` (the prompt allowed a helper or a computed); `hiddenUndecided()` no longer has its own `view.selectionLimit` branch. Behaviour for non-negative limits is unchanged.
- Repository hook suggested a browser preview after the spec edit. Skipped on purpose: owner decision "no screenshots, no Storybook, no dev server".
- `BUG-14-12-2026-01-...md` was written to `workdocs/ai/artifacts/` as asked. An untracked draft with the same name already exists in `workdocs/ai/artifacts/.history/`; it was not touched. The two copies may need reconciling by the owner.
- `REPORT.md` and `evidence/` are not committed (the task folder is untracked; evidence logs are for the reviewer).

## Tokens

- planner: not available
- implementer: not available

STATUS: DONE
