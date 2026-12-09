# BUG-23-09-2026-05 — Migration Phase 3 checks.md proofs unproven (wrong flag, zero-matching test names)

**Date:** 2026-09-23
**Type:** Bug

## What was being done

Closing the spec `workdocs/ai/specs/features/migration-phase-3/` (Migration Phase 3 — Presentation Primitives and Layout Containers). Per its `checks.md`, each check C1–C26 has a Proof command of the form `npx ng test app --no-watch -t "<test name>"`. Proofs were being run to confirm every check before moving the spec folder to history.

## Symptom and evidence

All verified on 2026-09-23:

1. **Every Proof command fails to execute as written.** The project's `@angular/build:unit-test` builder rejects the flag: `Error: Unknown argument: t`. The correct flag for this builder is `--filter` (regex over suite/test names).

2. **Re-running all 26 checks' test-name patterns with the equivalent `npx ng test app --no-watch --filter "<name>"` matches ZERO tests in all 26 cases** (output `Tests 852 skipped (852)`). A grep over `src/lib` and `src/app` spec files confirms none of the 26 proof test names exist in any spec file. The specs that DO exist for these components use entirely different names:
   - `src/lib/components/container/container.component.spec.ts` — generic `should ...` tests
   - `src/lib/components/empty-state/empty-state.component.spec.ts` — `C24:`/`C1:`-prefixed names from a different numbering scheme
   - the card component lives at `src/lib/components/primitives/card/card.component.spec.ts`

   The checks.md proofs were never wired to the real test suite.

3. **C26** — its pipeline half (`npx tsc -p tsconfig.lib.json --noEmit`) passes, but its proof test ("Phase 3 Quality Gate") does not exist.

The verification results were recorded in the spec's own `checks.md` under "## Verification Run (2026-09-23)" — correct that date to 2026-09-23 if needed. The spec folder was NOT moved to `.history` (per protocol, closure requires all checks proven).

## Suggested fix / starting point

Either:

- (a) rewrite `checks.md` proofs to reference the actual test names in the existing specs and add the missing assertions — decorator/`@Dynamic` registration, barrel exports, dark-palette sync, and router/callback click branches are not covered by the current generic specs; or
- (b) decide the phase-3 spec is superseded and close it as obsolete.

Note: the `-t` flag problem applies to any spec in this repo authored with vitest-style `-t` proofs — audit sibling spec folders when fixing.

## Resolution

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
