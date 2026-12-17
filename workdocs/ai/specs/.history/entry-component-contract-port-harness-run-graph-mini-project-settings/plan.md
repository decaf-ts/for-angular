# Entry component contract port — harness-ui slice: run graph mini and project settings

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows 84 and 85 of the shared `entry-component-contract-port` inventory,
the next two `pending` in-scope rows after the canvas (row 83, its own spec; coordinator correction
2026-12-16):

- **Row 84, `RunGraphMini`** (`ngx-decaf-run-graph-mini`, added 2026-12-09 in `590cdd72`), 237
  lines at `src/harness-ui/graph/run-graph-mini.component.ts`: selector at 29, `OnPush` at 31,
  imports at 32, `host: { class: 'harness-run-graph' }` at 33, inline template at 34-105 (71
  lines), inline styles at 106-168 (60 lines, 13 rule blocks, no media block), `eslint-disable`
  at 170 and the class at 171-237. Four inputs (`graph` 176, `projectId` 177, `rootTaskId` 178,
  `label` 179), no outputs, three signals (181-183), three computeds (185-202) and one public
  method (`load` 220). No `theme.ts`, no README, no `@Dynamic()`, no `IDecafComponent`, no
  data-testids; hooks are the `.harness-run-graph__*` classes. No off-palette hex; 4 `color-mix`
  literals and 9 `--dcf-alias-*` references. Its spec (105 lines / 7 tests) and its story (118
  lines / 8 exports with the closing `Dark mode`) plus its 3-test story spec are green.
- **Row 85, `HarnessProjectSettings`** (`ngx-decaf-harness-project-settings`, added 2026-12-09 in
  `590cdd72`), 631 lines at `src/harness-ui/projects/harness-project-settings.component.ts`:
  selector at 37, `OnPush` at 39, imports `[DcfTranslatePipe, ReactiveFormsModule,
  HarnessWorkspacePickerComponent, HarnessScopedCredentialsComponent,
  HarnessScopedIntegrationsComponent]` at 40-46, `host: { class: 'harness-project-settings' }` at
  47, inline template at 48-236, inline styles at 237-392 (153 lines, 28 rule blocks, 1 media
  block at 480 px), `eslint-disable` at 394 and the class at 395-631. No inputs and no outputs;
  nine signals (`projects` 403, `workspaces` 405, `loading` 406, `error` 407, `saving` 408,
  `saved` 409, `editing` 410, `selectedId` 411, `pendingWorkspaceChange` 413), the
  `selectedProject` computed (415), the non-nullable settings `form` (419) and the public methods
  `loadWorkspaces` (437), `load` (452), `selectProject` (472), `toggleEdit` (493), `cancel` (509),
  `save` (527), `confirmWorkspaceChange` (535) and `cancelWorkspaceChange` (543), plus the private
  `commitWorkspace` (561), `setWorkspaceLocked` (611) and `resetForm` (620). No `theme.ts`, no
  README, no `@Dynamic()`, no `IDecafComponent`; hooks are the `.harness-project-settings__*`
  classes, six existing testids (`settings-project-select`, `settings-edit`,
  `settings-workspace-confirm`, `settings-workspace-confirm-button`,
  `settings-workspace-confirm-cancel`, `settings-save`) and five ids (`settings-project`,
  `settings-edit-panel`, `settings-description`, `settings-branch`, `settings-visibility`).
  Off-palette `#ffffff` (the inverse text colour), 5 `color-mix` literals, 30 `--dcf-alias-*`
  references and Canvas/CanvasText/ActiveText/Highlight/Mark fallbacks. Its spec (519 lines / 18
  tests), its story (7 exports with the closing `Dark mode`) and its 2-test story spec are green.

Both import only ported siblings or shared helpers: the mini uses the unchanged
`src/harness-ui/graph/graph-layout.ts` (301 lines) and the `TaskGraphView` contracts; project
settings hosts the already-ported `HarnessWorkspacePickerComponent`,
`HarnessScopedCredentialsComponent` and `HarnessScopedIntegrationsComponent` by tag and drives
`HarnessUiApi.projects/workspaces/updateProject/assignProjectWorkspace/clearProjectWorkspace`.

They cannot be themed through the shared class-slot contract, registered through the decaf dynamic
registry, or follow the media service's dark palette like every other contract-compliant
component; and both specs read inline CSS from the `.ts` file (the mini none, project settings the
textarea min-height at 199-201 and the fact-label alias claim at 494-497), so the styles cannot
move until the tests move with them.

