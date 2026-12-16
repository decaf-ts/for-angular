# Frontend task prompt (complement) — entry component contract port, harness-ui slice (workspace files tab)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/harness-ui/workspaces/harness-file-preview/harness-file-preview.component.ts:346`
  (`@Dynamic()`), `:352` (`templateUrl`), `:353` (`styleUrl`), `:355`
  (`implements IDecafComponent`), `:357` (`protected readonly theme`),
  `:370` (`className`), `:372` (`uid` with `generateRandomValue()`), `:374` (`locale` model),
  `:376` (`refreshing` model), `:378` (`enableDarkMode` input), `:384` (`elementClass` computed
  joining the root slot with caller classes), `:387-390` (dark-palette effect, `:390` the
  `toggleClass` call inside `untracked`). Theme shape:
  `src/harness-ui/workspaces/harness-file-preview/theme.ts:92` (interface), `:120` (const slot
  strings carrying hook classes plus palette Tailwind classes with `dark:` pairs), `:139`
  (`as const satisfies`). Host stylesheet: `harness-file-preview.component.scss` holds the `:host`
  rule only. Template root: `harness-file-preview.component.html:1` (`[class]="elementClass()"`).
  README section shape: `harness-file-preview/README.md` (`What it is`, `Consumer API`,
  kind classification, the link policy as "do not regress", loading state, `Gotchas`, `Spec`).
  Spec patterns: `harness-file-preview.component.spec.ts:69-82` (media provider with the
  `NgxMediaService` stub), `:86-92` (`expectSlotRendered`), `:214-303` (theme contract,
  `IDecafComponent` surface, dark mode) and `:305-338` (axe cases). Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`.
- **FACTS — `HarnessWorkspaceFilesTab` (`src/harness-ui/workspaces/harness-workspace-files-tab.component.ts`,
  437 lines):**
  - Inline template to replace: `:36-129` (94 lines); inline styles: `:130-244` (115 lines, 16
    blocks at 132 (`:host`), 136, 143, 149, 154, 164, 173, 188 (`:hover`), 191 (`is-directory`),
    194 (focus group), 200, 206, 209, 220, 229 and 235; no media block); `host: { class:
    'harness-workspace-files' }` `:35` (remove; the root binding comes from `elementClass()`);
    selector `:31`; `OnPush` already `:33`; imports `[DcfTranslatePipe,
    HarnessFilePreviewComponent]` `:34`; class `:247-437`; the `eslint-disable` comment `:246`
    stays. Imports `:1-18`: `:1-11` the Angular core symbols (`ChangeDetectionStrategy, Component,
    DestroyRef, effect, inject, input, output, signal, untracked`); `:12` `takeUntilDestroyed`;
    `:13` `DcfTranslatePipe` from `@decaf-ts/for-angular`; `:14` `HarnessUiApi`; `:15`
    `harnessErrorMessage`; `:16` the API types; `:17` the ported file preview component; `:18`
    the preview kind type. After the move these become `../../api/harness-api.service`,
    `../../api/errors`, `../../api/types`, `../harness-file-preview/harness-file-preview.component`
    and `../harness-file-preview/theme`.
  - Public surface to preserve: input `workspaceId` `:251` (default `null`); signals `entries`
    `:253`, `loading` `:254`, `error` `:255`, `currentPath` `:257`, `history` `:259`,
    `previewPath` `:261`, `previewKind` `:263`, `previewText` `:265`, `previewImageUrl` `:267`,
    `previewLoading` `:269`, `previewError` `:271`; output `fileSelected` `:273`; constructor
    `:275-286` (the destroy hook at `:276` revokes the image URL, the effect at `:277-285` resets
    history/path/entries and loads `.` on a `workspaceId` change inside `untracked`); public
    methods `reload` `:288`, `load` `:293`, `activate` `:320`, `openPreview` `:343`,
    `reloadPreview` `:391`, `closePreview` `:407` and `goUp` `:429`; private `revokeImageUrl`
    `:421`. Class JSDoc `:20-29`; keep it current.
  - Template markers to keep: root `section [attr.aria-busy]="loading()"` `:37` (becomes the
    `elementClass()` root); header `:38-50` with the current path `:39` and the up button
    `:41-49` (`harness.workspaces.goUp` aria-label `:45`); no-workspace `role="status"` `:52-55`;
    error `role="alert"` with retry `:56-62` (`harness.common.retry` `:60`); loading
    `role="status"` `:63-66`; empty `role="status"` `:67-70`; `role="list"` entries `:72-86`
    (`[class.is-directory]` `:78` becomes the `entryDirectory` theme slot, `aria-hidden` glyph
    `:81`, name `:82`); preview section `:89-127` (existing testid `:92`, aria-label with the
    consumer-owned `harness.workspaces.preview` key `:93`, header `:95-106` with the path title
    `:96` and the close button `:97-105` using `preview.close` `:101`, preview loading
    `role="status"` `:107-110` with `fileLoading`, preview error `role="alert"` with retry
    `:111-117`, hosted `ngx-decaf-harness-file-preview` `:119-124` with `[path]`, `[kind]`,
    `[text]`, `[imageUrl]`).
  - Styles to rebuild as palette utilities: `:host` `:132-135` (the CanvasText colour becomes the
    root slot; keep `display: block` in the `.scss`); root `:136-142` (flex column, 0.5 rem gap
    and padding, `min-height: 0`); header `:143-148`; path `:149-153` (0.75 rem, the opacity cue
    becomes `text-gray-500 dark:text-gray-400`, word-break); up `:154-163` (30 px square, border,
    0.5 rem radius, transparent background); list `:164-172` (2 px gap, reset margins, overflow
    auto); entry `:173-187` (34 px minimum height, 0.3/0.5 rem padding, transparent border,
    0.5 rem radius, inherited font, left text) with `:hover` `:188-190` and `is-directory`
    `:191-193`; the focus-visible group `:194-199` (entry, up, retry); message `:200-205`
    (0.82 rem); error `:206-208` (danger colour); retry `:209-219` (32 px minimum height, 0/0.75
    rem padding, border, 0.625 rem radius); preview `:220-228` (column, 0.5 rem gap, `min-height:
    0`, `max-height: 60%`, 0.5 rem top padding, top border); preview-header `:229-234`;
    preview-path `:235-242` (0.72 rem, ellipsis, nowrap, muted cue). Off-palette to delete: the 4
    `color-mix` literals at 158, 189, 213 and 227, the 18 `--dcf-alias-*` references and the
    CanvasText (134, 158, 189, 213, 227), Highlight (197) and ActiveText (207) keywords; there is
    no hex.
  - Theme shape to build (13 slots, no record): `root`, `header`, `path`, `up`, `list`, `entry`,
    `entryDirectory`, `state`, `stateError`, `retry`, `preview`, `previewHeader`, `previewPath`;
    every hook class carries the `dcf-` prefix (`dcf-harness-workspace-files`,
    `dcf-harness-workspace-files__entry`,
    `dcf-harness-workspace-files__entry--directory`, ...); `entryDirectory` repeats every base
    class of `entry` and adds the directory weight; `state`/`stateError` carry the message/error
    look, `up`/`retry` carry the button look including the
    `focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2
    focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400` outline.
  - Testids to render (14 static, no dynamic): keep `workspace-files-preview` (`:92`) and
    `workspace-files-preview-close` (`:100`); add `workspace-files` (root), `workspace-files-path`,
    `workspace-files-up`, `workspace-files-state` (the three status messages),
    `workspace-files-error` and `workspace-files-retry` (list error), `workspace-files-list`,
    `workspace-files-entry` (every entry button), `workspace-files-preview-path`,
    `workspace-files-preview-state`, `workspace-files-preview-error` and
    `workspace-files-preview-retry` (preview error). No project-authored id exists, so no `dcf-`
    id work.
  - Spec to update: `harness-workspace-files-tab.component.spec.ts` (152 lines, 8 tests; the
    component imported from the `@decaf-ts/for-angular/harness-ui` barrel `:4`; the API type `:5`;
    the testing helpers `:6-14`, which become `../../testing/harness-ui-testing`; the `entries`
    helper selecting `.harness-workspace-files__entry` `:40-42`; the state queries `:46`, `:56`,
    `:67`, `:76` and the up query `:121`; the `is-directory` assertion `:96-98`). Replace the
    class queries with
    the new testids; assert the directory marker through `entryDirectory`; add the theme-contract
    test (13 slots through the DOM from `harnessWorkspaceFilesTabTheme`), the
    `IDecafComponent`-surface test and the dark-mode test (patterns above).
  - Story to keep current: `src/stories/harness-ui/harness-workspace-files-tab.stories.ts` (177
    lines; module JSDoc `:13-18`; meta `:20-32`; the local `entryButton` helper selecting
    `.harness-workspace-files__entry` `:37-43`; `Default` `:45`; `DirectoryNavigation` `:47-72`
    (path query `:56`, up query `:68`, path query `:70`); `FileSelected` `:74-94`; `PreviewError`
    `:96-119`; `NoWorkspace` `:121-124`; `Loading` `:126-133`; `Error` `:135-146`; `Empty`
    `:148-157`; `Dark mode` `:159-177`). Keep all 9 exports and the closing `Dark mode`,
    re-pointing the entry/path/up selectors to the new testids; its 3-test story spec stays
    unchanged.
  - Competitors of the moving element: the `is-directory` class (gone; the slot replaces it), the
    `host` class `harness-workspace-files` (gone; the root slot carries
    `dcf-harness-workspace-files`), and the two preview testids, which stay.
- **FACTS — shared:**
  - Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`); media service:
    `src/lib/services/media/media.service.ts:39` (`NgxMediaService`, `isDarkModeSignal`,
    `toggleClass`); palette class constant: `src/lib/shared/constants.ts:297`
    (`DARK_PALETTE_CLASS: 'dcf-palette-dark'`).
  - Testing harness: `src/harness-ui/testing/harness-ui-testing.ts:54` (`createTranslateStub`),
    `:98` (`createFakeHarnessApi`), `:118` (`harnessTestProviders`), `:151` (`mountHarness`),
    `:168` (`harnessRoot`), `:199` (`normalizeText`), `:256` (`expectNoAxeViolations`), and
    `:19` (`export * from './harness-fixtures'`, including `directoryResult` at
    `harness-fixtures.ts:378`); `fileText()` is the fixture behind `workspaceFile` in the fake API
    (`harness-fixtures.ts:967`).
  - Types (unchanged): `src/harness-ui/api/types.ts:579` (`WorkspaceDirectoryEntry`), `:593`
    (`WorkspaceDirectoryResult`); `HarnessUiApi` in `src/harness-ui/api/harness-api.service.ts`:
    `workspaceFileBlob` `:409`, `workspaceFiles` `:417`, `workspaceFile` `:432`;
    `harnessErrorMessage` in `src/harness-ui/api/errors.ts`.
  - Consumers: `src/harness-ui/public-api.ts:272` (the files-tab export line); the story module
    (barrel import `:5`); no `src/app` file imports or hosts the component, so no app page, app
    spec or app suite is touched.
  - Story utilities: `darkModeTemplate` at `src/stories/utils/dark-mode.ts:1`; `getStoryMeta` at
    `src/stories/utils/story-meta.ts:34`; `createHarnessStoryApi` at
    `src/stories/utils/harness-story-data.ts:2188` and `harnessStoryProviders` at `:2915`.
  - i18n (already present in both `src/lib/i18n/data/en.json` and `pt.json`, same key set, do not
    touch): `harness.workspaces.goUp`, `.pick`, `.filesLoading`, `.filesEmpty`, `.fileLoading`,
    `.preview.close`, `.preview.image` and `harness.common.retry`;
    `harness.workspaces.preview` is consumer-owned (entry README `src/harness-ui/README.md:196`),
    so the template keeps the key but no catalog gains it.
  - Entry README statement to update additively: `src/harness-ui/README.md:11-36` (rows 76-86 have
    added their own lines - keep them).
  - The contract stays local: the tab keeps its native buttons, list and hosted preview; no
    `src/lib`-relative import and no library primitive replaces the tree or the preview.
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository
  that is already up; never start a second one) and walk `Components/Harness/Workspace Files
  Tab` in light and dark. Check the directory list, a folder navigation and the up action, a file
  selection emitting the output and opening the markdown/image preview, the preview close, the
  preview error with its retry, the no-workspace, loading, error and empty states, and the
  `Dark mode` story rendering dark. Record the result as prose in `REPORT.md` (no screenshots,
  per `POLICY.md`, 2026-12-16). A state that cannot be reached is reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/workspaces/harness-workspace-files-tab.component.spec.ts' --include='**/workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component.spec.ts' --include='**/harness-workspace-files-tab.stories.spec.ts'`;
  `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-workspace-files-tab/check-harness-workspace-files-tab-contract.mjs [--contract]`;
  `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`.
  Not yours: the full suite, `npm run test:app` (no app consumer), `npm run build:lib`,
  `storybook:build`, Playwright e2e, and a second dev server (the app server is only `npm start`
  on port 8110, reused when it answers).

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
   `DECISION FLAGGED FOR REVIEW`, never a silent choice. The solo scope is settled; implement it
   as written.
