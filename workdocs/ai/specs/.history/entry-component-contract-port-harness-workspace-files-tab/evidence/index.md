# Evidence index — entry component contract port, harness-ui slice (workspace files tab)

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`bf32c33b1fd4bb7c8457b84024b9c97ebbdf2600`. The working tree also carries row 82's implementation
and the rows 83-86 spec folders and their in-flight documentation edits plus the git-ignored
`__pycache__`, which this planner preserved unchanged.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o
roadmap, commita e para, eu reviso e libero pra vc continuar". Scope per the dispatch: only
harness-ui and gen-ui entries; the graph editor is excluded (owner: "nao pow, nao inclui graph!").

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen row

- Roadmap row 87 of 173: `HarnessWorkspaceFilesTab` (`ngx-decaf-harness-workspace-files-tab`),
  added 2026-12-09 in `590cdd72`, entry `harness-ui`. Source:
  `src/harness-ui/workspaces/harness-workspace-files-tab.component.ts` (437 lines; selector 31,
  `OnPush` 33, imports 34, host metadata 35, inline template 36-129, inline styles 130-244 with
  16 blocks and no media block, class 247-437), spec (152 lines, 8 tests), story
  `src/stories/harness-ui/harness-workspace-files-tab.stories.ts` (177 lines, 9 exports including
  the closing `Dark mode` at 158-176) and its 3-test story spec, export at
  `src/harness-ui/public-api.ts:272`.
- Roadmap notes for the row: no `.html`, no `.scss`, no `theme.ts`, no README, no `@Dynamic()`, no
  `IDecafComponent`; the code additionally carries 4 `color-mix` literals (158, 189, 213, 227), 18
  `--dcf-alias-*` references and the CanvasText/Highlight/ActiveText keywords; no hex; the
  `is-directory` state class breaks the `dcf-` selector rule. `saaskit: none`.
- Pairing: 437 lines is below the program's 1144-line solo benchmark, but the next pending row 88
  (`HarnessWorkspacesPage`, 1867 lines) is above it, so row 88 takes its own spec and this
  spec is files-tab only; roadmap order keeps row 87 first. Flagged in `REPORT.md`.
- Planner assignment applied to the shared roadmap: row 87 is
  `in spec entry-component-contract-port-harness-workspace-files-tab` in the parent `roadmap.md`
  (status and spec column) and in `evidence/inventory.tsv` (status column). Row 86 stays the
  projects-page spec's; row 88 stays `pending`.
- Re-verification before choosing: the component still sits flat on 2026-12-16 (no folder, no
  `.html`, no `.scss`, no `theme.ts`, no README, no `@Dynamic()`, no `IDecafComponent`), so it is
  not already ported. The scoped lib baseline is green at this tree.
- Neighbour gate relaxation: none needed. Every `check-*.mjs` of the series was scanned on
  2026-12-16; the only occurrence of row 87 is the projects-page gate's neighbour list
  (`[85, 87]`), which only requires that row 87 is not assigned to the projects-page spec and
  stays green with this assignment. No gate pins a files-tab importer path.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `HarnessWorkspaceFilesTab` and `harness-workspace-files-tab` across the checkout: matches only
  in `README.md` and `workdocs/5-HowToUse.md` (catalog references naming the same tag), no
  component source.
- No component source file exists for the class in the reference checkout, so there is no
  partially migrated counterpart to compare; the port is contract alignment in this repository.
  The roadmap records `saaskit: none` for the row.

## Shared-checkout note

The checkout is shared with the in-flight sibling slices of the series: rows 80-81 are already
implemented and committed (HEAD `bf32c33b`, `dd687fad`), row 82 is being implemented, rows 83-86
have their specs written (row 86 owns the projects-page export line 255; rows 83-85 own the
canvas/mini/project-settings export lines 295, 296 and 256). This planner changed only this spec
folder and roadmap/inventory row 87, preserved every sibling line in `src/harness-ui/public-api.ts`
and `src/harness-ui/README.md`, and relaxed no neighbouring gate. The files tab has no `src/app`
consumer; its only production importer is `src/harness-ui/public-api.ts`.

## Baseline gates at the planning tree

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/workspaces/harness-workspace-files-tab.component.spec.ts' --include='**/harness-workspace-files-tab.stories.spec.ts'` | 2 files, 11 tests passed (component 8, story 3); 7.73 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Parent roadmap (after the row 87 assignment) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 63 pending, 3 done, 22 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-workspace-files-tab/check-harness-workspace-files-tab-contract.mjs` | `check-harness-workspace-files-tab-contract: row 87 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-harness-workspace-files-tab-contract.mjs --contract` | expected RED before the implementation - exit 1, 5 errors: the flat file and flat spec are still present, the folder is missing, the entry README does not name the component, and the flat-import scan reports `public-api.ts` |
| Sibling gates | every `check-*.mjs` of the series in default mode | 15 sibling gates + this gate green after the row 87 assignment (rows 1-2, 4-13, 76-86 and the roadmap) |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-harness-workspace-files-tab --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-harness-workspace-files-tab --root .` | 0 error(s), 0 warning(s), exit 0 |

## Implementation gate block (filled by the implementer at the reviewed HEAD)

- unit-lib: `npm run test:fast -- --include='**/workspaces/harness-workspace-files-tab.component.spec.ts' --include='**/workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component.spec.ts' --include='**/harness-workspace-files-tab.stories.spec.ts'` — `Test Files 2 passed (2)`, `Tests 14 passed (14)` (component 11 tests, story 3 tests), duration 4.70 s, exit 0
- lint: `rtk proxy npm run lint` — `All files pass linting.`, exit 0
- spec-types: `npx tsc -p tsconfig.spec.json --noEmit` — `TypeScript: No errors found`, `spec types exit 0`
- lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` — `TypeScript: No errors found`, `lib types exit 0`
- contract (default): `node workdocs/ai/specs/features/entry-component-contract-port-harness-workspace-files-tab/check-harness-workspace-files-tab-contract.mjs` — `check-harness-workspace-files-tab-contract: row 87 assigned to this spec`, exit 0
- contract (`--contract`): `node workdocs/ai/specs/features/entry-component-contract-port-harness-workspace-files-tab/check-harness-workspace-files-tab-contract.mjs --contract` — `check-harness-workspace-files-tab-contract: row 87 assigned to this spec, contract green`, exit 0
- roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` — `check-roadmap: 173 rows, 48 ported, 54 pending, 3 done, 31 in spec, 37 excluded`, exit 0

S1 was committed as `0e89d536` (`DECAF-26 refactor(harness-ui): move workspace files tab to the
component contract`); the S2 evidence, entry README statement and report follow in the S2 commit.
The Storybook dev server already listening on port 6006 was reused for the visual check (prose in
`REPORT.md`; no screenshots per `POLICY.md`).
