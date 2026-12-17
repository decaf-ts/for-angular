# REPORT — entry component contract port, gen-ui panel dock

**Base commit:** `8d02b78cffb084d430d3cd84fafa20c55be726d3` (branch `newForAngularMigrations`, 2026-12-16; the shared checkout carried in-flight harness-ui and gen-ui move work, other planners' workdocs edits and in-flight gen-ui spec folders, so the baseline gates were measured in a detached worktree at this commit)

## Cross-reference and owner instruction

This is the last gen-ui spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/entry-component-contract-port/` (rows 1-2),
`workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/` (row 3), the delivered
in-tree slice `entry-component-contract-port-recovery-card-genui-visual/` (the gen-ui precedent)
and the in-flight `entry-component-contract-port-genui-gantt-schedule/` (rows 102-103),
`entry-component-contract-port-genui-social-diagram/` (rows 104 and 110),
`entry-component-contract-port-genui-echart-map/` (rows 111-112),
`entry-component-contract-port-genui-mermaid-plot/` (rows 113-114),
`entry-component-contract-port-genui-scene3d-svg/` (rows 115-116),
`entry-component-contract-port-genui-action-provenance-block/` (rows 117-118) and
`entry-component-contract-port-genui-fence-node/` (rows 119-120). This spec takes row 121
(`GenuiPanelDockComponent`), the last `pending` gen-ui row in roadmap order; rows 105-109 and 122
belong to the `agent` entry, and the graph editor is excluded.

Owner instruction, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

The shared roadmap row 121 is set to
`in spec entry-component-contract-port-genui-panel-dock` in `roadmap.md` (status and spec column)
and in `evidence/inventory.tsv` (status column; the parent gate compares the two files, so both move
together). Row 101 stays `excluded`; every other row keeps its own status and assignment. The
roadmap and inventory files changed on disk during the planning run (concurrent whole-file rewrites);
the assignment was re-verified after every edit.

**Roadmap integrity (flagged).** Running every `check-*.mjs` in default mode on 2026-12-16 found 20
sibling rows whose `in spec` assignment had been lost to concurrent whole-file rewrites. Each was
restored from the gate's own output (the gate names the expected spec), status and spec columns
only, never content:

| Rows | Restored to |
| --- | --- |
| 80 | `entry-component-contract-port-harness-block-palette` |
| 82 | `entry-component-contract-port-harness-board-page` |
| 83 | `entry-component-contract-port-harness-graph-canvas-mini` |
| 84, 85 | `entry-component-contract-port-harness-run-graph-mini-project-settings` |
| 86 | `entry-component-contract-port-harness-projects-page` |
| 87 | `entry-component-contract-port-harness-workspace-files-tab` |
| 88 | `entry-component-contract-port-harness-workspaces-page` |
| 89, 90 | `entry-component-contract-port-harness-command-palette-breadcrumb` |
| 104, 110 | `entry-component-contract-port-genui-social-diagram` |
| 111, 112 | `entry-component-contract-port-genui-echart-map` |
| 113, 114 | `entry-component-contract-port-genui-mermaid-plot` |
| 115, 116 | `entry-component-contract-port-genui-scene3d-svg` |
| 117, 118 | `entry-component-contract-port-genui-action-provenance-block` |

After the restorations, the parent roadmap gate reports 173 rows, 48 ported, 43 pending, 3 done, 42
in spec and 37 excluded, and all 25 sibling gates exit 0 in default mode. A concurrent role rewrote
both shared files back to their HEAD content once during the final verification pass (empty
`git diff` for the program folder, 64 pending, 13 sibling gates red); the planner re-applied the same
21 status/spec edits and re-ran the full sweep green in one pass. If a later whole-file rewrite
reclaims the rows, the sibling gates' own output is the proof of what must be restored. No neighbour
gate was relaxed by this spec: the fence-node gate's `outside` list includes row 121 but only
requires a valid status that is not its own assignment, which this spec's status satisfies.

**Shared-file sequencing.** This spec runs **after** the in-flight gen-ui slices rows 102-104 and
110-120 land. It edits only `src/gen-ui/README.md` among the shared gen-ui files, additively, and
does **not** edit `src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts`,
`src/gen-ui/components/genui-palette.spec.ts` or any other component folder (the dock is already
exported, module-listed and palette-tested). No product file is shared with the in-flight harness-ui
rows: those touch `src/harness-ui/**`, `src/harness-ui/README.md` and `src/stories/harness-ui/**`
only.

## Playbook: feature

Route: **feature** via `spec-lean` (the task has an approved spec-series contract, and the port
touches more than ten contract artifacts and spec files across the folder, so the spec route
applies). One existing gen-ui component reaches the component contract in two slices; its theme
contract, spec proofs, README, the additive entry-README text, evidence and the shared roadmap state
ship with it. No screenshot evidence is produced or required (`POLICY.md`, 2026-12-16).

## Trace

- Current state: `src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.ts` (64 lines;
  imports 1-10; class JSDoc 12-22; `@Component` 23-29 with selector 24, `templateUrl` 25,
  `styleUrls` 26, imports 27, standalone 28; class 30; injected `panels` 31 and `i18n` 32;
  `context` 35; `action` 38; `openLink` 40; `closed` 42; `title` 45; `emptyText` 47; `closeLabel`
  49; `badge` 51; `spec` 54; `close` 60-63). External template (19 lines; aside 1, header 2,
  badge 3, title 4, close 5, body 7, block branch 8-14, empty 16) and stylesheet (61 lines;
  palette 1-3, host 5-7, aside 9-17 with `#d9dee8` at 12 and `#fff` at 14, header 19-25 with
  `#e5e7eb` at 24, badge 27-35 with `#eef2ff` at 31 and `#3730a3` at 32, title 37-41, close 43-49,
  body 51-55, empty 57-61 with `#6b7280` at 60); 3-test spec (74 lines, tests at 42, 49, 61); no
  `theme.ts`, no folder README, no `@Dynamic()`, no `IDecafComponent`; `styleUrls` instead of
  `styleUrl`. It already has a root `aside`, so `elementClass()` has a hook to bind.
- Story current state: `src/stories/gen-ui/genui-panel-dock.stories.ts` (169 lines; JSDoc 16-24,
  meta 72-87 with title `Components/Gen UI/Panel Dock` at 73 and component at 74, args 79-84,
  `Default` + play 90-110, `Empty` + play 112-123, `Tabs` + play 125-136, `Close` + play 138-148,
  `DarkMode` 150-169) plus its 3-test story spec (43 lines, tests at 12, 22, 30). The roadmap
  records no story gap; neither file is edited.
- Consumers and wiring: `src/gen-ui/index.ts:38`; `src/gen-ui/genui.module.ts:7,17`;
  `src/gen-ui/components/genui-palette.spec.ts:10,41` with the 12 `DARK_TOKENS` at 21-34;
  `src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts:10,39-44` mounts the dock. All
  already reference the class from its folder; no wiring change is due.
- Logic that must not move: `src/gen-ui/genui-panel.service.ts` (`forSession` 30-41, `clear`
  56-64), `src/gen-ui/panel.ts` (`mergePanelSpecs`), `src/gen-ui/render-context.ts`
  (`EMPTY_GENUI_CONTEXT`, `GenuiRenderContext`), `src/gen-ui/types.ts`, the i18n catalogs
  (`panel.*` at 64-67 and 183-186) and `_genui-palette.scss`; all stay unchanged.
- Entry README: `src/gen-ui/README.md` quick start 7-29, additive renderers 31-104, theming
  106-118, freeform visual 120-150, security 152-164, heavy engines 166-171, i18n 173-177; it names
  neither the dock class nor its folder.
- The component declares no change-detection strategy; per `POLICY.md` none is added.
- `@decaf-ts/for-angular`: searched on 2026-12-16 for `GenuiPanelDock`, `genui-panel-dock` and
  `ngx-decaf-genui-panel-dock` across `src/` and `tests/` - 0 matches; no counterpart to compare.

## Data shape

A presentation-layer component. The dock reads the active session panel spec from
`GenuiPanelService.forSession(context().sessionId)` through a computed and renders it in
`GenuiBlockComponent` when present, or the localized empty paragraph otherwise; closing calls
`GenuiPanelService.clear(context().sessionId)` and emits `closed`. It re-emits the block's `action`
and `openLink` outputs and keeps no storage of its own. Nothing is migrated, fetched as data or
seeded; the change adds the `theme.ts` class slots, the `IDecafComponent` surface, the folder README,
the extended spec proofs and the token-based styling source, and leaves every service, stored shape
and rendered behavior byte-identical.

## Throughput

- Blocking first steps: the in-flight gen-ui slices rows 102-104 and 110-120 must land before S2's
  entry-README edit; no file is shared with the in-flight harness-ui rows, and S1 touches only the
  dock folder.
- Independent workstreams: none - one component, one product slice.
- Shared mutable state: `src/gen-ui/README.md` (S2 only); nothing else is shared.
- Smallest safe decomposition: one implementer running S1 then S2 (one component, 64 class lines,
  7 theme slots, one spec extended, one 61-line stylesheet de-literalised, one README written).

## Hypotheses

None - this is the feature playbook; the component exists and its contract gaps are audited in the
roadmap, so there is no failure hypothesis to test. Five code facts were confirmed by reading the
source: the dock renders into a root `aside` that already carries the `genui-panel` hook, so
`elementClass()` binds there without a wrapper; it publishes exactly 7 class hooks and no others;
its stylesheet carries 5 off-palette literals (`#d9dee8`, `#e5e7eb`, `#eef2ff`, `#3730a3`,
`#6b7280`) plus the allowed `#fff`; its dedicated story set with four plays and a closing `Dark mode`
already exists, so no story work is due; and it is already exported, module-listed and
palette-tested, so no wiring edit is due.

## Decision

One shape is settled by the program contract and the gen-ui precedent: keep the component in its
per-component folder, take its class hooks from `theme.ts` slots (current hook names byte for byte),
make the stylesheet palette-only and keep the `_genui-palette.scss` dark mixin, add
`IDecafComponent` + `@Dynamic()` + the media-service dark toggle, keep every behavior, public
member, hook and i18n key, write the folder README, extend the component spec, keep the existing
story set and append the entry-README text. The proposals step is skipped because there is no second
valid implementation shape.

DECISION FLAGGED FOR REVIEW: one row in this spec - row 121 only, versus taking rows 121 and 122 -
the dispatch named rows 121-122 but "takes what remains": row 122 is the `agent` entry's
`DcfChatComposerComponent`, already `ported` with no gaps, rows 105-109 are `agent` too, and row 121
is the last `pending` gen-ui row. The component is far below the 1144-line solo benchmark, so one
spec with one component and two slices.

DECISION FLAGGED FOR REVIEW: keep the root hook `genui-panel` and bind `elementClass()` on the
existing `aside`, versus adding a wrapper with a new `genui-panel-dock` root hook - the dock already
has a root element and the hook is the selector its consumers know; a wrapper would add markup and a
renamed hook for no contract gain.

DECISION FLAGGED FOR REVIEW: `theme.ts` holds 7 class-name slots whose values are the current hooks
byte for byte (`root` `genui-panel`, `header`, `badge`, `title`, `close`, `body`, `empty`), versus
moving utility classes into the theme - gen-ui styling is token-based SCSS compiled with
`_genui-palette.scss`, as in `genui-visual`, and the hooks are the published selector contract.

DECISION FLAGGED FOR REVIEW: palette conversion replaces the 5 literals with the `--dsl-g-*` →
`--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` chain and keyword terminals, with the badge fill as
a `--dcf-color-secondary` tint and its text through the accent chain, versus adding new tokens to
`_genui-palette.scss` - the mixin's 12 tokens are the entry contract and the accent is already
mapped from `--dcf-color-secondary`.

DECISION FLAGGED FOR REVIEW: the dock spec is EXTENDED rather than replaced or supplemented by a new
file - it keeps its 3 behavior tests and gains the contract-surface, theme-slot, dark-toggle,
localization and registry proofs on top (stub `NgxMediaService`, no network), versus a second spec
file - the repository pattern is one spec per component.

DECISION FLAGGED FOR REVIEW: the existing story set and its 3-test story spec stay as they are
(already `Default` + four plays + closing `Dark mode`), versus rewriting or extending it - the
roadmap records no story gap and the plays already pin the external-template render.

DECISION FLAGGED FOR REVIEW: 20 sibling roadmap rows were restored to their `in spec` assignment
(status and spec columns only) after concurrent whole-file rewrites dropped them; each restoration
is proven by its spec folder's own gate output on 2026-12-16 and all 25 sibling gates exit 0 in
default mode afterwards. No content, gap note or audit value was touched, and no neighbour gate was
relaxed.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and read
`Components/Gen UI/Panel Dock` in light and dark: `Default` renders the published panel title, the
badge and the block with working action/link outputs; `Empty` shows the localized empty paragraph
and no block; `Tabs` switches tab content; `Close` clears the session panel and shows the empty
state; `Dark mode` enters dark with the in-canvas toggle. It passes when the scoped spec runs are
green and the contract gate exits 0 in both modes; the visual check is recorded as prose only, with
no PNG (`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`, 2026-12-16).

## Already there

Partially - the dock exists with its behavior, public surface, external template and stylesheet, its
3-test spec, its four-play story set and its 3-test story spec, and it is already exported,
module-listed and palette-tested. The contract artifacts are missing: no `theme.ts`, no folder
README, `styleUrls` instead of `styleUrl`, no `@Dynamic()`, no `IDecafComponent`, no dark toggle, and
off-palette literals in the stylesheet (5 values).

## Baseline gates

Measured in a detached worktree at HEAD `8d02b78c` (the shared checkout carried in-flight harness-ui
and gen-ui move work, other planners' workdocs edits and in-flight gen-ui spec folders; the worktree
is a clean HEAD checkout with the checkout's `node_modules` linked):

- Scoped lib unit:
  `npm run test:fast -- --include='**/genui-panel-dock*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'`
  → 4 files, 21 tests passed (dock 3, dock story spec 3, visual wiring 4, palette 11; run duration
  3.00 s after the build). The folder README and theme file do not exist yet.
- `rtk proxy npm run lint` → `All files pass linting.`, exit 0.
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
  → `spec types exit 0`, `lib types exit 0`, no diagnostics.
- Parent roadmap gate at the detached baseline:
  `check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`, exit 0.
  Shared tree after the restorations and the row 121 assignment:
  `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`, exit 0.
- Every sibling `check-*.mjs` in default mode: all 25 exit 0 after the restorations; before them, 13
  gates failed naming the 20 lost rows (the pre-restoration output is in `evidence/index.md`).
- New contract gate: green in default mode after the row 121 assignment
  (`check-genui-panel-dock-contract: row 121 assigned to this spec`); red in `--contract` mode
  before implementation by design (39 errors: missing `theme.ts`/README/spec extensions,
  `styleUrls`, off-palette hex and entry-README names).
- Plan validator `0 error(s), 0 warning(s)`; checks validator `0 error(s), 0 warning(s)` and its
  Build line green at the detached worktree.
- Commands and outputs: `evidence/index.md`.

## Complexity

**3/10** - one 64-line presentation component stays in its folder and is rebuilt on 7 theme slots,
gains `IDecafComponent`/`@Dynamic()`/dark-mode wiring, a folder README, a 3-test spec extended with
the contract surfaces, and a palette-only conversion of 5 literals plus the additive entry-README
text; no move, no wiring change, no route, no persistence change, no public symbol change and no
story work. The width is one small component, not algorithmic risk.

## Tokens

- planner: not available (the harness exposes no token counter for this run)
- implementer: not available (the harness exposes no token counter for this run)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None blocking - the single-row decision, the slice order, the root-hook decision, the theme shape,
the palette conversion, the spec-extension decision, the story decision, the 20 restored sibling rows
and the (empty) neighbour-gate relaxation are flagged above for the owner and do not stop the
deliverable.

## Implementation (implementer report)

Run 2026-12-16, branch `newForAngularMigrations`, S1 commit `a430b24b`
(`DECAF-26 feat(gen-ui): port the panel dock to the component contract`) on top of the planning
base `8d02b78c`; S2 commit records this report, `evidence/index.md` and the entry README.

### What was built

- `src/gen-ui/components/genui-panel-dock/theme.ts` (new): `IGenuiPanelDockTheme` and
  `genuiPanelDockTheme` (`as const satisfies`) with the seven published hooks `genui-panel`,
  `genui-panel__header`, `genui-panel__badge`, `genui-panel__title`, `genui-panel__close`,
  `genui-panel__body`, `genui-panel__empty` byte for byte; no colour value.
- `genui-panel-dock.component.ts`: `styleUrls` -> `styleUrl`; `@Dynamic()`;
  `implements IDecafComponent`; the `theme` field; the `className`/`uid`
  (`dcf-genui-panel-dock-<generated>`)/`locale`/`refreshing`/`enableDarkMode` members;
  `elementClass`; the injected host `ElementRef` and `NgxMediaService`; the dark-palette effect in
  `untracked` toggling `AngularEngineKeys.DARK_PALETTE_CLASS`. Every existing member, selector,
  input, output, i18n field, the `spec` computed and `close()` are untouched; no
  `ChangeDetectionStrategy` was added.
- `genui-panel-dock.component.html`: the root `aside` binds `elementClass()` (keeping
  `[attr.aria-label]="title"`); header, badge, title, close, body and empty bind `theme.<slot>`.
  Every branch, the `spec()?.title ?? title` fallback, the close button and the block output
  re-emissions are unchanged.
- `genui-panel-dock.component.scss`: the five off-palette literals are gone; borders, surface and
  muted text resolve through `--dsl-g-*` -> `--decaf-*` with keyword terminals, the badge fill is a
  `color-mix` tint of `--dcf-color-secondary` and its text resolves through the accent chain. The
  palette `@use`/`@include` and every layout rule are kept.
- `genui-panel-dock.component.spec.ts`: the 3 behavior tests are preserved and 13 contract tests are
  added (the literal hook map, 7 parameterized theme-slot DOM assertions against those literals, the
  published body slot, the `IDecafComponent` surface/uid/caller-class merge, the media-signal dark
  toggle through a stub `NgxMediaService`, the `NgxRenderingEngine` registration and the Portuguese
  `panel.*` labels).
- `README.md` (new folder guide): what it is, Consumer API table, behavior contracts, the seven-slot
  hook table, the dark mixin and the gotchas (root hook is `genui-panel`; the spec is a computed over
  the service signal; `close()` clears the panel, it does not hide the dock).
- `src/gen-ui/README.md`: additive paragraph in the quick start naming `GenuiPanelDockComponent`
  (`components/genui-panel-dock/`); no existing statement reworded.

### Deviations from the plan

None on the component contract. Two process notes:

- The shared `src/gen-ui/README.md` carried an in-flight slice's uncommitted paragraph (fence/node
  renderers) at S1. While S2 was being prepared, a concurrent slice's commit (`8c4544cd`, action
  provenance) committed the whole worktree README, including this spec's additive dock paragraph.
  At the delivered HEAD the file names `GenuiPanelDockComponent` (`components/genui-panel-dock/`)
  once and the contract gate proves it, so S2 has no README file change of its own; other slices'
  text was never reworded.
