# REPORT — entry component contract port, gen-ui echart and map

**Base commit:** `0e89d536d702fb4d65240b699defd48f80b06c9e` (branch `newForAngularMigrations`, 2026-12-16; the shared checkout carried uncommitted workdocs edits from other planners and a modified `src/harness-ui/README.md`, so the baseline gates were measured in a detached worktree at this commit)

## Cross-reference and owner instruction

This is the next spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/entry-component-contract-port/` (rows 1-2),
`workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/` (row 3), the delivered
in-tree slice `entry-component-contract-port-recovery-card-genui-visual/` (the gen-ui precedent)
and the in-flight `entry-component-contract-port-genui-gantt-schedule/` (rows 102-103) and
`entry-component-contract-port-genui-social-diagram/` (rows 104 and 110). This spec takes rows
111 (`GenuiEchartComponent`) and 112 (`GenuiMapComponent`), the next two `pending` gen-ui rows in
roadmap order; rows 105-109 belong to the `agent` entry and are out of scope.

Owner instruction, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

The shared roadmap rows 111 and 112 are set to
`in spec entry-component-contract-port-genui-echart-map` in `roadmap.md` (status and spec column)
and in `evidence/inventory.tsv` (status column; the parent gate compares the two files, so both
move together). Row 101 stays `excluded`; rows 102-104 and 110 keep their own spec assignments and
rows 105-109 and 113 stay outside this spec.

**Shared-file sequencing.** This spec runs **after** the in-flight
`entry-component-contract-port-genui-gantt-schedule/` (rows 102-103) and
`entry-component-contract-port-genui-social-diagram/` (rows 104 and 110) land at
`src/gen-ui/index.ts`, `src/gen-ui/components/genui-node/genui-node.component.ts`,
`src/gen-ui/components/genui-palette.spec.ts` and `src/gen-ui/README.md`: all three specs edit
those four files on their own lines, and the two in-flight specs also move classes out of
`components/renderers/` and `components/engines/`. No product file is shared with them. No file is
shared with the in-flight harness-ui rows 80-92: those touch `src/harness-ui/**`,
`src/harness-ui/README.md` and `src/stories/harness-ui/**` only. Within this spec, S1 and S2 edit
the same three wiring files (`src/gen-ui/index.ts`, `genui-node.component.ts`,
`genui-palette.spec.ts`), so they run sequentially (S1 then S2); S3 owns the single
`src/gen-ui/README.md` edit after both. `src/gen-ui/genui.module.ts` is not touched.

## Playbook: feature

Route: **feature** via `spec-lean` (the task has an approved spec-series contract and touches more
than ten files, so the spec route applies). Two existing gen-ui renderers reach the component
contract in three sequential slices; their theme contract, stories, READMEs, evidence and the
shared roadmap state ship with them. No screenshot evidence is produced or required (`POLICY.md`,
2026-12-16).

## Trace

- Echart current state: `src/gen-ui/components/engines/genui-echart.component.ts` (368 lines;
  interfaces 9-17; `asRecord` 19-23; class JSDoc 25-51; `@Component` 52-84 with inline template
  54-69 and inline styles 70-82; class 85; `node` 91, `state` 93, `host` 95, `failed` 97,
  `failureText` 99; effect 105-113; `ngOnInit` 121, `ngOnDestroy` 135; `data` 142;
  `buildOption` 148-244; `themeColors` 253-266 with hex fallbacks at 255/262-264; `themeDefaults`
  277-289; `withThemeDefaults` 301-326; `applyTheme` 335-347; `render` 355-367). The template
  calls `title()` at 58, 66 and `height()` at 64, but the class defines neither member; the
  existing spec (162 lines, 4 tests at 86, 111, 133, 149) never instantiates the component, so the
  baseline suite stays green while a real render throws.
- Map current state: `src/gen-ui/components/engines/genui-map.component.ts` (186 lines;
  `MapPoint` 7-13; class JSDoc 15-21; `@Component` 22-107 with inline template 24-67 and inline
  styles 68-105; class 108; `i18n` 109; `node` 112, `state` 114; `emptyText` 117, `offlineText`
  119, `canvasLabel` 121, `selectLabel` 123; `title` 125, `id` 126, `selected` 128-131; `bounds`
  133-146; `points` 148-162; `routes` 164-180; `select` 182-185). Hex occurrences at 75, 78, 83,
  87, 98, 102 (values `#eef2f8`, `#3b5bdb`, `#e8590c`, `#6b7280`); no component spec.
- Consumers and wiring: `src/gen-ui/index.ts:44` (echart) and `:47` (map);
  `src/gen-ui/components/genui-node/genui-node.component.ts:10`/`:50` (echart) and `:11`/`:51`
  (map), tags rendered at `genui-node.component.html:767`/`:775`;
  `src/gen-ui/genui.module.ts` lists neither component; `src/gen-ui/components/genui-palette.spec.ts`
  imports and table rows have neither component today.
- Stories: `src/stories/gen-ui/genui-echart.stories.ts` (179 lines; meta 55-68; `Default` 72;
  `Presets` 76; `Options` 112; `Error` 125; `Dispose` 133 with play 146-158; `DarkMode` 160-178)
  plus its 3-test story spec (43 lines); `src/stories/gen-ui/genui-map.stories.ts` (105 lines;
  meta 49-62; `Default` 66-73 with play; `Selection` 75; `Empty` 78; `DarkMode` 84-104) plus its
  3-test story spec (35 lines).
- Entry README: `src/gen-ui/README.md` theming 99-115, security boundaries 149-157, heavy engines
  159-165 (`echarts` at 161, map at 164); it names neither class nor folder.
- Logic that must not move: `src/gen-ui/sanitize.ts:207` (`sanitizeEChartOption`),
  `src/gen-ui/genui-asset-loader.service.ts:52` (`load`), `src/gen-ui/limits.ts:100`/`:108-110`/
  `:142-146` (`maxChartPoints`, map and ECharts caps), `src/gen-ui/types.ts:1610-1619`
  (`GenuiEChart`) and `:1631-1671` (`GenuiMap*`), `src/gen-ui/i18n/genui-i18n.ts:38-39` and
  `:43-49` (`chart.*`/`map.*`), `src/gen-ui/render-context.ts:103` (`GenuiBlockState`); all stay
  unchanged.
- Neither component declares a change-detection strategy; per `POLICY.md` none is added.

## Data shape

Two presentation-only renderers. Echart reads a validated `GenuiEChart` node (preset data or raw
sanitized option), loads ECharts through `GenuiAssetLoaderService`, applies theme defaults without
overwriting authored keys, patches appearance on theme mutations and disposes the instance on
destroy. Map reads a validated `GenuiMap` node, projects coordinates into a fixed 100x60 view box,
clamps locations/routes to `GENUI_LIMITS`, and writes the selection into the caller-owned
`GenuiBlockState` field named by the node `id`. Nothing is persisted, fetched or seeded, so the
data shape does not change; only the storage location (folders), the styling source (palette-only
token SCSS plus `theme.ts` class slots), the echart token resolution and the registration metadata
do.

## Throughput

- Blocking first steps: none in this spec's own files. The in-flight rows 102-104 and 110 must
  land before S1's three wiring files and S3's README edit; no file is shared with the in-flight
  harness-ui rows 80-92.
- Independent workstreams: none inside this spec - S1 then S2, then S3; the product folders and
  stories are disjoint, but the three wiring files sequence the two component slices.
- Shared mutable state: `src/gen-ui/index.ts`,
  `src/gen-ui/components/genui-node/genui-node.component.ts`,
  `src/gen-ui/components/genui-palette.spec.ts` (S1/S2, sequenced) and `src/gen-ui/README.md`
  (S3); across specs, the in-flight gen-ui specs own edits on other lines of the same four files
  and run first.
- Smallest safe decomposition: one implementer running the three slices in order (two renderers,
  554 class lines together, 3 + 11 theme slots, one contract shape).

## Hypotheses

None - this is the feature playbook; the two components exist and their contract gaps are audited
in the roadmap, so there is no failure hypothesis to test. One baseline defect was confirmed by
reading the code: the echart template calls `title()` and `height()` while the class defines
neither member (the existing spec never renders it); the port's extracted template and theme-slot
spec cannot mount without restoring both computeds, so they are part of S1 and flagged below.

## Decision

One shape is settled by the program contract and the gen-ui precedent: move each component into a
per-component folder under `src/gen-ui/components/`, take its class hooks from `theme.ts` slots
(current hook names byte for byte), make the token-based stylesheet palette-only and keep the
`_genui-palette.scss` dark mixin, add `IDecafComponent` + `@Dynamic()` + the media-service dark
toggle, keep every behavior, public member and hook, write both READMEs and ship the stories. The
proposals step is skipped because there is no second valid implementation shape.

DECISION FLAGGED FOR REVIEW: two components in one spec with sequential slices, versus two
separate specs - rows 111 and 112 are the next two `pending` gen-ui rows, both below the
1144-line solo benchmark (368 and 186 class lines), and they share only the three wiring files and
the entry README; separate specs would re-plan the same wiring twice while still sequencing at it.

DECISION FLAGGED FOR REVIEW: move the echart and map out of the shared `components/engines/` folder
into `components/genui-echart/` and `components/genui-map/`, versus keeping them flat - the
component skill puts `theme.ts`, the README and the spec per component; `engines/` hosts seven
components and cannot own one component's artifacts.

DECISION FLAGGED FOR REVIEW: `theme.ts` holds class-name slots (3 echart, 11 map) whose values are
the current hooks byte for byte, and colours stay in the token-based `.scss` compiled with
`_genui-palette.scss`, versus Tailwind utility slots with renamed `dcf-genui-*` hooks - the entry's
published styling system is design-system token SCSS (the entry README and the delivered
`genui-visual` define it), the component specs and the story plays select the current hooks, and
POLICY's palette-only rule is enforced as zero off-palette hex through the token chain. For the
map, a new slot `canvas` keeps the existing `genui-map__canvas` hook while the root slot handles
`elementClass`; no existing hook changes name or target element.

DECISION FLAGGED FOR REVIEW: restore the echart `title` and `height` computeds over `node`, versus
leaving the baseline template broken - the template already calls both (lines 58, 64, 66) and the
`GenuiEChart` type declares `title` and `height` (`types.ts:1610-1619`); without them the extracted
template throws on render and the theme-slot spec cannot mount the component. They are the
intended public members, not a new API.

DECISION FLAGGED FOR REVIEW: `GenuiEchartComponent.themeColors` resolves its three colors through
computed-style token chains ending in `--dcf-color-*` (primary `--dsl-g-font` → `--dsw-alias-label-primary`
→ `--decaf-text-color` → `--dcf-color-gray-9`; secondary `--dsl-g-font-meta` → `--dsl-g-font-data`
→ `--dsw-alias-label-secondary` → `--decaf-muted-color` → `--dcf-color-gray-6`; border
`--dsl-g-border-strong` → `--dsl-g-border` → `--decaf-border-color` → `--dcf-color-gray-3`), with
palette token expressions when `defaultView` is absent, versus keeping the `#1f2430`/`#4b5563`/
`#d9dee8` fallbacks - the palette-only rule bans those literals and ECharts needs a resolved color
string, so reading the computed token value preserves host overrides without a CSS `var()` in the
canvas option.

DECISION FLAGGED FOR REVIEW: the map stylesheet maps the four off-palette literals to existing
palette tokens ending in `--dcf-color-gray-1` (surface), `--dcf-color-secondary` (route, marker and
selected outline), `--dcf-color-warning` (selected marker) and `--dcf-color-gray-6` (note),
versus keeping the literals or inventing a new token - the palette already has these tokens, the
selected marker keeps a distinct warning colour, and the `_genui-palette.scss` dark vocabulary
takes over in dark mode.

DECISION FLAGGED FOR REVIEW: the existing `genui-echart.stories.ts` is kept and strengthened with
a `Default` play asserting the title figcaption and chart host, versus writing a new story file -
row 111 already has a story naming the class and closing with `Dark mode`, the roadmap records no
story gap, and the play proves the restored `title`/`height` template render; the 3-test story
spec pins it. The map story already has its `Default` play and stays unchanged.

DECISION FLAGGED FOR REVIEW: neither component is added to `src/gen-ui/genui.module.ts`, versus
adding both alongside the module's renderers - neither is in `GenuiModule` today, the entry export
and `GenuiNodeComponent` import are their consumers, and adding new NgModule exports is an
unrequested public API change.

DECISION FLAGGED FOR REVIEW: this spec runs after
`entry-component-contract-port-genui-gantt-schedule` (rows 102-103) and
`entry-component-contract-port-genui-social-diagram` (rows 104 and 110) at the shared wiring files
and entry README, versus running concurrently - all three edit the same files and move classes out
of shared folders; sequencing keeps the typecheck green. No neighbour gate relaxation was needed:
no gate pins row 111, row 112, the classes, the tags or the old paths.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and read
`Components/Gen UI/Echart` and `Components/Gen UI/Map` in light and dark: the echart `Default`
renders the `Monthly sessions` title above the bar chart host, `Presets` shows the 14 preset
galleries, `Options` renders the authored raw option, `Error` shows the localized failure message,
`Dispose` removes the chart, and `Dark mode` enters dark with the in-canvas toggle; the map
`Default` selects the first list location and shows the selected marker/item state, `Selection`
shows the pre-selected Porto marker, `Empty` shows the localized empty state, and `Dark mode`
enters dark with the in-canvas toggle. It passes when the scoped spec runs are green and the
contract gate exits 0 in both modes; the visual check is recorded as prose only, with no PNG
(`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`, 2026-12-16).

## Already there

Partially - both components exist with their behavior and public surface; the echart already has a
4-test spec (theme precedence and patch), and both stories and 3-test story specs exist with the
closing `Dark mode`; the map already has its offline SVG projection and state selection. The
contract artifacts are missing: no `theme.ts`, no folder READMEs, no map component spec, inline
templates and styles in both classes, no `@Dynamic()`, no `IDecafComponent`, no dark toggle, no
palette-only colour conversion, no echart `Default` play and no echart `title`/`height` members.

## Baseline gates

Measured in a detached worktree at HEAD `0e89d536` (the shared checkout carried uncommitted
workdocs edits from other planners and a modified `src/harness-ui/README.md`; the worktree is a
clean HEAD checkout with the checkout's `node_modules` linked):

- Scoped lib unit:
  `npm run test:fast -- --include='**/genui-echart*.spec.ts' --include='**/genui-map*.spec.ts' --include='**/genui-palette.spec.ts'`
  → 4 files, 21 tests passed (2.84 s): echart component 4, echart story 3, map story 3, palette 11.
