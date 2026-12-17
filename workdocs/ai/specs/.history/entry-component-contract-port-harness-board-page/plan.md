# Entry component contract port — harness-ui slice: board page

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap row 82 of the shared `entry-component-contract-port` inventory, the
`HarnessBoardPage` (`ngx-decaf-harness-board-page`, added 2026-12-09 in `590cdd72`):

- 1726 lines at `src/harness-ui/board/harness-board-page.component.ts`; imports at 1-24, the four
  presentation interfaces and `NEXT_ACTIONS` at 26-56, the class JSDoc at 58-70, the `@Component`
  metadata at 71-1134 (selector 72, `standalone` 73, `OnPush` 74, imports list 75,
  `host: { class: 'harness-board' }` 76, inline template 77-488 (411 lines), inline styles 489-1134
  (645 lines, 99 rule blocks, 4 `@media` blocks), and the class 1135-1726, which
  subscribes and registers its effects in the constructor and declares no lifecycle interface).
- One input (`projectId`) and no outputs; 14 public signals (`loading`, `error`, `actionError`,
  `busy`, `view`, `selectedId`, `costRows`, `agentProfiles`, `workflows`, `routingAgentId`,
  `routingWorkflowId`, `routeBusy`, `routeStatus`, `routeError`), 6 public computeds (`sources`,
  `columns`, `tasks`, `kanbanConfig`, `selectedTask`, `nextActions`) plus the private
  `statusToColumn`, the public methods `columnTitle`, `columnTitleFor`, `shortId`, `initials`,
  `priorityCode`, `childTasks`, `subtaskProgress`, `cardMeta`, `relativeTime`, `formatTime`,
  `isRunning`, `statusLabel`, `statusTone`, `statusGlyph`, `drawerChildren`, `costForTask`,
  `tokenSummary`, `activityFor`, `reload`, `load`, `routeLabel`, `routeKind`, `onAgentPick`,
  `onWorkflowPick`, `routeWithAgent`, `routeWithWorkflow`, `chatAboutTask`, `openSession`,
  `clearRoute`, `newTask`, `intake`, `transition`, `onMoved`, `onMoveRejected`, and the private
  helpers `taskCost`, `compactTokens`, `loadCosts`, `loadRoutingCatalogs`.
- It hosts the already-ported kanban entry by tag (`ngx-decaf-kanban-board` with the
  `ngx-decaf-kanban-card` template at template lines 139-200); 24 static data-testids and 3
  dynamic testid expressions in the template; 59 distinct `harness.board.*` / `harness.common.*`
  translation keys (all consumer-owned or present in `src/lib/i18n/data/{en,pt}.json`; no key is
  added).
- Styling: 139 `--dcf-alias-*` token references with functional-colour fallbacks
  (`Canvas`, `CanvasText`, `GrayText`, `ActiveText`, `LinkText`, `Mark`, `Highlight`), 20
  `color-mix(...)` literals, one `:host-context(body[data-ds-dark-theme])` override, four media
  blocks (641 px kanban column widths, 900 px workarea/drawer stack, 480 px padding,
  reduced-motion) and three `#fff` uses (`text-on-brand`); no `theme.ts`, no external template or
  stylesheet, no README.
- Two dead style rules with no template usage: `.harness-board__card-state` and
  `.harness-board__drawer-dismiss`.
- Its spec (`harness-board-page.component.spec.ts`, 643 lines, 24 tests) selects the root
  `.harness-board` and `.harness-board__state--error` and otherwise drives the board through
  data-testids; the app page spec (`board.page.spec.ts`, 4 tests) selects `.harness-board__alert`;
  the story plays (`harness-board-page.stories.ts`, 9 exports including the closing `Dark mode`)
  select `.harness-board__alert` twice.
- It meets none of the component contract: no external template or stylesheet, no `theme.ts`, no
  component `README.md`, no `@Dynamic()`, no `IDecafComponent`, host class metadata, and a styling
  source that cannot be themed through the class-slot contract or follow the media service's dark
  palette.

Row 82 is 1726 lines, above the program's largest delivered component (1144 lines), so the
program rules give it a spec of its own (the owner rule the palette and canvas plans already
record). Rows 78-81 are already `in spec` in their own folders and stay outside this one.

