# Frontend task prompt (complement) — entry component contract port, harness-ui slice (run graph mini and project settings)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:45`
  (`@Dynamic()`), `:51` (`templateUrl`), `:52` (`styleUrl`), `:54`
  (`implements IDecafComponent`), `:61` (`className`), `:63` (`uid` with `generateRandomValue()`),
  `:65` (`locale` model), `:67` (`refreshing` model), `:69` (`enableDarkMode` input), `:89`
  (`elementClass` computed joining the root slot with caller classes), `:91-96` (dark-palette
  effect, `:95` the `toggleClass` call inside `untracked`). Theme shape:
  `src/harness-ui/chat/session-activities/theme.ts:35` (interface), `:57` (const, slot strings
  carrying `dcf-` hooks plus palette Tailwind classes with `dark:` pairs). The smaller analog:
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
- **FACTS — `RunGraphMini` (`src/harness-ui/graph/run-graph-mini.component.ts`, 237 lines):**
  - Inline template to replace: `:34-105`; inline styles: `:106-168` (13 rule blocks, no media
    block); `host: { class: 'harness-run-graph' }` `:33` (remove); selector `:29`; `OnPush`
    already `:31`; imports `:32`; class `:171-237` after the `eslint-disable` comment `:170`.
    Imports `:1-9` core symbols, `:10` `takeUntilDestroyed`, `:11` `TranslateService`, `:12`
    `DcfTranslatePipe`, `:13` `HarnessUiApi`, `:14` `harnessErrorMessage`, `:15`
    `layoutGraph, subtreeOf`, `:16` `TaskGraphView`.
  - Public surface to preserve: inputs `graph` `:176`, `projectId` `:177`, `rootTaskId` `:178`,
    `label` `:179`; signals `view` `:181`, `loading` `:182`, `error` `:183`; computeds
    `effectiveView` `:185`, `layout` `:191`, `summary` `:196`; `load` `:220-236`; constructor
    effect `:204-218`; class JSDoc `:20-27`; keep it current.
  - Template markers to keep: title (`label()` or `harness.graph.miniTitle`) `:36-38`; error
    `role="alert"` `:40-43`; loading `role="status"` `:44-47`; empty `:49-52`; viewport
    `role="group" tabindex="0"` with the translated `aria-label` `:54-59`; svg `role="img"`
    with the `miniSummary` label `:60-66`; edges `:67-75` (dash becomes
    `[attr.stroke-dasharray]`); nodes `:76-95` with the `<title>` `:79` and the 18-character
    truncation `:88`; `harness.graph.*` keys `:37,46,51,79,91`.
  - Styles to rebuild: `:host { display: block; color: … }` `:108-111` (colour becomes the root
    slot); root `:112-116`; title `:117-121`; viewport `:122-132` (220 px max-height, overflow
    auto, focus ring); svg `:133-137`; edge and depends `:138-145`; node rect/text/status
    `:146-158`; state and error `:159-166`. 4 `color-mix` and 9 `--dcf-alias-*` references, no
    hex.
  - Spec to update: `run-graph-mini.component.spec.ts` (105 lines, 7 tests; barrel import `:4`;
    helpers `:6-14`, which become `../../testing/harness-ui-testing`; `.harness-run-graph__*`
    queries throughout). Replace with the new testids; add the theme-contract (11 slots through
    the DOM), `IDecafComponent`-surface and dark-mode tests.
  - Story to keep current: `src/stories/harness-ui/harness-run-graph-mini.stories.ts` (118 lines,
    module JSDoc `:14-20`, meta `:24-41`, `Default` `:46`, `CustomLabel` `:58-61`, `Dark mode`
    `:94-117`); no play selectors change; its 3-test story spec stays unchanged.
