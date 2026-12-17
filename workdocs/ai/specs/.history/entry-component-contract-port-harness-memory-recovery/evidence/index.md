# Evidence index — entry component contract port, harness-ui slice (memory skills and recoverable group)

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`7998ea639bf57774abc11a608972d9641e1ccc39` (planning started at `cba7beea`; the row-4
provider-manager slice landed `d1369d8d` and `7998ea63` during the run).

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "com stories, 3 lanes".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) - no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen rows

- Roadmap row 5 of 173, newest-to-oldest order: `HarnessMemorySkillsComponent`
  (`ngx-decaf-harness-memory-skills`), added 2026-12-13 in `34d57d6e`, entry `harness-ui`.
  Source: `src/harness-ui/memory/harness-memory-skills.component.ts` (1144 lines, inline template at
  line 48, inline styles at line 560), component spec (15 tests, one class query at line 225),
  story `src/stories/harness-ui/harness-memory-skills.stories.ts` (12 exports plus the closing
  `Dark mode` at line 166), demo page `src/app/pages/harness/memory-skills/memory-skills.page.ts`
  (import at line 12, `viewChild` type at line 162), demo page spec (5 tests, import at line 15),
  export at `src/harness-ui/public-api.ts:133`.
- Roadmap row 6 of 173: `HarnessRecoverableGroupComponent`
  (`ngx-decaf-harness-recoverable-group`), added 2026-12-13 in `34d57d6e`, entry `harness-ui`.
  Source: `src/harness-ui/recovery/harness-recoverable-group.component.ts` (155 lines, inline
  template at line 36, inline styles at line 63), component spec (4 tests, class queries at lines
  55-73), story `src/stories/harness-ui/harness-recoverable-group.stories.ts` (5 exports plus the
  closing `Dark mode` at line 73), export at `src/harness-ui/public-api.ts:231`.
- Roadmap notes for both rows: no `.html`, `.scss`, `theme.ts`, README, `@Dynamic()` or
  `IDecafComponent`; off-palette hex `#15803d` and `#b91c1c` (memory, five occurrences at lines 642,
  647, 671, 737 and 758) and `#9a6700`/`#d4a72c` (recoverable, lines 130 and 133); `saaskit: none`.
- Planner assignment applied to the shared roadmap: rows 5 and 6 are
  `in spec entry-component-contract-port-harness-memory-recovery` in the parent `roadmap.md` (status
  and spec column) and in `evidence/inventory.tsv` (status column). Row 7 stays `pending`.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `HarnessMemorySkills`, `harness-memory-skills`, `HarnessRecoverableGroup` and
  `harness-recoverable-group` across `src/` and `tests/`: 0 matches.
- Conclusion: no counterpart exists there, so there is no partially migrated version to compare;
  the port is contract alignment in this repository. The roadmap records `saaskit: none` for both
  rows.

## Shared-checkout note

The planning run happened while the row-4 provider-manager slice was in flight in the same
checkout and landed `d1369d8d` and `7998ea63` during the run. The first scoped unit attempt failed
before running any test because the generated, uncommitted `src/assets/core.css` carried an invalid
selector `.bg-\[\#\.\.\.\]{background-color:#...}` (Sass: `Expected identifier.` at
`core.css 2:45114`, `plugin angular-sass`); HEAD's copy of that file had zero occurrences of the
invalid value. The row-4 slice regenerated the file during the run; every baseline below was then
run against the consistent tree. The planner changed nothing outside the spec folder and the two
roadmap rows.