When this ships, the board page lives in its own folder with the six contract artifacts, its look
comes from component `theme.ts` slots with palette-only Tailwind classes in light and dark, it
registers through the decaf registry and reacts to the dark palette like the rest of the library,
its own spec, story and app page spec select a stable testid hook surface, and its README
documents the API, the behavior rules and the gotchas.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in
every harness-ui slice delivered or in flight before this one
(`workspaces/harness-file-preview/`, `chat/harness-rewind-confirm/`, `chat/session-activities/`,
`providers/harness-provider-manager/`, `memory/harness-memory-skills/` +
`recovery/harness-recoverable-group/`, `recovery/harness-recovery-card/` +
`gen-ui/components/genui-visual/`, `chat/harness-decisions/` + `chat/harness-plan-table/`,
`projects/harness-scoped-credentials/` + `projects/harness-scoped-integrations/`,
`projects/harness-workspace-picker/`, `studio/harness-agent-editor/` +
`studio/harness-agent-library/`, and the in-flight `studio/harness-agent-test-bench/` +
`workflow/harness-block-inspector/`, `workflow/harness-block-palette/` and
`workflow/harness-workflow-canvas/` plans): external template and styles, `theme.ts` class slots,
`IDecafComponent`, `@Dynamic()`, README and the canonical story with the closing `Dark mode`
story. No new abstraction is introduced. The rules that change an outcome stay in the component
class: the project-scoped load and cost/routing-catalog loads, the route status effects with their
selection guard, the board projections (sources, columns, tasks, `kanbanConfig`, selection,
`nextActions`), the route/unroute/chat actions and their reloads, the new-task/intake/transition
writes, and the move/reject handlers.

1. `HarnessBoardPage` (exists) renders through `harness-board-page.component.html` (new), which
   binds the class slots of `harness-board-page/theme.ts` (new) and the `elementClass()` root
   string.
2. `harness-board-page.component.scss` (new) holds only the current `:host` layout block
   (`display`, `height`, `min-height`); the host colour moves into the root slot.
3. `src/harness-ui/public-api.ts` (exists) re-exports the class from the new folder path.
4. The demo page `src/app/pages/harness/board/board.page.ts` (exists) imports it from the folder
   path; the kanban entry (`@decaf-ts/for-angular/kanban`, exists) stays the hosted child.
5. out: the same selector, the same `projectId` input, the same signals, computeds and public and
   private methods, the same `HarnessUiApi` calls and payloads, the 24 existing static testids and
   3 dynamic testid expressions, the additive `board-alert` and `board-error` hooks, every role,
   aria attribute, translation key and the router paths (`/chat/<sessionId>`).

```mermaid
flowchart LR
    A["HarnessBoardPage (exists)"] --> B["harness-board-page.component.html (new)"]
    B --> C["harness-board-page/theme.ts (new)"]
    A --> D["harness-board-page.component.scss (new)"]
    A --> E["HarnessUiApi (exists)"]
    A --> F["Router (exists)"]
    A --> G["DcfKanbanBoardComponent + DcfKanbanCardDirective (exists, kanban entry)"]
    H["src/harness-ui/public-api.ts (exists)"] --> A
    I["src/app/pages/harness/board/board.page.ts (exists)"] --> A
    J["harness-board-page.component.spec.ts (exists)"] --> A
    K["src/stories/harness-ui/harness-board-page.stories.ts (exists)"] --> A
    L["src/app/pages/harness/board/board.page.spec.ts (exists)"] --> A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - the selector, the input, the signals, computeds, public and private methods, the rendered state, the roles, the aria attributes, the kanban wiring and the `HarnessUiApi` calls keep their names, types and payloads; only the file locations, the styling source and the hook surface change |
| stored data | nothing to migrate - the page persists nothing; it reads the board, cost rows, agents and workflows and writes through the existing create/transition/route/unroute/intake calls; no localStorage key, and the types in `src/harness-ui/api/types.ts` and `src/harness-ui/ai/types.ts` are untouched |
| readers | `src/harness-ui/public-api.ts` re-exports the same class from the folder path; `BoardPage` imports it from the folder path; the moved spec, the story plays and the app page spec select the additive `board-alert`/`board-error` testids; the story spec and the app page spec keep their component-identity assertions unchanged |

Data: none - the port changes no stored or fetched shape; the page issues the same
`board`/`aiCostRows`/`agents`/`workflows`/`createTask`/`transitionTask`/`routeTask`/`unrouteTask`/
`boardIntake` requests with the same bodies, and navigates to the same `/chat/<sessionId>` route.

## Surface

None consumed outside - no route, service, fetch or persisted shape is added; the selector
`ngx-decaf-harness-board-page`, the single `projectId` input, the absence of outputs, the exported
class and every translation key keep their names and types. The only public-contract detail that
moves is the module path of the class, which the entry re-exports unchanged and the demo page
updates in the same slice. The page additionally gains two stable testids (`board-alert`,
`board-error`) on the elements its consumers used to find by BEM class.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts`
pattern, `@Dynamic()`, `IDecafComponent` and the secondary entry already exist in the repository.

