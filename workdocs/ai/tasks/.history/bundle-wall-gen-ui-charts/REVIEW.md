# Review — bundle wall exception for `gen-ui -> charts`

Reviewer run 2026-12-17 at head `dd004bad`, base `0d5db839`. Read-only on code.

## Diff under review

`git diff --name-only 0d5db839..HEAD` → 2 files, 9 insertions:

- `tests/package/bundle-isolation.spec.ts` — one row `'./gen-ui': ['@decaf-ts/for-angular/charts'],`
  in `CROSS_ENTRY_SPECIFIERS`, alphabetical position between `./files` and `./harness-ui`.
- `workdocs/ai/project/to-discuss-with-tiago.md` — new 8-line discussion file.

Small-fix bounds: 2 changed files (≤ 4), no one-way door, no `src/**` change, no uncommitted
tracked edits. Working tree untracked: the flow folder and a pre-existing analysis file, both
outside the deliverable.

## Proof at head

1. `npm run test:fast -- --include='../tests/package/bundle-isolation.spec.ts'`:

```
 ✓ for-angular-app  tests/package/bundle-isolation.spec.ts (61 tests) 3918ms
 Test Files  1 passed (1)
      Tests  61 passed (61)
```

Both assertions that failed at base (`:255` allowed-set and `:266` exact-equality for `./gen-ui`)
pass now. Red-at-base pair unchanged in `evidence/REPRO.md`.

2. Allowlist matches the packed FESM exactly. `grep -n '^import' dist/lib/fesm2022/decaf-ts-for-angular-gen-ui.mjs`
secondary-entry specifiers (`@decaf-ts/for-angular/…`) → only `@decaf-ts/for-angular/charts`
(plus root `@decaf-ts/for-angular`, which the exact-equality filter excludes). The row lists exactly
that one specifier: not over-broad, and the exact-equality assertion still catches any future
secondary import (it is not weakened to a subset check).

3. Source matches the documented reason: `src/gen-ui/schema.ts:3`, `src/gen-ui/sanitize.ts:199`,
   `src/gen-ui/components/genui-echart/genui-echart.component.ts:24-25` are the only
   `@decaf-ts/for-angular/charts` importers; the edge is deliberate product behaviour.

4. `rtk proxy npm run lint` → `All files pass linting.`

5. `workdocs/ai/project/to-discuss-with-tiago.md` states the owner's exception (2026-12-17), the
   reason (gen-ui renders chart surfaces through the charts entry), and the alternative (move the
   Apex family into root `src/lib`, keep the `charts` wrappers as re-exports). References verified to
   exist: `TICKET-17-12-2026-01-gen-ui-bundle-wall-omits-the-charts-entr.md`, and
   `workdocs/ai/analisys/apex-vs-echarts-2026-12-16.md` §4.6 / §4.7 / §5 (`:261`, `:288`, `:326`).
   No invented facts.

6. Commit message conforms to the repo format: `DECAF-26 fix(tests): …`, ticket line, `Status: in review`,
   no attribution lines.

## `code-reviewer` pass (skill at `/home/demerson/development/saaskit/utils/ai/skills/code-reviewer/SKILL.md`)

Loaded `rules/universal.md` and `languages/typescript.md`. Findings: none.

- No security, async, resource or exception-handling surface in a test registry row plus docs.
- No `any`, no suppression comments, no skipped or weakened test; the exact-equality contract
  remains the guard.
- Decaf rule "no weakened/skipped tests to force green" holds: the assertion still compares the
  full list, and the registry row is the sanctioned exception mechanism.
- "Hardcoded value in tests" false positive applies: the row is the expected value, by design.

## Notes (non-blocking)

- The analysis file `workdocs/ai/analisys/apex-vs-echarts-2026-12-16.md` referenced by the new
  discussion file is untracked in git (pre-existing, out of this diff). The link resolves on disk;
  if the discussion is read from a fresh checkout before that file is committed, the reference
  dangles.

## Verdict

APPROVED. No blocking findings.
