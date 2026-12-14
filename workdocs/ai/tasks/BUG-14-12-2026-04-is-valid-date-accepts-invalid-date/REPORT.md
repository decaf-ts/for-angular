# REPORT — BUG-14-12-2026-04 (planner, proposals only)

**Base commit (repro):** 650faf82d66ac49a64f71d2a4f43898608de119e
**Playbook:** `bug-fix` (`/home/demerson/.claude/skills/skt-teams/references/playbooks/bug-fix.md`)
**Route:** bug (open artifact is the source, not rewritten)
**Scope:** Planner steps only (reproduce, root cause, upstream comparison, proposals, recommendation). No implementer or reviewer prompt written.

## Reproduction

Reproduced **1/1** (invalid-Date case; the valid-Date control returns the correct `true`).

Evidence: `evidence/REPRO.md`, `evidence/repro-run.log`.

Command at HEAD:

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

Correct state: `isValidDate(new Date('not-a-date'))` returns falsy. Broken state: returns `true`.
Cross-check: `Number.isNaN(d)` is `false` while `Number.isNaN(d.getTime())` is `true`.

## Root cause

Confirmed at `node_modules/@decaf-ts/decorator-validation/lib/esm/utils/dates.js:217-221`
(`@decaf-ts/decorator-validation` 1.26.1, locked in `package-lock.json`):

```js
export function isValidDate(date) {
    return (date &&
        Object.prototype.toString.call(date) === "[object Date]" &&
        !Number.isNaN(date));
}
```

`Number.isNaN` does not coerce a Date; for any Date object `Number.isNaN(date)` is `false`, so
`!Number.isNaN(date)` is always `true`. The intended numeric-time check (`date.getTime()`) is
never applied. The package's internal `parseDate` calls this helper at `dates.js:343`; other
exported behavior is in the same package.

Repository impact is bounded: `grep -rn "isValidDate" src` finds only the repo's own separate,
correct `isValidDate` at `src/lib/shared/helpers.ts:394-412` (global `isNaN(date as unknown as number)`
coerces the Date to its numeric time, so Invalid Date is rejected) and the workaround comment at
`src/lib/services/NgxFormService/NgxFormService.ts:904-905` (`seedDate` checks
`Number.isNaN(date.getTime())` locally). No file under `src/` imports the package `isValidDate`.

## Upstream comparison

The prompt's upstream path `/home/demerson/development/pdm/decaf/decaf-ts/for-angular` resolves to
the same working checkout. Compared instead against the upstream branch `DECAF-26_newForAngular`
(`be29ebbf`) in this repository and the installed package:

- `ValidatorFactory.ts`, `constants.ts`, `helpers.ts` match upstream branch byte-for-byte (no diff);
  `NgxFormService.ts` differs only by the unrelated TICKET-14-12-2026-11 disabled-control change,
  and upstream already carries the same `seedDate` workaround at its lines 875-891.
- `package.json` on upstream pins the same `@decaf-ts/decorator-validation` `^1.26.1` and
  `@decaf-ts/ui-decorators` `^1.8.0`; installed and locked versions are 1.26.1 / 1.8.0.
- `npm view @decaf-ts/decorator-validation version` returns `1.26.1` as the available version at
  planning time.

Conclusion: the defect lives in the `@decaf-ts/decorator-validation` package (upstream package),
not in this repository's source; upstream `for-angular` has the same exposure. Fixing it here is
not appropriate/possible without upstream package change and dependency bump.

## Proposals

Full text: `evidence/PROPOSALS.md` (written by this planner's one proposals subagent, three fixed
lenses).

- **P1 — minimal and local: n/a.** The symptom is inside the installed read-only package and the
  repo has no local call site of the defective export; editing `node_modules` is prohibited. Files
  touched: none. Blast radius: none. Risk: none (does not fix the symptom). Test to add: none in
  this repo.
- **P2 — at the boundary (local defensive guard):** centralize on the existing local
  `isValidDate` (use it in `NgxFormService.seedDate` instead of the inline `getTime()` check),
  add `helpers.spec.ts` coverage for invalid/valid Date and existing ISO strings, optionally an
  ESLint import restriction against the package `isValidDate`. Files: `NgxFormService.ts`,
  `helpers.ts` (no behavior change expected), `helpers.spec.ts`, optional lint config. Blast
  radius: local `isValidDate` callers (`helpers.ts:438`, `:498`, `DecafFakerRepository.ts:98`,
  `list-item.component.ts:385`); no source imports the package function. Risk: low code risk,
  no behavioral change; does not fix the package export. Test: `helpers.spec.ts` direct cases +
  keep existing `NgxFormService.spec.ts` seed cases green.
- **P3 — structural (upstream root-cause fix):** change `!Number.isNaN(date)` to
  `!Number.isNaN(date.getTime())` in `@decaf-ts/decorator-validation` source, add package unit
  tests, release, bump `package.json`/`package-lock.json` here, remove the `seedDate` workaround
  comment/inline check, optionally add a dependency-contract spec calling the package export.
  Files: upstream package source/tests, `package.json`/lockfile, `NgxFormService.ts`, test file.
  Blast radius: every consumer of the package's `isValidDate` and internal `parseDate` fallback;
  the bump affects the whole workspace dependency resolution and library build. Risk: low code
  risk (one line + tests), medium coordination risk (external release/bump); rejecting Invalid
  Dates could affect callers that relied on the buggy truthy result. Test: upstream invalid/valid
  Date cases plus repo dependency-contract spec and existing seed regression.

## Recommendation

Recommend **P3 (upstream package fix), with no code change in this repository in this task**.
Rationale: the defect is entirely in `@decaf-ts/decorator-validation` 1.26.1; this repo has no
call site of the broken export and already uses an independent correct local helper plus the
`seedDate` workaround. P2 is needless churn/lint surface for a function no repo code calls and
would leave the public package API broken. Track/fix upstream, then bump the dependency and
optionally remove the local workaround once a fixed release ships.

## Complexity

- Score: 1
- Justification: 0 repo source files to change, 0 one-way doors, 0 repo checks; only an upstream
  package one-line fix plus release/bump coordination if accepted.

## Tokens

not available

STATUS: DONE