- `rtk proxy npm run lint` → `All files pass linting.`, exit 0.
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
  → `TypeScript: No errors found`, exit 0.
- Parent roadmap gate at the detached baseline:
  `check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`, exit 0.
  Shared tree before this assignment:
  `check-roadmap: 173 rows, 48 ported, 54 pending, 3 done, 31 in spec, 37 excluded`, exit 0; after
  the rows 111-112 assignment: `52 pending`, `33 in spec`.
- New contract gate: green in default mode (`rows 111 and 112 assigned to this spec`); red in
  `--contract` mode before implementation by design (flat files still present, no folders, no
  theme/README/map spec/wiring/entry-README updates).
- Neighbour gate scan: no `check-*.mjs` pins row 111, row 112, both classes, both tags or the old
  `engines/genui-echart`/`engines/genui-map` paths; no relaxation applied.
- Commands and outputs: `evidence/index.md`.

## Complexity

**6/10** — two presentation-only renderers (368 and 186 class lines) move into per-component
folders and are rebuilt on 3 + 11 theme slots with a palette-only conversion of the echart's three
hex fallbacks and the map's four off-palette hex values, restore the echart's missing `title`/
`height` members, gain `IDecafComponent`/`@Dynamic()`/dark-mode wiring, two READMEs, a new map
component spec (theme, contract surface, palette, projection/limits/selection and dark proofs), an
echart spec extension and a `Default` story play, while keeping every public member, behavior and
hook intact; three wiring files sequence the slices; no route, persistence or public symbol change.

