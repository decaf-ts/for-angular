# Evidence index — entry component contract port, harness-ui slice (scoped credentials and integrations)

Planner run: 2026-12-16, branch `newForAngularMigrations`. The run started at `7c37a225`; the
sibling rows 7-8 slice committed `d22474b6` and `ee9a48af` during the run, so the recorded base
commit is `ee9a48af3f6d5b1aaec65d3677381ed1ce6836f1`. The sibling's entry-README edit is still
uncommitted in the working tree and is preserved by this planner.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o
roadmap, commita e para, eu reviso e libero pra vc continuar".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen rows

- Roadmap row 11 of 173, newest-to-oldest order: `HarnessScopedCredentialsComponent`
  (`ngx-decaf-harness-scoped-credentials`), added 2026-12-13 in `1745882c`, entry `harness-ui`.
  Source: `src/harness-ui/projects/harness-scoped-credentials.component.ts` (801 lines, inline
  template at line 52, inline styles at line 282, class at line 492), component spec (17 tests,
  relative imports at lines 5-15), story
  `src/stories/harness-ui/harness-scoped-credentials.stories.ts` (meta at line 20, nine exports
  including the closing `Dark mode` at 119-120), export at `src/harness-ui/public-api.ts:258`.
- Roadmap row 12 of 173: `HarnessScopedIntegrationsComponent`
  (`ngx-decaf-harness-scoped-integrations`), added 2026-12-13 in `1745882c`, entry `harness-ui`.
  Source: `src/harness-ui/projects/harness-scoped-integrations.component.ts` (856 lines, inline
  template at line 60, inline styles at line 293, class at line 521), component spec (14 tests,
  relative imports at lines 5-21), story
  `src/stories/harness-ui/harness-scoped-integrations.stories.ts` (meta at line 21, nine exports
  including the closing `Dark mode` at 122-123), export at `src/harness-ui/public-api.ts:259`.
- Roadmap notes for both rows: no `.html`, `.scss`, `theme.ts`, README, `@Dynamic()` or
  `IDecafComponent`; no off-palette hex gap (the current styles use `--dcf-alias-*` custom
  properties; the only literal is the whitelisted `#ffffff` at credentials line 320); `saaskit:
  none`.
- Planner assignment applied to the shared roadmap: rows 11 and 12 are
  `in spec entry-component-contract-port-scoped-credentials-integrations` in the parent
  `roadmap.md` (status and spec column) and in `evidence/inventory.tsv` (status column). Row 13
  stays `pending`.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `HarnessScopedCredentials`, `HarnessScopedIntegrations`, `harness-scoped-credentials` and
  `harness-scoped-integrations` across the checkout: 0 matches.
- Conclusion: no counterpart exists there, so there is no partially migrated version to compare;
  the port is contract alignment in this repository. The roadmap records `saaskit: none` for both
  rows.

## Shared-checkout note

Two siblings share this checkout: rows 7-8
(`entry-component-contract-port-recovery-card-genui-visual`), implemented during this planning run
(commits `d22474b6` and `ee9a48af`; the entry-README edit is still uncommitted), and rows 9-10
(`entry-component-contract-port-harness-decisions-plan-table`), planned and in flight. Both touch
`src/harness-ui/public-api.ts` and `src/harness-ui/README.md`; the working tree carries their
uncommitted roadmap/inventory assignments for rows 7-10, preserved unchanged by this planner (only
rows 11-12 were edited). The planner changed nothing outside this spec folder and the two roadmap
rows.

