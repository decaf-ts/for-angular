Route: ticket (open TICKET-11-12-2026-03). Playbook: bug-fix. Reproduced: 34 failed / 116 passed / 183 skipped; cause: model pages carry none of the deleted pages' `data-testid`s, `/features/barcode` renamed, calendar test date dependent. Decision: retarget specs to the model DOM, no `src/` change. Files: 15. Score: 5. Commit shas: none. New: BUG-21-12-2026-09 (4 graph e2e + 5 tsc errors), uncommitted.

Dispatch implementer only after TICKET-11-12-2026-04 calendar/storyboard commits land (it was editing `src/app` during this run).

Flow folder: `workdocs/ai/tasks/TICKET-11-12-2026-03-playwright-specs-target-removed-feature-routes/`.

Flagged:
- DECISION FLAGGED FOR REVIEW: feature-flag specs assert decision readout badges vs restoring a live gated demo (model page renders no gated host).
- DECISION FLAGGED FOR REVIEW: fix the date-dependent calendar test here vs a separate bug.

Open owner question: skipped tests for controls the model pages do not have: keep skipped (default) or delete?

Tokens: not available.
Documented symbols: none (no code changed).

STATUS: DONE
