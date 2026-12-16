# REPORT — entry component contract port, gen-ui scene3d and svg

**Base commit:** `7c13febf4b21bcee0e26b14e8c65cab4f5fcbe94` (branch `newForAngularMigrations`, 2026-12-16; the shared checkout carried uncommitted harness-ui move work, other planners' workdocs edits and in-flight gen-ui spec folders, so the baseline gates were measured in a detached worktree at this commit)

## Cross-reference and owner instruction

This is the next spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/entry-component-contract-port/` (rows 1-2),
`workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/` (row 3), the delivered
in-tree slice `entry-component-contract-port-recovery-card-genui-visual/` (the gen-ui precedent)
and the in-flight `entry-component-contract-port-genui-gantt-schedule/` (rows 102-103),
`entry-component-contract-port-genui-social-diagram/` (rows 104 and 110),
`entry-component-contract-port-genui-echart-map/` (rows 111-112) and
`entry-component-contract-port-genui-mermaid-plot/` (rows 113-114). This spec takes rows 115
(`GenuiScene3dComponent`) and 116 (`GenuiSvgComponent`), the next two `pending` gen-ui rows in
roadmap order; rows 105-109 belong to the `agent` entry and are out of scope.

Owner instruction, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

The shared roadmap rows 115 and 116 are set to
`in spec entry-component-contract-port-genui-scene3d-svg` in `roadmap.md` (status and spec column)
and in `evidence/inventory.tsv` (status column; the parent gate compares the two files, so both
move together). Row 101 stays `excluded`; rows 102-114 keep their own assignments and row 117 stays
outside this spec.

**Shared-file sequencing.** This spec runs **after** the in-flight
`entry-component-contract-port-genui-gantt-schedule/` (rows 102-103),
`entry-component-contract-port-genui-social-diagram/` (rows 104 and 110),
`entry-component-contract-port-genui-echart-map/` (rows 111-112) and
`entry-component-contract-port-genui-mermaid-plot/` (rows 113-114) land at
`src/gen-ui/index.ts`, `src/gen-ui/components/genui-node/genui-node.component.ts`,
`src/gen-ui/components/genui-palette.spec.ts` and `src/gen-ui/README.md`: all five specs edit those
files on their own lines, and the in-flight specs move classes out of `components/renderers/` and
`components/engines/`. `src/gen-ui/genui.module.ts` is edited only by the in-flight gantt/schedule
and social-post moves; this spec does not touch it (neither scene3d nor svg is in `GenuiModule`).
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

## Trace

- Scene3d current state: `src/gen-ui/components/engines/genui-scene3d.component.ts` (168 lines;
  imports 1-5; `ThreeApi` 7-47; class JSDoc 49-55; `@Component` 56-82 with selector 57, inline
  template 58-67 and inline styles 68-80; class 83; injected `assets` 84 and `i18n` 85; `node` 88;
  `host` 90; `failed` 92; `failureText` 94; renderer field 96; callable `title` 98; effect 100-107;
  `scaleTuple` 109-112; `render` 114-162 with the lazy load at 116, background 121-123, camera
  124-126, renderer 127-130, ambient 131, directional light 132-134, mesh slice 135, geometry map
  137-146, material 147, defaults 149-154, single render 157 and failure state 158-161;
  `ngOnDestroy` 164-167). No component spec, no theme, no README, no html/scss, no `@Dynamic()`,
  no `IDecafComponent`.
- Svg current state: `src/gen-ui/components/engines/genui-svg.component.ts` (63 lines; imports 1-4;
  class JSDoc 6-13; `@Component` 14-41 with selector 15, inline template 16-27 and inline styles
  28-39; class 42; injected `sanitizer` 43 and `i18n` 44; `code` 47; `title` 49; `height` 51;
  `fallback` 54; `html` computed 58-62). No component spec, no theme, no README, no html/scss, no
  `@Dynamic()`, no `IDecafComponent`.
- Consumers and wiring: `src/gen-ui/index.ts:40` (svg) and `:46` (scene3d);
  `src/gen-ui/components/genui-node/genui-node.component.ts:14`/`:54` (scene3d) and
  `:15`/`:55` (svg), tags rendered at `genui-node.component.html:751` (svg) and `:771` (scene3d);
  `src/gen-ui/components/genui-palette.spec.ts` imports 6-14 and table 36-46 list neither
  component; `src/gen-ui/genui.module.ts:12-22` lists neither component.
- Stories: `src/stories/gen-ui/genui-scene3d.stories.ts` (250 lines; JSDoc 16-19; meta 167-181,
  title `Components/Gen UI/Scene 3D` at 168; `Default` 182 with no play; `MinimalScene` 184;
  `Error` 194; `Dispose` 203 with play 222; `DarkMode` 232-250) plus its 3-test story spec
  (49 lines); `src/stories/gen-ui/genui-svg.stories.ts` (130 lines; JSDoc 9-11; meta 40-57, title
  `Components/Gen UI/Svg` at 41; `Default` 59 with no play; `Sanitized` 61 with play 67;
  `NoTitle` 80; `Empty` 88; `InvalidMarkup` 96; `Malformed` 104; `DarkMode` 112-130) plus its
  3-test story spec (48 lines).
- Entry README: `src/gen-ui/README.md` theming 99-115; security boundaries 145-157 (the SVG
  allowlist sentence at 147-149); heavy engines 159-164 (`three` at 161, inline `svg` at 163); it
  names neither class nor folder.
- Logic that must not move: `src/gen-ui/sanitize.ts:179-189` (`sanitizeSvg`) with the element and
  attribute allowlists at 55-145; `src/gen-ui/genui-asset-loader.service.ts:52-62` (`load`);
  `src/gen-ui/limits.ts:107` (`maxMeshes` 5); `src/gen-ui/types.ts:1304-1309` (`GenuiSvg`),
  `:1353-1360` (`GenuiMesh`), `:1372-1378` (`GenuiScene3D`);
  `src/gen-ui/i18n/genui-i18n.ts:36`/`:155` (`image.failed`), `:50`/`:169` (`scene3d.failed`),
  `:51`/`:170` (`scene3d.loading`, unused today); all stay unchanged.
- Neither component declares a change-detection strategy; per `POLICY.md` none is added.

## Data shape

Two presentation-only renderers. Scene3d reads a validated `GenuiScene3D` node (`title`, `meshes`,
`ambient`, `background`), lazily loads Three through `GenuiAssetLoaderService`, builds a scene with
one ambient and one directional light, a fixed-perspective camera, up to `GENUI_LIMITS.maxMeshes`
meshes whose geometry comes from the five shape branches and whose position/rotation/scale use the
existing defaults, renders one frame and replaces the host children with the renderer canvas;
failure sets `failed` and the template swaps to the localized paragraph; destroy disposes the
renderer. Svg reads a raw markup string, runs it through the allowlist `sanitizeSvg`, and publishes
the cleaned markup as trusted `SafeHtml` only when non-empty; empty or rejected markup renders the
localized `image.failed` fallback. Nothing is persisted, fetched as data or seeded, so the data
shape does not change; only the storage locations (folders), the styling source (palette-only token
SCSS plus `theme.ts` class slots) and the registration metadata do.

## Throughput

- Blocking first steps: none in this spec's own files. The in-flight rows 102-114 must land before
  S1's three wiring files and S3's README edit; no file is shared with the in-flight harness-ui
  rows.
- Independent workstreams: none inside this spec - S1 then S2, then S3; the product folders and
  stories are disjoint, but the three wiring files sequence the two component slices.
- Shared mutable state: `src/gen-ui/index.ts`,
  `src/gen-ui/components/genui-node/genui-node.component.ts`,
  `src/gen-ui/components/genui-palette.spec.ts` (S1/S2, sequenced) and `src/gen-ui/README.md`
  (S3); across specs, the in-flight gen-ui specs own edits on other lines of the same four files
  (and `genui.module.ts` for gantt/schedule/social-post) and run first.
- Smallest safe decomposition: one implementer running the three slices in order (two renderers,
  231 class lines together, 3 + 3 theme slots, one contract shape).

## Hypotheses

None - this is the feature playbook; the two components exist and their contract gaps are audited
in the roadmap, so there is no failure hypothesis to test. Three code facts were confirmed by
reading the source: the scene3d `title` is a plain callable arrow function, not a computed, and its
public `host` viewChild must not be replaced by the `ElementRef` the dark toggle needs; the scene3d
material (`0x6c8cff`) and light (`0xffffff`) colors are numeric Three engine data rather than CSS
literals, so the off-palette audit records none for the row; and the svg `figcaption` carries no
class hook today, so no `title` slot is invented.

## Decision

One shape is settled by the program contract and the gen-ui precedent: move each component into a
per-component folder under `src/gen-ui/components/`, take its class hooks from `theme.ts` slots
(current hook names byte for byte), make the stylesheet palette-only and keep the
`_genui-palette.scss` dark mixin, add `IDecafComponent` + `@Dynamic()` + the media-service dark
toggle, keep every behavior, public member, hook and i18n key, write both READMEs and strengthen
the stories with a `Default` play. The proposals step is skipped because there is no second valid
implementation shape.

DECISION FLAGGED FOR REVIEW: two components in one spec with sequential slices, versus two
separate specs - rows 115 and 116 are the next two `pending` gen-ui rows, both far below the
1144-line solo benchmark (168 and 63 class lines), and they share only the three wiring files and
the entry README; separate specs would re-plan the same wiring twice while still sequencing at it.

DECISION FLAGGED FOR REVIEW: move the scene3d and svg out of the shared `components/engines/`
folder into `components/genui-scene3d/` and `components/genui-svg/`, versus keeping them flat -
the component skill puts `theme.ts`, the README and the spec per component; `engines/` hosts
several components and cannot own one component's artifacts.

DECISION FLAGGED FOR REVIEW: `theme.ts` holds class-name slots whose values are the current hooks
byte for byte - 3 for the scene3d (`root` `genui-scene`, `title` `genui-scene__title`, `empty`
`genui-empty`) and 3 for the svg (`root` `genui-svg`, `frame` `genui-svg__frame`, `empty`
`genui-empty`); colours stay outside `theme.ts`. The svg `figcaption` has no class today and stays
unclassed, versus inventing a `genui-svg__title` hook nobody selects.

DECISION FLAGGED FOR REVIEW: the scene3d keeps its public `host` viewChild and its callable
`title` reader, and the media-service dark toggle uses a separate injected host `ElementRef`,
versus reusing `host` or converting `title` to a computed - either would change the public
contract the template and consumers already use.

DECISION FLAGGED FOR REVIEW: the scene3d numeric Three colors (`0xffffff` lights, `0x6c8cff`
material) stay engine data and are not converted to palette token expressions or CSS variables,
versus replacing them with `--dcf-color-*` reads - they are not CSS literals, the roadmap records
no off-palette hex for this row, and changing the material color would alter the rendered 3D look
without an owner request.

DECISION FLAGGED FOR REVIEW: the scene3d keeps the literal `'3D scene'` aria-label fallback;
only the failure text resolves `scene3d.failed` and the svg fallback resolves `image.failed`, and
no i18n key is added - there is no key for that aria label today, and the program forbids inventing
copy or keys.

DECISION FLAGGED FOR REVIEW: the svg security path stays `sanitizeSvg` (allowlist) followed by
`DomSanitizer.bypassSecurityTrustHtml` only on non-empty output, versus routing the markup through
Angular's default sanitizer alone - the current allowlist is the security boundary, and the port
must preserve it rather than widen it; rejected markup renders the localized fallback.

DECISION FLAGGED FOR REVIEW: the existing story files are kept and strengthened with a `Default`
play each, versus writing new story files - both rows already have per-component stories naming the
class and closing with `Dark mode`, the roadmap records no story gap, and the plays prove the
external-template render; the 3-test story specs pin them.

DECISION FLAGGED FOR REVIEW: neither component is added to `src/gen-ui/genui.module.ts`, versus
adding both alongside the module's renderers - neither is in `GenuiModule` today, the entry export
and `GenuiNodeComponent` import are their consumers, and adding new NgModule exports is an
unrequested public API change.

DECISION FLAGGED FOR REVIEW: this spec runs after `entry-component-contract-port-genui-gantt-schedule`
(rows 102-103), `entry-component-contract-port-genui-social-diagram` (rows 104 and 110),
`entry-component-contract-port-genui-echart-map` (rows 111-112) and
`entry-component-contract-port-genui-mermaid-plot` (rows 113-114) at the shared wiring files and
entry README, versus running concurrently - all five edit the same files and move classes out of
shared folders; sequencing keeps the typecheck green. No neighbour gate relaxation was needed: the
only match for row 115 is the mermaid-plot gate's list of rows whose status must stay valid and not
be assigned to that spec; our assignment keeps it valid.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and read
`Components/Gen UI/Scene 3D` and `Components/Gen UI/Svg` in light and dark: the scene3d `Default`
renders the `Primitive showcase` figcaption and the stubbed Three canvas in the `.genui-scene` host,
`Minimal scene` renders the default meshes, `Error` shows the localized `scene3d.failed` message and
`Dispose` removes the canvas through the toggle; the svg `Default` renders the sanitized chart SVG
with the `Quarterly revenue` figcaption and a 220 px height, `Sanitized` shows the stripped-down
allowlist output, `No title`, `Empty`, `Invalid markup` and `Malformed` render their states and the
localized `image.failed` fallback, and `Dark mode` enters dark with the in-canvas toggle. It passes
when the scoped spec runs are green and the contract gate exits 0 in both modes; the visual check
is recorded as prose only, with no PNG
(`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`, 2026-12-16).

## Already there

Partially - both components exist with their behavior and public surface, and both stories and
3-test story specs exist with the closing `Dark mode`; the scene3d has its lazy Three load,
geometry branches, renderer disposal and failure state, and the svg has its allowlist sanitizer,
trusted-SVG bypass order and localized fallback. The contract artifacts are missing: no `theme.ts`,
no folder READMEs, no component specs, inline templates and styles in both classes, no
`@Dynamic()`, no `IDecafComponent`, no dark toggle, and no `Default` play in either story.

## Baseline gates

Measured in a detached worktree at HEAD `7c13febf` (the shared checkout carried uncommitted
harness-ui work, other planners' workdocs edits and in-flight gen-ui spec folders; the worktree is
a clean HEAD checkout with the checkout's `node_modules` linked):

- Scoped lib unit:
  `npm run test:fast -- --include='**/genui-scene3d*.spec.ts' --include='**/genui-svg*.spec.ts' --include='**/genui-palette.spec.ts'`
  → 3 files, 17 tests passed (scene3d story 3, svg story 3, palette 11; run duration 2.99 s after
  the 22.39 s build). No component spec for either component exists yet.
- `rtk proxy npm run lint` → `All files pass linting.`, exit 0.
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
  → exit 0, no diagnostics.
- Parent roadmap gate at the detached baseline:
  `check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`, exit 0.
  Shared tree before this assignment:
  `check-roadmap: 173 rows, 48 ported, 50 pending, 3 done, 35 in spec, 37 excluded`, exit 0; after
  the rows 115-116 assignment: `48 pending`, `37 in spec`.
- New contract gate: green in default mode (`rows 115 and 116 assigned to this spec`); red in
  `--contract` mode before implementation by design (20 errors: flat files still present, no
  folders, no wiring/palette-spec/entry-README updates).
- Neighbour gate scan: the only match outside the new gate is the in-flight mermaid-plot gate, which
  lists row 115 among the rows whose status must stay valid and not be assigned to that spec; no
  gate pins row 115/116, the classes, the tags or the old `engines/genui-scene3d`/`engines/genui-svg`
  paths; no relaxation applied.
- Plan validator `0 error(s), 0 warning(s)`; checks validator `0 error(s), 0 warning(s)` and its
  Build line green at the detached worktree.
- Commands and outputs: `evidence/index.md`.

## Complexity

**5/10** — two presentation-only renderers (168 and 63 class lines) move into per-component folders
and are rebuilt on 3 + 3 theme slots, gain `IDecafComponent`/`@Dynamic()`/dark-mode wiring, two
READMEs, two new deterministic component specs (stubbed Three load with mesh/geometry/dispose/
failure cases; sanitized SVG with hostile-markup/fallback cases) and two `Default` story plays,
while keeping every public member, behavior, hook and i18n key intact; three wiring files sequence
the slices; no route, persistence, palette conversion or public symbol change.

## Tokens

- planner: not available (the harness exposes no token counter for this run)
- implementer: not available (the harness exposes no token counter for this run)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None blocking — the pairing, the sequential slices, the folder moves, the theme shapes, the scene3d
member preservation and numeric Three colors, the svg figcaption and sanitizer boundary, the story
plays and the module decision are flagged above for the owner and do not stop the deliverable.

## Implementation (implementer report)

Implemented 2026-12-16 in three slices on `newForAngularMigrations`: S1 `b2c146aa` (scene3d),
S2 `8f58802c` (svg), S3 (this README/evidence/report commit). Planner sections above are kept
unchanged, including all 9 flagged decisions.

### What was built

- **S1, `GenuiScene3dComponent`.** Moved from `components/engines/genui-scene3d.component.ts` into
  `components/genui-scene3d/` with `genui-scene3d.component.{ts,html,scss,spec.ts}`, `theme.ts`
  (`IGenuiScene3dTheme`/`genuiScene3dTheme`: `root` `genui-scene`, `title` `genui-scene__title`,
  `empty` `genui-empty`, byte for byte) and `README.md`. The inline template/styles became
  `templateUrl`/`styleUrl`; the stylesheet starts with `@use "../genui-palette";` and
  `@include genui-palette.dark-palette;` and keeps the `.genui-scene` (100% × 280 px) and
  `.genui-scene canvas` (100%/100%/block) rules. The class gained `@Dynamic()`, the full
  `IDecafComponent` surface (`className`, `uid` `dcf-genui-scene3d-<random>`, `locale`,
  `refreshing`, `enableDarkMode`) and a `NgxMediaService` dark-toggle effect inside `untracked`
  using an injected `ElementRef` (the public `host` viewChild is unchanged). Behavior untouched:
  lazy `assets.load('three')`, background `Color`, `PerspectiveCamera(45, w/h, 0.1, 1000)` at z 6,
  `WebGLRenderer({ antialias: true, alpha: true })` sized and canvas-replacing, ambient clamp
  0..2 default 0.8, directional 1.1 at (3, 4, 6), `GENUI_LIMITS.maxMeshes` slice, the five
  geometry branches, default position/rotation/scale, `0x6c8cff` material, one render, the
  localized `scene3d.failed` failure state and `renderer.dispose()` on destroy. New deterministic
  spec (16 tests, stub `GenuiAssetLoaderService`/`NgxMediaService`). Wiring updated at
  `src/gen-ui/index.ts:46`, `genui-node.component.ts:14` and the palette spec import + table.
  Story `Default` play added (figcaption `Primitive showcase` + `.genui-scene canvas`) and pinned
  in the 3-test story spec. Flat file deleted.
- **S2, `GenuiSvgComponent`.** Moved from `components/engines/genui-svg.component.ts` into
  `components/genui-svg/` with the same six artifacts; `theme.ts` slots `root` `genui-svg`,
  `frame` `genui-svg__frame`, `empty` `genui-empty`; the `figcaption` stays unclassed. The
  security boundary is untouched: `html` runs `sanitizeSvg(code)`, returns `null` on `''`, and
  `DomSanitizer.bypassSecurityTrustHtml` runs only on the non-empty cleaned markup;
  `sanitize.ts` and the i18n catalogs were not edited. Class gained `@Dynamic()`, the
  `IDecafComponent` surface (`uid` `dcf-genui-svg-<random>`) and the dark-toggle effect. New
  deterministic spec (13 tests, no network). Wiring updated at `src/gen-ui/index.ts:40`,
  `genui-node.component.ts:15` and the palette spec import + table. Story `Default` play added
  (`.genui-svg__frame svg` + `Quarterly revenue` figcaption) and pinned in the 3-test story spec.
  Flat file deleted; the now-empty `components/engines/` folder is gone.
- **S3.** `src/gen-ui/README.md` updated additively in the theming, security-boundaries and
  heavy-engines sections; roadmap/inventory were left untouched (the planner already assigned
  rows 115/116); no other slice's README text was reworded.

### Reference map (files opened this run)

- Analog: `src/gen-ui/components/genui-visual/genui-visual.component.ts:89` (`@Dynamic()`),
  `:90-96` (`@Component` with `templateUrl`/`styleUrl`, `implements IDecafComponent`), `:98`
  (`theme`), `:103` (`NgxMediaService`), `:111-119` (contract inputs), `:130` (`elementClass`),
  `:160-164` (dark effect in `untracked`); `genui-visual/theme.ts:25`/`:43`;
  `genui-visual.component.scss:1-3`; `genui-visual.component.html:2`/`:4`/`:8`;
  `genui-visual/README.md:6`/`:18`/`:46`/`:61`/`:74`/`:90`.
- Filled sibling: `src/gen-ui/components/genui-mermaid/genui-mermaid.component.ts:68-120` and
  `genui-mermaid.component.spec.ts:13-71` (stub engine + media provider + `vi.waitFor` pattern);
  story play pattern `src/stories/gen-ui/genui-mermaid.stories.ts:61-70`.
- Contracts: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`);
  `src/lib/engine/NgxRenderingEngine.ts:1342-1358` (`components(selector)`);
  `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`);
  `src/lib/services/media/media.service.ts:98`/`:812`; `src/lib/shared/helpers.ts:352`.
