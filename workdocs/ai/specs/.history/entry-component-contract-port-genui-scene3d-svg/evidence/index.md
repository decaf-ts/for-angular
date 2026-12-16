# Evidence index — entry component contract port, gen-ui scene3d and svg

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`7c13febf4b21bcee0e26b14e8c65cab4f5fcbe94`.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner instruction (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza
o roadmap, commita e para, eu reviso e libero pra vc continuar".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) - no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen rows

- Roadmap row 115 of 173: `GenuiScene3dComponent` (`ngx-decaf-genui-scene3d`), added 2026-11-20 in
  `24097fad`, entry `gen-ui`. Source:
  `src/gen-ui/components/engines/genui-scene3d.component.ts` (168 lines, inline template at 58-67
  and inline styles at 68-80; no component spec, no `.html`, no `.scss`, no `theme.ts`, no folder
  README, no `@Dynamic()`, no `IDecafComponent`). Story
  `src/stories/gen-ui/genui-scene3d.stories.ts` (250 lines, five exports ending in `Dark mode`, a
  `Dispose` play but no `Default` play) and its 3-test story spec already name the class and tag.
  The roadmap records no off-palette hex; the numeric Three material/lights colors are engine data.
- Roadmap row 116 of 173: `GenuiSvgComponent` (`ngx-decaf-genui-svg`), added 2026-11-20 in
  `24097fad`, entry `gen-ui`. Source:
  `src/gen-ui/components/engines/genui-svg.component.ts` (63 lines, inline template at 16-27 and
  inline styles at 28-39; no component spec, no `.html`, no `.scss`, no `theme.ts`, no folder
  README, no `@Dynamic()`, no `IDecafComponent`). Story
  `src/stories/gen-ui/genui-svg.stories.ts` (130 lines, seven exports ending in `Dark mode`, a
  `Sanitized` play but no `Default` play) and its 3-test story spec already name the class and tag.
  The roadmap records no off-palette hex.
- Both rows were `pending` in the audit before this assignment; rows 105-109 belong to the `agent`
  entry and are out of this planner's scope; the graph editor rows are `excluded`.
- Planner assignment applied to the shared roadmap: rows 115 and 116 are
  `in spec entry-component-contract-port-genui-scene3d-svg` in the parent `roadmap.md` (status and
  spec column) and in `evidence/inventory.tsv` (status column). Row 101 stays `excluded`; rows
  102-114 keep their own assignments; row 117 stays outside this spec.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `GenuiScene3d`, `GenuiSvg`, `genui-scene3d` and `genui-svg` across `src/` and `tests/`: 0 matching
  files.
- Conclusion: no counterpart exists there, so there is no partially migrated version to compare;
  the port is contract alignment in this repository. The roadmap records `saaskit: none` for both
  rows.

## Shared-checkout note and sequencing

The planning run happened while the shared checkout was mid-move for harness-ui work (the
`command-palette` component files were modified beside untracked contract files) and it carried the
in-flight gen-ui spec folders (rows 102-104, 110-114) and other planners' roadmap/inventory edits.
The baseline gates below were measured in a detached worktree at HEAD `7c13febf`
(`/tmp/decaf-genui-scene3d-svg-baseline`, clean HEAD checkout with the checkout's `node_modules`
linked). The planner changed nothing outside the spec folder, the two shared roadmap rows and the
new contract gate. The shared-tree roadmap gate and state gate were re-confirmed green after the
edits.

Shared-file sequencing: this spec runs after
`entry-component-contract-port-genui-gantt-schedule` (rows 102-103),
`entry-component-contract-port-genui-social-diagram` (rows 104 and 110),
`entry-component-contract-port-genui-echart-map` (rows 111-112) and
`entry-component-contract-port-genui-mermaid-plot` (rows 113-114) at `src/gen-ui/index.ts`,
`src/gen-ui/components/genui-node/genui-node.component.ts`,
`src/gen-ui/components/genui-palette.spec.ts` and `src/gen-ui/README.md`; the in-flight
`src/gen-ui/genui.module.ts` edits (gantt/schedule/social-post) are untouched by this spec, which
does not add scene3d or svg to the module. No file is shared with the in-flight harness-ui rows
(`src/harness-ui/**`, `src/harness-ui/README.md`, `src/stories/harness-ui/**`).

## Neighbour gate scan

Scanned every `workdocs/ai/specs/features/*/check-*.mjs` on 2026-12-16 with
`grep -rn -E '\b(115|116)\b|genui-scene3d|genui-svg|GenuiScene3d|GenuiSvg' workdocs/ai/specs/features/*/check-*.mjs`:
the only match outside the new spec gate is the in-flight
`entry-component-contract-port-genui-mermaid-plot/check-genui-mermaid-plot-contract.mjs:233`, which
lists row 115 among the rows whose status must stay valid and not be assigned to the mermaid-plot
spec. Our assignment keeps it valid, so no neighbour gate pins either row, either class, either tag
or the old `engines/genui-scene3d`/`engines/genui-svg` paths. No relaxation was applied.

## Baseline gates at the planning tree (detached worktree at HEAD `7c13febf`)

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/genui-scene3d*.spec.ts' --include='**/genui-svg*.spec.ts' --include='**/genui-palette.spec.ts'` | 3 files, 17 tests passed (scene3d story 3, svg story 3, palette 11); run duration 2.99 s after the 22.39 s build |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics |
| Parent roadmap (before assignment, detached HEAD) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`, exit 0 |
| Parent roadmap (before assignment, shared tree) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 50 pending, 3 done, 35 in spec, 37 excluded`, exit 0 |
| Parent roadmap (after rows 115 and 116 assignment, shared tree) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 48 pending, 3 done, 37 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-genui-scene3d-svg/check-genui-scene3d-svg-contract.mjs` | `check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-genui-scene3d-svg-contract.mjs --contract` | expected RED before the implementation - 20 errors (flat files in place, no folders, no wiring/palette-spec/entry-README updates) |
| Plan validator | `python3 <spec-lean>/scripts/validate_plan.py .../plan.md --root .` | `0 error(s), 0 warning(s)`, exit 0 |
| Checks validator | `python3 <spec-lean>/scripts/validate_checks.py .../checks.md --root /tmp/decaf-genui-scene3d-svg-baseline --execute` | `0 error(s), 0 warning(s)`, exit 0 (Build line green at the clean detached worktree) |
| Neighbour gate scan | `grep -rn -E '\b(115\|116)\b\|genui-scene3d\|genui-svg\|GenuiScene3d\|GenuiSvg' workdocs/ai/specs/features/*/check-*.mjs` | only the mermaid-plot gate's row-115 status check; no pin on rows/classes/tags/old paths; no relaxation needed |

Scoped lib unit files at the baseline: `src/stories/gen-ui/genui-scene3d.stories.spec.ts` (3
tests), `src/stories/gen-ui/genui-svg.stories.spec.ts` (3 tests) and
`src/gen-ui/components/genui-palette.spec.ts` (11 tests). The new
`src/gen-ui/components/genui-scene3d/genui-scene3d.component.spec.ts` and
`src/gen-ui/components/genui-svg/genui-svg.component.spec.ts` are created by the implementation and
run by the same scoped command; the moved stories remain covered. No `src/app` spec is affected, so
the app suite is not a baseline gate of this spec.

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/genui-scene3d*.spec.ts' --include='**/genui-svg*.spec.ts' --include='**/genui-palette.spec.ts'` | 5 files green (scene3d component, svg component, two story specs, palette with both added components) |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics |
| 5 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-scene3d-svg/check-genui-scene3d-svg-contract.mjs` | `rows 115 and 116 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-scene3d-svg/check-genui-scene3d-svg-contract.mjs --contract` | exit 0 after the implementation |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |

## Implementation evidence (filled by the implementer at delivery)

Implementation run: 2026-12-16, branch `newForAngularMigrations`. Slices: S1 `b2c146aa`
(scene3d), S2 `8f58802c` (svg), S3 (this entry README/evidence/report commit). All commands run
from the repository root, one heavy job at a time, in this order at the delivered HEAD.

| # | Gate | Command | Result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/genui-scene3d*.spec.ts' --include='**/genui-svg*.spec.ts' --include='**/genui-palette.spec.ts'` | `Test Files 5 passed (5)`, `Tests 53 passed (53)`, duration 3.79 s. Per file: `genui-scene3d.component.spec.ts` 16, `genui-svg.component.spec.ts` 13, `genui-scene3d.stories.spec.ts` 3, `genui-svg.stories.spec.ts` 3, `genui-palette.spec.ts` 18 (both added components in its table) |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, `spec types exit 0` |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, `lib types exit 0` |
| 5 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-scene3d-svg/check-genui-scene3d-svg-contract.mjs` | `check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec`, `contract-state exit 0` |
| 6 | Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-scene3d-svg/check-genui-scene3d-svg-contract.mjs --contract` | `check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green`, `contract exit 0` |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`, `roadmap exit 0` |

Visual check (prose only, no PNG, per `POLICY.md` 2026-12-16): the repository's Storybook dev
server (port 6006, already running; no second server started) was walked with Playwright.
`Components/Gen UI/Scene 3D`: `Default` renders the `Primitive showcase` caption, the matching
`aria-label` and one canvas inside `.genui-scene`; `Minimal scene` renders one canvas with the
`3D scene` aria fallback and no caption; `Error` renders `3D scene could not be rendered` in
`.genui-empty` with no canvas and no host; `Dispose` removes the `ngx-decaf-genui-scene3d`
element through its play; `Dark mode` enters with `dcf-palette-dark` on `<html>` and still renders
the canvas. `Components/Gen UI/Svg`: `Default` renders the sanitized chart SVG (5 rects) with the
unclassed `Quarterly revenue` figcaption and a 220 px max-height; `Sanitized` strips script,
foreignObject, links, style and event handlers while the circle survives; `No title` renders no
figcaption at 160 px; `Empty`, `Invalid markup` and `Malformed` render the `Image unavailable`
fallback with no figure; `Dark mode` enters dark and renders the SVG. At a 390 px viewport both
components render 358 px wide with `scrollWidth` 390 (no horizontal overflow). The compiled scene3d
and svg stylesheets carry the dark `--decaf-*` rule (also proven by `genui-palette.spec.ts`).

Note: the lefthook `pre-commit` hook staged its own `graphify-out/` refresh into the S2 commit
(the hook's designed behavior, documented in the repository `AGENTS.md`); no product file outside
this spec's list was staged by hand.