## Tokens

- planner: not available (the harness exposes no token counter for this run)
- implementer: not available (the harness exposes no token counter for this run)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None blocking — the pairing, the sequential slices, the folder moves, the theme shapes, the echart
member restore, the palette conversions, the story strengthening and the module decision are
flagged above for the owner and do not stop the deliverable.

## Implementation (implementer report)

Implementer run, 2026-12-16, branch `newForAngularMigrations`. Three slices, one commit each:
S1 `d5308ec` (echart), S2 `20825b7` (map), S3 (entry README, evidence, this report).

### What was built

**S1 — echart.** `GenuiEchartComponent` moved from `components/engines/` into
`src/gen-ui/components/genui-echart/` with `genui-echart.component.ts`, `.html` (extracted
template), `.scss` (extracted styles, `@use "../genui-palette"` + `dark-palette` first), `theme.ts`
(`IGenuiEchartTheme`, `genuiEchartTheme` with the 3 hooks byte for byte), the extended spec and the
folder README. The class gained `@Dynamic()`, the `IDecafComponent` surface (`className`, `uid`
`dcf-genui-echart-<generated>`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), the
media-service dark toggle inside `untracked`, and the restored public `title`/`height` computeds
over `node`. `themeColors` now resolves each channel through its computed-style token chain
(`--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*`) and returns the palette token
expression when nothing resolves or there is no view; the three hex fallbacks are gone. The four
existing behavior tests are kept, plus new DOM proofs for title/height, the failure/empty slot,
the theme slots, the three token chains and the contract surface/dark reaction. The echart story
keeps its six exports and gains the `Default` play (title figcaption + `role="img"` host), pinned
by the 3-test story spec. Wiring (`index.ts`, `genui-node.component.ts`, `genui-palette.spec.ts`)
points at the folder.