When this ships, both components live in their own folders with the six contract artifacts, their
look comes from `theme.ts` slots with palette-only Tailwind classes in light and dark, they
register and react to the dark palette like the rest of the library, their specs select stable
testids and prove the theme through the DOM, their stories keep every export with the closing
`Dark mode`, the workspace-session and projects pages import them from their folder paths, the
app page specs select the testids, and each README documents the API, behavior rules and gotchas.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in
every harness-ui slice delivered or in flight before this one, including the canvas slice
`graph/graph-canvas/` (rows 83): external template and styles, `theme.ts` class slots,
`IDecafComponent`, `@Dynamic()`, README and the canonical story with the closing `Dark mode`
story. No new abstraction is introduced. The rules that change an outcome stay in the component
classes: the mini's subtree/layout/summary, and project settings' workspace confirmation state
machine (first assign direct, reassign/unassign confirmed inline, confirmed target wins, frozen
picker) plus its save pipeline (scalar `updateProject`, then assign/clear the workspace, then the
local row update).

1. `RunGraphMini` (exists) renders through `run-graph-mini/run-graph-mini.component.html` (new)
   with `run-graph-mini/theme.ts` (new), reading `layoutGraph`/`subtreeOf` from
   `graph-layout.ts` (exists, unchanged).
2. `HarnessProjectSettings` (exists) renders through
   `harness-project-settings/harness-project-settings.component.html` (new) with
   `harness-project-settings/theme.ts` (new), hosting the three ported child components by tag.
3. Both `.scss` files (new) hold only their current `:host` layout (`display: block`; the host
   text colour moves into the root slot).
4. `src/harness-ui/public-api.ts` (exists) re-exports both classes from their folder paths;
   `HarnessWorkspaceSessionPage` and the projects app page import them from the folders.
5. out: the same selectors, the same inputs (mini) and the same no-input/no-output surface
   (project settings), the same `HarnessUiApi` calls, the same DOM structure, roles, aria
   attributes, labels, `data-testid`s and `harness.graph.*`/`harness.projects.*`/
   `harness.common.*` translation keys; the additive testids and the `dcf-` ids are the new hook
   surface.

```mermaid
flowchart LR
    A["RunGraphMini (exists)"] --> B["run-graph-mini/run-graph-mini.component.html (new)"]
    B --> C["run-graph-mini/theme.ts (new)"]
    A --> D["run-graph-mini/run-graph-mini.component.scss (new)"]
    A --> E["graph-layout.ts (exists, unchanged)"]
    F["HarnessProjectSettings (exists)"] --> G["harness-project-settings/harness-project-settings.component.html (new)"]
    G --> H["harness-project-settings/theme.ts (new)"]
    F --> I["harness-project-settings/harness-project-settings.component.scss (new)"]
    F --> J["WorkspacePicker / ScopedCredentials / ScopedIntegrations (exists, ported)"]
    K["src/harness-ui/public-api.ts (exists)"] --> A
    K --> F
    L["HarnessWorkspaceSessionPage / projects app page (exist)"] --> A
    L --> F
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - both selectors, the mini's four inputs and defaults, project settings' no-input surface, the absence of outputs, every signal/computed/method, the DOM order, roles, aria wiring, labels and testids keep their names, types and behavior; only file locations, the styling source, five project-authored ids and the additive hook surface change |
| stored data | nothing to migrate - the mini reads `TaskGraphView` from `HarnessUiApi.graph`; project settings reads `projects`/`workspaces` and writes through `updateProject`, `assignProjectWorkspace` and `clearProjectWorkspace`; no shape changes |
| readers | `src/harness-ui/public-api.ts` re-exports both classes from their folder paths; `HarnessWorkspaceSessionPage` and `projects.page.ts` import them from the folders; `workspace-session.page.spec.ts`/`projects.page.spec.ts` select the new testids; the two story plays select the new hooks |

Data: none - both components render API projections; the only stored shapes are the API contracts
in `src/harness-ui/api/types.ts`, which do not change.

## Surface

None - nothing is consumed outside: no route, service, fetch or persisted shape is added. The
selectors `ngx-decaf-run-graph-mini` and `ngx-decaf-harness-project-settings`, the exported class
names, the mini's input signature (`graph`, `projectId`, `rootTaskId`, `label`), the absence of
outputs and the rendered keys keep their names and types. The only public-contract detail that
moves is the module path of the two classes, which the entry re-exports unchanged and every
in-repo importer updates in the same slice; the additive testids are the new hook surface.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts`
pattern, `@Dynamic()`, `IDecafComponent`, the secondary entry and the stable-testid convention
already exist in the repository.

