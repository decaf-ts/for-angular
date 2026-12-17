# Entry component contract port — harness-ui slice: workspaces page

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap row 88 of the shared `entry-component-contract-port` inventory, the
`HarnessWorkspacesPage` (`ngx-decaf-harness-workspaces-page`, added 2026-12-09 in `590cdd72`), the
first `pending` in-scope row in roadmap order after rows 86-87 (both `in spec`):

- 1867 lines at `src/harness-ui/workspaces/harness-workspaces-page.component.ts`: selector at 54,
  `OnPush` already declared at 56, imports `[DcfTranslatePipe, TerminalSurfaceComponent,
  HarnessScopedCredentialsComponent, HarnessScopedIntegrationsComponent,
  HarnessFilePreviewComponent]` at 57-63, `host: { class: 'harness-workspaces' }` at 64, inline
  template at 65-613 (549 lines), inline styles at 614-1089 (476 lines: 85 selector lines folded
  into about 70 rule blocks, one `@keyframes harness-workspaces-pulse` and three media blocks -
  reduced motion at 983, 900 px at 1072 and 520 px at 1080), and the class at 1091-1867. One input
  (`terminalInteractions` 1098, default `[]`), one output (`sessionOpen` 1104), 39 signals
  (1107-1188), 6 computeds (1191-1215), 27 public methods (1247-1811), 7 private helpers
  (`loadProjectCatalog` 1230, `finishCreate` 1351, `seedArchivedFromDescriptors` 1541,
  `loadSessions` 1554, `beginArchive` 1682, `runArchive` 1689, `revokeFileImage` 1859).
- No `theme.ts`, no README, no `@Dynamic()`, no `IDecafComponent`; hooks are the
  `.harness-workspaces__*` classes plus three state classes (`is-active` 506, `is-directory` 556,
  `is-running` 342), 29 static testids (`workspaces-page`, `new-workspace-success`,
  `new-workspace-open`, `new-workspace-form`, `new-workspace-error`, `new-workspace-path`,
  `new-workspace-browse`, `new-workspace-title`, `new-workspace-project`, `new-workspace-browser`,
  `new-workspace-browser-up`, `new-workspace-browser-path`, `new-workspace-browser-use`,
  `new-workspace-browser-folder-name`, `new-workspace-browser-create`, `new-workspace-submit`,
  `new-workspace-cancel`, `workspaces-retry`, `workspace-resources`,
  `workspace-projects-retry`, `workspace-projects-empty`, `workspace-activity`,
  `workspace-index-tag`, `workspace-archive-selected`, `workspace-activity-error`,
  `workspace-archive-force`, `workspace-activity-empty`, `workspace-archived`,
  `workspace-new-session`), 8 dynamic testid patterns (`new-workspace-browser-entry-<name>`,
  `workspace-project-<id>`, `workspace-session-<id>`, `workspace-session-open-<id>`,
  `workspace-session-archive-<id>`, `workspace-archived-session-<id>`,
  `workspace-session-restore-<id>`, `workspace-<id>`) and 4 authored ids (`new-workspace-title`
  98, `new-workspace-path` 117, `new-workspace-title-input` 138, `new-workspace-project` 148).
- Off-palette `#15803d` (821) and `#ffffff` (826); 15 `color-mix` literals; 76 `--dcf-alias-*`
  references whose fallbacks are Canvas (9), CanvasText (15), Highlight (6), ActiveText (1),
  `green` and `DarkOrange`; two dead rules (`__code` 721, `__preview-image` 919) and a duplicated
  `__notice` rule pair (818, 1058).
- 1867 lines is above the program's solo benchmark (the 1144-line component that made rows 81-82
  take their own specs; coordinator correction 2026-12-16), so this spec is workspaces-page only.
- Its unchanged dependencies are `src/harness-ui/api/types.ts` (`WorkspaceView`, `ProjectView`,
  `SessionSummary`, `WorkspaceDirectoryEntry`, `WorkspaceDirectoryResult`,
  `WorkspacePickerEntry`, `WorkspaceActiveSessionView`, `WorkspaceIndexStatus`), the
  `HarnessUiApi` methods (`projects`, `workspaces`, `createWorkspace`, `assignProjectWorkspace`,
  `workspacePickerList`, `workspacePickerCreate`, `workspaceProjects`, `workspaceFiles`,
  `workspaceFile`, `workspaceFileBlob`, `sessions`, `archiveWorkspaceSession`,
  `unarchiveWorkspaceSession`), `harnessErrorMessage`, the already-ported
  `projects/harness-scoped-credentials/`, `projects/harness-scoped-integrations/` and
  `workspaces/harness-file-preview/` (row 1, delivered `7c764585`) folders, the
  `TerminalSurfaceComponent` package import from `@decaf-ts/for-angular/terminal`, the optional
  `Router`, the `TranslateService`, and the helper module `./workspace-activity-model` (305 lines,
  own spec). Its spec (739 lines / 26 tests) passes today, and its story (308 lines / 15 exports
  with the closing `Dark mode`) plus its 3-test story spec are green. The app demo page
  (`src/app/pages/harness/workspaces/workspaces.page.ts` and its 133-line / 4-test spec) hosts it
  and imports it from the flat path.

It cannot be themed through the shared class-slot contract, registered through the decaf dynamic
registry, or follow the media service's dark palette like every other contract-compliant
component; its spec selects `.harness-workspaces__*` classes, three story plays and the app spec
select the same classes, and the `is-active`/`is-directory`/`is-running` state classes break the
`dcf-` selector rule.

