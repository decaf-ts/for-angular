# REVIEW — TICKET-13-12-2026-02 + BUG-14-12-2026-01

Reviewer: the delegate reviewer itself (no delegation), per `REVIEWER-PROMPT.md` and the
harness known-gaps prompt. Base `27fb65769d253e8d85887e49862fca7fa8a491a6`, head `d03d9461`
(`git log --oneline 27fb6576..HEAD` = 4 commits: `4d1ec0c7` test evals → `57a6ac9b` fix evals →
`56675e99` test recovery → `d03d9461` fix recovery; each test commit precedes its fix, confirmed
with `git show --stat`). Nothing uncommitted touches tracked files (`git status --porcelain`).
Read-only on code; only this file (plus `evidence/review-head-*.log`) was written.

## Blocking findings

None. Every required check passes at the head with the output below.

## Evidence rerun at the head

1. Scoped suite, one call, saved as `evidence/review-head-scoped.log`:
   `npm run test:fast -- --include='src/harness-ui/evals/*.spec.ts' --include='src/harness-ui/recovery/harness-recovery-card.component.spec.ts'`
   Tail (verbatim):

   ```
    ✓ for-angular-app src/harness-ui/recovery/harness-recovery-card.component.spec.ts (15 tests) 135ms
    ✓ for-angular-app src/harness-ui/evals/harness-eval-results.page.spec.ts (5 tests) 121ms
    ✓ for-angular-app src/harness-ui/evals/harness-prompt-eval.page.spec.ts (8 tests) 170ms
    ✓ for-angular-app src/harness-ui/evals/harness-evals.page.spec.ts (10 tests) 181ms
    ✓ for-angular-app src/harness-ui/evals/harness-eval-run.page.spec.ts (8 tests) 189ms

   Test Files  5 passed (5)
        Tests  46 passed (46)
   ```

   Required `46 passed (46)`, `0 expected fail` — met.

