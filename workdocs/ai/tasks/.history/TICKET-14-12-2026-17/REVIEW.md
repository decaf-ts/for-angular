# TICKET-14-12-2026-17 — review

Reviewed commit: `c7f80a1b9b49c0d56da26370e27fa82881919abe` (`git show c7f80a1b -- tests`)
Ticket: `workdocs/ai/artifacts/TICKET-14-12-2026-17-package-tests-need-built-dist-lib.md`
Report: `workdocs/ai/tasks/TICKET-14-12-2026-17/REPORT.md`

## Blocking findings

None.

## Proofs run

1. Scoped package specs with `dist/lib` present:
   - Command: `while pgrep -f '[f]or-angular.*([v]itest|ng test|[v]ite-runner)' >/dev/null; do sleep 20; done && npm run test:fast -- --include='../tests/package/*.spec.ts'`
   - Result (exit 0):
     ```text
     ✓ |for-angular-app| tests/package/bare-host-install-hygiene.spec.ts (5 tests) 1629ms
     ✓ |for-angular-app| tests/package/bundle-isolation.spec.ts (61 tests) 3300ms
     Test Files  2 passed (2)
          Tests  66 passed (66)
     ```
2. Spec type-check:
   - Command: `npx tsc -p tsconfig.spec.json --noEmit`
   - Result: exit 0, zero errors.

## Commands not run

- `dist/lib`-missing test run: not re-executed because the review brief forbids editing source files and deleting/moving `dist/lib` (and another implementer is active in the worktree). Verified by code inspection of the `DIST_LIB_PRESENT ? describe : describe.skip` gate, `(SKIPPED: ...)` title, and `console.warn` line in both specs, plus the implementer's captured output in `REPORT.md`.
- Full test suite / `npm run lint` / `npm run docs`: not run for this scoped commit review while another implementer edits unrelated files in the same worktree.

## Code review check

- Owner decision satisfied: both `tests/package/bare-host-install-hygiene.spec.ts` and `tests/package/bundle-isolation.spec.ts` check `fs.existsSync(DIST_LIB)` at module load, select `describe.skip` with an explicit reason in both the suite title and `console.warn` when absent, and run unchanged when present.
- No assertion weakened: all existing `expect(...)` calls remain intact (including `expect(fs.existsSync(DIST_LIB)).toBe(true)` inside `packFreshArtifact()` and `beforeAll()`).
- Flagged decisions in `REPORT.md`:
  - Skipping `FESM import scanner` together with `packed bundle isolation` when `dist/lib` is missing matches the owner decision ("the two package specs are skipped"). Acceptable.
  - Using `console.warn` plus a `(SKIPPED: ...)` suite title ensures the reason is visible under Vitest's default non-verbose reporter. Acceptable.

## Notes

- Commit `c7f80a1b` also includes unrelated index updates in `graphify-out/GRAPH_REPORT.md` (1977 lines changed) and `graphify-out/graph.json` (2 lines changed). No test failure caused; noted as commit hygiene only.
- `tests/package/bundle-isolation.spec.ts:390` contains a minor Prettier reflow of `featureEntryPattern` — harmless.
- Ticket file `workdocs/ai/artifacts/TICKET-14-12-2026-17-package-tests-need-built-dist-lib.md` remains open in `workdocs/ai/artifacts/` as expected until the orchestrator's closing commit moves it to `.history/`.

## Token usage

not available

VERDICT: APPROVED
STATUS: DONE