When this ships, the workspaces page lives in its own folder with the six contract artifacts, its
look comes from `theme.ts` slots with palette-only Tailwind classes in light and dark, it
registers and reacts to the dark palette like the rest of the library, its spec selects stable
testids and proves the theme through the DOM, its story keeps every export with the closing
`Dark mode`, the entry re-exports it from its folder path, the app page and app spec import it
from the folder, and its README documents the API, behavior rules and gotchas.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in
every harness-ui slice delivered or in flight before this one (`workspaces/harness-file-preview/`,
`chat/harness-rewind-confirm/`, `chat/session-activities/`,
`providers/harness-provider-manager/`, `memory/` + `recovery/`, `chat/harness-decisions/` +
`chat/harness-plan-table/`, `projects/harness-scoped-credentials/` +
`projects/harness-scoped-integrations/`, `projects/harness-workspace-picker/`, `studio/`,
`workflow/`, `board/`, `graph/graph-canvas/` and the in-flight projects page): external template
and styles, `theme.ts` class slots, `IDecafComponent`, `@Dynamic()`, README and the canonical
story with the closing `Dark mode` story. The closest analog is the delivered
`workspaces/harness-file-preview/` folder (same entry, same area) plus the large-page precedent of
`projects/harness-projects-page/`; the registration and theme patterns come from
`chat/session-activities/`. No new abstraction is introduced. The rules that change an outcome
stay in the component class: the workspace load and first selection, the per-workspace reset, the
files tree navigation, the preview kind split and image object-URL lifecycle, the session row
projection and ordering through `workspace-activity-model`, the bounded-index tag, the
archive/unarchive state machine with the 409 `stopActivity` retry, and the create/dialog/folder
picker flow.

1. `HarnessWorkspacesPage` (exists) renders through
   `harness-workspaces-page/harness-workspaces-page.component.html` (new), which binds the slots
   of `harness-workspaces-page/theme.ts` (new) and the `elementClass()` root string.
2. `harness-workspaces-page/harness-workspaces-page.component.scss` (new) holds only the current
   `:host` block (`display: block`, `height: 100%`; the `--dcf-alias-text-primary`/CanvasText
   colour moves into the root slot).
3. `src/harness-ui/public-api.ts` (exists) re-exports the class from its folder path.
4. out: the same selector, the same `terminalInteractions` input and `sessionOpen` output, the
   same `HarnessUiApi` calls, the same routing-free DOM order, roles, aria attributes, labels and
   `harness.workspaces.*`/`harness.common.*` translation keys; the additive testids, the `dcf-`
   ids and the theme slots are the new hook surface. The three deliberate contract changes:
   `is-active` becomes the `workspaceActive` slot plus the existing `aria-current` (the class
   fails the `dcf-` hook rule), `is-directory` becomes the `entryDirectory` slot and `is-running`
   becomes the `indexDotRunning` slot; the `__code` and `__preview-image` dead rules and the
   reduced-motion block are removed (the global `a11y.scss` guard collapses every animation).

```mermaid
flowchart LR
    A["HarnessWorkspacesPage (exists)"] --> B["harness-workspaces-page/harness-workspaces-page.component.html (new)"]
    B --> C["harness-workspaces-page/theme.ts (new)"]
    A --> D["harness-workspaces-page/harness-workspaces-page.component.scss (new)"]
    A --> E["HarnessScopedCredentialsComponent + HarnessScopedIntegrationsComponent (exists, ported)"]
    A --> F["HarnessFilePreviewComponent (exists, ported)"]
    A --> G["TerminalSurfaceComponent (exists, terminal entry)"]
    A --> H["workspace-activity-model (exists, unchanged)"]
    I["src/harness-ui/public-api.ts (exists)"] --> A
    J["app workspaces.page.ts + spec (exists)"] --> A
    K["stories/harness-ui/harness-workspaces-page.stories.ts (exists)"] --> A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - the selector, the `terminalInteractions` input, the `sessionOpen` output, every signal/computed/method, the DOM order, roles, aria wiring, labels and i18n keys keep their names and behavior; only the file location, the styling source and the hook surface change (`is-active`/`is-directory`/`is-running` become theme slots) |
| stored data | nothing to migrate - the page reads `WorkspaceView`/`ProjectView`/`SessionSummary`/`WorkspaceDirectoryEntry`/`WorkspaceDirectoryResult`/`WorkspacePickerEntry` and writes through `createWorkspace`, `assignProjectWorkspace`, `workspacePickerCreate`, `archiveWorkspaceSession`, `unarchiveWorkspaceSession`; no shape changes |
| readers | `src/harness-ui/public-api.ts` re-exports the class from its folder path; `src/app/pages/harness/workspaces/workspaces.page.ts` and `workspaces.page.spec.ts` import it from the folder and select the new testids; the moved spec and three story plays select the testids; the entry README gains one statement |

Data: none - the page renders API projections; the only stored shapes are the API contracts in
`src/harness-ui/api/types.ts`, which do not change.

## Surface

None - nothing is consumed outside: no route, service, fetch or persisted shape is added. The
selector `ngx-decaf-harness-workspaces-page`, the exported class name, the `terminalInteractions`
input, the `sessionOpen` output and the rendered keys keep their names and types. The only
public-contract detail that moves is the module path of the class, which the entry re-exports
unchanged and every in-repo importer updates in the same slice; the additive testids, the `dcf-`
ids and the `dcf-` hook classes are the new hook surface.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts`
pattern, `@Dynamic()`, `IDecafComponent`, the secondary entry and the stable-testid convention
already exist in the repository.

## Slices

Two slices, each independently verifiable and committed separately.

