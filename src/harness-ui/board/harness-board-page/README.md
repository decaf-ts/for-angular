# HarnessBoardPage (`ngx-decaf-harness-board-page`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Task board page of the harness screens (`src/harness-ui`, entry
`@decaf-ts/for-angular/harness-ui`). It renders a page toolbar (project chip, source
intake, new task), the project-scoped kanban columns and a right-hand task drawer with
the assignee, route kind, subtask graph, activity timeline, budget and routing actions.
The board hosts the already-ported kanban entry (`ngx-decaf-kanban-board` with the
`ngx-decaf-kanban-card` template) by tag. Styling comes from `harnessBoardPageTheme`
(`theme.ts`); the component implements `IDecafComponent`, carries `@Dynamic()` and
OnPush, and follows the media service's dark palette. The server owns transition
validation, so a rejected move surfaces as the `moveRejected` alert and the board
reloads.

## Consumer API

```html
<ngx-decaf-harness-board-page
  [projectId]="projectId()"   <!-- string | null; default null (unscoped) -->
  [className]="extra"         <!-- appended to the root slot -->
  [enableDarkMode]="true"     <!-- follows NgxMediaService.isDarkModeSignal() when true -->
></ngx-decaf-harness-board-page>
```

Selector `ngx-decaf-harness-board-page`; one input `projectId`; **no outputs**. The page
navigates through the router instead (see below).

| Member | Default | Contract |
| --- | --- | --- |
| `projectId` | `null` | Input; scopes the board, the intake and the workflow catalog requests. |
| `loading` | `false` | Signal; board request in flight. |
| `error` | `null` | Signal; board load failure (renders the error state with retry). |
| `actionError` | `null` | Signal; intake/new-task/transition/move failure (renders the action alert). |
| `busy` | `false` | Signal; a board write is in flight (disables the write controls). |
| `view` | `null` | Signal; the fetched `BoardView`. |
| `selectedId` | `null` | Signal; id of the task whose drawer is open. |
| `costRows` | `[]` | Signal; `HarnessCostRow[]` from `aiCostRows` (feature-detected). |
| `agentProfiles` | `[]` | Signal; agents offered by the drawer picker. |
| `workflows` | `[]` | Signal; workflows offered by the drawer picker. |
| `routingAgentId` | `''` | Signal; selected agent of the drawer. |
| `routingWorkflowId` | `''` | Signal; selected workflow of the drawer. |
| `routeBusy` | `false` | Signal; a route/unroute request is in flight. |
| `routeStatus` | `null` | Signal; success feedback of the last route action. |
| `routeError` | `null` | Signal; failure feedback of the last route action. |
| `sources` | Computed | Source descriptors of the board. |
| `columns` | Computed | Board columns. |
| `tasks` | Computed | Every task of every column. |
| `kanbanConfig` | Computed | Kanban id/title/status/columns config. |
| `selectedTask` | Computed | Task behind `selectedId`, or `null`. |
| `nextActions` | Computed | `NEXT_ACTIONS` transitions of the selected status. |
| `uid` | Generated | `dcf-harness-board-page-<random>` instance id. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `className` | `''` | Caller classes appended to the root theme slot. |
| `elementClass` | Computed | Root slot plus caller classes. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

Public methods: `columnTitle`, `columnTitleFor`, `shortId`, `initials`, `priorityCode`,
`childTasks`, `subtaskProgress`, `cardMeta`, `relativeTime`, `formatTime`, `isRunning`,
`statusLabel`, `statusTone`, `statusGlyph`, `drawerChildren`, `costForTask`,
`tokenSummary`, `activityFor`, `reload`, `load`, `routeLabel`, `routeKind`,
`onAgentPick`, `onWorkflowPick`, `routeWithAgent`, `routeWithWorkflow`, `chatAboutTask`,
`openSession`, `clearRoute`, `newTask`, `intake`, `transition`, `onMoved`,
`onMoveRejected`.

