# Frontend task prompt (complement) — entry component contract port, harness-ui slice (workspaces page)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49`
  (`@Dynamic()`), `:55` (`templateUrl`), `:56` (`styleUrl`), `:58`
  (`implements IDecafComponent`), `:60` (`protected readonly theme`), `:65` (`className`), `:67`
  (`uid` with `generateRandomValue()`), `:69` (`locale` model), `:71` (`refreshing` model), `:73`
  (`enableDarkMode` input), `:93` (`elementClass` computed joining the root slot with caller
  classes), `:96-100` (dark-palette effect, `:99` the `toggleClass` call inside `untracked`).
  Theme shape: `src/harness-ui/chat/session-activities/theme.ts:35` (interface), `:57` (const,
  slot strings carrying `dcf-` hooks plus palette Tailwind classes with `dark:` pairs), `:88`
  (`as const satisfies`). The smaller analog:
  `src/harness-ui/projects/harness-workspace-picker/theme.ts` and its spec
  `harness-workspace-picker.component.spec.ts:31-37` (`expectSlotRendered`), `:41-52`
  (`mediaProvider` with the `NgxMediaService` stub), `:225-251` (the `IDecafComponent` surface
  and dark-mode tests). README section shape: `src/harness-ui/chat/session-activities/README.md:1`
  (title), `:6` (`What it is`), `:15` (`Consumer API`), `:51` (`i18n keys and fallbacks`), `:71`
  (`data-testid contract`), `:85` (`Gotchas`), `:100` (`Spec`). Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`.
- **FACTS — `HarnessWorkspacesPage` (`src/harness-ui/workspaces/harness-workspaces-page.component.ts`,
  1867 lines, opened in this planning run):**
  - Inline template to replace: `:65-613` (549 lines); inline styles: `:614-1089` (476 lines, 85
    selector lines folded into about 70 rule blocks, `@keyframes harness-workspaces-pulse` at 974,
    media at 983 (reduced motion), 1072 (900 px) and 1080 (520 px)); `host: { class:
    'harness-workspaces' }` `:64` (remove; the root binding comes from `elementClass()`); selector
    `:54`; `OnPush` already `:56`; imports `:57-63` (`DcfTranslatePipe`, `TerminalSurfaceComponent`
    from `@decaf-ts/for-angular/terminal`, the two ported scoped components and the ported file
    preview; add `CommonModule` for `[ngClass]`); class `:1091-1867`. Imports `:1-29`:
    `ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, output, signal` from
    `@angular/core`; `:2` `takeUntilDestroyed`; `:3` `Router`; `:4` `DcfTranslatePipe` from
    `@decaf-ts/for-angular`; `:5` `TranslateService`; `:6` the terminal surface; `:7-8` the API
    service and errors; `:9-10` the two scoped components; `:11-18` the API types; `:19-20` the
    file preview and its kind type; `:21-29` the `workspace-activity-model` helper. After the move
    these become `../../api/...` and `../../projects/...`; `../harness-file-preview/...`,
    `../workspace-activity-model` and the `@decaf-ts/for-angular/terminal` package import stay a
    single level up/unchanged.
  - Public surface to preserve: input `terminalInteractions` `:1098`; output `sessionOpen` `:1104`;
    signals `workspaces` `:1107`, `loading` `:1109`, `error` `:1111`, `activeId` `:1113`,
    `projects` `:1116`, `projectsLoading` `:1118`, `projectsError` `:1120`, `files` `:1123`,
    `filesLoading` `:1125`, `filesError` `:1127`, `currentPath` `:1129`, `fileLoading` `:1132`,
    `fileError` `:1134`, `fileContent` `:1136`, `activeFilePath` `:1138`, `previewKind` `:1140`,
    `fileImageUrl` `:1142`, `projectsCatalog` `:1145`, `createOpen` `:1147`, `newTitle` `:1149`,
    `newPath` `:1151`, `newProjectId` `:1153`, `creating` `:1155`, `createError` `:1157`,
    `createNotice` `:1159`, `browseOpen` `:1161`, `browsePath` `:1163`, `browseEntries` `:1165`,
    `browseLoading` `:1167`, `browseBusy` `:1169`, `browseError` `:1171`, `newFolderName` `:1173`,
    `allSessions` `:1176`, `archivedSessionIds` `:1178`, `selectedSessionIds` `:1180`,
    `archiveBusy` `:1182`, `archiveError` `:1184`, `archiveNotice` `:1186`,
    `archiveForceAvailable` `:1188`; computeds `activeWorkspace` `:1191`, `sessionRows` `:1196`,
    `activeSessions` `:1201`, `archivedSessions` `:1203`, `indexSummary` `:1206`, `hasActivity`
    `:1211`; public methods `startCreate` `:1247`, `cancelCreate` `:1266`, `onOverlayClick` `:1279`,
    `onDialogKeydown` `:1291`, `createWorkspace` `:1308`, `openBrowser` `:1370`, `loadBrowser`
    `:1384`, `browseInto` `:1410`, `browseUp` `:1422`, `useFolder` `:1435`, `createFolder` `:1448`,
    `openNewSession` `:1476`, `loadWorkspaces` `:1489`, `selectWorkspace` `:1520`, `toggleSession`
    `:1569`, `formatActivityTime` `:1581`, `activityKinds` `:1594`, `openSession` `:1605`,
    `archiveSelected` `:1624`, `archiveSession` `:1641`, `restoreSession` `:1659`, `loadProjects`
    `:1720`, `reloadFiles` `:1747`, `reloadActiveFile` `:1757`, `loadFiles` `:1769`, `openEntry`
    `:1795`, `openFile` `:1811`; private `loadProjectCatalog` `:1230`, `finishCreate` `:1351`,
    `seedArchivedFromDescriptors` `:1541`, `loadSessions` `:1554`, `beginArchive` `:1682`,
    `runArchive` `:1689`, `revokeFileImage` `:1859`. Class JSDoc `:31-52`; keep it current.
  - Template markers to keep: root `section` `:66` with `data-testid="workspaces-page"`; header
    `:67-86` (`workspaces-page`/`new-workspace-success`/`new-workspace-open`); dialog `:88-258`
    (`role="presentation"` overlay `:89`, `role="dialog"` with `aria-modal` and
    `aria-labelledby="new-workspace-title"` `:90-97`, hint `:101`, error `:104-112`, path field and
    browse `:113-134`, title `:135-144`, project select `:145-160`, browser `:162-234` (up/path/use,
    entry list with dynamic testid `:206`, folder create), submit/cancel `:236-255`); page error
    and retry `:260-271`; resources `:273-323` (`workspace-resources`, projects states, hosted
    `ngx-decaf-harness-scoped-credentials` `:314-317` and `ngx-decaf-harness-scoped-integrations`
    `:318-321`); activity `:324-488` (index tag with `[class.is-running]` `:342` and
    `data-indexing`, archive selected `:360-372`, error/force `:375-393`, notice `:394-398`, active
    session rows `:400-449` with checkbox `:408-414`, state badge `[data-state]` `:416-418`, meta
    `:419-427`, open/archive `:428-446`, empty `:450-454`, archived details `:456-486`); layout
    `:490-610` (nav list `:491-517` with `[class.is-active]` `:506` and `[attr.aria-current]` `:507`,
    files pane `:519-569` with the entry list and `[class.is-directory]` `:556`, editor
    `:571-609` with the hosted `ngx-decaf-harness-file-preview` `:588-593` and
    `ngx-decaf-terminal-surface` `:602-608`).
  - Styles to rebuild as palette utilities: `:host` `:616-620` (colour becomes the root slot; keep
    block display and full height in the `.scss`); root `:621-627`; header/title `:628-637`;
    layout `:638-644`; resources/projects/project list `:645-688`; section title `:660-664`; pane
    group `:689-699`; editor `:700-735`; list resets `:736-744`; workspace/entry rows `:745-760`
    (hover `:761-764`); `is-active` `:765-768` (becomes `workspaceActive`); focus group `:769-774`;
    workspace title `:775-777`; paths `:778-787`; directory marker `:788-790`; files header
    `:791-793`; states `:794-806`; flex groups `:807-817`; notice `:818-822` and `:1058-1062`
    (consolidate); primary button `:823-827` (`#ffffff`); overlay/dialog `:828-849`; hint/field
    `:850-872`; path row `:873-878`; browser `:879-918`; preview image (dead) `:919-925`; button
    `:926-936`; activity `:937-987` (index tag `:952-963`, dot `:964-973`, keyframes `:974-982`,
    reduced motion `:983-987`); session list/rows `:988-1047`; archived `:1048-1057`; quiet button
    `:1063-1067`; disabled `:1068-1071`; media 900 `:1072-1079`; media 520 `:1080-1087`. Dead rule
    `__code` `:721-729`; off-palette `#15803d` `:821` and `#ffffff` `:826`; 15 `color-mix`; 76
    `--dcf-alias-*` references with Canvas/CanvasText/Highlight/ActiveText/`green`/`DarkOrange`
    fallbacks.
  - Spec to update: `harness-workspaces-page.component.spec.ts` (739 lines, 26 tests; barrel
    import `:4`; testing helpers `:7-22`, which become `../../testing/harness-ui-testing`; class
    helpers `workspaceButtons` `:61-63` and `entryButtons` `:65-67`, the list/state queries
    `:73`/`:83`/`:93`/`:141`/`:148`/`:154`/`:190`/`:206`/`:216`, `.harness-workspaces__session*`
    queries `:399-401`, `:431-433`, `:464`, `:706`, the checkbox query `:363-365` and the notice
    query `:580`). Replace the class queries with the testids and the fixture-driven dynamic ids
    (`workspace-<id>` for the workspace buttons, `workspace-session-<id>` for the rows), replace
    the `is-active`/`is-directory` assertions with the `aria-current` plus `workspaceActive` slot
    and `entryDirectory` slot assertions, and add the theme-contract test (62 slots + the
    `sessionStateTone` record x 4 through the DOM), the `IDecafComponent`-surface test and the
    dark-mode test (patterns above).
  - Story to keep current: `src/stories/harness-ui/harness-workspaces-page.stories.ts` (308 lines;
    module JSDoc `:13-20`; meta `:38-58`; `Default` `:71`; `WorkspaceSwitch` `:73-87` (testids
    survive); `FilePreview` `:89-104`, `DirectoryNavigation` `:106-127` and `PreviewError`
    `:129-152` re-point `.harness-workspaces__entry` to `[data-testid="workspaces-entry"]`,
    `.harness-workspaces__editor-surface` to `[data-testid="workspaces-editor-surface"]` and
    `.harness-workspaces__editor [role="alert"]` to `[data-testid="workspaces-editor-error"]`;
    `SessionOpen` `:154-169`; `ArchiveSession` `:171-187`; `TerminalInteractions` `:189-200`;
    `NewWorkspaceDialog` `:202-219`; `CreateWorkspace` `:221-244`; `Loading` `:246-253`; `Error`
    `:255-266`; `Empty` `:268-275`; `EmptyFiles` `:277-286`; `Dark mode` `:288-308`). Keep all 15
    exports and the closing `Dark mode`; its 3-test story spec stays unchanged.
  - Competitors of the moving element: the 4 authored ids `new-workspace-title` (h2 `:98`),
    `new-workspace-path` `:117`, `new-workspace-title-input` `:138` and `new-workspace-project`
    `:148` gain the `dcf-` prefix together with every `for`/`aria-labelledby` reference; the
    `is-active` class is replaced by the `workspaceActive` slot while `aria-current` stays.