- **FACTS — `HarnessProjectSettings` (`src/harness-ui/projects/harness-project-settings.component.ts`,
  631 lines):**
  - Inline template to replace: `:48-236`; inline styles: `:237-392` (153 lines, 28 rule blocks,
    one 480 px media block at `:386-390`); `host: { class: 'harness-project-settings' }` `:47`
    (remove); selector `:37`; `OnPush` already `:39`; imports list `:40-46` (`DcfTranslatePipe`,
    `ReactiveFormsModule`, the three ported child components); class `:395-631` after the
    `eslint-disable` comment `:394`.
  - Public surface to preserve: no inputs, no outputs; signals `projects` `:403`, `workspaces`
    `:405`, `loading` `:406`, `error` `:407`, `saving` `:408`, `saved` `:409`, `editing` `:410`,
    `selectedId` `:411`, `pendingWorkspaceChange` `:413`; computed `selectedProject` `:415`;
    `form` `:419`; methods `loadWorkspaces` `:437`, `load` `:452`, `selectProject` `:472`,
    `toggleEdit` `:493`, `cancel` `:509`, `save` `:527`, `confirmWorkspaceChange` `:535`,
    `cancelWorkspaceChange` `:543`; private `commitWorkspace` `:561`, `setWorkspaceLocked` `:611`,
    `resetForm` `:620`. Class JSDoc `:21-34`; keep it current.
  - Template markers to keep: `section [attr.aria-busy]="loading()"` `:49`; title key
    `harness.projects.settingsTitle` `:51`; error `role="alert"` `:54-56`; loading `role="status"`
    `:57-59`; empty `:60-61`; project select with id `settings-project` `:64-76` (id becomes
    `dcf-settings-project`; testid `settings-project-select` `:68`); facts grid `:79-103`; edit
    button `aria-expanded`/`aria-controls` `:106-116` (testid `settings-edit` `:109`); saved
    status `:117-121` (add `settings-saved`); form `id="settings-edit-panel"` `:125-131` (id
    becomes `dcf-settings-edit-panel`, add `settings-edit-panel`); description textarea
    `id="settings-description"` `:138` (becomes `dcf-settings-description`); branch input
    `:143`; workspace picker host `:148-153`; visibility select `:158-162`; confirm block
    `:165-200` (`role="alert"`, `aria-live="polite"`, testid `settings-workspace-confirm` `:170`);
    save/cancel buttons `:202-219` (testid `settings-save` `:206`); hosted credentials
    `:223-227` and integrations `:228-232`.
  - Styles to rebuild as palette utilities: `:host { display: block; color: … }` `:239-242`
    (colour becomes the root slot); root `:243-248`; title `:249-253`; error `:254-257` (danger);
    empty `:258-261`; summary `:262-266`; facts `:267-272`; fact `:273-278`; fact wide
    `:279-281`; fact dt `:282-287` (the AA claim: secondary text, becomes `factTerm` with
    `text-gray-500 dark:text-gray-400`); fact dd `:288-291`; pill `:292-300`; form `:301-309`;
    form `[hidden]` `:310-312`; confirm `:313-322` (warning); confirm text `:323-326`; form
    actions/error grid column `:327-330` (becomes the `actionsForm` slot); field `:331-336`;
    field controls `:337-347`; textarea `:348-351` (the min-height claim, becomes
    `fieldTextarea`); focus rings `:352-358`; actions `:359-363`; button `:364-373` (brand);
    ghost `:374-377`; disabled `:378-381`; saved `:382-385` (success); 480 media `:386-390`.
    Off-palette `#ffffff` (inverse text, becomes `text-white`); 5 `color-mix`; 30
    `--dcf-alias-*` references with Canvas/CanvasText/ActiveText/Highlight/Mark fallbacks.
  - Spec to update: `harness-project-settings.component.spec.ts` (519 lines, 18 tests; helper
    imports `:3-16`; `SETTINGS_SOURCE` `:18`; class queries at `:69` (form), `:74` (edit button),
    `:80` (facts), `:98-126` (error/facts/empty), `:254` (saved); `componentStyles` reads at
    `:199-201` (textarea min-height) and `:494-497` (fact-label alias)). Replace with testids and
    theme-slot assertions; add the theme-contract (22 slots), `IDecafComponent`-surface and
    dark-mode tests.
  - Story to keep current: `src/stories/harness-ui/harness-project-settings.stories.ts` (7
    exports at `:35` `Default`, `:37` `EditPanel`, `:50` `Save`, `:69` `Loading`, `:78` `Error`,
    `:89` `Empty`, `:98` `DarkMode`; the `Save` play selects `.harness-project-settings__saved`
    at `:64`). Re-point that play to `[data-testid="settings-saved"]`; its 2-test story spec
    stays unchanged.