## Slices

Two slices, each independently verifiable and committed separately.

1. **S1 - board contract.** Move the flat component and its spec into
   `src/harness-ui/board/harness-board-page/`; create the external template, the host `.scss`
   (the current `:host` layout block only) and `theme.ts`; bind every class through the theme and
   the root through `elementClass()`; delete every `--dcf-alias-*` fallback, `color-mix` literal,
   Canvas/Highlight/functional keyword, the `:host-context` dark override, the three `#fff` uses
   and the two dead rules; move the 641 px kanban-column width rule into the `board` slot as
   `min-[641px]:[&_ngx-decaf-kanban-column]` arbitrary variants and the 900 px / 480 px rules to
   `max-[900px]:` / `max-[480px]:` utilities; add `@Dynamic()`, `IDecafComponent` and the
   dark-palette effect; add the `board-alert` and `board-error` testids and keep every existing
   testid, role, aria attribute and translation key; write the component README; update the spec
   (folder path, relative imports, root/error selectors, theme-contract, `IDecafComponent`-surface
   and dark-mode tests); update `public-api.ts`, the demo page import and the app page spec
   selector. Verification: the scoped lib run, the app run, lint, both typechecks and the contract
   gate.
2. **S2 - story plays, entry README, evidence, roadmap and gates.** Re-point the story plays at
   the `board-alert` testid, keep every story export and the module JSDoc characteristics, update
   the entry README additively, fill the evidence index with the real gate output, keep the shared
   roadmap state current, and run every gate. Verification: all `checks.md` proofs green at the
   reviewed HEAD.

**Sequence at the shared files.** `src/harness-ui/public-api.ts` and `src/harness-ui/README.md`
are the two files every sibling slice edits. Today rows 76-77 (agent studio) are landed, rows
78-79 (test bench + inspector) are being implemented in this checkout right now, row 80 (palette)
and row 81 (canvas) have their specs written, and row 13 (workspace picker) is landed. This spec's
S1 replaces only the `HarnessBoardPage` export line in `public-api.ts`; S2 adds only the board
name to the entry README. Never reword, reorder or revert another slice's line: if a sibling's
change is present, it stays. The board has no product-file dependency on any sibling: it hosts
the already-ported kanban entry from its package path, imports nothing from `workflow/`,
`studio/` or `projects/`, and its folder `board/harness-board-page/` is disjoint from every
sibling folder.

**Tree state.** The planning tree carries the rows 78-79 implementation in flight
(`src/harness-ui/studio/harness-agent-test-bench/` mid-move, `harness-agent-test-bench.stories.ts`
mid-edit). A scoped run attempted while those files were half-moved failed to compile once; it
went green when that edit settled. The implementer runs its baselines at its own HEAD and never
fixes another slice's files: a failure whose cause is a sibling's in-flight file is reported,
never patched here.

## Criteria

### S1: HarnessBoardPage (P1)

The board page reaches the contract layout, styling source and registration contract without
changing its behavior, and its consumers select stable hooks.

**Acceptance Criteria**