## Slices

Three slices, each independently verifiable and committed separately.

1. **S1 - `RunGraphMini` contract (criteria 1-9).** Move
   `src/harness-ui/graph/run-graph-mini.component.{ts,spec.ts}` into
   `src/harness-ui/graph/run-graph-mini/`; extract template and host block; create `theme.ts`;
   rebuild the look with palette utilities; add the contract surface and the testids; update the
   spec, the `HarnessWorkspaceSessionPage` import, the app page spec selectors and the
   `public-api.ts` mini export line; write the README. Verification: the scoped lib run and the
   contract gate.
2. **S2 - `HarnessProjectSettings` contract (criteria 10-19).** Move
   `src/harness-ui/projects/harness-project-settings.component.{ts,spec.ts}` into
   `src/harness-ui/projects/harness-project-settings/`; extract template and host block; create
   `theme.ts`; rebuild the look with palette utilities; prefix the five ids with `dcf-`; add the
   contract surface and the additive testids; update the spec (testids, theme contract,
   contract surface, dark mode, the two inline-CSS claims), the projects page import, the app
   page spec selectors and the `public-api.ts` export line; re-point the story play; write the
   README. Verification: the scoped lib run, the app run and the contract gate.
3. **S3 - entry README, evidence, roadmap, gates (criteria 20-23).** Add the entry README
   statement naming both components, fill the evidence index with the real gate output, keep the
   shared roadmap rows current, update `REPORT.md`, and run every gate.

**Sequence at the shared files.** `src/harness-ui/public-api.ts` (the mini export line 296 and the
project-settings export line 256) and `src/harness-ui/README.md` (one additive statement) are
shared with the sibling slices: rows 78-79 are in review, rows 80-81 are being implemented in
this checkout right now, row 82 has its spec written, and the canvas spec
`entry-component-contract-port-harness-graph-canvas-mini` owns the canvas export line (295) and
its consumers. Every edit here is additive on this spec's own lines - replace only the mini and
project-settings export lines, add only the two component names - and never reword, reorder or
revert another slice's line. If a sibling's change is present, it stays. `graph-layout.ts`,
`api/types.ts`, `api/harness-api.service.ts`, `testing/harness-ui-testing.ts` and every sibling
product folder are untouched.

Rows 84 and 85 are ported in sequence by one implementer, never in parallel: S1 creates
`graph/run-graph-mini/`, S2 `projects/harness-project-settings/`, and both touch the same two
shared files and the same spec gate, so the order is fixed.

## Criteria

### S1: RunGraphMini (P1)

The compact task-graph miniature reaches the contract layout, styling source and registration
contract without changing its behavior, and its host page and app spec select stable hooks.

**Acceptance Criteria**

1. The system SHALL place `RunGraphMini` in `src/harness-ui/graph/run-graph-mini/` with
   `run-graph-mini.component.ts`, `run-graph-mini.component.html`,
   `run-graph-mini.component.scss`, `theme.ts`, `run-graph-mini.component.spec.ts` and
   `README.md`; the flat `src/harness-ui/graph/run-graph-mini.component.{ts,spec.ts}` SHALL be
   gone and `src/harness-ui/public-api.ts` SHALL export `RunGraphMini` from
   `./graph/run-graph-mini/run-graph-mini.component`.
2. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
   `template:` or `styles:` property and no `host` metadata; the `.scss` SHALL hold only the
   current `:host` block (`display: block`; the host text colour moves into the root slot) and
   no component class rule, media query or keyframes block.
3. The component SHALL keep its public contract: selector `ngx-decaf-run-graph-mini`; the four
   inputs `graph` (default `null`), `projectId` (default `null`), `rootTaskId` (default `null`)
   and `label` (default `''`); no outputs; the signals `view`, `loading` and `error`; the
   computeds `effectiveView`, `layout` and `summary`; the public `load` method; the kept
   `OnPush` strategy; the class and member JSDoc SHALL stay current, and the 7 existing
   behavior tests SHALL stay and drive the component through the rendered DOM.
