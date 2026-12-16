# HarnessProjectsPage (`ngx-decaf-harness-projects-page`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Project catalog page of the harness workspace (`src/harness-ui`, entry
`@decaf-ts/for-angular/harness-ui`). It renders a summary strip, a searchable sidebar, a
responsive project card grid, an activity table and a project inspector, plus one on-demand
create/edit dialog with the inline workspace reassign confirmation. Styling comes from
`harnessProjectsPageTheme` (`theme.ts`); the component implements `IDecafComponent`, carries
`@Dynamic()` and OnPush, and follows the media service's dark palette. Every project identity
colour is one of the five palette tones of `theme.markTones`, chosen by a stable project-name hash.

## Consumer API

```html
<ngx-decaf-harness-projects-page
  [className]="extra"         <!-- appended to the root slot -->
  [enableDarkMode]="true"     <!-- follows NgxMediaService.isDarkModeSignal() when true -->
/>
```

No inputs beyond the shared `IDecafComponent` surface and no outputs.

| Member | Default | Contract |
| --- | --- | --- |
| `projects` | `[]` | Public signal; the API projection rendered by the cards. |
| `tasks` | `[]` | Public signal; source of the per-project metrics and the summary counts. |
| `workspaces` | `[]` | Public signal; workspace catalog backing the picker. |
| `costRows` | `[]` | Public signal; cost rows behind the spend values. |
| `search` | `''` | Public signal; filters by name, key and description. |
| `selectedProjectId` | `null` | Public signal; first project selected by default. |
| `loading` / `error` / `saving` / `formError` | `false` / `null` | Public page and dialog state. |
| `mode` / `editingId` / `pendingReassign` | `'idle'` / `null` / `null` | Dialog state machine. |
| `className` | `''` | Caller classes appended to the root theme slot. |
| `uid` | Generated | Unique `IDecafComponent` instance identifier. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `elementClass` | Computed | Root slot plus caller classes. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

The public helpers `workspaceLabel`, `spendFor`, `agentsFor`, `topAgent`, `healthTone`,
`healthLabel`, `initials`, `projectMarkTone`, `load`, `loadTasks`, `loadWorkspaces`,
`startCreate`, `startEdit`, `cancel`, `confirmReassign`, `cancelReassign`, `save`,
`onOverlayClick`, `onDialogKey`, `selectProject` and `onSearch` are the template/behavior surface;
the page takes no route input and owns its own load.

## API flow

The page reads `HarnessUiApi.projects()`, `tasks()`, `workspaces()` and `aiCostRows()` (the last
two degrade to empty on failure) and writes through:

- `createProject(body)` - a create carries the chosen workspace in the body, then reloads;
- `updateProject(id, body)` - an edit saves the non-workspace fields first;
- `assignProjectWorkspace(id, workspaceId, reassign)` - first assignment direct, a move after the
  inline confirmation with `reassign: true`;
- `clearProjectWorkspace(id)` - an unassignment, always after the inline confirmation.

A failed save keeps the dialog open and renders the mapped `harnessErrorMessage`.

## Workspace confirmation rule

An edit that changes a non-empty workspace asks for confirmation before any write: the dialog
shows `harness.projects.workspace.reassignConfirm` with the from/to labels and two actions
(`project-workspace-confirm-button` / `-cancel`). Confirming re-enters `save(true)`; cancelling
clears `pendingReassign` and keeps the dialog open. A first assignment (empty -> workspace) and an
edit that keeps the current workspace never ask.

## data-testid and `dcf-` id contract (do not regress)

