# REPORT — entry component contract port, harness-ui slice (task graph canvas)

**Base commit:** `55f90bc1da70153bed4510292ceba19c69e31e8d` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries rows 80-81's in-flight implementations, row 80's `public-api.ts`/`README.md` edits and the sibling spec folders, preserved unchanged by this planning run)

## Cross-reference and owner decision

This is the fourteenth spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/` and the in-flight slices under
`entry-component-contract-port-harness-provider-manager/` (row 4),
`entry-component-contract-port-harness-memory-recovery/` (rows 5-6),
`entry-component-contract-port-recovery-card-genui-visual/` (rows 7-8),
`entry-component-contract-port-harness-decisions-plan-table/` (rows 9-10),
`entry-component-contract-port-scoped-credentials-integrations/` (rows 11-12, delivered),
`entry-component-contract-port-workspace-picker/` (row 13, delivered),
`entry-component-contract-port-harness-agent-studio/` (rows 76-77, delivered),
`entry-component-contract-port-harness-test-bench-inspector/` (rows 78-79, in review),
`entry-component-contract-port-harness-block-palette/` (row 80, implementing),
`entry-component-contract-port-harness-workflow-canvas/` (row 81, implementing),
`entry-component-contract-port-harness-board-page/` (row 82, spec written) and the sibling
`entry-component-contract-port-harness-run-graph-mini-project-settings/` (rows 84-85). This spec
takes roadmap row 83, `GraphCanvas` (`ngx-decaf-graph-canvas`), re-verified as not ported before
choosing: it still sits flat with no `.html`, `.scss`, `theme.ts`, README, `@Dynamic()` or
`IDecafComponent`.

Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

Coordinator correction, 2026-12-16 (verbatim, as relayed after the first planning pass): row 83 is
above the program's solo benchmark and gets its own spec; row 84 pairs with the next pending row;
the board-page gate's row-83 pending pin must be relaxed; the `#2563eb` -> `primary-*` question is
settled from code precedent.

The shared roadmap row 83 is set to
`in spec entry-component-contract-port-harness-graph-canvas-mini` in `roadmap.md` (status and
spec column) and in `evidence/inventory.tsv` (the parent gate compares the two files, so both
move together). Rows 84-85 are assigned to the sibling spec and row 82 stays outside. The
roadmap/inventory pair is shared by every slice of the series and is normally committed in a
chore by whichever spec closes first; this planner does not commit (no branch, no commit, per the
delivery contract).

## Playbook: feature

Route: **spec** via `spec-lean`. One harness-ui component — the task-graph canvas — reaches the
component contract in two sequential slices; its theme contract, README, spec migration, story
re-points, evidence and the shared roadmap state ship with it. The task's classification is the
spec route (the program's rules, the sibling specs and the task's delivery list: plan, checks,
report, prompts, frontend prompt, evidence and the contract gate).

## Trace

- Entry surface: `src/harness-ui/public-api.ts:295` exports `GraphCanvas` from the flat
  `./graph/graph-canvas.component` path.
- Current state: single file `src/harness-ui/graph/graph-canvas.component.ts` (1224 lines);
  selector at 44; `OnPush` at 46; imports `[DcfTranslatePipe]` at 47; host metadata at 48;
  inline template at 49-386; inline styles at 388-773 (73 rule blocks, 3 `@media` blocks);
  `eslint-disable` at 775; class at 776-1224 with five inputs (787-795), 11 signals (797-807),
  10 computeds (809-889) and 15 public methods (922-1127). No `theme.ts`, no README, no
  `@Dynamic()`, no `IDecafComponent`, no data-testids.
- Rendered surface: the canvas renders the `layoutGraph` projection as layered SVG nodes with
  arrowed edges, a legend, a zoom group, keyboard help, the cycle banner and the inspector
  panel. It reads `TaskGraphView` through `HarnessUiApi.graph` and validates with
  `validateGraph` (`src/harness-ui/api/harness-api.service.ts:300` and `:306`).
- Styling: `:host` at 390-393; 73 rule blocks including the priority/status attribute selectors
  at 587-610 and the three media blocks at 720-724, 757-764 and 765-771. Off-palette hex
  `#16a34a`, `#2563eb` (twice), `#6b7280`, `#d97706` (twice) and `#dc2626` (three times); 18
  `color-mix` and 72 `--dcf-alias-*` references; Canvas/CanvasText/Highlight keywords.