1. The system SHALL place `HarnessBoardPage` in `src/harness-ui/board/harness-board-page/` with
   `harness-board-page.component.ts`, `harness-board-page.component.html`,
   `harness-board-page.component.scss`, `theme.ts`, `harness-board-page.component.spec.ts` and
   `README.md`; the flat `src/harness-ui/board/harness-board-page.component.{ts,spec.ts}` SHALL be
   gone and `src/harness-ui/public-api.ts` SHALL export `HarnessBoardPage` from
   `./board/harness-board-page/harness-board-page.component`.
2. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
   `template:` or `styles:` property and no `host` metadata; the `.scss` SHALL hold only the
   current `:host` layout block (`display`, `height`, `min-height`) and no component class rule,
   media query or keyframes block; the host text colour SHALL live in the `root` slot.
3. The component SHALL keep its public contract: selector `ngx-decaf-harness-board-page`; the
   `projectId` input; no outputs; the 14 public signals, 6 public computeds, the private
   `statusToColumn` and `lastRoutedSelectionId`, the 34 public methods and the private helpers of
   the Problem section, with their names, types and behavior; the kept `OnPush` strategy (already
   declared, never added or removed by this port); the 24 existing behavior tests SHALL stay and
   drive the board through the rendered DOM, the fake API and the router spy.
4. The `theme.ts` module SHALL expose `IHarnessBoardPageTheme` and `harnessBoardPageTheme`
   (`as const satisfies`) with the 65 scalar slots (`root`, `header`, `title`, `toolbar`, `chip`,
   `chipAction`, `sources`, `newTask`, `alert`, `alertClose`, `state`, `stateError`, `workarea`,
   `board`, `card`, `cardBusy`, `cardSelected`, `cardTop`, `cardId`, `priority`, `spacer`,
   `source`, `cardTitle`, `cardMeta`, `subs`, `bar`, `barFill`, `cardFoot`, `avatarSm`,
   `cardAssignee`, `pill`, `pillRun`, `pillCost`, `drawer`, `drawerHead`, `drawerClose`,
   `drawerTitle`, `drawerMeta`, `dotSep`, `drawerSection`, `fieldLabel`, `assignee`, `avatar`,
   `assigneeName`, `routeChip`, `graphNode`, `graphIcon`, `graphTitle`, `timeline`, `tl`, `tlTime`,
   `cost`, `costRow`, `costValue`, `select`, `routeActions`, `routeStatus`, `routeError`,
   `drawerText`, `budgetRow`, `mono`, `drawerActions`, `action`, `actionPrimary`, `actionGhost`)
   and the seven keyed records `priorityTone` (`high`, `critical`), `sourceTone` (`jira`,
   `github`), `pillTone` (`success`, `brand`, `danger`, `violet`), `routeTone` (`agent`,
   `workflow`, `chat`), `nodeTone` and `nodeIcon` (each `done`, `in_progress`) and `tlTone`
   (`done`, `run`); modifier slots (`chipAction`, `stateError`, `cardBusy`, `cardSelected`,
   `avatarSm`, `pillRun`, `pillCost`, `actionPrimary`, `actionGhost`) SHALL repeat the base
   classes they compose; the component SHALL expose
   `protected readonly theme: IHarnessBoardPageTheme = harnessBoardPageTheme`; the component spec
   SHALL walk every scalar slot and every record entry through the rendered DOM, reading each
   class string from the theme constant and never hardcoding it.
5. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values,
   zero `color-mix` literals, zero Canvas/CanvasText/GrayText/ActiveText/LinkText/Mark/Highlight
   keyword fallbacks, zero `--dcf-alias-*` references, zero `:host-context` overrides and zero
   relative `src/lib` imports; every colour SHALL be a Tailwind palette utility with its `dark:`
   counterpart in the same class string, the muted pairing SHALL be
   `text-gray-500 dark:text-gray-400`, surfaces `bg-white dark:bg-white/[0.03]` (cards, drawer and
   chips) with the page ground `bg-gray-50 dark:bg-gray-950`, borders
   `border-gray-200 dark:border-gray-700`, brand `primary-*`, success `success-*`, danger
   `error-*`, warning `warning-*` and the violet/info tone `secondary-light-*`, white text
   `text-white`; the 641 px kanban-column width rule SHALL become
   `min-[641px]:[&_ngx-decaf-kanban-column]:flex-[0_0_16.5rem]` with its `min-w`/`max-w`
   companions in the `board` slot, the 900 px workarea/drawer rule `max-[900px]:flex-col` /
   `max-[900px]:w-full max-[900px]:max-h-[46%]` and the 480 px padding `max-[480px]:p-2`; the
   no-op reduced-motion block and the dead `.harness-board__card-state` and
   `.harness-board__drawer-dismiss` rules SHALL be dropped; disabled controls SHALL carry
   `disabled:cursor-not-allowed` and `disabled:opacity-50` in their slots, and every focusable
   control its `focus-visible:outline-2 focus-visible:outline-offset-2` ring.