- DECISION FLAGGED FOR REVIEW: both commits (S1 `a430b24b`, S2 `4527434e`) also carry the
  `graphify-out/GRAPH_REPORT.md` and `graphify-out/graph.json` changes. The files were already
  staged (S1) or re-staged by the running hook right after an unstage (S2) in the shared index when
  each commit ran; `git commit -- <paths>` committed that index state. The implementer did not run
  `graphify update`; the orchestrator owns the graph refresh at closing. vs the alternative of
  amending the commits to drop the graph files (not allowed: no amend). No product file is affected.

### Fix round 1 (review findings, all addressed)

- **Badge contrast (P1).** The badge text chain now ends in `--dcf-color-secondary-shade` in light
  (dark keeps `--decaf-accent-color`): `var(--dsl-g-accent, var(--decaf-accent-color,
  var(--dcf-color-secondary-shade, currentColor)))`. Measured contrast: light **5.66:1** over white
  and **5.45:1** over gray-50 (badge ink `#1d4ed8` on the 12% `--dcf-color-secondary` tint), dark
  **5.66:1** (`#87a9f4` on the tint over gray-800). All pass WCAG AA 4.5:1 at the 0.65rem size; the
  previous light chain (`#2563eb`) was 4.37:1 over white.
- **Surface fallback (P2).** `var(--decaf-surface-color, transparent)` -> `var(--decaf-surface-color,
  #fff)`, so the light dock keeps its panel surface (no light `--decaf-surface-color` is defined);
  same fallback as `genui-block.component.scss`.
