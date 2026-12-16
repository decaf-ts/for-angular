# Evidence index — entry component contract port, harness-ui slice (projects page)

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`d0819848cb81ed3830c4839bfafa4199b62c395f`. The working tree also carries the rows 78-85 spec
folders and their in-flight documentation edits plus the git-ignored `__pycache__`, which this
planner preserved unchanged.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o
roadmap, commita e para, eu reviso e libero pra vc continuar".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen row

- Roadmap row 86 of 173: `HarnessProjectsPage` (`ngx-decaf-harness-projects-page`), added
  2026-12-09 in `590cdd72`, entry `harness-ui`. Source:
  `src/harness-ui/projects/harness-projects-page.component.ts` (1774 lines; selector 44, `OnPush`
  46, imports 47, host metadata 48, inline template 49-592, inline styles 593-1303 with about 90
  rule blocks and 5 media blocks, class 1305-1774), spec (579 lines, 19 tests), story
  `src/stories/harness-ui/harness-projects-page.stories.ts` (116 lines, 8 exports including the
  closing `Dark mode` at 99-116) and its 2-test story spec, export at
  `src/harness-ui/public-api.ts:255`.
- Roadmap notes for the row: no `.html`, no `.scss`, no `theme.ts`, no README, no `@Dynamic()`, no
  `IDecafComponent`; the code additionally carries `#ffffff` (627), `#fff` (932, 1125), a runtime
  `hsl()` gradient (1482), 22 `color-mix` and 125 `--dcf-alias-*` references. `saaskit: none`.
- Pairing: 1774 lines is above the program's 1144-line solo benchmark (coordinator correction
  2026-12-16), so this spec is projects-page only; row 87 (`HarnessWorkspaceFilesTab`, 437 lines)
  waits for the next spec.
- Planner assignment applied to the shared roadmap: row 86 is
  `in spec entry-component-contract-port-harness-projects-page` in the parent `roadmap.md`
  (status and spec column) and in `evidence/inventory.tsv` (status column). Row 85 stays the
  sibling spec's; row 87 stays `pending`.
- Re-verification before choosing: the component still sits flat on 2026-12-16 (no folder, no
  `.html`, no `.scss`, no `theme.ts`, no README, no `@Dynamic()`, no `IDecafComponent`), so it is
  not already ported. The scoped lib and app baselines are green at this tree.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `HarnessProjectsPage` and `harness-projects-page` across the checkout: matches only in
  `README.md`, the how-to and upstream handover documentation and generated graphify reports -
  catalog references naming the same tag, no component source.
- No component source file exists for the class in the reference checkout, so there is no partially
  migrated counterpart to compare; the port is contract alignment in this repository. The roadmap
  records `saaskit: none` for the row.

## Shared-checkout note

The checkout is shared with the in-flight sibling slices of the series: rows 80-81 are already
implemented and committed (HEAD `d0819848`, `3512cd72`), rows 78-79 are in review, rows 82-85 have
their specs written (row 85 owns the project-settings export line 256 and the settings import line
in the app page; rows 83-84 own the mini export line 296). This planner changed only this spec
folder, roadmap/inventory row 86 and the workspace-picker gate's importer pin, preserved every
sibling line in `src/harness-ui/public-api.ts` and `src/harness-ui/README.md`, and flagged the
relaxation in `REPORT.md` and `checks.md`. The projects page imports nothing from the sibling
product folders; its only child component is the already-ported picker.

