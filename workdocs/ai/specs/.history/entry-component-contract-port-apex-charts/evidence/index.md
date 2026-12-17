# Evidence index — apex charts contract slice

Planning tree: 2026-12-16, base commit `dee91418f5c6e20bacaaaa587503e409ababd522`
(`roadmap.md` and `evidence/inventory.tsv` carry the orchestrator's rows 18/19 assignment and were
not written by this spec).

No screenshot is produced, stored or indexed (`POLICY.md`, 2026-12-16). Evidence is the mechanical
contract gate, the deterministic specs and the gate commands below, with their real output.

## Planner baselines (command → real output)

1. `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'`

```text
✓ for-angular-app src/charts/direct-apex-wrapper-import.spec.ts (1 test) 5ms
✓ for-angular-app src/charts/components/apex/apex-chart.component.spec.ts (3 tests) 1363ms
   ✓ keeps the labels horizontal on a wide host and rotates them once the host is narrower than 480px (BUG-23-11-2026-09) 1096ms
✓ for-angular-app src/charts/components/apex/apex-families.spec.ts (15 tests) 2501ms
   ✓ renders its own family with the design tokens by default 789ms
Test Files  5 passed (5)
     Tests  49 passed (49)
  Duration  5.19s
vite-runner memory (8 workers): min: 0.0 GB, avg: 2.9 GB, max: 5.1 GB
```

2. `npx tsc -p tsconfig.spec.json --noEmit` → `TypeScript: No errors found`, exit 0.

3. `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → `TypeScript: No errors found`, exit 0.

4. `rtk proxy npm run lint` → `Linting "for-angular"...` / `All files pass linting.`, exit 0.

5. `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` →
   `check-roadmap: 173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded`, exit 0.

6. `node workdocs/ai/specs/features/entry-component-contract-port-apex-charts/check-apex-charts-contract.mjs` →
   `check-apex-charts-contract: rows 18, 19 assigned to entry-component-contract-port-apex-charts`, exit 0.

7. `node workdocs/ai/specs/features/entry-component-contract-port-apex-charts/check-apex-charts-contract.mjs --contract`
   → red by design before implementation, 25 errors, exit 1. First and last lines:

```text
ERROR contract: src/charts/components/apex/apex-chart/apex-chart.component.ts is missing
ERROR contract: src/charts/components/apex/apex-chart/apex-chart.component.html is missing
...
ERROR contract: the Apex base still sits at the flat path src/charts/components/apex/apex-chart.component.ts
check-apex-charts-contract: 25 error(s)
```

8. `python3 validate_plan.py <plan.md> --root <repo>` (from the spec-lean skill's `scripts/`)
   → `validate_plan: 0 error(s), 0 warning(s)`, exit 0.

9. `python3 validate_checks.py <checks.md> --root <repo>` (same) →
   `validate_checks: 0 error(s), 0 warning(s)`, exit 0.

## Planner gate findings

- **README defect (fixed by this spec's S1):** the family README's Tests command
  (`npx ng test for-angular-app --no-watch --include='**/charts/components/apex/**'`) makes the
  custom esbuild builder match `README.md` and fail with
  `No loader is configured for ".md" files: src/charts/components/apex/README.md`. The scoped
  command recorded in `checks.md` uses `**/*.spec.ts` globs in ONE `test:fast` call.
- **`@decaf-ts/for-angular` counterpart (read-only inspection):** the base component differs only by the
  `APEX_DEFAULT_TYPE` default-type refactor (`guessType` → `return APEX_DEFAULT_TYPE` at
  `src/charts/components/apex/apex-chart.component.ts:109`); the bar wrapper, README and spec are
  byte-identical (`diff -q` prints "identical"). No partial migration exists beyond this checkout.

## Implementer block (filled by the implementer at the reviewed HEAD)

Worktree `.claude/worktrees/eccp-wave2`, branch `spec/entry-component-contract-port-program`,
2026-12-16, after both slices (S1 `e329bf4f`, S2 committed with this evidence).

| Gate | Command | Output |
| --- | --- | --- |
| unit-lib | `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'` | `Test Files 6 passed (6)` / `Tests 52 passed (52)` / `Duration 6.96s`, exit 0 (rerun at HEAD) |
| lint | `rtk proxy npm run lint` | `Linting "for-angular"...` / `All files pass linting.`, exit 0 |
| spec-types | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| lib-types | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| contract | `node .../check-apex-charts-contract.mjs --contract` | `check-apex-charts-contract: rows 18, 19 assigned to entry-component-contract-port-apex-charts, contract green`, exit 0 |
| contract-state | `node .../check-apex-charts-contract.mjs` | `check-apex-charts-contract: rows 18, 19 assigned to entry-component-contract-port-apex-charts`, exit 0 |
| roadmap | `node .../entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded`, exit 0 |

Byte-identity proof (C2):

```text
$ git diff --no-index src/charts/components/echarts/chart.component.html src/charts/components/apex/apex-chart/apex-chart.component.html
(no output) exit 0
$ git diff --no-index src/charts/components/echarts/chart.component.scss src/charts/components/apex/apex-chart/apex-chart.component.scss
(no output) exit 0
```

New contract tests over the 49 baseline tests (C6, C9): the every-slot DOM walk in
`src/charts/components/apex/apex-chart/apex-chart.component.spec.ts` (1 test) and the bar wrapper
contract in `src/charts/components/apex/bar/apex-bar-chart.component.spec.ts` (2 tests).
