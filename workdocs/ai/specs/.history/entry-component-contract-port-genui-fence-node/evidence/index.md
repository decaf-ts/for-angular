# Evidence index — entry component contract port, gen-ui fence and node

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`0c53564cf714533530e12027462027c9aa613a88`.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner instruction (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza
o roadmap, commita e para, eu reviso e libero pra vc continuar".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) - no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen rows

- Roadmap row 119 of 173: `GenuiFenceComponent` (`ngx-decaf-genui-fence`), added 2026-11-20 in
  `24097fad`, entry `gen-ui`. Source:
  `src/gen-ui/components/genui-fence/genui-fence.component.ts` (66 lines, external template 18 lines,
  stylesheet 29 lines, 7-test spec 113 lines; no `theme.ts`, no folder README, no `@Dynamic()`, no
  `IDecafComponent`; `styleUrls` instead of `styleUrl`; off-palette hex `#6b7280` and `#f7f8fb` as
  `var()` fallbacks; no root element for `elementClass()`). Its story
  `src/stories/gen-ui/genui-fence.stories.ts` has six exports and a `Default` play, and its 3-test
  story spec pins them, so the roadmap records no story gap. The entry README names the tag at
  lines 21 and 28 but neither the class nor the folder.
- Roadmap row 120 of 173: `GenuiNodeComponent` (`ngx-decaf-genui-node`), added 2026-11-20 in
  `24097fad`, entry `gen-ui`. Source: `src/gen-ui/components/genui-node/genui-node.component.ts`
  (1009 lines, template 804 lines, stylesheet 1049 lines, 10-test spec 163 lines plus
  `genui-visual-wiring.spec.ts` 112 lines; no `theme.ts`, no folder README, no story, no
  `@Dynamic()`, no `IDecafComponent`; `styleUrls` instead of `styleUrl`; 122 hex occurrences of 29
  distinct off-palette values in the stylesheet - the roadmap gap column caps its list at four - and
  a six-hex series palette in `donutGradient` at line 637). No story names the class; the entry
  README never names the node.
- Both rows were `pending` in the audit before this assignment; rows 105-109 belong to the `agent`
  entry and are out of this planner's scope; the graph editor rows are `excluded`.
- Planner assignment applied to the shared roadmap: rows 119 and 120 are
  `in spec entry-component-contract-port-genui-fence-node` in the parent `roadmap.md` (status and
  spec column) and in `evidence/inventory.tsv` (status column). Row 101 stays `excluded`; rows
  102-118 keep their own statuses; row 121 stays outside this spec.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `GenuiFence`, `GenuiNode`, `genui-fence` and `genui-node` across `src/` and `tests/`: 0 matching
  files.
- Conclusion: no counterpart exists there, so there is no partially migrated version to compare;
  the port is contract alignment in this repository. The roadmap records `saaskit: none` for both
  rows.

## Shared-checkout note and sequencing

The planning run happened while the shared checkout was mid-move for the in-flight harness-ui and
gen-ui work (staged renderer/engine renames, untracked in-flight spec folders and other planners'
roadmap/inventory edits; the roadmap and inventory files changed on disk during the run and were
re-checked after every edit). The baseline gates below were measured in a detached worktree at HEAD
`0c53564c` (`/tmp/decaf-genui-fence-node-baseline`, clean HEAD checkout with the checkout's
`node_modules` linked). The planner changed nothing outside the spec folder, the two shared roadmap
rows, the inventory rows and the one neighbour gate relaxation.

Shared-file sequencing: this spec runs after
`entry-component-contract-port-genui-gantt-schedule` (rows 102-103),
`entry-component-contract-port-genui-social-diagram` (rows 104 and 110),
`entry-component-contract-port-genui-echart-map` (rows 111-112),
`entry-component-contract-port-genui-mermaid-plot` (rows 113-114),
`entry-component-contract-port-genui-scene3d-svg` (rows 115-116) and
`entry-component-contract-port-genui-action-provenance-block` (rows 117-118) land. S2 edits
`src/gen-ui/components/genui-node/genui-node.component.ts`, the same file whose engine-import lines
(9-19) their move slices update; S3 appends to `src/gen-ui/README.md`, which they also edit. This
spec does **not** edit `src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts` or
`src/gen-ui/components/genui-palette.spec.ts`: both classes are already exported, module-listed and
palette-tested, so no wiring change is due. The fence folder, its spec and its story share no file
with any in-flight slice. No file is shared with the in-flight harness-ui rows (`src/harness-ui/**`,
`src/harness-ui/README.md`, `src/stories/harness-ui/**`).

## Neighbour gate scan and relaxation

Scanned every `workdocs/ai/specs/features/*/check-*.mjs` on 2026-12-16 with
`grep -rn -E '\b(119|120)\b|genui-fence|genui-node|GenuiFence|GenuiNode' workdocs/ai/specs/features/*/check-*.mjs`:

- The in-flight
  `entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs`
  listed row 119 in its `outside` array (rows whose status must stay valid and not be assigned to
  *that* spec). This spec's assignment would fail it, so the planner **relaxed** that pin by
  removing 119 from the array, leaving a comment that names this spec. Flagged for review.
- The remaining matches are the in-flight move gates' wiring entries for
  `src/gen-ui/components/genui-node/genui-node.component.ts` (they assert the moved engine imports
  resolve to their new paths); this spec preserves those lines, so no relaxation is needed there.
- No gate pins row 120, either class, either tag or either folder beyond the entries above.

## Baseline gates at the planning tree (detached worktree at HEAD `0c53564c`)

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/genui-fence*.spec.ts' --include='**/genui-node*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'` | 5 files, 35 tests passed (fence 7, node 10, fence story spec 3, visual wiring 4, palette 11); run duration 3.32 s after the build |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Parent roadmap (detached HEAD) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`, exit 0 |
| Parent roadmap (shared tree after the rows 119-120 assignment) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 64 pending, 3 done, 21 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-genui-fence-node/check-genui-fence-node-contract.mjs` | `check-genui-fence-node-contract: rows 119 and 120 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-genui-fence-node-contract.mjs --contract` | expected RED before the implementation - 60 errors (no `theme.ts`, no READMEs, no node spec extensions/story, `styleUrls`, off-palette hex including the 29 distinct node values and the `donutGradient` series, entry-README names) |
| Relaxed neighbour gate (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs` | row 119 is no longer pinned by its `outside` list (verified by this spec's `contract-state` mode, which asserts the relaxed array). The gate currently reports rows 117/118 as `pending` on the shared tree: their assignment was lost in a concurrent reset before this planner's edits and belongs to that spec, not this slice. Flagged relaxation |
| Plan validator | `python3 <spec-lean>/scripts/validate_plan.py .../plan.md --root .` | `0 error(s), 0 warning(s)`, exit 0 |
| Checks validator | `python3 <spec-lean>/scripts/validate_checks.py .../checks.md --root /tmp/decaf-genui-fence-node-baseline --execute` | `0 error(s), 0 warning(s)`, exit 0 (Build line green at the clean detached worktree) |
| Neighbour gate scan | `grep -rn -E '\b(119\|120)\b\|genui-fence\|genui-node\|GenuiFence\|GenuiNode' workdocs/ai/specs/features/*/check-*.mjs` | one pin (action-provenance-block `outside` list) - relaxed and flagged; the rest are the in-flight move gates' node-import wiring entries |

Scoped lib unit files at the baseline: `src/gen-ui/components/genui-fence/genui-fence.component.spec.ts`
(7 tests), `src/gen-ui/components/genui-node/genui-node.component.spec.ts` (10 tests),
`src/stories/gen-ui/genui-fence.stories.spec.ts` (3 tests),
`src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts` (4 tests) and
`src/gen-ui/components/genui-palette.spec.ts` (11 tests). The new
`src/stories/gen-ui/genui-node.stories.spec.ts`, the node folder README/theme and both extended
component specs are created by the implementation and run by the same scoped command. No `src/app`
spec is affected, so the app suite is not a baseline gate of this spec.

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/genui-fence*.spec.ts' --include='**/genui-node*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'` | 6 files green (fence component, node component, fence story spec, node story spec, visual wiring, palette) |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics |
| 5 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-fence-node/check-genui-fence-node-contract.mjs` | `rows 119 and 120 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-fence-node/check-genui-fence-node-contract.mjs --contract` | exit 0 after the implementation |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |
| 8 | Relaxed neighbour gate (state only) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs` | its `outside` list no longer pins row 119 (asserted by gate 5); any report about rows 117/118 belongs to that spec |

## Implementation evidence (filled by the implementer at delivery)

Delivered 2026-12-16 on branch `newForAngularMigrations`. Slices: S1 fence `7584bbe`, S2 node
`aa62eb6b`; the S3 evidence commit is the HEAD carrying this file. Everything below was run at that
HEAD, one heavy job at a time. No screenshot was produced, stored or indexed
(`POLICY.md`, 2026-12-16).

| # | Gate | Command | Result at the delivered HEAD |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/genui-fence*.spec.ts' --include='**/genui-node*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'` | `6 passed (6)` files, `60 passed (60)` tests: fence component 14, node component 18, fence story spec 3, node story spec 3, visual wiring 4, palette 18; exit 0 |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| 5 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-fence-node/check-genui-fence-node-contract.mjs` | `check-genui-fence-node-contract: rows 119 and 120 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-fence-node/check-genui-fence-node-contract.mjs --contract` | `check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green`, exit 0 |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`, exit 0 (counts include the concurrent in-flight specs' assignments) |
| 8 | Relaxed neighbour gate (state only) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs` | `check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec`, exit 0; its `outside` list no longer pins row 119 and the comment names this spec |

Implementation deltas against the baseline:

- Fence: `theme.ts` with the 4 slots and `genuiFenceTheme`; `styleUrl`; a root wrapper binding
  `elementClass()`; text/panel/fallback slots bound through `theme`; `@Dynamic()`,
  `IDecafComponent`, the six contract members and the `untracked` dark toggle; `#6b7280` →
  `var(--dsl-g-muted, var(--decaf-muted-color, inherit))`, `#f7f8fb` →
  `var(--dsl-g-surface-alt, var(--decaf-surface-alt, transparent))`; spec extended 7 → 14 tests;
  folder README added.
- Node: `theme.ts` with the 3 slots and `genuiNodeTheme`; `styleUrl`; the root binds
  `elementClass()` and the gate/fallback slots through `theme`; `@Dynamic()`, `IDecafComponent`, the
  contract members and the dark toggle; every off-palette literal (122 occurrences, 29 distinct
  values) resolves through the `--dsl-g-*` → `--decaf-*` / `--dcf-color-*` chain with `color-mix`
  tints and keyword terminals; `donutGradient`'s six-hex series became
  `var(--dcf-color-*)`/`var(--decaf-*)` tokens; spec extended 10 → 18 tests; folder README added;
  `genui-node.stories.ts` (5 exports, 3 plays) and its 3-test story spec added.
- Entry README names both classes and folders additively in the quick start and theming sections.
- Review round 1 (contrast fix, the HEAD carrying this file): node status text/badges/icons/quiz
  results no longer paint the saturated core token on their own 12–20% tints. Local
  `--genui-node-status-*-ink` variables darken the core token toward black in light
  (`color-mix(base 45% / danger 60% / primary 45%, var(--dcf-color-contrast-black))`) and lighten it
  toward white in dark (`color-mix(base 30% / primary 25%, var(--dcf-color-contrast-white))`); tints
  stay the fills and borders keep the core token. Every status pair is now ≥ 6.36:1 light and
  ≥ 7.81:1 dark (AA 4.5:1), none below its pre-port column; the full
  before/after table is in `REPORT.md` under "Accessibility: status ink contrast (review round 1 fix)".
  No token was added to `_genui-palette.scss` and no off-palette literal was introduced.
- Untouched as required: the engine import specifiers in `genui-node.component.ts` (lines 9-19),
  `src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts`, `src/gen-ui/components/genui-palette.spec.ts`,
  `_genui-palette.scss`, `fence.ts`, `conditions.ts`, `sanitize.ts`, `limits.ts`,
  `render-context.ts`, `types.ts`, the i18n catalogs, the fence stories and every in-flight slice's
  files.

Visual check (prose only, no PNG): not performed in this run. The Storybook contract is pinned by
the story specs and the `Default`/`Gated`/`Fallback` plays, and the renderer behavior by the
component specs; a reviewer may open `Components/Gen UI/Fence` and `Components/Gen UI/Node` in the
Storybook dev server to confirm light/dark rendering.
