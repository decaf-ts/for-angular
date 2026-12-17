# Frontend task prompt (complement) — entry component contract port, harness-ui slice (agent studio: editor and library)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49`
  (`@Dynamic()`), `:55` (`templateUrl`), `:56` (`styleUrl`), `:58`
  (`implements IDecafComponent`), `:65` (`className`), `:67` (`uid` with `generateRandomValue()`),
  `:69` (`locale` model), `:71` (`refreshing` model), `:73` (`enableDarkMode` input), `:93`
  (`elementClass` computed joining the root slot with caller classes), `:95-100` (dark-palette
  effect, `:99` the `toggleClass` call inside `untracked`). Theme shape:
  `src/harness-ui/chat/session-activities/theme.ts:35` (interface), `:57` (const, slot strings
  carrying `dcf-` hooks plus palette Tailwind classes with `dark:` pairs; the mute pairing
  `text-gray-500 dark:text-gray-400` at `:61`, `:70`, `:84-87`). Template binding convention:
  `src/harness-ui/providers/harness-provider-manager/harness-provider-manager.component.html:1-9`
  (`[class]="elementClass()"` on the root, `[class]="theme.slot"` per element). Host stylesheet:
  `src/harness-ui/chat/session-activities/harness-session-activities.component.scss` (`:host`
  rule only). Theme-slot proof helper:
  `src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts:64`
  (`expectSlotRendered`) and the media-service stub pattern at its `:75-91`. Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`.
- **FACTS — editor (`src/harness-ui/studio/harness-agent-editor.component.ts`, 556 lines):**
  - Inline template to replace: `:18-250`; inline styles: `:251-480` (first rule `:253` `:host`);
    no `host` metadata; selector `:14`; `OnPush` already at `:16`; `imports` `:17`; class `:483`
    behind the `eslint-disable ... component-class-suffix` comment `:482` (keep both); the
    component imports `FormsModule` `:2`, `DcfTranslatePipe` from `@decaf-ts/for-angular` `:3` and
    the API types from `../api/types` `:4` (becomes `../../api/types` after the move).
  - Public surface to preserve: input `agent` `:484`; outputs `save` `:485` and `publish` `:486`;
    signals `:488-497`; `initials` `:499-507`; `toolList` `:509-514`; `setting(key)`
    `:516-521` returning `—` for absent/blank and `String(value)` otherwise; the constructor
    effect repopulating every signal `:523-537`; `onSubmit()` `:539-555` (trimmed tools,
    `undefined` for blank description/provider/cheapModel/fallbackModel/memory/handoff).
  - data-testids in the template: `agent-revision` `:27`, `agent-name-input` `:56`,
    `agent-description-input` `:67`, `agent-persona-input` `:83`, `agent-provider-input` `:104`,
    `agent-model-input` `:115`, `agent-cheap-model-input` `:128`, `agent-fallback-model-input`
    `:139`, `agent-tools-input` `:167`, `agent-memory-input` `:194`, `agent-handoff-input` `:221`,
    `agent-save` `:235`, `agent-publish` `:242`; new `agent-title` goes on the `<h2>` `:23-25`.
    Roles to keep: tool list `role="list"` `:170`, memory scope `role="group"` with translated
    `aria-label` `:197-201`, decorative avatar/tool dot/toggle `aria-hidden` `:21`/`:173`/`:176`.
    The memory-scope active mark is the literal `is-active` class `:203` (becomes
    `scopeItemActive`); the memory options render `harness.studio.memory.none/session/project/cross`
    `:202-207` and are not interactive today - keep that.
  - Styles to rebuild as palette utilities: avatar `:267-278` (`color-mix` `:274`, `#fff` `:275`),
    header `:261-266`, heading `:279-284`, title `:285-289`, revision `:290-293` (`#6b7280`),
    spacer `:294-296`, pill `:297-307`, success pill `:308-311` (`color-mix` `:309`, `#15803d`
    `:310`), grid `:312-316`, panel `:317-325` (`color-mix` `:322`), panel span `:326-328`,
    plabel `:329-335` (`#9ca3af`), row `:336-340`, field `:341-346`, input `:347-354`
    (`color-mix` `:350`), vars `:355-360`, var `:361-368` (`color-mix` `:364`), kv `:369-377`,
    kv value `:378-381`, mono `:382-384`, tool list `:385-392`, tool row `:393-399`, tool dot
    `:400-409` (`color-mix` `:406`), toggle `:410-417` + `::after` `:418-427` (`#fff` `:426`),
    muted `:428-432`, scope `:433-438`, scope item `:439-446`, active `:447-451`, actions
    `:452-455`, button `:456-464`, primary `:465-469` (`#fff` `:468`), media query `:470-478`.
  - Spec to update: `harness-agent-editor.component.spec.ts` (4 tests; barrel import `:2`; testing
    helpers at `:3-10`, which become `../../testing/harness-ui-testing`; old class queries at `:34`
    (`.harness-agent-editor__title`), `:41` and `:75` (`__revision`) and `:77` (title) - switch to
    the `agent-title`/`agent-revision` testids); add the theme-contract test and the dark-mode test
    with an `NgxMediaService` stub (`mediaProvider()` pattern above).
  - Story to keep current: `src/stories/harness-ui/harness-agent-editor.stories.ts` (module JSDoc
    `:9-15`, meta `:23-36`, seven exports `:41-83` with testid-based plays, `Dark mode` `:85-103`
    via `darkModeTemplate` `:98`); its 3-test spec
    `harness-agent-editor.stories.spec.ts` asserts meta, default args and per-story args.
  - Export path (changes): `src/harness-ui/public-api.ts:310`.