## Baseline gates at the planning tree

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/projects/harness-projects-page.component.spec.ts' --include='**/harness-projects-page.stories.spec.ts'` | 2 files, 21 tests passed (component 19, story 2); 5.57 s |
| App unit | `npm run test:app` | 75 files, 439 tests passed; 21.45 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Parent roadmap (after the row 86 assignment) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 64 pending, 3 done, 21 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-projects-page/check-harness-projects-page-contract.mjs` | `check-harness-projects-page-contract: row 86 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-harness-projects-page-contract.mjs --contract` | expected RED before the implementation - 7 errors: the flat file and flat spec are still present, the folder is missing, the entry README does not name the component, and the flat-import scan reports `public-api.ts` plus the app page and app spec |
| Picker gate state | `node workdocs/ai/specs/features/entry-component-contract-port-workspace-picker/check-workspace-picker-contract.mjs` | `check-workspace-picker-contract: row 13 assigned to this spec`, exit 0 |
| Picker gate contract | `node .../check-workspace-picker-contract.mjs --contract` | expected RED until S1 - 1 error: the relaxed importer `src/harness-ui/projects/harness-projects-page/harness-projects-page.component.ts` does not exist yet |
| Sibling gates | every `check-*.mjs` of the series in default mode | 15 gates green after the row 86 assignment |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-harness-projects-page --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-harness-projects-page --root .` | 0 error(s), 0 warning(s), exit 0 |

Scoped lib unit files: `harness-projects-page.component.spec.ts` (19 tests) and
`harness-projects-page.stories.spec.ts` (2 tests). The `Run unit-lib` line names both path states
of the component spec (flat before the move and `<name>/<name>.component.spec.ts` after it), so the
same command covers the slice before and after.

## Implementation gate block (filled by the implementer)

Run 2026-12-16 on branch `newForAngularMigrations` at slice-1 HEAD `ad2a722` (the S2 commit
only carries this evidence, `REPORT.md` and the entry README statement already in S1), one heavy
job at a time, in the `checks.md` order.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/projects/harness-projects-page.component.spec.ts' --include='**/projects/harness-projects-page/harness-projects-page.component.spec.ts' --include='**/harness-projects-page.stories.spec.ts'` | `Test Files 2 passed (2)`, `Tests 25 passed (25)`, `Duration 5.46s` (component 23 tests, story 2 tests); process 27.8 s |
| App unit | `npm run test:app` | `Test Files 75 passed (75)`, `Tests 439 passed (439)`, `Duration 20.09s`; process 46.7 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 (no errors) |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 (no errors) |
| Contract gate (both modes) | `node .../check-harness-projects-page-contract.mjs` | `check-harness-projects-page-contract: row 86 assigned to this spec`, exit 0 |
| Contract gate contract mode | `node .../check-harness-projects-page-contract.mjs --contract` | `check-harness-projects-page-contract: row 86 assigned to this spec, contract green`, exit 0 |
| Picker gate contract | `node .../check-workspace-picker-contract.mjs --contract` | `check-workspace-picker-contract: row 13 assigned to this spec, contract green`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 56 pending, 3 done, 29 in spec, 37 excluded`, exit 0 |

Command index (exact invocations, run from the repository root):

```bash
npm run test:fast -- --include='**/projects/harness-projects-page.component.spec.ts' --include='**/projects/harness-projects-page/harness-projects-page.component.spec.ts' --include='**/harness-projects-page.stories.spec.ts'
npm run test:app
rtk proxy npm run lint
npx tsc -p tsconfig.spec.json --noEmit
npx tsc -p tsconfig.lib.json --noEmit --sourceMap
node workdocs/ai/specs/features/entry-component-contract-port-harness-projects-page/check-harness-projects-page-contract.mjs
node workdocs/ai/specs/features/entry-component-contract-port-harness-projects-page/check-harness-projects-page-contract.mjs --contract
node workdocs/ai/specs/features/entry-component-contract-port-workspace-picker/check-workspace-picker-contract.mjs --contract
node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs
```

Implementation note: the picker gate's `--contract` mode was red at the implementation start with
two errors - the project-settings importer pin still pointed at the flat file moved by commit
`68967914`, and this slice's folder was not created yet. The settings pin was relaxed to
`src/harness-ui/projects/harness-project-settings/harness-project-settings.component.ts`
(`from '../harness-workspace-picker/harness-workspace-picker.component'`) together with the
projects-page pin; both are flagged in `REPORT.md`.

No screenshots were produced, stored or indexed (`POLICY.md`, 2026-12-16). A narrative visual check
of the projects story in the reused Storybook dev server is recorded in `REPORT.md`.
