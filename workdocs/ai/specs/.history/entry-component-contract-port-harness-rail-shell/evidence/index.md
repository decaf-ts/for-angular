# Evidence index — entry component contract port, harness-ui slice (rail and shell)

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`a3a2ce237cf925789ac5741eefdf3c1b4c87fcd4`. The working tree also carries the in-flight sibling
work of rows 80-90 (implemented row 80-82 files, the projects-page edit of row 86, the
project-settings move of row 85 and the rows 83-90 spec folders) plus the git-ignored
`__pycache__`, which this planner preserved unchanged.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o
roadmap, commita e para, eu reviso e libero pra vc continuar". Scope per the dispatch: only
harness-ui and gen-ui entries; the graph editor is excluded (owner: "nao pow, nao inclui graph!").

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen rows

- Roadmap row 91 of 173: `HarnessRailComponent` (`ngx-decaf-harness-rail`), added 2026-12-09 in
  `38baefae`, entry `harness-ui`. Source: `src/harness-ui/shell/harness-rail.component.ts` (174
  lines, flat; selector 21, `OnPush` 23, template 24-53, styles 54-152 with 13 blocks and two
  media blocks, class 154-174), spec (100 lines, 5 tests), story
  `src/stories/harness-ui/harness-rail.stories.ts` (78 lines, 4 exports including the closing
  `Dark mode`, no play) and its 3-test story spec, export at `src/harness-ui/public-api.ts:2`.
- Roadmap row 92 of 173: `HarnessShellComponent` (`ngx-decaf-harness-shell`), added 2026-12-09 in
  `38baefae`, entry `harness-ui`. Source: `src/harness-ui/shell/harness-shell.component.ts` (312
  lines, flat; selector 23, `OnPush` 25, host metadata 26-35, template 36-81, styles 82-288 with
  23 blocks and three media blocks, class 290-312), spec (260 lines, 13 tests), story
  `src/stories/harness-ui/harness-shell.stories.ts` (143 lines, 7 exports including the closing
  `Dark mode` and the `MobileDrawer` play) and its 3-test story spec, export at
  `src/harness-ui/public-api.ts:1`.
- Roadmap notes for both rows: no `.html`, no `.scss`, no `theme.ts`, no README, no `@Dynamic()`,
  no `IDecafComponent`; the rail carries 4 `color-mix` literals, 15 `--dcf-alias-*` references,
  Canvas 3, CanvasText 5, Highlight 2, ActiveText 1 and the `is-active` state class; the shell
  carries 6 `color-mix` literals, 44 `--dcf-alias-*` references, Canvas 7, CanvasText 8, `host`
  metadata and four `harness-shell--*` state classes; neither has off-palette hex, a translated key
  or a production consumer. `saaskit: none` for both.
- Pairing: 174 + 312 = 486 lines, both rows below the program's 1144-line solo benchmark and
  sharing no product file, so they take one spec with two sequential component slices plus the
  shared-prose slice; the task dispatch names rows 91 and 92 together. They are the last two
  pending harness-ui rows; the next spec continues with the first pending gen-ui row (row 102).
- Planner assignment applied to the shared roadmap: rows 91 and 92 are
  `in spec entry-component-contract-port-harness-rail-shell` in the parent `roadmap.md` (status
  and spec column) and in `evidence/inventory.tsv` (status column). Row 90 stays the
  command-palette/breadcrumb spec's; row 93 stays `pending` outside this spec.
- Re-verification before choosing: both components still carry their inline template/styles and
  lack every contract artifact on 2026-12-16 (both flat in `shell/`), so neither is already ported.
  The scoped lib baseline is green at this tree.
- Neighbour gate relaxation: none needed. Every `check-*.mjs` of the series was scanned and run on
  2026-12-16 (all 17 series gates green after the assignment plus the shared check-port gate); the
  only occurrence of row 91 is the command-palette/breadcrumb gate's neighbour list (`[88, 91]`),
  which only requires that row 91 is not assigned to *that* spec and stays green with this
  assignment. No gate pins a rail/shell importer path.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `HarnessRail`, `HarnessShell`, `harness-rail` and `harness-shell` across the checkout: no
  matches, so no component source exists there.
- No partially migrated counterpart to compare; the port is contract alignment in this
  repository. The roadmap records `saaskit: none` for both rows.

## Shared-checkout note

The checkout is shared with the in-flight sibling slices of the series: rows 80-82 are
implemented or being implemented, row 85's project-settings folder move and row 86's projects-page
edit are in the working tree, and rows 83-90 have their specs written or in flight (row 88 owns the
workspaces-page export line, rows 83-85 own the canvas/mini/project-settings export lines, rows
89-90 own the breadcrumb export line 3). This planner changed only this spec folder and
roadmap/inventory rows 91-92, preserved every sibling line in `src/harness-ui/public-api.ts` and
`src/harness-ui/README.md`, and relaxed no neighbouring gate. Neither component has a production
consumer (`public-api.ts` and the stories are the only importers).

