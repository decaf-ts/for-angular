# Entry component contract port — harness-ui slice: projects page

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap row 86 of the shared `entry-component-contract-port` inventory, the
`HarnessProjectsPage` (`ngx-decaf-harness-projects-page`, added 2026-12-09 in `590cdd72`), the
first `pending` in-scope row in roadmap order after rows 84-85:

- 1774 lines at `src/harness-ui/projects/harness-projects-page.component.ts`: selector at 44,
  `OnPush` already declared at 46, imports `[DcfTranslatePipe, ReactiveFormsModule,
  HarnessWorkspacePickerComponent]` at 47, `host: { class: 'harness-projects' }` at 48, inline
  template at 49-592 (544 lines), inline styles at 593-1303 (711 lines, about 90 rule blocks and
  5 `@media` blocks: 1280 px, 1024 px twice, 640 px and reduced motion), and the class at
  1305-1774. No inputs and no outputs; 13 signals (1315-1327), 7 computeds (1329-1380, plus the
  `form` at 1486), 21 public methods (1392-1499 and 1519-1750) and 7 private helpers (1383, 1501,
  1409, 1417, 1752, 1763, 1771). No `theme.ts`, no README, no `@Dynamic()`, no
  `IDecafComponent`; hooks are the `.harness-projects__*` classes, 14 static data-testids
  (`projects-new`, `projects-summary`, `projects-inspector`, `project-form` and its five field
  testids, the three workspace-confirm testids, `project-form-save|-cancel`), four dynamic testids
  (`project-nav-<id>`, `project-card-<id>`, `project-edit-<id>`, `project-activity-<id>`) and
  seven project-authored ids (`project-dialog-title`, `project-name`, `project-key`,
  `project-description`, `project-branch`, `project-visibility`, the picker `controlId`
  `project-workspace`, plus the dynamic `project-card-name-<id>`). Off-palette `#ffffff` (627),
  `#fff` (932, 1125) and a runtime `linear-gradient(hsl(...))` in `projectMarkStyle` (1482) bound
  through three `[style.background]` bindings (114, 208, 316); 22 `color-mix` literals, 125
  `--dcf-alias-*` references and Canvas/CanvasText/Highlight/GrayText/Mark/LinkText/ActiveText
  fallbacks.
- 1774 lines is above the program's solo benchmark (the 1144-line component that made rows
  81-82 take their own specs; coordinator correction 2026-12-16), so this spec is projects-page
  only. Row 87 (`HarnessWorkspaceFilesTab`, 437 lines) follows in the next spec.
- Its unchanged API layer is `src/harness-ui/api/types.ts` (`ProjectView`, `TaskView`,
  `WorkspaceView`, `CreateProjectRequest`, `UpdateProjectRequest`, `ProjectVisibility`) and
  `HarnessUiApi` (`projects`, `tasks`, `workspaces`, `aiCostRows`, `createProject`,
  `updateProject`, `assignProjectWorkspace`, `clearProjectWorkspace`); its only child component
  is the already-ported `HarnessWorkspacePickerComponent` (`projects/harness-workspace-picker/`).
  Its spec (579 lines / 19 tests) passes today, and its story (116 lines / 8 exports with the
  closing `Dark mode`) plus its 2-test story spec are green.

It cannot be themed through the shared class-slot contract, registered through the decaf dynamic
registry, or follow the media service's dark palette like every other contract-compliant
component; three of its tests read inline CSS from the `.ts` file (`componentStyles` at spec
lines 237, 290), so the styles cannot move until the tests move with them; and the component
contract forbids the `[style.background]` bindings the per-project gradient needs, so the mark
colour must become a palette tone selected from the theme.

When this ships, the projects page lives in its own folder with the six contract artifacts, its
look comes from `theme.ts` slots with palette-only Tailwind classes in light and dark, it
registers and reacts to the dark palette like the rest of the library, its spec selects stable
testids and proves the theme through the DOM, its story keeps every export with the closing
`Dark mode`, the app page imports it from the folder path, and its README documents the API,
behavior rules and gotchas.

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
`workflow/harness-workflow-canvas/`, `board/harness-board-page/` and `graph/graph-canvas/`):
external template and styles, `theme.ts` class slots, `IDecafComponent`, `@Dynamic()`, README
and the canonical story with the closing `Dark mode` story. No new abstraction is introduced.
The rules that change an outcome stay in the component class: the summary counts, the search
filter, the selected-project fallback, the per-project task metrics and health tone, the money
formatting, the initial and mark-tone derivation, and the create/update workspace confirmation
state machine plus save pipeline.