- **FACTS — library (`src/harness-ui/studio/harness-agent-library.component.ts`, 521 lines):**
  - `host` class metadata at `:23` (drop; bind on the root `<section>` `:25`); inline template
    `:24-152`; inline styles `:153-387` (first rule `:155` `:host` with display/full height/
    `min-height: 0`/overflow); selector `:19`; `OnPush` already at `:21`; imports `:22`; class
    `:390` behind the `eslint-disable ... component-class-suffix` comment `:389` (keep both); the
    component injects `HarnessUiApi` `:391` and `DestroyRef` `:392`, imports `RouterLink` `:3`,
    `DcfTranslatePipe` `:4`, API from `../api/...` `:5-7` (become `../../api/...`), the editor from
    `./harness-agent-editor.component` `:8` (becomes
    `../harness-agent-editor/harness-agent-editor.component`) and the bench from
    `./harness-agent-test-bench.component` `:9` (stays).
  - Public surface to preserve: signals `:394-400`; `selectedId` `:402`; `filteredAgents`
    `:404-413` (case-insensitive over name, description, model); `onSearch` `:415-417`; `initials`
    `:419-427` (`–` fallback); `ngOnInit`/`load` `:429-451`; `select` `:453-458`; `createNew`
    `:460-465`; `loadVersions` `:467-475`; `save` `:477-495` (create vs update, `Saved` `:487`,
    reload `:488`); `publish` `:497-520` (`Published v` `:505`, selected revision update
    `:508-513`, reloads `:515-516`). No product inputs/outputs today.
  - data-testids in the template: `studio-agents-page` with `aria-busy` `:25`,
    `studio-hierarchy-link` `:34`, `studio-team-run-link` `:41`, `studio-agent-new` `:48`,
    `studio-agent-<id>` `:90`, `studio-agent-publish-state-<id>` `:107`,
    `studio-agent-versions` `:128`, `studio-agent-version-<revision>` `:136`; new
    `studio-agent-search` goes on the filter input `:68-75`, `studio-agent-row` on each `<li>`
    `:86`, `studio-agent-status` on the message paragraph `:60`; the selected card binds
    `[attr.aria-pressed]` on the card button `:87-94`. Roles to keep: error
    `role="alert"` `:57`, message `role="status"` `:60`, empty `role="status"` `:80`, both lists
    `role="list"` `:84`/`:132`, list aside `aria-label` `:64`. Hosted children: editor
    `:125` (`[agent]`, `(save)`, `(publish)`), bench `:148` (`[agent]`).
  - Styles to rebuild as palette utilities: header `:169-175`, actions `:176-181`, title
    `:182-186`, link `:187-190`, button `:191-198` (`color-mix` `:195`), alert `:199-202`
    (`#b91c1c` `:201`), status `:203-206` (`#6b7280`), studio grid `:207-213`, list `:214-222`
    (`color-mix` `:219`), list head `:223-228`, list title `:229-232`, search `:233-242`
    (`color-mix` `:236`), group `:243-250` (`#9ca3af`), card `:259-271`, card hover `:272-274`,
    active `:275-278` (`color-mix` `:277`), avatar `:279-290` (`color-mix` `:286`, `#fff` `:287`),
    card body `:291-296`, name `:297-300`, role `:301-308`, meta `:309-316`, publish `:317-322`
    (`#15803d` `:321`), draft `:323-326` (`#9ca3af`), empty `:327-331`, list foot `:332-338`,
    editor `:339-344`, bench `:345-353`, subtitle `:354-358`, versions `:359-366`, version
    `:367-371`, media queries `:372-385` (1100px bench span, 768px single column).
  - Spec to update: `harness-agent-library.component.spec.ts` (9 tests; barrel import `:4`;
    testing helpers `:5-16`, which become `../../testing/harness-ui-testing`; `provideRouter` at
    `:3`/`:25`; old class queries at `:42` (`.harness-studio-agents`), `:51` (`__empty`), `:71`
    (`__alert`), `:90`/`:109`/`:153`/`:183` (`__card`), `:114`/`:176` (`__version`), `:140`/`:173`
    (`__status`) - switch to the new testids or the theme constant); add the theme-contract test
    and the dark-mode test with the media stub.
  - Story to keep current: `src/stories/harness-ui/harness-agent-library.stories.ts` (module JSDoc
    `:11-18`, meta `:20-31` with `getStoryMeta(..., 'page')`, ten exports `:36-170`; class-based
    plays at `:48` (`__card--active`), `:59`/`:65` (`__search`/`__card`), `:102`/`:117`
    (`__status`); `Dark mode` `:153-170`); its 2-test spec asserts the meta, that `stories.args`
    equals `{}`, the plays and the decorators.
  - Export path (changes): `src/harness-ui/public-api.ts:309`.
