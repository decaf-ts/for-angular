# REPORT — entry component contract port, gen-ui mermaid and plot

**Base commit:** `6f6cba0599eaa91b4433ccef5f63b91adf88da58` (branch `newForAngularMigrations`, 2026-12-16; the shared checkout carried uncommitted harness-ui move work, other planners' workdocs edits and in-flight gen-ui spec folders, so the baseline gates were measured in a detached worktree at this commit)

## Cross-reference and owner instruction

This is the next spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/entry-component-contract-port/` (rows 1-2),
`workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/` (row 3), the delivered
in-tree slice `entry-component-contract-port-recovery-card-genui-visual/` (the gen-ui precedent)
and the in-flight `entry-component-contract-port-genui-gantt-schedule/` (rows 102-103),
`entry-component-contract-port-genui-social-diagram/` (rows 104 and 110) and
`entry-component-contract-port-genui-echart-map/` (rows 111-112). This spec takes rows 113
(`GenuiMermaidComponent`) and 114 (`GenuiPlotComponent`), the next two `pending` gen-ui rows in
roadmap order; rows 105-109 belong to the `agent` entry and are out of scope.

Owner instruction, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

The shared roadmap rows 113 and 114 are set to
`in spec entry-component-contract-port-genui-mermaid-plot` in `roadmap.md` (status and spec column)
and in `evidence/inventory.tsv` (status column; the parent gate compares the two files, so both
move together). Row 101 stays `excluded`; rows 102-112 keep their own assignments or pending state
and row 115 stays outside this spec.

**Shared-file sequencing.** This spec runs **after** the in-flight
`entry-component-contract-port-genui-gantt-schedule/` (rows 102-103),
`entry-component-contract-port-genui-social-diagram/` (rows 104 and 110) and
`entry-component-contract-port-genui-echart-map/` (rows 111-112) land at
`src/gen-ui/index.ts`, `src/gen-ui/components/genui-node/genui-node.component.ts`,
`src/gen-ui/components/genui-palette.spec.ts` and `src/gen-ui/README.md`: all four specs edit those
files on their own lines, and the in-flight specs move classes out of `components/renderers/` and
`components/engines/`. `src/gen-ui/genui.module.ts` is edited only by the in-flight gantt/schedule
and social-post moves; this spec does not touch it (neither mermaid nor plot is in `GenuiModule`).
No product file is shared with the in-flight harness-ui rows: those touch `src/harness-ui/**`,
`src/harness-ui/README.md` and `src/stories/harness-ui/**` only. Within this spec, S1 and S2 edit
the same three wiring files (`src/gen-ui/index.ts`, `genui-node.component.ts`,
`genui-palette.spec.ts`), so they run sequentially (S1 then S2); S3 owns the single
`src/gen-ui/README.md` edit after both.

## Playbook: feature

Route: **feature** via `spec-lean` (the task has an approved spec-series contract and touches more
than ten files, so the spec route applies). Two existing gen-ui renderers reach the component
contract in three sequential slices; their theme contract, stories, READMEs, evidence and the
shared roadmap state ship with them. No screenshot evidence is produced or required (`POLICY.md`,
2026-12-16).

## Revision — review round 1 → round 2 (planner decision, 2026-12-16)

Review round 1 returned CHANGES REQUESTED with one blocking finding routed to the planner: **B1**,
the criterion-14 default series chains fail WCAG 2.2 SC 1.4.11 (3:1 non-text). Measured at the
reviewed head: success `#00bfa5` 2.33:1 and warning `#ffa420` 1.98:1 on light `#fff`; primary
`#5b2ecc` 1.89:1 on dark card gray-8 `#1e293b` and 2.30:1 on dark page gray-9 `#111827`. The base
palette it replaced cleared 3:1 on white, so the change newly introduced the failure.

**Decision (round 2):** replace the six chains with surface-aware palette-only inks: the
light-passing token is the chain fallback, and only primary (which no semantic variant clears on
gray-8) gets a `:host-context(.dcf-palette-dark)` override. Re-measured WCAG contrast (script,
relative luminance) on every default series:

| # | Light ink | `#fff` | Dark ink | gray-8 | gray-9 |
| --- | --- | --- | --- | --- | --- |
| 0 | secondary `#2563eb` | 5.17 | `--decaf-accent-color` `#87a9f4` | 6.28 | 7.61 |
| 1 | success-shade `#009e89` | 3.36 | same | 4.36 | 5.28 |
| 2 | 85% warning-shade + contrast-black `#c07200` | 3.72 | same | 3.93 | 4.77 |
| 3 | primary `#5b2ecc` | 7.76 | 55% primary + contrast-white `#a58ce3` | 5.20 | 6.30 |
| 4 | tertiary `#0891b2` | 3.68 | same | 3.97 | 4.82 |
| 5 | danger `#dc2626` | 4.83 | same | 3.03 | 3.67 |

Every row clears 3:1 on all three surfaces (thinnest: danger 3.03 on gray-8). Criteria 14, 16 and
18, the contract gate (exact chains + override + numeric table), the implementer/reviewer prompts
and the two documentation defects (the `Unsupported kind` live scenario and the plot README audit
wording) were revised accordingly; the implementation is otherwise unchanged (precedence,
sampling/projection, kinds and the mermaid security path). The implementer must re-prove C14, C16,
C18, C22 and C23 at the new HEAD.

## Trace

- Mermaid current state: `src/gen-ui/components/engines/genui-mermaid.component.ts` (186 lines;
  imports 1-6; `MermaidApi` 8-11; module counter 13; class JSDoc 15-51; `@Component` 52-77 with
  selector 53, inline template 54-62, inline styles 63-75; class 78; injected `assets` 79,
  `sanitizer` 80, `i18n` 81; `code` 84, `html` 86, `failed` 88, `failureText` 90, `loadingText` 92;
  effect 94-99; `render` 109-151 with allowlist 118-122, sankey 123-124, repair retry 132-150;
  `renderSource` 158-164 with strict initialize 160 and id 161; `applySvg` 176-183;
  `resolved` 185). No component spec, no theme, no README, no html/scss, no `@Dynamic()`, no
  `IDecafComponent`.
- Plot current state: `src/gen-ui/components/engines/genui-plot.component.ts` (127 lines; imports
  1-4; `PlotSeries` 6-12; `RenderedSeries` 14-20; `PALETTE` 22 with six hex literals `#3b5bdb`,
  `#22a06b`, `#e8590c`, `#9c36b5`, `#1f9ed4`, `#c2255c` — the inventory lists four of them; class
  JSDoc 24-30; `@Component` 31-76 with selector 32, inline template 33-65, inline styles 66-74;
  class 77; `i18n` 78; `node` 81, `fallback` 83, `title` 86, `series` 89-126 with `sampleExpr` 102
  and color fallback 120). No component spec, no theme, no README, no html/scss, no `@Dynamic()`,
  no `IDecafComponent`.
- Consumers and wiring: `src/gen-ui/index.ts:43` (mermaid) and `:45` (plot);
  `src/gen-ui/components/genui-node/genui-node.component.ts:12`/`:52` (mermaid) and `:13`/`:53`
  (plot), tags rendered at `genui-node.component.html:755`/`:763`;
  `src/gen-ui/components/genui-palette.spec.ts` imports 6-14 and table 36-46 list neither
  component; `src/gen-ui/genui.module.ts` lists neither component.
- Stories: `src/stories/gen-ui/genui-mermaid.stories.ts` (103 lines; meta 45-56; `Default` 60;
  `Loading` 62; `UnsupportedKind` 71; `Failure` 76; `DarkMode` 85-103; no play) plus its 3-test
  story spec (39 lines); `src/stories/gen-ui/genui-plot.stories.ts` (158 lines; meta 26-37;
  `Default` 41; `SeriesKinds` 43; `Axes` 71; `Params` 86; `LongLabels` 104; `Empty` 118;
  `Failure` 129; `DarkMode` 140-158; no play) plus its 3-test story spec (49 lines).
- Entry README: `src/gen-ui/README.md` theming 99-115, security boundaries 147-157 (mermaid
  sentence at 148), heavy engines 159-165 (`mermaid` at 161, `plot` at 163); it names neither class
  nor folder.
- Logic that must not move: `src/gen-ui/mermaid-safe.ts` (`mermaidKind`, `repairMermaidSource`,
  `prepareSankeySource`, `ensureFlowchartKind`), `src/gen-ui/schema.ts:133`
  (`MERMAID_DIAGRAM_KINDS`), `src/gen-ui/genui-asset-loader.service.ts:52` (`load`),
  `src/gen-ui/safe-math.ts:405` (`sampleExpr`), `src/gen-ui/limits.ts:82`/`:102-103`
  (`maxMermaid`, `maxPlotSeries`, `maxPlotParams`), `src/gen-ui/types.ts:1017-1054` (`GenuiPlot*`)
  and `:1337-1340` (`GenuiMermaid`), `src/gen-ui/i18n/genui-i18n.ts:40-42` and `:49`
  (`mermaid.failed`, `mermaid.unsupported`, `plot.failed`, `map.loading`); all stay unchanged.
- Neither component declares a change-detection strategy; per `POLICY.md` none is added.

## Data shape

Two presentation-only renderers. Mermaid reads a Mermaid source string, detects its kind past
comments/frontmatter, encodes Sankey labels for the ASCII-only lexer, loads the Mermaid engine
through `GenuiAssetLoaderService`, renders with `securityLevel: 'strict'`, retries once with the
repaired source and publishes the trusted `<svg` output as `SafeHtml` or a localized failure.
Plot reads a validated `GenuiPlot` node, samples each expression with `sampleExpr` into 160 points,
projects them into the `0..100` by `0..60` SVG space and paints line/area paths and scatter circles
with an explicit series color or the default six-color palette cycle. Nothing is persisted,
fetched as data or seeded, so the data shape does not change; only the storage locations
(folders), the styling source (palette-only token SCSS plus `theme.ts` class slots), the plot
token palette and its style color bindings, and the registration metadata do.

## Throughput

- Blocking first steps: none in this spec's own files. The in-flight rows 102-104 and 110-112 must
  land before S1's three wiring files and S3's README edit; no file is shared with the in-flight
  harness-ui rows.
- Independent workstreams: none inside this spec - S1 then S2, then S3; the product folders and
  stories are disjoint, but the three wiring files sequence the two component slices.
- Shared mutable state: `src/gen-ui/index.ts`,
  `src/gen-ui/components/genui-node/genui-node.component.ts`,
  `src/gen-ui/components/genui-palette.spec.ts` (S1/S2, sequenced) and `src/gen-ui/README.md`
  (S3); across specs, the in-flight gen-ui specs own edits on other lines of the same four files
  (and `genui.module.ts` for gantt/schedule/social-post) and run first.
- Smallest safe decomposition: one implementer running the three slices in order (two renderers,
  313 class lines together, 2 + 4 theme slots, one contract shape).

## Hypotheses

None - this is the feature playbook; the two components exist and their contract gaps are audited
in the roadmap, so there is no failure hypothesis to test. Two code facts were confirmed by
reading the source: the plot's `PALETTE` carries six off-palette hexes while the roadmap audit
lists only four (`#e8590c` and `#c2255c` were missed), and the mermaid's security-sensitive trust
path (`securityLevel: 'strict'`, `<svg` root check, `bypassSecurityTrustHtml`) is the boundary the
port must preserve rather than widen.

## Decision

One shape is settled by the program contract and the gen-ui precedent: move each component into a
per-component folder under `src/gen-ui/components/`, take its class hooks from `theme.ts` slots
(current hook names byte for byte), make the stylesheet palette-only and keep the
`_genui-palette.scss` dark mixin, add `IDecafComponent` + `@Dynamic()` + the media-service dark
toggle, keep every behavior, public member, hook and i18n key, write both READMEs and strengthen
the stories with a `Default` play. The proposals step is skipped because there is no second valid
implementation shape.

DECISION FLAGGED FOR REVIEW: two components in one spec with sequential slices, versus two
separate specs - rows 113 and 114 are the next two `pending` gen-ui rows, both far below the
1144-line solo benchmark (186 and 127 class lines), and they share only the three wiring files and
the entry README; separate specs would re-plan the same wiring twice while still sequencing at it.

DECISION FLAGGED FOR REVIEW: move the mermaid and plot out of the shared `components/engines/`
folder into `components/genui-mermaid/` and `components/genui-plot/`, versus keeping them flat -
the component skill puts `theme.ts`, the README and the spec per component; `engines/` hosts
several components and cannot own one component's artifacts.

DECISION FLAGGED FOR REVIEW: `theme.ts` holds class-name slots (2 mermaid, 4 plot) whose values are
the current hooks byte for byte; colours stay outside `theme.ts` (mermaid has none; plot colours
are palette token expressions in the component). For the mermaid, both the failure and loading
paragraphs currently share the single `genui-empty` hook, so one `empty` slot binds both, versus
splitting into separate `loading`/`empty` hooks - splitting would invent a hook nobody selects;
the plot slots are `root`, `empty`, `legend` and `swatch` matching its four current hooks exactly.

DECISION FLAGGED FOR REVIEW: the plot's six default series colors become token expressions -
index 0 `var(--dsl-g-chart-1, var(--dsw-alias-chart-1, var(--decaf-accent-color, var(--dcf-color-secondary))))`,
index 1 `var(--dsl-g-chart-2, var(--dsw-alias-chart-2, var(--dcf-color-success)))`,
index 2 `var(--dsl-g-chart-3, var(--dsw-alias-chart-3, var(--dcf-color-warning)))`,
index 3 `var(--dsl-g-chart-4, var(--dsw-alias-chart-4, var(--dcf-color-primary)))`,
index 4 `var(--dsl-g-chart-5, var(--dsw-alias-chart-5, var(--dcf-color-tertiary)))`,
index 5 `var(--dsl-g-chart-6, var(--dsw-alias-chart-6, var(--dcf-color-danger)))` - versus
keeping any literal hex or inventing a new palette token; the semantic `--dcf-color-*` tokens keep
six distinct hues and the optional `--dsl-g-*`/`--dsw-alias-*` host tokens preserve the override
chain. All six literals at line 22 are resolved, including `#e8590c` and `#c2255c` missed by the
roadmap audit.

DECISION FLAGGED FOR REVIEW: the SVG shapes bind the series color through style bindings
(`[style.fill]`/`[style.stroke]`, with the existing `[style.background]` swatch) instead of `fill`
/`stroke` attributes - CSS `var()` token expressions resolve reliably as inline styles while
presentation attributes are less predictable; an explicit `entry.color` still wins unchanged.

DECISION FLAGGED FOR REVIEW: the plot keeps its current kind rendering - line and area both as
open `fill="none"` paths and scatter as circles - versus giving `area` a filled path - the current
look is the behavior contract and an area fill is an unrequested visual change.

DECISION FLAGGED FOR REVIEW: the existing story files are kept and strengthened with a `Default`
play asserting the rendered DOM, versus writing new story files - both rows already have
per-component stories naming the class and closing with `Dark mode`, the roadmap records no story
gap, and the plays prove the external-template render; the 3-test story specs pin them.

DECISION FLAGGED FOR REVIEW: the mermaid security path stays `securityLevel: 'strict'` plus the
trimmed `<svg` root check before `DomSanitizer.bypassSecurityTrustHtml`, versus routing the engine
output through the author-SVG allowlist - the current comment explains that the allowlist would
strip presentation and labels, and the port must preserve the boundary rather than widen it.

DECISION FLAGGED FOR REVIEW: neither component is added to `src/gen-ui/genui.module.ts`, versus
adding both alongside the module's renderers - neither is in `GenuiModule` today, the entry export
and `GenuiNodeComponent` import are their consumers, and adding new NgModule exports is an
unrequested public API change.

DECISION FLAGGED FOR REVIEW: this spec runs after `entry-component-contract-port-genui-gantt-schedule`
(rows 102-103), `entry-component-contract-port-genui-social-diagram` (rows 104 and 110) and
`entry-component-contract-port-genui-echart-map` (rows 111-112) at the shared wiring files and
entry README, versus running concurrently - all four edit the same files and move classes out of
shared folders; sequencing keeps the typecheck green. No neighbour gate relaxation was needed: no
gate pins row 113, row 114, the classes, the tags or the old paths.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and read
`Components/Gen UI/Mermaid` and `Components/Gen UI/Plot` in light and dark: the mermaid `Default`
renders the stub SVG in the centered figure, `Loading` shows the localized loading text,
`Unsupported kind` renders the stub figure (its pre-existing edge-bearing args are inferred into an
allowlisted `graph`, so this is the pre-existing allowlist behaviour; the localized unsupported
message is proved by the mermaid component spec, not by that story), `Failure` shows the localized
failure message, and `Dark mode` enters dark with the in-canvas toggle; the plot `Default` renders
the `Waveforms` title, the SVG with paths and scatter circles in the criterion-14 inks and the
three legend items, `Series kinds` shows the three kind panels, `Axes`, `Params` and `Long labels`
render their nodes, `Empty` and `Failure` show the localized `plot.failed` fallback, and `Dark mode`
enters dark with the in-canvas toggle and the primary series paints the lifted
`--genui-plot-chart-4` ink. It passes when the scoped spec runs are green and the contract gate exits 0
in both modes; the visual check is recorded as prose only, with no PNG
(`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`, 2026-12-16).

## Already there

Partially - both components exist with their behavior and public surface, and both stories and
3-test story specs exist with the closing `Dark mode`; the mermaid has its lazy engine, kind
allowlist, sankey and repair logic, and the plot has its sampling, projection, kind rendering and
color override. The contract artifacts are missing: no `theme.ts`, no folder READMEs, no component
specs, inline templates and styles in both classes, no `@Dynamic()`, no `IDecafComponent`, no dark
toggle, no palette conversion of the plot's six default colors, and no `Default` play in either
story.

## Baseline gates

Measured in a detached worktree at HEAD `6f6cba05` (the shared checkout carried uncommitted
harness-ui work, other planners' workdocs edits and in-flight gen-ui spec folders; the worktree is
a clean HEAD checkout with the checkout's `node_modules` linked):

- Scoped lib unit:
  `npm run test:fast -- --include='**/genui-mermaid*.spec.ts' --include='**/genui-plot*.spec.ts' --include='**/genui-palette.spec.ts'`
  → 3 files, 17 tests passed (2.84 s): mermaid story 3, plot story 3, palette 11. No component spec
  for either component exists yet.
- `rtk proxy npm run lint` → `All files pass linting.`, exit 0.
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
  → `TypeScript: No errors found`, exit 0.
- Parent roadmap gate at the detached baseline:
  `check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`, exit 0.
  Shared tree before this assignment:
  `check-roadmap: 173 rows, 48 ported, 52 pending, 3 done, 33 in spec, 37 excluded`, exit 0; after
  the rows 113-114 assignment: `50 pending`, `35 in spec`.
- New contract gate: green in default mode (`rows 113 and 114 assigned to this spec`); red in
  `--contract` mode before implementation by design (flat files still present, no folders, no
  theme/README/component specs/wiring/entry-README updates).
- Neighbour gate scan: no `check-*.mjs` pins row 113, row 114, the classes, the tags or the old
  `engines/genui-mermaid`/`engines/genui-plot` paths; no relaxation applied.
- Plan validator `0 error(s), 0 warning(s)`; checks validator `0 error(s), 0 warning(s)` and its
  Build line green at the detached worktree.
- Commands and outputs: `evidence/index.md`.

## Complexity

**6/10** — two presentation-only renderers (186 and 127 class lines) move into per-component
folders and are rebuilt on 2 + 4 theme slots, the plot's six hex defaults become palette token
expressions and style color bindings, both gain `IDecafComponent`/`@Dynamic()`/dark-mode wiring,
two READMEs, two new deterministic component specs (stubbed mermaid engine with kind/sankey/repair/
trust cases; plot sampling, projection, kind and palette proofs) and two `Default` story plays,
while keeping every public member, behavior, hook and i18n key intact; three wiring files sequence
the slices; no route, persistence or public symbol change.

## Tokens

- planner: not available (the harness exposes no token counter for this run)
- implementer: not available (the harness exposes no token counter for this run)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None blocking — the pairing, the sequential slices, the folder moves, the theme shapes, the plot
palette conversion and color bindings, the area-rendering preservation, the story plays and the
module decision are flagged above for the owner and do not stop the deliverable. The round-1
palette finding B1 is closed by the round-2 decision (`## Revision`); no question is left open.

## Implementation (implementer report)

Run 2026-12-16, branch `newForAngularMigrations`, no push, no branch switch. Commits (one per
slice): S1 mermaid `c2227867`, S2 plot `42970a98`, S3 (entry README, evidence and this report) the
commit that carries this file. The lefthook `pre-commit` `graphify` job re-generated and staged
`graphify-out/graph.json` + `graphify-out/GRAPH_REPORT.md` into the S1 commit (the repository rule);
no other file outside the spec's list was committed.

### What was built

- **S1 — GenuiMermaidComponent.** Moved from `src/gen-ui/components/engines/genui-mermaid.component.ts`
  into `src/gen-ui/components/genui-mermaid/` as `genui-mermaid.component.ts` plus the extracted
  `genui-mermaid.component.html` (figure / failure / loading branches, `[innerHTML]`,
  `elementClass()`, `theme.empty`), `genui-mermaid.component.scss` (`@use "../genui-palette"` +
  `@include genui-palette.dark-palette` first, then the flex-centering rule and the `::ng-deep svg`
  rule), `theme.ts` (`IGenuiMermaidTheme` / `genuiMermaidTheme`, slots `root` = `genui-mermaid`,
  `empty` = `genui-empty`, byte for byte), the folder `README.md` and the new deterministic
  `genui-mermaid.component.spec.ts` (18 tests: loading, trusted SVG render, blank and unsupported
  failures without an engine load, kind detection past comments/frontmatter, header inference,
  single repair retry / no retry / second failure, non-SVG rejection, sankey encode+restore, strict
  engine init and `genui-mermaid-` render id, Portuguese locale, both theme slots,
  `IDecafComponent` surface, dark reaction, dynamic registry registration). The class gained
  `@Dynamic()`, the six contract members (`className`, `uid` `dcf-genui-mermaid-<generated>`,
  `locale`, `refreshing`, `enableDarkMode`) and the media-service dark toggle inside `untracked`;
  every behavior, public member, i18n key, the `<svg` root check and `securityLevel: 'strict'` are
  unchanged. Wiring updated at `src/gen-ui/index.ts`, `genui-node.component.ts`, the palette spec
  import and table row; `Default` play added to the story and pinned in its 3-test spec;
  `genui.module.ts` untouched.
- **S2 — GenuiPlotComponent.** Moved the same way into `src/gen-ui/components/genui-plot/` with
  `genui-plot.component.html` (fallback paragraph, figure, title figcaption, SVG `viewBox`/
  `role`/aria-label, series loop, legend and swatch; every slot bound through `elementClass()` /
  `theme.*`), `genui-plot.component.scss` (palette mixin first, `.genui-plot svg` sizing rule
  kept), `theme.ts` (`IGenuiPlotTheme` / `genuiPlotTheme`, slots `root`/`empty`/`legend`/`swatch`
  byte for byte), the folder `README.md` and the new deterministic `genui-plot.component.spec.ts`
  (15 tests: empty and invalid-expression fallbacks, figure/title/aria/legend, default bounds with
  160 samples in the 0..100 / 2..58 box, custom bounds, series params, line/area open paths +
  scatter circles, explicit color precedence and the six-chain token palette cycle with wrap, the
  palette-only stylesheet read from the moved path, Portuguese locale, every theme slot,
  `IDecafComponent` surface, dark reaction, dynamic registry registration). The six `PALETTE` hex
  literals became the exact token chains of criterion 14 (index 0 also falling through
  `--decaf-accent-color`) painted through `[style.fill]`/`[style.stroke]`, keeping the
  `[style.background]` swatch; an explicit `entry.color` still wins. `@Dynamic()`, the contract
  surface and the dark effect added; wiring, palette table, story play and its pin updated.
- **S3 — entry README, evidence, report.** One additive paragraph in `src/gen-ui/README.md` naming
  both classes and folders; the planner's theming, security-boundaries and additive-renderers
  sections are untouched. `evidence/index.md` carries the real gate output; this section carries
  the rest.

### Deviations from the plan

- None in scope. Scope, files, theme shapes, palette chains, story changes and wiring follow the
  plan. The only out-of-list file changes are the ones the plan itself lists (the deleted flat
  components are the moves' own deletions).

### Difficulties

- The Storybook dev server already running on port 6006 was reused (never a second server), but its
  preview module graph was broken (`ERR_NETWORK_CHANGED` on every module, then
  `NoStoryMatchError` for `gen-ui-plot--default`). Restarting it would have disrupted the sibling
  session using it, so the visual walk is reported as **not visually verified** (see below); the
  rendered DOM is proven by the deterministic specs and the story plays.
- Two test expectations were initially inverted on the SVG y axis (raw maximum paints at y=2, the
  top) and on the palette index semantics (the cycle is keyed by series index, so an explicit color
  on index 0 does not shift index 1); both were corrected and the suite is green.

### Flagged decisions (implementation)

**SUPERSEDED in review round 2 — see `## Revision` above; the chains were revised and now clear
3:1 on every surface.** Original implementation flag: the contract-pinned plot token chains leave
some series inks under the WCAG 2.2 non-text 3:1 floor on their surface (light, on `#ffffff`: success `#00bfa5` 2.33:1, warning
`#ffa420` 1.98:1; dark, on `--decaf-surface-color` = gray-800 `#1e293b`: primary `#5b2ecc` 1.89:1,
tertiary `#0891b2` 3.97:1 passes, danger `#dc2626` 3.03:1 passes; on gray-900 `#0f172a`: primary
2.30:1, danger 3.70:1) versus adding a `--decaf-*`/`--dsl-g-*` dark step or different `--dcf-color-*`
mapping per index — rejected because criterion 14 pins the exact chains and the program bans new
colour tokens; hosts can override any series through `--dsl-g-chart-N`/`--dsw-alias-chart-N`. Index
0 resolves in dark through the mixin's `--decaf-accent-color` (55% secondary + white ≈ `#87a9f4`),
6.28:1 on gray-800 / 7.66:1 on gray-900, so it is not affected in dark. Full probe table under
"Contrast probes".

DECISION FLAGGED FOR REVIEW: the mermaid story's `Unsupported kind` args (`unknownKind\n A --> B`,
pre-existing) do not reach the unsupported branch, because `ensureFlowchartKind` sees the `-->` edge
and prefixes `graph TD`, producing an allowlisted `graph`; the story therefore renders the engine
stub instead of `mermaid.unsupported`. Left unchanged because criterion 8 keeps the story set and
only adds a play; the component spec proves the real unsupported branch with a source that has no
flowchart edge. A follow-up could give that story a non-edge sample.

DECISION FLAGGED FOR REVIEW: the lefthook `pre-commit` `graphify` job staged `graphify-out/graph.json`
and `graphify-out/GRAPH_REPORT.md` into the S1 commit automatically; this is the repository rule
(the hook owns the graph update before a commit) and is reported because the orchestrator asked to
stage only the spec's paths. The orchestrator's reconciliation batch still owns the roadmap and
inventory files, which were not touched.

### Contrast probes (round 1, superseded by `## Revision`)

Inks: the six converted plot series colors (mermaid introduces no colour; its two paragraphs and
figure inherit host text and paint no ink). Surfaces: the light gen-ui block surface (`#ffffff`
fallback) and the dark palette surfaces the block paints (`--decaf-surface-color` = gray-800
`oklch(27.8% 0.033 256.848)` ≈ `#1e293b`, `--decaf-surface-alt` = gray-900 ≈ `#0f172a`). Computed
with the WCAG relative-luminance formula.

| Series ink | Token chain end | on `#ffffff` | on gray-800 | on gray-900 |
| --- | --- | --- | --- | --- |
| 0 secondary (+ dark accent mix) | `--dcf-color-secondary` / dark `--decaf-accent-color` ≈ `#87a9f4` | 5.17:1 | 2.83:1 (chain paints the accent mix: 6.28:1) | 3.45:1 (mix: 7.66:1) |
| 1 success | `--dcf-color-success` `#00bfa5` | 2.33:1 | 6.27:1 | 7.65:1 |
| 2 warning | `--dcf-color-warning` `#ffa420` | 1.98:1 | 7.37:1 | 9.00:1 |
| 3 primary | `--dcf-color-primary` `#5b2ecc` | 7.76:1 | 1.89:1 | 2.30:1 |
| 4 tertiary | `--dcf-color-tertiary` `#0891b2` | 3.68:1 | 3.97:1 | 4.85:1 |
| 5 danger | `--dcf-color-danger` `#dc2626` | 4.83:1 | 3.03:1 | 3.70:1 |

Verdict (round 1): index 0 (light and dark), index 4 and index 5 pass 3:1 on every surface; index 1
and index 2 fail on the light surface; index 3 fails on both dark surfaces. **Round 2 replaced the
chains** (see `## Revision`): every index now clears 3:1 on `#fff`, gray-8 and gray-9, and the
contract gate asserts the exact chains, the dark override and the numeric table. No new colour, no
`rgb()`/`hsl()` literal and no off-palette hex exists in the eight audited files.

### Live scenario (prose only, no PNG - `POLICY.md` 2026-12-16)

**Not visually verified.** The shared Storybook server at `http://localhost:6006` answered and
reported both `Components/Gen UI/Mermaid` and `Components/Gen UI/Plot` ids (including
`gen-ui-mermaid--default`, `--loading`, `--unsupported-kind`, `--failure`, `--dark-mode` and
`gen-ui-plot--default`, `--series-kinds`, `--axes`, `--params`, `--long-labels`, `--empty`,
`--failure`, `--dark-mode`), but the preview iframe module graph was severed
(`ERR_NETWORK_CHANGED` on every module, `SB_PREVIEW_API_0009 NoStoryMatchError` for
`gen-ui-plot--default`), so no story could mount and a restart was not performed to avoid
disrupting the sibling session on the same server. The DOM each story asserts is proven
deterministically by the two component specs and by the `Default` plays recorded in the story files.

### Changed files (all in this delivery)

- `src/gen-ui/components/genui-mermaid/genui-mermaid.component.ts`, `.html`, `.scss`,
  `.spec.ts`, `theme.ts`, `README.md` (new folder)
- `src/gen-ui/components/genui-plot/genui-plot.component.ts`, `.html`, `.scss`,
  `.spec.ts`, `theme.ts`, `README.md` (new folder)
- `src/gen-ui/components/engines/genui-mermaid.component.ts` and
  `.../genui-plot.component.ts` (deleted by the moves)
- `src/gen-ui/index.ts`, `src/gen-ui/components/genui-node/genui-node.component.ts`,
  `src/gen-ui/components/genui-palette.spec.ts`, `src/gen-ui/README.md`
- `src/stories/gen-ui/genui-mermaid.stories.ts`, `genui-mermaid.stories.spec.ts`,
  `genui-plot.stories.ts`, `genui-plot.stories.spec.ts`
- `workdocs/ai/specs/features/entry-component-contract-port-genui-mermaid-plot/evidence/index.md`,
  `REPORT.md`

### Gate results at the delivered head

| Gate | Output | Exit |
| --- | --- | --- |
| Scoped lib unit | `Test Files 5 passed (5)`; `Tests 55 passed (55)` - mermaid component 18, plot component 15, mermaid story 3, plot story 3, palette 16 | 0 |
| Lint (`rtk proxy npm run lint`) | `All files pass linting.` | 0 |
| Spec typecheck | `TypeScript: No errors found`; `spec types exit 0` | 0 |
| Lib typecheck | `TypeScript: No errors found`; `lib types exit 0` | 0 |
| Contract (state) | `check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec` | 0 |
| Contract (gate) | `check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green` | 0 |
| Parent roadmap | `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded` | 0 |

### Reference Map (frontend report)

- Target mermaid: `src/gen-ui/components/engines/genui-mermaid.component.ts` (read, all 186 lines
  before moving).
- Target plot: `src/gen-ui/components/engines/genui-plot.component.ts` (read, all 127 lines).
- Analog: `src/gen-ui/components/genui-visual/genui-visual.component.ts:89` (`@Dynamic`), `:96`
  (`implements IDecafComponent`), `:103` (media inject), `:111-119` (contract inputs),
  `:130` (`elementClass`), `:160-164` (dark effect inside `untracked`);
  `src/gen-ui/components/genui-visual/theme.ts:25`, `:43`;
  `genui-visual.component.scss:1-3`; template slot binding `genui-visual.component.html:2`.
- Second analog: `src/gen-ui/components/genui-echart/genui-echart.component.ts:98-137` (same
  surface, token chains); `genui-echart.component.html` (slot bindings); `genui-gantt.component.spec.ts:94`
  (`expectSlotRendered` DOM walk) and `:435-460` (contract surface + dark reaction).
- Shared contracts: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`);
  `src/lib/engine/decorators.ts:44` (`@Dynamic`); `src/lib/engine/NgxRenderingEngine.ts:1353`
  (`components(selector)`); `src/gen-ui/components/_genui-palette.scss:14-33` (12 dark tokens);
  `src/assets/theme/variables.scss:20-50` (semantic hexes).
- Rules applied: `decaf-angular-component` (theme.ts, README, templateUrl/styleUrl, `@Dynamic`,
  `IDecafComponent`, media dark effect), `decaf-angular-styling` (palette-only, dark mixin, no
  literal), `decaf-angular-storybook` (closing `Dark mode`, plays, module JSDoc),
  `decaf-angular-testing` (DOM slot walk, deterministic specs, `vi.waitFor`, contrast by
  computation), `POLICY.md` (no screenshots, no OnPush).
- Gaps: none in the kit — both renderers keep their native `figure`/`svg`/`path`/`circle`/`ul`/
  `span` elements per the plan; no library primitive replaces them.

### Quality checklist (frontend report)

- Decoration: no new decorative pattern; the renderers keep their existing structure and hooks.
  **verified** (diff scope).
- States: mermaid loading / failure / unsupported / trusted-SVG branches and plot empty / failure /
  figure branches kept and proven by the specs. **verified** (spec runs).
- Accessibility: plot `svg[role="img"]` + `aria-label` with the `'plot'` fallback; mermaid
  figure/status text localized; no focusable controls added; no keyboard path changed.
  **verified** (specs + template read). Contrast: round 2 re-measured every default series ink at
  3:1 or better on `#fff`, gray-8 and gray-9 (`## Revision`); the contract gate pins the table.
- Dark palette: both components compile the 12-token mixin (palette spec green) and toggle
  `dcf-palette-dark` from the media signal (specs drive it on/off). **verified** (specs). Visual
  dark render: **not checked** (Storybook preview broken, see above).

## Review round 2 fix (implementer, 2026-12-16)

Applied the revised criterion 14 palette (finding B1) and the AC18 README wording. Only the plot
folder changed; the mermaid component, its template, stylesheet, spec and story are byte-identical.

- `src/gen-ui/components/genui-plot/genui-plot.component.ts`: `PALETTE` now holds the six exact
  surface-aware chains — index 0 `--decaf-accent-color`/`--dcf-color-secondary`, index 1
  `--dcf-color-success-shade`, index 2 85% `--dcf-color-warning-shade` +
  `--dcf-color-contrast-black`, index 3 `--genui-plot-chart-4`/`--dcf-color-primary`, index 4
  `--dcf-color-tertiary`, index 5 `--dcf-color-danger`, each behind `--dsl-g-chart-N` →
  `--dsw-alias-chart-N`. The `PALETTE` JSDoc records the 3:1 surface rule and the dark override;
  the `entry.color` precedence and the style bindings are unchanged.
- `src/gen-ui/components/genui-plot/genui-plot.component.scss`: the exact
  `:host-context(.dcf-palette-dark) { --genui-plot-chart-4: color-mix(in srgb, var(--dcf-color-primary) 55%, var(--dcf-color-contrast-white)); }`
  block sits after `@include genui-palette.dark-palette` and before `.genui-plot svg`.
- `src/gen-ui/components/genui-plot/genui-plot.component.spec.ts`: the PALETTE constant pins the
  new chains, the cycle test asserts the rendered series colors against them (including index 6
  wrapping), and a new test asserts the `:host-context(.dcf-palette-dark)` block carries the exact
  `--genui-plot-chart-4` override between the mixin and the `.genui-plot svg` rule. Plot spec 15 →
  16 tests.
- `src/gen-ui/components/genui-plot/README.md`: the series-colors section names the six fallbacks,
  the three surfaces and the dark override; the gotcha now says the contract gate scans
  `.ts`/`.html`/`.scss`/`theme.ts` while the component spec scans only the stylesheet (plus the
  rendered series values).

Contrast re-measured independently (WCAG relative luminance) on the resolved inks at the
delivered head:

| # | on `#fff` | on gray-8 | on gray-9 |
| --- | --- | --- | --- |
| 0 | 5.17 | 6.28 | 7.61 |
| 1 | 3.36 | 4.36 | 5.28 |
| 2 | 3.72 | 3.93 | 4.77 |
| 3 | 7.76 | 5.20 | 6.30 |
| 4 | 3.68 | 3.97 | 4.82 |
| 5 | 4.83 | 3.03 | 3.67 |

Every parity clears 3:1; index 5 on gray-8 is the thinnest (3.03). Gate results at the fix-round
HEAD: scoped unit `Test Files 5 passed (5)`, `Tests 58 passed (58)` (plot 16, mermaid 18, mermaid
story 3, plot story 3, palette 18); lint `All files pass linting.`; both typechecks
`TypeScript: No errors found`; contract state and gate exit 0 (`contract green`); roadmap
`173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`. The `--contract` mode is green
at this head (it was red with the old chains). No screenshot was produced (`POLICY.md`).