1. `HarnessProjectsPage` (exists) renders through
   `harness-projects-page/harness-projects-page.component.html` (new), which binds the slots of
   `harness-projects-page/theme.ts` (new) and the `elementClass()` root string.
2. `harness-projects-page/harness-projects-page.component.scss` (new) holds only the current
   `:host` structural block (`display: block`, `height: 100%`, `min-height: 0`, `overflow-y:
   auto`, `overflow-x: hidden`; the host text colour moves into the root slot).
3. `src/harness-ui/public-api.ts` (exists) re-exports the class from its folder path.
4. out: the same selector, the same no-input/no-output surface, the same `HarnessUiApi` calls,
   the same routing-free DOM structure, roles, aria attributes and `harness.projects.*`/
   `harness.common.*` translation keys; the additive testids, the `dcf-` ids and the theme slots
   are the new hook surface. The one deliberate contract change: `projectMarkStyle` is replaced
   by `projectMarkTone` returning a palette tone class from `theme.markTones`, because a static
   `[style.background]` binding and a runtime `hsl()` colour are both forbidden by the component
   contract (flagged in `REPORT.md`).

```mermaid
flowchart LR
    A["HarnessProjectsPage (exists)"] --> B["harness-projects-page/harness-projects-page.component.html (new)"]
    B --> C["harness-projects-page/theme.ts (new)"]
    A --> D["harness-projects-page/harness-projects-page.component.scss (new)"]
    A --> E["HarnessWorkspacePickerComponent (exists, ported)"]
    A --> F["HarnessUiApi (exists, unchanged)"]
    G["src/harness-ui/public-api.ts (exists)"] --> A
    H["app projects.page.ts (exists)"] --> A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - the selector, the no-input/no-output surface, every signal/computed/method (except the styling-only `projectMarkStyle` -> `projectMarkTone`), the DOM order, roles, aria wiring, labels and i18n keys keep their names and behavior; only the file location, the styling source, the mark-tone mechanism, six project-authored ids and the hook surface change |
| stored data | nothing to migrate - the page reads `ProjectView`/`TaskView`/`WorkspaceView`/`HarnessCostRow` and writes through `createProject`, `updateProject`, `assignProjectWorkspace`, `clearProjectWorkspace`; no shape changes |
| readers | `src/harness-ui/public-api.ts` re-exports the class from its folder path; `src/app/pages/harness/projects/projects.page.ts` and `projects.page.spec.ts` import it from the folder; the app spec and the story `Selection` play read the active state through `aria-current`; the moved spec selects the testids; the entry README gains one statement |

Data: none - the page renders API projections; the only stored shapes are the API contracts in
`src/harness-ui/api/types.ts`, which do not change.

## Surface

None - nothing is consumed outside: no route, service, fetch or persisted shape is added. The
selector `ngx-decaf-harness-projects-page`, the exported class name, the absence of inputs and
outputs and the rendered keys keep their names and types. The only public-contract detail that
moves is the module path of the class, which the entry re-exports unchanged and every in-repo
importer updates in the same slice; the additive testids are the new hook surface.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts`
pattern, `@Dynamic()`, `IDecafComponent`, the secondary entry and the stable-testid convention
already exist in the repository.

## Slices

Two slices, each independently verifiable and committed separately.

1. **S1 - `HarnessProjectsPage` contract (criteria 1-11).** Move
   `src/harness-ui/projects/harness-projects-page.component.{ts,spec.ts}` into
   `src/harness-ui/projects/harness-projects-page/`; extract the template and the `:host` block;
   create `theme.ts`; bind every class through the theme and the root through `elementClass()`;
   replace the runtime gradient with `theme.markTones` through `projectMarkTone`; delete every
   off-palette hex, `color-mix` literal, `--dcf-alias-*` fallback and Canvas/CanvasText/
   Highlight/ActiveText/GrayText/Mark/LinkText keyword; add the stable testids and `dcf-` ids;
   add `@Dynamic()`, `IDecafComponent` and the dark-palette effect; update the spec (folder
   path, testids, theme contract, contract surface, dark mode, the three inline-CSS claims, the
   active-state hook), the app page import, the app spec and the story `Selection` play; write
   the component README; update the `public-api.ts` projects-page export line; relax the
   workspace-picker gate's flat importer pin on this component (flagged). Verification: the
   scoped lib run, the app run and the contract gate.
