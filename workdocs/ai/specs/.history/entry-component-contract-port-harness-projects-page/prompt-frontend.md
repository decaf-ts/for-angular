# Frontend task prompt (complement) — entry component contract port, harness-ui slice (projects page)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:45`
  (`@Dynamic()`), `:51` (`templateUrl`), `:52` (`styleUrl`), `:54`
  (`implements IDecafComponent`), `:61` (`className`), `:63` (`uid` with `generateRandomValue()`),
  `:65` (`locale` model), `:67` (`refreshing` model), `:69` (`enableDarkMode` input), `:89`
  (`elementClass` computed joining the root slot with caller classes), `:91-96` (dark-palette
  effect, `:95` the `toggleClass` call inside `untracked`). Theme shape:
  `src/harness-ui/chat/session-activities/theme.ts:35` (interface), `:57` (const, slot strings
  carrying `dcf-` hooks plus palette Tailwind classes with `dark:` pairs) and its `dot` record
  keyed by the item status at `:48`. The smaller analog:
  `src/harness-ui/projects/harness-workspace-picker/theme.ts` and its spec
  `harness-workspace-picker.component.spec.ts:31-37` (`expectSlotRendered`), `:39-52`
  (`mediaProvider` with the `NgxMediaService` stub), `:225-251` (the `IDecafComponent` surface
  and dark-mode tests). README section shape: `src/harness-ui/chat/session-activities/README.md:1-109`
  (`What it is`, `Consumer API`, `data-testid contract`, `Gotchas`, `Spec`). Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`.
- **FACTS — `HarnessProjectsPage` (`src/harness-ui/projects/harness-projects-page.component.ts`,
  1774 lines):**
  - Inline template to replace: `:49-592` (544 lines); inline styles: `:593-1303` (711 lines,
    about 90 rule blocks, media blocks at 1182 (1280 px), 1190 (1024 px), 1278 (1024 px list),
    1283 (640 px) and 1297 (reduced motion)); `host: { class: 'harness-projects' }` `:48`
    (remove; the root binding comes from `elementClass()`); selector `:44`; `OnPush` already
    `:46`; imports `[DcfTranslatePipe, ReactiveFormsModule, HarnessWorkspacePickerComponent]`
    `:47` (add `CommonModule` for `[ngClass]`); class `:1305-1774`. Imports `:1-27`:
    `ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, inject, signal,
    viewChild` from `@angular/core`; `:11` `takeUntilDestroyed`; `:12` the forms module;
    `:13` `DcfTranslatePipe` from `@decaf-ts/for-angular`; `:14` `TranslateService`; `:16`
    `HarnessUiApi`; `:17` `harnessErrorMessage`; `:18` `HarnessCostRow`; `:19` the picker;
    `:20-27` the API types. After the move these become `../../api/...`, `../../ai/types` and
    `../harness-workspace-picker/harness-workspace-picker.component`.
  - Public surface to preserve: signals `projects` `:1315`, `tasks` `:1316`, `workspaces`
    `:1317`, `costRows` `:1318`, `search` `:1319`, `selectedProjectId` `:1320`, `loading`
    `:1321`, `error` `:1322`, `saving` `:1323`, `formError` `:1324`, `mode` `:1325`,
    `editingId` `:1326`, `pendingReassign` `:1327`; computeds `summary` `:1329`,
    `filteredProjects` `:1350`, `selectedProject` `:1361`, `totalSpend` `:1366`,
    `runningByProject` `:1368`, `blockedByProject` `:1369`, `openByProject` `:1371`; `form`
    `:1486` (non-nullable group: `name` required max 160, `key` required max 40, `description`,
    `workspaceId`, `defaultBranch`, `visibility` default `team`); public methods `onSearch`
    `:1392`, `selectProject` `:1396`, `workspaceLabel` `:1400`, `spendFor` `:1421`, `agentsFor`
    `:1425`, `topAgent` `:1434`, `healthTone` `:1451` (return `'success' | 'warning' |
    'danger'`), `healthLabel` `:1457`, `initials` `:1468`, `projectMarkTone` (was
    `projectMarkStyle` `:1478`), `loadWorkspaces` `:1519`, `load` `:1529`, `loadTasks` `:1557`,
    `startCreate` `:1573`, `startEdit` `:1597`, `cancel` `:1614`, `confirmReassign` `:1626`,
    `cancelReassign` `:1634`, `save` `:1647`, `onOverlayClick` `:1716`, `onDialogKey` `:1726`;
    private `countByProject` `:1383`, `loadCosts` `:1501`, `money` `:1409`, `projectCost`
    `:1417`, `rememberTrigger` `:1752`, `restoreTrigger` `:1763`, `focusName` `:1771`. Class
    JSDoc `:31-42`; keep it current.
  - Template markers to keep: root `section [attr.aria-busy]="loading()"` `:50`; header and
    `projects-new` `:51-66`; error alert + retry `:68-74`; loading/empty `role="status"`
    `:76-86`; layout `:88`; sidebar nav with `aria-label` `:89`, search input `:93-100`,
    project nav items `:102-125` (`[class.is-active]` `:108` becomes the theme active slot +
    `aria-current`), static views `:126-143`, sidebar foot `:144-146`; summary
    `data-testid="projects-summary"` `:150-187`; card list `:189-284` (`project-card-<id>` `:194`,
    `data-project-key` `:195`, card hit with `aria-labelledby`/`aria-current` `:198-204`, mark
    `[style.background]` `:208`, name id `:214`, pills/facts/KPIs/health `:220-262`, edit button
    `project-edit-<id>` `:267-276`); activity table `:286-334` (focusable wrap `:293-298`,
    `project-activity-<id>` `:312`); inspector `data-testid="projects-inspector"` `:337-438`
    (members, credentials segment, rowlines, `inspector-action`); dialog overlay `:443-590`
    (`role="dialog"`, `aria-modal`, `aria-labelledby="project-dialog-title"`, `(keydown)` trap,
    form `data-testid="project-form"`, six fields with the `for` ids, the picker with
    `controlId="project-workspace"` and `testIdPrefix="project-workspace-picker"`, the inline
    reassign confirmation `:535-566`, save/cancel `:568-586`).
  - Styles to rebuild as palette utilities: `:host` `:595-602` (colour becomes the root slot;
    keep block display, full height, min-height 0, auto-y/hidden-x overflow in the `.scss`);
    root `:603-608`; header/title/button/ghost/focus/disabled `:609-647`; state/error
    `:648-655`; summary/metric/label/value `:656-684`; list/item/card hit/item main (dead)/name/
    key/description/facts/fact/pill/link `:685-787`; layout/sidebar/inspector base `:788-804`;
    sidebar head/title/search/nav section/nav/item/static/active/name/trail/dot/foot
    `:805-888`; main `:889-894`; summary override `:895-898`; stat (dead)/stat-sub `:899-910`;
    list override `:911-913`; card/active `:914-920`; proj head/mark/identity/repo `:921-950`;
    kpis/mini/value/label `:951-974`; health/dot + tone variants `:975-993`; proj foot + link
    override `:994-1007`; pill tone variants/brand `:1008-1024`; activity/head/title `:1025-1043`;
    table wrap/focus/table/th/td/strong/mono `:1044-1077`; inspector head/sub/body/chip/field
    block/label/member/avatar/name/role/seg/seg item/active/muted/rowline/label/desc/action
    `:1078-1181`; media 1280 `:1182-1189` (layout 2 cols + inspector full row); media 1024
    `:1190-1199` (layout 1 col + sidebar row wrap); overlay/dialog/form/title/error/wide/actions
    `:1200-1277`; media 1024 list `:1278-1282` (2 cols); media 640 `:1283-1296` (padding,
    summary 2 cols, list 1 col, form 1 col); media reduced motion `:1297-1301` (drop; global
    guard). Off-palette to delete: `#ffffff` `:627`, `#fff` `:932` and `:1125`, the runtime
    `hsl()` gradient `:1482`; plus 22 `color-mix` and 125 `--dcf-alias-*` references with
    Canvas/CanvasText/Highlight/GrayText/Mark/LinkText/ActiveText fallbacks.
  - Spec to update: `harness-projects-page.component.spec.ts` (579 lines, 19 tests; barrel
    import `:4`; testing helpers `:5-17`, which become `../../testing/harness-ui-testing`; the
    `.harness-projects__*` queries throughout (`form` `:73`, `dialog` `:77`, `newButtons` `:80-84`,
    `facts` `:86-94`, states `:105-153`, summary `:162-179`, cards `:187-256`, list `:231`,
    dialog `:279-337`, workspace select `:408-417`); `PROJECT_SOURCE` `:19` and `componentStyles`
    at `:237`, `:290`). Replace the class queries with the new testids/ids; replace the three
    inline-CSS reads (list grid -> `list` slot variants, textarea min-height -> `fieldTextarea`
    slot); update the active-state assertions to `aria-current`; add the theme-contract test (90
    slots + `healthDot`/`pillTone` x 3 + 5 `markTones` through the DOM), the
    `IDecafComponent`-surface test and the dark-mode test (patterns above).
  - Story to keep current: `src/stories/harness-ui/harness-projects-page.stories.ts` (116 lines;
    module JSDoc `:11-17`; meta `:19-30`; `Default` `:35`; `Selection` play `:37-45` (testid
    `project-nav-project-hr` survives; the `is-active` assertion moves to `aria-current`);
    `CreateDialog` `:47-55`; `EditDialog` `:57-68`; `Loading` `:70-77`; `Error` `:79-88`; `Empty`
    `:90-97`; `Dark mode` `:99-116`). Keep all 8 exports and the closing `Dark mode`; its 2-test
    story spec stays unchanged.
  - Competitors of the moving element: the two old `_` ids `project-name`/`project-key`/
    `project-description`/`project-branch`/`project-visibility` and `project-dialog-title` gain
    the `dcf-` prefix together with every `for`/`aria-labelledby`/`aria-controls` reference; the
    workspace picker's `controlId` becomes `dcf-project-workspace` (its `testIdPrefix`
    `project-workspace-picker` stays).
