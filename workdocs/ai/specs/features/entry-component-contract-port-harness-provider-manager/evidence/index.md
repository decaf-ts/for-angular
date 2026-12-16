# Evidence index — entry component contract port, harness-ui slice (provider manager)

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`7c7645858a8e964ff8f70be46c5d14ed6c1f16a0`.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim): "harness ui foi deixada de fora de proposito, mas agora ela entra e a
regra muda, ela segue os componentes com a skill determina, mas pra fazemos uma spec indidivual,
entregar essa vc manda escrever a dela".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) - no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen row

- Roadmap row 4 of 173, newest-to-oldest order: `HarnessProviderManagerComponent`
  (`ngx-decaf-harness-provider-manager`), added 2026-12-13 in `d5696a0d`, entry `harness-ui`.
- Source: `src/harness-ui/providers/harness-provider-manager.component.ts` (1308 lines, inline
  template at line 283, inline styles at line 692), component spec (31 tests, including the host
  page integration describe), story `src/stories/harness-ui/harness-provider-manager.stories.ts`
  (twelve state exports plus the closing `Dark mode`), host page
  `src/harness-ui/providers/harness-providers.page.ts` (1522 lines, manager block at lines
  629-644), export block `src/harness-ui/public-api.ts:120-133`.
- Roadmap note: 1308-line component; no `.html`, `.scss`, `theme.ts`, README, `@Dynamic()` or
  `IDecafComponent`; off-palette hex `#15803d`, `#b91c1c` (seven occurrences at lines 776, 781,
  793, 813, 912, 915 and 922); `saaskit: none`.
- This row gets its own spec by the owner rule, as flagged by the previous planner: the roadmap
  labels it very large (39 `it(` occurrences, 31 tests, twelve state stories).
- Planner assignment applied to the shared roadmap: row 4 is
  `in spec entry-component-contract-port-harness-provider-manager` in the parent `roadmap.md` (with
  the spec column filled like row 3) and in `evidence/inventory.tsv`.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `HarnessProviderManager`, `harness-provider-manager`, `ProviderManagerComponent` and
  `provider-manager` across `src/` and `tests/`: 0 matches (grep exit 1).
- Conclusion: no counterpart exists there, so there is no partially migrated version to compare;
  the port is contract alignment in this repository. The roadmap records `saaskit: none`.

## Gate state at planning time

| Gate | Command | Result |
| --- | --- | --- |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 125 pending`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-provider-manager/check-harness-provider-manager-contract.mjs` | `check-harness-provider-manager-contract: row 4 assigned to this spec`, exit 0 |
| New spec contract | `node workdocs/ai/specs/features/entry-component-contract-port-harness-provider-manager/check-harness-provider-manager-contract.mjs --contract` | expected RED before the implementation - 1 error: `contract: HarnessProviderManagerComponent has no src/harness-ui/providers/harness-provider-manager/harness-provider-manager.component.ts` |

## Baseline gates at `7c764585`

Run one at a time at `7c764585` (the tree also holds the two in-flight harness-ui slices, which
touch disjoint files: the file-preview/rewind and session-activities folders and their own export
lines).

| Gate | Command | Result |
| --- | --- | --- |
| Scoped unit | `npm run test:fast -- --include='**/harness-provider-manager*.spec.ts' --include='**/harness-providers.page*.spec.ts'` | 3 files, 52 tests passed; 5.22 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |

Scoped unit files: `harness-provider-manager.component.spec.ts` (31 tests),
`harness-providers.page.spec.ts` (18 tests), `harness-provider-manager.stories.spec.ts`
(3 tests).

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped unit | `npm run test:fast -- --include='**/harness-provider-manager*.spec.ts' --include='**/harness-providers.page*.spec.ts'` | 3 files, 56 tests passed (component 35, page 18, story 3) |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| 5 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-harness-provider-manager/check-harness-provider-manager-contract.mjs` | `row 4 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-harness-provider-manager/check-harness-provider-manager-contract.mjs --contract` | exit 0 after the implementation |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 82 pending, 3 done, 3 in spec, 37 excluded`, exit 0 |

## Implementation evidence (filled by the implementer at delivery)

Run at the delivered HEAD (commits `d1369d8` + `7998ea6` + the closing commit of this spec).

- Scoped unit at the delivered HEAD: `npm run test:fast -- --include='**/harness-provider-manager*.spec.ts' --include='**/harness-providers.page*.spec.ts'` → `Test Files 3 passed (3)`, `Tests 56 passed (56)` (component spec 35, host page spec 18, story spec 3), 6.02 s.
- Lint: `rtk proxy npm run lint` → `All files pass linting.`
- Spec typecheck: `npx tsc -p tsconfig.spec.json --noEmit` → `TypeScript: No errors found`, exit 0.
- Lib typecheck: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → `TypeScript: No errors found`, exit 0.
- Contract gate (state): `node .../check-harness-provider-manager-contract.mjs` → `check-harness-provider-manager-contract: row 4 assigned to this spec`, exit 0.
- Contract gate (contract): `node .../check-harness-provider-manager-contract.mjs --contract` → `check-harness-provider-manager-contract: row 4 assigned to this spec, contract green`, exit 0.
- Parent roadmap gate: `node .../check-roadmap.mjs` → `check-roadmap: 173 rows, 48 ported, 82 pending, 3 done, 3 in spec, 37 excluded`, exit 0.
- Live scenario: not a screenshot (POLICY 2026-12-16) - the app dev server at `/harness/providers` was walked and is narrated in `REPORT.md`.