2. **S2 - entry README, evidence, roadmap, gates (criteria 12-15).** Add the entry README
   statement naming `HarnessProjectsPage`, fill the evidence index with the real gate output,
   keep the shared roadmap row current, update `REPORT.md`, and run every gate.

**Sequence at the shared files.** `src/harness-ui/public-api.ts` (the projects-page export line
255), `src/harness-ui/README.md` (one additive statement),
`src/app/pages/harness/projects/projects.page.ts` (the projects-page import line 13) and
`projects.page.spec.ts` (the import line 15 and the one `is-active` assertion) are shared with
the sibling slices: rows 80-81 are already implemented and committed in this checkout, rows 78-79
are in review, and rows 82-85 have their specs written (row 85's spec, implemented later, owns
the project-settings import line 12 and the settings selectors in the app spec; rows 83-85 own
the mini/project-settings export lines 256 and 296). Every edit here is additive on this spec's
own lines - replace only the projects-page export line and import lines, add only the
`HarnessProjectsPage` name, touch only the projects-page active-state assertion - and never
reword, reorder or revert another slice's line. If a sibling's change is present, it stays.
`api/types.ts`, `api/harness-api.service.ts`, `api/errors.ts`,
`testing/harness-ui-testing.ts` and every sibling product folder are untouched.

Rows 86 is ported by one implementer in two slices, never in parallel: S1 creates
`projects/harness-projects-page/` and touches the two shared entry files plus the two app files,
and S2 updates the shared prose and the gates.

## Criteria

### S1: HarnessProjectsPage (P1)

The projects page reaches the contract layout, styling source and registration contract without
changing its behavior, and its host page, app spec and story select stable hooks.

**Acceptance Criteria**

1. The system SHALL place `HarnessProjectsPage` in
   `src/harness-ui/projects/harness-projects-page/` with
   `harness-projects-page.component.ts`, `harness-projects-page.component.html`,
   `harness-projects-page.component.scss`, `theme.ts`, `harness-projects-page.component.spec.ts`
   and `README.md`; the flat `src/harness-ui/projects/harness-projects-page.component.{ts,spec.ts}`
   SHALL be gone and `src/harness-ui/public-api.ts` SHALL export `HarnessProjectsPage` from
   `./projects/harness-projects-page/harness-projects-page.component`.
2. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
   `template:` or `styles:` property and no `host` metadata; the `.scss` SHALL hold only the
   current `:host` structural block (`display: block`, `height: 100%`, `min-height: 0`,
   `overflow-y: auto`, `overflow-x: hidden`; the host text colour moves into the root slot) and
   no component class rule, media query, keyframes block or colour declaration.
3. The component SHALL keep its public contract: selector `ngx-decaf-harness-projects-page`; no
   inputs and no outputs; the signals `projects`, `tasks`, `workspaces`, `costRows`, `search`,
   `selectedProjectId`, `loading`, `error`, `saving`, `formError`, `mode`, `editingId` and
   `pendingReassign`; the computeds `summary`, `filteredProjects`, `selectedProject`,
   `totalSpend`, `runningByProject`, `blockedByProject` and `openByProject`; the non-nullable
   `form` (`name`, `key`, `description`, `workspaceId`, `defaultBranch`, `visibility`); the
   public methods `onSearch`, `selectProject`, `workspaceLabel`, `spendFor`, `agentsFor`,
   `topAgent`, `healthTone`, `healthLabel`, `initials`, `projectMarkTone`, `loadWorkspaces`,
   `load`, `loadTasks`, `startCreate`, `startEdit`, `cancel`, `confirmReassign`,
   `cancelReassign`, `save`, `onOverlayClick` and `onDialogKey`; the private `countByProject`,
   `loadCosts`, `money`, `projectCost`, `rememberTrigger`, `restoreTrigger` and `focusName`;
   the kept `OnPush` strategy (already declared, never added or removed by this port); the class
   and member JSDoc SHALL stay current, and the 19 existing behavior tests SHALL stay and drive
   the component through the rendered DOM. `projectMarkStyle` is the single deliberate rename
   (see criterion 5); `healthTone`'s return type keeps `'success' | 'warning' | 'danger'`
   (declared as the `ProjectHealthTone` alias in `theme.ts`).
