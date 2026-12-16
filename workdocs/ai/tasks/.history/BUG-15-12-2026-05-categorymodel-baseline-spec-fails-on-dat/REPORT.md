# REPORT — BUG-15-12-2026-05

**Base commit:** 4b79a90aa9eacbd0e2724f06d1514cedcaa6f87a

## Playbook: small-fix

Route: bug (`workdocs/ai/artifacts/BUG-15-12-2026-05-categorymodel-baseline-spec-fails-on-dat.md` is the source, not duplicated).

## Evidence

- `evidence/REPRO.md` — reproduced 1/1, deterministic.
- `evidence/baseline-test-app.log`, `evidence/baseline-gates.log`.

## Decision

Narrowest layer: the stale assertion in `src/app/models/CategoryModel.spec.ts:178`.

The implementation is correct under the documented contract: `SessionRamAdapter` persists a
plain JSON snapshot (no Date replacer/reviver, LESSONS L-077), so the hydrated raw map keeps
`createdAt`/`updatedAt` as ISO strings; `Model.build` rehydrates them through the
`@timestamp`/`@date` setter into real `Date` instances, and `hasErrors()` returns `undefined`
(no validation errors). The test's own comment (lines 163-169) states exactly this
("the record still builds without validation errors after an UPDATE"), but the final
assertion demands a validation-error map ("Invalid type. Expected Date, received string")
that cannot materialize while the setter works. Cross-checked in node against the installed
`@decaf-ts/*` packages (`evidence/REPRO.md` → Cross-check).

Implementer changes only the final assertion to assert the intended contract: built model
has no validation errors (`hasErrors()` is `undefined`) and its `createdAt`/`updatedAt` are
`Date` instances preserving the original instants (`getTime()`). No production code change.

DECISION FLAGGED FOR REVIEW: fix the spec expectation (`CategoryModel.spec.ts:178`) vs alter production validation or `SessionRamAdapter` serialization — the spec comment, LESSONS L-077, and the project instructions Gotchas define plain-JSON raw strings rehydrated by the `@date` setter as the intended contract; validation rejecting string dates (or restoring Dates in the raw map) would contradict that contract.

## Baseline gates (at base 4b79a90a)

- App tests: `npm run test:app -- --include='app/models/CategoryModel.spec.ts'` → 75 files:
  73 passed, 2 failed; 439 tests: 426 passed, 13 failed (26.69s). In scope:
  `src/app/models/CategoryModel.spec.ts` 1 failure at line 178. Out of scope baseline:
  `src/app/models/ngx-providers.spec.ts` 12 failures, owned by BUG-15-12-2026-02.
- Lint: `rtk proxy npm run lint` → All files pass linting.
- Spec typecheck: `npx tsc --noEmit -p tsconfig.spec.json` → exit 0.

## Complexity

2 — one spec file, one inverted assertion, no production code, no one-way door, cheap
deterministic proof (`npm run test:app`).

## Tokens

- planner: not available
- implementer: not available (harness exposes no token counts to this delegate)

## Resolution

- Layer: spec only, `src/app/models/CategoryModel.spec.ts`, last assertion of
  `updates a reloaded CategoryModel while preserving its Date timestamp`. No production
  change, per `## Decision`.
- Change: replaced the stale validation-error-map assertion with the intended contract:
  `Model.build(updated, CategoryModel.name).hasErrors()` is `undefined`; `createdAt` and
  `updatedAt` are `Date` instances whose `getTime()` equals the original `createdAt` instant.
  The explanatory comment above the test is unchanged.
- Cast: the built model is typed `Model<false>`, so it is cast `as unknown as CategoryModel`
  to read the audit fields. The inherited `createdAt`/`updatedAt` come from `AppBaseModel`.

### Proof: before (verbatim, failing)

Single failing assertion at the old line 178 (`npm run test:app -- --include='app/models/CategoryModel.spec.ts'`):
`4 tests | 1 failed` on `updates a reloaded CategoryModel while preserving its Date timestamp`.

### Proof: after

- `npm run test:app` (CategoryModel spec): `CategoryModel.spec.ts` no longer in the failure
  list. Whole `src/app` run: `Test Files 2 failed | 73 passed (75)`, `Tests 13 failed | 426 passed (439)`.
  Remaining failures, both outside this change:
  - `src/app/models/ngx-providers.spec.ts`: 12 failures, baseline owned by BUG-15-12-2026-02.
  - `src/app/pages/harness/dsw-workspace/dsw-workspace.page.spec.ts` line 196: 1 failure
    (`keeps the composer draft ... with every slot`). Not touched by this task; in the shared
    checkout, likely another task's work in progress. Not fixed here.
- `npx tsc --noEmit -p tsconfig.spec.json`: exit 0.
- `rtk proxy npm run lint`: `All files pass linting.`

## Changed files

- `src/app/models/CategoryModel.spec.ts` (modified, spec assertion only)
- `workdocs/ai/tasks/BUG-15-12-2026-05-categorymodel-baseline-spec-fails-on-dat/REPORT.md` (this section)

## Deviations

- First attempt used `rebuilt.createdAt` directly and failed typecheck (TS2339 on `Model<false>`);
  fixed with the typed cast above. Caught by the scoped run before commit.
- Scoped `--include` is ignored by `test:fast` (whole `src/app` suite runs), same as baseline.

## Flagged decisions

DECISION FLAGGED FOR REVIEW: fix the spec expectation (`CategoryModel.spec.ts`) vs alter production
validation or `SessionRamAdapter` serialization — carried from `## Decision`, no new decision made here.

## Documented symbols

- None. Only an assertion in an existing test changed; no JSDoc-bearing symbol was touched.
