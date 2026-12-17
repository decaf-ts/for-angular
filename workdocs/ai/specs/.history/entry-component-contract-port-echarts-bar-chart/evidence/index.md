# Evidence index — echarts bar and chart contract slice

Planning tree: 2026-12-17, base commit `c7868d45f8db725fd86e06d07186cbf883a0aa3e` (`roadmap.md`
and `evidence/inventory.tsv` carry the orchestrator's rows 24/25 assignment and were not written by
this spec).

No screenshot is produced, stored or indexed (`POLICY.md`, 2026-12-16). Evidence is the mechanical
contract gate, the deterministic specs and the gate commands below, with their real output.

## Planner baselines (command → real output)

1. `npm run test:fast -- --include='**/charts/**/*.spec.ts'` — 21 files, 254 tests, exit 0:

```text
✓  for-angular-app  src/charts/components/apex/apex-chart/apex-chart.component.spec.ts (4 tests)
✓  for-angular-app  src/charts/components/apex/apex-config.spec.ts (3 tests)
✓  for-angular-app  src/charts/components/apex/apex-families.spec.ts (15 tests)
✓  for-angular-app  src/charts/components/apex/apex-options.spec.ts (34 tests)
✓  for-angular-app  src/charts/components/apex/bar/apex-bar-chart.component.spec.ts (2 tests)
✓  for-angular-app  src/charts/components/apex/line/apex-line-chart.component.spec.ts (4 tests)
✓  for-angular-app  src/charts/components/apex/pie/apex-pie-chart.component.spec.ts (2 tests)
✓  for-angular-app  src/charts/components/apex/radar/apex-radar-chart.component.spec.ts (2 tests)
✓  for-angular-app  src/charts/components/apex/radial/apex-radial-chart.component.spec.ts (2 tests)
✓  for-angular-app  src/charts/components/echarts/chart.component.spec.ts (48 tests)
✓  for-angular-app  src/charts/components/echarts/chart-config.models.spec.ts (10 tests)
✓  for-angular-app  src/charts/components/echarts/chart-options.spec.ts (14 tests)
✓  for-angular-app  src/charts/components/echarts/chart-wrappers.spec.ts (15 tests)
✓  for-angular-app  src/charts/components/echarts/curve-editor/curve-editor.component.spec.ts (27 tests)
✓  for-angular-app  src/charts/components/echarts/curve-editor/curve-interpolation.spec.ts (12 tests)
✓  for-angular-app  src/charts/components/echarts/echarts-presets.spec.ts (25 tests)
✓  for-angular-app  src/charts/components/echarts/echarts-runtime.spec.ts (4 tests)
✓  for-angular-app  src/charts/components/echarts/echarts-sanitize.spec.ts (5 tests)
✓  for-angular-app  src/charts/components/echarts/echarts-theme.spec.ts (8 tests)
✓  for-angular-app  src/charts/components/echarts/virtual-dataset.spec.ts (17 tests)
✓  for-angular-app  src/charts/direct-apex-wrapper-import.spec.ts (1 test)

 Test Files  21 passed (21)
      Tests  254 passed (254)
   Duration  6.87s (transform 12.87s, setup 3.40s, import 19.91s, tests 14.95s, environment 6.42s)
vite-runner memory (8 workers): min: 0.8 GB, avg: 3.4 GB, max: 8.7 GB
```

2. `npx tsc -p tsconfig.spec.json --noEmit` → no output, exit 0.

3. `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → no output, exit 0.

4. `rtk proxy npm run lint` → `Linting "for-angular"...` / `All files pass linting.`, exit 0.

5. `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` →
   `check-roadmap: 173 rows, 48 ported, 10 pending, 70 done, 8 in spec, 37 excluded`, exit 0.

6. `node workdocs/ai/specs/features/entry-component-contract-port-echarts-bar-chart/check-echarts-bar-chart-contract.mjs`
   → `check-echarts-bar-chart-contract: rows 24, 25 assigned to entry-component-contract-port-echarts-bar-chart`,
   exit 0.

7. `node .../check-echarts-bar-chart-contract.mjs --contract` → red by design before the
   implementation, 30 errors, exit 1. First and last lines:

```text
ERROR contract: src/charts/components/echarts/chart/chart.component.ts is missing
ERROR contract: src/charts/components/echarts/chart/chart.component.html is missing
...
ERROR contract: the bar wrapper lacks src/charts/components/echarts/bar/bar-chart.component.spec.ts
ERROR contract: src/charts/README.md does not point at the new README path