- **FACTS — shared:**
  - Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`: `className`,
    `elementClass`, `uid`, `locale`, `refreshing`, `enableDarkMode`); media service:
    `src/lib/services/media/media.service.ts:39` (`NgxMediaService`, `providedIn: 'root'` at `:37`;
    `isDarkModeSignal`, `toggleClass`); palette class constant:
    `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS: 'dcf-palette-dark'`).
  - Testing harness: `src/harness-ui/testing/harness-ui-testing.ts:98` (`createFakeHarnessApi`),
    `:118` (`harnessTestProviders`), `:151` (`mountHarness`), `:168` (`harnessRoot`), `:199`
    (`normalizeText`), `:236` (`buttonByText`); the `agentProfileView`/`agentProfileVersion`
    fixtures are imported by both specs (`harness-agent-editor.component.spec.ts:4`,
    `harness-agent-library.component.spec.ts:6-7`).
  - Theme-contract authority: `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme shape,
    `theme-example.md` for structure only) and `decaf-angular-testing` (slot proof through the DOM,
    pattern at the session-activities spec `:64`).
  - Palette and dark rules: `workdocs/ai/skills/decaf-angular-styling/SKILL.md` (class-based dark,
    `dark:` counterparts, muted-text pairing `text-gray-500 dark:text-gray-400`, `dcf-` hook
    prefix, no new colour). The palette scales live in `src/tailwind.theme.css`.
  - i18n (already present in both `src/lib/i18n/data/en.json` and `pt.json`, same key set, do not
    touch): editor - `harness.studio.editor.{newTitle,editTitle,published,draft}`,
    `harness.studio.panel.*`, `harness.studio.field.*`, `harness.studio.tools.empty`,
    `harness.studio.memory.{none,session,project,cross}`, `harness.studio.handoff.reviews`,
    `harness.studio.action.{save,publish}`; library - `harness.studio.title`,
    `harness.studio.hierarchy.list.title`, `harness.studio.agentic.title`,
    `harness.studio.action.new`, `harness.studio.list.*`, `harness.studio.editor.draft`,
    `harness.studio.versions.title`. The `Saved` and `Published v<revision>` library messages are
    hardcoded on purpose (criterion 16): keep them and record the gotcha in the README.
  - Entry README statement to update additively: `src/harness-ui/README.md:11-19` (currently names
    rows 1-2 by folder, provider-manager, memory/recovery and decisions/plan-table; sibling slices
    may have added their own lines - keep them).
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository that
  is already up; never start a second one) and walk `Components/Harness/Agent Editor` and
  `Components/Harness/Agent Library` in light and dark, plus a 390 px width layout check. Editor:
  new-profile form with publish disabled, draft and published pills, validation, save and publish
  plays. Library: the default three-column list, selection (editor populated, `aria-pressed` on the
  card), the filter, new profile, save and publish status lines, loading, error and empty states.
  Confirm both `Dark mode` stories render dark with the in-canvas toggle. Record the result as
  prose in `REPORT.md` (no screenshots, per `POLICY.md`, 2026-12-16). A state that cannot be
  reached is reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/harness-agent-editor*.spec.ts' --include='**/harness-agent-library*.spec.ts' --include='**/workflow/i18n.spec.ts'`;
  `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-agent-studio/check-harness-agent-studio-contract.mjs [--contract]`;
  `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`.
  Not yours: the full suite, the app suite, `npm run build:lib`, `storybook:build`, Playwright e2e,
  and a second dev server (the app server is only `npm start` on port 8110, reused when it answers).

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
4. **Kit first.** Search the kit's barrel and exports by use-case name before composing generic
   primitives. Both screens keep their native `input`, `textarea`, `button`, `a[routerLink]`,
   `ul`/`li` and `section` markup; no library primitive replaces them, and no new host method,
   primitive, wrapper or stylesheet is added when the analog or the kit has one.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live in
   `theme.ts` and the template. Dark variants included. Palette only: no off-palette hex, no
   `color-mix` literal, no new colour; white text is `text-white`. All project-authored hook class
   names carry the `dcf-` prefix; Tailwind utilities are exempt.