- Palette: `src/gen-ui/components/_genui-palette.scss:14-35`; palette contract
  `src/gen-ui/components/genui-palette.spec.ts:26-56`.
- i18n: `src/gen-ui/i18n/genui-i18n.ts` (`scene3d.failed`, `image.failed` in EN and PT).
- Kit primitives: none used — the components keep their native `figure`, `figcaption`, `div`,
  `p` and `canvas` markup as the plan requires; the theme slots and the palette mixin supply the
  styling. No library primitive, wrapper or new stylesheet was introduced.

### Deviations from the plan

None functional. Two implementation notes: the scene3d spec additionally asserts the exact
geometry constructor arguments and explicit transforms (inside criterion 7's scope), and the svg
spec spies `DomSanitizer.bypassSecurityTrustHtml` to prove sanitize-before-bypass (inside
criterion 16's "bypass order" coverage). `failureText`/`fallback` stay plain fields resolved at
construction, exactly as before, so they do not re-localize on a locale change after mount; the
specs set the locale before mount (planner decision: keep behavior identical).

### Flagged decisions raised by the run

DECISION FLAGGED FOR REVIEW: the `pre-commit` lefthook staged its own `graphify-out/` refresh
into the S2 commit, versus keeping the commit to the spec's file list only — the graph job runs
inside the hook and stages `graphify-out/graph.json` and `GRAPH_REPORT.md` by design (repository
`AGENTS.md`), and the hook must not be bypassed; the S1 commit happened to carry no graph diff.
No product file outside the spec's list was staged by hand, and the sibling's staged workdocs
edits were excluded by the pathspec commit.

DECISION FLAGGED FOR REVIEW: the two injected host `ElementRef`s are named `hostElement`
(scene3d) and `host` (svg) — the scene3d name differs from the analog only because the public
`host` viewChild already owns that name; the planner decision that the public `host` must not be
replaced is honoured.

The planner's 9 flagged decisions (two components in one spec, folder moves, theme shapes, the
public `host`/callable `title`, numeric Three colors kept as engine data, the `'3D scene'` aria
fallback, the sanitizer boundary, the story strengthening and the `GenuiModule` exclusion) were
followed as written; no new ambiguity was resolved silently.

### Live-scenario result

Walked in the repository's already-running Storybook dev server (port 6006; no second server
started) with Playwright, light and dark, plus a 390 px viewport, no screenshots (`POLICY.md`,
2026-12-16). Scene 3D: `Default` renders the `Primitive showcase` caption, the matching
`aria-label` and one canvas inside `.genui-scene`; `Minimal scene` renders one canvas with the
`3D scene` aria fallback and no caption; `Error` renders `3D scene could not be rendered` in
`.genui-empty` with no canvas and no host; `Dispose` removes the `ngx-decaf-genui-scene3d` element
through its play; `Dark mode` enters with `dcf-palette-dark` on `<html>` and still renders the
canvas. Svg: `Default` renders the sanitized chart SVG (5 rects) with the unclassed
`Quarterly revenue` figcaption at a 220 px max-height; `Sanitized` strips script, foreignObject,
links, style and event handlers while the circle survives; `No title` renders no figcaption at
160 px; `Empty`, `Invalid markup` and `Malformed` render `Image unavailable` with no figure;
`Dark mode` enters dark and renders the SVG. At 390 px both components render 358 px wide with
`scrollWidth` 390, so no horizontal overflow.