1. **S1 - `HarnessWorkspacesPage` contract (criteria 1-10).** Move
   `src/harness-ui/workspaces/harness-workspaces-page.component.{ts,spec.ts}` into
   `src/harness-ui/workspaces/harness-workspaces-page/`; extract the template and the `:host`
   block; create `theme.ts`; bind every class through the theme and the root through
   `elementClass()`; replace the three state classes with theme slots; delete every off-palette
   hex, `color-mix` literal, `--dcf-alias-*` fallback and Canvas/CanvasText/Highlight/ActiveText/
   GrayText/Mark/LinkText keyword; add the stable testids and `dcf-` ids; add `@Dynamic()`,
   `IDecafComponent` and the dark-palette effect; update the spec (folder path, testids, theme
   contract, contract surface, dark mode, the three state-class assertions), the app page import,
   the app spec and the three story plays; write the component README; relax the scoped-credentials
   gate's importer pins on this component (flagged). Verification: the scoped lib run, the app run
   and the contract gate.
2. **S2 - entry README, evidence, roadmap, gates (criteria 11-14).** Add the entry README
   statement naming `HarnessWorkspacesPage`, fill the evidence index with the real gate output,
   keep the shared roadmap row current, update `REPORT.md`, and run every gate.

**Sequence at the shared files.** `src/harness-ui/public-api.ts` (the workspaces-page export line
271), `src/harness-ui/README.md` (one additive statement),
`src/app/pages/harness/workspaces/workspaces.page.ts` (the page import line 11) and
`workspaces.page.spec.ts` (the import line 14 and the class selectors at 53, 59, 112, 122) are
shared with the sibling slices only in the entry files: rows 80-81 are already implemented and
committed; row 82 is committed; row 83's implementation is in flight in this checkout; rows 84-87
have their specs written (row 87 is the files tab, whose export line 272 follows this one; rows
83-85 own the graph-canvas/mini/project-settings export lines). Every edit here is additive on
this spec's own lines - replace only the workspaces-page export line, add only the
`HarnessWorkspacesPage` name, edit only the workspaces-page import lines and its class selectors
in the app spec - and never reword, reorder or revert another slice's line. If a sibling's change
is present, it stays. `api/types.ts`, `api/harness-api.service.ts`, `api/errors.ts`,
`testing/harness-ui-testing.ts`, `testing/harness-fixtures.ts`,
`workspaces/workspace-activity-model.ts`, `workspaces/harness-file-preview/`,
`workspaces/harness-workspace-session.page.ts` and every sibling product folder are untouched.

Row 88 is ported by one implementer in two slices, never in parallel: S1 creates
`workspaces/harness-workspaces-page/` and touches the two shared entry files plus the two app
files, and S2 updates the shared prose and the gates.

**Checkout hazard (recorded, not a task).** At planning time the shared checkout does not compile:
row 83's in-flight implementation renamed `src/harness-ui/graph/graph-canvas.component.ts` into
`graph/graph-canvas/` (staged) while `src/harness-ui/public-api.ts:42`/`:295` still name the flat
path, and the moved `graph-canvas.component.spec.ts:423` raises TS18046. The baseline of this
spec was therefore measured at the clean HEAD (`71938345`) in a detached worktree and recorded in
`evidence/index.md`; the implementer must not start the scoped run until the tree compiles again
(row 83 finished or fixed by its owner) and must never "fix" row 83's files inside this slice.

## Criteria

### S1: HarnessWorkspacesPage (P1)

The workspaces page reaches the contract layout, styling source and registration contract without
changing its behavior, and its spec, story and app page select stable hooks.

**Acceptance Criteria**

1. The system SHALL place `HarnessWorkspacesPage` in
   `src/harness-ui/workspaces/harness-workspaces-page/` with
   `harness-workspaces-page.component.ts`, `harness-workspaces-page.component.html`,
   `harness-workspaces-page.component.scss`, `theme.ts`,
   `harness-workspaces-page.component.spec.ts` and `README.md`; the flat
   `src/harness-ui/workspaces/harness-workspaces-page.component.{ts,spec.ts}` SHALL be gone and
   `src/harness-ui/public-api.ts` SHALL export `HarnessWorkspacesPage` from
   `./workspaces/harness-workspaces-page/harness-workspaces-page.component`.
2. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
   `template:` or `styles:` property and no `host` metadata; the `.scss` SHALL hold only the
   current `:host` block (`display: block`, `height: 100%`; the CanvasText text colour moves into
   the root slot) and no component class rule, media query, keyframes block or colour
   declaration.
3. The component SHALL keep its public contract: selector `ngx-decaf-harness-workspaces-page`;
   the `terminalInteractions` input (default `[]`) and the `sessionOpen` output of
   `{ workspaceId: string; sessionId: string }`; the 39 signals `workspaces`, `loading`, `error`,
   `activeId`, `projects`, `projectsLoading`, `projectsError`, `files`, `filesLoading`,
   `filesError`, `currentPath`, `fileLoading`, `fileError`, `fileContent`, `activeFilePath`,
   `previewKind`, `fileImageUrl`, `projectsCatalog`, `createOpen`, `newTitle`, `newPath`,
   `newProjectId`, `creating`, `createError`, `createNotice`, `browseOpen`, `browsePath`,
   `browseEntries`, `browseLoading`, `browseBusy`, `browseError`, `newFolderName`, `allSessions`,
   `archivedSessionIds`, `selectedSessionIds`, `archiveBusy`, `archiveError`, `archiveNotice` and
   `archiveForceAvailable`; the 6 computeds `activeWorkspace`, `sessionRows`, `activeSessions`,
   `archivedSessions`, `indexSummary` and `hasActivity`; the 27 public methods `startCreate`,
   `cancelCreate`, `onOverlayClick`, `onDialogKeydown`, `createWorkspace`, `openBrowser`,
   `loadBrowser`, `browseInto`, `browseUp`, `useFolder`, `createFolder`, `openNewSession`,
   `loadWorkspaces`, `selectWorkspace`, `toggleSession`, `formatActivityTime`, `activityKinds`,
   `openSession`, `archiveSelected`, `archiveSession`, `restoreSession`, `loadProjects`,
   `reloadFiles`, `reloadActiveFile`, `loadFiles`, `openEntry` and `openFile`; the 7 private
   `loadProjectCatalog`, `finishCreate`, `seedArchivedFromDescriptors`, `loadSessions`,
   `beginArchive`, `runArchive` and `revokeFileImage`; the kept `OnPush` strategy (already
   declared, never added or removed by this port); and the class and member JSDoc SHALL stay
   current; the 26 existing behavior tests SHALL stay and drive the component through the
   rendered DOM.