**S2 — map.** `GenuiMapComponent` moved into `src/gen-ui/components/genui-map/` with the same six
artifacts. The stylesheet replaces `#eef2f8`/`#3b5bdb`/`#e8590c`/`#6b7280` with the token chain
ending in `--dcf-color-gray-1` (surface), `--dcf-color-secondary` (route, marker, selected
outline), `--dcf-color-warning` (selected marker) and `--dcf-color-gray-6` (note), and starts with
the palette `@use`/`@include`. `theme.ts` holds the 11 slots byte for byte; the template binds
every slot, the marker and list-button state classes flip with `selected()`. The new
`genui-map.component.spec.ts` (8 tests) proves the title/canvas/list/note render, coordinate
projection, the `GENUI_LIMITS` clamps, selection from state and by click, the empty state, every
slot through the DOM, the moved stylesheet's mixin/tokens/no-literals, the contract surface and the
dark reaction. The map story and its 3-test spec are unchanged. Wiring updated for the map.

**S3 — entry README, evidence, report.** `src/gen-ui/README.md` names `GenuiEchartComponent`
(`components/genui-echart/`) and `GenuiMapComponent` (`components/genui-map/`) additively in the
heavy-engines section, keeping every existing statement. The evidence index records every gate
command with its real output. `roadmap.md`/`inventory.tsv` were not edited (rows 111/112 were
already assigned by the planner; a reconciliation batch is the orchestrator's).

### Deviations from the plan

- `GenuiEchartComponent` injects its host `ElementRef` as `hostRef`, not `host` like the
  `genui-visual`/`genui-gantt` analog: `host` is already the public `viewChild` the baseline
  exposes and AC 3 keeps it.
- The map binds its base slot and its selected state through ONE `[ngClass]` expression per element
  (marker group, list button) instead of two class bindings, per the component skill's
  "never two full-string class bindings on one element" rule. Rendered classes are identical.
- The map component's class JSDoc names the token chain (including `--dcf-color-*`); the map's
  colors themselves stay in the stylesheet, as the theme rule requires. The contract gate carries
  a documentation needle for that token family in the component file.
- The palette spec runs 14 tests at delivery (12 table cases + 2 static) instead of the 13 the
  planning gate index expected, because the in-flight rows 102-104/110 landed their component
  rows in that table before this slice. No code or proof changed because of it.

### Flagged decisions raised by this run

DECISION FLAGGED FOR REVIEW: echart `title`/`height` computeds restored over `node` (planner
flagged, implemented as planned) — the baseline template called both while the class defined
neither; without them the extracted template throws on render. Verified by the render spec and the
`Default` story play.

DECISION FLAGGED FOR REVIEW: `hostRef` naming for the echart's injected `ElementRef` (analog uses
`host`) versus renaming the public `host` viewChild — AC 3 keeps the public member, so the
injection needed a distinct name; behaviour is identical.