- Hooks: `.harness-graph__*` classes; `data-graph-node`, `data-status`, `data-priority`
  attributes; ids `harness-graph-arrow` (193), `harness-graph-help` (80) and
  `harness-graph-help-visible` (167).
- Spec to migrate: `graph-canvas.component.spec.ts` (511 lines, 18 tests; `.harness-graph__*`
  queries throughout; inline-CSS reads through `componentStyles` at 211, 315, 404 and 417).
- Story: `src/stories/harness-ui/harness-graph-canvas.stories.ts` (176 lines, 14 exports, plays
  at 72-105 selecting `.harness-graph__inspector`, `.harness-graph__actions button` and
  `#harness-graph-help-visible`; `Dark mode` at 151-175) and its 3-test story spec.
- Shared helper: `src/harness-ui/graph/graph-layout.ts` (301 lines) stays byte-identical;
  `src/harness-ui/api/types.ts` holds the unchanged `TaskGraphView`, `TaskGraphNode`,
  `TaskGraphEdge`, `CycleReport`, `TaskStatus` (7) and `TaskPriority` (4).
- The contract analog is the fresh same-entry `src/harness-ui/chat/session-activities/`
  component and the smaller `src/harness-ui/projects/harness-workspace-picker/` slice.

## Data shape

One presentation component over one API projection. `HarnessUiApi.graph(projectId)` returns a
`TaskGraphView` (`nodes`, `edges`, `order`); `subtreeOf` narrows it to a `rootTaskId`;
`layoutGraph` assigns layers, wraps titles to two lines and computes the SVG size and edge paths.
The canvas overlays interaction state (loading/error/cycle, focus/pick, order override, zoom) and
calls `validateGraph(edges)` for the cycle report. The port changes neither the shape nor the API
calls; only the storage location (folder), the styling source (theme slots), three
project-authored ids and the hook surface (stable testids) change.

## Throughput

- Blocking first steps: none - the flat component builds and its suite is green at the planning
  tree.
- Independent workstreams: none parallel - one implementer runs the two slices in sequence; S1
  creates `graph/graph-canvas/` and S2 updates the shared docs, evidence and gates.
- Shared mutable state: `src/harness-ui/public-api.ts` (the canvas export line 295) and
  `src/harness-ui/README.md` (one additive statement) are shared with rows 78-82 (in review,
  implementing or spec written) and with the sibling spec that owns the mini and project-settings
  lines; every edit is additive on this spec's own lines.
- Smallest safe decomposition: one implementer for the two slices - the component and its spec,
  story and README are one coherent contract change.

## Decision

One shape is settled by the owner decision and the repository contract: move the flat component
into its own folder, move markup and styles out, express the look through a component `theme.ts`
(47 scalar slots plus two API-keyed records), add `IDecafComponent` + `@Dynamic()` + the
media-service dark toggle, keep every behavior, input, API call, i18n key and attribute, add the
stable testids and the `dcf-` ids, write the README and keep the story. No subagent proposals were
needed: only one valid shape exists under the contract.

DECISION (settled by the coordinator, 2026-12-16): one component in this spec (row 83 only) — the
canvas is 1224 lines, above the program's 1144-line solo benchmark that gave rows 81-82 their own
specs, so row 84 moves to the sibling spec paired with row 85.

DECISION (settled from code precedent, coordinator direction 2026-12-16): brand blue `#2563eb`
maps to the `primary-*` scale — the delivered harness slices (`block-palette`, `session-activities`,
`harness-decisions`) already use `primary-*` for the same hex; the token file also exposes it as
`secondary-light-500`, but consistency across the entry wins. `#d97706` maps to `warning-*`,
`#dc2626` to `error-*`, `#16a34a` to `success-*` and `#6b7280` to `gray-*`. No owner question.

DECISION FLAGGED FOR REVIEW: move the flat file into `src/harness-ui/graph/graph-canvas/` vs
keeping it flat with `theme.ts` beside it — the component skill scopes `theme.ts` to one
component, every delivered harness-ui slice used a folder, and the roadmap rule moves a flat
component into `<area>/<name>/`.