4. **Kit first, visual overrides stay local.** Search the kit's barrel and exports by use-case name
   before composing generic primitives. The tab keeps its native buttons, list and the hosted
   `ngx-decaf-harness-file-preview`; no library primitive replaces them, and no new host method,
   primitive, wrapper or global stylesheet is added when the analog or the kit has one. The look
   lives in the component `theme.ts` and the `.scss` host block.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live in
   `theme.ts` and the template. Dark variants included. Palette only: no off-palette hex, no
   `color-mix` literal, no `--dcf-alias-*` fallback, no Canvas/CanvasText/Highlight/ActiveText/
   GrayText/Mark/LinkText keyword, no new colour, no runtime `hsl()`/`[style.*]`. All
   project-authored hook class names carry the `dcf-` prefix and the component name
   (`dcf-harness-workspace-files-*`); Tailwind utilities are exempt.
6. **Layout geometry stays.** The 30 px up box, the 34 px entry minimum height, the 32 px retry
   height, the 2 px list gap, the 0.5 rem root gap/padding, the 0.82 rem state text, the
   0.72/0.75 rem path text and the 60 % preview cap come from the current stylesheet and become
   exact arbitrary/vocabulary utilities.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; keep the
   `role="status"`/`role="alert"` states, the `role="list"` entries, the `aria-busy` root, the
   `aria-hidden` glyphs and every translated `aria-label`; every native button keeps a visible
   focus-visible ring; contrast stays at least 4.5:1 in light and dark.