| testid | Element |
| --- | --- |
| `harness-projects-page` | Root section. |
| `projects-header`, `projects-new` | Header row and create action. |
| `projects-state`, `projects-error` | Loading/empty/filtered-empty panels and the error alert. |
| `projects-search`, `projects-sidebar` | Search field and the sidebar aside. |
| `projects-summary`, `projects-metric`, `projects-metric-label`, `projects-metric-value` | Summary strip and its four metrics. |
| `projects-list` | Project card grid (`ul`, `role="list"`). |
| `project-card-<id>`, `project-card-name`, `project-card-key`, `project-card-visibility`, `project-fact` | One card, its name/key/visibility and its facts. |
| `project-edit-<id>`, `project-nav-<id>` | Edit action and sidebar navigation row. |
| `projects-activity`, `projects-table`, `project-activity-<id>` | Activity section, table and rows. |
| `projects-inspector` | Inspector aside. |
| `project-dialog`, `project-form` | Create/edit dialog and its form. |
| `project-form-name`, `-key`, `-description`, `-branch`, `-visibility`, `-error`, `-save`, `-cancel` | Dialog fields and actions. |
| `project-workspace-confirm`, `-button`, `-cancel` | Inline reassign confirmation. |

The six authored ids carry the `dcf-` prefix (`dcf-project-dialog-title`, `dcf-project-name`,
`dcf-project-key`, `dcf-project-description`, `dcf-project-branch`, `dcf-project-visibility`), the
picker receives `controlId="dcf-project-workspace"` and keeps
`testIdPrefix="project-workspace-picker"`, and the dynamic card name id is
`dcf-project-card-name-<id>`. The selected nav row and the selected card hit area expose
`aria-current="true"`; the grid keeps `aria-busy`, `role="status"`/`alert`/`dialog`/`list`/`group`
wiring, `aria-modal`, `aria-labelledby` and `aria-live="polite"`.

## i18n key groups

Every rendered string is a library-owned key: `harness.projects.*` (`title`, `new`, `loading`,
`empty`, `emptyFiltered`, `search`, `createTitle`, `editTitle`, `editNamed`, `sidebar.*`,
`summary.*`, `stat.*`, `card.*`, `table.*`, `health.*`, `inspector.*`, `field.*`, `visibility.*`,
`workspace.*`) and `harness.common.{cancel,edit,retry,save}`. No key is added by the port and none
is rendered raw.

## Gotchas

- **The mark colour is a palette tone, not a runtime colour.** `projectMarkTone(project)` keeps the
  old name hash and returns one of the five `theme.markTones`; the mark, the sidebar/table dot and
  the avatar bind it with `[ngClass]`. Do not reintroduce a style binding or an arbitrary colour.
- **The dark palette comes from the media service.** Without the `IDecafComponent` effect the
  `dark:` utilities never match; the effect toggles `dcf-palette-dark` on the host (asserted by the
  spec).
- **The layout collapses in three steps.** 1280 px drops the inspector to a full row, 1024 px makes
  the sidebar a wrapped row and the layout one column with a two-column card grid, 640 px makes the
  grid, the summary and the form one column each (summary two columns) and tightens the root
  padding. The layout classes live on the `layout`/`sidebar`/`inspector`/`list`/`summary`/`form`
  slots.
- **Focus is restored to the opening trigger** after Escape, cancel or a successful save;
  `rememberTrigger`/`restoreTrigger` own it and the Tab trap stays inside the dialog.
- **The card hit area is a sibling button, not a role button on the card** - the edit action must
  not be an interactive descendant (WCAG 4.1.2); its accessible name comes from
  `aria-labelledby`.
- **Theme slots are complete class sets.** Modifier slots (`cardActive`, `navItemActive`,
  `buttonGhost`, ...) repeat their base; never stack a modifier over its base, the compiled
  Tailwind order decides otherwise.
- **Do not select the old component classes.** The spec, the app spec and the story plays use the
  testids, the `dcf-` ids and `aria-current`; the `dcf-harness-projects-page__*` hooks are the
  theme's own selectors.

## Spec

```bash
npm run test:fast -- --include='**/projects/harness-projects-page/harness-projects-page.component.spec.ts' --include='**/harness-projects-page.stories.spec.ts'
```

`harness-projects-page.component.spec.ts` proves the states, the summary counts, the card grid and
inspector, the dialog and the workspace assign/clear pipeline, every theme slot and tone through the
rendered DOM, the `IDecafComponent` surface and the dark palette reaction.
