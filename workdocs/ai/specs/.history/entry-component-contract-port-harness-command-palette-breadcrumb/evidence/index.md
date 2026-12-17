# Evidence index — entry component contract port, harness-ui slice (command palette and breadcrumb)

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`373599a2a60a24922339c8b48e336c26357522dc`. The working tree also carries the sibling rows 80-82
implementations, the rows 83-88 spec folders and their in-flight documentation edits plus the
git-ignored `__pycache__`, which this planner preserved unchanged.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o
roadmap, commita e para, eu reviso e libero pra vc continuar". Scope per the dispatch: only
harness-ui and gen-ui entries; the graph editor is excluded (owner: "nao pow, nao inclui graph!").

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen rows

- Roadmap row 89 of 173: `HarnessCommandPaletteComponent`
  (`ngx-decaf-harness-command-palette`), added 2026-12-09 in `38baefae`, entry `harness-ui`.
  Source: `src/harness-ui/command-palette/harness-command-palette.component.ts` (415 lines;
  selector 41, `OnPush` 43, inline template 44-97, inline styles 98-194 with 14 blocks and no
  media block, class 196-415), spec (246 lines, 10 tests), story
  `src/stories/harness-ui/harness-command-palette.stories.ts` (114 lines, 9 exports including the
  closing `Dark mode`) and its 3-test story spec, export at `src/harness-ui/public-api.ts:4`, plus
  the demo page consumer `src/app/pages/harness/command-palette/` (page 123 lines and its 169-line
  spec selecting the component's internal classes).
- Roadmap row 90 of 173: `HarnessBreadcrumbComponent` (`ngx-decaf-harness-breadcrumb`), added
  2026-12-09 in `38baefae`, entry `harness-ui`. Source:
  `src/harness-ui/shell/harness-breadcrumb.component.ts` (130 lines, flat in the shared `shell/`
  folder; selector 22, `OnPush` 24, inline template 25-50, inline styles 51-109 with 8 blocks and
  no media block, class 111-130), spec (106 lines, 6 tests), story
  `src/stories/harness-ui/harness-breadcrumb.stories.ts` (93 lines, 6 exports including the
  closing `Dark mode`, no plays) and its 3-test story spec, export at
  `src/harness-ui/public-api.ts:3`.
- Roadmap notes for both rows: no `.html`, no `.scss`, no `theme.ts`, no README, no `@Dynamic()`,
  no `IDecafComponent`; the palette additionally carries 10 `color-mix` literals, 29
  `--dcf-alias-*` references, 11 CanvasText and 2 Highlight keywords and the `is-active` state
  class; the breadcrumb carries 3 `color-mix` literals, 9 `--dcf-alias-*` references, 5 CanvasText
  and 1 Highlight keyword; neither has off-palette hex, a testid or a translated key. `saaskit:
  none` for both.
- Pairing: 415 + 130 = 545 lines, both rows below the program's 1144-line solo benchmark and
  sharing no product file, so they take one spec with two sequential component slices plus the
  shared-prose slice; the task dispatch names rows 89 and 90 together.
- Planner assignment applied to the shared roadmap: rows 89 and 90 are
  `in spec entry-component-contract-port-harness-command-palette-breadcrumb` in the parent
  `roadmap.md` (status and spec column) and in `evidence/inventory.tsv` (status column). Row 88
  stays the workspaces-page spec's; row 91 stays `pending`.
- Re-verification before choosing: both components still carry their inline template/styles and
  lack every contract artifact on 2026-12-16 (the palette in its folder, the breadcrumb flat), so
  neither is already ported. The scoped lib baseline and the app suite are green at this tree.
- Neighbour gate relaxation: none needed. Every `check-*.mjs` of the series was scanned and run on
  2026-12-16; the only occurrence of row 89 is the workspaces-page gate's neighbour list
  (`[87, 89]`), which only requires that row 89 is not assigned to the projects-page/workspaces
  spec and stays green with this assignment. No gate pins a palette/breadcrumb importer path.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `HarnessCommandPalette`, `HarnessBreadcrumb`, `harness-command-palette` and
  `harness-breadcrumb` across the checkout: no matches, so no component source exists there.
- No partially migrated counterpart to compare; the port is contract alignment in this
  repository. The roadmap records `saaskit: none` for both rows.

## Shared-checkout note

The checkout is shared with the in-flight sibling slices of the series: rows 80-82 are implemented
or being implemented (HEAD plus working-tree edits), rows 83-88 have their specs written (row 88
owns the workspaces-page export line; rows 83-85 own the canvas/mini/project-settings export
lines). This planner changed only this spec folder and roadmap/inventory rows 89-90, preserved
every sibling line in `src/harness-ui/public-api.ts` and `src/harness-ui/README.md`, and relaxed
no neighbouring gate. The palette's only production consumer is the demo page
(`command-palette.page.ts`, unchanged by the port); the breadcrumb has no app consumer.

## Baseline gates at the planning tree

Run one at a time; the scoped commands are the ones `checks.md` names. The shared tree compiles
(both typechecks green), so no detached worktree baseline was needed. The first spec-typecheck
run failed transiently on `src/harness-ui/graph/run-graph-mini/run-graph-mini.component.spec.ts`
(`SVGSVGElement` vs `HTMLElement`, a sibling edit landing mid-run); the immediate re-run at the
same tree is clean.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/command-palette/harness-command-palette.component.spec.ts' --include='**/shell/harness-breadcrumb.component.spec.ts' --include='**/harness-command-palette.stories.spec.ts' --include='**/harness-breadcrumb.stories.spec.ts'` | 4 files, 22 tests passed (palette 10, breadcrumb 6, two story specs 3 each); 4.39 s |
| App suite | `npm run test:app` | 75 files, 439 tests passed (the palette demo page spec included); 24.67 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 (first run transiently red on the sibling `run-graph-mini.component.spec.ts` mid-edit; re-run clean) |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Parent roadmap (after the rows 89/90 assignment) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 60 pending, 3 done, 25 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-command-palette-breadcrumb/check-harness-command-palette-breadcrumb-contract.mjs` | `check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec`, exit 0 |
| New spec contract | same command `--contract` | expected RED before the implementation - exit 1, 22 errors: the palette lacks `.html`/`.scss`/`theme.ts`/README and keeps an inline template/styles without `@Dynamic()`/`IDecafComponent`; the breadcrumb sits flat and lacks the folder; `public-api.ts` exports the flat breadcrumb path; the demo page spec selects the old classes; the entry README does not name the components |
| Sibling gates | every `check-*.mjs` of the series in default mode | 16 sibling gates green after the rows 89/90 assignment (rows 1-2, 4-13, 76-88 and this spec) |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-harness-command-palette-breadcrumb --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-harness-command-palette-breadcrumb --root .` | 0 error(s), 0 warning(s), exit 0 |

## Implementation gate block (filled by the implementer at the reviewed HEAD)

Implemented at HEAD after S1 (`b8c4c08`) and S2, with S3 adding the entry README statement and
this evidence, 2026-12-16. All commands ran in the foreground, one heavy job at a time, on the
shared checkout (sibling rows 80-88 edits and the row 91 spec folder stayed untouched). The
Storybook dev server already listening on port 6006 was reused for the visual check; no
screenshot was produced or stored (`POLICY.md`, 2026-12-16).

- unit-lib: `npm run test:fast -- --include='**/command-palette/harness-command-palette.component.spec.ts' --include='**/shell/harness-breadcrumb/harness-breadcrumb.component.spec.ts' --include='**/harness-command-palette.stories.spec.ts' --include='**/harness-breadcrumb.stories.spec.ts'` — `Test Files 4 passed (4)`, `Tests 29 passed (29)` (palette 14 = 10 behavior + 4 contract; breadcrumb 9 = 6 behavior + 3 contract; the two story specs 3 each), duration 4.42 s, exit 0
- unit-app: `npm run test:app` — `Test Files 75 passed (75)`, `Tests 439 passed (439)` (the palette demo page spec included), duration 20.27 s, exit 0
- lint: `rtk proxy npm run lint` — `All files pass linting.`, exit 0
- spec-types: `npx tsc -p tsconfig.spec.json --noEmit` — `TypeScript: No errors found`, `spec types exit 0`
- lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` — `TypeScript: No errors found`, `lib types exit 0`
- contract (default): `node workdocs/ai/specs/features/entry-component-contract-port-harness-command-palette-breadcrumb/check-harness-command-palette-breadcrumb-contract.mjs` — `check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec`, exit 0
- contract (`--contract`): `node workdocs/ai/specs/features/entry-component-contract-port-harness-command-palette-breadcrumb/check-harness-command-palette-breadcrumb-contract.mjs --contract` — `check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green`, exit 0
- roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` — `check-roadmap: 173 rows, 48 ported, 48 pending, 3 done, 37 in spec, 37 excluded`, exit 0 (the in-spec count moves as sibling slices of the shared checkout land)

S1 was committed as `b8c4c08` (`DECAF-26 refactor(harness-command-palette): move palette to the
component contract`); S2 as `a303307` (`DECAF-26 refactor(harness-breadcrumb): move breadcrumb to
the component contract`). The S3 commit carries the entry README statement, this evidence block
and `REPORT.md`. The repository pre-commit hook ran `graphify update` and staged `graphify-out/`
into both slice commits (its documented job), beyond the implementer's listed paths; flagged in
`REPORT.md`.
