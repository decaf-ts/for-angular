# HarnessWorkspacesPage (`ngx-decaf-harness-workspaces-page`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Workspaces page of the harness workspace (`src/harness-ui`, entry
`@decaf-ts/for-angular/harness-ui`). It lists the registered workspaces beside a read-only
file tree and an inline preview, shows the active workspace's assigned projects and hosted
credential/integration sections, projects the active and archived sessions with a bounded-index
tag, and offers a new-workspace dialog with a server-side folder browser. Reads and mutations go
through `HarnessUiApi`; the page renders API projections and owns no persisted state. Styling
comes from `harnessWorkspacesPageTheme` (`theme.ts`); the component implements `IDecafComponent`,
carries `@Dynamic()` and OnPush, and follows the media service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-workspaces-page
  [terminalInteractions]="interactions" <!-- TerminalInteractionSnapshot[]; default [] -->
  (sessionOpen)="onSessionOpen($event)" <!-- { workspaceId, sessionId } -->
  [className]="extra"                   <!-- appended to the root slot -->
  [enableDarkMode]="true"               <!-- follows NgxMediaService.isDarkModeSignal() when true -->
/>
```

| Member | Kind | Contract |
| --- | --- | --- |
| `terminalInteractions` | input, default `[]` | Pending terminal interactions forwarded to the hosted terminal surface. |
| `sessionOpen` | output | Emits `{ workspaceId, sessionId }` when an active row's open action is used. |
| `uid` | input, generated | Unique `IDecafComponent` instance id (`dcf-harness-workspaces-page-<value>`). |
| `locale` | model, `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | model, `false` | Shared `IDecafComponent` refresh model. |
| `className` | input, `''` | Caller classes appended to the root theme slot. |
| `elementClass` | computed | Root theme slot plus caller classes. |
| `enableDarkMode` | input, `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

The public signals (`workspaces`, `loading`, `error`, `activeId`, `projects`, `files`,
`currentPath`, `fileContent`, `activeFilePath`, `previewKind`, `fileImageUrl`, `createOpen`,
`newTitle`, `newPath`, `newProjectId`, `browseOpen`, `browsePath`, `browseEntries`, `allSessions`,
`archivedSessionIds`, `selectedSessionIds`, `archiveError`, `archiveNotice`, ...), the computeds
(`activeWorkspace`, `sessionRows`, `activeSessions`, `archivedSessions`, `indexSummary`,
`hasActivity`) and the public methods (`startCreate`, `openBrowser`, `loadBrowser`, `browseInto`,
`browseUp`, `useFolder`, `createFolder`, `openNewSession`, `loadWorkspaces`, `selectWorkspace`,
`toggleSession`, `openSession`, `archiveSelected`, `archiveSession`, `restoreSession`,
`loadProjects`, `reloadFiles`, `reloadActiveFile`, `loadFiles`, `openEntry`, `openFile`, ...) are
the template and behavior surface.

## API flow

The page reads `HarnessUiApi.projects()`, `workspaces()`, `sessions()`,
`workspaceProjects(workspaceId)`, `workspaceFiles(workspaceId, { path })`,
`workspaceFile(workspaceId, { path })` (bounded text), `workspaceFileBlob(workspaceId, path)`
(images) and `workspacePickerList(path)`. It writes through `createWorkspace(body)`,
`assignProjectWorkspace(projectId, workspaceId)`, `workspacePickerCreate(path, name)`,
`archiveWorkspaceSession(sessionId, { stopActivity })` and
`unarchiveWorkspaceSession(sessionId)`. Selecting a workspace resets the path, preview, project
list, selection and archive feedback before reloading its files, projects and sessions. A failed
project catalog degrades to an empty list so the dialog still allows a workspace without a
project.

## Session projection and archive rule

`sessionRows` projects `workspace-activity-model` (`buildWorkspaceSessionRows`): descriptor
sessions win over the durable `sessionIds` plus `sessions()`, rows order by state (`running`,
`waiting`, `idle`) then newest activity, and archived ids seed from every workspace descriptor and
reconcile with the archive/unarchive responses. `indexSummary` comes from
`summarizeWorkspaceIndex` (bounded-index counts and the `complete` flag).

Archiving runs one request per selected id sequentially and stops on the first refusal. A 409
from an active session sets `archiveForceAvailable`; the error block then offers the
`stopActivity` retry, which re-runs the batch with `{ stopActivity: true }`. Any non-409 failure
shows a plain error without the retry. Restore merges the response's archived ids or removes the
id locally.

## data-testid and `dcf-` id contract

Static testids: `workspaces-page` (root), `workspaces-header`, `new-workspace-open`,
`new-workspace-success`, `new-workspace-form` (dialog), `new-workspace-error`, `new-workspace-path`,
`new-workspace-browse`, `new-workspace-title`, `new-workspace-project`, `new-workspace-browser`,
`new-workspace-browser-up`, `new-workspace-browser-path`, `new-workspace-browser-use`,
`new-workspace-browser-folder-name`, `new-workspace-browser-create`, `new-workspace-submit`,
`new-workspace-cancel`, `workspaces-retry`, `workspaces-error`, `workspaces-list`,
`workspaces-list-state`, `workspaces-files`, `workspaces-files-path`, `workspaces-files-state`,
`workspaces-files-error`, `workspaces-entry` (every file entry), `workspaces-editor`,
`workspaces-editor-path`, `workspaces-editor-surface`, `workspaces-editor-state`,
`workspaces-editor-error`, `workspaces-editor-empty`, `workspace-resources`,
`workspace-projects-retry`, `workspace-projects-empty`, `workspace-activity`,
`workspace-index-tag`, `workspace-archive-selected`, `workspace-activity-error`,
`workspace-archive-force`, `workspaces-archive-notice`, `workspace-activity-empty`,
`workspaces-session-check`, `workspace-archived` and `workspace-new-session`.

Dynamic testids: `new-workspace-browser-entry-<name>`, `workspace-project-<id>`,
`workspace-<id>` (workspace item), `workspace-session-<id>`, `workspace-session-open-<id>`,
`workspace-session-archive-<id>`, `workspace-archived-session-<id>` and
`workspace-session-restore-<id>`.

Authored ids carry the `dcf-` prefix: `dcf-new-workspace-title` (dialog heading, the
`aria-labelledby` target), `dcf-new-workspace-path`, `dcf-new-workspace-title-input` and
`dcf-new-workspace-project`, each matched by its label `for`. Hook classes live in `theme.ts` as
`dcf-harness-workspaces` and `dcf-harness-workspaces__*`; the active workspace item also keeps
`aria-current="true"`.

## Translation keys

Every static string is a `harness.workspaces.*` or `harness.common.*` key rendered through
`DcfTranslatePipe`: `title`, `new`, `loading`, `empty`, `pick`, `list`, `files`, `filesLoading`,
`filesEmpty`, `fileLoading`, `editor`, `editorPlaceholder`, `terminal`, `resources`, `created`,
`createTitle`, `createHint`, `field.*`, `projects.*`, `session.new`, `activity.*` and
`harness.common.{cancel,retry}`. Session badges render the consumer-owned prefix
`harness.workspaces.activity.state.` plus the row state; the library catalogs do not contain it.

## Gotchas

- **Palette-only slots, no runtime colour.** `theme.ts` holds literal Tailwind class strings
  with `dark:` counterparts; no hex, `color-mix` literal, alias-variable fallback or runtime
  colour. The dark palette comes from the media-service effect; without it the `dark:` utilities
  never match (asserted by the spec).
- **Theme variants are complete class sets.** `buttonPrimary`, `buttonQuiet`, `stateError`,
  `entryDirectory`, `workspaceActive`, `sessionArchived`, `indexDotRunning`,
  `editorSurfaceEmpty` and every `sessionStateTone` entry repeat their base classes; the template
  binds exactly one slot with `[ngClass]`.
- **The layout collapses in two steps.** `max-[900px]:` makes the three-pane grid two columns with
  the editor spanning the full row; `max-[520px]:` makes it one column and tightens the root
  padding. The running index dot uses `animate-pulse`; the global reduced-motion guard collapses
  it, so no component motion block exists.
- **Image object-URL lifecycle.** Opening an image revokes the previous URL before the request,
  creates a new one on success, and `revokeFileImage` revokes it on replacement, workspace switch
  and destroy. Do not skip the revoke.
- **The Router is optional.** Without a Router both `openNewSession` (`/chat?workspaceId=`) and
  `openSession` (`/workspaces/:id?session=`) are no-ops; `sessionOpen` still emits.
- **The state badge prefix is consumer-owned.** `harness.workspaces.activity.state.` is rendered
  dynamically and is not in the library catalogs (entry README).
- **No `src/lib` relative imports** in production code; library symbols come from
  `@decaf-ts/for-angular` and the terminal surface from `@decaf-ts/for-angular/terminal`.

## Spec

```bash
npm run test:fast -- --include='**/workspaces/harness-workspaces-page/harness-workspaces-page.component.spec.ts' --include='**/harness-workspaces-page.stories.spec.ts'
```

`harness-workspaces-page.component.spec.ts` proves the workspace load/selection, files tree and
preview states, project lookup, activity sessions and archive flow, every theme slot and session
state tone through the rendered DOM, the `IDecafComponent` surface, the dark-palette reaction and
axe; the story spec proves the fifteen stories.
