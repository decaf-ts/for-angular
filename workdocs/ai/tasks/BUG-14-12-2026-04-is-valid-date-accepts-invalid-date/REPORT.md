# REPORT — BUG-14-12-2026-04 (isValidDate accepts an Invalid Date)

**Base commit:** b0e8eaad836fcd261da8501a380e4055536fa3f2
**Playbook:** session-pickup → bug-fix (`~/.claude/skills/skt-teams/references/playbooks/session-pickup.md`, then `bug-fix.md`)
**Route:** bug (open artifact `workdocs/ai/artifacts/BUG-14-12-2026-04-is-valid-date-accepts-invalid-date.md` is the source, not rewritten)

## Pickup

Resumed from the planner-only attempt committed at `f8f6e8b54` (original reproduction base `650faf82`).

- **Inherited (with proof on disk):** reproduction 1/1 and its log (`evidence/REPRO.md`,
  `evidence/repro-run.log`); root cause at
  `node_modules/@decaf-ts/decorator-validation/lib/esm/utils/dates.js:217-221` (installed 1.26.1:
  `date && Object.prototype.toString.call(date) === "[object Date]" && !Number.isNaN(date)`);
  repo impact scan (no `src/` import of the package `isValidDate`; correct local `isValidDate` at
  `src/lib/shared/helpers.ts:394-412`; inline workaround at
  `src/lib/services/NgxFormService/NgxFormService.ts:891-892`); upstream `for-angular` has the same
  exposure; three-lens proposals (`evidence/PROPOSALS.md`: P1 n/a, P2 boundary guard, P3 upstream
  fix).
- **Already landed after that attempt (do not redo):** `src/lib/shared/helpers.spec.ts:110-124`
  already covers `isValidDate` (Invalid Date rejected, valid Date/ISO accepted, non-dates rejected)
  — added in commit `307e59c6`; `src/lib/services/NgxFormService/NgxFormService.spec.ts:373-411`
  already covers an invalid DATE format and `new Date('not-a-date')` seeding as `undefined`
  (TICKET-14-12-2026-08). The P2 proposal's "add helpers.spec.ts coverage" is already satisfied.
- **Redone at the new HEAD (`evidence/pickup-repro-head.log`):** the package reproduction still
  prints `isValidDate(invalid): true` (`evidence/pickup-boundary-probe.log` also records the
  package `formatDate` TypeError on an Invalid Date); installed package is 1.26.1; published latest
  `1.26.2` tarball was inspected and still contains `!Number.isNaN(date)` at
  `lib/esm/utils/dates.js:217-221`; read-only inspection of the sibling checkout
  `../decorator-validation` (a separate repository, master) shows uncommitted working-tree changes
  fixing it to `!Number.isNaN(date.getTime())` with package tests and its own
  `workdocs/ai/artifacts/BUG-14-12-2026-01-is-valid-date-accepts-invalid-date.md` — out of this
  repository, never edited.
- **Pending (resumed here → `bug-fix`):** owner instruction (2026-12-21) overrides the earlier
  P3-only recommendation: no bug stays open; because the root fix belongs to
  `@decaf-ts/decorator-validation` (another package/repository), plan the closest safe closure
  inside this repository. Chosen: P2 boundary guard (see `## Decision`), baseline gates, and the
  implementer/reviewer prompt files.

## Reproduction

Reproduced **1/1** at `650faf82` and re-verified **1/1** at `b0e8eaad` (invalid-Date case; the
valid-Date control returns the correct `true`). Evidence: `evidence/REPRO.md`,
`evidence/repro-run.log`, `evidence/pickup-repro-head.log`.

```bash
node -e "
const dv = require('@decaf-ts/decorator-validation');
const d = new Date('not-a-date');
console.log('dv.isValidDate exists:', typeof dv.isValidDate);
console.log('d.toString():', d.toString());
console.log('dv.isValidDate(new Date(\"not-a-date\")):', dv.isValidDate(d));
console.log('dv.isValidDate(new Date(\"2026-01-15\")):', dv.isValidDate(new Date('2026-01-15')));
console.log('Number.isNaN(d):', Number.isNaN(d), 'Number.isNaN(d.getTime()):', Number.isNaN(d.getTime()));
"
```