### Contrast probes

No ink was introduced: both stylesheets stay layout-only and every color resolves through the
existing `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` chain with the
`_genui-palette.scss` dark mixin. There is therefore no new foreground/background pair to
measure; the 12 dark `--decaf-*` tokens are proven compiled under `.dcf-palette-dark` by the
palette spec for both components, and the light/dark pairs are the existing palette contract
(unchanged). The scene3d numeric Three colors `0xffffff`/`0x6c8cff` remain engine data, not CSS
ink (planner decision).

### Quality checklist (frontend complement)

- Decoration: verified none added (no new visual state, no ornamental markup).
- States: verified — scene3d rendered/failed, svg figure/fallback, light/dark, 390 px.
- Accessibility: verified — `role="img"` with the `'3D scene'` fallback name, title figcaptions,
  localized failure/fallback text; no interactive control added (the only button is the story's
  native Dispose button).
- Keyboard: no new focusable controls in either component.
- Kit findings worth a ticket: none.

### Changed files

```text
src/gen-ui/components/genui-scene3d/genui-scene3d.component.ts   (new, moved)
src/gen-ui/components/genui-scene3d/genui-scene3d.component.html (new)
src/gen-ui/components/genui-scene3d/genui-scene3d.component.scss (new)
src/gen-ui/components/genui-scene3d/genui-scene3d.component.spec.ts (new)
src/gen-ui/components/genui-scene3d/theme.ts                     (new)
src/gen-ui/components/genui-scene3d/README.md                    (new)
src/gen-ui/components/engines/genui-scene3d.component.ts         (deleted)
src/gen-ui/components/genui-svg/genui-svg.component.ts           (new, moved)
src/gen-ui/components/genui-svg/genui-svg.component.html         (new)
src/gen-ui/components/genui-svg/genui-svg.component.scss         (new)
src/gen-ui/components/genui-svg/genui-svg.component.spec.ts      (new)
src/gen-ui/components/genui-svg/theme.ts                         (new)
src/gen-ui/components/genui-svg/README.md                        (new)
src/gen-ui/components/engines/genui-svg.component.ts             (deleted)
src/gen-ui/index.ts                                              (imports)
src/gen-ui/components/genui-node/genui-node.component.ts         (imports)
src/gen-ui/components/genui-palette.spec.ts                      (imports + table rows)
src/stories/gen-ui/genui-scene3d.stories.ts                      (Default play)
src/stories/gen-ui/genui-scene3d.stories.spec.ts                 (play pinned)
src/stories/gen-ui/genui-svg.stories.ts                          (Default play)
src/stories/gen-ui/genui-svg.stories.spec.ts                     (play pinned)
src/gen-ui/README.md                                             (additive)
workdocs/ai/specs/features/entry-component-contract-port-genui-scene3d-svg/REPORT.md
workdocs/ai/specs/features/entry-component-contract-port-genui-scene3d-svg/evidence/index.md
```

### Gate results at the delivered HEAD

- Scoped lib unit: `Test Files 5 passed (5)`, `Tests 53 passed (53)` (scene3d component 16, svg
  component 13, both story specs 3 + 3, palette 18 with both added components), duration 3.79 s.
- `rtk proxy npm run lint`: `All files pass linting.`, exit 0.
- `npx tsc -p tsconfig.spec.json --noEmit`: `TypeScript: No errors found`, exit 0.
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`: `TypeScript: No errors found`, exit 0.
- Contract state gate: `check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec`,
  exit 0.
- Contract gate: `... , contract green`, exit 0.
- Parent roadmap gate: `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec,
  37 excluded`, exit 0.