4. The `theme.ts` module SHALL expose `IHarnessProjectsPageTheme` and
   `harnessProjectsPageTheme` (`as const satisfies`) with the 90 scalar slots `root`, `header`,
   `title`, `button`, `buttonGhost`, `state`, `stateError`, `summary`, `metric`, `metricLabel`,
   `metricValue`, `statSub`, `list`, `card`, `cardActive`, `cardHit`, `itemName`, `itemKey`,
   `itemDescription`, `cardFacts`, `fact`, `factTerm`, `factValue`, `pill`, `link`, `layout`,
   `sidebar`, `sidebarHead`, `sidebarTitle`, `search`, `navSection`, `nav`, `navItem`,
   `navItemStatic`, `navItemActive`, `navName`, `navTrail`, `dot`, `sidebarFoot`, `main`,
   `projHead`, `mark`, `projIdentity`, `projRepo`, `kpis`, `mini`, `miniValue`, `miniLabel`,
   `health`, `projFoot`, `cardTitle`, `activity`, `activityHead`, `tableWrap`, `table`,
   `tableHead`, `tableCell`, `tableStrong`, `mono`, `inspector`, `inspectorHead`,
   `inspectorSub`, `inspectorBody`, `chipRow`, `fieldBlock`, `fieldLabel`, `member`, `avatar`,
   `memberName`, `memberRole`, `seg`, `segItem`, `segItemActive`, `muted`, `rowline`,
   `rowlineLabel`, `rowlineDesc`, `inspectorAction`, `overlay`, `dialog`, `form`, `formTitle`,
   `formError`, `formWide`, `formActions`, `confirm`, `confirmText`, `field`, `fieldControl`
   and `fieldTextarea`, plus the `healthDot` record keyed by `ProjectHealthTone` (3 entries), the
   `pillTone` record keyed by `ProjectHealthTone` (3 entries) and the `markTones` readonly array
   (5 entries); every record entry SHALL repeat the base classes it composes; `theme.ts` SHALL
   also hold the component-specific `EditorMode` and `ProjectHealthTone` type aliases; the
   component SHALL expose `protected readonly theme: IHarnessProjectsPageTheme =
   harnessProjectsPageTheme`; the component spec SHALL walk every scalar slot, every record
   entry and every mark tone through the rendered DOM, reading each class string from the theme
   constant and never hardcoding it.
5. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex
   values (`#ffffff`, `#fff` and the runtime `hsl()` gradient included), zero `color-mix`
   literals, zero Canvas, CanvasText, Highlight, ActiveText, GrayText, Mark or LinkText
   keywords, zero `--dcf-alias-*` fallbacks, zero `[style.background]` bindings and zero
   relative `src/lib` imports; every colour SHALL be a Tailwind palette utility with its
   `dark:` counterpart in the same class string, muted text SHALL be `text-gray-500
   dark:text-gray-400`, surfaces `bg-white dark:bg-white/[0.03]`, borders `border-gray-200
   dark:border-gray-700`, the brand blue maps to `primary-*`, state colours to
   `success-*`/`warning-*`/`error-*` and neutrals to `gray-*`; `#ffffff`/`#fff` become
   `text-white`; the per-project gradient becomes `projectMarkTone(project)` selecting one of
   the five `theme.markTones` palette backgrounds bound with `[ngClass]` on the mark and avatar;
   text-like fields (`search`, `fieldControl`, `fieldTextarea`) follow the styling skill's single
   focus pattern (`focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20
   focus:outline-hidden` plus the dark variants), while buttons, links, the card hit area and the
   table wrap keep their `focus-visible` outline; the 1280/1024/640 px layouts are
   `max-[1280px]:`/`max-[1024px]:`/`max-[640px]:` utilities (the layout becomes a three-to-two-
   to-one column grid, the inspector spans the full row under 1280 px, the sidebar becomes a
   wrapped row under 1024 px, the list becomes two then one column, the summary two columns and
   the form one column under 640 px, and the root padding tightens under 640 px); the
   `prefers-reduced-motion` block and the two dead class rules (`__item-main`, `__stat`) are
   gone (the global `a11y.scss` guard covers motion); the six per-element focus rules
   consolidate onto the slots that carry them.