Output:

```
dv.isValidDate exists: function
d.toString(): Invalid Date
dv.isValidDate(new Date("not-a-date")): true
dv.isValidDate(new Date("2026-01-15")): true
Number.isNaN(d): false Number.isNaN(d.getTime()): true
```

Correct state for the package helper: `isValidDate(new Date('not-a-date'))` returns falsy. Broken
state: returns `true`. The in-repository verification surface (closure) is recorded in
`evidence/REPRO.md` § "In-repository verification surface".

## Hypotheses

- **H1 (artifact hypothesis, kept):** the defect is `!Number.isNaN(date)` in
  `@decaf-ts/decorator-validation` `isValidDate` (`dates.js:217-221`). Evidence: the line inspected
  in node_modules 1.26.1, in the published 1.26.2 tarball, and `Number.isNaN(date)` is `false` for
  a Date while `Number.isNaN(date.getTime())` is `true`.
- **H2 (dropped):** a `src/` caller relies on the broken package export. `grep -rn "isValidDate"
  src` finds only the repo's own correct helper (`helpers.ts:394`, used by `helpers.ts:438,498`)
  and the workaround comment in `NgxFormService.ts:891`.
- **H3 (dropped):** the repo's local helper is also defective. `helpers.spec.ts:110-124` passes:
  `isValidDate(new Date('not-a-date')) === false`, valid Date/ISO === true, non-dates === false.
- **H4 (dropped):** a newer published version already fixes it. Published 1.26.2 tarball still has
  `!Number.isNaN(date)`.
- **H5 (dropped):** bumping the dependency fixes it. `package.json` already allows `^1.26.1`; the
  latest published 1.26.2 is still broken, and no fixed release exists to pin.

## Root cause

Confirmed at `node_modules/@decaf-ts/decorator-validation/lib/esm/utils/dates.js:217-221`
(`@decaf-ts/decorator-validation` 1.26.1, locked in `package-lock.json`; same code in published
1.26.2):

```js
export function isValidDate(date) {
    return (date &&
        Object.prototype.toString.call(date) === "[object Date]" &&
        !Number.isNaN(date));
}
```

`Number.isNaN` does not coerce a Date; for any Date object `Number.isNaN(date)` is `false`, so
`!Number.isNaN(date)` is always `true`. The intended numeric-time check (`date.getTime()`) is
never applied. The package's `parseDate` calls it at `dates.js:343`; the exported `isValidDate`
is the public defect. Repo impact is bounded: no `src/` file imports the package `isValidDate`;
`seedDate` already rejects an Invalid Date locally before calling `formatDate` (which throws
`TypeError: Cannot read properties of undefined (reading 'substr')` on an Invalid Date).

## Upstream comparison

The prompt's upstream path `.` resolves to the same working checkout. Compared instead against the
upstream branch `DECAF-26_newForAngular` (`be29ebbf`), the installed package, the published latest
package, and the sibling `../decorator-validation` checkout:

- `ValidatorFactory.ts`, `constants.ts`, `helpers.ts` match upstream branch byte-for-byte (no
  diff); `NgxFormService.ts` differs only by unrelated changes, and upstream already carries the
  same `seedDate` workaround.
- `package.json` on upstream pins the same `@decaf-ts/decorator-validation` `^1.26.1`;
  installed/locked 1.26.1; `npm view` latest 1.26.2 still has the defective line.
- The sibling `../decorator-validation` repository (separate checkout, master) already contains
  an uncommitted working-tree fix (`!Number.isNaN(date.getTime())`) with unit tests and its own
  artifact `BUG-14-12-2026-01-is-valid-date-accepts-invalid-date.md`; it is not committed or
  released and is out of this repository (never edited).

Conclusion: the real root-cause fix belongs to the external `@decaf-ts/decorator-validation`
package/repository; upstream `for-angular` has the same exposure.