- **FACTS — shared:**
  - Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`: `className`,
    `elementClass`, `uid`, `locale`, `refreshing`); media service:
    `src/lib/services/media/media.service.ts:39` (`NgxMediaService`, `isDarkModeSignal`,
    `toggleClass`); palette class constant: `src/lib/shared/constants.ts:297`
    (`DARK_PALETTE_CLASS: 'dcf-palette-dark'`).
  - Testing harness: `src/harness-ui/testing/harness-ui-testing.ts:151` (`mountHarness`), `:168`
    (`harnessRoot`), `:199` (`normalizeText`), `:236` (`buttonByText`), `:256`
    (`expectNoAxeViolations`), plus `createFakeHarnessApi`, `harnessTestProviders`,
    `createTranslateStub`, `projectView`, `taskView`, `workspaceView`; the translate stub returns
    the key itself with `key param=value` interpolation.
  - Types (unchanged): `src/harness-ui/api/types.ts` - `ProjectView`, `TaskView`,
    `WorkspaceView`, `CreateProjectRequest`, `UpdateProjectRequest`, `ProjectVisibility`;
    `src/harness-ui/ai/types.ts:225` (`HarnessCostRow`); `HarnessUiApi` in
    `src/harness-ui/api/harness-api.service.ts` (`projects`, `tasks`, `workspaces`, `aiCostRows`
    `:1373`, `createProject`, `updateProject`, `assignProjectWorkspace`,
    `clearProjectWorkspace`).
  - Consumers: `src/harness-ui/public-api.ts:255` (projects-page export line; 256 belongs to
    project settings and stays for the sibling spec); `src/app/pages/harness/projects/projects.page.ts:13`
    (import) and `:25-34` (imports list); `src/app/pages/harness/projects/projects.page.spec.ts:15`
    (import) and `:122-133` (nav click and `is-active` assertion); story plays at
    `harness-projects-page.stories.ts:40-43`.
  - Story utilities: `darkModeTemplate` at `src/stories/utils/dark-mode.ts:1`; `getStoryMeta` at
    `src/stories/utils/story-meta.ts:34`; `createHarnessStoryApi`, `harnessStoryProviders` and
    `harnessStoryValue` at `src/stories/utils/harness-story-data.ts`.
  - i18n (already present in both `src/lib/i18n/data/en.json` and `pt.json`, same key set, do not
    touch): the `harness.projects.*` groups (`title`, `new`, `loading`, `empty`, `emptyFiltered`,
    `search`, `createTitle`, `editTitle`, `editNamed`, `sidebar.*` 8, `summary.*` 5, `stat.*` 4,
    `card.*` 7, `table.*` 5, `health.*` 3, `inspector.*` 17, `field.*` 6, `visibility.*` 3,
    `workspace.*` 2) and `harness.common.{cancel,edit,retry,save}`.
  - Entry README statement to update additively: `src/harness-ui/README.md:11-36` (rows 76-81 have
    added their own lines - keep them).
  - The contract stays local: the page keeps its native buttons, inputs, select, table and the
    hosted picker; no `src/lib`-relative import; no library primitive replaces the card grid, the
    dialog or the table.
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository
  that is already up; never start a second one) and walk `Components/Harness/Projects` in light
  and dark, plus a 390 px width layout check. Check the summary strip, the sidebar search and the
  selected project (active item reads as current through `aria-current`), the card grid 3/2/1
  columns, the activity table, the inspector, the create dialog, the edit dialog with the
  workspace reassign confirmation, and the `Dark mode` story rendering dark. The project marks
  render one of the five palette tones (stable per project name), never an off-palette hue.
  Record the result as prose in `REPORT.md` (no screenshots, per `POLICY.md`, 2026-12-16). A
  state that cannot be reached is reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/projects/harness-projects-page.component.spec.ts' --include='**/projects/harness-projects-page/harness-projects-page.component.spec.ts' --include='**/harness-projects-page.stories.spec.ts'`;
  `npm run test:app`; `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-projects-page/check-harness-projects-page-contract.mjs [--contract]`;
  `node workdocs/ai/specs/features/entry-component-contract-port-workspace-picker/check-workspace-picker-contract.mjs --contract`;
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
   `DECISION FLAGGED FOR REVIEW`, never a silent choice. The two decisions the plan already flags
   (mark tone, `aria-current` state) are settled; implement them as written.
