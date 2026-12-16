# Frontend task prompt (complement) — entry component contract port, harness-ui slice (board page)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49`
  (`@Dynamic()`), `:51` (selector), `:53` (`OnPush`), `:55` (`templateUrl`), `:56` (`styleUrl`),
  `:58` (`implements IDecafComponent`), `:60` (`protected readonly theme`), `:65` (`className`),
  `:67` (`uid` with `generateRandomValue()`), `:69` (`locale` model), `:71` (`refreshing` model),
  `:73` (`enableDarkMode` input), `:93` (`elementClass` computed joining the root slot with caller
  classes), `:99` (the `toggleClass` call inside `untracked`). Theme shape:
  `src/harness-ui/chat/session-activities/theme.ts:35` (interface), `:57` (const; slot strings carry
  `dcf-` hooks plus palette Tailwind classes with `dark:` pairs; the mute pairing
  `text-gray-500 dark:text-gray-400` at `:84`, `:85`, `:87`). Template binding convention:
  `src/harness-ui/chat/session-activities/harness-session-activities.component.html:4`
  (`[class]="elementClass()"` on the root), `:8`/`:11` (`[class]="theme.slot"` per element).
  Second analog (smaller, with the contract tests): the workspace picker
  `src/harness-ui/projects/harness-workspace-picker/harness-workspace-picker.component.ts:51-99`
  and `theme.ts` (palette utilities, `sr-only`, text-field focus pattern); its template
  `harness-workspace-picker.component.html:1-8` (`elementClass()` root plus testid prefix); its
  spec `harness-workspace-picker.component.spec.ts:31` (`expectSlotRendered`), `:41`
  (`mediaProvider` stub), `:225` (contract-surface test), `:240` (dark-mode test). Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`.
- **FACTS — board (`src/harness-ui/board/harness-board-page.component.ts`, 1726 lines):**
  - Inline template to replace: `:77-488` (411 lines); inline styles: `:489-1134` (645 lines, 99
    rule blocks); `host` class metadata `:76` (remove; bind classes in the template); selector
    `:72`; `OnPush` already at `:74`; imports list `:75`; class `:1135`; `NEXT_ACTIONS` `:50-56`.
    Imports `:1-24`: Angular core signals/computed/effect/inject/input, `takeUntilDestroyed`,
    `Router`/`ActivatedRoute`, `TranslateService`, `DcfTranslatePipe` from `@decaf-ts/for-angular`,
    the kanban components and types from `@decaf-ts/for-angular/kanban`, `HarnessUiApi` from
    `../api/harness-api.service` (becomes `../../api/harness-api.service`), `harnessErrorMessage`
    from `../api/errors` (becomes `../../api/errors`), `HarnessCostRow` from `../ai/types`
    (becomes `../../ai/types`) and the API types from `../api/types` (becomes `../../api/types`).
  - Public surface to preserve: the `projectId` input `:1142`; injections `:1136-1140`; public
    signals `:1144-1166` (`loading`, `error`, `actionError`, `busy`, `view`, `selectedId`,
    `costRows`, `agentProfiles`, `workflows`, `routingAgentId`, `routingWorkflowId`, `routeBusy`,
    `routeStatus`, `routeError`); private field `:1167`; computeds from `:1169` (`sources`
    `:1169`, `columns` `:1171`, `tasks` `:1173`, private `statusToColumn` `:1175`, `kanbanConfig`
    `:1185`, `selectedTask` `:1198`, `nextActions` `:1202`); the constructor `:1207-1226` with its
    `paramMap` subscription and two effects; the 34 public methods from `:1237` (`columnTitle`,
    `columnTitleFor`, `shortId`, `initials`, `priorityCode`, `childTasks`, `subtaskProgress`,
    `cardMeta`, `relativeTime`, `formatTime`, `isRunning`, `statusLabel`, `statusTone`,
    `statusGlyph`, `drawerChildren`, `costForTask`, `tokenSummary`, `activityFor`, `reload`,
    `load`, `routeLabel`, `routeKind`, `onAgentPick`, `onWorkflowPick`, `routeWithAgent`,
    `routeWithWorkflow`, `chatAboutTask`, `openSession`, `clearRoute`, `newTask`, `intake`,
    `transition`, `onMoved`, `onMoveRejected`); the private `taskCost` `:1361`, `compactTokens`
    `:1396`, `loadCosts` `:1454`, `loadRoutingCatalogs` `:1468`.
  - data-testids in the template: `board-page` `:78`, `board-project-chip` `:84`, dynamic
    `board-intake-<id>` `:93`, `board-new-task` `:105`, `board-alert-dismiss` `:120`, `board-retry`
    `:132`, `board-columns` `:138`, dynamic `board-card-<id>` `:158`, `board-card-progress` `:178`,
    `board-drawer` `:206`, `board-drawer-close` `:226`, `board-drawer-assignee` `:259`,
    `board-drawer-route-kind` `:268`, `board-drawer-graph` `:277`, `board-drawer-activity` `:300`,
    `board-drawer-cost` `:314`, `board-drawer-agent-select` `:341`, `board-route-agent` `:356`,
    `board-drawer-workflow-select` `:371`, `board-route-workflow` `:386`, `board-route-chat` `:402`,
    `board-open-session` `:412`, `board-route-clear` `:422`, `board-route-status` `:433`,
    `board-route-error` `:438`, `board-drawer-dismiss` `:477`, dynamic `board-action-<status>`
    `:467`. Add `board-alert` on the action alert (`:115`) and `board-error` on the error state
    (`:130`). Roles to keep: toolbar `:83`, sources group `:88`, alerts `:115`/`:130`, route
    status `:433`, drawer region `:207`; aria `aria-busy` `:78`, aria-label bindings `:83`/`:88`/
    `:122`/`:208`/`:228`, `aria-hidden` avatars/glyphs `:186`/`:260`/`:288`.
  - Hosted child: `ngx-decaf-kanban-board` `:139-152` with `[items]`, `[config]`,
    `[selectedId]`, `[loading]`, `[disabled]`, `[emptyMessage]`, `[loadingMessage]`, `[label]`,
    `(taskSelected)`, `(selectionCleared)`, `(taskMoved)`, `(taskMoveRejected)`; the template
    `ngx-decaf-kanban-card` `:153-199` with the card body inside. Keep every binding.
  - Styles to rebuild as palette utilities: `:host` `:491-496` (display, height, min-height,
    colour → colour into the `root` slot), root `:497-505`, header/title/toolbar `:506-523`,
    sources/chip/new-task `:524-562`, disabled/focus `:563-576`, alert/state `:577-601`,
    workarea/board `:602-626` (the 641 px kanban-column width rule `:620-626` becomes
    `min-[641px]:[&_ngx-decaf-kanban-column]:` variants in the `board` slot), card anatomy
    `:627-734`, pills `:735-794`, source variants `:795-799`, graph nodes/icons `:800-863`,
    timeline `:864-897`, cost `:898-916`, drawer `:917-961`, field label/assignee/avatar
    `:962-1006`, route chip `:997-1023`, select/focus `:1024-1038`, route actions/status/error
    `:1039-1068`, drawer text/budget/mono/actions `:1069-1112`, the 900 px and 480 px media rules
    `:1113-1126` (`max-[900px]:`, `max-[480px]:`), the no-op reduced-motion block `:1127-1131`
    (drop), and the `:host-context(body[data-ds-dark-theme])` override `:663-665` (drop; `dark:`
    variants replace it). Dead rules to drop: `.harness-board__card-state` `:698-700`,
    `.harness-board__drawer-dismiss` `:935-942`.
  - Colour sources to delete: 139 `--dcf-alias-*` references (`Canvas`, `CanvasText`, `GrayText`,
    `ActiveText`, `LinkText`, `Mark`, `Highlight` fallbacks), 20 `color-mix(...)` literals
    (`:661`, `:667-671`, `:703`, `:748-751`, `:756-759`, `:764-767`, `:772-775`, `:780-783`,
    `:788-791`, `:793`, `:819-823`, `:827-831`, `:844-848`, `:852-856`, `:990`, `:1009-1013`,
    `:1017-1021`, `:1053-1057`, `:1062-1066`, `:1106`) and three `#fff` uses (`:557`, `:989`,
    `:1108` → `text-white`).
  - Spec to update: `harness-board-page.component.spec.ts` (643 lines, 24 tests; barrel import
    `:7`; testing helpers `:9-23` become `../../testing/harness-ui-testing` and the types
    `../../api/types`; `.harness-board` root query `:62` → `[data-testid="board-page"]`;
    `.harness-board__state--error` query `:89` → `[data-testid="board-error"]`; every other query
    is already a testid). Add the theme-contract test (walk all 65 scalar slots and all 7 records /
    17 entries through the DOM from `harnessBoardPageTheme`), the `IDecafComponent`-surface test
    and the dark-mode test with the media stub.
  - Story to keep current: `src/stories/harness-ui/harness-board-page.stories.ts` (145 lines;
    module JSDoc `:11-18`, meta `:20-36`, 9 exports `:41-144`; `Dark mode` `:126-144` via
    `darkModeTemplate`; plays select `.harness-board__alert` at `:64` and `:85` → 
    `[data-testid="board-alert"]`); its 3-test story spec asserts the title, component, 9 exports,
    meta args and per-story wiring.
  - Export path (changes): `src/harness-ui/public-api.ts:254`. Host importer (changes):
    `src/app/pages/harness/board/board.page.ts:11`; app page spec import `:14` and
    `.harness-board__alert` `:110`. Host tag stays `board.page.html:9`.
