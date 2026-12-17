# Evidence index — apex radar and radial wrapper contract slice

Planning tree: 2026-12-17, base commit `abba34bc` (branch `newForAngularMigrations`;
`roadmap.md` and `evidence/inventory.tsv` carry the orchestrator's rows 22/23 assignment and were
not written by this spec).

No screenshot is produced, stored or indexed (`POLICY.md`, 2026-12-16). Evidence is the mechanical
contract gate, the deterministic specs and the gate commands below, with their real output.

## Planner baselines (command → real output)

1. `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'` → exit 0:

```text
✓ for-angular-app src/charts/components/apex/apex-chart/apex-chart.component.spec.ts (4 tests) 1679ms
✓ for-angular-app src/charts/components/apex/line/apex-line-chart.component.spec.ts (4 tests) 1748ms
✓ for-angular-app src/charts/components/apex/apex-families.spec.ts (15 tests) 2660ms
Test Files  8 passed (8)
     Tests  65 passed (65)
  Duration  5.79s
vite-runner memory (8 workers): min: 0.8 GB, avg: 3.2 GB, max: 6.2 GB
```

2. `npx tsc -p tsconfig.spec.json --noEmit` → exit 0, no diagnostics.

3. `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0, no diagnostics.

4. `rtk proxy npm run lint` → `Linting "for-angular"...` / `All files pass linting.`, exit 0.

5. `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` →
   `check-roadmap: 173 rows, 48 ported, 18 pending, 62 done, 8 in spec, 37 excluded`, exit 0.

6. `node workdocs/ai/specs/features/entry-component-contract-port-apex-radar-radial/check-apex-radar-radial-contract.mjs` →
   `check-apex-radar-radial-contract: rows 22, 23 assigned to entry-component-contract-port-apex-radar-radial`, exit 0.

7. `node workdocs/ai/specs/features/entry-component-contract-port-apex-radar-radial/check-apex-radar-radial-contract.mjs --contract`
   → red by design before implementation, 4 errors, exit 1:

```text
ERROR contract: ngx-decaf-apex-radar-chart lacks src/charts/components/apex/radar/apex-radar-chart.component.spec.ts
ERROR contract: ngx-decaf-apex-radial-chart lacks src/charts/components/apex/radial/apex-radial-chart.component.spec.ts
ERROR contract: the family README Tests section does not name apex-radar-chart.component.spec.ts
ERROR contract: the family README Tests section does not name apex-radial-chart.component.spec.ts

check-apex-radar-radial-contract: 4 error(s)
```

8. `python3 validate_plan.py <plan.md> --root <repo>` (from the spec-lean skill's `scripts/`) →
   `validate_plan: 0 error(s), 0 warning(s)`, exit 0.

9. `python3 validate_checks.py <checks.md> --root <repo>` (same) →
   `validate_checks: 0 error(s), 0 warning(s)`, exit 0.

## Planner gate findings

- **`saaskit/angular` counterpart (read-only inspection):** both wrappers there are the pre-port
  versions (`templateUrl: '../../echarts/chart.component.html'`, base from the flat
  `../apex-chart.component`, no specs). The local files are already updated and carry no artifact
  the reference lacks; nothing is migrated further.
- **Roadmap gap reading:** the rows' gap list (`no html; no scss; no theme.ts; no spec; no
  IDecafComponent/base`) is an audit view of inherited artifacts. Rows 19-21 established that a
  wrapper inherits the family artifacts and carries only its class and its contract spec; `no
  IDecafComponent/base` is an audit false positive because the wrapper extends
  `DcfApexChartComponent`, whose parent is `DcfFormDirective`.
- **Entry README and story are already true:** `src/charts/README.md:224` already states that every
  wrapper selects its family (corrected by the line-pie slice), and
  `src/stories/charts/apex-chart.stories.ts` already registers radar and radial with their entries
  and the `Dark mode` entry. Only the family README Tests list is owed.
- **Radar/radial labels surface:** both builders emit top-level `labels`; ApexCharts copies them
  into `labelData.labels` for the spokes/ring names (`node_modules/apexcharts/src/modules/Data.js:1529`),
  and `w.config.labels` is the merged-options path the pie spec already proves. The specs assert
  `w.config.labels`; a probe deviation goes to the implementer block below if the live instance
  keeps them elsewhere.

## Implementer block (filled by the implementer at the reviewed HEAD)

Worktree and branch: `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/.claude/worktrees/wave5`,
branch `spec/wave5`, base commit `abba34bc`. Commands run from the worktree root, one heavy job at a
time, with the real output below.

### S1 — radar wrapper contract (commit `f6063ad5`)

`npm run test:fast -- --include='**/charts/components/apex/radar/apex-radar-chart.component.spec.ts'` → exit 0:

```text
✓ for-angular-app src/charts/components/apex/radar/apex-radar-chart.component.spec.ts (2 tests) 1167ms
Test Files  1 passed (1)
     Tests  2 passed (2)
  Duration  3.60s
```

### S2 — radial wrapper contract and documentation

Scoped apex run, `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'` → exit 0:

```text
Test Files  10 passed (10)
     Tests  69 passed (69)
  Duration  5.86s
```

Lint, `rtk proxy npm run lint` → exit 0:

```text
Linting "for-angular"...

All files pass linting.
```

Spec typecheck, `npx tsc -p tsconfig.spec.json --noEmit` → exit 0: `TypeScript: No errors found`.

Lib typecheck, `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0: `TypeScript: No errors found`.

Contract gate with the orchestrator's rows 22/23 assignment applied locally (the assignment lives
uncommitted in the planning tree; this worktree branch does not carry it — see `REPORT.md`,
flagged decisions). The two shared files were reverted after the run and are not part of either
commit.

`node .../check-apex-radar-radial-contract.mjs` → exit 0:

```text
check-apex-radar-radial-contract: rows 22, 23 assigned to entry-component-contract-port-apex-radar-radial
```

`node .../check-apex-radar-radial-contract.mjs --contract` → exit 0:

```text
check-apex-radar-radial-contract: rows 22, 23 assigned to entry-component-contract-port-apex-radar-radial, contract green
```

Without the assignment applied (plain branch HEAD), the same two commands report only the four
status-row errors and no contract error:

```text
ERROR roadmap row 22 status is 'pending', expected 'in spec entry-component-contract-port-apex-radar-radial'
ERROR inventory row 22 status is 'pending', expected 'in spec entry-component-contract-port-apex-radar-radial'
ERROR roadmap row 23 status is 'pending', expected 'in spec entry-component-contract-port-apex-radar-radial'
ERROR inventory row 23 status is 'pending', expected 'in spec entry-component-contract-port-apex-radar-radial'
```

`node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` → exit 0:

```text
check-roadmap: 173 rows, 48 ported, 24 pending, 62 done, 2 in spec, 37 excluded
```

(Counts differ from the planner baseline because only this lane's assignment exists on
`spec/wave5`; the other lanes' assignments stay in the planning tree.)

Deviations: none — `w.config.labels` is the live surface for both families, as planned. No
screenshot produced (`POLICY.md`, 2026-12-16).