4. **Kit first, visual overrides stay local.** Search the kit's barrel and exports by use-case name
   before composing generic primitives. The page keeps its native buttons, inputs, select, table,
   card grid and dialog; no library primitive replaces them, and no new host method, primitive,
   wrapper or global stylesheet is added when the analog or the kit has one. The look lives in the
   component `theme.ts` and the `.scss` host block.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live in
   `theme.ts` and the template. Dark variants included. Palette only: no off-palette hex, no
   `color-mix` literal, no `--dcf-alias-*` fallback, no Canvas/CanvasText/Highlight/ActiveText/
   GrayText/Mark/LinkText keyword, no new colour, no runtime `hsl()`/`[style.background]`. All
   project-authored hook class names and ids carry the `dcf-` prefix and the component name
   (`dcf-harness-projects-*`); Tailwind utilities are exempt.
6. **Layout geometry stays.** The 3/2/1 card grid, the three-to-two-to-one layout, the inspector
   full row under 1280 px, the sidebar row wrap under 1024 px, the summary 2 columns and the form
   1 column under 640 px come from the current stylesheet and become `max-[...]` utilities; the
    dialog keeps `width: min(640px, 100%)`, `max-height: min(90vh, 720px)` and the overlay keeps
    its fixed full-viewport box.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; keep the
   `role="status"`/`role="alert"` states, the `role="dialog"` with `aria-modal` and
   `aria-labelledby`, the Escape/Tab trap, the card hit `aria-labelledby`/`aria-current`, the
   focusable activity table wrap, the nav `aria-current`; every native button keeps a visible
   focus-visible ring; text-like fields use the single focus pattern; contrast stays at least
   4.5:1 in light and dark.