- **C2 proof (P2).** The contract gate now hashes `GenuiPanelService`, `panel.ts`,
  `render-context.ts` and the i18n catalogs against their reviewed-HEAD sha256 and fails on any
  change.
- **C3/C4 proof (P2).** The gate now requires the literal `type="button"`, the close
  `[attr.aria-label]="closeLabel"`, `{{ spec()?.title ?? title }}` and the `@else` branch, and
  matches each slot-to-hook pair with a `slot: 'hook'` regex (a swapped mapping fails). The dock
  spec asserts the literal hooks from its own expected map (and that the theme constant equals it),
  so the DOM walk no longer reads the value under test from the constant itself.

### Live scenario

Not walked in a live browser this run. Under `POLICY.md` (2026-12-16) no screenshot is produced;
the delivered evidence is the contract gate in both modes, the deterministic specs and the recorded
gate commands. A reviewer Storybook walk of `Components/Gen UI/Panel Dock` (Default, Empty, Tabs,
Close, Dark mode) remains available and is prose-only.

### Gates at the delivered HEAD

- Scoped lib unit: 4 files, 41 tests passed (dock 16, dock story spec 3, visual wiring 4, palette
  18), `Tests 41 passed (41)`.
- `rtk proxy npm run lint`: `All files pass linting.`, exit 0.
- `npx tsc -p tsconfig.spec.json --noEmit`: `TypeScript: No errors found`, exit 0.
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`: `TypeScript: No errors found`, exit 0.
- Contract gate: default mode `row 121 assigned to this spec`, exit 0; `--contract`
  `row 121 assigned to this spec, contract green`, exit 0.
- Parent roadmap: `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`,
  exit 0.
- Every sibling `check-*.mjs` in default mode (28 gates): exit 0, each printing its own assignment
  line. The 20 restored sibling rows remain `in spec`.

### Changed files

- `src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.ts`
- `src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.html`
- `src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.scss`
- `src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.spec.ts`
- `src/gen-ui/components/genui-panel-dock/theme.ts` (new)
- `src/gen-ui/components/genui-panel-dock/README.md` (new)
- `src/gen-ui/README.md`
- `workdocs/ai/specs/features/entry-component-contract-port-genui-panel-dock/REPORT.md` (this file)
- `workdocs/ai/specs/features/entry-component-contract-port-genui-panel-dock/evidence/index.md`