4. The `theme.ts` module SHALL expose `IHarnessRunGraphMiniTheme` and
   `harnessRunGraphMiniTheme` (`as const satisfies`) with the 11 scalar slots `root`, `title`,
   `state`, `stateError`, `viewport`, `svg`, `edge`, `edgeDepends`, `node`, `nodeTitle` and
   `nodeStatus`; the component SHALL expose
   `protected readonly theme: IHarnessRunGraphMiniTheme = harnessRunGraphMiniTheme`; the
   component spec SHALL walk every slot through the rendered DOM from the theme constant.
5. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex
   values, zero `color-mix` literals, zero Canvas/CanvasText/Highlight keywords, zero
   `--dcf-alias-*` fallbacks and zero relative `src/lib` imports; every colour SHALL be a
   palette utility with its `dark:` counterpart, with the muted pairing
   `text-gray-500 dark:text-gray-400`; the 220 px scroll cap SHALL become an arbitrary Tailwind
   utility on the viewport slot; the two edge dashes SHALL be the `stroke-dasharray` attribute
   (solid base, `5 4` for `depends`); and the `.scss` SHALL hold no component rule.
6. The template SHALL keep the translated visible title (`label` or `harness.graph.miniTitle`),
   the `aria-busy` root, the `role="status"` loading/empty states, the `role="alert"` error
   state, the `role="group"` focusable viewport carrying the translated title as its
   `aria-label`, the `role="img"` svg with the `harness.graph.miniSummary` accessible name, the
   per-node `<title>` with the translated status, the 18-character node-title truncation and
   every `harness.graph.*` key, and SHALL add the stable hooks `run-graph-mini`,
   `run-graph-mini-title`, `run-graph-mini-state`, `run-graph-mini-error`,
   `run-graph-mini-viewport` and `run-graph-mini-svg`.
7. The component SHALL preserve every behavior: the loading state while the graph loads; the
   error state with its message; the empty state; the supplied `graph` taking precedence over
   loading; `rootTaskId` restricting to the subtree; the `label` override; the node/edge summary
   line (`{nodes} nodes, {edges} edges`); and the axe-clean render. The 7 behavior tests SHALL
   pass.
8. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-harness-run-graph-mini-<generated value>`, a `locale` model, a
   `refreshing` model, an `enableDarkMode` input defaulting to `true`, and an `elementClass`
   computed joining the root slot with caller classes; the component SHALL carry `@Dynamic()`
   and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
   `NgxMediaService.isDarkModeSignal()` inside `untracked`; the moved spec SHALL add the
   theme-contract, `IDecafComponent`-surface and dark-mode tests.
9. The system SHALL update every in-repo consumer of the mini: `src/harness-ui/public-api.ts`
   SHALL export it from the folder path; `HarnessWorkspaceSessionPage`
   (`src/harness-ui/workspaces/harness-workspace-session.page.ts:20`) SHALL import it from
   `../graph/run-graph-mini/run-graph-mini.component`; the moved spec SHALL import
   `../../testing/harness-ui-testing` and `./theme` and select the new testids instead of
   `.harness-run-graph__*`; `src/app/pages/harness/workspace-session/workspace-session.page.spec.ts`
   SHALL select `[data-testid="run-graph-mini-svg"]` and its `title` nodes instead of
   `.harness-run-graph__svg` and `.harness-run-graph__node title`; the workspace-session page
   spec and page story keep their `ngx-decaf-run-graph-mini` tag queries unchanged; no file
   SHALL import the flat mini path or select `.harness-run-graph__*`.

### S2: HarnessProjectSettings (P1)

The project settings section reaches the contract layout, styling source and registration
contract without changing its behavior, and its host page and app spec select stable hooks.

**Acceptance Criteria**

10. The system SHALL place `HarnessProjectSettings` in
    `src/harness-ui/projects/harness-project-settings/` with
    `harness-project-settings.component.ts`, `harness-project-settings.component.html`,
    `harness-project-settings.component.scss`, `theme.ts`,
    `harness-project-settings.component.spec.ts` and `README.md`; the flat
    `src/harness-ui/projects/harness-project-settings.component.{ts,spec.ts}` SHALL be gone and
    `src/harness-ui/public-api.ts` SHALL export `HarnessProjectSettings` from
    `./projects/harness-project-settings/harness-project-settings.component`.
11. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
    `template:` or `styles:` property and no `host` metadata; the `.scss` SHALL hold only the
    current `:host` block (`display: block`; the host text colour moves into the root slot) and
    no component class rule, media query or keyframes block.
12. The component SHALL keep its public contract: selector `ngx-decaf-harness-project-settings`;
    no inputs and no outputs; the signals `projects`, `workspaces`, `loading`, `error`,
    `saving`, `saved`, `editing`, `selectedId` and `pendingWorkspaceChange`; the
    `selectedProject` computed; the non-nullable settings `form`; the public methods
    `loadWorkspaces`, `load`, `selectProject`, `toggleEdit`, `cancel`, `save`,
    `confirmWorkspaceChange` and `cancelWorkspaceChange`; the private `commitWorkspace`,
    `setWorkspaceLocked` and `resetForm`; the kept `OnPush` strategy; the class and member JSDoc
    SHALL stay current, and the 18 existing behavior tests SHALL stay and drive the component
    through the rendered DOM.
13. The `theme.ts` module SHALL expose `IHarnessProjectSettingsTheme` and
    `harnessProjectSettingsTheme` (`as const satisfies`) with the 22 scalar slots `root`,
    `title`, `error`, `empty`, `summary`, `facts`, `fact`, `factWide`, `factTerm`, `factValue`,
    `pill`, `form`, `confirm`, `confirmText`, `actions`, `actionsForm`, `field`, `fieldControl`,
    `fieldTextarea`, `button`, `buttonGhost` and `saved`; the component SHALL expose
    `protected readonly theme: IHarnessProjectSettingsTheme = harnessProjectSettingsTheme`; the
    component spec SHALL walk every slot through the rendered DOM from the theme constant.
14. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex
    values (`#ffffff` becomes `text-white`), zero `color-mix` literals, zero Canvas, CanvasText,
    ActiveText, Highlight or Mark keywords, zero `--dcf-alias-*` fallbacks and zero relative
    `src/lib` imports; every colour SHALL be a palette utility with its `dark:` counterpart,
    muted text SHALL be `text-gray-500 dark:text-gray-400`, surfaces `bg-white
    dark:bg-white/[0.03]`, borders `border-gray-200 dark:border-gray-700`; text-like fields
    SHALL follow the styling skill's single focus pattern and buttons keep their focus-visible
    outline; the 480 px form collapse SHALL be a `max-[480px]:grid-cols-1` utility; the form's
    `[hidden]` display rule SHALL be preserved as a utility variant; and the `.scss` SHALL hold
    no component rule.