## Baseline gates at the planning tree

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-scoped-*.spec.ts' --include='**/harness-project-settings*.spec.ts' --include='**/harness-integrations*.spec.ts' --include='**/harness-workspaces-page*.spec.ts'` | 11 files, 112 tests passed; 7.67 s |
| App unit | `npm run test:app` | 75 files, 439 tests passed; 26.20 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 76 pending, 3 done, 9 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract.mjs` | `check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-scoped-credentials-integrations-contract.mjs --contract` | expected RED before the implementation - 10 errors: both flat files still present, both folders missing, the panel-contrast spec not reading either new `theme.ts`, the app integrations page spec not submitting through the two form hooks, and the entry README naming neither component |

Scoped lib unit files: `harness-scoped-credentials.component.spec.ts` (17 tests),
`harness-scoped-integrations.component.spec.ts` (14), `harness-scoped-panel-contrast.spec.ts` (11),
`harness-scoped-credentials.stories.spec.ts` (3), `harness-scoped-integrations.stories.spec.ts` (3),
`harness-project-settings.component.spec.ts` (18), `harness-project-settings.stories.spec.ts` (2),
`harness-integrations.page.spec.ts` (13), `harness-integrations-page.stories.spec.ts` (2),
`harness-workspaces-page.component.spec.ts` (26), `harness-workspaces-page.stories.spec.ts` (3).

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/harness-scoped-*.spec.ts' --include='**/harness-project-settings*.spec.ts' --include='**/harness-integrations*.spec.ts' --include='**/harness-workspaces-page*.spec.ts'` | 11 files, 112+ tests passed |
| 2 | App unit | `npm run test:app` | 75 files, 439+ tests passed |
| 3 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 4 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| 5 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| 6 | Contract (state) | `node .../check-scoped-credentials-integrations-contract.mjs` | `rows 11 and 12 assigned to this spec`, exit 0 |
| 7 | Contract (gate) | `node .../check-scoped-credentials-integrations-contract.mjs --contract` | exit 0 after the implementation |
| 8 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |

## Implementation evidence (filled by the implementer at delivery)

- Scoped lib unit at the reviewed HEAD: `<command and output line>`
- App unit: `<command and output line>`
- Lint: `<command and output>`
- Spec typecheck: `<command and exit>`
- Lib typecheck: `<command and exit>`
- Contract gate: `node .../check-scoped-credentials-integrations-contract.mjs [--contract]` -> `<output>`
- Parent roadmap gate: `node .../check-roadmap.mjs` -> `<output>`

## Implementation gates at the reviewed HEAD

Implementer run 2026-12-16, branch `newForAngularMigrations`, three slice commits
(`c47e515` credentials, `3bc56f6` integrations, the S3 commit closes the evidence). Each command ran
at the final HEAD, one heavy job at a time, in this order.

| # | Gate | Command | Result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/harness-scoped-*.spec.ts' --include='**/harness-project-settings*.spec.ts' --include='**/harness-integrations*.spec.ts' --include='**/harness-workspaces-page*.spec.ts'` | `Test Files 11 passed (11)`, `Tests 124 passed (124)`, exit 0 |
| 2 | App unit | `npm run test:app` | `Test Files 75 passed (75)`, `Tests 439 passed (439)`, exit 0 |
| 3 | Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| 4 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| 5 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| 6 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract.mjs` | `check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec`, exit 0 |
| 7 | Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract.mjs --contract` | `check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green`, exit 0 |
| 8 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 71 pending, 3 done, 14 in spec, 37 excluded`, exit 0 |

Scoped lib files and test counts at HEAD: `harness-scoped-credentials.component.spec.ts` (22),
`harness-scoped-integrations.component.spec.ts` (21),
`harness-scoped-panel-contrast.spec.ts` (11), `harness-scoped-credentials.stories.spec.ts` (3),
`harness-scoped-integrations.stories.spec.ts` (3), `harness-project-settings.component.spec.ts` (18),
`harness-project-settings.stories.spec.ts` (2), `harness-integrations.page.spec.ts` (13),
`harness-integrations-page.stories.spec.ts` (2), `harness-workspaces-page.component.spec.ts` (26),
`harness-workspaces-page.stories.spec.ts` (3). Baseline was 11 files / 112 tests; the two component
specs contribute 43 tests (31 behavior and state tests plus the theme-slot, source-tone, null-scope,
`IDecafComponent` and dark-palette contract tests).

The visual check is recorded as prose in `REPORT.md` (POLICY 2026-12-16); no screenshot was
produced, stored or indexed.

## Review round 1 gates

Coordinator review on head `96a264b8` requested two fixes: commit the roadmap/inventory
assignment (B1) and correct the provider bound in both component READMEs (B2). Both landed
(`8eed55f`, `5125ab0`); the gates below reran at the committed tree with no pending change under
this spec's paths.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-scoped-*.spec.ts' --include='**/harness-project-settings*.spec.ts' --include='**/harness-integrations*.spec.ts' --include='**/harness-workspaces-page*.spec.ts'` | `Test Files 11 passed (11)`, `Tests 124 passed (124)`, exit 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract.mjs` | `check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec`, exit 0 |
| Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract.mjs --contract` | `check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`, exit 0 |
