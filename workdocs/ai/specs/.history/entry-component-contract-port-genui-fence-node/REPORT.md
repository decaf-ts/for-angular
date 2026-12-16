# REPORT — entry component contract port, gen-ui fence and node

**Base commit:** `0c53564cf714533530e12027462027c9aa613a88` (branch `newForAngularMigrations`, 2026-12-16; the shared checkout carried in-flight harness-ui and gen-ui move work, other planners' workdocs edits and in-flight gen-ui spec folders, so the baseline gates were measured in a detached worktree at this commit)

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
`entry-component-contract-port-genui-mermaid-plot/` (rows 113-114),
`entry-component-contract-port-genui-scene3d-svg/` (rows 115-116) and
`entry-component-contract-port-genui-action-provenance-block/` (rows 117-118). This spec takes rows
119 (`GenuiFenceComponent`) and 120 (`GenuiNodeComponent`), the next two `pending` gen-ui rows in
roadmap order; rows 105-109 belong to the `agent` entry, row 121 and later rows are out of scope,
and the graph editor is excluded.

Owner instruction, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

The shared roadmap rows 119 and 120 are set to
`in spec entry-component-contract-port-genui-fence-node` in `roadmap.md` (status and spec column)
and in `evidence/inventory.tsv` (status column; the parent gate compares the two files, so both
move together). Row 101 stays `excluded`; rows 102-118 keep their own statuses and row 121 stays
outside this spec. The roadmap and inventory files changed on disk during the planning run
(concurrent in-flight work); the assignment was re-verified after every edit.

**Shared-file sequencing.** This spec runs **after** the in-flight
`entry-component-contract-port-genui-gantt-schedule/` (rows 102-103),
`entry-component-contract-port-genui-social-diagram/` (rows 104 and 110),
`entry-component-contract-port-genui-echart-map/` (rows 111-112),
`entry-component-contract-port-genui-mermaid-plot/` (rows 113-114),
`entry-component-contract-port-genui-scene3d-svg/` (rows 115-116) and
`entry-component-contract-port-genui-action-provenance-block/` (rows 117-118) land. S2 edits
`src/gen-ui/components/genui-node/genui-node.component.ts`, the same file whose engine-import lines
(9-19) their move slices update; S3 appends to `src/gen-ui/README.md`, which they also edit. This
spec does **not** edit `src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts` or
`src/gen-ui/components/genui-palette.spec.ts`, whose current content already satisfies its criteria
(both components are already exported, module-listed and palette-tested). The fence folder, its
spec and its story share no file with any in-flight slice. No product file is shared with the
in-flight harness-ui rows: those touch `src/harness-ui/**`, `src/harness-ui/README.md` and
`src/stories/harness-ui/**` only. Within this spec, S1 (fence) and S2 (node) are disjoint and share
no wiring file, so they are parallel-safe; the single implementer runs S1 then S2, and S3 owns the
single `src/gen-ui/README.md` edit after both.

## Playbook: feature

Route: **feature** via `spec-lean` (the task has an approved spec-series contract and touches more
than ten files, so the spec route applies). Two existing gen-ui components reach the component
contract in three slices; their theme contract, specs, READMEs, the node story set, evidence and the
shared roadmap state ship with them. No screenshot evidence is produced or required (`POLICY.md`,
2026-12-16).

## Trace

- Fence current state: `src/gen-ui/components/genui-fence/genui-fence.component.ts` (66 lines;
  imports 1-11; class JSDoc 13-25; `@Component` 26-32 with selector 27, `templateUrl` 28,
  `styleUrls` 29, imports 30, standalone 31; class 33; injected `panels` 34 and `i18n` 35;
  `published` 36; `panelHint` 39; `text` 42; `context` 44; `action` 47; `openLink` 49; `segments`
  52; constructor 54-65 with the publish effect 55-64). External template (18 lines; loop 1, text
  2-5, panel 6-7, block 8-14, fallback 15-17) and stylesheet (29 lines; palette 1-3, host 5-8, text
  10-12, panel 14-19 with `#6b7280` at 18, fallback 21-29 with `#f7f8fb` at 26); 7-test spec (113
  lines); no `theme.ts`, no folder README, no `@Dynamic()`, no `IDecafComponent`, no root element.
- Node current state: `src/gen-ui/components/genui-node/genui-node.component.ts` (1009 lines;
  imports 1-19; `QuizGrade` 21-26; class JSDoc 28-41; `@Component` 42-62 with selector 43,
  `templateUrl` 44, `styleUrls` 45, imports 46-60, standalone 61; class 63; injected `i18n` 64;
  `node` 67; `state` 69; `depth` 71; seven local signals 74-84; 69 public helpers from `t` 92-94 to
  `blockRows` 1001-1008, including `donutGradient` 632-645 with the six-hex series palette at 637).
  External template (804 lines; root div 1-8, gate `p` 9-11, depth guard 12, vocabulary switch
  13-802, fallback `p` near 800) and stylesheet (1049 lines; 122 hex occurrences of 29 distinct
  off-palette values, 8 allowed `#fff`); 10-test spec (163 lines) plus `genui-visual-wiring.spec.ts`
  (112 lines); no `theme.ts`, no folder README, no story, no `@Dynamic()`, no `IDecafComponent`.
- Consumers and wiring: `src/gen-ui/index.ts:37` (fence) and `:38` (node);
  `src/gen-ui/genui.module.ts:4-5,14-15` lists both; `src/gen-ui/components/genui-palette.spec.ts:8-9,39-40`
  imports and lists both with the 12 `DARK_TOKENS` at 21-34;
  `src/agent/components/chat-message/chat-message.component.ts:18,55` imports the fence;
  `src/gen-ui/components/genui-block/genui-block.component.ts:19,35` imports the node and its
  template renders `ngx-decaf-genui-node` tags; `schema.ts:7` and `conditions.ts:104` reference the
  node class only in JSDoc.
- Stories: `src/stories/gen-ui/genui-fence.stories.ts` (171 lines; meta 58-77, six exports ending in
  `DarkMode` 153-171, `Default` play 81-100) plus its 3-test story spec; no story names the node.
  Story helpers `getStoryMeta`/`darkModeTemplate`.
- Entry README: `src/gen-ui/README.md` quick start 7-29 (fence tag at 21 and prose at 28), additive
  renderers from 31, theming 99-115, security boundaries 145-157, heavy engines 159-164, i18n
  166-169; it names neither class or folder and never names the node.
- Logic that must not move: `src/gen-ui/fence.ts` (`splitGenuiFences`),
  `src/gen-ui/genui-panel.service.ts`, `src/gen-ui/conditions.ts:95-114`, `src/gen-ui/sanitize.ts`,
  `src/gen-ui/limits.ts`, `src/gen-ui/render-context.ts:103-340`, `src/gen-ui/types.ts`, the i18n
  catalogs and `_genui-palette.scss`; all stay unchanged.
- Neither component declares a change-detection strategy; per `POLICY.md` none is added.

## Data shape

Two presentation-layer components. The fence splits assistant text into plain-text, GenUI-block and
unresolved segments and publishes `panel: true` specs once per
`${sessionId}:${append|replace}:${JSON.stringify(spec)}` fingerprint to the session panel service;
the block re-renders each inline segment and re-emits its outputs. The node renders one validated
`GenuiNode` (and its children through itself) against a caller-owned `GenuiBlockState`: it reads
fields/answers/multi-answers for conditions, writes interactions back into that state, sanitizes
href/media sinks, excludes secrets on submit and grades quizzes locally. Nothing is migrated,
fetched as data or seeded; the localStorage-free components change only their artifact locations
(theme files, READMEs, spec extensions, node stories) and their styling source (token-based SCSS
plus `theme.ts` class slots).

## Throughput

- Blocking first steps: none in this spec's own files. The in-flight rows 102-118 must land before
  S2's edit of `genui-node.component.ts` and S3's README edit; no file is shared with the in-flight
  harness-ui rows.
- Independent workstreams: S1 (fence) and S2 (node) are disjoint; the single implementer runs them
  in order, then S3.
- Shared mutable state: `genui-node.component.ts` import lines (in-flight move slices own them),
  `src/gen-ui/README.md` (S3 only); within this spec nothing else is shared.
- Smallest safe decomposition: one implementer running the three slices in order (two components,
  1075 class lines together, 4 + 3 theme slots, both component specs extended, one fence root
  wrapper, a 1049-line stylesheet de-literalised, one new story file with its story spec).

## Hypotheses

None - this is the feature playbook; the two components exist and their contract gaps are audited
in the roadmap, so there is no failure hypothesis to test. Five code facts were confirmed by
reading the source: the fence has no root element at all (so `elementClass()` has nothing to bind
without the new wrapper); its two off-palette hexes are `var()` fallbacks; the node's stylesheet
carries 122 hex occurrences of 29 distinct values (the roadmap gap column caps its list at four) and
its `donutGradient` helper hard-codes a six-hex series palette in the class; both components are
already exported, module-listed and palette-tested, so no wiring edit is due; and the node's engine
imports (lines 9-19) are the exact lines the in-flight move slices rewrite, which fixes the
sequencing.

## Decision

One shape is settled by the program contract and the gen-ui precedent: keep each component in its
per-component folder, take its class hooks from `theme.ts` slots (current hook names byte for byte),
make the stylesheet palette-only and keep the `_genui-palette.scss` dark mixin, add
`IDecafComponent` + `@Dynamic()` + the media-service dark toggle, keep every behavior, public
member, hook and i18n key, write both READMEs, add the node's dedicated story set with a `Default`
play and keep the fence's existing one. The proposals step is skipped because there is no second
valid implementation shape.

DECISION FLAGGED FOR REVIEW: two components in one spec with S1/S2 disjoint and parallel-safe,
versus two separate specs - rows 119 and 120 are the next two `pending` gen-ui rows, the node is
below the 1144-line solo benchmark (1009 class lines including JSDoc) and the fence is far below,
and they share no product file or wiring file; separate specs would re-plan the same contract and
README edit twice.

DECISION FLAGGED FOR REVIEW: keep both components in their existing per-component folders and leave
`src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts` and `src/gen-ui/components/genui-palette.spec.ts`
unchanged, versus moving/registering them again - both already live in folders and are already
exported, module-listed and palette-tested, so a move would be churn with no contract gain.

DECISION FLAGGED FOR REVIEW: add a root `div` to the fence carrying a new `genui-fence` hook bound
through `elementClass()`, versus binding `elementClass()` on the host - the fence renders segments
with no root element today, the analog (`genui-visual`, block, provenance) binds `elementClass()` on
an inner root, and a host class binding risks clobbering consumer classes; the wrapper keeps every
rendered text, branch and output identical. The three existing fence hooks stay byte for byte.

DECISION FLAGGED FOR REVIEW: `theme.ts` holds class-name slots whose values are the current hooks
byte for byte - 4 for the fence (`root` `genui-fence`, `text` `genui-fence__text`, `panel`
`genui-fence__panel`, `fallback` `genui-fence__fallback`) and 3 for the node (`root` `genui-node`,
`gate` `genui-node__gate`, `fallback` `genui-fallback`); the node's ~100 per-type vocabulary hooks
(`genui-text` … `genui-quiz`) stay literal in the template and stylesheet as the rendering
vocabulary, versus moving all of them into `theme.ts` - the theme carries the component wrapper
contract, not the whole node vocabulary.

DECISION FLAGGED FOR REVIEW: palette conversion replaces the 122 node hex occurrences (29 distinct
values) and the fence fallbacks with the `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` →
`--dcf-color-*` chain, `color-mix` tints and keyword terminals, versus adding new semantic tokens to
`_genui-palette.scss` - the mixin's 12 tokens are the entry contract, the core tokens already exist,
and `genui-visual` already resolves `--dcf-color-danger` with a `currentColor` terminal.

DECISION FLAGGED FOR REVIEW: the `donutGradient` series palette resolves through
`var(--dcf-color-*)`/`var(--decaf-*)` tokens (a model-supplied `datum.color` still wins), versus
keeping the six hex literals or resolving computed styles at runtime - the palette must leave the
source, the model colour is caller data, and CSS variables resolve inside `conic-gradient` without
a runtime read.

DECISION FLAGGED FOR REVIEW: both component specs are EXTENDED rather than replaced or
supplemented by new files - the fence keeps its 7 behavior tests and the node its 10, and each gains
the contract-surface, theme-slot, gate/fallback and dark-toggle proofs on top (stub
`NgxMediaService`, no engine load, no network), versus a second spec file - the repository pattern
is one spec per component and a second file would split the same subject.

DECISION FLAGGED FOR REVIEW: the fence story set and its 3-test story spec stay as they are
(already `Default` play + closing `Dark mode`), versus adding redundant plays - the roadmap records
no story gap for the fence and the existing plays already pin the external-template render.

DECISION FLAGGED FOR REVIEW: neighbour gate relaxation - row 119 was removed from the in-flight
`check-genui-action-provenance-block-contract.mjs` `outside` array, versus leaving that gate pin
untouched (which would fail on this spec's assignment) - that gate only required row 119 to keep a
valid status and not be assigned to *its* spec; the edit is the one relaxation this task allows,
and the file now carries a comment naming this spec.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and read
`Components/Gen UI/Fence` and `Components/Gen UI/Node` in light and dark: the fence `Default`
renders prose around an inline block with working action/link outputs; `Plain text` keeps a regular
JSON fence as text; `Multiple fences` renders in document order; `Panel routed` shows the panel hint
with no inline block; `Unresolved` shows the `<pre>` fallback; `Dark mode` enters dark with the
in-canvas toggle. The node `Default` renders a text node; `Container` renders a card with child
nodes; `Gated` shows the localized gate line and `aria-disabled`; `Fallback` renders the localized
unknown-type message with the type; `Dark mode` enters dark with the in-canvas toggle. It passes
when the scoped spec runs are green and the contract gate exits 0 in both modes; the visual check is
recorded as prose only, with no PNG
(`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`, 2026-12-16).

## Already there

Partially - both components exist with their behavior, public surface, external templates and
stylesheets; the fence has its 7-test spec, its publish-once panel effect, its outputs and its story
set, and the node has its 10-test spec, the whole vocabulary switch, its conditions, sanitizers,
form/quiz/submit logic and engine delegations. The contract artifacts are missing: no `theme.ts`,
no folder READMEs, no fence root element, no node story or story spec, `styleUrls` instead of
`styleUrl`, no `@Dynamic()`, no `IDecafComponent`, no dark toggle, and off-palette literals in both
stylesheets (122 node occurrences).

## Baseline gates

Measured in a detached worktree at HEAD `0c53564c` (the shared checkout carried in-flight harness-ui
and gen-ui move work, other planners' workdocs edits and in-flight gen-ui spec folders; the worktree
is a clean HEAD checkout with the checkout's `node_modules` linked):

- Scoped lib unit:
  `npm run test:fast -- --include='**/genui-fence*.spec.ts' --include='**/genui-node*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'`
  → 5 files, 35 tests passed (fence 7, node 10, fence story spec 3, visual wiring 4, palette 11;
  run duration 3.32 s after the build). No node story spec exists yet; the folder READMEs and
  theme files do not exist yet.
- `rtk proxy npm run lint` → `All files pass linting.`, exit 0.
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
  → exit 0, no diagnostics.
- Parent roadmap gate at the detached baseline:
  `check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`, exit 0.
  Shared tree after the rows 119-120 assignment:
  `check-roadmap: 173 rows, 48 ported, 64 pending, 3 done, 21 in spec, 37 excluded`, exit 0.
- New contract gate: green in default mode after the rows 119 and 120 assignment
  (`check-genui-fence-node-contract: rows 119 and 120 assigned to this spec`); red in `--contract`
  mode before implementation by design (60 errors: missing `theme.ts`/README/spec extensions/story,
  `styleUrls`, off-palette hex including the 29 distinct node values and the `donutGradient` series,
  entry-README names).
- Neighbour gate scan: one pin (the action-provenance-block gate's `outside` list included row 119)
  - relaxed by removing 119, flagged above; the in-flight move gates' node-import wiring entries are
  preserved by S2.
- Plan validator `0 error(s), 0 warning(s)`; checks validator `0 error(s), 0 warning(s)` and its
  Build line green at the detached worktree.
- Commands and outputs: `evidence/index.md`.

## Complexity

**6/10** - two presentation components (66 and 1009 class lines) stay in their folders and are
rebuilt on 4 + 3 theme slots, gain `IDecafComponent`/`@Dynamic()`/dark-mode wiring, a new fence
root wrapper, two READMEs, two extended component specs (7 and 10 preserved behavior tests plus the
contract surfaces), a dedicated node story set with 3-test spec, and a palette-only conversion of a
29-value/122-occurrence stylesheet plus the `donutGradient` series array; no move, no wiring change,
no route, no persistence change and no public symbol change. The width is the node's vocabulary
surface, not algorithmic risk.

## Tokens

- planner: not available (the harness exposes no token counter for this run)
- implementer: not available (the harness exposes no token counter for this run)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None blocking — the pairing, the slice order, the fence root wrapper, the theme shapes, the node
palette conversion and series tokens, the spec-extension decision, the fence story decision and the
one neighbour gate relaxation are flagged above for the owner and do not stop the deliverable.

## Implementation (implementer report)

Delivered 2026-12-16 on branch `newForAngularMigrations`, three slices:
S1 fence `7584bbe`, S2 node `aa62eb6b`, S3 docs/evidence (the HEAD carrying this file). No
screenshot was produced, stored or indexed (`POLICY.md`, 2026-12-16).

### What was built

**S1 — fence.** Kept `GenuiFenceComponent` in `src/gen-ui/components/genui-fence/` and switched
`styleUrls` to `styleUrl`. Added `theme.ts` with `IGenuiFenceTheme`/`genuiFenceTheme` and the 4 slots
(`genui-fence`, `genui-fence__text`, `genui-fence__panel`, `genui-fence__fallback`). The template now
renders the segment loop inside one root `div` binding `elementClass()`, and the text/panel/fallback
spans bind `theme.<slot>`; `panelHint`, `segment.raw`, the block with both output re-emissions and
every branch are unchanged. The stylesheet lost `#6b7280`/`#f7f8fb` (now
`var(--dsl-g-muted, var(--decaf-muted-color, inherit))` and
`var(--dsl-g-surface-alt, var(--decaf-surface-alt, transparent))`) and keeps `@use
"../genui-palette"` + `genui-palette.dark-palette` first and every layout rule. The class gained
`@Dynamic()`, `IDecafComponent` (`className`, `uid` default `dcf-genui-fence-<random>`, `locale`,
`refreshing`, `enableDarkMode`, `elementClass`) and the `untracked` media-service dark toggle with an
injected host `ElementRef` (no existing member replaced). `splitGenuiFences`, the publish-once panel
effect, every input/output and the i18n field are unchanged. Spec extended 7 → 14 tests; folder
README added.

**S2 — node.** Kept `GenuiNodeComponent` in `src/gen-ui/components/genui-node/`, switched `styleUrl`,
added `theme.ts` with `IGenuiNodeTheme`/`genuiNodeTheme` and the 3 slots (`genui-node`,
`genui-node__gate`, `genui-fallback`). The root `div` binds `elementClass()` plus the gated class,
`inert` and `aria-disabled`; the gate `p` binds `theme.gate` and the default `p` binds
`theme.fallback`; `data-genui-type`, the whole vocabulary switch, the recursion, the guards and every
`role`/`aria-*`/`data-*` binding are unchanged. All 122 off-palette hex occurrences (29 distinct
values) now resolve through `--dsl-g-*` → `--decaf-*` / `--dcf-color-*` with `color-mix` tints and
keyword terminals; `donutGradient`'s six-hex series became `var(--dcf-color-*)`/`var(--decaf-*)`
tokens (a model `datum.color` still wins). The class gained `@Dynamic()`, `IDecafComponent` (`uid`
default `dcf-genui-node-<random>`) and the dark toggle; every input, signal, helper, condition
branch, sanitizer call and i18n key is unchanged, and the engine import specifiers (lines 9-19) are
untouched. Spec extended 10 → 18 tests; folder README added; `genui-node.stories.ts` (Default with
play, Container, Gated with play, Fallback with play, closing Dark mode) and its 3-test story spec
added.

**S3 — entry README and evidence.** `src/gen-ui/README.md` names `GenuiFenceComponent`
(`components/genui-fence/`) and `GenuiNodeComponent` (`components/genui-node/`) additively in the
quick start and theming sections, leaving every existing statement true. `evidence/index.md` and this
report record the real gate output.

### Deviations from the plan

None in scope. All 23 acceptance criteria were implemented as written. The engine-import lines, the
index/module/palette wiring, the palette mixin and the shared helpers were not edited.

### Flagged decisions raised by the run

DECISION FLAGGED FOR REVIEW: the node root now uses `[class]="elementClass()"` beside the existing
`[class.genui-node--gated]` binding instead of the static `class="genui-node"` attribute — Angular
merges the class-map binding with the specific class binding, the root hook string stays
`genui-node` byte for byte (proved by the spec and the contract gate), and `elementClass()` is the
only way to join caller classes as the contract requires.

DECISION FLAGGED FOR REVIEW: node tinted fills and status text were mapped to the core
`--dcf-color-*` tokens with `color-mix(..., transparent)` because no gen-ui `--decaf-*` token exists
for those hues; statuses use `success`/`warning`/`danger`/`primary`, neutrals use the `--decaf-*`
vocabulary, and every chain ends in a keyword or pure white/black. No token was added to
`_genui-palette.scss`.

The planner's eight flagged decisions (pairing, folders/wiring untouched, fence root wrapper, theme
shapes, palette conversion, series tokens, spec extension, fence story kept, neighbour relaxation)
were applied as planned.

### Live scenario result

Not visually checked in this run (no Storybook server started; the 2026-12-16 policy makes the
contract gate, deterministic specs and recorded gate commands the evidence). The story contracts are
pinned by the story specs and the `Default`/`Gated`/`Fallback` plays; a reviewer can open
`Components/Gen UI/Fence` and `Components/Gen UI/Node` in the Storybook dev server to confirm the
light and dark render.

### Changed files

```text
src/gen-ui/components/genui-fence/genui-fence.component.ts
src/gen-ui/components/genui-fence/genui-fence.component.html
src/gen-ui/components/genui-fence/genui-fence.component.scss
src/gen-ui/components/genui-fence/genui-fence.component.spec.ts
src/gen-ui/components/genui-fence/theme.ts                      (new)
src/gen-ui/components/genui-fence/README.md                     (new)
src/gen-ui/components/genui-node/genui-node.component.ts
src/gen-ui/components/genui-node/genui-node.component.html
src/gen-ui/components/genui-node/genui-node.component.scss
src/gen-ui/components/genui-node/genui-node.component.spec.ts
src/gen-ui/components/genui-node/theme.ts                       (new)
src/gen-ui/components/genui-node/README.md                      (new)
src/stories/gen-ui/genui-node.stories.ts                        (new)
src/stories/gen-ui/genui-node.stories.spec.ts                   (new)
src/gen-ui/README.md
workdocs/ai/specs/features/entry-component-contract-port-genui-fence-node/REPORT.md
workdocs/ai/specs/features/entry-component-contract-port-genui-fence-node/evidence/index.md
```

### Gate results at the delivered HEAD

| Gate | Result |
| --- | --- |
| Scoped lib unit (`npm run test:fast -- --include='**/genui-fence*.spec.ts' --include='**/genui-node*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'`) | 6 files / 60 tests passed (fence 14, node 18, fence story 3, node story 3, visual wiring 4, palette 18), exit 0 |
| `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Contract state | `check-genui-fence-node-contract: rows 119 and 120 assigned to this spec`, exit 0 |
| Contract gate | `check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green`, exit 0 |
| Parent roadmap | `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`, exit 0 |
| Relaxed neighbour gate | `check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec`, exit 0 (row 119 no longer pinned) |

### Accessibility: status ink contrast (review round 1 fix)

The first delivery used the saturated core status tokens as text ink on their own 12–20% tints,
which regressed several pairs below AA (e.g. light badge success 6.49 → 1.95, dark badge danger
6.80 → 2.70). Fix: the tint stays the fill; the ink is a local CSS variable twice per component —
light `color-mix(base 45% (60% for danger), var(--dcf-color-contrast-black))`, dark
`color-mix(base 30% (25% for primary), var(--dcf-color-contrast-white))`, and light primary
`color-mix(primary 45%, contrast-black)`.
No token was added to `_genui-palette.scss`; no off-palette literal was introduced (only `#000`/`#fff`
as contrast-token fallbacks). Backgrounds are the surface (`#fff` light, `#1f2937` dark) and the
12%/20% tint composited over it.

| Pair (ink on background) | Before (pre-port) | Regressed (first delivery) | After fix |
| --- | --- | --- | --- |
| light text success / surface | 3.30 | 2.33 | 8.65 |
| light text warning / surface | 3.19 | 1.98 | 7.76 |
| light text danger / surface | 4.83 | 4.83 | 9.93 |
| light text info (primary) / surface | 5.17 | 7.76 | 15.52 |
| light badge success / 20% success tint | 6.49 | 1.95 | 7.21 |
| light badge warning / 20% warning tint | 6.37 | 1.73 | 6.75 |
| light badge danger / 20% danger tint | 6.80 | 3.52 | 7.24 |
| light badge accent / 12% primary tint | 8.88 | 6.36 | 12.73 |
| light quiz correct result / surface | 3.30 | 2.33 | 8.65 |
| light choices reason / surface | 6.47 | 4.83 | 9.93 |
| light choices meta / surface | 7.90 | 7.76 | 15.52 |
| light hero label / 12% primary gradient | 7.07 | 6.36 | 12.73 |
| dark text success / dark surface | 4.45 | 6.29 | 11.18 |
| dark text warning / dark surface | 4.61 | 7.40 | 11.91 |
| dark text danger / dark surface | 3.04 | 3.04 | 9.06 |
| dark text info (primary) / dark surface | 2.84 | 1.89 | 9.55 |
| dark badge success / 20% tint over dark | 6.49 | 4.39 | 7.81 |
| dark badge warning / 20% tint over dark | 6.37 | 4.99 | 8.03 |
| dark badge danger / 20% tint over dark | 6.80 | 2.70 | 8.06 |
| dark badge accent / 12% primary over dark | 8.88 | 1.80 | 9.08 |
| dark quiz result success/danger / dark surface | 4.45 / 3.04 | 6.29 / 3.04 | 11.18 / 9.06 |

Every after-fix pair is ≥ 6.36:1 (light) and ≥ 7.81:1 (dark), above WCAG AA 4.5:1, and every pair is
at or above its pre-port column. Borders and
solid status fills keep the saturated core token (non-text UI, unchanged tint semantics). P2 (the
untracked planner artifacts plan/checks/gates/prompt) is recorded as accepted: the orchestrator
commits the spec folder at closing; this implementer does not commit it.

### Documented symbols

JSDoc/TSDoc added or updated: `GenuiFenceComponent` (class summary + contract members and their
doc comments) and `GenuiNodeComponent` (class summary + contract members) in their component files;
`IGenuiFenceTheme`/`genuiFenceTheme` and `IGenuiNodeTheme`/`genuiNodeTheme` in the two new `theme.ts`
files; the adds in `donutGradient` kept its existing JSDoc.
