# Evidence index — entry component contract port, harness-ui slice (workspaces page)

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`71938345d445ac9b9d65fc56e20557343d21a35e`. The working tree also carries row 83's in-flight
`graph-canvas` implementation, the rows 80-87 spec folders and their documentation edits plus the
git-ignored `__pycache__`, which this planner preserved unchanged.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o
roadmap, commita e para, eu reviso e libero pra vc continuar".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen row

- Roadmap row 88 of 173: `HarnessWorkspacesPage` (`ngx-decaf-harness-workspaces-page`), added
  2026-12-09 in `590cdd72`, entry `harness-ui`. Source:
  `src/harness-ui/workspaces/harness-workspaces-page.component.ts` (1867 lines; selector 54,
  `OnPush` 56, imports 57-63, host metadata 64, inline template 65-613, inline styles 614-1089
  with 85 selector lines folded into about 70 rule blocks, one `@keyframes` and three media
  blocks, class 1091-1867), spec (739 lines, 26 tests), story
  `src/stories/harness-ui/harness-workspaces-page.stories.ts` (308 lines, 15 exports including the
  closing `Dark mode` at 288-308) and its 3-test story spec, export at
  `src/harness-ui/public-api.ts:271`.
- Roadmap notes for the row: no `.html`, no `.scss`, no `theme.ts`, no README, no `@Dynamic()`, no
  `IDecafComponent`; the code additionally carries `#15803d` (821), `#ffffff` (826), 15
  `color-mix` and 76 `--dcf-alias-*` references with Canvas/CanvasText/Highlight/ActiveText/
  `green`/`DarkOrange` fallbacks, and the `is-active`/`is-directory`/`is-running` state classes.
  `saaskit: none`.
- Pairing: 1867 lines is above the program's 1144-line solo benchmark (coordinator correction
  2026-12-16), so this spec is workspaces-page only; row 89 (`HarnessCommandPaletteComponent`)
  waits for the next spec.
- Planner assignment applied to the shared roadmap: row 88 is
  `in spec entry-component-contract-port-harness-workspaces-page` in the parent `roadmap.md`
  (status and spec column) and in `evidence/inventory.tsv` (status column). Row 87 stays the
  files-tab spec's; row 89 stays `pending`.
- Re-verification before choosing: the component still sits flat on 2026-12-16 (no folder, no
  `.html`, no `.scss`, no `theme.ts`, no README, no `@Dynamic()`, no `IDecafComponent`), so it is
  not already ported.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `HarnessWorkspacesPage` and `harness-workspaces-page` across the checkout: matches only in
  catalog and upstream handover documentation - catalog references naming the same tag, no
  component source.
- No component source file exists for the class in the reference checkout, so there is no partially
  migrated counterpart to compare; the port is contract alignment in this repository. The roadmap
  records `saaskit: none` for the row.

## Shared-checkout note

The checkout is shared with the in-flight sibling slices of the series: rows 80-82 are already
implemented and committed, row 83's implementation is in flight (staged rename of
`src/harness-ui/graph/graph-canvas.component.ts` into `graph/graph-canvas/` with the new
html/scss/theme untracked), and rows 84-87 have their specs written (row 87 owns the
files-tab export line 272; rows 83-85 own the graph-canvas/mini/project-settings export lines).
This planner changed only this spec folder, roadmap/inventory row 88 and the scoped-credentials
gate's importer pins, preserved every sibling line in `src/harness-ui/public-api.ts` and
`src/harness-ui/README.md`, and flagged the relaxation in `REPORT.md` and `checks.md`.

## Baseline at the planning HEAD