## Data flow

All reads and writes go through `HarnessUiApi`: `board(projectId)`, `aiCostRows()`,
`agents()`, `workflows(projectId)` for the reads, and `createTask`, `transitionTask`,
`routeTask`, `unrouteTask`, `boardIntake` for the writes. Every write guards on
`busy()`/`routeBusy()`, sets its feedback signal and reloads the board on success. The
route selection syncs the drawer pickers through an effect guarded by
`lastRoutedSelectionId`. The page persists nothing locally (no `localStorage`).

`chatAboutTask` routes the task to `chat` and navigates to `/chat/<sessionId>`;
`openSession` navigates to the session already linked to the task.

## i18n keys

`harness.board.*` and `harness.common.*` are resolved through `DcfTranslatePipe` /
`TranslateService.instant`; the `harness.board.*` family is consumer-owned per the
entry README ("Catalog contract"). No key is added, renamed or owned by this component.

## data-testid contract (do not regress)

Static: `board-page`, `board-project-chip`, `board-new-task`, `board-alert`,
`board-alert-dismiss`, `board-retry`, `board-error`, `board-columns`,
`board-card-progress`, `board-drawer`, `board-drawer-close`, `board-drawer-assignee`,
`board-drawer-route-kind`, `board-drawer-graph`, `board-drawer-activity`,
`board-drawer-cost`, `board-drawer-agent-select`, `board-route-agent`,
`board-drawer-workflow-select`, `board-route-workflow`, `board-route-chat`,
`board-open-session`, `board-route-clear`, `board-route-status`, `board-route-error`,
`board-drawer-dismiss`.

Dynamic: `board-intake-<sourceId>`, `board-card-<taskId>`, `board-action-<status>`.

`board-alert` and `board-error` are additive hooks: they replace the old BEM-class
selectors of the story plays and the demo page spec.

## Gotchas

- **Kanban column widths live on the `board` slot.** The ported kanban column exposes no
  fixed width, so the page forces `flex/min-w/max-w` through
  `min-[641px]:[&_ngx-decaf-kanban-column]:*` arbitrary variants. Keep them when editing
  the theme; the horizontal scroll above 641 px depends on it.
- **The demo app page carries its own `board-page` testid** (`board.page.html`), so an
  app-level query must scope to the hosted component when it means the board's root.
- **No localStorage.** The board derives everything from `HarnessUiApi`; a drawer
  selection is in-memory state.
- **`board-alert` renders only while `actionError` is set**, and the selection-sync effect
  clears `routeStatus`/`routeError` when the selection changes; write feedback after the
  selection when a spec needs both.
- **Do not rename the `on*` handlers.** `onAgentPick`, `onWorkflowPick`, `onMoved` and
  `onMoveRejected` are the upstream contract names, even though new methods use the
  `handle*` prefix.
- **Tone slots never stack over a neutral base colour (do not regress).** `priorityTone`,
  `sourceTone`, `pillTone`, `nodeTone` and `nodeIcon` entries are complete class sets and the
  template picks one (`tone || base`); `routeTone`/`tlTone` carry only the colour over a base
  stripped of that family. Concatenating a tone over a base that paints the same property leaves
  the winner to the compiled Tailwind order and the neutral base wins in both palettes (B1 review
  finding, 2026-12-16). The spec asserts the exclusivity through `expectToneExclusive`.
- **Palette only.** No off-palette hex and no `color-mix` literal; every colour class
  carries its `dark:` counterpart in `theme.ts`.

## Spec

```bash
npm run test:fast -- --include='**/harness-board-page*.spec.ts'
```

`harness-board-page.component.spec.ts` proves the load/error/empty states, the toolbar
and intake writes, the transition flow, the card anatomy, the drawer routing actions
with their feedback, the move-rejected alert, the em-dash guards, every theme slot and
keyed record entry through the DOM, the `IDecafComponent` surface, the dark palette
reaction and WCAG A/AA.