- **FACTS — shared (opened in this run):**
  - Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`: `className`,
    `elementClass`, `uid`, `locale`, `refreshing`); media service:
    `src/lib/services/media/media.service.ts:39` (`NgxMediaService`), `:98` (`isDarkModeSignal`),
    `:812` (`toggleClass`); palette class constant: `src/lib/shared/constants.ts:297`
    (`DARK_PALETTE_CLASS: 'dcf-palette-dark'`); global motion guard:
    `src/assets/theme/utils/a11y.scss:11`.
  - Testing harness: `src/harness-ui/testing/harness-ui-testing.ts:54` (`createTranslateStub`),
    `:98` (`createFakeHarnessApi`), `:118` (`harnessTestProviders`), `:151` (`mountHarness`),
    `:168` (`harnessRoot`), `:199` (`normalizeText`), `:236` (`buttonByText`), `:256`
    (`expectNoAxeViolations`), `:311` (`StubTerminalSurfaceComponent`) and `:19` (`export * from
    './harness-fixtures'`); fixtures `harness-fixtures.ts:292` (`projectView`), `:312`
    (`workspaceView`), `:331` (`sessionSummary`), `:348` (`workspaceActivity`), `:360`
    (`workspaceIndexStatus`), `:378` (`directoryResult`), `:475` (`fileText`); the translate stub
    returns the key itself with `key param=value` interpolation.
  - Types (unchanged): `src/harness-ui/api/types.ts:460` (`WorkspaceSessionActivityState`), `:487`
    (`WorkspaceActiveSessionView`), `:506` (`WorkspaceIndexStatus`), `:541` (`WorkspaceView`),
    `:579` (`WorkspaceDirectoryEntry`), `:593` (`WorkspaceDirectoryResult`), `:629`
    (`CreateWorkspaceRequest`), `:645` (`WorkspaceCreateValue`), `:660` (`WorkspacePickerEntry`),
    `:676` (`WorkspacePickerListing`), `:1514` (`SessionSummary`); `HarnessUiApi` in
    `src/harness-ui/api/harness-api.service.ts` (`projects` 312, `workspaces` 328,
    `createWorkspace` 342, `workspacePickerList` 355, `workspacePickerCreate` 370,
    `workspaceFileBlob` 409, `workspaceFiles` 417, `workspaceFile` 432, `archiveWorkspaceSession`
    463, `unarchiveWorkspaceSession` 481, `assignProjectWorkspace` 501, `workspaceProjects` 526,
    `sessions` 872); `src/harness-ui/api/errors.ts` (`harnessErrorMessage`); the projection helper
    `src/harness-ui/workspaces/workspace-activity-model.ts` (`buildWorkspaceSessionRows` 187,
    `isActiveArchiveConflict` 302, `mergeArchivedSessionIds` 267, `summarizeWorkspaceIndex` 239,
    `withoutArchivedSessionId` 285).
  - Consumers: `src/harness-ui/public-api.ts:271` (workspaces-page export line; 272 belongs to the
    files tab and stays for the sibling spec); `src/app/pages/harness/workspaces/workspaces.page.ts:11`
    (import) and `:39` (imports list); `src/app/pages/harness/workspaces/workspaces.page.spec.ts:14`
    (import), `:53`/`:59` (`.harness-workspaces__entry`), `:112`/`:122`
    (`.harness-workspaces__editor-surface`).
  - Story utilities: `darkModeTemplate` at `src/stories/utils/dark-mode.ts:1`; `getStoryMeta` at
    `src/stories/utils/story-meta.ts:34`; `createHarnessStoryApi`, `harnessStoryProviders` and
    `harnessStoryValue` at `src/stories/utils/harness-story-data.ts`.
  - i18n (already present in both `src/lib/i18n/data/en.json` and `pt.json`, same key set, do not
    touch): the 45 keys listed in `plan.md` criterion 6 and the consumer-owned
    `harness.workspaces.activity.state.` prefix (entry README `src/harness-ui/README.md:196`).
  - Entry README statement to update additively: `src/harness-ui/README.md:11-36` (rows 76-87 have
    added their own lines - keep them).
  - The contract stays local: the page keeps its native buttons, inputs, select, `details`, lists
    and the hosted child components; no `src/lib`-relative import; no library primitive replaces
    the three-pane layout or the dialog.
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository
  that is already up; never start a second one) and walk `Components/Harness/Workspaces` in light
  and dark, plus a 390 px width layout check. Check the workspace list with the active item
  reading as current through `aria-current`, the activity sessions with the index tag dot, the
  files tree with a directory and a file preview, the terminal surface item, the session open and
  archive plays, the new-workspace dialog with the folder browser, the loading/error/empty/empty
  files stories, and the `Dark mode` story rendering dark. Record the result as prose in
  `REPORT.md` (no screenshots, per `POLICY.md`, 2026-12-16). A state that cannot be reached is
  reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/workspaces/harness-workspaces-page.component.spec.ts' --include='**/workspaces/harness-workspaces-page/harness-workspaces-page.component.spec.ts' --include='**/harness-workspaces-page.stories.spec.ts'`;
  `npm run test:app`; `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-workspaces-page/check-harness-workspaces-page-contract.mjs [--contract]`;
  `node workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract.mjs --contract`;
  `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`.
  Not yours: the full suite, `npm run build:lib`, `storybook:build`, Playwright e2e, and a second
  dev server (the app server is only `npm start` on port 8110, reused when it answers).

