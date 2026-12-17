# Entry component contract port — harness-ui slice: task graph canvas

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap row 83 of the shared `entry-component-contract-port` inventory, the
`GraphCanvas` (`ngx-decaf-graph-canvas`, added 2026-12-09 in `590cdd72`), the first `pending`
in-scope row in roadmap order after rows 81-82:

- 1224 lines at `src/harness-ui/graph/graph-canvas.component.ts`: selector at 44, `OnPush`
  already declared at 46, imports `[DcfTranslatePipe]` at 47, `host: { class: 'harness-graph' }`
  at 48, inline template at 49-386 (338 lines), inline styles at 388-773 (383 lines, 73 rule
  blocks, 3 `@media` blocks: 900 px, 480 px and reduced motion), the `eslint-disable` comment at
  775 and the class at 776-1224. Five inputs (`projectId` 787, `rootTaskId` 789, `graph` 791,
  `height` 793 defaulting to 420, `autoSelect` 795), no outputs, 11 signals (797-807), 10
  computeds (809-889) and 15 public methods (922-1127) including the keyboard reorder and the
  `HarnessUiApi.validateGraph` cycle call. No `theme.ts`, no component `README.md`, no
  `@Dynamic()`, no `IDecafComponent`, no data-testids; the hooks are the `.harness-graph__*`
  classes, the `data-graph-node`/`data-status`/`data-priority` attributes and three
  project-authored ids (`harness-graph-arrow` 193, `harness-graph-help` 80,
  `harness-graph-help-visible` 167). Off-palette hex `#16a34a`, `#2563eb`, `#6b7280`, `#d97706`
  and `#dc2626` (the inventory gaps list omits `#dc2626`; the code carries it 3 times), 18
  `color-mix` literals, 72 `--dcf-alias-*` references and Canvas/CanvasText/Highlight fallbacks.
- 1224 lines is above the program's solo benchmark (the 1144-line component that made rows
  81-82 take their own specs; coordinator correction 2026-12-16), so this spec is canvas-only.
  Row 84 (`RunGraphMini`, 237 lines) pairs with row 85 (`HarnessProjectSettings`, 631 lines) in
  the sibling spec `entry-component-contract-port-harness-run-graph-mini-project-settings`.
- Its unchanged helper is `src/harness-ui/graph/graph-layout.ts` (301 lines: `subtreeOf`,
  `computeLayers`, `wrapGraphTitle`, `layoutGraph`), shared with the mini and locked
  byte-identical; the contracts are `TaskGraphView`/`CycleReport` in
  `src/harness-ui/api/types.ts`. Its spec (511 lines / 18 tests) passes today, and its story
  (176 lines / 14 exports with the closing `Dark mode`) plus its 3-test story spec are green.

It cannot be themed through the shared class-slot contract, registered through the decaf dynamic
registry, or follow the media service's dark palette like every other contract-compliant
component; and two of its tests read inline CSS from the `.ts` file (`componentStyles` at spec
lines 211, 315, 404 and 417), so the styles cannot move until the tests move with them.

When this ships, the canvas lives in its own folder with the six contract artifacts, its look
comes from `theme.ts` slots with palette-only Tailwind classes in light and dark, it registers
and reacts to the dark palette like the rest of the library, its spec selects stable testids and
proves the theme through the DOM, its story keeps every export with the closing `Dark mode`, and
its README documents the API, behavior rules and gotchas.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in
every harness-ui slice delivered or in flight before this one (`workspaces/harness-file-preview/`,
`chat/harness-rewind-confirm/`, `chat/session-activities/`,
`providers/harness-provider-manager/`, `memory/harness-memory-skills/` +
`recovery/harness-recoverable-group/`, `recovery/harness-recovery-card/` +
`gen-ui/components/genui-visual/`, `chat/harness-decisions/` + `chat/harness-plan-table/`,
`projects/harness-scoped-credentials/` + `projects/harness-scoped-integrations/`,
`projects/harness-workspace-picker/`, `studio/harness-agent-editor/` +
`studio/harness-agent-library/`, `studio/harness-agent-test-bench/`,
`workflow/harness-block-inspector/`, `workflow/harness-block-palette/`,
`workflow/harness-workflow-canvas/` and `board/harness-board-page/`): external template and
styles, `theme.ts` class slots, `IDecafComponent`, `@Dynamic()`, README and the canonical story
with the closing `Dark mode` story. No new abstraction is introduced. The rules that change an
outcome stay in the component class: the layered layout and subtitle (`graph-layout.ts`,
unchanged), the zoom/auto-scale caps, the keyboard reorder and announcement and the cycle call.