6. The template SHALL keep the 24 existing data-testids (`board-page`, `board-project-chip`,
   `board-new-task`, `board-alert-dismiss`, `board-retry`, `board-columns`,
   `board-card-progress`, `board-drawer`, `board-drawer-close`, `board-drawer-assignee`,
   `board-drawer-route-kind`, `board-drawer-graph`, `board-drawer-activity`, `board-drawer-cost`,
   `board-drawer-agent-select`, `board-route-agent`, `board-drawer-workflow-select`,
   `board-route-workflow`, `board-route-chat`, `board-open-session`, `board-route-clear`,
   `board-route-status`, `board-route-error`, `board-drawer-dismiss`) and the 3 dynamic
   expressions (`board-intake-<id>`, `board-card-<id>`, `board-action-<status>`), and SHALL add
   `data-testid="board-alert"` on the action alert and `data-testid="board-error"` on the error
   state; the toolbar `role="toolbar"`, the sources `role="group"`, the alerts `role="alert"`,
   the route status `role="status"`, the drawer `role="region"`, the page `aria-busy`, the
   translated `aria-label` bindings, the `aria-hidden` avatar/glyph markers, the hosted
   `ngx-decaf-kanban-board`/`ngx-decaf-kanban-card` and every `harness.board.*`/`harness.common.*`
   key of the Problem section SHALL stay wired.
7. The component SHALL preserve every behavior: the project-scoped board load and the cost,
   agent and workflow catalog loads; the `paramMap` `taskId` selection; the guarded
   selection-to-route sync; the column-title resolution with its translated fallback; the card
   anatomy (short id, priority code, source, meta, subtask progress, avatar, status pill, cost);
   the drawer (route kind, children, activity window, token/cost summary, budget rows, agent and
   workflow routing, chat/open/clear actions, status and error feedback, next actions); the
   new-task, intake and transition writes with their reloads and busy guards; the drag move
   mapping and the rejected-move alert; the em-dash guards; and the axe-clean render; the 24
   existing behavior tests SHALL pass.
8. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-harness-board-page-<generated value>`, a `locale` model, a `refreshing`
   model, an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining
   the root slot with caller classes; the component SHALL carry `@Dynamic()` and SHALL toggle
   `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
   `untracked`.
9. The system SHALL update every in-repo consumer of the board page to the moved component:
   `src/harness-ui/public-api.ts` SHALL export it from the folder path;
   `src/app/pages/harness/board/board.page.ts` SHALL import it from the folder path; the moved
   spec SHALL import its helpers from `../../testing/harness-ui-testing`, its types from
   `../../api/types` and `../../ai/types`, and SHALL replace its `.harness-board` root query and
   `.harness-board__state--error` query with `[data-testid="board-page"]` and
   `[data-testid="board-error"]`; `src/app/pages/harness/board/board.page.spec.ts` SHALL replace
   `.harness-board__alert` with `[data-testid="board-alert"]`; no file SHALL import the flat board
   page path.
10. The component README SHALL document what it is, the consumer API (selector, `projectId`, the
    signals, computeds and public methods, the shared `IDecafComponent` members), the board and
    drawer data flow through `HarnessUiApi`, the `/chat/<sessionId>` navigation, the
    `harness.board.*` key ownership (consumer-supplied, per the entry README), the data-testid
    contract (static, dynamic and additive), the gotchas (the kanban width override on
    `ngx-decaf-kanban-column`, the duplicate `board-page` testid with the demo shell, no
    localStorage) and the scoped spec command.