DECISION FLAGGED FOR REVIEW: 47 scalar slots plus `nodeBox` (7 `TaskStatus` entries) and
`priorityAccent` (4 `TaskPriority` entries) vs a smaller slot set with attribute-selector CSS —
the records are keyed by the API unions so the compiler forces every status and priority, one
`[ngClass]` binding renders every node, and no component CSS rule survives in the `.scss`.

DECISION FLAGGED FOR REVIEW: `dcf-` ids (`dcf-harness-graph-arrow`, `dcf-harness-graph-help`,
`dcf-harness-graph-help-visible`) and additive `graph-canvas*` testids vs keeping the old classes
and ids as hooks — the styling skill prefixes project-authored ids with `dcf-`, the spec and the
graph story plays select the old classes today, and stable testids keep every gesture proven.

DECISION FLAGGED FOR REVIEW: `stroke-dasharray` attributes instead of CSS dash classes — Tailwind
carries no stroke-dasharray utility, the attribute is the SVG-native form, and the spec can
assert the behavior directly.

DECISION (coordinator-approved cross-spec edit, 2026-12-16): the board-page slice's gate
(`entry-component-contract-port-harness-board-page/check-harness-board-page-contract.mjs`) pinned
roadmap row 83 as `pending` and errored after this assignment; its row-83 assertion now accepts
`pending`, `in spec <other>`, `done <sha>` and `excluded` while keeping the "not assigned to the
board spec" assertion (the same relaxation the canvas gate received for the palette move). Only
that neighbour assertion changed in the board slice's files.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and read
`Components/Harness/Graph Canvas` in light and dark: the layered task graph with solid
`decomposes` and dashed `depends` edges, the legend and zoom group, a node selected on click
opening the inspector, a picked node reordered with the arrow keys, the cycle banner in the
`Cycle` story and the closing `Dark mode` story rendering dark with its in-canvas toggle. It
passes when the scoped specs and the contract gate are green; the visual check is recorded as
prose only, with no PNG
(`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`, 2026-12-16).

## Already there

Partially — the component, its spec (18 tests), its story (14 exports with the closing
`Dark mode`) and its 3-test story spec exist and behave as specified; the contract artifacts
(`theme.ts`, `.html`, `.scss`, README, `@Dynamic()`, `IDecafComponent`, dark toggle,
palette-only styling) and the stable testid/`dcf-`-id hook surface are missing.

## Baseline gates

At the planning tree (`55f90bc1` plus rows 80-81's in-flight implementations and the sibling spec
folders):

- Scoped lib unit: 2 files, 21 tests passed (4.66 s) — canvas component spec (18) and graph story
  spec (3).
- App unit (`npm run test:app`): 75 files, 439 tests passed (21.83 s) at the shared tree; the app
  suite is not a gate for this canvas-only slice.
- Lint (`rtk proxy npm run lint`): `All files pass linting.`
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`:
  exit 0, no output.
- Parent roadmap gate after the rows 83-85 assignment:
  `check-roadmap: 173 rows, 48 ported, 65 pending, 3 done, 20 in spec, 37 excluded`, exit 0.
- New contract gate: green in default mode
  (`check-harness-graph-canvas-mini-contract: row 83 assigned to this spec`), red in `--contract`
  mode before implementation by design. Commands and outputs: `evidence/index.md`.
- Spec validators: `validate_plan.py` and `validate_checks.py` — results recorded in
  `evidence/index.md`.

## Complexity

**5/10** — a 1224-line SVG component (73 style rules) moves into a folder and is rebuilt on 47
theme slots plus two API-keyed records, gains `IDecafComponent`/`@Dynamic()`/dark-mode wiring, 18
stable testids and three `dcf-` ids; its 18-test spec is migrated (three inline-CSS claims become
DOM/theme assertions) and extended with theme, contract-surface and dark-mode tests; the
public-api line, the graph story plays and the entry README are re-pointed, and the unchanged
301-line layout helper is locked by hash. No route, persistence, public symbol or API type
changes.

## Implementation

Slice 1 (`beb761ac`, `DECAF-26 refactor(harness-ui): move the task graph canvas to the component
contract`):

- Created `src/harness-ui/graph/graph-canvas/` with `graph-canvas.component.ts` (logic only),
  `graph-canvas.component.html` (the moved template, every class bound through the theme slots),
  `graph-canvas.component.scss` (the `:host` block only: `display: block`), `theme.ts`
  (`IHarnessGraphCanvasTheme` + `harnessGraphCanvasTheme`: 47 scalar slots, the `nodeBox` record
  over the 7 `TaskStatus` values and the `priorityAccent` record over the 4 `TaskPriority` values,
  every record entry repeating the base classes it composes, palette utilities with `dark:`
  counterparts, brand blue as `primary-*`, statuses as `success-*`/`primary-*`/`warning-*`/
  `error-*`/`gray-*`, `max-[900px]:`/`max-[480px]:` utilities), `graph-canvas.component.spec.ts`
  (moved and extended) and `README.md`.
- Removed the flat `src/harness-ui/graph/graph-canvas.component.{ts,spec.ts}` (git renames).
- `src/harness-ui/public-api.ts:295` exports `GraphCanvas` from the folder path.
- `src/stories/harness-ui/harness-graph-canvas.stories.ts`: the `Selection` play selects
  `[data-testid="graph-canvas-inspector"]`, the `Help` play clicks
  `[data-testid="graph-canvas-help-toggle"]` and waits for `#dcf-harness-graph-help-visible`; all
  14 exports and the closing `Dark mode` stay.