15. The template SHALL keep every translated label, `aria-busy`, the `role="status"` states, the
    `role="alert"` error and confirmation, `aria-live="polite"`, the edit trigger
    `aria-expanded`/`aria-controls`, the label/`for` wiring and every `harness.projects.*`/
    `harness.common.*` key; SHALL keep the six existing testids (`settings-project-select`,
    `settings-edit`, `settings-workspace-confirm`, `settings-workspace-confirm-button`,
    `settings-workspace-confirm-cancel`, `settings-save`) and add `project-settings` on the root,
    `settings-edit-panel` on the form, `settings-error`, `settings-empty`, `settings-saved`,
    `settings-facts` on the facts list and the dynamic `settings-fact-<key>` testid on every fact
    row; SHALL prefix the five project-authored ids (`settings-project`, `settings-edit-panel`,
    `settings-description`, `settings-branch`, `settings-visibility`) with `dcf-` and update the
    matching `for`/`aria-controls` references; and SHALL keep the hosted
    `ngx-decaf-harness-workspace-picker`, `ngx-decaf-harness-scoped-credentials` and
    `ngx-decaf-harness-scoped-integrations` bindings (`controlId`, `testIdPrefix`, `scopeKind`,
    `scopeId`, `workspaceId`) unchanged.
16. The component SHALL preserve every behavior: the project list load with the first project
    selected and the workspace catalog load; the empty and error states; the read-only summary
    facts and its refresh on selection; the single edit panel reveal, prefill, reset on cancel
    and focus restore; the save pipeline (scalar `updateProject`, then the workspace
    assign/clear endpoint, then the local row update) and the saved status; the workspace
    confirmation state machine (first assign direct, reassign/unassign confirmed inline, the
    picker frozen while pending, the confirmed target applied even when the frozen picker was
    changed, cancel restoring the previous value); the disabled states; and the axe-clean
    read-only and open-panel renders. The 18 behavior tests SHALL pass.
17. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
    defaulting to `dcf-harness-project-settings-<generated value>`, a `locale` model, a
    `refreshing` model, an `enableDarkMode` input defaulting to `true`, and an `elementClass`
    computed joining the root slot with caller classes; the component SHALL carry `@Dynamic()`
    and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
    `NgxMediaService.isDarkModeSignal()` inside `untracked`; the moved spec SHALL replace every
    `.harness-project-settings__*` query with the testids, replace the two inline-CSS claims
    (the textarea min-height becomes the `fieldTextarea` slot assertion and the fact-label AA
    claim becomes the `factTerm` slot assertion carrying `text-gray-500 dark:text-gray-400`),
    and add the theme-contract, `IDecafComponent`-surface and dark-mode tests.
18. The system SHALL update every in-repo consumer of project settings: `public-api.ts` SHALL
    export it from the folder path; `src/app/pages/harness/projects/projects.page.ts:12` SHALL
    import it from the folder path; `src/app/pages/harness/projects/projects.page.spec.ts` SHALL
    import it from the folder path and replace `.harness-project-settings__fact`,
    `.harness-project-settings__form` and `#settings-description` with the new testids/ids;
    `src/stories/harness-ui/harness-project-settings.stories.ts` SHALL keep its 7 exports and
    the closing `Dark mode`, re-pointing the play selector `.harness-project-settings__saved` to
    `[data-testid="settings-saved"]`; the page template host, the sibling component bindings and
    the story spec stay unchanged; no file SHALL import the flat path or select
    `.harness-project-settings__*`.
19. The component README SHALL document what it is, the consumer API (no inputs, no outputs, the
    shared `IDecafComponent` members), the API flow (`projects`, `workspaces`, `updateProject`,
    `assignProjectWorkspace`/`clearProjectWorkspace`), the workspace confirmation rule, the
    data-testid and `dcf-` id contract, the hosted child components, the gotchas (frozen picker,
    confirmed target wins, `[hidden]` form, 480 px collapse) and the scoped spec command.

### S3: entry README, evidence, roadmap and gates (P1)

Both components are proven by the contract gate, the deterministic specs and the recorded gate
commands, with the shared prose files and the series guide kept current.

20. The entry `src/harness-ui/README.md` SHALL name `RunGraphMini` and
    `HarnessProjectSettings` among the components converted to the `theme.ts` contract while
    keeping the remaining-inline parity statement true; the edit SHALL be additive on this
    slice's lines and SHALL NOT reword or revert another slice's statement.
21. The evidence index SHALL record the scoped lib unit run, the app unit run, lint, the spec
    typecheck, the lib typecheck, both contract-gate modes and the parent roadmap gate with
    their exit status at the reviewed HEAD.