4. The `theme.ts` module SHALL expose `IHarnessWorkspacesPageTheme` and
   `harnessWorkspacesPageTheme` (`as const satisfies`) with the 62 scalar slots `root`, `header`,
   `title`, `headerActions`, `notice`, `button`, `buttonPrimary`, `buttonQuiet`, `overlay`,
   `dialog`, `sectionTitle`, `hint`, `field`, `fieldControl`, `pathRow`, `fieldText`, `browser`,
   `browserHeader`, `browserPath`, `browserList`, `browserEntry`, `browserCreate`, `dialogActions`,
   `state`, `stateError`, `empty`, `resources`, `projects`, `projectList`, `project`, `projectName`,
   `projectKey`, `activity`, `activityHeader`, `indexTag`, `indexDot`, `indexDotRunning`,
   `sessionList`, `session`, `sessionArchived`, `sessionCheck`, `sessionTitle`, `sessionMeta`,
   `sessionActions`, `archived`, `archivedSummary`, `filesHeader`, `path`, `entries`, `entry`,
   `entryDirectory`, `entryIcon`, `workspaceItem`, `workspaceActive`, `workspaceTitle`, `layout`,
   `listPane`, `filesPane`, `editor`, `editorSurface`, `editorSurfaceEmpty` and `terminal`, plus
   the `sessionStateTone` record keyed by the `WorkspaceSessionStateTone` type alias
   (`'running' | 'waiting' | 'idle' | 'archived'`, 4 entries); every variant and record entry
   SHALL repeat the base classes it composes; every hook class SHALL carry the `dcf-` prefix
   (`dcf-harness-workspaces`, `dcf-harness-workspaces__entry`,
   `dcf-harness-workspaces__entry--directory`, ...); `theme.ts` SHALL also hold the
   `WorkspaceSessionStateTone` alias; the component SHALL expose `protected readonly theme:
   IHarnessWorkspacesPageTheme = harnessWorkspacesPageTheme`; the component spec SHALL walk every
   scalar slot and every record entry through the rendered DOM, reading each class string from the
   theme constant and never hardcoding it.
5. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values
   (`#15803d` and `#ffffff` included), zero `color-mix` literals, zero Canvas, CanvasText,
   Highlight, ActiveText, GrayText, Mark or LinkText keywords, zero `green`/`DarkOrange` fallbacks,
   zero `--dcf-alias-*` fallbacks, zero `is-active`/`is-directory`/`is-running` classes and zero
   relative `src/lib` imports; every colour SHALL be a Tailwind palette utility with its `dark:`
   counterpart in the same class string, muted text SHALL be `text-gray-500 dark:text-gray-400`,
   surfaces `bg-white dark:bg-white/[0.03]`, borders `border-gray-200 dark:border-gray-700`, the
   brand maps to `primary-*`, success to `success-*`, warning to `warning-*`, errors to `error-*`
   and neutrals to `gray-*`; `#15803d` becomes the success tone and `#ffffff` on the primary
   button becomes `text-white`; the active workspace item becomes the `workspaceActive` slot bound
   with `[ngClass]` (the semantic state stays on `[attr.aria-current]`), the directory marker
   becomes `entryDirectory`, the running index dot becomes `indexDotRunning` with Tailwind's
   `animate-pulse` (the global `a11y.scss` reduced-motion guard collapses it - no component motion
   block is added); the index dot keeps `size-2`, the session checkbox `size-4`, the entry rows
   `min-h-9`, the browser rows `min-h-8`, the buttons `min-h-[34px]`/`min-h-[30px]`, the terminal
   `min-h-[120px] max-h-[30%]` and the dialog `w-[min(640px,100%)]
   max-h-[min(90vh,760px)]`; the derived font sizes stay exact (`text-xl` title, `text-[0.95rem]`
   section titles, `text-xs` project keys, `text-[0.72rem]` paths/index tag/session meta,
   `text-[0.82rem]` notice/hint/field/archived summary, `text-[0.78rem]` quiet buttons,
   `text-[0.74rem]` browser path, `text-[0.7rem]` session badge, `text-[0.85rem]` empty states);
   text-like fields (`fieldControl`, `fieldText` and the browser create input) follow the styling
   skill's single focus pattern (`focus:border-primary-500 dark:focus:border-primary-300
   focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden`), while buttons, entries, the
   workspace items and the session checkbox keep their `focus-visible` palette outline; the
   900 px and 520 px media blocks become `max-[900px]:`/`max-[520px]:` utilities (two-column
   layout with the editor spanning the full row under 900 px, one column and tighter root padding
   under 520 px); the `@keyframes` block, the reduced-motion block and the dead `__code` and
   `__preview-image` rules are gone, and the duplicated `__notice` pair consolidates onto one
   slot.
6. The template SHALL keep every translated label (the 45 `harness.workspaces.*`/`harness.common.*`
   keys below), the `role="presentation"` overlay, the `role="dialog"` with `aria-modal` and its
   `aria-labelledby`, the Escape routing (folder picker first, dialog second), the backdrop close,
   the `role="alert"` error blocks (page, projects, files, file, activity/archive and create), the
   `role="status"` loading/empty/notice states, the `role="list"` collections, the seven
   `aria-label` groups (browser, resources, activity, workspace list, files, editor, terminal),
   the `aria-hidden` glyphs, the session checkbox `aria-label`, the `[attr.aria-current]` on the
   active workspace item, the `[attr.data-state]`/`[attr.data-indexing]` attributes, the
   `terminalInteractions`/`title`/`disabled` bindings on `ngx-decaf-terminal-surface`, the
   `scopeKind`/`scopeId` bindings on `ngx-decaf-harness-scoped-credentials` and
   `ngx-decaf-harness-scoped-integrations`, and the four bindings on
   `ngx-decaf-harness-file-preview`; SHALL keep the 29 existing static testids and the 8 dynamic
   testid patterns; SHALL add the static testids `workspaces-header`, `workspaces-list`,
   `workspaces-list-state`, `workspaces-error`, `workspaces-files`, `workspaces-files-path`,
   `workspaces-files-state`, `workspaces-files-error`, `workspaces-entry`, `workspaces-editor`,
   `workspaces-editor-path`, `workspaces-editor-surface`, `workspaces-editor-state`,
   `workspaces-editor-error`, `workspaces-editor-empty`, `workspaces-archive-notice` and
   `workspaces-session-check`; and SHALL prefix the four authored ids with `dcf-`
   (`dcf-new-workspace-title`, `dcf-new-workspace-path`, `dcf-new-workspace-title-input`,
   `dcf-new-workspace-project`) while updating every matching `for` and `aria-labelledby`
   reference.
7. The component SHALL preserve every behavior: the project-catalog load (empty on failure), the
   workspace load with the first workspace selected and the preferred-id reselection after
   creation, the loading/error-with-retry/empty states, the per-workspace reset of path, file
   preview, project list, selection and archive feedback, the files listing with directory
   navigation and reload, the file preview split through `filePreviewKind` (bounded text through
   `workspaceFile`; image blob through `workspaceFileBlob` with the object URL created, revoked on
   replace/close/destroy), the file error with retry, the assigned-projects reverse lookup with
   its loading/empty/error states, the session rows from the descriptor or the durable snapshot
   with the state ordering and the via-model subtitles, the bounded-index tag (running ratio,
   complete without ratio, absent without descriptor), the bulk/single archive and restore with
   the `stopActivity` 409 retry and the non-409 plain error, the archived details list, the
   new-workspace dialog (path/title/project, validation-disabled submit, success notice), the
   server-side folder browser (list directories only, navigate, up, use folder, create folder),
   the `/chat` draft navigation with the `workspaceId` query param, the `sessionOpen` emission
   plus `/workspaces/:id?session=` navigation, the optional-Router no-op, and the axe-clean loaded
   and activity screens. The 26 behavior tests SHALL pass.
8. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-harness-workspaces-page-<generated value>`, a `locale` model, a
   `refreshing` model, an `enableDarkMode` input defaulting to `true`, and an `elementClass`
   computed joining the root slot with caller classes; the component SHALL carry `@Dynamic()`;
   its imports SHALL include `CommonModule` for the `[ngClass]` bindings; and it SHALL toggle
   `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
   `untracked`; the moved spec SHALL add the theme-contract, `IDecafComponent`-surface and
   dark-mode tests.
9. The system SHALL update every in-repo consumer of the workspaces page:
   `src/harness-ui/public-api.ts:271` SHALL export it from the folder path;
   `src/app/pages/harness/workspaces/workspaces.page.ts:11` SHALL import it from the folder path;
   `workspaces.page.spec.ts` SHALL import it from the folder path and select the new testids
   (`workspaces-entry` in its mount wait and `entryByText`, `workspaces-editor-surface` in its two
   preview assertions) instead of `.harness-workspaces__entry`/`.harness-workspaces__editor-surface`;
   `src/stories/harness-ui/harness-workspaces-page.stories.ts` SHALL keep its 15 exports and its
   closing `Dark mode`, re-pointing the `FilePreview`, `DirectoryNavigation` and `PreviewError`
   plays to `workspaces-entry`, `workspaces-editor-surface` and `workspaces-editor-error`; the
   moved spec SHALL import `../../testing/harness-ui-testing` and `./theme`, select the testids
   instead of `.harness-workspaces__*`, replace the `is-active`/`is-directory` assertions with the
   active-state (`aria-current` plus the `workspaceActive` slot) and `entryDirectory` slot
   assertions, replace the session-row class counting with the row testids, keep the 26 behavior
   tests and add the theme-contract, `IDecafComponent`-surface and dark-mode tests; no file SHALL
   import the flat path or select `.harness-workspaces__*`.
10. The component README SHALL document what it is, the consumer API (`terminalInteractions`,
    `sessionOpen` and the shared `IDecafComponent` members), the API flow (`projects`,
    `workspaces`, `createWorkspace`, `assignProjectWorkspace`, `workspacePickerList`,
    `workspacePickerCreate`, `workspaceProjects`, `workspaceFiles`, `workspaceFile`,
    `workspaceFileBlob`, `sessions`, `archiveWorkspaceSession`, `unarchiveWorkspaceSession`), the
    session projection rule (`workspace-activity-model`), the archive confirmation/409 rule, the
    data-testid and `dcf-` id contract, the `harness.workspaces.*` key groups, the gotchas
    (runtime-free palette slots, 900/520 collapses, the image object-URL lifecycle, the optional
    Router, the consumer-owned `harness.workspaces.activity.state.` prefix) and the scoped spec
    command.
11. The shared contracts SHALL stay unchanged: `src/harness-ui/api/types.ts`,
    `src/harness-ui/api/harness-api.service.ts`, `src/harness-ui/api/errors.ts`,
    `src/harness-ui/testing/harness-ui-testing.ts`, `src/harness-ui/testing/harness-fixtures.ts`,
    `workspaces/workspace-activity-model.ts`, `workspaces/harness-workspace-session.page.ts` and
    the ported `workspaces/harness-file-preview/`,
    `projects/harness-scoped-credentials/` and `projects/harness-scoped-integrations/` folders keep
    their shapes and helpers; the scoped-credentials gate's importer pins on the workspaces page
    SHALL move to the folder path with the `../../projects/...` expected imports in the same
    change, and the relaxation SHALL be flagged in `REPORT.md`.

### S2: entry README, evidence, roadmap and gates (P1)

The page is proven by the contract gate, the deterministic specs and the recorded gate commands,
with the shared prose files and the series guide kept current.

12. The entry `src/harness-ui/README.md` SHALL name `HarnessWorkspacesPage` among the components
    converted to the `theme.ts` contract while keeping the remaining-inline parity statement
    true; the edit SHALL be additive on this slice's lines and SHALL NOT reword or revert another
    slice's statement.
13. The evidence index SHALL record the scoped lib unit run, the app unit run, lint, the spec
    typecheck, the lib typecheck, both contract-gate modes, the relaxed scoped-credentials gate
    and the parent roadmap gate with their exit status at the reviewed HEAD.
14. The shared roadmap row 88 SHALL read
    `in spec entry-component-contract-port-harness-workspaces-page` in `roadmap.md` and
    `evidence/inventory.tsv`, row 87 SHALL stay assigned to
    `entry-component-contract-port-harness-workspace-files-tab`, row 89 SHALL stay outside this
    spec, and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
    and
    `node workdocs/ai/specs/features/entry-component-contract-port-harness-workspaces-page/check-harness-workspaces-page-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