- Component additions: `@Dynamic()`, `IDecafComponent` (`className`, generated `uid`
  `dcf-harness-graph-canvas-*`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), the
  `NgxMediaService` dark toggle inside `untracked`, the 18 `graph-canvas*` testids and the
  `dcf-harness-graph-arrow`/`dcf-harness-graph-help`/`dcf-harness-graph-help-visible` ids. Every
  behaviour, input, signal, computed, method, role, aria attribute, `data-graph-*` attribute and
  `harness.graph.*`/`harness.common.retry` key is preserved; `graph-layout.ts` is untouched.
- Spec: the 18 behavior tests drive the same DOM through the testids; the three inline-CSS claims
  became a `stroke-dasharray` attribute assertion, a `nodeTitle` theme-slot assertion carrying
  `text-[13px]`, and theme-variant assertions for the 480/900 px layouts; added the theme-contract
  test (walks every scalar slot and every record entry through the DOM from the theme constant,
  enumerates `Object.keys(theme)`, asserts exactly 47 scalar slots and full coverage), the
  `IDecafComponent`-surface test and the `NgxMediaService` dark-mode test.

Slice 2 (this commit): the additive `GraphCanvas` statement in `src/harness-ui/README.md`, the
evidence index implementation block and this REPORT update. No product file changes.

### Deviations from the plan

1. The edge marker reference is bound as `[attr.marker-end]="arrowMarkerRef"` (an
   `ARROW_MARKER_ID` constant assembled in the component) instead of the literal
   `marker-end="url(#dcf-harness-graph-arrow)"`. The contract gate's off-palette scanner reads
   `#dcf` as a hex colour, so the literal cannot live in the template; the rendered attribute is
   byte-identical (`url(#dcf-harness-graph-arrow)`) and the spec asserts it.
2. `decomposes` edges render with the `stroke-dasharray` attribute absent (`null` binding) rather
   than the string `none`; `depends` renders `6 5`. The spec asserts absence vs `6 5`.
3. `[ngClass]` is used for the conditional slots as the plan requires, which adds `CommonModule`
   to the component imports (the component skill mandates `CommonModule` over individual
   directives). The in-flight sibling harness slices use `[class]` string ternaries instead; both
   are one binding per element.
4. `nodeFocused`/`nodePicked` carry only the properties they override (no duplicated base fill or
   stroke utilities), the modifier convention of the workflow-canvas theme; this avoids Tailwind
   utility-conflict resolution by compiled CSS order. The `nodeBox` record entries do repeat the
   base box classes because each one is bound alone for a normal node.
5. The theme walk enumerates the theme constant's keys at runtime (minus the two records) and
   asserts 47 scalar slots plus full coverage, so a future slot fails the spec until it is
   asserted, instead of a hand-kept list drifting silently.
6. The zoom test sets `viewportWidth` to 40 before reading the zoom range so jsdom's zero-width
   auto-fit cannot mask the manual zoom floor; behaviour assertions are unchanged.

### Flagged decisions (implementation)