6. **Labels never wrap** on pills and buttons; at narrow widths change the layout (stack), not the
   label. The editor rows/grid stack below 640px and the library goes three columns -> two (bench
   full width) -> one, by construction.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; the form fields
   keep their label-wrapped controls, the memory scope keeps its translated `role="group"`
   label, decorative glyphs keep `aria-hidden`, the library error keeps `role="alert"`, its
   message and empty states keep `role="status"`, the selected card exposes `aria-pressed`, every
   control keeps a visible focus ring and at least 24x24 CSS px, and contrast stays at least 4.5:1
   in light and dark.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical. The editor publish button must look and behave disabled without
   an agent.
9. **States and feedback.** Keep the editor's new/draft/published header states, the tool list with
   its empty line, the memory-scope marks and the handoff value line; keep the library's loading,
   error, empty, selected, draft/published card badge and versions states. Message copy is
   library-owned through the listed `harness.studio.*` keys; the two hardcoded library messages
   stay verbatim.
10. **Localization.** Every changed string keeps its key; no new key, no invented copy.
11. **No reflex decoration:** no tracked-out caps eyebrow beyond the existing panel labels,
    middle-dot meta string beyond the existing card meta, trailing arrow on links, numbering on
    non-sequences, gradient wash. These are working studio screens; the form and the list are the
    identity.
12. **Scope.** Edit only where the task names. Selectors, the editor input/outputs, every signal,
    computed, helper and private method, the testids, the emitted requests and their timing stay as
    they are; the only additions are the `IDecafComponent` surface, the theme slots, the four
    additive testids and the `aria-pressed` selected state.
13. **Tests and docs travel with the change.** Component tests follow the repository's test skill:
    render for real, never mock the framework's hooks, a test changes only with the claim it
    proves. Update the component READMEs and stories where the repository keeps them; doc comments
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
    the Storybook dev server: the library renders three columns wide and stacks at 390 px; the
    editor dark story renders dark"). No screenshots are produced, stored or indexed (`POLICY.md`,
    2026-12-16). If the app cannot be run, stop short of claiming done: report
    `not visually verified` with the reason.
16. **Visual verification is not typecheck.** Typecheck and tests passing is not visual
    verification.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; the visual-check note (what was seen in the
Storybook dev server, light and dark) or `not visually verified - check <list>`; kit findings worth
a ticket; flagged decisions. No screenshot paths (`POLICY.md`, 2026-12-16).

### Reviewer focus (when this prompt goes to the reviewer)

Check the diff against ANALOG and the rules above, not against taste: a kit primitive bypassed, a
hard-coded value or `color-mix`, a missing state, a missing locale key, a wrapped label, an
inaccessible name, lost focus, a test that mocks instead of rendering, a claim of visual correctness
with no stated visual check, a data-testid or role dropped, `aria-pressed` missing, a signal,
computed, public method or private method renamed, an API payload changed, and any translated copy
invented for the two hardcoded library messages.