The shared working tree does not compile at planning time: row 83's in-flight implementation leaves
`src/harness-ui/public-api.ts:42`/`:295` exporting the flat `./graph/graph-canvas.component` (the
file is staged-renamed into `graph/graph-canvas/`) and the moved
`graph-canvas.component.spec.ts:423` raises `TS18046: 'match' is of type 'unknown'`. The scoped
test builder compiles the whole bundle, so the baseline was measured at the clean HEAD
`71938345d445ac9b9d65fc56e20557343d21a35e` in a detached worktree
(`.claude/worktrees/baseline-row88`, `node_modules` symlinked, removed after the runs); the target
component files are unchanged between HEAD and the working tree.

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/workspaces/harness-workspaces-page.component.spec.ts' --include='**/harness-workspaces-page.stories.spec.ts'` | 2 files, 29 tests passed (component 26, story 3); 5.69 s |
| App unit | `npm run test:app` | 75 files, 439 tests passed; 20.98 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Parent roadmap (after the row 88 assignment) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 62 pending, 3 done, 23 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-workspaces-page/check-harness-workspaces-page-contract.mjs` | `check-harness-workspaces-page-contract: row 88 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-harness-workspaces-page-contract.mjs --contract` | expected RED before the implementation - 7 errors: the flat file and flat spec are still present, the folder is missing, the entry README does not name the component, and the flat-import scan reports `public-api.ts`, the app page and the app spec; exit 1 |
| Scoped-credentials gate state | `node workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract.mjs` | `check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec`, exit 0 |
| Scoped-credentials gate contract | `node .../check-scoped-credentials-integrations-contract.mjs --contract` | expected RED until S1 - 2 errors: the relaxed importer `src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.ts` does not exist yet; exit 1 |
| Sibling gates | every `check-*.mjs` of the series in default mode | all green after the row 88 assignment (including the files-tab gate's row-88 neighbour check) |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-harness-workspaces-page --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-harness-workspaces-page --root .` | 0 error(s), 0 warning(s), exit 0 |

Scoped lib unit files: `harness-workspaces-page.component.spec.ts` (26 tests) and
`harness-workspaces-page.stories.spec.ts` (3 tests). The `Run unit-lib` line names both path states
of the component spec (flat before the move and `<name>/<name>.component.spec.ts` after it), so the
same command covers the slice before and after.

## Implementation gate block (filled by the implementer)

Implemented at HEAD after S1 (`d9650857`) and S2 (this commit), 2026-12-16. All commands ran in the
foreground, one heavy job at a time, on the shared checkout with row 83's `graph-canvas` move
already landed (the tree compiled).

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/workspaces/harness-workspaces-page.component.spec.ts' --include='**/workspaces/harness-workspaces-page/harness-workspaces-page.component.spec.ts' --include='**/harness-workspaces-page.stories.spec.ts'` | 2 files, 34 tests passed (component 31 = 26 behavior + 5 contract, story 3); 6.06 s; exit 0 |
| App unit | `npm run test:app` | 75 files, 439 tests passed; 21.22 s; exit 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`; exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`; exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`; exit 0 |
| Contract gate (default) | `node workdocs/ai/specs/features/entry-component-contract-port-harness-workspaces-page/check-harness-workspaces-page-contract.mjs` | `check-harness-workspaces-page-contract: row 88 assigned to this spec`; exit 0 |
| Contract gate (contract) | `node workdocs/ai/specs/features/entry-component-contract-port-harness-workspaces-page/check-harness-workspaces-page-contract.mjs --contract` | `check-harness-workspaces-page-contract: row 88 assigned to this spec, contract green`; exit 0 |
| Scoped-credentials gate contract | `node workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract.mjs --contract` | `check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green`; exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 48 pending, 3 done, 37 in spec, 37 excluded`; exit 0 |
| Playwright e2e compile | `npx tsc --noEmit --ignoreConfig --target ES2022 --module NodeNext --moduleResolution NodeNext --skipLibCheck --esModuleInterop --strict --types node tests/playwright/workspaces/workspace-activity.e2e.ts` | `TypeScript: No errors found`; exit 0 (full Playwright run not executed; the suite renders static markup and would write PNGs, which POLICY 2026-12-16 excludes) |

Gate script note: the workspaces-page gate's old-id check was matched with substring
`html.includes(oldId)`, so a mandated `data-testid="new-workspace-title"` (tail
`id="new-workspace-title"`) read as the retired `id` attribute and made both requirements
unsatisfiable. The check now matches the id attribute at an attribute boundary
(`(?:^|\s)<oldId>`), matching the sibling run-graph-mini gate's pattern; it still rejects a real
`id="new-workspace-title"` attribute. Flagged in `REPORT.md`.

Scoped-credentials gate note: the two project-settings importer pins (row 85, already moved in
`68967914` but left on the flat path) were relaxed to the folder path so the gate returns green;
flagged in `REPORT.md`.