15. The scoped lib unit run SHALL pass the moved workspaces-page spec (the 26 behavior tests plus
    the theme-contract, `IDecafComponent`-surface and dark-mode tests) and its story spec (3
    tests), the app unit run SHALL pass with the re-pointed `workspaces.page.spec.ts`, and the
    lint gate and the two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| `HarnessCommandPaletteComponent` (row 89) and every other harness-ui or gen-ui row | The next pending rows; they follow from the roadmap |
| The graph editor rows (`src/diagrams/components/graph/**`) | Program scope excludes the graph editor (owner decision 2026-12-16, "nao pow, nao inclui graph!") |
| Changing `WorkspaceView`, `ProjectView`, `SessionSummary`, `WorkspaceDirectoryEntry`, `WorkspaceDirectoryResult` or `WorkspacePickerEntry` | The port preserves the API contracts |
| Changing `HarnessUiApi` calls or `workspace-activity-model` | The component keeps calling the existing methods with the same arguments and keeps the projection helper |
| Changing the ported scoped-credentials, scoped-integrations, file-preview or terminal components | They are delivered siblings; this page only hosts them by tag with the same bindings |
| Renaming the selector, class name, input, output, signals, computeds or methods | They are the proven public contract |
| Adding `ChangeDetectionStrategy.OnPush` | The component already declares it; POLICY 2026-12-16 makes it optional on existing components and this port keeps it |
| Rewriting the page layout, the dialog mechanism or the session projection | Structure preservation: the port aligns styling and registration, not the composition |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, the app run, lint and the two typechecks settle this delivery |
| Fixing row 83's in-flight `graph-canvas` implementation (which breaks this checkout's compile at planning time) | It belongs to its own slice; this spec records the hazard and waits for a compiling tree |
| Screenshots or capture files | POLICY 2026-12-16: no before/after screenshots |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| One component in this spec | Row 88 only (`HarnessWorkspacesPage`, 1867 lines) | 1867 lines is above the program's 1144-line solo benchmark; the coordinator correction of 2026-12-16 gives a very large component its own spec and rows 86-87 were already assigned | y |
| Folder move | `src/harness-ui/workspaces/harness-workspaces-page/` | The component skill scopes `theme.ts` to one component; every delivered harness-ui slice moved its flat files into folders, and the roadmap rule moves a flat component into `<area>/<name>/` | n |
| Theme shape | 62 scalar slots plus the `sessionStateTone` record keyed by `WorkspaceSessionStateTone` (4 entries) and the type alias | Derived rule by rule from the current stylesheet (about 70 rule blocks): hover/focus/disabled rules fold into the base slots, the three state classes become variant slots, the state badge variants become the record, and the dead rules and motion blocks are dropped | n |
| Brand colour mapping | `Highlight`/brand -> `primary-*`; `green`/`#15803d` -> `success-*`; `DarkOrange` -> `warning-*`; `ActiveText`/errors -> `error-*`; Canvas/CanvasText/neutrals -> `gray-*`; `#ffffff` -> `text-white` | Settled from code precedent (coordinator direction 2026-12-16, delivered harness slices) and the styling skill's palette; no owner question | y |
| Active-state hook | The active workspace item binds the `workspaceActive` slot (carrying `dcf-harness-workspaces__workspace--active`) and keeps `aria-current="true"`; the spec, app spec and story play assert `aria-current` | The `is-active` class fails the `dcf-` prefix rule, and `aria-current` is already the semantic state the template carries; every consumer asserting the class moves with the port | n |
| Additive testids | The 29 existing static testids and 8 dynamic patterns stay; 17 static testids are added (root states, panes, entries, editor surface, session check, archive notice); the workspace and session row hooks stay the existing dynamic patterns | The spec, the app spec and three story plays select `.harness-workspaces__*` classes today; stable testids keep every gesture proven | n |
| `dcf-` ids | The 4 authored ids become `dcf-new-workspace-title`, `dcf-new-workspace-path`, `dcf-new-workspace-title-input` and `dcf-new-workspace-project`, with every `for`/`aria-labelledby` updated | The styling skill prefixes project-authored ids with `dcf-`; the dialog title id keeps its `aria-labelledby` wiring | n |
| `@decaf-ts/for-angular` counterpart | None with source; the reference checkout names the tag only in catalog and handover documentation | The owner asked to check before porting; the checkout was searched on 2026-12-16 and holds no component source, so there is no partially migrated implementation to compare | y |
| Baseline environment | Measured at the clean HEAD `71938345` in a detached worktree | The shared checkout carries row 83's in-flight implementation, which breaks the test build (`public-api.ts` flat `graph-canvas` exports and a TS18046 in the moved spec); the target files are unchanged between HEAD and the working tree | y |
| App run scope | `npm run test:app` proves the re-pointed `workspaces.page.spec.ts` | The owner rule names `npm run test:app` as the app command and the suite is green at the planning HEAD (75 files, 439 tests) | n |