2. Baseline gates rerun (evidence logs `review-head-tsc-spec.log`, `review-head-tsc-lib.log`,
   `review-head-lint.log`):
   - `npx tsc -p tsconfig.spec.json --noEmit` → exit 0, no output.
   - `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0, no output.
   - `npm run lint` → `All files pass linting.`, exit 0.
   - Full suite, library build and Storybook not rerun (per `REVIEWER-PROMPT.md`); no dev server,
     no screenshots (owner decision).

3. `grep -rn "it\.fails" src/harness-ui` → zero hits (exit 1).

4. `harness.evals.loading`: defined in both catalogs at the same position after `subtitle` —
   `src/lib/i18n/data/en.json:1717` `"loading": "Loading evals…"`,
   `src/lib/i18n/data/pt.json:1717` `"loading": "Carregando avaliações…"` — and used by all three
   eval pages (`harness-evals.page.ts:103`, `harness-eval-run.page.ts:72`,
   `harness-eval-results.page.ts:65`) plus the README paragraph. The prompt's literal
   `grep -n "harness.evals.loading" src/lib/i18n/data/en.json src/lib/i18n/data/pt.json` cannot
   match nested JSON keys; the structural check above is the equivalent proof.

5. `git diff 27fb6576..HEAD -- src/harness-ui/README.md`: the catalog paragraph now documents
   the one library-owned key `harness.evals.loading`; the consumer-owned **141**-key contract line
   is unchanged (only "ONLY" was dropped and the own-key sentence added). Consistent with the
   flagged Decision (895 upstream keys + 1 library key).

## Task-specific checks

- Three eval pages render, in their own templates, `@if (error())` → `role="alert"` with
  `{{ error() }}` and `@if (loading())` → `role="status"` with the translated loading line
  (`harness-evals.page.ts:98-104`, `harness-eval-run.page.ts:67-73`,
  `harness-eval-results.page.ts:60-66`); the results page declares both inputs with JSDoc
  (`loading`, `error` with `/** ... */`). No new CSS block and no hard-coded colour: the diff
  touches no `.scss`/`.css` file and reuses `.ev-empty` / `.er-empty` / `.rs-empty` + `is-fail`.
- The eval-results spec now asserts rendering — mounts with `error: 'boom'` and asserts
  `[role="alert"]` text contains `boom`, mounts with `loading: true` and asserts
  `[data-testid="eval-results-loading"]` — not just input presence.
- `HarnessRecoveryCardComponent`: `rows()` and `hiddenUndecided()` both take the cap from the
  shared `undecidedCap` computed (`selectionLimit >= 0 ? selectionLimit : items.length`); with a
  negative limit `hiddenUndecided()` is `Math.max(0, n - items.length) = 0`, so no `recovery-more`
  note; non-negative behaviour is unchanged (the existing `selectionLimit: 2` test is untouched by
  the diff and the file passes 15/15).
- Both artifacts still in `workdocs/ai/artifacts/` (`TICKET-13-12-2026-02-...md`,
  `BUG-14-12-2026-01-...md`, verified by `ls`); the task folder's `IMPLEMENTER-PROMPT.md` /
  `REVIEWER-PROMPT.md` do not appear in the diff; archived specs under `workdocs/ai/specs/.history/`
  are untouched.
- Stale wording: `grep -rn "known gaps\|not patched\|SAA-3554\|SAA-4390" src/harness-ui` no longer
  shows the flipped tests' wording (the `known gaps (SAA-3554 defects, not product fixes)`
  describes and the `DEFECT ... not patched here` comment were replaced), but it still prints 3
  hits — see the out-of-scope finding below.

## Out-of-scope finding (base problem, non-blocking per the blocking rule)

The stale-wording grep prints 3 remaining hits that the base commit already has and the change
does not copy or reach (header comments naming the port's provenance):

```
src/harness-ui/recovery/harness-recoverable-group.component.spec.ts:4: * (SAA-4363 / SAA-4390): it renders nothing for an empty list, lists one
src/harness-ui/recovery/harness-recovery-card.component.spec.ts:4: * SAA-4390): the empty/null view, the awaiting list with per-row Resume/Dismiss,
src/harness-ui/recovery/harness-recovery.types.spec.ts:4: * the pure recovery helpers (SAA-4363 / SAA-4390): the descriptor paths the host
```

Proof they are base problems: `git grep -n "SAA-4390" 27fb6576 -- src/harness-ui` returns these 3
plus the `:298` DEFECT comment that this task removed. They document where the recovery suite was
ported from, not an open defect. If the owner wants the literal "must print nothing" check to
hold, that needs a new `TICKET-*.md` to reword those three headers — outside this task's diff, so
the review goes on.

## Notes

- **Flagged Decision accepted (status line vs skeleton).** The ticket's own suggested fix says
  "mirroring the sibling harness screens", and the siblings render exactly a `role="status"` text
  line (`harness-runners.page.ts:196-200`); no skeleton precedent exists under `src/harness-ui`.
  No run shows the chosen proposal breaking anything the alternatives would not.
- **Flagged Decision accepted (new catalog key).** `harness.evals.running` means an executing
  evaluation, not a page load; the README paragraph documents the library-owned key; the
  consumer-owned key contract is untouched.
- **BUG artifact `.history` copy is not a duplicate.** The untracked
  `workdocs/ai/artifacts/.history/BUG-14-12-2026-01-recovery-card-negative-selection-limit-s.md`
  describes the same defect, root cause and fix, but it is a different document: a planner-session
  draft (frontmatter: session `5f787763-10a8-4f5f-a762-315a46f0dddb`, author
  `claude-code/DeepSeek-V4.1-Flash-2`, sections "Symptom and evidence"/"Suggested fix"/"Closing
  instruction") versus the committed artifact's "Status/Problem/Root cause/Expected behaviour".
  No content conflict; the committed file is authoritative. The owner may delete or merge the
  draft.
- **Commit messages** follow the repo format (`DECAF-26 <type>(<scope>): ...`, artifact line,
  `Status: in review`), no attribution lines.
- **code-reviewer pass over the diff** (skill + `rules/universal.md` + `languages/typescript.md`):
  no security, async, resource, exception, performance or typing findings; no `any`, `!`, `var`,
  `==`; interpolation `{{ error() }}` is Angular-sanitized text content, same as the analog
  `harness-prompt-eval.page.ts:131-133`. Every changed symbol's JSDoc was updated in the same
  change (class summaries, `undecidedCap`, `hiddenUndecided`, the two results-page inputs) — the
  changed-behaviour/doc rule holds.
- **decaf-angular-testing pass**: no `toBeDefined` on fields; assertions are on the rendered DOM;
  `--include` globs match spec files only; tests changed only with their claims; the gate-token
  test survives the `describe` rename unchanged.
- **Token report**: planner and implementer `not available` (see REPORT.md); the reviewer's own
  counts are also `not available` in this harness.

## Visual verification

Not opened (owner decision: no screenshots, no Storybook, no dev server). Owner must check:
`/evals`, the eval-run page and the eval-results page each in a loading and an error state, and
the recovery card with `selectionLimit: -1` (no "+N more" note).

VERDICT: APPROVED