## Proposals

Full text: `evidence/PROPOSALS.md` (from the earlier attempt's proposals subagent, three fixed
lenses; not redone in pickup because the file is on disk).

- **P1 — minimal and local: n/a.** The symptom is inside the installed read-only package and the
  repo has no local call site of the defective export; editing `node_modules` is prohibited.
- **P2 — at the boundary (local defensive guard):** centralize `NgxFormService.seedDate` on the
  existing local `isValidDate`; add `helpers.spec.ts` coverage (already landed in `307e59c6`);
  add an ESLint import restriction against the broken package export. Files:
  `NgxFormService.ts`, `helpers.ts` (no behavior change), `helpers.spec.ts`, optional lint config.
  Blast radius: local `isValidDate` callers; no source imports the package function. Risk: low,
  no behavioral change; does not fix the package export.
- **P3 — structural (upstream root-cause fix):** change `!Number.isNaN(date)` to
  `!Number.isNaN(date.getTime())` in `@decaf-ts/decorator-validation`, add package unit tests,
  release, bump `package.json`/`package-lock.json`, remove the `seedDate` workaround, add a
  dependency-contract spec. External package/repository work; low code risk, medium coordination
  risk from the external release and dependency bump.

## Decision

**Chosen: P2 — boundary guard inside this repository.** The root-cause fix (P3) belongs to
`@decaf-ts/decorator-validation`, a separate package/repository; published 1.26.1 and 1.26.2 both
still carry the defect, editing `node_modules` or another repository is forbidden, and there is no
fixed release to bump to. The package-level reproduction therefore stays `true` at the head until
upstream ships the fix; that is documented external evidence, not a for-angular regression. Per the
owner instruction (2026-12-21), the closest safe closure inside this repository is the P2 boundary
guard:

1. `src/lib/services/NgxFormService/NgxFormService.ts` — in `seedDate` (lines `891-892`), import
   and use the repository's own `isValidDate` from `src/lib/shared/helpers.ts:394-412` instead of
   the inline `Number.isNaN(date.getTime())` check, and update the comment to name
   `BUG-14-12-2026-04` and the package defect. Behavior is equivalent for Date values: the local
   helper rejects Invalid Date and accepts a valid Date.
2. `eslint.config.mjs` — extend the existing `no-restricted-imports` rule with one more path entry
   restricting only the named import `isValidDate` from `@decaf-ts/decorator-validation` (error
   message points at the local helper and `BUG-14-12-2026-04`). The existing
   `@decaf-ts/integrations/graph` entry stays intact. This prevents new source code from relying on
   the broken package export while it remains broken.

No changes to `helpers.ts`, `helpers.spec.ts` or `NgxFormService.spec.ts` are needed: the local
helper and invalid-Date seed behavior already have regression coverage (see `## Regression test`).
Do not bump the dependency (no fixed version), do not remove the `seedDate` workaround, and do not
edit `node_modules`, the sibling repository, the bug artifact or `package.json`/`package-lock.json`.
The rule is the narrowest safe layer in this repo: `seedDate` is the sole boundary where external
date input reaches the package pipeline, and the lint rule closes the import path for future code.

## Regression test

**not needed:** this change swaps an equivalent inline validity check for the already-tested local
`isValidDate` (`src/lib/shared/helpers.ts:394-412`) and adds a lint barrier; no runtime behavior is
new. Existing tests already guard the boundary and fail if `seedDate` trusts the broken package
helper: `src/lib/shared/helpers.spec.ts:110-124` (`rejects an Invalid Date`) and
`src/lib/services/NgxFormService/NgxFormService.spec.ts:404-411` (`seeds an invalid Date as
empty`). The external package export itself cannot be asserted green in this repository while
1.26.1/1.26.2 are published broken (its `true` is expected evidence, see `evidence/REPRO.md`).

## Complexity