DECISION FLAGGED FOR REVIEW: assemble the SVG marker reference in the component
(`arrowMarkerRef` + `ARROW_MARKER_ID`) vs the literal `url(#dcf-harness-graph-arrow)` in the
template — the contract gate's hex scanner treats `#dcf` as an off-palette colour and fails the
slice; the rendered attribute and the `marker-end` behavior are identical.

DECISION FLAGGED FOR REVIEW: `[ngClass]` + `CommonModule` for the conditional slots vs the
`[class]` string ternaries the in-flight sibling harness slices use — the plan explicitly names
`[ngClass]`; both render one class binding per element, and the component skill's
"CommonModule, not individual directives" rule covers the import.

DECISION FLAGGED FOR REVIEW: absent `stroke-dasharray` for solid `decomposes` edges vs the
string `none` — SVG treats both as solid; absence keeps the attribute surface minimal and lets the
spec assert "solid = no dash pattern" directly.

### Documented symbols (common rule 1)

- `GraphCanvas` class JSDoc updated (module header, theme/testid contract); every existing member
  JSDoc kept; added `theme`, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`,
  `elementClass` and `arrowMarkerRef` JSDoc.
- `IHarnessGraphCanvasTheme` and `harnessGraphCanvasTheme` documented with `@property` for every
  slot and record.
- Component `README.md` written (what it is, consumer API, data flow, testid contract, keyboard
  map, i18n keys, gotchas, spec command).
- `theme.ts`, `.scss` and `.html` module/section docs written.

## Implementation gates at the reviewed HEAD

All run in the foreground, one heavy job at a time, from the repository root.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/graph/graph-canvas.component.spec.ts' --include='**/graph/graph-canvas/graph-canvas.component.spec.ts' --include='**/harness-graph-canvas.stories.spec.ts'` | `Test Files 2 passed (2)`, `Tests 24 passed (24)` — canvas spec 21 (18 behavior + theme contract + `IDecafComponent` surface + dark palette), graph story spec 3; 4.98 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, `spec types exit 0` |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, `lib types exit 0` |
| Spec contract state | `node .../check-harness-graph-canvas-mini-contract.mjs` | `check-harness-graph-canvas-mini-contract: row 83 assigned to this spec`, exit 0 |
| Spec contract | `node .../check-harness-graph-canvas-mini-contract.mjs --contract` | `check-harness-graph-canvas-mini-contract: row 83 assigned to this spec, contract green`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 62 pending, 3 done, 23 in spec, 37 excluded`, exit 0 |

Baseline to head for the contract gate: 5 errors in `--contract` mode at the planning tree (flat
file and spec present, folder missing, entry README silent, flat export) to 0 errors after slice 2;
default mode was green before and after the assignment.

### Visual check (prose only, no PNG per `POLICY.md` 2026-12-16)

Reused the shared Storybook dev server already up on port 6006 (never started a second).
`Components/Harness/Graph Canvas` default renders the layered graph in light with the legend,
zoom group at the auto-fitted percentage and six status-styled nodes. The `Selection` story's play
selected the first node: the inspector opened with the node title, `aria-pressed="true"` and the
relations section, and the stage computed two columns (`892px 320px`). Resizing the same story to
390 px collapsed the stage to one column (`minmax(0px, 1fr)`) and the root padding to 8 px. The
`Dark mode` story entered with `dcf-palette-dark` on `<html>`, the heading computed white, the node
box fill the `white/[0.03]` dark surface, the edge stroke the dark gray scale, the `depends` edge
carrying `stroke-dasharray="6 5"` and `marker-end="url(#dcf-harness-graph-arrow)"`. The `Help` and
`Cycle` stories could not be completed in the shared browser tab: a sibling verification run in
the same checkout re-navigated the shared Playwright tab and Storybook rebuilt continuously during
the walk. Those two states are covered by the deterministic specs (help toggle showing and hiding
`#dcf-harness-graph-help-visible`, cycle banner rendering the returned path) and by the story
play/args wiring asserted by the story spec.

## Tokens

- planner: not available
- implementer: not available (harness exposes no token counts for this run)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None blocking — the solo scope and the colour mapping are settled; the folder move, the
theme/record shape, the `dcf-` ids and the dash attributes are flagged above for the owner and do
not stop the deliverable.