1. `GraphCanvas` (exists) renders through `graph-canvas/graph-canvas.component.html` (new),
   which binds the slots of `graph-canvas/theme.ts` (new) and the `elementClass()` root string.
2. `graph-canvas/graph-canvas.component.scss` (new) holds only the current `:host` layout
   (`display: block`; the host text colour moves into the root slot).
3. `src/harness-ui/public-api.ts` (exists) re-exports the class from its folder path; the
   mini's export line (296) stays untouched for the sibling spec.
4. out: the same selector, the same five inputs and defaults, the same `HarnessUiApi.graph`/
   `validateGraph` calls, the same DOM structure, roles, aria attributes, `data-graph-*`
   attributes and `harness.graph.*` translation keys; the additive `graph-canvas*` testids and
   the `dcf-` ids are the new hook surface.

```mermaid
flowchart LR
    A["GraphCanvas (exists)"] --> B["graph-canvas/graph-canvas.component.html (new)"]
    B --> C["graph-canvas/theme.ts (new)"]
    A --> D["graph-canvas/graph-canvas.component.scss (new)"]
    A --> E["graph-layout.ts (exists, unchanged)"]
    F["src/harness-ui/public-api.ts (exists)"] --> A
    G["graph-canvas.stories (exists)"] --> A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - the selector, every input and default, the absence of outputs, every signal/computed/method, the DOM order, roles, aria wiring, `data-graph-*` attributes and `harness.graph.*` keys keep their names, types and behavior; only the file location, the styling source, three project-authored ids and the hook surface change |
| stored data | nothing to migrate - the canvas reads `TaskGraphView` from `HarnessUiApi.graph(projectId)` and validates with `validateGraph(edges)`; it persists nothing |
| readers | `src/harness-ui/public-api.ts` re-exports the class from its folder path; the graph story plays select the new testids and the `dcf-` help id |

Data: none - the canvas renders a `TaskGraphView` projection; the only stored shapes are the API
contracts in `src/harness-ui/api/types.ts`, which do not change.

## Surface

None - nothing is consumed outside: no route, service, fetch or persisted shape is added. The
selector `ngx-decaf-graph-canvas`, the exported class name, the input signature (`projectId`,
`rootTaskId`, `graph`, `height`, `autoSelect`), the absence of outputs and the `harness.graph.*`
keys keep their names and types. The only public-contract detail that moves is the module path of
the class, which the entry re-exports unchanged and every in-repo importer updates in the same
slice; the additive testids are the new hook surface.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts`
pattern, `@Dynamic()`, `IDecafComponent`, the secondary entry and the stable-testid convention
already exist in the repository.

## Slices

Two slices, each independently verifiable and committed separately.

1. **S1 - `GraphCanvas` contract (criteria 1-11).** Move
   `src/harness-ui/graph/graph-canvas.component.{ts,spec.ts}` into
   `src/harness-ui/graph/graph-canvas/`; extract the template and the `:host` block; create
   `theme.ts`; bind every class through the theme and the root through `elementClass()`; delete
   every off-palette hex, `color-mix` literal, `--dcf-alias-*` fallback and Canvas/CanvasText/
   Highlight keyword; add the stable testids and `dcf-` ids; add `@Dynamic()`,
   `IDecafComponent` and the dark-palette effect; update the spec (folder path, testids, theme
   contract, contract surface, dark mode, the three inline-CSS claims) and the graph story
   plays; write the component README; update the `public-api.ts` canvas export line.
   Verification: the scoped lib run and the contract gate.
2. **S2 - entry README, evidence, roadmap, gates (criteria 12-15).** Add the entry README
   statement naming `GraphCanvas`, fill the evidence index with the real gate output, keep the
   shared roadmap row current, update `REPORT.md`, and run every gate.