DECISION FLAGGED FOR REVIEW: map marker/list state classes merged through `[ngClass]` (one class
binding per element) versus stacking `[class]` + `[class.x]` bindings — the component skill bans
two full-string class bindings on one element; the rendered hooks are byte for byte the same.

### Live scenario (prose only, no PNG — `POLICY.md` 2026-12-16)

Reused the running Storybook dev server on port 6006 (this checkout). Echart `Default`: the
`Monthly sessions` figcaption above a `role="img"` host at 220 px with one ECharts canvas and no
failure paragraph. Echart `Dark mode`: enters dark (html and component host carry
`dcf-palette-dark`), canvas renders, and the host's `--decaf-text-color` resolves to the dark
palette token the `themeColors` chain reads. Map `Default`: title, three markers, one route, a
three-button location list, the offline note, the `0 0 100 60` viewBox, `aria-label`s on canvas and
list, and a selected item from the story play. Map `Dark mode`: enters dark; the surface resolves
the dark `--dcf-color-gray-1` token and the marker fill the dark accent. The shared Storybook tab
was contended with another session during the map `Empty` walk, so that state is reported from the
spec proof and the existing story args rather than from a contested tab; echart `Error`/`Dispose`
are pinned by their story decorators/plays and the specs. `not visually verified` applies only to
those two states on a live canvas.