6. The template SHALL keep every translated label, `aria-busy`, the `role="status"` loading,
   empty and filtered-empty states, the `role="alert"` error and workspace confirmation,
   `aria-live="polite"`, the `role="dialog"` with `aria-modal` and its `aria-labelledby`, the
   Escape/Tab dialog keyboard wiring, the `role="list"` lists, the `role="group"` focusable
   activity table wrap with `tabindex="0"`, the card hit area `aria-labelledby`/`aria-current`,
   the nine `aria-label` groups, the picker bindings (`controlId`, `testIdPrefix`,
   `[workspaces]`), the `scope`d table headers and every `harness.projects.*`/
   `harness.common.*` key; SHALL keep the 14 existing static testids (`projects-new`,
   `projects-summary`, `projects-inspector`, `project-form`, `project-form-name`,
   `project-form-key`, `project-form-description`, `project-form-branch`,
   `project-form-visibility`, `project-workspace-confirm`, `project-workspace-confirm-button`,
   `project-workspace-confirm-cancel`, `project-form-save`, `project-form-cancel`) and the four
   dynamic testids (`project-nav-<id>`, `project-card-<id>`, `project-edit-<id>`,
   `project-activity-<id>`); SHALL add the static testids `harness-projects-page` on the root,
   `projects-header`, `projects-state` on the loading/empty/filtered-empty states,
   `projects-error`, `projects-search`, `projects-metric`, `projects-metric-label`,
   `projects-metric-value`, `projects-list`, `projects-sidebar`, `projects-activity`,
   `projects-table`, `project-dialog`, `project-form-error`, `project-card-name`,
   `project-card-key`, `project-card-visibility` and `project-fact`; SHALL add
   `[attr.aria-current]` on the active sidebar nav button; SHALL prefix the project-authored ids
   with `dcf-` (`dcf-project-dialog-title`, `dcf-project-name`, `dcf-project-key`,
   `dcf-project-description`, `dcf-project-branch`, `dcf-project-visibility`, the picker
   `controlId` `dcf-project-workspace` and the dynamic `dcf-project-card-name-<id>`) and update
   every matching `for`, `aria-labelledby` and `aria-controls` reference; and SHALL keep the
   hosted `ngx-decaf-harness-workspace-picker` element with its current bindings.
7. The component SHALL preserve every behavior: the projects load with the first project
   selected, the workspace catalog and cost rows loads (with their empty/ignored failure
   fallbacks), the loading, error-with-retry, empty and filtered-empty states; the summary
   counts and their derived sub-lines; the search filter over name, key and description; the
   project card facts, KPIs, health tone and the inspector (members, credentials hint, workspace,
   branch, spend) refreshed on selection; the create and edit dialog (prefill, focus restore,
   Escape close, Tab trap, backdrop close); create through `createProject` with the workspace in
   the body and reload; edit through `updateProject` then `assignProjectWorkspace` (first
   assignment direct, `reassignConfirmed` passed after confirmation, reassign and unassign
   confirmed inline, cancel aborting the save, the disabled-while-saving states); and the
   axe-clean grid and open-dialog renders. The 19 behavior tests SHALL pass.
8. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-harness-projects-page-<generated value>`, a `locale` model, a `refreshing`
   model, an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining
   the root slot with caller classes; the component SHALL carry `@Dynamic()`; its imports SHALL
   include `CommonModule` for the `[ngClass]` bindings; and it SHALL toggle
   `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
   `untracked`; the moved spec SHALL add the theme-contract, `IDecafComponent`-surface and
   dark-mode tests.
9. The system SHALL update every in-repo consumer of the projects page:
   `src/harness-ui/public-api.ts` SHALL export it from the folder path;
   `src/app/pages/harness/projects/projects.page.ts:13` SHALL import it from the folder path;
   `projects.page.spec.ts` SHALL import it from the folder path and assert the active sidebar
   nav through `[aria-current="true"]` instead of the `is-active` class;
   `src/stories/harness-ui/harness-projects-page.stories.ts` SHALL keep its 8 exports and its
   closing `Dark mode`, re-pointing the `Selection` play's active-state assertion to
   `aria-current` (its other plays already select surviving testids); the moved spec SHALL
   import `../../testing/harness-ui-testing` and `./theme`, select the new testids and ids
   instead of `.harness-projects__*`, replace the three inline-CSS reads (the list grid becomes
   a `list` theme-slot assertion carrying the three column variants, the textarea min-height
   becomes a `fieldTextarea` slot assertion) and add the theme-contract,
   `IDecafComponent`-surface and dark-mode tests; no file SHALL import the flat path or select
   `.harness-projects__*`.