## Prompt

### Frontend rules (mandatory)

1. **Read first.** The repository `AGENTS.md` and the files it imports (imports are not expanded for
   you: project instructions), then the known pitfalls in ai-memory (`memory_query` with the area
   terms, `path_prefix: "gotchas/"`, then `_rules/`; read the top hits and check them against the
   code), then each skill in SKILLS by path (when the Skill tool answers "Unknown skill", read its
   `SKILL.md`). `frontend-design` serves craft only: repository skills, the analog and the existing
   kit win over any aesthetic preference.
2. **Reference Map before the first edit**, printed in your report: target, analog, kit primitives
   used, styles and tokens inherited, repository rules applied, gaps. Every line is a `file:line` of
   a file you opened in this run.
3. **Copy the analog.** ANALOG is the source: mirror its structure, primitives, props, spacing and
   class conventions. Do not choose between sibling patterns. What the analog does not cover is a
   `DECISION FLAGGED FOR REVIEW`, never a silent choice. The decisions the plan already flags
   (`is-active` -> `workspaceActive` slot plus `aria-current`, the state-class replacements) are
   settled; implement them as written.
4. **Kit first, visual overrides stay local.** Search the kit's barrel and exports by use-case name
   before composing generic primitives. The page keeps its native buttons, inputs, select,
   `details`, lists, panes and dialog; no library primitive replaces them, and no new host method,
   primitive, wrapper or global stylesheet is added when the analog or the kit has one. The look
   lives in the component `theme.ts` and the `.scss` host block.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live in
   `theme.ts` and the template. Dark variants included. Palette only: no off-palette hex, no
   `color-mix` literal, no `--dcf-alias-*` fallback, no Canvas/CanvasText/Highlight/ActiveText/
   GrayText/Mark/LinkText keyword, no new colour, no runtime colour. All project-authored hook
   class names and ids carry the `dcf-` prefix and the component name
   (`dcf-harness-workspaces-*`); Tailwind utilities are exempt.
