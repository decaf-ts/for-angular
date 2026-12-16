# REPORT — entry component contract port, gen-ui action provenance and block

**Base commit:** `bac082ad771365dc2a3ee1e173e5753ddf2798ac` (branch `newForAngularMigrations`, 2026-12-16; the shared checkout carried uncommitted harness-ui move work, other planners' workdocs edits and in-flight gen-ui spec folders, so the baseline gates were measured in a detached worktree at this commit)

## Cross-reference and owner instruction

This is the next spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/entry-component-contract-port/` (rows 1-2),
`workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/` (row 3), the delivered
in-tree slice `entry-component-contract-port-recovery-card-genui-visual/` (the gen-ui precedent)
and the in-flight `entry-component-contract-port-genui-gantt-schedule/` (rows 102-103),
`entry-component-contract-port-genui-social-diagram/` (rows 104 and 110),
`entry-component-contract-port-genui-echart-map/` (rows 111-112),
`entry-component-contract-port-genui-mermaid-plot/` (rows 113-114) and
`entry-component-contract-port-genui-scene3d-svg/` (rows 115-116). This spec takes rows 117
(`GenuiActionProvenanceComponent`) and 118 (`GenuiBlockComponent`), the next two `pending` gen-ui
rows in roadmap order; rows 105-109 belong to the `agent` entry and are out of scope.

Owner instruction, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

The shared roadmap rows 117 and 118 are set to
`in spec entry-component-contract-port-genui-action-provenance-block` in `roadmap.md` (status and
spec column) and in `evidence/inventory.tsv` (status column; the parent gate compares the two
files, so both move together). Row 101 stays `excluded`; rows 102-116 keep their own assignments
and row 119 stays outside this spec.

**Shared-file sequencing.** This spec runs **after** the in-flight
`entry-component-contract-port-genui-gantt-schedule/` (rows 102-103),
`entry-component-contract-port-genui-social-diagram/` (rows 104 and 110),
`entry-component-contract-port-genui-echart-map/` (rows 111-112),
`entry-component-contract-port-genui-mermaid-plot/` (rows 113-114) and
`entry-component-contract-port-genui-scene3d-svg/` (rows 115-116) land. This spec edits only
`src/gen-ui/README.md` among the shared gen-ui files, and only additively; it does **not** edit
`src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts`,
`src/gen-ui/components/genui-node/genui-node.component.ts` or
`src/gen-ui/components/genui-palette.spec.ts`, whose current content already satisfies its
criteria (both components are already exported, module-listed and palette-tested). No product file
is shared with the in-flight harness-ui rows: those touch `src/harness-ui/**`,
`src/harness-ui/README.md` and `src/stories/harness-ui/**` only. Within this spec, S1 and S2 are
disjoint (product folders, specs and story files) and share no wiring file, so they are
parallel-safe; the single implementer runs S1 then S2, and S3 owns the single
`src/gen-ui/README.md` edit after both.

## Playbook: feature

Route: **feature** via `spec-lean` (the task has an approved spec-series contract and touches more
than ten files, so the spec route applies). Two existing gen-ui components reach the component
contract in three slices; their theme contract, specs, stories, READMEs, evidence and the shared
roadmap state ship with them. No screenshot evidence is produced or required (`POLICY.md`,
2026-12-16).

## Trace

- Block current state: `src/gen-ui/components/genui-block/genui-block.component.ts` (100 lines;
  imports 1-15; class JSDoc 17-30; `@Component` 31-37 with selector 32, `templateUrl` 33,
  `styleUrls` 34, imports 35, standalone 36; class 38; injected `actions` 39 and `i18n` 40; `spec`
  43; `context` 45; `stateKey` 47; `persist` 49; `action` 52; `openLink` 54; public
  `state = new GenuiBlockState()` 57; `t` 59; `configuredKey` 61; constructor 63-87 with the
  configure/hydrate effect 64-77 and the save effect 79-86; `dispatch` 89-99). It has an external
  template (24 lines) and stylesheet (52 lines) and a 9-test spec (382 lines); no `theme.ts`, no
  folder README, no `@Dynamic()`, no `IDecafComponent`, no dark toggle.
- Provenance current state: `src/gen-ui/components/genui-action-provenance/genui-action-provenance.component.ts`
  (62 lines; imports 1-3; class JSDoc 5-12; `@Component` 13-18 with selector 14, `templateUrl` 15,
  `styleUrls` 16, standalone 17; class 19; injected `actions` 20 and `i18n` 21; `provenance` 24;
  `summary` 26-35; `statusLabel` 37-43; `details` 45-53; `title` 55; `actionLabel` 57;
  `payloadLabel` 59; `emptyLabel` 61). External template (19 lines) and stylesheet (66 lines); no
  `theme.ts`, no folder README, no spec, no story, no `@Dynamic()`, no `IDecafComponent`, no dark
  toggle.
- Consumers and wiring: `src/gen-ui/index.ts:35` (block) and `:39` (provenance);
  `src/gen-ui/genui.module.ts:2-3,13,18` lists both; `src/gen-ui/components/genui-fence/genui-fence.component.ts:11,30`
  and `.html:9`; `src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.ts:10,27`;
  `src/agent/components/chat-message/chat-message.component.ts:17,56`;
  `src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts:9,30-31` mounts the block;
  `src/gen-ui/components/genui-palette.spec.ts:6-7,37-38` imports and lists both with the 12
  `DARK_TOKENS` at 21-34.
- Stories: `src/stories/gen-ui/genui-renderers.stories.ts` (162 lines; meta 18-27, title
  `Components/Gen UI/Renderers` at 19, `component: GenuiBlockComponent` at 20; additive renderer
  stories 31-140; closing `DarkMode` 142-161); no `.stories.spec.ts`; no story names the provenance
  class.
- Entry README: `src/gen-ui/README.md` quick start 7-29 (`ngx-decaf-genui-block` at 29), theming
  99-111, security boundaries 145-157 (`provenance` at 154), heavy engines 159-164, i18n 166-169;
  it names neither class nor folder.
- Logic that must not move: `src/gen-ui/genui-action.service.ts:76-115` (`relay`, provenance
  signal), `src/gen-ui/interaction-store.ts:62`/`:100` (`loadBlockState`/`saveBlockState`),
  `src/gen-ui/render-context.ts:103-340` (`GenuiBlockState`), `:351-374` (`collectSecretIds`),
  `src/gen-ui/types.ts:140-147` (`GenuiSpec`), the i18n catalogs, `_genui-palette.scss`; all stay
  unchanged.
- Neither component declares a change-detection strategy; per `POLICY.md` none is added.

## Data shape

Two presentation-layer components. The block owns a public `GenuiBlockState` (signals for spec,
context, fields, numeric values, answers, multi-answers, lock, round and secret ids), configures
it from the `spec`/`context` inputs and `collectSecretIds(spec)`, hydrates once per
`${sessionId}:${blockId}:${specId}` key from `loadBlockState` when `persist` is true, writes the
snapshot through `saveBlockState` (skipping the empty-context default), and dispatches every action
through `state.onAction`/`onOpenLink` to the `action`/`openLink` outputs and the relay. The
provenance component reads `GenuiActionService.provenance` (name, sanitized payload, block/spec ids,
status, timestamp, optional error) and derives a truncated summary, a localized status label and a
pretty details view. Nothing is migrated, fetched as data or seeded; the localStorage key and
snapshot shape do not change. Only the storage location of the artifacts (theme files, READMEs,
specs, stories) and the styling source (token-based SCSS plus `theme.ts` class slots) change.

## Throughput

- Blocking first steps: none in this spec's own files. The in-flight rows 102-116 must land before
  S3's README edit; no file is shared with the in-flight harness-ui rows.
- Independent workstreams: S1 (block) and S2 (provenance) are disjoint; the single implementer runs
  them in order, then S3.
- Shared mutable state: `src/gen-ui/README.md` (S3 only); across specs, the in-flight gen-ui specs
  own edits on other lines of the same README and on the index/module/node/palette files this spec
  leaves untouched.
- Smallest safe decomposition: one implementer running the three slices in order (two components,
  162 class lines together, 6 + 9 theme slots, one new deterministic spec, one extended spec, two
  story files with their story specs).

## Hypotheses

None - this is the feature playbook; the two components exist and their contract gaps are audited
in the roadmap, so there is no failure hypothesis to test. Four code facts were confirmed by
reading the source: the provenance row's off-palette list is capped at four entries by the audit
(`#dc2626` is a fifth literal in the same stylesheet, and `#f4f6fb` a sixth); the block's roadmap
row records no README/story gap because the audit falls back to the entry README (which names only
the tag in prose) and to `genui-renderers.stories.ts` (whose meta component is the block but which
documents the additive renderers and has no story spec or `Default` play); both components are
already in `GenuiModule` and the palette table, so no module or palette-spec edit is due; and the
block's `[style.gap.px]` is a data-driven behavior binding, not a static style attribute.

## Decision

One shape is settled by the program contract and the gen-ui precedent: keep each component in its
per-component folder, take its class hooks from `theme.ts` slots (current hook names byte for byte),
make the stylesheet palette-only and keep the `_genui-palette.scss` dark mixin, add
`IDecafComponent` + `@Dynamic()` + the media-service dark toggle, keep every behavior, public
member, hook, persistence key and i18n key, write both READMEs and add a dedicated story set with a
`Default` play per component. The proposals step is skipped because there is no second valid
implementation shape.

DECISION FLAGGED FOR REVIEW: two components in one spec with S1/S2 disjoint and parallel-safe,
versus two separate specs - rows 117 and 118 are the next two `pending` gen-ui rows, both far below
the 1144-line solo benchmark (62 and 100 class lines), and they share no product file or wiring
file; separate specs would re-plan the same contract and entry-README edit twice.

DECISION FLAGGED FOR REVIEW: keep both components in their existing per-component folders and leave
`src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts` and `src/gen-ui/components/genui-palette.spec.ts`
unchanged, versus moving/registering them again - both already live in folders and are already
exported, module-listed and palette-tested, so a move would be a churn with no contract gain.

DECISION FLAGGED FOR REVIEW: `theme.ts` holds class-name slots whose values are the current hooks
byte for byte - 6 for the block (`root` `genui-block`, `header` `genui-block__header`, `badge`
`genui-block__badge`, `title` `genui-block__title`, `items` `genui-block__items`, `panelHint`
`genui-block__panel-hint`) and 9 for the provenance component (`root` `genui-provenance`, `dot`
`genui-provenance__dot`, `label` `genui-provenance__label`, `name` `genui-provenance__name`,
`status` `genui-provenance__status`, `details` `genui-provenance__details`, `json`
`genui-provenance__json`, `empty` `genui-provenance__empty`, `summary`
`genui-provenance__summary`); colours stay outside `theme.ts`. The `summary` element inside the
details block stays unclassed, versus inventing a hook nobody selects.

DECISION FLAGGED FOR REVIEW: palette conversion replaces the off-palette Tailwind-gray literals
with the `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` chain and keyword terminals,
with the provenance status dot on `--dcf-color-success`/`-warning`/`-danger`, versus adding new
semantic tokens to `_genui-palette.scss` - the mixin's 12 tokens are the entry contract, the core
tokens already exist, and `genui-visual` already resolves `--dcf-color-danger` with a `currentColor`
terminal.

DECISION FLAGGED FOR REVIEW: the block keeps its conditional title header and panel/items branch,
its public `GenuiBlockState`, its `t` function and its `[style.gap.px]` data-driven gap, and the
provenance component keeps rendering nothing before the first action and truncating the summary at
157 characters plus `…`, versus normalizing any of these - they are the proven behavior contracts
pinned by the existing specs and the new stories.

DECISION FLAGGED FOR REVIEW: the provenance `uid` prefix is `dcf-genui-action-provenance-<generated>`
(full tag base), versus the shorter `dcf-genui-provenance-` - the chat-message convention derives
the uid from the tag (tag minus `ngx-` becomes `dcf-`), and the full base keeps the id traceable to
the selector.

DECISION FLAGGED FOR REVIEW: each component gets a dedicated story file and a 3-test story spec
(`genui-block.stories.ts`, `genui-action-provenance.stories.ts`), versus extending the shared
`genui-renderers.stories.ts` - that file documents the additive schedule/gantt/social renderers
through the block, has no story spec and no `Default` play, and the storybook skill gives every
component its own canonical file with a closing `Dark mode`.

DECISION FLAGGED FOR REVIEW: the provenance story stubs `GenuiActionService` with a `useValue`
`provenance` signal, versus driving the real service through the HTTP testing backend - the component
only reads the signal, so the stub is deterministic and no network is exercised; the scene3d and
panel-dock stories already stub their service dependencies the same way.

DECISION FLAGGED FOR REVIEW: this spec runs after the in-flight gen-ui specs at the entry README,
versus running concurrently - all of them edit `src/gen-ui/README.md`; this spec's edit is
additive and lands after theirs, so no text is reworded. No neighbour gate relaxation was needed:
the scene3d-svg gate lists row 117 among the rows whose status must stay valid and not be assigned
to that spec; our assignment keeps it valid.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and read
`Components/Gen UI/Block` and `Components/Gen UI/Action provenance` in light and dark: the block
`Default` renders the title header, the `Panel` badge and a text node with no provenance; `Panel`
shows the localized panel fallback and no items; `Action provenance` clicks a button and shows the
sent provenance with the action name and payload details; `Empty` renders the bare block; `Dark
mode` enters dark with the in-canvas toggle. The provenance `Default` shows the sent status, name
and pretty details; `Pending` and `Failed` show their localized labels and dot states; `Empty`
renders nothing; `Dark mode` enters dark with the in-canvas toggle. It passes when the scoped spec
runs are green and the contract gate exits 0 in both modes; the visual check is recorded as prose
only, with no PNG (`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`,
2026-12-16).

## Already there

Partially - both components exist with their behavior, public surface, external templates and
stylesheets; the block has its 9-test spec, persistence/secret filtering and both outputs, and the
provenance component has its service signal, truncation, status mapping and details view. The
contract artifacts are missing: no `theme.ts`, no folder READMEs, no provenance spec, no dedicated
stories or story specs, `styleUrls` instead of `styleUrl`, no `@Dynamic()`, no `IDecafComponent`,
no dark toggle, and off-palette literals in both stylesheets.

## Baseline gates

Measured in a detached worktree at HEAD `bac082ad` (the shared checkout carried uncommitted
harness-ui work, other planners' workdocs edits and in-flight gen-ui spec folders; the worktree is
a clean HEAD checkout with the checkout's `node_modules` linked):

- Scoped lib unit:
  `npm run test:fast -- --include='**/genui-block*.spec.ts' --include='**/genui-action-provenance*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'`
  → 3 files, 24 tests passed (block 9, visual wiring 4, palette 11; run duration 3.00 s after the
  22.91 s build). No provenance component spec exists yet; the story files do not exist yet.
- `rtk proxy npm run lint` → `All files pass linting.`, exit 0.
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
  → exit 0, no diagnostics.
- Parent roadmap gate at the detached baseline:
  `check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`, exit 0.
  Shared tree before this assignment:
  `check-roadmap: 173 rows, 48 ported, 48 pending, 3 done, 37 in spec, 37 excluded`, exit 0; after
  the rows 117-118 assignment: `46 pending`, `39 in spec`.
- New contract gate: green in default mode after the rows 117 and 118 assignment
  (`check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec`); red in
  `--contract` mode before implementation by design (63 errors: missing `theme.ts`/README/spec/story
  artifacts, `styleUrls`, off-palette hex, entry-README names).
- Neighbour gate scan: the only match outside the new gate is the in-flight scene3d-svg gate, which
  lists row 117 among the rows whose status must stay valid and not be assigned to that spec; no
  gate pins row 117/118, the classes, the tags or the folders; no relaxation applied.
- Plan validator `0 error(s), 0 warning(s)`; checks validator `0 error(s), 0 warning(s)` and its
  Build line green at the detached worktree.
- Commands and outputs: `evidence/index.md`.

## Complexity

**4/10** — two presentation components (62 and 100 class lines) stay in their folders and are
rebuilt on 6 + 9 theme slots, gain `IDecafComponent`/`@Dynamic()`/dark-mode wiring, two READMEs, one
new deterministic spec (service states, truncation, throw fallback, theme walk), one extended spec
(six new surfaces on top of nine preserved behavior tests), two dedicated story files with 3-test
specs, and a palette-only conversion of both stylesheets including the semantic status dot; no move,
no wiring change, no route, no persistence change and no public symbol change.

## Tokens

- planner: not available (the harness exposes no token counter for this run)
- implementer: not available (the harness exposes no token counter for this run)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None blocking — the pairing, the slice order, the folder decision, the theme shapes, the palette
conversion, the preserved branches, the uid prefix, the dedicated stories and the service stub are
flagged above for the owner and do not stop the deliverable.

## Implementation (implementer report)

### What was built

- **S1 — block contract** (`3257d30c`). `genui-block/theme.ts` with `IGenuiBlockTheme` and
  `genuiBlockTheme` (6 slots, hooks byte for byte); the component switches to `styleUrl`, adds
  `@Dynamic()`, the six `IDecafComponent` members (`uid` = `dcf-genui-block-<generated>`) and the
  media-service dark toggle inside `untracked`; the template binds the root through
  `elementClass()` and the other five slots through `theme.<slot>`, keeping the conditional title
  header/badge, the panel fallback, the `spec().gap ?? 16` items gap, the node children at depth 0
  and the trailing provenance child. The stylesheet resolves text/surface/border/accent/muted
  through `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` with keyword/pure-white terminals, keeping
  the palette mixin and every layout rule. The spec keeps its 9 behavior tests and adds 7 (title
  header + badge, no header without title, panel fallback, 24px/16px gap, every slot through the
  DOM, `IDecafComponent` surface + caller merge + dark reaction, registry). Folder `README.md`,
  `genui-block.stories.ts` (Default/Panel/Action provenance/Empty/Dark mode with plays) and its
  3-test story spec.
- **S2 — action-provenance contract** (`b104ada0`). `genui-action-provenance/theme.ts` with
  `IGenuiActionProvenanceTheme` and `genuiActionProvenanceTheme` (9 slots, hooks byte for byte);
  the component switches to `styleUrl`, adds `@Dynamic()`, the `IDecafComponent` members (`uid` =
  `dcf-genui-action-provenance-<generated>`) and the dark toggle; the template keeps
  `role="status"`, `data-status`, the title `aria-label`, the `aria-hidden` dot and summary, the
  label/name/status line and the details/empty branches, with the `<summary>` left unclassed. The
  stylesheet resolves surfaces/borders/muted through the token chain and the sent/failed/pending
  dots through `--dcf-color-success`/`-danger`/`-warning`. New deterministic
  `genui-action-provenance.component.spec.ts` (11 tests) over `provideHttpClient()` +
  `provideHttpClientTesting()` with the service signal set directly; folder `README.md`,
  `genui-action-provenance.stories.ts` (Default/Pending/Failed/Empty/Dark mode with plays, a
  `useValue` service stub) and its 3-test story spec.
- **S3 — entry README and evidence.** `src/gen-ui/README.md` gains one additive paragraph naming
  `GenuiBlockComponent` (`components/genui-block/`) and `GenuiActionProvenanceComponent`
  (`components/genui-action-provenance/`); no other text was reworded. The evidence index records
  every gate command with its real output.

### Deviations from the plan

- The two slice commits also captured the shared checkout's `graphify-out/GRAPH_REPORT.md` and
  `graphify-out/graph.json`, which were already staged/modified at session start by the graphify
  hooks. No graph content was authored by this run; the orchestrator refreshes graphify at closing
  as planned. `git commit --only` with the task paths was used for S2 and the same environment
  behaviour persisted; the other agents' staged files were NOT captured.
- The provenance theme-slot walk asserts the `empty` slot on the circular-payload branch and the
  other eight slots on the sent branch; a single record cannot render both details branches at
  once. Every slot is still proven through the DOM.
- The provenance story spec pins the deterministic stub records through each story's
  `parameters.provenance` (meta + Pending/Failed/Empty) because exporting the records from the
  story module would turn them into stories. The rendering stub itself is the `useValue`
  `GenuiActionService` provider.

No flagged decisions beyond the planner's: the implementation followed the approved theme shapes,
palette conversion, uid prefix, folder layout, branch preservation and dedicated story sets.

### Live scenario (prose, no screenshot per `POLICY.md` 2026-12-16)

The already-running Storybook dev server (`http://localhost:6006`) was reused, no new server and
no build. All five block stories and all five provenance stories render in the canvas: light and
dark, every localized status, the sent provenance after the action click, the panel fallback, the
empty states, and a 390 px width walk with no horizontal overflow (`scrollWidth` = `clientWidth`).
The only console error is the known `/favicon.ico` 404. Details in `evidence/index.md`.

### Changed files

- Created: `src/gen-ui/components/genui-block/theme.ts`, `README.md`,
  `src/stories/gen-ui/genui-block.stories.ts`, `genui-block.stories.spec.ts`;
  `src/gen-ui/components/genui-action-provenance/theme.ts`, `README.md`,
  `genui-action-provenance.component.spec.ts`, `src/stories/gen-ui/genui-action-provenance.stories.ts`,
  `genui-action-provenance.stories.spec.ts`.
- Edited: both components' `.ts`, `.html`, `.scss`; `genui-block.component.spec.ts`;
  `src/gen-ui/README.md`.
- Evidence: `evidence/index.md`, this `REPORT.md`.

### Gates at the delivered HEAD

`npm run test:fast -- --include='**/genui-block*.spec.ts' --include='**/genui-action-provenance*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'`
→ 6 files, 55 tests passed; `rtk proxy npm run lint` → `All files pass linting.`; both `tsc`
gates → `TypeScript: No errors found`; contract gate state and `--contract` → exit 0; roadmap gate
→ `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`, exit 0.
