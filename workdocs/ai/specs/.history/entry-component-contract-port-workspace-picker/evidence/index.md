# Evidence index — entry component contract port, harness-ui slice (workspace picker)

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`b85fa7b57c28e1bb43b7294f4d349c6ca8af39c3`. The working tree also carries the in-flight sibling
slices (rows 9-10 mid-move during the run; rows 11-12 planned and in flight) and their roadmap,
inventory and `public-api.ts` edits, which this planner preserved unchanged.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o
roadmap, commita e para, eu reviso e libero pra vc continuar".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen row

- Roadmap row 13 of 173, newest-to-oldest order: `HarnessWorkspacePickerComponent`
  (`ngx-decaf-harness-workspace-picker`), added 2026-12-13 in `1745882c`, entry `harness-ui`, the
  last `pending` in-scope row before the big harness-ui block (row 76 onward). Source:
  `src/harness-ui/projects/harness-workspace-picker.component.ts` (213 lines, inline template at 30,
  inline styles at 85, class at 134), component spec (10 tests), story
  `src/stories/harness-ui/harness-workspace-picker.stories.ts` (meta at 35, seven exports including
  the closing `Dark mode` at 90-108) and its 3-test story spec, export at
  `src/harness-ui/public-api.ts:257`.
- Roadmap notes for the row: no `.html`, `.scss`, `theme.ts`, README, `@Dynamic()` or
  `IDecafComponent`; no off-palette hex gap (the current styles use `--dcf-alias-*` custom
  properties with `color-mix` fallbacks); `saaskit: none`.
- Not taken: row 14 (`DcfBarcodeComponent`, a `barcode` row, `ported` and outside the
  harness-ui/gen-ui program scope) and row 76 (`HarnessAgentEditor`, the start of the big
  harness-ui block, better paired with its row 77 sibling).
- Planner assignment applied to the shared roadmap: row 13 is
  `in spec entry-component-contract-port-workspace-picker` in the parent `roadmap.md` (status and
  spec column) and in `evidence/inventory.tsv` (status column). Row 14 stays untouched.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `HarnessWorkspacePicker` and `harness-workspace-picker` across the checkout: 0 matches.
- Conclusion: no counterpart exists there, so there is no partially migrated version to compare;
  the port is contract alignment in this repository. The roadmap records `saaskit: none` for the
  row.

## Shared-checkout note

The checkout is shared with the in-flight sibling slices of the series. Rows 9-10
(`entry-component-contract-port-harness-decisions-plan-table`) were mid-move during this planning
run (their `public-api.ts` export line, roadmap/inventory assignment and the plan-table folder were
changing under the planner); rows 11-12
(`entry-component-contract-port-scoped-credentials-integrations`) are planned and in flight. This
planner changed only this spec folder, roadmap row 13 and inventory row 13, and preserved every
sibling line. A typecheck measurement taken early in the run caught the rows 9-10 move half-applied
(TS6053/TS2307); the re-run after it settled is green and is the recorded baseline.

## Baseline gates at the planning tree

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-workspace-picker*.spec.ts' --include='**/harness-project-settings*.spec.ts' --include='**/harness-projects-page*.spec.ts'` | 6 files, 54 tests passed; 6.68 s |
| App unit | `npm run test:app` | 75 files, 439 tests passed; 22.14 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics printed |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics printed |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 75 pending, 3 done, 10 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-workspace-picker/check-workspace-picker-contract.mjs` | `check-workspace-picker-contract: row 13 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-workspace-picker-contract.mjs --contract` | expected RED before the implementation - 3 errors: the flat file is still present, the folder is missing, and the entry README does not name the picker |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-workspace-picker --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-workspace-picker --root .` | 0 error(s), 0 warning(s), exit 0 |

Scoped lib unit files: `harness-workspace-picker.component.spec.ts` (10 tests),
`harness-workspace-picker.stories.spec.ts` (3), `harness-project-settings.component.spec.ts` (18),
`harness-project-settings.stories.spec.ts` (2), `harness-projects-page.component.spec.ts` (19),
`harness-projects-page.stories.spec.ts` (2).

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/harness-workspace-picker*.spec.ts' --include='**/harness-project-settings*.spec.ts' --include='**/harness-projects-page*.spec.ts'` | 6 files, 54+ tests passed |
| 2 | App unit | `npm run test:app` | 75 files, 439+ tests passed |
| 3 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 4 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics printed |
| 5 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics printed |
| 6 | Contract (state) | `node .../check-workspace-picker-contract.mjs` | `row 13 assigned to this spec`, exit 0 |
| 7 | Contract (gate) | `node .../check-workspace-picker-contract.mjs --contract` | exit 0 after the implementation |
| 8 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |

## Implementation evidence (filled by the implementer at delivery)

Implementation run: 2026-12-16, branch `newForAngularMigrations`, slices S1 `51c5e40` and S2 (this
commit). All commands ran from the repository root, one heavy job at a time; no screenshot was
produced, stored or indexed.

- Scoped lib unit at the reviewed HEAD:
  `npm run test:fast -- --include='**/harness-workspace-picker*.spec.ts' --include='**/harness-project-settings*.spec.ts' --include='**/harness-projects-page*.spec.ts'`
  -> `Test Files 6 passed (6)` / `Tests 58 passed (58)`; 5.84 s. The picker component spec carries
  14 tests (the 10 behavior tests plus the seven-slot declaration, the every-slot DOM walk, the
  `IDecafComponent` surface and the dark-palette tests).
- App unit: `npm run test:app` -> `Test Files 75 passed (75)` / `Tests 439 passed (439)`; 27.54 s.
- Lint: `rtk proxy npm run lint` -> `All files pass linting.`
- Spec typecheck: `npx tsc -p tsconfig.spec.json --noEmit` -> `TypeScript: No errors found`, exit 0.
- Lib typecheck: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` -> `TypeScript: No errors
  found`, exit 0.
- Contract gate: `node .../check-workspace-picker-contract.mjs` ->
  `check-workspace-picker-contract: row 13 assigned to this spec`, exit 0; with `--contract` ->
  `check-workspace-picker-contract: row 13 assigned to this spec, contract green`, exit 0.
- Parent roadmap gate: `node .../check-roadmap.mjs` ->
  `check-roadmap: 173 rows, 48 ported, 71 pending, 3 done, 14 in spec, 37 excluded`, exit 0 (the
  pending/in-spec split moves as the in-flight sibling slices of this shared checkout progress).
- Live scenario (prose only, no PNG): Storybook dev server on port 6006 (reused, not started by
  this run), `Components/Harness/Workspace Picker`: the default list, empty-registry hint, selected
  workspace, unknown stored id (invalid option plus `role="status"` hint, `aria-invalid` and
  `aria-describedby` wired), disabled controls (`not-allowed` cursor, 50% opacity), the long-name
  layout at 390 px (stacked, no horizontal overflow) and the closing `Dark mode` story (document,
  host, input and select render dark; the in-canvas toggle is present). Zero console errors.