6. **Layout geometry stays.** The three-pane layout (`minmax(180px,220px) minmax(200px,260px)
   minmax(0,1fr)`), the auto-fit resources grid (`minmax(260px,1fr)`), the two-column 900 px
   collapse with the editor spanning the full row, the one-column 520 px collapse and the tighter
   root padding, the 200 px browser list cap, the 120 px/30 % terminal box and the dialog
   `min(640px, 100%)`/`min(90vh, 760px)` come from the current stylesheet and become `max-[...]`
   utilities.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; keep the
   `role="dialog"` with `aria-modal` and `aria-labelledby`, the Escape routing (browser first, then
   dialog) and the backdrop close, the `role="status"`/`role="alert"` states, the `role="list"`
   collections, the `aria-current` on the active workspace item, the labelled session checkbox,
   the `aria-hidden` glyphs and the `data-state`/`data-indexing` attributes; every native button,
   entry, workspace item and the session checkbox keeps a visible focus-visible ring; text-like
   fields use the single focus pattern; contrast stays at least 4.5:1 in light and dark.
8. **Cursor.** `pointer` on the enabled buttons, entries, workspace items, browser entries and the
   `details` summary; disabled actions show the not-allowed cursor.
9. **States and feedback.** Light/dark, loading, error with retry, empty, files-empty, the
   activity empty/archived/index states, the dialog validation-disabled submit, the browser
   loading/empty/error, focus-visible and hover. Message copy is library-owned through the listed
   `harness.workspaces.*`/`harness.common.*` keys.
