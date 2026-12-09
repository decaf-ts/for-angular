---
author: claude/haiku-4-5-20251001
session: unknown
date: 2026-09-30
resolved_by: "zcode/GLM-5.3-Flash"
resolved_session: "sess_df8818db-0907-4ee0-bb93-73d584dc9cc8"
resolved_at: "2026-10-02"
resolution: "wontfix"
resolution_note: "Root cause diagnosed 2026-10-02: the Angular unit-test builder runs vitest with isolate:false (plugins.js default), so all spec files in a worker share one module registry \u2014 singletons (Adapter.current, Model.register, engine registry, window/document state) leak across files and failures rotate with file-to-worker assignment (15-run batch: 10 green then 5 red; fixed-order runs 3/3 red, 2-4 files each). The reported victim repository.directive.spec itself passed 15/15 (bundle recomposed by the restructuring); the live family is the REV-06 engine/renderer pair and order-sensitive DOM/focus/instanceof assertions. The cure (isolate:true via runnerConfig) was tested and rejected by user decision the same day; latent flake accepted and documented \u2014 reopen if it bites."
---

# BUG: DcfRepositoryDirective suite-level intermittent failure in full test run

## What was being done

Testing the route guard feature (commit 637fced: `feat(routes): uiguard route keys and visibleWhen directive`) and running the full test suite with `npx ng test app --watch=false` to verify no regressions.

## Symptom and evidence

The `src/lib/directives/repository.directive.spec.ts` file (describe block `DcfRepositoryDirective`) fails intermittently at the suite level during full test runs, but passes consistently when run in isolation.

**Reproduction:**
- Full suite: `npx ng test app --watch=false` → Observed 1 of 4 full runs reported `1 failed | 106 passed` files with suite-level failure (6 tests skipped)
- Other 3 runs: `107 files | 1372 tests green`
- Isolated: `npx ng test app --watch=false --include='**/repository.directive.spec.ts'` → Passes consistently (6/6 tests)

**Evidence:**
- The failing file was not touched by the change being tested (commit 637fced handles routes only)
- Failure is not deterministic (3 of 4 runs pass)
- File passes when isolated from the full suite bundle

## Suspected root cause (unverified)

Shared singleton state leaking between spec files in the single esbuild test bundle. The `decaf-angular-testing` skill already notes this risk: unit specs run through one esbuild bundle, and module-level singleton state (such as `Adapter.current`, `NgxRenderingEngine` registry) is not cleaned between suites, allowing earlier specs to poison later ones when they assume initial state.

## Suggested fix and next steps

1. **Capture the error message** on a failing full-suite run to identify which singleton state is corrupted (look for error shapes from Adapter initialization, engine registration, or form service state)
2. **Trace backward** from the failure to identify which earlier spec in the bundle does not clean up (check spec teardown blocks for missing singleton resets)
3. **Add teardown guards** in the identified spec's afterEach to reset shared state (e.g., `Adapter.current`, `NgxRenderingEngine` component registry, form control global factories)
4. **Verify** by running the full suite repeatedly until the previous flakiness disappears

**Starting point:** Run `npx ng test app --watch=false 2>&1 | tee suite-run.log` multiple times and capture the error output in a suite-run that fails; search for stack traces or initialization errors that name the corrupted singleton.

---

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.