### S2: Story plays, entry README, evidence, roadmap and gates (P1)

The board page is proven by the contract gate, the deterministic specs and the recorded gate
commands, with the shared prose files and the series guide kept current.

11. The board story SHALL keep its 9 exports - Default, Project scoped, Task drawer, Intake,
    Intake error, Loading, Error, Empty, Dark mode - the closing `Dark mode` entry with its
    in-canvas toggle, and the module JSDoc enumerating the story characteristics; every play SHALL
    select `[data-testid="board-alert"]` instead of `.harness-board__alert`; the story spec (3
    tests) SHALL pass unchanged.
12. The entry `src/harness-ui/README.md` SHALL name `HarnessBoardPage` among the components
    converted to the `theme.ts` contract while keeping the remaining-inline parity statement true;
    the edit SHALL be additive on this slice's lines and SHALL NOT reword or revert another
    slice's statement.
13. The evidence index SHALL record the scoped lib unit run, the app unit run, lint, the spec
    typecheck, the lib typecheck, both contract-gate modes and the parent roadmap gate with their
    exit status at the reviewed HEAD.
14. The shared roadmap row 82 SHALL read
    `in spec entry-component-contract-port-harness-board-page` in `roadmap.md` and
    `evidence/inventory.tsv`, rows 81 and 83 SHALL stay outside this spec (row 83 `pending`), and
    at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-harness-board-page/check-harness-board-page-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
15. The scoped lib unit run SHALL pass the moved board component spec (the 24 behavior tests plus
    the theme-contract, `IDecafComponent`-surface and dark-mode tests) and the board story spec
    (3 tests).