10. The component README SHALL document what it is, the consumer API (no inputs, no outputs, the
    shared `IDecafComponent` members), the API flow (`projects`, `tasks`, `workspaces`,
    `aiCostRows`, `createProject`, `updateProject`, `assignProjectWorkspace`,
    `clearProjectWorkspace`), the workspace confirmation rule, the data-testid and `dcf-` id
    contract, the `harness.projects.*` key groups, the gotchas (runtime-free palette mark tones,
    1280/1024/640 collapses, the focus restore, the card hit area) and the scoped spec command.
11. The shared contracts SHALL stay unchanged: `src/harness-ui/api/types.ts`,
    `src/harness-ui/api/harness-api.service.ts`, `src/harness-ui/api/errors.ts`,
    `src/harness-ui/testing/harness-ui-testing.ts` and the ported
    `projects/harness-workspace-picker/` folder keep their shapes and helpers; the
    workspace-picker gate's importer pin on the projects page SHALL be relaxed to the folder
    path (`../harness-workspace-picker/harness-workspace-picker.component`) in the same change,
    and the relaxation SHALL be flagged in `REPORT.md`.

### S2: entry README, evidence, roadmap and gates (P1)

The page is proven by the contract gate, the deterministic specs and the recorded gate commands,
with the shared prose files and the series guide kept current.

12. The entry `src/harness-ui/README.md` SHALL name `HarnessProjectsPage` among the components
    converted to the `theme.ts` contract while keeping the remaining-inline parity statement
    true; the edit SHALL be additive on this slice's lines and SHALL NOT reword or revert
    another slice's statement.
13. The evidence index SHALL record the scoped lib unit run, the app unit run, lint, the spec
    typecheck, the lib typecheck, both contract-gate modes, the relaxed workspace-picker gate and
    the parent roadmap gate with their exit status at the reviewed HEAD.