**Parallel safety.** The slice runs in this checkout, where rows 80-82 are already implemented and
committed, row 83's implementation is in flight, and rows 84-87 have their specs written; every
slice touches `src/harness-ui/public-api.ts` and `src/harness-ui/README.md`, which this spec edits
additively on its own lines. The product folder `workspaces/harness-workspaces-page/` is disjoint
from every sibling folder; `workspaces/harness-file-preview/`,
`workspaces/harness-workspace-files-tab.component.ts` (row 87, in spec),
`workspaces/harness-workspace-session.page.ts`, `workspaces/workspace-activity-model.ts`,
`graph/`, `board/`, `workflow/`, `studio/`, `chat/`, `memory/`, `recovery/`, `providers/`,
`projects/` and `src/gen-ui` stay untouched except the named consumer lines.

**Open questions:** none blocking - the solo scope, the folder name, the theme shape, the
`dcf-` ids and the active-state hook are recorded above and do not stop the deliverable.

## Differences from the source

None - no visual design source binds this change; the current component state is evidence, and
the contract in `decaf-angular-component` defines the target. The single deliberate behavioral
surface change is the hook surface: the `is-active`, `is-directory` and `is-running` classes
become theme slots (the semantic state stays on `aria-current`, `data-state` and
`data-indexing`); it is flagged in `REPORT.md`.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Program scope, 2026-12-16: only harness-ui and gen-ui entries; the graph editor is excluded (owner: "nao pow, nao inclui graph!").
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` row 88, `evidence/inventory.tsv` row 88, `check-roadmap.mjs`); the in-flight templates `entry-component-contract-port-harness-workspace-files-tab/` (row 87, predecessor) and `entry-component-contract-port-harness-projects-page/` (row 86, the large-page precedent).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract, secondary-entry rules, native-control reuse, README, no `[style.*]`), `decaf-angular-styling` (palette, dark, text-field focus pattern, `dcf-` hooks, global reduced motion), `decaf-angular-storybook` (closing `Dark mode`, module JSDoc characteristics, plays), `decaf-angular-testing` (theme slot proof through the DOM).
- Current state: `src/harness-ui/workspaces/harness-workspaces-page.component.ts` (1867 lines; selector 54, `OnPush` 56, imports 57-63, host metadata 64, template 65-613, styles 614-1089 with about 70 rule blocks, `@keyframes` 974 and media at 983/1072/1080, class 1091-1867; `terminalInteractions` 1098; `sessionOpen` 1104; signals 1107-1188; `activeWorkspace` 1191, `sessionRows` 1196, `activeSessions` 1201, `archivedSessions` 1203, `indexSummary` 1206, `hasActivity` 1211; constructor 1217; `loadProjectCatalog` 1230; `startCreate` 1247; `cancelCreate` 1266; `onOverlayClick` 1279; `onDialogKeydown` 1291; `createWorkspace` 1308; `finishCreate` 1351; `openBrowser` 1370; `loadBrowser` 1384; `browseInto` 1410; `browseUp` 1422; `useFolder` 1435; `createFolder` 1448; `openNewSession` 1476; `loadWorkspaces` 1489; `selectWorkspace` 1520; `seedArchivedFromDescriptors` 1541; `loadSessions` 1554; `toggleSession` 1569; `formatActivityTime` 1581; `activityKinds` 1594; `openSession` 1605; `archiveSelected` 1624; `archiveSession` 1641; `restoreSession` 1659; `beginArchive` 1682; `runArchive` 1689; `loadProjects` 1720; `reloadFiles` 1747; `reloadActiveFile` 1757; `loadFiles` 1769; `openEntry` 1795; `openFile` 1811; `revokeFileImage` 1859; state classes at 342/506/556; off-palette `#15803d` 821 and `#ffffff` 826; 15 `color-mix` and 76 `--dcf-alias-*` references; 4 authored ids at 98/117/138/148); spec `harness-workspaces-page.component.spec.ts` (739 lines, 26 tests; `.harness-workspaces__*` queries; `is-directory`/`is-active` assertions; `byTestId` helper at 235); story `src/stories/harness-ui/harness-workspaces-page.stories.ts` (308 lines, 15 exports; plays `WorkspaceSwitch` 73-87, `FilePreview` 89-104, `DirectoryNavigation` 106-127, `PreviewError` 129-152 selecting `.harness-workspaces__entry`/`__editor-surface`, `SessionOpen` 154-169, `ArchiveSession` 171-187, `TerminalInteractions` 189-200, `NewWorkspaceDialog` 202-219, `CreateWorkspace` 221-244, `Loading` 246-253, `Error` 255-266, `Empty` 268-275, `EmptyFiles` 277-286, `Dark mode` 288-308) and its 3-test story spec.
- Consumers: `src/harness-ui/public-api.ts:271`; `src/app/pages/harness/workspaces/workspaces.page.ts:11` (import) and `:39` (imports list); `src/app/pages/harness/workspaces/workspaces.page.spec.ts:14` (import), `:53`/`:59` (`.harness-workspaces__entry`), `:112`/`:122` (`.harness-workspaces__editor-surface`).
- Shared contracts and helpers: `src/harness-ui/api/types.ts:460` (`WorkspaceSessionActivityState`), `:487` (`WorkspaceActiveSessionView`), `:506` (`WorkspaceIndexStatus`), `:541` (`WorkspaceView`), `:579` (`WorkspaceDirectoryEntry`), `:593` (`WorkspaceDirectoryResult`), `:629` (`CreateWorkspaceRequest`), `:645` (`WorkspaceCreateValue`), `:660` (`WorkspacePickerEntry`), `:676` (`WorkspacePickerListing`), `:1514` (`SessionSummary`); `HarnessUiApi` in `src/harness-ui/api/harness-api.service.ts` (`projects` 312, `workspaces` 328, `createWorkspace` 342, `workspacePickerList` 355, `workspacePickerCreate` 370, `workspaceFileBlob` 409, `workspaceFiles` 417, `workspaceFile` 432, `archiveWorkspaceSession` 463, `unarchiveWorkspaceSession` 481, `assignProjectWorkspace` 501, `workspaceProjects` 526, `sessions` 872); `src/harness-ui/api/errors.ts` (`harnessErrorMessage`); `workspaces/workspace-activity-model.ts` (`buildWorkspaceSessionRows` 187, `isActiveArchiveConflict` 302, `mergeArchivedSessionIds` 267, `summarizeWorkspaceIndex` 239, `withoutArchivedSessionId` 285, `WorkspaceSessionRow` 19, `WorkspaceIndexSummary` 46); `src/harness-ui/testing/harness-ui-testing.ts:98` (`createFakeHarnessApi`), `:118` (`harnessTestProviders`), `:151` (`mountHarness`), `:168` (`harnessRoot`), `:199` (`normalizeText`), `:236` (`buttonByText`), `:256` (`expectNoAxeViolations`), `:311` (`StubTerminalSurfaceComponent`) and `:19` (`export * from './harness-fixtures'`, including `workspaceView` 312, `sessionSummary` 331, `workspaceActivity` 348, `workspaceIndexStatus` 360, `directoryResult` 378, `fileText` 475, `projectView` 292); `src/lib/shared/interfaces.ts:194` (`IDecafComponent`); `src/lib/services/media/media.service.ts:39` (`NgxMediaService`), `:98` (`isDarkModeSignal`), `:812` (`toggleClass`); `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`).
- Contract analog: `src/harness-ui/chat/session-activities/` (component `:49` `@Dynamic()`, `:55` `templateUrl`, `:56` `styleUrl`, `:58` `implements IDecafComponent`, `:60` the theme property, `:65` `className`, `:67` `uid`, `:69` `locale`, `:71` `refreshing`, `:73` `enableDarkMode`, `:93` `elementClass`, `:96-100` the dark effect with `untracked`; `theme.ts:35` interface, `:57` const, `:88` `as const satisfies`; `README.md` section shape at `:1-100`); the smaller `src/harness-ui/projects/harness-workspace-picker/` (spec `:31-37` `expectSlotRendered`, `:41-52` `mediaProvider`, `:225-251` contract-surface and dark-mode tests); the same-entry folder `src/harness-ui/workspaces/harness-file-preview/`.
- i18n catalogs: `src/lib/i18n/data/en.json` and `pt.json` already hold every rendered static key - the 45 keys `harness.common.{cancel,retry}` and the `harness.workspaces.*` groups (`title`, `new`, `loading`, `empty`, `files`, `filesLoading`, `filesEmpty`, `fileLoading`, `pick`, `list`, `editor`, `editorPlaceholder`, `terminal`, `resources`, `created`, `createTitle`, `createHint`, `projects.title|loading|empty`, `activity.title|empty|open|restore|archive|archiveSelected|archiveStop|archived|archivedNotice|indexing|indexComplete`, `activity.state.archived`, `field.path|pathPlaceholder|title|project|noProject|browse|useFolder|newFolder|createFolder|create`, `session.new`) plus the `harness.workspaces.activity.state.` prefix (consumer-owned per the entry README, `src/harness-ui/README.md:196`); en and pt share the key set; no key is added.
- Story utilities: `src/stories/utils/dark-mode.ts:1` (`darkModeTemplate`), `src/stories/utils/story-meta.ts:34` (`getStoryMeta`), `src/stories/utils/harness-story-data.ts` (`createHarnessStoryApi`, `harnessStoryProviders`), `src/harness-ui/testing/harness-fixtures.ts:378` (`directoryResult`).
- Neighbour gate to relax: `workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract.mjs:103` and `:202` pin the flat `src/harness-ui/workspaces/harness-workspaces-page.component.ts` as an importer of the two scoped components; both move to the folder path with the `../../projects/...` expected imports in this slice.
- `@decaf-ts/for-angular` reference checkout: searched on 2026-12-16 for `HarnessWorkspacesPage` and `harness-workspaces-page`; matches only in catalog and handover documentation, no component source.