- **FACTS — shared:**
  - Contract interface: `src/lib/shared/interfaces.ts:194`; media service:
    `src/lib/services/media/media.service.ts:39` (`isDarkModeSignal`, `toggleClass`); palette
    class constant: `src/lib/shared/constants.ts:297`.
  - Testing harness: `src/harness-ui/testing/harness-ui-testing.ts:98` (`createFakeHarnessApi`),
    `:118` (`harnessTestProviders`), `:151` (`mountHarness`), `:168` (`harnessRoot`), `:199`
    (`normalizeText`), `:220` (`componentStyles`), `:256` (`expectNoAxeViolations`); the
    translate stub returns the key with `key param=value` interpolation (the mini summary asserts
    `harness.graph.miniSummary edges=1 nodes=2`).
  - Layout helper (read-only, byte-identical): `src/harness-ui/graph/graph-layout.ts` (301 lines);
    the mini folder imports it as `../graph-layout`.
  - Types (unchanged): `src/harness-ui/api/types.ts` - `TASK_STATUSES` `:21` (7),
    `TASK_PRIORITIES` `:39` (4), `TaskGraphView` `:215`, `ProjectView`, `WorkspaceView`,
    `ProjectVisibility`, `UpdateProjectRequest`.
  - API: `src/harness-ui/api/harness-api.service.ts` - `graph` `:300`, `validateGraph` `:306`,
    plus `projects`, `workspaces`, `updateProject`, `assignProjectWorkspace`,
    `clearProjectWorkspace`.
  - Consumers: `src/harness-ui/public-api.ts:296` (mini) and `:256` (settings); page imports
    `src/harness-ui/workspaces/harness-workspace-session.page.ts:20` and
    `src/app/pages/harness/projects/projects.page.ts:12`; host elements
    `harness-workspace-session.page.ts:290` and `projects.page.html:12`; app specs
    `workspace-session.page.spec.ts:130-133`, `projects.page.spec.ts:14,122,135,137`; tag-only
    queries that stay unchanged: `harness-workspace-session.page.spec.ts:258`,
    `harness-workspace-session-page.stories.ts:107`.
  - Story utilities: `darkModeTemplate` at `src/stories/utils/dark-mode.ts:1`; `getStoryMeta` at
    `src/stories/utils/story-meta.ts:34`; `createHarnessStoryApi`, `harnessStoryProviders` and
    `harnessStoryValue` at `src/stories/utils/harness-story-data.ts`.
  - i18n (already present in both `src/lib/i18n/data/en.json` and `pt.json`, same key set, do not
    touch): mini `harness.graph.miniTitle|miniSummary|loading|empty` plus `harness.graph.status.*`
    (7); settings `harness.projects.settingsTitle|loading|empty`,
    `harness.projects.field.{project,workspace,branch,visibility,description}`,
    `harness.projects.card.{noWorkspace,noBranch,noDescription}`,
    `harness.projects.visibility.{private,team,public}`,
    `harness.projects.workspace.{confirm,reassignConfirm,unassignConfirm}` and
    `harness.common.{cancel,edit,save,saved}`.
  - Entry README statement to update additively: `src/harness-ui/README.md:11-36` (rows 76-81 may
    have added their own lines - keep them).
  - The contract stays local: both components keep their native HTML/SVG structure, the reactive
    form and the three hosted children; no `src/lib`-relative import; no library primitive
    replaces the native controls.
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository
  that is already up; never start a second one) and walk `Components/Harness/Run Graph Mini` and
  `Components/Harness/Project Settings` in light and dark, plus a 390 px width check on the
  settings form (single-column collapse). Check the mini's graph, summary and truncation; the
  settings facts, the edit panel fields, the `Save` story persisting, the loading/error/empty
  states, the inline workspace confirmation, and both `Dark mode` stories rendering dark with
  the in-canvas toggle. Record the result as prose in `REPORT.md` (no screenshots, per
  `POLICY.md`, 2026-12-16). A state that cannot be reached is reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/graph/run-graph-mini.component.spec.ts' --include='**/graph/run-graph-mini/run-graph-mini.component.spec.ts' --include='**/harness-run-graph-mini.stories.spec.ts' --include='**/projects/harness-project-settings.component.spec.ts' --include='**/projects/harness-project-settings/harness-project-settings.component.spec.ts' --include='**/harness-project-settings.stories.spec.ts' --include='**/harness-workspace-session.page.spec.ts'`;
  `npm run test:app`; `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-run-graph-mini-project-settings/check-harness-run-graph-mini-project-settings-contract.mjs [--contract]`;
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
   before composing generic primitives. The mini keeps its native SVG markup; the settings form
   keeps its native form controls and hosts the three ported child components by tag. No library
   primitive replaces them, and no new host method, primitive, wrapper or global stylesheet is
   added when the analog or the kit has one. The look lives in the component `theme.ts` and the
   `.scss` host block.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live in
   `theme.ts` and the template. Dark variants included. Palette only: no off-palette hex
   (`#ffffff` included), no `color-mix` literal, no `--dcf-alias-*` fallback, no
   Canvas/CanvasText/ActiveText/Highlight/Mark keyword, no new colour. All project-authored hook
   class names and ids carry the `dcf-` prefix and the component name
   (`dcf-harness-run-graph-*`, `dcf-harness-project-settings-*`, `dcf-settings-*`); Tailwind
   utilities are exempt. SVG colours use the `fill-*`/`stroke-*` utilities with their `dark:`
   counterpart.