22. The shared roadmap rows 84 and 85 SHALL read
    `in spec entry-component-contract-port-harness-run-graph-mini-project-settings` in
    `roadmap.md` and `evidence/inventory.tsv`, row 83 SHALL stay assigned to the canvas spec
    `entry-component-contract-port-harness-graph-canvas-mini`, row 86 SHALL stay outside this
    spec, and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
    and
    `node workdocs/ai/specs/features/entry-component-contract-port-harness-run-graph-mini-project-settings/check-harness-run-graph-mini-project-settings-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
23. The scoped lib unit run SHALL pass the moved mini spec (the 7 behavior tests plus the
    theme-contract, `IDecafComponent`-surface and dark-mode tests), the moved project-settings
    spec (the 18 behavior tests plus those three), both story specs (3 and 2 tests) and
    `harness-workspace-session.page.spec.ts` (10 tests), the app unit run SHALL pass with the
    re-pointed `workspace-session.page.spec.ts` and `projects.page.spec.ts`, and the lint gate
    and the two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| `GraphCanvas` (row 83) | Assigned to the sibling spec `entry-component-contract-port-harness-graph-canvas-mini`; 1224 lines is above the program's solo benchmark |
| `HarnessProjectsPage`, `HarnessWorkspaceFilesTab`, `HarnessWorkspacesPage` (rows 86-88) and every other harness-ui or gen-ui row | They follow from the roadmap |
| The graph editor rows (`src/diagrams/components/graph/**`) | Program scope excludes the graph editor (owner decision 2026-12-16) |
| Changing `graph-layout.ts`, `TaskGraphView`, `ProjectView`, `WorkspaceView`, `UpdateProjectRequest` or the harness API | Both components preserve the existing contracts and calls |
| Changing the ported child components (`HarnessWorkspacePickerComponent`, `HarnessScopedCredentialsComponent`, `HarnessScopedIntegrationsComponent`) | They are delivered siblings; this spec only hosts them by tag with the same bindings |
| Renaming selectors, class names, inputs, signals, computeds or methods | They are the proven public contract; the port preserves names, types and behavior |
| Adding `ChangeDetectionStrategy.OnPush` | Both components already declare it; POLICY 2026-12-16 keeps it optional |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, the app run, lint and the two typechecks settle this delivery |
| Screenshots or capture files | POLICY 2026-12-16: no before/after screenshots |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two components in this spec | Rows 84 (`RunGraphMini`, 237 lines) and 85 (`HarnessProjectSettings`, 631 lines), sequential in three slices | They are the next two `pending` in-scope rows after the canvas; neither is very large (both below the 1144-line benchmark), they share no edited file beyond the two shared entry files, and their product folders are disjoint | y |
| Folder moves | `src/harness-ui/graph/run-graph-mini/` and `src/harness-ui/projects/harness-project-settings/` | The component skill scopes `theme.ts` to one component; every delivered harness-ui slice moved its flat files into folders | n |
| Theme shapes | Mini: 11 scalar slots; project settings: 22 scalar slots | Derived rule by rule from the current stylesheets (13 and 28 rule blocks): states fold into the base slot strings, the `form` slot carries the `[hidden]` and 480 px variants, and no record is needed because neither component keys colours on a union | n |
| Brand colour mapping | `#2563eb` -> `primary-*`, `#d97706` -> `warning-*`, `#dc2626` -> `error-*`, `#16a34a` -> `success-*`, `#6b7280` -> `gray-*`, `#ffffff` -> `text-white` | Settled from code precedent (coordinator direction 2026-12-16): the delivered harness slices use `primary-*` for the brand blue; no owner question | y |
| Additive testids and `dcf-` ids | Mini: six `run-graph-mini*` testids; project settings: the six existing testids plus `project-settings`, `settings-edit-panel`, `settings-error`, `settings-empty`, `settings-saved`, and the five `dcf-` prefixed ids | The styling skill prefixes project-authored ids with `dcf-`; the specs, the app specs and the settings story play select the old classes and ids today, and stable testids keep every gesture proven | n |
| Edge dashes | `stroke-dasharray` attributes (`5 4` for `depends`, solid base) instead of CSS classes | Tailwind carries no stroke-dasharray utility; the attribute is the SVG-native form and lets the spec assert the behavior directly | n |
| Text-field focus | The styling skill's single focus pattern for the text-like controls; buttons keep their outline | The skill names this as the non-negotiable pattern for text-like fields and excludes buttons from it | n |
| `@decaf-ts/for-angular` counterpart | None with source; the reference checkout names both tags only in its README/how-to and port-map documentation | The owner asked to check before porting; the checkout was searched on 2026-12-16 and holds no component source, so there is no partially migrated implementation to compare | y |
| App run scope | `npm run test:app` proves the re-pointed `workspace-session.page.spec.ts` and `projects.page.spec.ts` | Both app specs render the host pages and assert the moved components; the owner rule names `npm run test:app` as the app command and the suite is green at the planning tree | n |

**Parallel safety.** The slice runs in this checkout, where rows 78-79 are in review, rows 80-81
are being implemented and row 82 has its spec written; every slice touches
`src/harness-ui/public-api.ts` and `src/harness-ui/README.md`, which this spec edits additively on
its own lines. The product folders `graph/run-graph-mini/` and
`projects/harness-project-settings/` are disjoint from every sibling folder; `graph/graph-canvas/`
belongs to the canvas spec, and `workflow/`, `board/`, `studio/`, `chat/`, `memory/`, `recovery/`,
`workspaces/` and `src/gen-ui` stay untouched except the two named consumer lines.

**Open questions:** none blocking - the two-row scope, the folder names, the theme shapes, the
`dcf-` ids and the settled colour mapping are recorded above and do not stop the deliverable.

## Differences from the source

None - no visual design source binds this change; the current component state is evidence, and
the contract in `decaf-angular-component` defines the target.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Coordinator correction, 2026-12-16: row 83 is above the solo benchmark and gets its own spec; row 84 pairs with the next pending row (85); the board-page gate's row-83 pending pin is relaxed; `#2563eb` -> `primary-*` is settled from code precedent.
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 84-85, `evidence/inventory.tsv` rows 84-85, `check-roadmap.mjs`).
- Previous slices (same shape): `entry-component-contract-port-harness-graph-canvas-mini/` (row 83, sibling), `entry-component-contract-port-harness-block-palette/`, `entry-component-contract-port-workspace-picker/` (the picker analog) and `entry-component-contract-port-scoped-credentials-integrations/` (the panels hosted by project settings).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md`, `decaf-angular-styling` (palette, dark, text-field focus pattern, global reduced motion), `decaf-angular-storybook`, `decaf-angular-testing`.
- Mini current state: `src/harness-ui/graph/run-graph-mini.component.ts` (237 lines; selector 29, `OnPush` 31, imports 32, host metadata 33, template 34-105, styles 106-168 with 13 rule blocks and no media block, `eslint-disable` 170, class 171-237; inputs 176-179; signals 181-183; computeds 185-202; `load` 220-236; 4 `color-mix` and 9 `--dcf-alias-*` references; no hex); spec `run-graph-mini.component.spec.ts` (105 lines, 7 tests; `.harness-run-graph__*` queries); story `src/stories/harness-ui/harness-run-graph-mini.stories.ts` (118 lines, 8 exports, `Dark mode` 94-117) and its 3-test story spec.
- Project settings current state: `src/harness-ui/projects/harness-project-settings.component.ts` (631 lines; selector 37, `OnPush` 39, imports list 40-46, host metadata 47, template 48-236, styles 237-392 with 28 rule blocks and 1 media block, `eslint-disable` 394, class 395-631; signals 403-413; `selectedProject` 415; `form` 419; public methods 437-543; private 561-630; `#ffffff`, 5 `color-mix` and 30 `--dcf-alias-*` references; ids 65, 126, 138, 143, 158; testids 68, 109, 170, 183, 192, 206); spec `harness-project-settings.component.spec.ts` (519 lines, 18 tests; class queries at 69, 74, 80, 98-126, 254; `componentStyles` reads at 199-201 and 494-497); story `src/stories/harness-ui/harness-project-settings.stories.ts` (7 exports at 35, 37, 50, 69, 78, 89, 98; play selector `.harness-project-settings__saved` at 64) and its 2-test story spec.
- Consumers: `src/harness-ui/public-api.ts:296` (mini) and `:256` (project settings); `src/harness-ui/workspaces/harness-workspace-session.page.ts:20` (mini import), `:45` (imports list) and `:290` (host element); `src/app/pages/harness/projects/projects.page.ts:12` (settings import), `:31` (imports list) and `projects.page.html:12` (host element); app specs `workspace-session.page.spec.ts:130-133`, `projects.page.spec.ts:14` (import), `:122`/`:135` (class selectors) and `:137` (`#settings-description`); tag-only queries that stay unchanged: `harness-workspace-session.page.spec.ts:258`, `harness-workspace-session-page.stories.ts:107`.
- Shared helper and types: `src/harness-ui/graph/graph-layout.ts` (301 lines) unchanged; `src/harness-ui/api/types.ts` (`TaskGraphView` 215, `ProjectView`, `WorkspaceView`, `ProjectVisibility`, `UpdateProjectRequest`); `HarnessUiApi.projects/workspaces/updateProject/assignProjectWorkspace/clearProjectWorkspace` in `src/harness-ui/api/harness-api.service.ts`.
- i18n catalogs: `src/lib/i18n/data/en.json` and `pt.json` already hold every rendered key - mini: `harness.graph.miniTitle|miniSummary|loading|empty` plus `harness.graph.status.*` (7); settings: `harness.projects.settingsTitle|loading|empty`, `harness.projects.field.{project,workspace,branch,visibility,description}`, `harness.projects.card.{noWorkspace,noBranch,noDescription}`, `harness.projects.visibility.{private,team,public}`, `harness.projects.workspace.{confirm,reassignConfirm,unassignConfirm}` and `harness.common.{cancel,edit,save,saved}`; en and pt share the key set; no key is added.
- Contract analog: `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:1-110`; `src/harness-ui/projects/harness-workspace-picker/harness-workspace-picker.component.spec.ts:31-52` and `:225-256`; `src/lib/shared/interfaces.ts:194`; `src/lib/services/media/media.service.ts:39`; `src/lib/shared/constants.ts:297`.
- `@decaf-ts/for-angular` reference checkout: searched on 2026-12-16 for `RunGraphMini`, `HarnessProjectSettings`, `run-graph-mini` and `harness-project-settings`; matches only in catalog and handover documentation, no component source.
