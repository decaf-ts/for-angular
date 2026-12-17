# Evidence index — entry component contract port, gen-ui action provenance and block

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`bac082ad771365dc2a3ee1e173e5753ddf2798ac`.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner instruction (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza
o roadmap, commita e para, eu reviso e libero pra vc continuar".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) - no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen rows

- Roadmap row 117 of 173: `GenuiActionProvenanceComponent` (`ngx-decaf-genui-action-provenance`),
  added 2026-11-20 in `24097fad`, entry `gen-ui`. Source:
  `src/gen-ui/components/genui-action-provenance/genui-action-provenance.component.ts` (62 lines,
  external template 19 lines and stylesheet 66 lines; no `theme.ts`, no folder README, no component
  spec, no story, no `@Dynamic()`, no `IDecafComponent`; `styleUrls` instead of `styleUrl`;
  off-palette hex `#16a34a`, `#4b5563`, `#9ca3af`, `#d97706`, `#dc2626`, `#f4f6fb` - the roadmap
  gap column caps its list at four). No story names the class today.
- Roadmap row 118 of 173: `GenuiBlockComponent` (`ngx-decaf-genui-block`), added 2026-11-20 in
  `24097fad`, entry `gen-ui`. Source: `src/gen-ui/components/genui-block/genui-block.component.ts`
  (100 lines, external template 24 lines, stylesheet 52 lines, 9-test spec 382 lines; no
  `theme.ts`, no folder README - the roadmap gap omits it because the audit falls back to the entry
  README, which only names the tag in prose at `src/gen-ui/README.md:29`; no `@Dynamic()`, no
  `IDecafComponent`; `styleUrls` instead of `styleUrl`; off-palette hex `#1f2430`, `#3b5bdb`,
  `#6b7280`, `#d9dee8`). Its only story reference is the shared
  `src/stories/gen-ui/genui-renderers.stories.ts`, which documents the additive renderers through
  the block and has no story spec or `Default` play.
- Both rows were `pending` in the audit before this assignment; rows 105-109 belong to the `agent`
  entry and are out of this planner's scope; the graph editor rows are `excluded`.
- Planner assignment applied to the shared roadmap: rows 117 and 118 are
  `in spec entry-component-contract-port-genui-action-provenance-block` in the parent `roadmap.md`
  (status and spec column) and in `evidence/inventory.tsv` (status column). Row 101 stays
  `excluded`; rows 102-116 keep their own assignments; row 119 stays outside this spec.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `GenuiBlock`, `GenuiActionProvenance`, `genui-block` and `genui-action-provenance` across `src/`
  and `tests/`: 0 matching files.
- Conclusion: no counterpart exists there, so there is no partially migrated version to compare;
  the port is contract alignment in this repository. The roadmap records `saaskit: none` for both
  rows.

## Shared-checkout note and sequencing

The planning run happened while the shared checkout was mid-move for harness-ui work
(`harness-workspaces-page` specs/theme and Playwright config were modified beside untracked
contract files) and it carried the in-flight gen-ui spec folders (rows 102-116) and other planners'
roadmap/inventory edits. The baseline gates below were measured in a detached worktree at HEAD
`bac082ad` (`/tmp/decaf-genui-action-provenance-block-baseline`, clean HEAD checkout with the
checkout's `node_modules` linked). The planner changed nothing outside the spec folder, the two
shared roadmap rows and the new contract gate.

Shared-file sequencing: this spec runs after
`entry-component-contract-port-genui-gantt-schedule` (rows 102-103),
`entry-component-contract-port-genui-social-diagram` (rows 104 and 110),
`entry-component-contract-port-genui-echart-map` (rows 111-112),
`entry-component-contract-port-genui-mermaid-plot` (rows 113-114) and
`entry-component-contract-port-genui-scene3d-svg` (rows 115-116) land. It edits only
`src/gen-ui/README.md` among the shared gen-ui files, additively; it does not edit
`src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts`,
`src/gen-ui/components/genui-node/genui-node.component.ts` or
`src/gen-ui/components/genui-palette.spec.ts`, whose current content already satisfies its
criteria. No file is shared with the in-flight harness-ui rows (`src/harness-ui/**`,
`src/harness-ui/README.md`, `src/stories/harness-ui/**`).

## Neighbour gate scan

Scanned every `workdocs/ai/specs/features/*/check-*.mjs` on 2026-12-16 with
`grep -rn -E '\b(117|118)\b|genui-action-provenance|genui-block|GenuiActionProvenance|GenuiBlock' workdocs/ai/specs/features/*/check-*.mjs`:
the only match outside the new spec gate is the in-flight
`entry-component-contract-port-genui-scene3d-svg/check-genui-scene3d-svg-contract.mjs:223`, which
lists row 117 among the rows whose status must stay valid and not be assigned to that spec. Our
assignment keeps it valid, so no neighbour gate pins either row, either class, either tag or either
folder. No relaxation was applied.

## Baseline gates at the planning tree (detached worktree at HEAD `bac082ad`)

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/genui-block*.spec.ts' --include='**/genui-action-provenance*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'` | 3 files, 24 tests passed (block 9, visual wiring 4, palette 11); run duration 3.00 s after the 22.91 s build |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Parent roadmap (before assignment, detached HEAD) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`, exit 0 |
| Parent roadmap (before assignment, shared tree) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 48 pending, 3 done, 37 in spec, 37 excluded`, exit 0 |
| Parent roadmap (after rows 117 and 118 assignment, shared tree) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 46 pending, 3 done, 39 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs` | `check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-genui-action-provenance-block-contract.mjs --contract` | expected RED before the implementation - 63 errors (no `theme.ts`, no READMEs, no provenance spec/stories, `styleUrls`, off-palette hex, entry-README names) |
| Plan validator | `python3 <spec-lean>/scripts/validate_plan.py .../plan.md --root .` | `0 error(s), 0 warning(s)`, exit 0 |
| Checks validator | `python3 <spec-lean>/scripts/validate_checks.py .../checks.md --root /tmp/decaf-genui-action-provenance-block-baseline --execute` | `0 error(s), 0 warning(s)`, exit 0 (Build line green at the clean detached worktree) |
| Neighbour gate scan | `grep -rn -E '\b(117\|118)\b\|genui-action-provenance\|genui-block\|GenuiActionProvenance\|GenuiBlock' workdocs/ai/specs/features/*/check-*.mjs` | only the scene3d-svg gate's row-117 status check; no pin on rows/classes/tags/folders; no relaxation needed |

Scoped lib unit files at the baseline: `src/gen-ui/components/genui-block/genui-block.component.spec.ts`
(9 tests), `src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts` (4 tests) and
`src/gen-ui/components/genui-palette.spec.ts` (11 tests). The new
`src/gen-ui/components/genui-action-provenance/genui-action-provenance.component.spec.ts` and the
two story files with their specs are created by the implementation and run by the same scoped
command. No `src/app` spec is affected, so the app suite is not a baseline gate of this spec.

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/genui-block*.spec.ts' --include='**/genui-action-provenance*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'` | 6 files green (block component, provenance component, two story specs, visual wiring, palette) |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics |
| 5 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs` | `rows 117 and 118 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs --contract` | exit 0 after the implementation |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |

## Implementation evidence (filled by the implementer at delivery)

Delivered HEAD: `b104ada0` (`DECAF-26 feat(gen-ui): take action provenance to the component
contract`, slice 2 of 3). This evidence commit follows with no source change; slices:
`3257d30c` (block), `b104ada0` (action provenance). Visual evidence is prose only, no PNG
(`POLICY.md`, 2026-12-16).

| # | Gate | Command | Real output | Exit |
| --- | --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/genui-block*.spec.ts' --include='**/genui-action-provenance*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'` | `Test Files 6 passed (6)` / `Tests 55 passed (55)` - block 16, provenance 11, block story 3, provenance story 3, visual wiring 4, palette 18; duration 3.19 s after the share build | 0 |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` | 0 |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` | 0 |
| 5 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs` | `check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec` | 0 |
| 6 | Contract (gate) | `node .../check-genui-action-provenance-block-contract.mjs --contract` | `check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec, contract green` | 0 |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded` | 0 |

### Visual check (prose, no screenshot)

Reused the already-running Storybook dev server at `http://localhost:6006` (no new server, no
build) and walked every new story in the canvas at 1280x800 and 390x844, light and dark:

- `Components/Gen UI/Block` - `Default` renders the title header (`Panel` badge + heading), a
  `.genui-text` node and no provenance; `Panel` shows the localized panel fallback with no items;
  `Action provenance` clicks the button and renders the `sent` provenance with name `approve`;
  `Empty` renders the bare block; `Dark mode` mounts with `dcf-palette-dark` and the dark surface
  (`oklch(0.278 0.033 256.848)` vs white in light).
- `Components/Gen UI/Action provenance` - `Default`, `Pending` and `Failed` render their
  `data-status` and localized labels with the pretty payload JSON; `Empty` renders nothing;
  `Dark mode` mounts in dark (`oklch(0.21 0.034 264.665)` provenance surface) with the in-canvas
  toggle.
- Both `Default` stories have no horizontal overflow at 390 px (`scrollWidth` 390 = `clientWidth`
  390). The only console error is the known `/favicon.ico` 404 (not a story defect).