8. **Cursor.** `pointer` on the enabled buttons, the card hit area and the nav items; the static
   nav rows keep the default cursor; disabled actions show the not-allowed cursor.
9. **States and feedback.** Light/dark, loading, error with retry, empty, filtered-empty,
   populated, the saving/disabled states, the inline reassign confirmation, focus-visible and
   hover. Message copy is library-owned through the listed `harness.projects.*`/
   `harness.common.*` keys.
10. **Localization.** Every changed string keeps its key; no new key, no invented copy, no raw enum
    on screen beyond the existing translated visibility and health labels.
11. **No reflex decoration:** no tracked-out caps eyebrow, no numbering, no gradient wash. The
    summary strip and the card grid are the identity; the mark tone is the only gradient
    replacement.
12. **Scope.** Edit only where the task names. The selector, the absence of inputs and outputs,
    the signal/computed/method surface (except the flagged rename), the testids, ids, aria wiring
    and i18n keys stay as the plan writes them; the additions are the `IDecafComponent` surface,
    the theme slots, the additive testids and the `dcf-` ids.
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
    the Storybook dev server: the summary strip and the 3/2/1 card grid render, selection updates
    the inspector, the create and edit dialogs open and the reassign confirmation shows, and the
    Dark mode story renders dark"). No screenshots are produced, stored or indexed (`POLICY.md`,
    2026-12-16). If the app cannot be run, stop short of claiming done: report `not visually
    verified` with the reason.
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
GrayText/Mark/LinkText keyword, a runtime `hsl()`/`[style.background]`, a missing state, a missing
locale key, an inaccessible name, lost focus, a test that mocks instead of rendering, a claim of
visual correctness with no stated visual check, a testid, role, aria attribute or dynamic testid
dropped, a save/reassign behavior changed, any leftover `.harness-projects__*` selector, old id or
`is-active` class belonging to this component, any component class rule, media query or colour left
in the `.scss`, and any translated copy invented for the existing keys.