**Sequence at the shared files.** `src/harness-ui/public-api.ts` (the canvas export line, 295)
and `src/harness-ui/README.md` (one additive statement) are shared with the sibling slices: rows
78-79 (test bench + inspector) are in review, row 80 (block palette) and row 81 (workflow
canvas) are being implemented in this checkout right now, row 82 (board page) has its spec
written, and the sibling spec `entry-component-contract-port-harness-run-graph-mini-project-settings`
owns the mini's export line (296), the project-settings export line (256) and the mini/page
consumers. Every edit here is additive on this spec's own lines - replace only the canvas export
line, add only the canvas name - and never reword, reorder or revert another slice's line. If a
sibling's change is present, it stays. `graph-layout.ts`, `api/types.ts`,
`api/harness-api.service.ts`, `testing/harness-ui-testing.ts` and every sibling product folder
are untouched.

## Criteria

### S1: GraphCanvas (P1)

The task graph canvas reaches the contract layout, styling source and registration contract
without changing its behavior, and its consumers select stable hooks.

**Acceptance Criteria**

1. The system SHALL place `GraphCanvas` in `src/harness-ui/graph/graph-canvas/` with
   `graph-canvas.component.ts`, `graph-canvas.component.html`, `graph-canvas.component.scss`,
   `theme.ts`, `graph-canvas.component.spec.ts` and `README.md`; the flat
   `src/harness-ui/graph/graph-canvas.component.{ts,spec.ts}` SHALL be gone and
   `src/harness-ui/public-api.ts` SHALL export `GraphCanvas` from
   `./graph/graph-canvas/graph-canvas.component`.
2. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
   `template:` or `styles:` property and no `host` metadata; the `.scss` SHALL hold only the
   current `:host` block (`display: block`; the host text colour moves into the root slot) and
   no component class rule, media query or keyframes block.
3. The component SHALL keep its public contract: selector `ngx-decaf-graph-canvas`; the five
   inputs `projectId` (default `null`), `rootTaskId` (default `null`), `graph` (default `null`),
   `height` (default `420`) and `autoSelect` (default `false`); no outputs; the signals `view`,
   `loading`, `error`, `cycle`, `orderOverride`, `focusedId`, `pickedId`, `announcement`,
   `zoom`, `helpOpen` and `viewportWidth`; the computeds `effectiveView`, `layout`,
   `focusedNode`, `pickedNode`, `relations`, `autoScale`, `scale`, `scaledWidth`,
   `scaledHeight` and `zoomLabel`; the public methods `reload`, `load`, `validate`, `zoomIn`,
   `zoomOut`, `resetZoom`, `canZoomIn`, `canZoomOut`, `toggleHelp`, `onViewportKey`,
   `nodeAriaLabel`, `release`, `focusById`, `togglePick` and `onKey`; the kept `OnPush`
   strategy (already declared, never added or removed by this port); the class and member JSDoc
   SHALL stay current, and the 18 existing behavior tests SHALL stay and drive the component
   through the rendered DOM.
4. The `theme.ts` module SHALL expose `IHarnessGraphCanvasTheme` and
   `harnessGraphCanvasTheme` (`as const satisfies`) with the 47 scalar slots `root`, `header`,
   `title`, `actions`, `button`, `buttonGhost`, `srOnly`, `banner`, `toolbar`, `legend`,
   `legendItem`, `legendLine`, `legendLineDashed`, `zoom`, `zoomButton`, `zoomValue`,
   `focusTitle`, `focusLabel`, `help`, `stage`, `stageInspector`, `viewport`, `svg`, `edge`,
   `arrow`, `node`, `nodeAccent`, `nodeFocused`, `nodePicked`, `nodeTitle`, `nodeStatus`,
   `inspector`, `inspectorHead`, `inspectorTitle`, `inspectorClose`, `inspectorMeta`,
   `inspectorMetaTerm`, `inspectorMetaValue`, `inspectorPriorityCritical`, `inspectorGroup`,
   `inspectorGroupTitle`, `inspectorList`, `inspectorListItem`, `inspectorLink`,
   `inspectorState`, `inspectorId` and `state`, plus the `nodeBox` record keyed by
   `TaskStatus` (7 entries) and the `priorityAccent` record keyed by `TaskPriority` (4
   entries); every record entry SHALL repeat the base classes it composes; the component SHALL
   expose `protected readonly theme: IHarnessGraphCanvasTheme = harnessGraphCanvasTheme`; the
   component spec SHALL walk every scalar slot and every record entry through the rendered DOM,
   reading each class string from the theme constant and never hardcoding it.
5. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex
   values (`#16a34a`, `#2563eb`, `#6b7280`, `#d97706` and `#dc2626` included), zero
   `color-mix` literals, zero Canvas, CanvasText, Highlight or ActiveText keywords, zero
   `--dcf-alias-*` fallbacks and zero relative `src/lib` imports; every colour SHALL be a
   Tailwind palette utility with its `dark:` counterpart in the same class string, muted text
   SHALL be `text-gray-500 dark:text-gray-400`, surfaces `bg-white dark:bg-white/[0.03]`,
   borders `border-gray-200 dark:border-gray-700`; the brand blue maps to the `primary-*` scale
   (settled from the delivered harness slices' precedent), status borders use `success-*` for
   `done`, `primary-*` for `in_progress`, `warning-*` for `in_review`, `error-*` for `blocked`,
   the four priority accents use `gray-*`, `primary-*`, `warning-*` and `error-*` in that
   order, the 900/480 px layouts are `max-[900px]:`/`max-[480px]:` utilities, and the no-op
   480 px title rule and the component reduced-motion block are gone (the global
   `a11y.scss` guard covers motion).
6. The template SHALL keep the translated `aria-label`s, `aria-busy`, the `role="region"`
   focusable viewport with its configured `height`, `aria-describedby` pointing at the help
   text, the `role="status"` loading/empty states, `role="alert"` error and cycle banners, the
   `role="note"` full-title banner, the `role="group"` legend and zoom group, `aria-pressed` on
   picked nodes, the `aria-live="polite"` announcement, `aria-expanded`/`aria-controls` on the
   help toggle, the `role="button"` nodes with their `nodeLabel` accessible name and `<title>`,
   the inspector regions and every `harness.graph.*`/`harness.common.retry` key, and SHALL add
   the stable hooks `graph-canvas`, `graph-canvas-viewport`, `graph-canvas-svg`,
   `graph-canvas-legend`, `graph-canvas-cycle`, `graph-canvas-alert`, `graph-canvas-state`,
   `graph-canvas-validate`, `graph-canvas-reload`, `graph-canvas-help-toggle`,
   `graph-canvas-help`, `graph-canvas-focus-title`, `graph-canvas-zoom`,
   `graph-canvas-zoom-out|reset|in`, `graph-canvas-inspector` and
   `graph-canvas-inspector-close`; the kept `data-graph-node`, `data-status` and
   `data-priority` attributes; and the `dcf-` ids `dcf-harness-graph-arrow`,
   `dcf-harness-graph-help` and `dcf-harness-graph-help-visible` (the arrow marker keeps its
   `marker-end` reference).
7. The component SHALL preserve every behavior: loading, error (with retry re-requesting),
   empty and populated states; `validate()` calling `HarnessUiApi.validateGraph` with the
   current edges and the cycle banner rendering the returned path; zoom in/out in 0.25 steps
   within 100-250%, a reset to 100%, a capped 150% auto-fit that never shrinks below 100% and a
   300% overall ceiling; the large graph scrolling at 100% inside the focusable viewport;
   `Space` picking, arrow-key layer moves and picked-node reorder, `Enter` dropping and the
   polite announcements; the truncated-title banner only for a focused truncated node; the
   kind-specific edge dashes (solid `decomposes`, `6 5` dashed `depends`) rendered as the
   `stroke-dasharray` attribute; the inspector relations and focus links; and the axe-clean
   render. The 18 behavior tests SHALL pass.
8. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-harness-graph-canvas-<generated value>`, a `locale` model, a
   `refreshing` model, an `enableDarkMode` input defaulting to `true`, and an `elementClass`
   computed joining the root slot with caller classes; the component SHALL carry `@Dynamic()`
   and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
   `NgxMediaService.isDarkModeSignal()` inside `untracked`; the moved spec SHALL add the
   theme-contract, `IDecafComponent`-surface and dark-mode tests.
9. The system SHALL update every in-repo consumer of the canvas: `src/harness-ui/public-api.ts`
   SHALL export it from the folder path; the moved spec SHALL import
   `../../testing/harness-ui-testing` and `./theme`, select the new testids and attributes
   instead of `.harness-graph__*`, and replace the inline-CSS reads (the dash patterns become a
   `stroke-dasharray` attribute assertion, the font floor becomes a theme-slot assertion
   carrying `text-[13px]`, and the 480 px CSS read becomes a theme-variant assertion);
   `src/stories/harness-ui/harness-graph-canvas.stories.ts` SHALL keep all 14 exports and its
   closing `Dark mode`, re-pointing the `Selection` and `Help` plays to
   `[data-testid="graph-canvas-inspector"]`, `[data-testid="graph-canvas-help-toggle"]` and
   `#dcf-harness-graph-help-visible`; no file SHALL select `.harness-graph__*`.
10. The shared layout helper `graph-layout.ts` SHALL stay byte-identical (the folder imports it
    as `../graph-layout`), `src/harness-ui/api/types.ts` SHALL not change, and the layout
    behavior (`subtreeOf`, `computeLayers`, `wrapGraphTitle` around two lines, `layoutGraph`
    edges) SHALL stay proven by the moved spec.
11. The component README SHALL document what it is, the consumer API (the five inputs, the
    absence of outputs and the shared `IDecafComponent` members), the data flow
    (`HarnessUiApi.graph`/`validateGraph`, `subtreeOf`, `layoutGraph`), the data-testid and
    `data-graph-*` contract, the keyboard map, the `harness.graph.*` key groups, the gotchas
    (13 px title floor, zoom and auto-scale caps, 900 px inspector collapse, no off-palette
    colour) and the scoped spec command.

### S2: entry README, evidence, roadmap and gates (P1)

The canvas is proven by the contract gate, the deterministic specs and the recorded gate
commands, with the shared prose files and the series guide kept current.

12. The entry `src/harness-ui/README.md` SHALL name `GraphCanvas` among the components converted
    to the `theme.ts` contract while keeping the remaining-inline parity statement true; the
    edit SHALL be additive on this slice's lines and SHALL NOT reword or revert another slice's
    statement.
13. The evidence index SHALL record the scoped lib unit run, lint, the spec typecheck, the lib
    typecheck, both contract-gate modes and the parent roadmap gate with their exit status at
    the reviewed HEAD.
14. The shared roadmap row 83 SHALL read
    `in spec entry-component-contract-port-harness-graph-canvas-mini` in `roadmap.md` and
    `evidence/inventory.tsv`, row 84 SHALL stay assigned to the sibling spec
    `entry-component-contract-port-harness-run-graph-mini-project-settings`, row 82 SHALL stay
    outside this spec, and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
    and
    `node workdocs/ai/specs/features/entry-component-contract-port-harness-graph-canvas-mini/check-harness-graph-canvas-mini-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
15. The scoped lib unit run SHALL pass the moved canvas spec (the 18 behavior tests plus the
    theme-contract, `IDecafComponent`-surface and dark-mode tests) and the graph story spec (3
    tests), and the lint gate and the two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| `RunGraphMini` (row 84) and `HarnessProjectSettings` (row 85) | Assigned to the sibling spec `entry-component-contract-port-harness-run-graph-mini-project-settings`; this spec is canvas-only because 1224 lines is above the program's solo benchmark (coordinator correction 2026-12-16) |
| `HarnessProjectsPage`, `HarnessWorkspaceFilesTab`, `HarnessWorkspacesPage` (rows 86-88) and every other harness-ui or gen-ui row | They follow from the roadmap |
| The graph editor rows (`src/diagrams/components/graph/**`, rows 101/130-131/134/138-159/162-173) | Program scope excludes the graph editor (owner decision 2026-12-16, "nao pow, nao inclui graph!") |
| Changing `graph-layout.ts`, `TaskGraphView`, `TaskGraphNode`, `TaskGraphEdge`, `CycleReport`, `TaskStatus` or `TaskPriority` | The port preserves the layout and API contracts |
| Changing `HarnessUiApi.graph`/`validateGraph` or the fake API | The component keeps calling the existing methods with the same arguments |
| Renaming the selector, class name, inputs, signals, computeds or methods | They are the proven public contract; the port preserves names, types and behavior |
| Adding `ChangeDetectionStrategy.OnPush` | The component already declares it; POLICY 2026-12-16 makes it optional on existing components and this port keeps it |
| Rewriting the graph layout (SVG strategy, `foreignObject`, auto layout) | Structure preservation: the port aligns styling and registration, not the rendering algorithm |
| Running the full suite, the app suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, lint and the two typechecks settle this slice; the app suite belongs to the sibling spec that moves the mini |
| Screenshots or capture files | POLICY 2026-12-16: no before/after screenshots; evidence is the gates and the deterministic specs |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| One component in this spec | Row 83 only (`GraphCanvas`, 1224 lines) | 1224 lines is above the program's 1144-line solo benchmark; the coordinator correction of 2026-12-16 gives a very large component its own spec, and row 84 moves to the sibling spec paired with row 85 | y |
| Folder move | `src/harness-ui/graph/graph-canvas/` | The component skill scopes `theme.ts` to one component; every delivered harness-ui slice moved its flat files into folders, and the roadmap rule moves a flat component into `<area>/<name>/` | n |
| Theme shape | 47 scalar slots plus `nodeBox` over `TaskStatus` (7) and `priorityAccent` over `TaskPriority` (4) | Derived rule by rule from the current stylesheet (73 rule blocks): states fold into the base slot strings, keyed colour maps become records over the API unions, and every record entry repeats its base classes so one `[ngClass]` binding renders every node | n |
| Brand colour mapping | `#2563eb` -> `primary-*` (500 light / 400 dark), `#d97706` -> `warning-*`, `#dc2626` -> `error-*`, `#16a34a` -> `success-*`, `#6b7280` -> `gray-*` | Settled from code precedent (coordinator direction): the delivered harness slices (`block-palette`, `session-activities`, `harness-decisions`) use `primary-*` for the same hex; the token file also names it `secondary-light`, but consistency across the entry wins and no owner question is needed | y |
| Additive testids and `dcf-` ids | `graph-canvas*` testids, kept `data-graph-*` attributes, and the `dcf-` ids replacing `harness-graph-arrow`/`harness-graph-help`/`harness-graph-help-visible` | The styling skill prefixes project-authored ids with `dcf-`; the spec and the graph story plays select the old classes today, and stable testids keep every gesture proven without tying it to a style string | n |
| Edge dashes | `stroke-dasharray` attributes (`6 5` for `depends`, solid base) instead of CSS classes | Tailwind has no stroke-dasharray utility; the attribute is the SVG-native form and lets the spec assert the behavior directly instead of reading a stylesheet file | n |
| Removed no-op rules | The 480 px title rule (duplicated 13 px) and the component reduced-motion block are dropped | The styling skill removes per-component motion guards in favour of the global `a11y.scss`; the title floor stays a 13 px class in the theme | n |
| `@decaf-ts/for-angular` counterpart | None with source; the reference checkout names the tag only in its README/how-to and port-map documentation | The owner asked to check before porting; the checkout was searched on 2026-12-16 for `GraphCanvas`, `graph-canvas` and `run-graph-mini` and holds no component source, so there is no partially migrated implementation to compare | y |

**Parallel safety.** The slice runs in this checkout, where rows 78-79 are in review, rows 80-81
are being implemented and row 82 has its spec written; every slice touches
`src/harness-ui/public-api.ts` and `src/harness-ui/README.md`, which this spec edits additively
on its own lines. The product folder `graph/graph-canvas/` is disjoint from every sibling
folder; `graph/run-graph-mini/` belongs to the sibling spec, and `workflow/`, `board/`, `studio/`,
`chat/`, `memory/`, `recovery/`, `providers/`, `projects/`, `workspaces/` and `src/gen-ui` stay
untouched by this spec.

**Open questions:** none blocking - the solo scope, the folder name, the theme/record shape, the
`dcf-` ids and the settled colour mapping are recorded above and do not stop the deliverable.

## Differences from the source

None - no visual design source binds this change; the current component state is evidence, and
the contract in `decaf-angular-component` defines the target.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Coordinator correction, 2026-12-16 (verbatim, as relayed after the first planning pass): row 83 is above the program's solo benchmark and gets its own spec; row 84 pairs with the next pending row; the board-page gate's row-83 pending pin must be relaxed; the `#2563eb` -> `primary-*` question is settled from code precedent.
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` row 83, `evidence/inventory.tsv` row 83, `check-roadmap.mjs`); the delivered slice templates under `workdocs/ai/specs/.history/entry-component-contract-port/` and `workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/`.
- Previous slices (same shape): `workdocs/ai/specs/features/entry-component-contract-port-harness-block-palette/`, `entry-component-contract-port-harness-board-page/`, `entry-component-contract-port-harness-workflow-canvas/` and `entry-component-contract-port-harness-test-bench-inspector/`.
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract, secondary-entry rules, native-control reuse, README), `decaf-angular-styling` (palette, dark, `dcf-` hooks, global reduced motion), `decaf-angular-storybook` (closing `Dark mode`, module JSDoc characteristics), `decaf-angular-testing` (theme slot proof through the DOM).
- Current state: `src/harness-ui/graph/graph-canvas.component.ts` (1224 lines; selector 44, `OnPush` 46, imports 47, host metadata 48, template 49-386, styles 388-773 with 73 rule blocks and 3 media blocks, `eslint-disable` 775, class 776-1224; inputs 787-795; signals 797-807; computeds 809-889; methods 922-1127; off-palette hex `#16a34a`/`#2563eb`/`#6b7280`/`#d97706`/`#dc2626`; 18 `color-mix` and 72 `--dcf-alias-*` references; ids `harness-graph-arrow` 193, `harness-graph-help` 80, `harness-graph-help-visible` 167); spec `graph-canvas.component.spec.ts` (511 lines, 18 tests; `.harness-graph__*` queries throughout; `componentStyles` reads at 211, 315, 404 and 417); story `src/stories/harness-ui/harness-graph-canvas.stories.ts` (176 lines, 14 exports, plays at 72-105 selecting `.harness-graph__inspector` at 78, `.harness-graph__actions button` at 100 and `#harness-graph-help-visible` at 103; `Dark mode` 151-175) and its 3-test story spec.
- Shared helper and types: `src/harness-ui/graph/graph-layout.ts` (301 lines: `subtreeOf`, `GraphLayoutNode`/`GraphLayoutEdge`/`GraphLayout`, `GRAPH_NODE_WIDTH` 168, `GRAPH_NODE_HEIGHT` 64, `GRAPH_TITLE_MAX_CHARS` 18, `wrapGraphTitle`, `computeLayers`, `layoutGraph`); `src/harness-ui/api/types.ts` (`TASK_STATUSES` 21 with 7 values, `TASK_PRIORITIES` 39 with 4 values, `TaskEdgeKind` 65, `TaskGraphNode` 184, `TaskGraphEdge` 200, `TaskGraphView` 215, `CycleReport` 229); `HarnessUiApi.graph` at `src/harness-ui/api/harness-api.service.ts:300` and `validateGraph` at `:306`.
- Consumers: `src/harness-ui/public-api.ts:295`; the graph story plays at `src/stories/harness-ui/harness-graph-canvas.stories.ts:78,100,103`.
- i18n catalogs: `src/lib/i18n/data/en.json` and `pt.json` already hold every rendered key - `harness.graph.title|canvas|validate|cycle|loading|empty|help|nodeLabel|fullTitle|helpToggle`, `harness.graph.status.*` (7), `harness.graph.priority.*` (4), `harness.graph.legend.*` (3), `harness.graph.zoom.*` (4), `harness.graph.inspector.*` (10), `harness.graph.announce.*` (6) and `harness.common.retry`; en and pt share the key set; no key is added by this slice.
- Contract analog: `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:1-110` (`@Dynamic()`, `templateUrl`/`styleUrl`, `implements IDecafComponent`, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`, dark effect inside `untracked`); `src/harness-ui/projects/harness-workspace-picker/harness-workspace-picker.component.spec.ts:31-52` (`expectSlotRendered`, `mediaProvider`) and `:225-256` (contract surface and dark-mode tests); `src/lib/shared/interfaces.ts:194` (`IDecafComponent`); `src/lib/services/media/media.service.ts:39` (`NgxMediaService`); `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`).
- `@decaf-ts/for-angular` reference checkout: searched on 2026-12-16 for `GraphCanvas`, `RunGraphMini`, `graph-canvas` and `run-graph-mini`; matches only in `README.md`, `workdocs/5-HowToUse.md`, the upstream handover docs and generated graph reports (catalog references, same tags), no component source, so there is no partially migrated counterpart.