6. **SVG geometry stays.** Node sizes, gaps, the 18-character title wrap and the edge curves come
   from the unchanged `graph-layout.ts`; the template binds them as attributes (`x`, `y`,
   `width`, `height`, `d`, `stroke-dasharray`). No static `style` attribute and no host
   class/attribute binding is added.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML/SVG before ARIA; keep the
   mini's `role="img"` summary and its focusable labelled viewport, the canvas settings'
   `aria-busy`, the `role="status"`/`role="alert"` states, the edit trigger
   `aria-expanded`/`aria-controls`, the `aria-live` confirmation and every label/`for` pair; every
   control keeps a visible focus indicator and at least a 24x24 CSS px hit area; text stays at
   least 4.5:1 in light and dark.
8. **Text fields.** The settings' text-like controls use the styling skill's single focus pattern
   (strong focus border plus glow, transparent outline for forced colors); buttons keep their
   outline. Never mix the two patterns on one control.
9. **States and feedback.** Light/dark, loading, error, empty, saved, editing, saving-disabled,
   the inline workspace confirmation, the 480 px single-column form, the mini's truncation.
   Message copy is library-owned through the listed `harness.graph.*`/`harness.projects.*`/
   `harness.common.*` keys.
10. **Localization.** Every changed string keeps its key; no new key, no invented copy, no raw enum
    on screen beyond the existing translated status/priority/visibility labels.
11. **No reflex decoration:** no tracked-out caps eyebrow, no numbering, no gradient wash. The
    facts grid and the form card are the identity.
12. **Scope.** Edit only where the task names. The selectors, the mini's four inputs, the
    settings' no-input surface, the absence of outputs, the signal/computed/method surface, the
    existing testids and the i18n keys stay as they are; the additions are the `IDecafComponent`
    surface, the theme slots, the additive testids and the `dcf-` ids.
13. **Tests and docs travel with the change.** Component tests follow the repository's test skill:
    render for real, never mock the framework's hooks, a test changes only with the claim it
    proves. Update the component READMEs where the repository keeps them; doc comments follow the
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
    the Storybook dev server: the mini renders its summary, the settings form collapses to one
    column at 390 px, the Save story persists, and both Dark mode stories render dark"). No
    screenshots are produced, stored or indexed (`POLICY.md`, 2026-12-16). If the app cannot be run,
    stop short of claiming done: report `not visually verified` with the reason.
16. **Visual verification is not typecheck.** Typecheck and tests passing is not visual
    verification.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; the visual-check note (what was seen in the
Storybook dev server, light and dark) or `not visually verified - check <list>`; kit findings worth
a ticket; flagged decisions. No screenshot paths (`POLICY.md`, 2026-12-16).

### Reviewer focus (when this prompt goes to the reviewer)

Check the diff against ANALOG and the rules above, not against taste: a kit primitive bypassed, a
hard-coded value, `color-mix`, a `--dcf-alias-*` fallback or a Canvas/CanvasText/ActiveText/
Highlight/Mark keyword, a missing state, a missing locale key, an inaccessible name, lost focus, a
test that mocks instead of rendering, a claim of visual correctness with no stated visual check, a
testid, role, aria attribute, label or `dcf-` id dropped, an input, cap or behavior changed, any
leftover `.harness-run-graph__*`/`.harness-project-settings__*` selector or old id belonging to
these components, any component class rule or media query left in a `.scss`, and any translated
copy invented for the existing keys.