8. **Cursor.** `pointer` on the enabled buttons and the entry buttons; no disabled control exists
   in this component.
9. **States and feedback.** Light/dark, no-workspace, loading, error with retry, empty, populated,
   directory navigation, file preview loading/content/error, focus-visible and hover. Message copy
   is library-owned through the listed `harness.workspaces.*`/`harness.common.*` keys; the
   consumer-owned `harness.workspaces.preview` key stays in the template.
10. **Localization.** Every changed string keeps its key; no new key, no invented copy.
11. **No reflex decoration:** no tracked-out caps eyebrow, no numbering, no gradient wash. The
    directory tree and the preview pane are the identity.
12. **Scope.** Edit only where the task names. The selector, the input/output surface, the
    signal/method surface, the testids, aria wiring and i18n keys stay as the plan writes them; the
    additions are the `IDecafComponent` surface, the theme slots and the additive testids.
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
    the Storybook dev server: the directory tree navigates, a file opens the markdown preview, the
    preview error shows its retry, and the Dark mode story renders dark"). No screenshots are
    produced, stored or indexed (`POLICY.md`, 2026-12-16). If the app cannot be run, stop short of
    claiming done: report `not visually verified` with the reason.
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
GrayText/Mark/LinkText keyword, a runtime `hsl()`/`[style.*]`, a missing state, a missing locale
key, an inaccessible name, lost focus, a test that mocks instead of rendering, a claim of visual
correctness with no stated visual check, a testid, role or aria attribute dropped, the load/
navigation/preview behavior changed, the image object URL no longer revoked, any leftover
`.harness-workspace-files__*` selector or `is-directory` class belonging to this component, any
component class rule, media query or colour left in the `.scss`, and any translated copy invented
for the existing keys.
