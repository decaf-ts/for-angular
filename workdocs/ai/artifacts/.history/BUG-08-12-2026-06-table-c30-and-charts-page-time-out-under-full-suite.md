---
resolved_by: "claude/sonnet-5.5"
resolved_session: "2f91fb4e-c258-4bfe-8415-2bf316e578f2"
resolved_at: "2026-12-08"
resolution: "fixed"
---

# BUG-08-12-2026-06 - table C30 and charts page specs time out under the full suite

- **Status:** open
- **Found:** 2026-12-08 20:15, spec `upstream-handover-prep` check C7 (`npm run coverage`)
- **Area:** `src/lib/components/table/table.component.spec.ts:652`, `src/app/pages/charts/charts.page.spec.ts`

## Symptom

Both specs pass alone and in most full runs, but fail with `Error: Test timed out in 5000ms.` in some
full `npm test` / `npm run coverage` runs (run inside `systemd-run --user --scope -p MemoryMax=14G`,
`VITEST_MAX_WORKERS=4`):

- `DcfTableComponent (table checks) > C30: plain cells stay cells and a nested link activates the READ fallback once by keyboard`
  failed in 3 of the last 4 coverage/test runs, also after commit e52ffa6f added `await fixture.whenStable()`.
- `ChartsPage — dataset and family configuration > adds and removes rows in place` failed once in check_proofs.
- `graph-renderer-add-node` failed once and passed on rerun.

## Expected

The full suite is green on every run, so check C7 can pass.

## Notes

- The cause is not proven. Hypotheses: `whenStable` waits on a pending repository refresh that is
  slow under load, or the 5 s default timeout is too short for these specs under full-suite load.
- Fix the wait at its cause (wait for the specific call or render, see lesson L-272) rather than only
  raising the timeout; prove with at least 3 full `npm run coverage` runs.

## Resolution (2026-12-08)

Not a code bug. The timeouts only happened under a non-package command
(`systemd-run ... VITEST_MAX_WORKERS=4 npm run coverage`). `npm test` as defined in `package.json` passes
6261 tests, including C30 without the extra `whenStable` wait, which was reverted. Run checks only through the
package scripts (AGENTS.md).

## Reopened (2026-12-08)

The resolution above was premature: it only ran `npm test` (6261 pass, C30 included, no wrapper).
`npm run coverage` exactly as in `package.json` still fails with `Test timed out in 5000ms`:

- `ChartsPage ... > adds and removes rows in place`
- `LayoutReplicaPage > C18 crud route renders list and layout per operation`

6259 pass, 2 fail. So the timeouts are specific to the slower, instrumented coverage run (check C7).
Also: `npm run coverage` wipes `workdocs/reports/coverage/`, deleting the tracked `.gitkeep`.

## Fix (2026-12-09)

- "already registered": `src/stories/ram-seed.ts` and `src/tests/TestEngine.ts` now take the adapter
  registered under `ram` through `Adapter.get` and construct one only when none exists. Category seeding
  skips ids that already exist. `provideDecafDbAdapter` now reuses the adapter
  registered under its `flavour` argument without constructing (`TestEngine` passes `ram`). Callers that
  pass no flavour keep the upstream construct, catch and reuse handling.
- Timeouts: not caused by the adapter (the charts page uses none). The test bodies are CPU-bound. Test
  time as reported by Vitest, charts `adds and removes rows in place` / layout-replica `C18`:
  2.7 s / 1.9 s scoped without coverage, 6.0 s / 2.8 s scoped with coverage, 12.0 s / 6.1 s in the full
  coverage run. The timeout of the charts suite and of `C18` was raised to 15 s.
- Verification: 5 full `npm run coverage` runs after the fix. The first failed only two graph shortcut
  specs (BUG-09-12-2026-01); the last two ran on the final code and were green (6262 passed).
  `npm test`, `npm run lint` and `npm run storybook:build` passed. Table `C30` did not fail in any run.