- Score: 2
- Justification: 2 repository files to change (`NgxFormService.ts`, `eslint.config.mjs`; plus the
  task `REPORT.md`), 0 one-way doors, no new dependency or contract, affected gates are 2 spec
  files (59 tests) + 2 typechecks + lint; low regression risk (behavior-equivalent helper swap +
  lint restriction; upstream package untouched).

## Order

Sequential: one implementer run, fix commit (`fix`) then report commit (`docs`); no parallel work.

## Baseline gates (planner, HEAD b0e8eaad + other tickets' unrelated uncommitted edits)

- `npm run test:fast -- --include='lib/services/NgxFormService/NgxFormService.spec.ts' --include='lib/shared/helpers.spec.ts'`:
  2 files, 59 tests passed, 2.18s, exit 0 (`evidence/planner-baseline-vitest.log`).
- `npx tsc -p tsconfig.spec.json --noEmit`: exit 0; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`:
  exit 0 (`evidence/planner-baseline-tsc.log`).
- `rtk proxy npm run lint`: `All files pass linting.`, exit 0 (`evidence/planner-baseline-lint.log`).
- Dev server `http://localhost:8110/`: HTTP 200 (owner-run; not required for this non-UI task,
  never started/stopped/restarted; never `ng serve`).

## Tokens

- planner: not available
- implementer: not available

STATUS: DONE

## Implementer completion

### What changed and why

- `src/lib/services/NgxFormService/NgxFormService.ts`: imported `isValidDate` from
  `../../shared/helpers` and replaced `seedDate`'s inline `!date || Number.isNaN(date.getTime())`
  guard with `!date || !isValidDate(date)`, with the comment updated to name
  `BUG-14-12-2026-04` and the package defect. Behavior for Date values is equivalent (the local
  helper rejects an Invalid Date and accepts a valid Date); it centralizes the boundary guard on
  the repository's own tested helper. `seedDate`'s JSDoc already stated that an invalid result
  yields `undefined`, so it needed no change.
- `eslint.config.mjs`: appended a second path entry to the existing `no-restricted-imports` rule
  restricting only the named import `isValidDate` from `@decaf-ts/decorator-validation`, with the
  message pointing at the local helper and `BUG-14-12-2026-04`. The existing
  `@decaf-ts/integrations/graph` entry is unchanged.

Documented symbols: `NgxFormService.seedDate` (inline comment updated; JSDoc verified still
accurate).

### REPRO output before (head `b0e8eaad`, `evidence/pickup-boundary-probe.log`) and after (`evidence/implementer-after-repro.log`), verbatim

Before:

```
package isValidDate(invalid): true
formatDate threw: TypeError: Cannot read properties of undefined (reading 'substr')
```

After:

```
package isValidDate(invalid): true
formatDate threw: TypeError: Cannot read properties of undefined (reading 'substr')
```

The package-level symptom remains `true`, as expected per `## Decision` (external defect in
`@decaf-ts/decorator-validation`, no fixed release exists; boundary guard delivered instead).

### Gates (implementer, after fix)

1. Scoped unit tests:
   `npm run test:fast -- --include='lib/services/NgxFormService/NgxFormService.spec.ts' --include='lib/shared/helpers.spec.ts'`
   — 2 files, 59 tests passed, exit 0, 26.1s (`evidence/implementer-after-vitest.log`).
2. Typechecks:
   `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
   — exit 0 for both, 18.4s (`evidence/implementer-after-tsc.log`).
3. Lint: `rtk proxy npm run lint` — `All files pass linting.`, exit 0, 12.9s
   (`evidence/implementer-after-lint.log`).
4. External/boundary repro at the head — `package isValidDate(invalid): true`, `formatDate threw:
   TypeError: ...substr`, exit 0, expected external evidence (`evidence/implementer-after-repro.log`).

### Commits

- `DECAF-26 fix(ngx-form-service): guard invalid date seeds against broken package isValidDate`
  (`src/lib/services/NgxFormService/NgxFormService.ts`, `eslint.config.mjs`).
- `DECAF-26 docs(task): record BUG-14-12-2026-04 completion report` (this file).

### Deviations and flagged decisions

None.

STATUS: DONE