16. The app unit run SHALL pass with the re-pointed `board.page.spec.ts`.
17. The lint gate and the two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| Rows 78-81 (test bench, inspector, palette, canvas) and every other harness-ui or gen-ui row | Rows 78-79 are being implemented now; rows 80-81 have their specs written; the board is 1726 lines, above the program's largest delivered component, and takes its own spec. The board imports nothing from those folders |
| The graph editor rows (`src/diagrams/components/graph/**`) | Program scope excludes the graph editor (owner decision 2026-12-16, "nao pow, nao inclui graph!"); it keeps its own rules. Row 83 (`GraphCanvas`, `src/harness-ui/graph/`) is harness-ui, not the excluded graph entry, and stays `pending` |
| The kanban entry (`src/kanban/**`, rows 73-75) | Already `ported`; the board keeps hosting `ngx-decaf-kanban-board`/`ngx-decaf-kanban-card` by tag with its existing inputs and outputs, and never edits a kanban file |
| Changing the `projectId` input, the signals, computeds, helpers, API calls or payloads; adding i18n keys; adding a route | The contract is alignment, not a redesign; the `harness.board.*` keys are consumer-owned per the entry README and already render |
| Replacing the native `button`/`select`/`span` markup or the kanban components with library primitives | The native controls carry the proven interaction, disabled and accessibility contract; the already-ported kanban entry is the board's grid |
| Adding `ChangeDetectionStrategy.OnPush` | The board already declares it; POLICY 2026-12-16 makes it optional on existing components and this port keeps it |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, the app run, lint and the two typechecks settle this slice; the reviewer may run a wider gate |
| Screenshots or capture files | POLICY 2026-12-16: no before/after screenshots; evidence is the gates and the deterministic specs |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| One component in this spec | Row 82 only (`HarnessBoardPage`, 1726 lines) | The board is above the program's largest delivered component (1144 lines); the roadmap rule gives a very large component a spec of its own, and rows 78-81 already own their specs | n |
| Folder move | `src/harness-ui/board/harness-board-page/` | The component skill scopes `theme.ts` to one component; every delivered harness-ui slice moved its flat files into folders, and the sibling directories keep the pattern | n |
| Theme shape | 65 scalar slots plus 7 keyed records (17 entries) as listed in criterion 4 | Derived selector by selector from the 99 rule blocks of the current stylesheet; modifier and state slots repeat the base classes they compose; the implementer may add a slot but never rename or drop one | n |
| Dead rules dropped | `.harness-board__card-state` and `.harness-board__drawer-dismiss` disappear, and so does the no-op `prefers-reduced-motion` block | Neither selector is rendered by the template, and the action rule carries no transition for the reduced-motion block to disable; keeping dead slots would make every theme entry unprovable through the DOM | n |
| Breakpoint mapping | 641 px, 900 px and 480 px stay exact through `min-[641px]:`, `max-[900px]:` and `max-[480px]:` utilities; the kanban column width rule becomes `[&_ngx-decaf-kanban-column]` arbitrary variants in the `board` slot | Rounding to default breakpoints would move the layout switch (900 px is not a Tailwind default) and change behavior; the codebase already uses arbitrary variants (`[&.cdk-drop-list-dragging]` in the kanban theme) | n |
| Additive testids | `board-alert` and `board-error`, replacing the class-only hook surface of the alert and the error state | The story plays and the app page spec select `.harness-board__alert` today, and the lib spec selects `.harness-board__state--error`; stable testids keep every gesture proven without tying it to a style string. The 24 existing testids and the 3 dynamic expressions stay | n |
| Violet tone mapping | `pillTone.violet` (the `in_review` status) uses the `secondary-light-*` scale, the palette's info family (`src/lib/components/card/theme.ts` maps `info` to it) | There is no violet or info scale in `src/tailwind.theme.css`; `secondary-light-*` is the library's established info colour, and inventing a violet would add a colour | n |
| Structure preservation | Keep the DOM structure, every existing data-testid, the roles, aria attributes and every behavior; only the class source, the markup location and the hook surface change | The contract is alignment, not a redesign; no design source binds this change | n |
| Native controls kept; kanban hosted | The board keeps its native `button`, `select`, `span` markup and hosts the ported kanban entry by tag; no library primitive replaces the controls | The native controls carry the proven interaction, disabled and accessibility contract; the kanban entry is the already-ported board grid | n |
| `uid` input | A public `uid` input defaulting to `dcf-harness-board-page-<generated value>` | The `IDecafComponent` member; there is no existing id to collapse, so a generated default adds an opt-in override without changing behavior | n |
| App run scope | `npm run test:app` (the whole app suite) proves the re-pointed `board.page.spec.ts` | The page spec is the app surface that asserts the board; the owner rule names `npm run test:app` as the app command, and the suite is green at the planning tree | n |
| Sequencing at the shared files | S1 replaces only the board export line in `public-api.ts`; S2 adds only the board name to the entry README | Rows 78-79 are being implemented and rows 80-81 planned; every slice edits those two files additively on its own lines. The board shares no product file with a sibling | n |
| `@decaf-ts/for-angular` counterpart | None with source; the reference checkout names the class only in its README/catalog tables with the same tag | The owner asked to check before porting; the checkout was searched on 2026-12-16 and holds no source file for this component, so there is no partially migrated implementation to compare | y |

**Parallel safety.** The slice runs in this checkout, where rows 78-79 are being implemented and
rows 80-81 have their specs written. All of them touch `src/harness-ui/public-api.ts`;
this spec edits it once (one export line). S2 edits `src/harness-ui/README.md` once, additively.
The product folder `board/harness-board-page/` is disjoint from every sibling folder, and
`workflow/`, `studio/`, `projects/`, `chat/`, `memory/`, `recovery/`, `providers/`, `workspaces/`,
`src/kanban` and `src/gen-ui` stay untouched. The planning tree carried the rows 78-79
implementation mid-move; the implementer runs its baselines at its own HEAD and reports, never
fixes, a sibling's failing file.

**Open questions:** none blocking - the one-component scope, the folder move, the theme/testid
contract, the dead-rule drop, the breakpoint mapping and the violet mapping are flagged above for
the owner's review and do not stop the deliverable.

## Differences from the source