- **FACTS — shared:**
  - Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`: `className`,
    `elementClass`, `uid`, `locale`, `refreshing`); media service:
    `src/lib/services/media/media.service.ts:39` (`NgxMediaService`, `providedIn: 'root'`);
    `isDarkModeSignal` `:98`; `toggleClass` `:812`; palette class constant:
    `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS: 'dcf-palette-dark'`).
  - Testing harness: `src/harness-ui/testing/harness-ui-testing.ts:54` (`createTranslateStub`),
    `:98` (`createFakeHarnessApi`), `:118` (`harnessTestProviders`), `:151` (`mountHarness`),
    `:168` (`harnessRoot`), `:199` (`normalizeText`), `:236` (`buttonByText`), `:256`
    (`expectNoAxeViolations`); the `boardView`/`boardColumn`/`taskView`/`taskRouteView`/
    `agentProfileView`/`workflowView` fixtures are imported by the board spec.
  - API: `HarnessUiApi` (`board`, `aiCostRows`, `agents`, `workflows`, `createTask`,
    `transitionTask`, `routeTask`, `unrouteTask`, `boardIntake` - same signatures and payloads);
    `harnessErrorMessage` at `src/harness-ui/api/errors.ts`.
  - Story utilities (opened this run): `darkModeTemplate` at `src/stories/utils/dark-mode.ts:1`
    (the wrapper supplies the `ngx-decaf-theme-toggle-button`); `getStoryMeta` at
    `src/stories/utils/story-meta.ts:34` (the `page` shell wraps in `ion-content` +
    `ngx-decaf-container`, `:17-23`).
  - Kanban (already ported, hosted by tag): `src/kanban/components/kanban-column/theme.ts:42`
    (`kanbanColumnTheme.root` carries no fixed width, which is why the page forces the widths in
    its own `board` slot; the file's own comment `:614-619` records the same rule).
  - Palette and dark rules: `workdocs/ai/skills/decaf-angular-styling/SKILL.md` (class-based dark
    through `.dcf-palette-dark`, `dark:` counterparts, muted-text pairing
    `text-gray-500 dark:text-gray-400`, `dcf-` hook prefix, no component media/descendant SCSS,
    text-field focus pattern). Scales live in `src/tailwind.theme.css`: `primary-*`, `success-*`,
    `warning-*`, `error-*`, `secondary-light-*` (the info family, `:93-104`) and `gray-*`.
  - i18n (do not touch): the `harness.board.*` family is consumer-owned per
    `src/harness-ui/README.md` ("Catalog contract"); `harness.common.*` lives in
    `src/lib/i18n/data/{en,pt}.json`. No key is added; every rendered key listed in the plan's
    criterion 6 stays wired.
  - Entry README statement to update additively: `src/harness-ui/README.md` (sibling slices may
    have added their own lines - keep them).
  - The contract stays local: the board keeps its native `button`/`select`/`span` markup, its own
    `theme.ts` and its own `.scss` host block; no `src/lib`-relative import; the kanban entry
    (`@decaf-ts/for-angular/kanban`) is imported by package path, never edited.
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository
  that is already up; never start a second one) and walk `Components/Harness/Board` in light and
  dark, plus a 390 px width layout check. Check the kanban columns and cards (id, priority,
  source, meta, subtask progress, avatar, status pill, cost); opening the drawer from a card; the
  drawer's assignee and route chip, subtask graph, activity, budget rows, agent and workflow
  pickers with their gated run buttons, the chat/open-session/clear actions with their status and
  error feedback, and the transition buttons; source intake and the intake-error alert; the
  project-scoped story; the loading, error and empty states. Confirm the `Dark mode` story renders
  dark with the in-canvas toggle. Record the result as prose in `REPORT.md` (no screenshots, per
  `POLICY.md`, 2026-12-16). A state that cannot be reached is reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/harness-board-page*.spec.ts'`;
  `npm run test:app`; `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-board-page/check-harness-board-page-contract.mjs [--contract]`;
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
   `DECISION FLAGGED FOR REVIEW`, never a silent choice.
