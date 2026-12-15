# TICKET-14-12-2026-17 — implementer report

## Files changed

- `tests/package/bare-host-install-hygiene.spec.ts`
- `tests/package/bundle-isolation.spec.ts`
- `workdocs/ai/tasks/TICKET-14-12-2026-17/REPORT.md`

## Change

Both package specs check `dist/lib` at module load. When it is missing they select
`describe.skip` for their suites (keeping the original title when present, and an
explicit `(SKIPPED: ...)` title plus a `console.warn` reason line when absent).
When `dist/lib` exists the suites run with the original assertions unchanged.

## Proof — `dist/lib` missing

Missing case proven with `dist/lib` absent, then again non-destructively by
pointing `DIST_LIB` at `dist/missing-lib` temporarily (restored after the run):

```text
[tests/package/bare-host-install-hygiene] SKIPPED: dist/lib is missing at /home/demerson/development/pdm/decaf/decaf-ts/for-angular/.agents/worktrees/c31ee946/dist/missing-lib; run `npm run build:lib` before the package tests
↓ for-angular-app tests/package/bare-host-install-hygiene.spec.ts (5 tests | 5 skipped)
[tests/package/bundle-isolation] SKIPPED: dist/lib is missing at /home/demerson/development/pdm/decaf/decaf-ts/for-angular/.agents/worktrees/c31ee946/dist/missing-lib; run `npm run build:lib` before the package tests
↓ for-angular-app tests/package/bundle-isolation.spec.ts (61 tests | 61 skipped)
Test Files 2 skipped (2)
Tests 66 skipped (66)
```

Also observed on the first run with real `dist/lib` absent: `Tests 66 skipped (66)`.

## Proof — `dist/lib` present

`npm run build:lib` produced `dist/lib` (it was absent at start of work).

```text
✓ for-angular-app tests/package/bare-host-install-hygiene.spec.ts (5 tests) 1616ms
✓ for-angular-app tests/package/bundle-isolation.spec.ts (61 tests) 3230ms
Test Files 2 passed (2)
Tests 66 passed (66)
```

## Flagged decisions

DECISION FLAGGED FOR REVIEW: skipped the whole `bundle-isolation` file (including the
pure FESM import scanner test) when `dist/lib` is missing vs letting the scanner test
run standalone — the owner decision says "the two package specs are skipped" and the
ticket recorded the whole file as failing; keeping the scanner running would still
leave the file green but not skipped.

DECISION FLAGGED FOR REVIEW: explicit reason emitted through `console.warn` at module
load plus an `(SKIPPED: reason)` suite title vs relying on `ctx.skip(note)` /
`describe.skipIf` alone — Vitest's default non-verbose reporter prints only file-level
skipped counts, so the reason would not have been visible in the test output.

## Token usage

not available

STATUS: DONE