14. The shared roadmap row 86 SHALL read
    `in spec entry-component-contract-port-harness-projects-page` in `roadmap.md` and
    `evidence/inventory.tsv`, row 85 SHALL stay assigned to the sibling spec
    `entry-component-contract-port-harness-run-graph-mini-project-settings`, row 87 SHALL stay
    outside this spec, and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
    and
    `node workdocs/ai/specs/features/entry-component-contract-port-harness-projects-page/check-harness-projects-page-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
15. The scoped lib unit run SHALL pass the moved projects-page spec (the 19 behavior tests plus
    the theme-contract, `IDecafComponent`-surface and dark-mode tests) and its story spec (2
    tests), the app unit run SHALL pass with the re-pointed `projects.page.spec.ts`, and the lint
    gate and the two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| `HarnessWorkspaceFilesTab` (row 87, 437 lines) | The next pending row; 1774 lines is above the program's solo benchmark, so this spec is projects-page only (coordinator correction 2026-12-16) |
| `HarnessWorkspacesPage` (row 88) and every other harness-ui or gen-ui row | They follow from the roadmap |
| The graph editor rows (`src/diagrams/components/graph/**`, rows 101/130-131/134/138-159/162-173) | Program scope excludes the graph editor (owner decision 2026-12-16, "nao pow, nao inclui graph!") |
| Changing `ProjectView`, `TaskView`, `WorkspaceView`, `CreateProjectRequest`, `UpdateProjectRequest`, `ProjectVisibility` or `HarnessCostRow` | The port preserves the API contracts |
| Changing `HarnessUiApi` calls or the fake/story APIs | The component keeps calling the existing methods with the same arguments |
| Changing the ported `HarnessWorkspacePickerComponent` | It is a delivered sibling; this page only hosts it by tag with the same bindings |
| Renaming the selector, class name, signals, computeds or methods | They are the proven public contract; the only rename is the styling-only `projectMarkStyle` -> `projectMarkTone`, forced by the palette-only contract |
| Adding `ChangeDetectionStrategy.OnPush` | The component already declares it; POLICY 2026-12-16 makes it optional on existing components and this port keeps it |
| Rewriting the page layout or the dialog mechanism | Structure preservation: the port aligns styling and registration, not the composition |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, the app run, lint and the two typechecks settle this delivery |
| Screenshots or capture files | POLICY 2026-12-16: no before/after screenshots |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| One component in this spec | Row 86 only (`HarnessProjectsPage`, 1774 lines) | 1774 lines is above the program's 1144-line solo benchmark; the coordinator correction of 2026-12-16 gives a very large component its own spec and row 87 waits for the next spec | y |
| Folder move | `src/harness-ui/projects/harness-projects-page/` | The component skill scopes `theme.ts` to one component; every delivered harness-ui slice moved its flat files into folders, and the roadmap rule moves a flat component into `<area>/<name>/` | n |
| Theme shape | 90 scalar slots plus `healthDot` over `ProjectHealthTone` (3), `pillTone` over `ProjectHealthTone` (3) and `markTones` (5) | Derived rule by rule from the current stylesheet (about 90 rule blocks): states fold into the base slot strings, the two tone maps become records keyed by the existing health union, and the five mark tones replace the runtime gradient while keeping a per-project colour identity | n |
| `projectMarkStyle` replacement | `projectMarkTone(project): string` selecting `theme.markTones[hash % 5]` bound with `[ngClass]` on the mark and avatar | The component contract forbids static `[style.background]` bindings and off-palette colours; the `hsl()` gradient is an off-palette runtime colour and cannot live in `theme.ts`. The hash stays, so the tone is stable per project name | n |
| Brand colour mapping | `--dcf-alias-brand-primary`/`Highlight` -> `primary-*`; success -> `success-*`; warning -> `warning-*`; danger -> `error-*`; neutrals -> `gray-*`; `#ffffff`/`#fff` -> `text-white` | Settled from code precedent (coordinator direction 2026-12-16, delivered harness slices) and the styling skill's palette; no owner question | y |
| Active-state hook | The active nav button carries `[attr.aria-current]` (like the card hit area) and the `navItemActive` slot carries a `dcf-harness-projects__nav-item--active` hook; the app spec and story play assert `aria-current` | The `is-active` class fails the `dcf-` prefix rule, and every consumer asserting it must move with the port; `aria-current` is the semantic state a11y already expects for a current item | n |
| Additive testids and `dcf-` ids | The 15 existing testids and four dynamic patterns stay; 18 static testids are added; the six static ids, the picker `controlId` and the dynamic card-name id gain the `dcf-` prefix | The styling skill prefixes project-authored ids with `dcf-`; the spec, the app spec and the story plays select old classes, ids and the `is-active` class today, and stable testids keep every gesture proven | n |
| `@decaf-ts/for-angular` counterpart | None with source; the reference checkout names the tag only in catalog and handover documentation | The owner asked to check before porting; the checkout was searched on 2026-12-16 and holds no component source, so there is no partially migrated implementation to compare | y |
| App run scope | `npm run test:app` proves the re-pointed `projects.page.spec.ts` | The owner rule names `npm run test:app` as the app command and the suite is green at the planning tree (75 files, 439 tests) | n |

**Parallel safety.** The slice runs in this checkout, where rows 80-81 are already implemented and
committed, rows 78-79 are in review and rows 82-85 have their specs written; every slice touches
`src/harness-ui/public-api.ts`, `src/harness-ui/README.md`,
`src/app/pages/harness/projects/projects.page.ts` and `projects.page.spec.ts`, which this spec
edits additively on its own lines. The product folder `projects/harness-projects-page/` is
disjoint from every sibling folder; `projects/harness-project-settings.component.ts` (row 85),
`projects/harness-workspace-picker/`, `projects/harness-scoped-credentials/`,
`projects/harness-scoped-integrations/`, `graph/`, `board/`, `workflow/`, `studio/`, `chat/`,
`memory/`, `recovery/`, `providers/`, `workspaces/` and `src/gen-ui` stay untouched except the
two named consumer lines.

**Open questions:** none blocking - the solo scope, the folder name, the theme/tone shape, the
`dcf-` ids and the active-state hook are recorded above and do not stop the deliverable.

## Differences from the source

None - no visual design source binds this change; the current component state is evidence, and
the contract in `decaf-angular-component` defines the target. The single deliberate behavioral
detail is the mark tone (criterion 5): the per-project hue gradient becomes a stable palette tone
because the contract forbids the runtime colour; it is flagged in `REPORT.md`.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` row 86, `evidence/inventory.tsv` row 86, `check-roadmap.mjs`); the delivered slice templates under `workdocs/ai/specs/.history/` and the in-flight slices under `entry-component-contract-port-harness-graph-canvas-mini/` (row 83, solo precedent) and `entry-component-contract-port-harness-run-graph-mini-project-settings/` (rows 84-85, freshest).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract, secondary-entry rules, native-control reuse, README, no `[style.*]`), `decaf-angular-styling` (palette, dark, text-field focus pattern, `dcf-` hooks, global reduced motion), `decaf-angular-storybook` (closing `Dark mode`, module JSDoc characteristics, plays), `decaf-angular-testing` (theme slot proof through the DOM).
- Current state: `src/harness-ui/projects/harness-projects-page.component.ts` (1774 lines; selector 44, `OnPush` 46, imports 47, host metadata 48, template 49-592, styles 593-1303 with about 90 rule blocks and 5 media blocks at 1182, 1190, 1278, 1283 and 1297, class 1305-1774; signals 1315-1327; `summary` 1329; `filteredProjects` 1350; `selectedProject` 1361; `totalSpend` 1366; `runningByProject` 1368; `blockedByProject` 1369; `openByProject` 1371; `countByProject` 1383; `onSearch` 1392; `selectProject` 1396; `workspaceLabel` 1400; `money` 1409; `projectCost` 1417; `spendFor` 1421; `agentsFor` 1425; `topAgent` 1434; `healthTone` 1451; `healthLabel` 1457; `initials` 1468; `projectMarkStyle` 1478; `form` 1486; constructor 1495; `loadCosts` 1501; `loadWorkspaces` 1519; `load` 1529; `loadTasks` 1557; `startCreate` 1573; `startEdit` 1597; `cancel` 1614; `confirmReassign` 1626; `cancelReassign` 1634; `save` 1647; `onOverlayClick` 1716; `onDialogKey` 1726; `rememberTrigger` 1752; `restoreTrigger` 1763; `focusName` 1771; off-palette `#ffffff` 627 and `#fff` 932/1125; `hsl()` gradient 1482; 22 `color-mix` and 125 `--dcf-alias-*` references; `[style.background]` at 114/208/316); spec `harness-projects-page.component.spec.ts` (579 lines, 19 tests; `.harness-projects__*` queries; `componentStyles` at 237, 290; `is-active` at 130-134 story/app assertions); story `src/stories/harness-ui/harness-projects-page.stories.ts` (116 lines, 8 exports, `Selection` play 37-45 asserting `is-active`, `CreateDialog` 47-55, `EditDialog` 57-68, `Dark mode` 99-116) and its 2-test story spec.
- Consumers: `src/harness-ui/public-api.ts:255`; `src/app/pages/harness/projects/projects.page.ts:13` and its imports list; `src/app/pages/harness/projects/projects.page.spec.ts:15` (import), `:122-133` (nav click and the `is-active` assertion); story plays at `harness-projects-page.stories.ts:40-43`.
- Shared contracts and helpers: `src/harness-ui/api/types.ts` (`ProjectView`, `TaskView`, `WorkspaceView`, `CreateProjectRequest`, `UpdateProjectRequest`, `ProjectVisibility`); `src/harness-ui/api/harness-api.service.ts` (`projects` 1300 region, `tasks`, `workspaces`, `aiCostRows` 1373, `createProject`, `updateProject`, `assignProjectWorkspace`, `clearProjectWorkspace`); `src/harness-ui/ai/types.ts:225` (`HarnessCostRow`); `src/harness-ui/testing/harness-ui-testing.ts:151` (`mountHarness`), `:168` (`harnessRoot`), `:199` (`normalizeText`), `:236` (`buttonByText`), `:256` (`expectNoAxeViolations`), `createFakeHarnessApi`, `harnessTestProviders`, `projectView`, `taskView`, `workspaceView`; the picker analog `src/harness-ui/projects/harness-workspace-picker/` and its spec (`expectSlotRendered` 31-37, `mediaProvider` 39-52, contract tests 225-256); `src/lib/shared/interfaces.ts:194` (`IDecafComponent`); `src/lib/services/media/media.service.ts:39` (`NgxMediaService`); `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`).
- i18n catalogs: `src/lib/i18n/data/en.json` and `pt.json` already hold every rendered key - the `harness.projects.*` groups (title, new, loading, empty, emptyFiltered, search, createTitle, editTitle, editNamed, sidebar.* 8, summary.* 5, stat.* 4, card.* 10, table.* 6, health.* 3, inspector.* 17, field.* 6, visibility.* 3, workspace.* 2) and `harness.common.{cancel,edit,retry,save}`; en and pt share the key set; no key is added.
- Sibling gate to relax: `workdocs/ai/specs/features/entry-component-contract-port-workspace-picker/check-workspace-picker-contract.mjs:56` pins the flat `src/harness-ui/projects/harness-projects-page.component.ts` as an importer of the picker; it moves to the folder path in this slice.
- `@decaf-ts/for-angular` reference checkout: searched on 2026-12-16 for `HarnessProjectsPage` and `harness-projects-page`; matches only in catalog and handover documentation, no component source.