10. **Localization.** Every changed string keeps its key; no new key, no invented copy, no raw enum
    on screen beyond the existing translated session state labels.
11. **No reflex decoration:** no tracked-out caps eyebrow, no numbering, no gradient wash. The
    three-pane workspace browser and the activity list are the identity.
12. **Scope.** Edit only where the task names. The selector, the input/output surface, the
    signal/computed/method surface, the testids, ids, aria wiring and i18n keys stay as the plan
    writes them; the additions are the `IDecafComponent` surface, the theme slots, the additive
    testids and the `dcf-` ids.
13. **Tests and docs travel with the change.** Component tests follow the repository's test skill:
    render for real, never mock the framework's hooks, a test changes only with the claim it
    proves. Update the component README where the repository keeps it; doc comments follow the
    common rule on code documentation.
14. **Gates.** Run only GATES, in the foreground, one at a time, and report each duration. Run them
    only when the implementation is finished, not during the work. When a gate fails, fix the cause
    and run it again, repeating until it passes; a gate that cannot be made to pass is reported as
    failing with its output, never skipped or weakened. The package manager comes from the lockfile,
    never assumed. The full suite, heavy builds and the owner's dev server are not yours to run
    unless GATES lists them.
15. **Visual verification, per BROWSER.** A task that changes a screen is verified by walking it in
    the dev engine: check for a live one first and never start a second on the same data; walk a
    wide and a 390 px width, light and dark (a dark check must render dark), plus a keyboard walk;
    stop what you started, by PID only. Record the result as prose in `REPORT.md` (e.g. "checked in
    the Storybook dev server: the workspace list marks the active item as current, the files tree
    navigates and previews, the activity rows archive and restore, the new-workspace dialog and
    folder browser open, and the Dark mode story renders dark"). No screenshots are produced,
    stored or indexed (`POLICY.md`, 2026-12-16). If the app cannot be run, stop short of claiming
    done: report `not visually verified` with the reason.
16. **Visual verification is not typecheck.** Typecheck and tests passing is not visual
    verification.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; the visual-check note (what was seen in the
Storybook dev server, light and dark) or `not visually verified - check <list>`; kit findings worth
a ticket; flagged decisions. No screenshot paths (`POLICY.md`, 2026-12-16).

### Reviewer focus (when this prompt goes to the reviewer)

Check the diff against ANALOG and the rules above, not against taste: a kit primitive bypassed, a
hard-coded value, `color-mix`, a `--dcf-alias-*` fallback, a Canvas/CanvasText/Highlight/ActiveText/
GrayText/Mark/LinkText keyword, a runtime colour, a missing state, a missing locale key, an
inaccessible name, lost focus, a test that mocks instead of rendering, a claim of visual
correctness with no stated visual check, a testid, role, aria attribute or dynamic testid dropped,
an archive/restore behavior changed, any leftover `.harness-workspaces__*` selector, old id or
`is-active`/`is-directory`/`is-running` class belonging to this component, any component class
rule, media query or colour left in the `.scss`, and any translated copy invented for the existing
keys.