## Baseline gates at the planning tree

Run one at a time; the scoped commands are the ones `checks.md` names. The shared tree is
mid-move for row 85's project-settings folder, but it compiles, lints and runs the scoped tests
green, so no detached worktree baseline was needed.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/shell/harness-rail.component.spec.ts' --include='**/shell/harness-shell.component.spec.ts' --include='**/harness-rail.stories.spec.ts' --include='**/harness-shell.stories.spec.ts'` | 4 files, 24 tests passed (rail 5, shell 13, two story specs 3 each); 4.26 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 |
| Parent roadmap (after the rows 91/92 assignment) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 58 pending, 3 done, 27 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell/check-harness-rail-shell-contract.mjs` | `check-harness-rail-shell-contract: rows 91-92 assigned to this spec`, exit 0 |
| New spec contract | same command `--contract` | expected RED before the implementation - exit 1, 16 errors: both components sit flat and lack the folder artifacts, `public-api.ts` exports the flat paths, the entry README does not name them, and the shared scan reports the flat imports |
| Sibling gates | every `check-*.mjs` of the series in default mode | 17 series gates green after the rows 91/92 assignment; the shared `upstream-handover-prep/check-port.mjs` green |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell --root .` | 0 error(s), 0 warning(s), exit 0 |

## Implementation gate block (filled by the implementer at the reviewed HEAD)

Run 2026-12-16 on branch `newForAngularMigrations`; three slices. Commits `6c6ae49` (S1 rail) and
`0c53564` (S2 shell); the S3 content (this evidence block, REPORT, entry README, roadmap/inventory
assignment, gate corrections and the grid-placement fix) landed at `954e255b` because a concurrent
session's commit swept the shared index and my own S3 `git commit` lost the HEAD ref race.

Re-run in full after the review round 1 fixes (inclusive breakpoints and the 1280-and-below
sidebar track collapse).

- unit-lib: `npm run test:fast -- --include='**/harness-rail.component.spec.ts' --include='**/harness-shell.component.spec.ts' --include='**/harness-rail.stories.spec.ts' --include='**/harness-shell.stories.spec.ts'` — 4 files, 30 tests passed (rail 8, shell 16, story specs 3 + 3); exit 0.
- lint: `rtk proxy npm run lint` — `All files pass linting.`; exit 0.
- spec-types: `npx tsc -p tsconfig.spec.json --noEmit` — `TypeScript: No errors found`; exit 0.
- lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` — `TypeScript: No errors found`; exit 0 (the 3 transient `TS2307` errors seen mid-run were the in-flight sibling moves under `src/gen-ui`, no file of this spec involved, and cleared when those commits landed).
- contract (default): `node workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell/check-harness-rail-shell-contract.mjs` — `check-harness-rail-shell-contract: rows 91-92 assigned to this spec`; exit 0.
- contract (`--contract`): same command `--contract` — `check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green`; exit 0.
- roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` — `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`; exit 0 (the counts move with the concurrent sessions' rows; the gate compares roadmap and inventory).

### Review round 1 live values (Storybook dev server, computed styles)

- 1281px: `grid-template-columns: 64px 264px 585px 336px`, inspector `static`; 1280px:
  `64px 248px 936px`, inspector `fixed`; 1025px: `64px 248px 681px`; 1024px:
  `56px 248px 688px`; 769px: three columns, sidebar/dock `block`, toggle `none`; 768px:
  `736px` single column, rows `52px / 659px / 89px`, sidebar/dock `none`, toggle `flex`; rail at
  768px `flex-direction: row`, `space-around`, no right border, `0 8px` padding.
- `Sidebar hidden`: 1200px `64px 0px 1104px`, main at x=80; 1440px `64px 0px 1008px 336px`,
  inspector `static`, main at x=80.
- Drawer at 768px: toggle → `data-drawer="open"`, `aria-expanded="true"`, inspector `fixed`
  336px, backdrop `block`; close → `closed`, `false`, backdrop removed. Both `Dark mode` stories
  render dark.

### Gate corrections applied during implementation

- The `--contract` mode's flat-import scan matched the required folder export as a
  substring (`./shell/harness-shell/harness-shell.component'` contains
  `shell/harness-shell.component'`), so the gate could never pass alongside its own folder-export
  check. The six patterns are now anchored with `from ` (only real import specifiers match).
- The rail aria expectation required the literal `aria-current="page"`, which the preserved
  dynamic binding `[attr.aria-current]="item.active ? 'page' : null"` cannot contain; the gate now
  requires the binding `[attr.aria-current]` and the spec proves the `page` value on the active
  item and its absence on the others.
- Review round 1: the shell variant list now expects the inclusive-boundary literals
  `max-[1281px]:`, `max-[1025px]:` and `max-[769px]:` (Tailwind's `max-[Npx]` is strict; the base
  stylesheet's `max-width` boundaries are inclusive).