## Baseline gates at the planning tree (HEAD `7998ea63`)

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-memory-skills*.spec.ts' --include='**/harness-recoverable-group*.spec.ts'` | 4 files, 25 tests passed; 5.14 s |
| Scoped app unit | `npm run test:app` | 75 files, 439 tests passed; 25.12 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 82 pending, 3 done, 3 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-memory-recovery/check-harness-memory-recovery-contract.mjs` | `check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-harness-memory-recovery-contract.mjs --contract` | expected RED before the implementation - 6 errors: both folders missing, the demo-page imports still flat, and both entry-README names missing |

Scoped lib unit files: `harness-memory-skills.component.spec.ts` (15 tests),
`harness-recoverable-group.component.spec.ts` (4 tests),
`harness-memory-skills.stories.spec.ts` (3 tests), `harness-recoverable-group.stories.spec.ts`
(3 tests). Scoped app unit file affected: `memory-skills.page.spec.ts` (5 tests; `npm run test:app`
runs the whole app suite, its sanctioned gate).

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/harness-memory-skills*.spec.ts' --include='**/harness-recoverable-group*.spec.ts'` | 4 files, 32 tests passed (19 memory component incl. the 15 kept + 4 contract, 3 memory story, 7 recoverable component incl. the 4 kept + 3 contract, 3 recoverable story) |
| 2 | Scoped app unit | `npm run test:app` | 75 files, 439 tests passed (the demo page spec included) |
| 3 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 4 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| 5 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| 6 | Contract (state) | `node .../check-harness-memory-recovery-contract.mjs` | `rows 5 and 6 assigned to this spec`, exit 0 |
| 7 | Contract (gate) | `node .../check-harness-memory-recovery-contract.mjs --contract` | exit 0 after the implementation |
| 8 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |

## Implementation evidence (filled by the implementer at delivery)

Implementation run 2026-12-16, branch `newForAngularMigrations`, delivery HEAD `f5e2881`
(S1 `b51405b`, S2 `f5e2881`, S3 docs/evidence commit follows). Every gate ran once at the
final code HEAD, one heavy job at a time.

- Scoped lib unit at the reviewed HEAD:
  `npm run test:fast -- --include='**/harness-memory-skills*.spec.ts' --include='**/harness-recoverable-group*.spec.ts'`
  -> `Test Files 4 passed (4)`, `Tests 32 passed (32)` (19 memory component, 3 memory story,
  7 recoverable component, 3 recoverable story), exit 0.
- Scoped app unit at the reviewed HEAD: `npm run test:app` ->
  `Test Files 75 passed (75)`, `Tests 439 passed (439)` (the demo page spec included), exit 0.
- Lint: `rtk proxy npm run lint` -> `All files pass linting.`, exit 0.
- Spec typecheck: `npx tsc -p tsconfig.spec.json --noEmit` -> `TypeScript: No errors found`, exit 0.
- Lib typecheck: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` ->
  `TypeScript: No errors found`, exit 0.
- Contract state gate: `node .../check-harness-memory-recovery-contract.mjs` ->
  `check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec`, exit 0.
- Contract gate: `node .../check-harness-memory-recovery-contract.mjs --contract` ->
  `check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec, contract green`,
  exit 0 (was red with 6 errors before the implementation: both folders missing, the flat
  demo-page imports and both entry-README names missing).
- Parent roadmap gate: `node .../check-roadmap.mjs` ->
  `check-roadmap: 173 rows, 48 ported, 80 pending, 3 done, 5 in spec, 37 excluded`, exit 0.

Live visual check (no PNG, per `POLICY.md` 2026-12-16), against the Storybook dev server
already up on port 6006: `Components/Harness/Memory Skills` Default renders the heading,
hint, actions and the six-column skill table; its Dark mode story enters dark with the host
carrying `dcf-palette-dark`; the Rename apply story opens the panel with four preview rows
(`changed`, `changed`, `unchanged`, `read-only`) and the enabled Apply. The style computed on
the rename input is the palette text-field pattern (`bg-white`, `border-gray-300`,
`focus:ring-primary-500/20`, `dark:bg-gray-900`). `Components/Harness/Recoverable Group`
Default renders the label, three rows, the ellipsized title, the `interrupted` badge and the
full `title` attribute; its Dark mode story enters dark with the host carrying
`dcf-palette-dark` and the badge painting `warning-400`. The only console output is the
shared translate deprecation and the template's pre-existing `NG0956` tracking warnings; no
errors. Details also narrated in `REPORT.md`.