Quality checklist: decoration — not applicable (existing renderers, no new visual states);
states — echart failed/title/chart and map empty/selection/dark verified through specs, four of
them also walked live; accessibility — `role="img"` + `aria-label` on both hosts (echart host and
map SVG), list `aria-label`, marker `<title>` labels, localized empty/failure text, focus outline
kept on list buttons; contrast through the palette tokens.

### Gates at delivery

Heavy gates at S2 `20825b7`; the S3 delta is documentation only, so they were not re-run. Contract
gates after the README edit.

| Gate | Result |
| --- | --- |
| `npm run test:fast -- --include='**/genui-echart*.spec.ts' --include='**/genui-map*.spec.ts' --include='**/genui-palette.spec.ts'` | 5 files, 39 tests passed (echart component 11, map component 8, echart story 3, map story 3, palette 14) |
| `rtk proxy npm run lint` | `All files pass linting.` |
| `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`; exit 0 |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`; exit 0 |
| `node .../check-genui-echart-map-contract.mjs` | `rows 111 and 112 assigned to this spec`; exit 0 |
| `node .../check-genui-echart-map-contract.mjs --contract` | `rows 111 and 112 assigned to this spec, contract green`; exit 0 |
| `node .../check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`; exit 0 |

### Changed files

- `src/gen-ui/components/genui-echart/genui-echart.component.{ts,html,scss,spec.ts}`, `theme.ts`, `README.md` (new folder; the flat `components/engines/genui-echart.component.{ts,spec.ts}` removed)
- `src/gen-ui/components/genui-map/genui-map.component.{ts,html,scss,spec.ts}`, `theme.ts`, `README.md` (new folder; the flat `components/engines/genui-map.component.ts` removed)
- `src/gen-ui/index.ts`, `src/gen-ui/components/genui-node/genui-node.component.ts`, `src/gen-ui/components/genui-palette.spec.ts` (wiring)
- `src/stories/gen-ui/genui-echart.stories.ts`, `src/stories/gen-ui/genui-echart.stories.spec.ts`
- `src/gen-ui/README.md`
- `workdocs/ai/specs/features/entry-component-contract-port-genui-echart-map/{REPORT.md,evidence/index.md}`

No `src/lib` relative imports, no `ChangeDetectionStrategy`, no screenshots, no `src/gen-ui/genui.module.ts` change, no `roadmap.md`/`inventory.tsv` edit.