check-echarts-bar-chart-contract: 30 error(s)
```

8. `python3 validate_plan.py <plan.md> --root <repo>` (from the spec-lean skill's `scripts/`)
   → `validate_plan: 0 error(s), 0 warning(s)`, exit 0.

9. `python3 validate_checks.py <checks.md> --root <repo> --execute` (same) →
   `validate_checks: 0 error(s), 3 warning(s)` (the three warnings flag the typecheck lone proofs,
   which carry no test selector by nature), Build line green, exit 0.

## Planner gate findings

- **Two series fallbacks were not palette values:** the base `CHART_LIGHT_SERIES_TOKENS` /
  `CHART_DARK_SERIES_TOKENS` use `#d63349` and `#eb445a` for danger, while the shipped palette
  defines `--dcf-color-danger-shade` `#b91c1c` and `--dcf-color-danger` `#dc2626`
  (`src/assets/theme/variables.scss:45-46,166-167`). The token-chain shape fixes both; the delta
  only reaches hosts where the tokens do not resolve.
- **Three base-spec expectations name removed literals:** `chart.component.spec.ts` asserts
  `#111827` at :957 (`enableDarkMode: false`), and `#ffffff`/`#374151` at :951-953 (dark palette with
  no tokens set). The spec keeps those claims with the new values (token value or terminal token
  expression); no other base assertion changes.
- **`@decaf-ts/for-angular` counterpart (read-only inspection):** `chart.component.ts` differs only by
  Prettier formatting; `theme.ts`, `chart.component.html` and `bar/bar-chart.component.ts` are
  byte-identical (`diff -q` prints "identical"). No partial migration exists beyond this checkout.
- **Story ids** derive from the meta title `Libraries/Charts`
  (`src/stories/charts/chart.stories.ts:30`): `libraries-charts--default`, `--bar`,
  `--stacked-bar`, `--horizontal-bar`, `--pie`, `--scatter`, `--editing`,
  `--virtual-dataset-source`, `--empty-data`, `--caller-classes`, `--dark-mode`.

## Implementer block (filled by the implementer at the reviewed HEAD)

Implementation commits in the session worktree (branch `spec/wave6`): `f9e1d45` (S1) and the S2
commit that carries this evidence file (subject `DECAF-26 test(charts): prove the ECharts bar
wrapper contract`). Every command ran from the worktree root.

1. Byte-identity proof of the moved template and stylesheet (real output):

```text
$ git diff --no-index <(git show c7868d45:src/charts/components/echarts/chart.component.html) src/charts/components/echarts/chart/chart.component.html
(no output, exit 0)
$ git diff --no-index <(git show c7868d45:src/charts/components/echarts/chart.component.scss) src/charts/components/echarts/chart/chart.component.scss
(no output, exit 0)
```

2. `npm run test:fast -- --include='**/charts/**/*.spec.ts'` — 22 files, 257 tests, exit 0:

```text
 Test Files  22 passed (22)
      Tests  257 passed (257)
   Duration  8.16s
```

The 254 baseline tests stay green; `src/charts/components/echarts/bar/bar-chart.component.spec.ts`
adds 3 tests (live `bar` option with the design-token series colours, inherited writable `data`
input and `config` model plus the `handlers`/`events` registries, and the seven inherited theme
slots in their rendering states). The moved base spec keeps its 48 tests with the three updated
expectations.

3. `node .../check-echarts-bar-chart-contract.mjs --contract` — exit 0:

```text
check-echarts-bar-chart-contract: rows 24, 25 assigned to entry-component-contract-port-echarts-bar-chart, contract green
```

The rows 24/25 assignment in `roadmap.md` and `evidence/inventory.tsv` was folded into the
worktree's working tree by the orchestrator while this lane ran (uncommitted; this lane never
edited those files, per the lane prohibition).

4. `node .../check-echarts-bar-chart-contract.mjs` (default mode) — exit 0:

```text
check-echarts-bar-chart-contract: rows 24, 25 assigned to entry-component-contract-port-echarts-bar-chart
```

5. `node .../check-roadmap.mjs` — exit 0:

```text
check-roadmap: 173 rows, 48 ported, 10 pending, 70 done, 8 in spec, 37 excluded
```

6. `rtk proxy npm run lint` — `All files pass linting.`, exit 0.

7. `npx tsc -p tsconfig.spec.json --noEmit` → no output, exit 0.

8. `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → no output, exit 0.
