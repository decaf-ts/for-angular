# Evidence index — entry component contract port, gen-ui panel dock

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`8d02b78cffb084d430d3cd84fafa20c55be726d3`.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner instruction (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza
o roadmap, commita e para, eu reviso e libero pra vc continuar".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) - no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen row

- Roadmap row 121 of 173: `GenuiPanelDockComponent` (`ngx-decaf-genui-panel-dock`), added
  2026-11-20 in `24097fad`, entry `gen-ui`. Source:
  `src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.ts` (64 lines, external
  template 19 lines, stylesheet 61 lines, 3-test spec 74 lines; no `theme.ts`, no folder README, no
  `@Dynamic()`, no `IDecafComponent`; `styleUrls` instead of `styleUrl`; 7 existing class hooks; 5
  off-palette hex `#d9dee8`, `#e5e7eb`, `#eef2ff`, `#3730a3`, `#6b7280` plus the allowed `#fff`). It
  already has a dedicated story set (`src/stories/gen-ui/genui-panel-dock.stories.ts`, five exports,
  four plays, closing `Dark mode`) and a 3-test story spec, so the roadmap records no story gap. The
  entry README names neither the class nor the folder.
- Row 121 was `pending` in the audit before this assignment; rows 105-109 and 122 belong to the
  `agent` entry and are out of this planner's scope; the graph editor rows are `excluded`.
- The dispatch named rows 121-122, but "takes what remains": row 122 is the `agent` entry's
  `DcfChatComposerComponent`, already `ported` with no gaps, so the only remaining `pending` gen-ui
  row is 121. One component, far below the 1144-line solo benchmark: one spec, two slices.
- Planner assignment applied to the shared roadmap: row 121 is
  `in spec entry-component-contract-port-genui-panel-dock` in the parent `roadmap.md` (status and
  spec column) and in `evidence/inventory.tsv` (status column). Row 101 stays `excluded`; every
  other row keeps its own status and assignment.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `GenuiPanelDock`, `genui-panel-dock` and `ngx-decaf-genui-panel-dock` across `src/` and `tests/`:
  0 matching files.
- Conclusion: no counterpart exists there, so there is no partially migrated version to compare; the
  port is contract alignment in this repository. The roadmap records `saaskit: none` for row 121.

## Shared-checkout note and sequencing

The planning run happened while the shared checkout was mid-move for the in-flight harness-ui and
gen-ui work (staged renderer/engine renames, untracked in-flight spec folders and other planners'
roadmap/inventory edits; the roadmap and inventory files changed on disk during the run and were
re-checked after every edit). The baseline gates below were measured in a detached worktree at HEAD
`8d02b78c` (`/tmp/decaf-genui-panel-dock-baseline`, clean HEAD checkout with the checkout's
`node_modules` linked). The planner changed nothing outside the spec folder, the two shared roadmap
files (row 121 plus the 20 restored rows) and no gate file.

Shared-file sequencing: this spec runs after
`entry-component-contract-port-genui-gantt-schedule` (rows 102-103),
`entry-component-contract-port-genui-social-diagram` (rows 104 and 110),
`entry-component-contract-port-genui-echart-map` (rows 111-112),
`entry-component-contract-port-genui-mermaid-plot` (rows 113-114),
`entry-component-contract-port-genui-scene3d-svg` (rows 115-116),
`entry-component-contract-port-genui-action-provenance-block` (rows 117-118) and
`entry-component-contract-port-genui-fence-node` (rows 119-120) land at `src/gen-ui/README.md`.
This spec edits only that README among the shared gen-ui files, additively, and does **not** edit
`src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts` or
`src/gen-ui/components/genui-palette.spec.ts`: the dock is already exported, module-listed and
palette-tested, so no wiring change is due. The dock folder, its spec and its story share no file
with any in-flight slice. No file is shared with the in-flight harness-ui rows (`src/harness-ui/**`,
`src/harness-ui/README.md`, `src/stories/harness-ui/**`).

## Neighbour gate scan and roadmap integrity

Scanned every `workdocs/ai/specs/features/*/check-*.mjs` on 2026-12-16 with
`grep -rn -E '\b121\b|genui-panel|GenuiPanel|panel-dock' workdocs/ai/specs/features/*/check-*.mjs`:

- The only match is the fence-node gate's `outside` list (which includes row 121) and its
  `GenuiPanelService` needle for the fence spec. That gate only requires row 121 to keep a valid
  status that is not its own assignment; this spec's status satisfies it. **No gate was relaxed.**
- Running every `check-*.mjs` in default mode found 20 sibling rows whose `in spec` assignment had
  been lost to concurrent whole-file rewrites. The pre-restoration gate output named the expected
  spec for each; 13 gates were red:

| Gate (default mode) | Lost rows it named | Expected spec |
| --- | --- | --- |
| `check-genui-action-provenance-block-contract.mjs` | 117, 118 | `entry-component-contract-port-genui-action-provenance-block` |
| `check-genui-social-diagram-contract.mjs` | 104, 110 | `entry-component-contract-port-genui-social-diagram` |
| `check-genui-echart-map-contract.mjs` | 111, 112 | `entry-component-contract-port-genui-echart-map` |
| `check-genui-mermaid-plot-contract.mjs` | 113, 114 | `entry-component-contract-port-genui-mermaid-plot` |
| `check-genui-scene3d-svg-contract.mjs` | 115, 116 | `entry-component-contract-port-genui-scene3d-svg` |
| `check-harness-block-palette-contract.mjs` | 80 | `entry-component-contract-port-harness-block-palette` |
| `check-harness-board-page-contract.mjs` | 82 | `entry-component-contract-port-harness-board-page` |
| `check-harness-graph-canvas-mini-contract.mjs` | 83 | `entry-component-contract-port-harness-graph-canvas-mini` |
| `check-harness-run-graph-mini-project-settings-contract.mjs` | 84, 85 | `entry-component-contract-port-harness-run-graph-mini-project-settings` |
| `check-harness-projects-page-contract.mjs` | 86 | `entry-component-contract-port-harness-projects-page` |
| `check-harness-workspace-files-tab-contract.mjs` | 87 | `entry-component-contract-port-harness-workspace-files-tab` |
| `check-harness-workspaces-page-contract.mjs` | 88 | `entry-component-contract-port-harness-workspaces-page` |
| `check-harness-command-palette-breadcrumb-contract.mjs` | 89, 90 | `entry-component-contract-port-harness-command-palette-breadcrumb` |

- Each shown gate printed, for its rows: `ERROR roadmap row <n> status is 'pending', expected 'in
  spec <spec>'`, `ERROR roadmap row <n> spec is '', expected this spec` and the same for the
  inventory status. The planner restored exactly those 20 rows - status and spec columns only, never
  content - and re-ran every gate:
  `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`, and each of the
  25 sibling gates printed its green summary line (e.g.
  `check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec`). Flagged
  in `REPORT.md`.
- A concurrent role then rewrote both shared files back to their HEAD content once (observed at the
  final verification pass: `git diff` for the program folder was empty, the roadmap reported 64
  pending and 13 sibling gates were red again). The planner re-applied the same 21 status/spec edits
  (row 121 plus the 20 restorations) and re-ran the full sweep in one pass: roadmap gate and all 25
  sibling gates exit 0, roadmap `173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`.
  If a later whole-file rewrite reclaims the rows again, the same gate output is the proof of what
  must be restored; no content other than the status and spec columns was ever edited.

## Baseline gates at the planning tree (detached worktree at HEAD `8d02b78c`)

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/genui-panel-dock*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'` | 4 files, 21 tests passed (dock 3, dock story spec 3, visual wiring 4, palette 11); run duration 3.00 s after the build |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `spec types exit 0`, no diagnostics |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `lib types exit 0`, no diagnostics |
| Parent roadmap (detached HEAD) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`, exit 0 |
| Parent roadmap (shared tree after the restorations and the row 121 assignment) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-genui-panel-dock/check-genui-panel-dock-contract.mjs` | `check-genui-panel-dock-contract: row 121 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-genui-panel-dock-contract.mjs --contract` | expected RED before the implementation - 39 errors (no `theme.ts`, no README, no spec extensions, `styleUrls`, off-palette hex `#d9dee8`/`#e5e7eb`/`#eef2ff`/`#3730a3`/`#6b7280`, entry-README names) |
| Sibling gates (default mode) | `node workdocs/ai/specs/features/entry-component-contract-port-*/check-*.mjs` (25 gates, one at a time) | every gate exit 0 and its green summary line; no gate relaxed |
| Plan validator | `python3 <skill-dir>/scripts/validate_plan.py .../plan.md --root .` | `0 error(s), 0 warning(s)`, exit 0 |
| Checks validator | `python3 <skill-dir>/scripts/validate_checks.py .../checks.md --root /tmp/decaf-genui-panel-dock-baseline --execute` | `0 error(s), 0 warning(s)`, exit 0 (Build line green at the clean detached worktree) |

Scoped lib unit files at the baseline:
`src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.spec.ts` (3 tests),
`src/stories/gen-ui/genui-panel-dock.stories.spec.ts` (3 tests),
`src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts` (4 tests) and
`src/gen-ui/components/genui-palette.spec.ts` (11 tests). The extended component spec, the folder
README and the theme file are created by the implementation and run by the same scoped command. No
`src/app` spec is affected, so the app suite is not a baseline gate of this spec.

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/genui-panel-dock*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'` | 4 files green (dock component, dock story spec, visual wiring, palette) |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics |
| 5 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-panel-dock/check-genui-panel-dock-contract.mjs` | `row 121 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-panel-dock/check-genui-panel-dock-contract.mjs --contract` | exit 0 after the implementation |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |
| 8 | Sibling gates (state only) | `node workdocs/ai/specs/features/entry-component-contract-port-*/check-*.mjs` (default mode, one at a time) | every gate exit 0; a red gate means a lost assignment and is a finding at that head |

## Implementation evidence (filled by the implementer at delivery)

Implementer run 2026-12-16, branch `newForAngularMigrations`, S1 commit
`a430b24b` (`DECAF-26 feat(gen-ui): port the panel dock to the component contract`) built on the
planning base `8d02b78c`. Gates run one at a time in the shared checkout; the graphify churn staged
by the orchestrator was already in the index at commit time (flagged in `REPORT.md`).

| # | Gate | Command | Result at this HEAD |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/genui-panel-dock*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'` | 4 files passed, 41 tests: dock component 16, dock story spec 3, visual wiring 4, palette 18 (`Test Files 4 passed (4)`, `Tests 41 passed (41)`, 3.70 s) after fix round 1 |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| 5 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-panel-dock/check-genui-panel-dock-contract.mjs` | `check-genui-panel-dock-contract: row 121 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-panel-dock/check-genui-panel-dock-contract.mjs --contract` | `check-genui-panel-dock-contract: row 121 assigned to this spec, contract green`, exit 0 |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`, exit 0 |
| 8 | Sibling gates (state only) | every `node workdocs/ai/specs/features/entry-component-contract-port-*/check-*.mjs` in default mode, one at a time | 28 gates exit 0, each printing its own `rows N assigned to this spec` line (including `check-genui-panel-dock-contract: row 121 assigned to this spec`); the roadmap gate is #7 |

The extended dock spec adds 13 contract tests (the literal hook map, 7 parameterized slot assertions
against those literals, the published body slot, the `IDecafComponent` surface/uid/caller-class
merge, the media-signal dark toggle, the engine registration and the Portuguese labels) on top of
the 3 preserved behavior tests. Fix round 1 hardened the contract gate: it now hashes the four
C2 behavior-contract files (`genui-panel.service.ts`, `panel.ts`, `render-context.ts`,
`i18n/genui-i18n.ts`), requires the literal `type="button"`, close `aria-label`, title fallback and
`@else` branch, and matches each `slot: 'hook'` pair (a swapped mapping fails). Badge contrast after
the fix: light 5.66:1 over white / 5.45:1 over gray-50, dark 5.66:1 (all AA). The 20 restored
sibling rows remain `in spec` at this HEAD and every sibling gate confirms its own assignment.

**Visual check (prose only, no PNG; `POLICY.md` 2026-12-16):** not walked in a live browser in this
run; the contract is proved by the contract gate in both modes and the deterministic specs above.
The review round may note the Storybook walk in `REPORT.md`.
