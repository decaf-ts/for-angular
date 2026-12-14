# TICKET-13-12-2026-02: eval loading/error states render nothing

Found while reviewing `upstream-sync-150` (REVIEW.md M1), 2026-12-13.

## Missing

The three eval pages expose `loading` / `error` inputs but render nothing for those states.
Five faithfully ported `it.fails` tests (upstream `it.failing`, known upstream gaps) encode the
gap:

- `src/harness-ui/evals/harness-evals.page.spec.ts:204,209`
- `src/harness-ui/evals/harness-eval-run.page.spec.ts:200,205`
- `src/harness-ui/evals/harness-eval-results.page.spec.ts:201`

What stands in their place: the tests are marked expected-fail, so the suite passes while a
loading or failed eval request shows an empty/blank panel to the user.

## Suggested fix

Add a loading skeleton and an error alert branch (mirroring the sibling harness screens, e.g.
the board's loading/error states) to `HarnessEvalsPage`, `HarnessEvalRunPage` and
`HarnessEvalResultsPage`, then flip the five `it.fails` tests to passing `it` — a test changes
only with its claim, so this ticket is the claim.

The gate side is already fixed: `port-check.py no-test-lost` now counts `it.fails`/`it.failing`
as off markers and allows them where the upstream reference has one (2026-12-13, fix round 1 of
the spec), so the five are visible to the gate without breaking it.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the
same change that completes it.
