# Evidence index — entry component contract port, gen-ui echart and map

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`0e89d536d702fb4d65240b699defd48f80b06c9e`.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner instruction (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza
o roadmap, commita e para, eu reviso e libero pra vc continuar".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) - no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen rows

- Roadmap row 111 of 173: `GenuiEchartComponent` (`ngx-decaf-genui-echart`), added 2026-11-20 in
  `24097fad`, entry `gen-ui`. Source:
  `src/gen-ui/components/engines/genui-echart.component.ts` (368 lines, inline template at 54-69
  and inline styles at 70-82; `themeColors` hex fallbacks at 255 and 262-264), component spec
  (162 lines, 4 tests), no `.html`, no `.scss`, no `theme.ts`, no folder README, no `@Dynamic()`,
  no `IDecafComponent`. Baseline defect confirmed by reading the template and class: the template
  calls `title()` at 58/66 and `height()` at 64, but the class defines neither member; the
  `GenuiEChart` type declares both (`src/gen-ui/types.ts:1610-1619`). Story
  `src/stories/gen-ui/genui-echart.stories.ts` (179 lines, six exports ending in `Dark mode`, with
  a `Dispose` play) and its 3-test story spec already name the class and tag.
- Roadmap row 112 of 173: `GenuiMapComponent` (`ngx-decaf-genui-map`), added 2026-11-20 in
  `24097fad`, entry `gen-ui`. Source:
  `src/gen-ui/components/engines/genui-map.component.ts` (186 lines, inline template at 24-67 and
  inline styles at 68-105; off-palette hex at 75, 78, 83, 87, 98, 102), no `.html`, no `.scss`, no
  `theme.ts`, no folder README, no component spec, no `@Dynamic()`, no `IDecafComponent`. Story
  `src/stories/gen-ui/genui-map.stories.ts` (105 lines, four exports ending in `Dark mode`, with a
  `Default` play) and its 3-test story spec already name the class and tag.
- Both rows are `pending` in the audit; rows 105-109 belong to the `agent` entry and are out of
  this planner's scope; the graph editor rows are `excluded`.
- Planner assignment applied to the shared roadmap: rows 111 and 112 are
  `in spec entry-component-contract-port-genui-echart-map` in the parent `roadmap.md` (status and
  spec column) and in `evidence/inventory.tsv` (status column). Row 101 stays `excluded`; rows
  102-104 and 110 keep their own spec assignments; rows 105-109 and 113 stay outside this spec.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `GenuiEchart`, `GenuiMap`, `genui-echart` and `genui-map` across `src/` and `tests/`: 0 matches.
- Conclusion: no counterpart exists there, so there is no partially migrated version to compare;
  the port is contract alignment in this repository. The roadmap records `saaskit: none` for both
  rows.

## Shared-checkout note and sequencing

The planning run happened while the shared checkout was mid-move for harness-ui rows 87-88 (the
`harness-workspaces-page` folder was untracked next to the flat files and the workspace-files-tab
public export was mid-edit; `npx tsc -p tsconfig.lib.json` failed transiently on
`src/harness-ui/public-api.ts:271`), and it carried the in-flight gen-ui rows 102-104/110 spec
folders and other planners' roadmap edits. The baseline gates below were measured in a detached
worktree at HEAD `0e89d536`
(`/tmp/decaf-genui-echart-map-baseline`, clean HEAD checkout with the checkout's `node_modules`
linked). The planner changed nothing outside the spec folder, the two shared roadmap rows and the
new contract gate. The shared-tree roadmap gate and state gate were re-confirmed green after the
edits.

Shared-file sequencing: this spec runs after
`entry-component-contract-port-genui-gantt-schedule` (rows 102-103) and
`entry-component-contract-port-genui-social-diagram` (rows 104 and 110) at
`src/gen-ui/index.ts`, `src/gen-ui/components/genui-node/genui-node.component.ts`,
`src/gen-ui/components/genui-palette.spec.ts` and `src/gen-ui/README.md`; no file is shared with
the in-flight harness-ui rows 80-92 (`src/harness-ui/**`, `src/harness-ui/README.md`,
`src/stories/harness-ui/**`).

## Neighbour gate scan

Scanned every `workdocs/ai/specs/features/*/check-*.mjs` on 2026-12-16 for row 111, row 112,
`GenuiEchart`, `GenuiMap`, `genui-echart`, `genui-map` and the old `engines/` paths: no neighbour
gate pins either row, either class, either tag or the old paths. The existing gen-ui gates pin
their own rows (102-103; 104/110) and allow rows 102-110 and 113 any valid status. No relaxation
was applied.

## Baseline gates at the planning tree (detached worktree at HEAD `0e89d536`)

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/genui-echart*.spec.ts' --include='**/genui-map*.spec.ts' --include='**/genui-palette.spec.ts'` | 4 files, 21 tests passed (2.84 s): echart component 4, echart story 3, map story 3, palette 11 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Parent roadmap (before assignment, detached HEAD) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`, exit 0 |
| Parent roadmap (after rows 111 and 112 assignment, shared tree) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 52 pending, 3 done, 33 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-genui-echart-map/check-genui-echart-map-contract.mjs` | `check-genui-echart-map-contract: rows 111 and 112 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-genui-echart-map-contract.mjs --contract` | expected RED before the implementation - 21 errors (flat files in place, no folders, no wiring/palette-spec/entry-README updates) |
| Plan validator | `python3 <spec-lean>/scripts/validate_plan.py .../plan.md` | `0 error(s), 0 warning(s)`, exit 0 |
| Checks validator | `python3 <spec-lean>/scripts/validate_checks.py .../checks.md --root /tmp/decaf-genui-echart-map-baseline --execute` | `0 error(s), 0 warning(s)`, exit 0 (Build line green at the clean detached worktree; the shared tree is mid-move for harness-ui rows 87-88) |
| Neighbour gate scan | `grep -rn "111\\|112\\|genui-echart\\|genui-map" workdocs/ai/specs/features/*/check-*.mjs` | 0 matches outside the parent roadmap gate; no relaxation needed |

Scoped lib unit files at the baseline: `src/gen-ui/components/engines/genui-echart.component.spec.ts`
(4 tests), `src/stories/gen-ui/genui-echart.stories.spec.ts` (3 tests),
`src/stories/gen-ui/genui-map.stories.spec.ts` (3 tests) and
`src/gen-ui/components/genui-palette.spec.ts` (11 tests). The new
`src/gen-ui/components/genui-map/genui-map.component.spec.ts` is created by the implementation and
run by the same scoped command; the moved echart spec will run from its new path. No `src/app`
spec is affected, so the app suite is not a baseline gate of this spec.

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/genui-echart*.spec.ts' --include='**/genui-map*.spec.ts' --include='**/genui-palette.spec.ts'` | 5 files green (echart, map, two story specs, palette with 13 tests) |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| 5 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-echart-map/check-genui-echart-map-contract.mjs` | `rows 111 and 112 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-echart-map/check-genui-echart-map-contract.mjs --contract` | exit 0 after the implementation |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |

## Implementation evidence (implementer run, 2026-12-16)

Branch `newForAngularMigrations`. Slices: S1 `d5308ec` (echart move + contract), S2 `20825b7` (map
move + contract + spec), S3 (entry README, this evidence block, `REPORT.md`). The heavy gates (1-4)
ran at S2 `20825b7`; the S3 delta is documentation only (`src/gen-ui/README.md`, this folder), so
they were not re-run. The contract gates (5-7) ran after the README edit, at the S3 working tree;
the closing S3 commit carries that README and no other source change.

| # | Gate | Command | Result at delivery |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/genui-echart*.spec.ts' --include='**/genui-map*.spec.ts' --include='**/genui-palette.spec.ts'` | `5 passed (5)` files, `39 passed (39)` tests: echart component 11, map component 8, echart story 3, map story 3, palette 14 |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`; `spec types exit 0` |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`; `lib types exit 0` |
| 5 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-echart-map/check-genui-echart-map-contract.mjs` | `check-genui-echart-map-contract: rows 111 and 112 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-echart-map/check-genui-echart-map-contract.mjs --contract` | `check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green`, exit 0 |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`, exit 0 |

Notes:

- The palette spec now runs 14 tests (12 component table cases + the 2 static cases), not the 13
  the planning gate index expected: the in-flight rows 102-104 and 110 landed their components in
  the table before this slice, so the table grew by two rows plus this slice's two.
- The contract gate was red in `--contract` mode before S1 (21 errors) and at the S2 wiring point
  (4 errors, all `src/gen-ui/README.md` names); it is green after the S3 README edit.
- Visual check (prose only, no PNG per `POLICY.md` 2026-12-16), in the running Storybook dev server
  on port 6006 reused from this checkout: echart `Default` renders the `Monthly sessions` title, a
  `role="img"` host at 220 px and one ECharts canvas; echart `Dark mode` enters dark (html and
  component host carry `dcf-palette-dark`) and the canvas renders, with `--decaf-text-color`
  resolving to the dark palette token; map `Default` renders the title, three markers, one route,
  a three-button list, the offline note, the `0 0 100 60` viewBox and a selected item from the
  story play; map `Dark mode` enters dark and the surface resolves the dark `--dcf-color-gray-1`
  token while the marker fill resolves the dark accent. The map `Empty` and the echart `Error`
  states are covered by the deterministic specs and existing story arg/decorator pins; the shared
  Storybook tab was contended with another session during the empty-state walk, so it is reported
  from the spec proof rather than from a contested tab.