4. **Kit first, visual overrides stay local.** Search the kit's barrel and exports by use-case name
   before composing generic primitives. The board keeps its native `button`/`select`/`span` markup
   and hosts the ported kanban components; no library primitive replaces them, and no new host
   method, primitive, wrapper or global stylesheet is added when the analog or the kit has one. The
   look lives in the component `theme.ts` and the `.scss` host block.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live in
   `theme.ts` and the template. Dark variants included. Palette only: no off-palette hex, no
   `color-mix` literal, no `--dcf-alias-*` reference, no Canvas/Highlight keyword, no new colour;
   white text is `text-white`. All project-authored hook class names carry the `dcf-` prefix and
   the component name (`dcf-harness-board-page__*`); Tailwind utilities are exempt.
6. **Labels never wrap** on pills and buttons; at narrow widths change the layout (stack), not the
   label. The kanban board keeps its horizontal scroll with the fixed-ish column widths above
   641 px, the workarea stacks the drawer below the board under 900 px, and the drawer keeps its
   full width there and its `46%` max height.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; the toolbar
   keeps its `role="toolbar"` with the translated label, the sources their `role="group"`, the
   alerts `role="alert"` with the dismiss button labelled, the route feedback `role="status"`/
   `role="alert"`, the drawer its labelled `role="region"`, the page `aria-busy`, the avatar and
   glyph markers `aria-hidden`, every control a visible focus ring and at least 24x24 CSS px;
   contrast stays at least 4.5:1 in light and dark.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` plus `opacity-50` on disabled
   ones, through the theme slots. The new-task, intake, transition, route and clear controls must
   look and behave disabled in their disabled states.
9. **States and feedback.** Loading, empty (no tasks), error with retry, loaded; the action alert
   with dismiss; busy/route-busy disabling; the routed success and the route error; the intake
   error; the drawer open/closed; every `NEXT_ACTIONS` transition; the priority/source/route/node
   tone variants; the dark palette. Message copy is library- or consumer-owned through the listed
   keys.
10. **Localization.** Every changed string keeps its key; no new key, no invented copy, no raw enum
    on screen beyond the existing status/kind data labels.
11. **No reflex decoration:** no tracked-out caps eyebrow beyond the existing field labels, no
    gradient wash, no card shadows beyond the existing drawer elevation (expressed as a palette
    `shadow-theme-*` utility if the theme keeps one). This is a working board; the kanban grid and
    the drawer are the identity.
12. **Scope.** Edit only where the task names. The selector, the `projectId` input, the
    signals/computeds/methods, the API calls, the kanban bindings, the 24 existing static testids,
    the 3 dynamic testid expressions and every i18n key stay as they are; the only additions are
    the `IDecafComponent` surface, the theme slots and the two additive testid hooks.
13. **Tests and docs travel with the change.** Component tests follow the repository's test skill:
    render for real, never mock the framework's hooks, a test changes only with the claim it
    proves. Update the component README and the story where the repository keeps them; doc comments
    follow the common rule on code documentation.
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
    the Storybook dev server: the drawer opens from a card in both palettes, the route buttons
    enable on a selection, the intake alert renders and dismisses"). No screenshots are produced,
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
hard-coded value, `color-mix`, a `--dcf-alias-*` reference or a Canvas/Highlight keyword, a missing
state, a missing locale key, a wrapped label, an inaccessible name, lost focus, a test that mocks
instead of rendering, a claim of visual correctness with no stated visual check, a data-testid,
role or aria attribute dropped, a signal, computed, public method or private method renamed, a
`HarnessUiApi` payload or `/chat` navigation changed, a kanban binding changed, any leftover
`.harness-board__*` selector, any component class rule left in the `.scss`, a rounded breakpoint
where the plan requires `min-[641px]:`/`max-[900px]:`/`max-[480px]:`, a dead slot carried back, and
any translated copy invented for the existing keys.
