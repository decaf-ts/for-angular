# Evidence index — apex line and pie wrapper contract slice

Planning tree: 2026-12-17, base commit `c41703696eb518517952ff403c38dc3f4d82cbcc`
(branch `newForAngularMigrations`; `roadmap.md` and `evidence/inventory.tsv` carry the
orchestrator's rows 20/21 assignment and were not written by this spec).

No screenshot is produced, stored or indexed (`POLICY.md`, 2026-12-16). Evidence is the mechanical
contract gate, the deterministic specs and the gate commands below, with their real output.

## Planner baselines (command → real output)

1. `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'`

```text
✓ for-angular-app src/charts/components/apex/apex-chart/apex-chart.component.spec.ts (4 tests) 1712ms
✓ for-angular-app src/charts/components/apex/apex-families.spec.ts (15 tests) 2708ms
Test Files  6 passed (6)
     Tests  52 passed (52)
  Duration  5.87s
vite-runner memory (8 workers): min: 0.7 GB, avg: 3.0 GB, max: 5.6 GB
```

2. `npx tsc -p tsconfig.spec.json --noEmit` → `TypeScript: No errors found`, exit 0.

3. `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → `TypeScript: No errors found`, exit 0.

4. `rtk proxy npm run lint` → `Linting "for-angular"...` / `All files pass linting.`, exit 0.

5. `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` →
   `check-roadmap: 173 rows, 48 ported, 26 pending, 54 done, 8 in spec, 37 excluded`, exit 0.

6. `node workdocs/ai/specs/features/entry-component-contract-port-apex-line-pie/check-apex-line-pie-contract.mjs` →
   `check-apex-line-pie-contract: rows 20, 21 assigned to entry-component-contract-port-apex-line-pie`, exit 0.

7. `node workdocs/ai/specs/features/entry-component-contract-port-apex-line-pie/check-apex-line-pie-contract.mjs --contract`
   → red by design before implementation, 5 errors, exit 1:

```text
ERROR contract: ngx-decaf-apex-line-chart lacks src/charts/components/apex/line/apex-line-chart.component.spec.ts
ERROR contract: ngx-decaf-apex-pie-chart lacks src/charts/components/apex/pie/apex-pie-chart.component.spec.ts
ERROR contract: the family README Tests section does not name apex-line-chart.component.spec.ts
ERROR contract: the family README Tests section does not name apex-pie-chart.component.spec.ts
ERROR contract: src/charts/README.md still states the family is restricted to bars
check-apex-line-pie-contract: 5 error(s)
```

8. `python3 validate_plan.py <plan.md> --root <repo>` (from the spec-lean skill's `scripts/`)
   → `validate_plan: 0 error(s), 0 warning(s)`, exit 0.

9. `python3 validate_checks.py <checks.md> --root <repo>` (same) →
   `validate_checks: 0 error(s), 0 warning(s)`, exit 0.

## Planner gate findings

- **`saaskit/angular` counterpart (read-only inspection):** both wrappers there are the pre-port
  versions (`templateUrl: '../../echarts/chart.component.html'`, base from the flat
  `../apex-chart.component`, no specs). The local files are already updated and carry no artifact
  the reference lacks; nothing is migrated further.
- **Roadmap gap reading:** the rows' gap list (`no html; no scss; no theme.ts; no spec; no
  IDecafComponent/base`) is an audit view of inherited artifacts. Row 19 established that a wrapper
  inherits the family artifacts and carries only its class and its contract spec; `no
  IDecafComponent/base` is an audit false positive because the wrapper extends
  `DcfApexChartComponent`, whose parent is `DcfFormDirective`.
- **Entry README defect (fixed by this spec's S2):** `src/charts/README.md:222-223` still states the
  family is restricted to bars, which contradicts the five wrappers and the family README at HEAD.

## Implementer block (filled by the implementer at the reviewed HEAD)

Worktree `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/.claude/worktrees/eccp-wave3`,
branch `spec/eccp-wave3`, base `c4170369`. Commands run from the worktree root, one heavy job at a
time, with the real output below.

1. `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'` → exit 0:

```text
✓  for-angular-app  src/charts/components/apex/apex-config.spec.ts (3 tests) 10ms
✓  for-angular-app  src/charts/components/apex/apex-options.spec.ts (27 tests) 21ms
✓  for-angular-app  src/charts/direct-apex-wrapper-import.spec.ts (1 test) 7ms
✓  for-angular-app  src/charts/components/apex/pie/apex-pie-chart.component.spec.ts (2 tests) 1631ms
     ✓ renders the donut type of the pie family with the design tokens and inherits the writable models and registries  1229ms
     ✓ renders every inherited theme slot in the state that renders it  401ms
✓  for-angular-app  src/charts/components/apex/line/apex-line-chart.component.spec.ts (2 tests) 1678ms
     ✓ renders the line family with the design tokens and inherits the writable models and registries  1284ms
     ✓ renders every inherited theme slot in the state that renders it  393ms
✓  for-angular-app  src/charts/components/apex/bar/apex-bar-chart.component.spec.ts (2 tests) 1688ms
✓  for-angular-app  src/charts/components/apex/apex-chart/apex-chart.component.spec.ts (4 tests) 2032ms
✓  for-angular-app  src/charts/components/apex/apex-families.spec.ts (15 tests) 3069ms
Test Files  8 passed (8)
     Tests  56 passed (56)
  Duration  8.16s
```

2. `rtk proxy npm run lint` → `Linting "for-angular"...` / `All files pass linting.`, exit 0.
3. `npx tsc -p tsconfig.spec.json --noEmit` → `TypeScript: No errors found`, exit 0.
4. `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → `TypeScript: No errors found`, exit 0.
5. `node workdocs/ai/specs/features/entry-component-contract-port-apex-line-pie/check-apex-line-pie-contract.mjs --contract` →
   `check-apex-line-pie-contract: rows 20, 21 assigned to entry-component-contract-port-apex-line-pie, contract green`, exit 0.
6. `node workdocs/ai/specs/features/entry-component-contract-port-apex-line-pie/check-apex-line-pie-contract.mjs` →
   `check-apex-line-pie-contract: rows 20, 21 assigned to entry-component-contract-port-apex-line-pie`, exit 0.
7. `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` →
   `check-roadmap: 173 rows, 48 ported, 30 pending, 54 done, 4 in spec, 37 excluded`, exit 0.

## Implementer findings

- **Line categories surface:** with `xaxis.type: 'category'` the live ApexCharts instance moves the
  rendered categories out of `w.config.xaxis.categories` (left empty) into
  `w.globals.categoryLabels`. The line spec therefore asserts the `data` write through
  `w.globals.categoryLabels` (`['Jan', 'Mar']`), the live x-axis categories of the family. The bar
  chart keeps them in `w.config.xaxis.categories`, which is why the bar spec reads that path.
- **Pie labels surface:** the pie family keeps the slice labels in `w.config.labels`, as
  `buildApexPieOptions` emits them; a `data` write reaches `['Desktop', 'Tablet']`.
- No production file changed; both wrappers, the family artifacts and the story stay as delivered.