None - no visual design source binds this change; the current component state is evidence, and the
contract in `decaf-angular-component` defines the target.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` row 82, `evidence/inventory.tsv` row 82, `check-roadmap.mjs`); the delivered slice templates under `workdocs/ai/specs/.history/entry-component-contract-port/` and `workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/`.
- Previous slices (same shape): `workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/`, `entry-component-contract-port-harness-block-palette/`, `entry-component-contract-port-harness-test-bench-inspector/`, `entry-component-contract-port-harness-agent-studio/` and `entry-component-contract-port-recovery-card-genui-visual/` (`plan.md`, `checks.md`, `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, their contract gates).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract, secondary-entry rules, native-control reuse, README), `decaf-angular-styling` (palette, dark, `dcf-` hooks, text-field focus, reduced motion), `decaf-angular-storybook` (closing `Dark mode`, module JSDoc characteristics), `decaf-angular-testing` (theme slot proof through the DOM).
- Current state: `src/harness-ui/board/harness-board-page.component.ts` (1726 lines; selector 72, `OnPush` 74, imports list 75, host metadata 76, template 77-488, styles 489-1134 with 99 rule blocks, 4 media blocks, 20 `color-mix` literals, 139 `--dcf-alias-*` references and three `#fff` uses, class 1135-1726; `NEXT_ACTIONS` 50-56; `:host-context` override 663-665; dead `.harness-board__card-state` 698-700 and `.harness-board__drawer-dismiss` 935-942); spec `harness-board-page.component.spec.ts` (643 lines, 24 tests; `.harness-board` root query at 62, `.harness-board__state--error` at 89, testid queries throughout; barrel import at 7; testing helpers at 9-23); story `src/stories/harness-ui/harness-board-page.stories.ts` (145 lines, 9 exports at 41-144, `Dark mode` 126-144, plays selecting `.harness-board__alert` at 64 and 85) and its 3-test story spec.
- Consumers: `src/harness-ui/public-api.ts:254`; `src/app/pages/harness/board/board.page.ts:11` (import) and `board.page.html:9` (host tag); `src/app/pages/harness/board/board.page.spec.ts:14` (import) and `:110` (`.harness-board__alert`); the story spec imports the component from `@decaf-ts/for-angular/harness-ui` (unchanged).
- Hosted child: the kanban entry at `src/kanban/components/kanban-board|kanban-card|kanban-column/` (rows 73-75 `ported`; `kanbanColumnTheme.root` at `src/kanban/components/kanban-column/theme.ts:42` carries no fixed width, which is why the page forces the widths in its own `board` slot, as its own 614-626 comment records).
- Contract analog: `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49-100` (`@Dynamic()`, `templateUrl`/`styleUrl`, `implements IDecafComponent`, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`, dark effect inside `untracked`); the workspace picker `src/harness-ui/projects/harness-workspace-picker/harness-workspace-picker.component.ts:55-100` and `theme.ts` (small theme with palette utilities, `sr-only` and the text-field focus pattern) with its spec `:28-52` (`expectSlotRendered`, `mediaProvider`) and `:225-256` (contract surface and dark-mode tests); `src/lib/shared/interfaces.ts:194` (`IDecafComponent`); `src/lib/services/media/media.service.ts:39` (`NgxMediaService`); `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`); `src/stories/utils/dark-mode.ts:1` (`darkModeTemplate`); the testing helpers `createFakeHarnessApi` (`:98`), `harnessTestProviders` (`:118`), `mountHarness` (`:151`), `harnessRoot` (`:168`), `normalizeText` (`:199`), `buttonByText` (`:236`) and `expectNoAxeViolations` (`:256`) in `src/harness-ui/testing/harness-ui-testing.ts`.
- Palette: `src/tailwind.theme.css` (`primary-*`, `success-*`, `warning-*`, `error-*`, `secondary-light-*` and `gray-*` scales; base `info` at 52 maps to `secondary-light-*` in `src/lib/components/card/theme.ts:40`).
- i18n: the `harness.board.*` keys are consumer-owned per `src/harness-ui/README.md` ("Catalog contract"), the `harness.common.*` keys live in `src/lib/i18n/data/{en,pt}.json`; no key is added by this slice.
- `@decaf-ts/for-angular` reference checkout: searched on 2026-12-16 for `HarnessBoardPage`, `harness-board-page` and `ngx-decaf-harness-board-page`; matches only in `README.md`, `workdocs/5-HowToUse.md` and `workdocs/ai/analisys/upstream-handover-roadmap-2026-12-10.md` (catalog tables with the same tag), no component source, so there is no partially migrated counterpart.
