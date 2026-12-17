# Frontend task prompt (complement) — entry component contract port, harness-ui slice (agent test bench and block inspector)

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
  (`expectSlotRendered`) and the media-service stub pattern at its `:75-91`. README section shape:
  `src/harness-ui/chat/session-activities/README.md:1-40`. Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`.
- **FACTS — bench (`src/harness-ui/studio/harness-agent-test-bench.component.ts`, 203 lines):**
  - Inline template to replace: `:21-74`; inline styles: `:75-171` (first rule `:77` `:host`);
    no `host` metadata; selector `:17`; `OnPush` already at `:19`; `imports` `:20`; class `:174`
    behind the `eslint-disable ... component-class-suffix` comment `:173` (keep both); the
    component imports `FormsModule` `:3`, `DcfTranslatePipe` from `@decaf-ts/for-angular` `:4`,
    `HarnessUiApi` from `../api/harness-api.service` `:5`, `harnessErrorMessage` from
    `../api/errors` `:6` and the API types from `../api/types` `:7` (the relative imports become
    `../../api/...` after the move).
  - Public surface to preserve: input `agent` `:178` (`AgentProfileView | undefined`, default
    `undefined`); signals `input`, `busy`, `error`, `result` `:179-182`; `run()` `:184-202`
    (returns early without an agent, sets `busy`/`error`, calls
    `api.testAgent(agent.id, { input })` with `takeUntilDestroyed(this.destroyRef)`); no outputs.
  - data-testids in the template: `agent-test-result` `:40`, `agent-test-output` `:43`,
    `agent-test-meta` `:47`, `agent-test-input` `:58`, `agent-test-run` `:66`; the new
    `agent-test-error` goes on the `role="alert"` error paragraph `:37`. Roles to keep: the section
    `[attr.aria-label]` with `harness.studio.test.title` `:22`, the alert `:37`. Keys rendered:
    `harness.studio.test.title` `:22`/`:25`, `dryRun` `:27`, `sample` `:31`, `placeholder` `:61`,
    `run` `:70`.
  - Styles to rebuild as palette utilities: root `:80-85`, head `:86-90`, title `:91-95`, pill
    `:96-103` (`color-mix` `:101`, `#6b7280` `:102`), body `:104-111`, bubble `:112-120`
    (`color-mix` `:116`), sys bubble `:121-124` (`rgba` `:122`, `#6b7280` `:123`), user bubble
    `:125-128` (`rgba` `:127`), agent bubble `:129-133` (`color-mix`/`#2563eb` `:130`), input
    `:134-143` (`color-mix` `:139`), foot `:144-150`, button `:151-159` (`#2563eb` `:156-157`,
    `#fff` `:158`), error `:160-164` (`#b91c1c` `:162`), meta `:165-169` (`#6b7280` `:168`).
  - Spec to update: `harness-agent-test-bench.component.spec.ts` (3 tests; barrel import `:3`;
    testing helpers at `:4-14`, which become `../../testing/harness-ui-testing`; old class queries
    at `:42` (`__result`), `:71` (`__meta`), `:75` (`__output`) and `:84` (`__error`) - switch to
    the testids); add the theme-contract test and the dark-mode test with an `NgxMediaService`
    stub (`mediaProvider()` pattern above).
  - Story to keep current: `src/stories/harness-ui/harness-agent-test-bench.stories.ts` (module
    JSDoc `:11-17`, meta `:19-30`, six exports `:35-135`; `Dark mode` `:117-135` via
    `darkModeTemplate` `:130`; the Error play class query at `:110` becomes
    `[data-testid="agent-test-error"]`); its 3-test story spec asserts the title, component, the
    six exports, the `agent` args and the play/decorator wiring.
  - Export path (changes): `src/harness-ui/public-api.ts:311`. Host importer (changes): the
    library's bench import at `src/harness-ui/studio/harness-agent-library.component.ts:9` while
    flat, or its moved `../harness-agent-test-bench.component` form after rows 76-77.
- **FACTS — inspector (`src/harness-ui/workflow/harness-block-inspector.component.ts`, 401 lines):**
  - Inline template to replace: `:18-226`; inline styles: `:227-328` (first rule `:229` `:host`
    with display and `min-width: 14rem`); no `host` metadata; selector `:14`; `OnPush` already at
    `:16`; `imports` `:17`; class `:331` behind the `eslint-disable ... component-class-suffix`
    comment `:330` (keep both); the component imports `FormsModule` `:2`, `DcfTranslatePipe` from
    `@decaf-ts/for-angular` `:3` and the API types from `../api/types` `:4` (becomes
    `../../api/types` after the move).
  - Public surface to preserve: inputs `block` (`WorkflowBlock | undefined`) `:332` and `agents`
    (`AgentProfileView[]`, default `[]`) `:333`; outputs `change` (`{ id, patch }`) `:335` and
    `remove` (`string`) `:336`; `routing` `:338-350` (agent name from `agents`, raw id fallback,
    model/cheapModel/fallbackModel, empty routes); `exec` `:352-365` (config values as strings,
    array tools joined `', '`); `patch` `:367`, `patchConfig` `:373` (merge into current config,
    drop empty/null values), `patchTools` `:384` (split/trim/filter), `patchOptions` `:393`
    (split/trim/filter). No data-testid today.
  - data-testids to add (all new): `inspector-title` on the `<h2>` `:20`, `inspector-empty` on the
    empty paragraph `:24`, `inspector-kind`/`inspector-id` on the kind row `:29`/`:30`,
    `inspector-label-input` `:35`, `inspector-prompt-input` on the textarea `:46`,
    `inspector-model-input` `:55`, `inspector-routes` on the `<dl>` `:64`, the route row wrappers
    `inspector-route-block` `:66`, `inspector-route-cheap` `:74`, `inspector-route-fallback` `:82`,
    `inspector-route-agent` `:90`, `inspector-exec` on the `<fieldset>` `:98`,
    `inspector-exec-max-out` `:102`, `inspector-exec-exit` `:111`, `inspector-exec-cap` `:120`,
    `inspector-exec-tools` `:129`, `inspector-exec-runner` `:138`, `inspector-exec-persona`
    `:147`, `inspector-agent-select` on the `<select>` `:160`, `inspector-command-input` `:176`,
    `inspector-condition-input` `:188`, `inspector-options-input` `:200`,
    `inspector-message-input` `:212`, `inspector-remove` on the remove button `:221`. Roles to
    keep: the section `[attr.aria-label]` with `harness.workflow.inspector.title` `:19`, the empty
    `role="status"` `:24`. Keys rendered: 24 `harness.workflow.inspector.*` keys (title, empty,
    label, prompt, model, routing label/block/cheap/fallback/agent, exec label/maxOut/exit/cap/
    tools/runner/persona, agent, pickAgent, command, condition, options, message, remove).
  - Styles to rebuild as palette utilities: root `:233-237`, title `:238-242`, empty `:243-247`
    (`#6b7280` `:245`), field `:248-253`, kind `:254-259` (`#6b7280` `:258`), id `:260-263`
    (`#6b7280` `:262`), input/exec-input `:264-272` (`color-mix` `:268`), label `:273-275`
    (currently unused - use it on the field label spans), routes `:276-281`, route `:282-287`,
    route `dt` `:288-291` (`#6b7280` `:289`), route `dd` `:292-296`, route `code` `:297-300`,
    exec `:301-309` (`color-mix` `:307`), exec `legend` `:310-317` (`#6b7280` `:316`), remove
    `:318-326` (`#b91c1c` `:323`, `:325`).
  - Spec to update: `harness-block-inspector.component.spec.ts` (7 tests; barrel import `:2`;
    testing helpers at `:3-11`, which become `../../testing/harness-ui-testing`; class queries at
    `:39` (`__empty`), `:42` and `:206` (`__remove`), `:54` (`__kind`), `:55` (`__id`), `:57`
    (`__field input`), `:77-79` and `:101` (`textarea`/`input.harness-inspector__input` counts),
    `:102` (`fieldset.harness-inspector__exec legend`), `:105` (`__exec-input`), `:151`
    (`select.harness-inspector__input`), `:168`/`:174`/`:187` (second `__input` index) - switch to
    the new testids or the theme constant); add the theme-contract test and the dark-mode test
    with the media stub.
  - Story to keep current: `src/stories/harness-ui/harness-block-inspector.stories.ts` (module
    JSDoc `:13-20`, meta `:67-82`, nine exports `:87-153`; `Dark mode` `:135-153` via
    `darkModeTemplate` `:148`); its 3-test story spec asserts the title, component, nine exports,
    meta args and per-story args.
  - Export path (changes): `src/harness-ui/public-api.ts:333`. Importers/consumers (change):
    `src/harness-ui/workflow/harness-workflow-canvas.component.ts:39` (import line; host bindings
    at `:678-683` stay), `harness-workflow-canvas.component.spec.ts:285,323,344`,
    `src/stories/harness-ui/harness-workflow-canvas.stories.ts:49,62` and
    `src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts:96,104`.
- **FACTS — shared:**
  - Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`: `className`,
    `elementClass`, `uid`, `locale`, `refreshing`); media service:
    `src/lib/services/media/media.service.ts:39` (`NgxMediaService`, `providedIn: 'root'` at
    `:37`; `isDarkModeSignal` at `:98`, `toggleClass`); palette class constant:
    `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS: 'dcf-palette-dark'`).
  - Testing harness: `src/harness-ui/testing/harness-ui-testing.ts:98` (`createFakeHarnessApi`),
    `:118` (`harnessTestProviders`), `:151` (`mountHarness`), `:168` (`harnessRoot`), `:185`
    (`settleFixture`), `:199` (`normalizeText`), `:236` (`buttonByText`), `:256`
    (`expectNoAxeViolations`); the `agentProfileView`/`agentTestBenchResult` fixtures are
    imported by the two specs.
  - API: `HarnessUiApi.testAgent` at `src/harness-ui/api/harness-api.service.ts:805`
    (`(id, { input, model?, provider? })` -> `Observable<AgentTestBenchResult>`);
    `harnessErrorMessage` at `src/harness-ui/api/errors.ts:52`.
  - Story utilities: `darkModeTemplate` at `src/stories/utils/dark-mode.ts:1`, `getStoryMeta` at
    `src/stories/utils/story-meta.ts:34`, `Agents` at `src/stories/utils/harness-story-data.ts:149`
    (`ops-orchestrator` is `Agents[0]`), `createHarnessStoryApi` `:2188`,
    `harnessStoryProviders` `:2915`.
  - Theme-contract authority: `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme shape,
    `theme-example.md` for structure only) and `decaf-angular-testing` (slot proof through the
    DOM, pattern at the session-activities spec `:64`).
  - Palette and dark rules: `workdocs/ai/skills/decaf-angular-styling/SKILL.md` (class-based dark,
    `dark:` counterparts, muted-text pairing `text-gray-500 dark:text-gray-400`, `dcf-` hook
    prefix, no new colour). The palette scales (`primary-*`, `success-*`, `warning-*`,
    `error-*` 25-950, `gray-*`) live in `src/tailwind.theme.css`.
  - i18n (already present in both `src/lib/i18n/data/en.json` and `pt.json`, same key set, do not
    touch): bench - `harness.studio.test.{title,dryRun,sample,placeholder,run}`; inspector - the
    24 `harness.workflow.inspector.*` keys listed above.
  - Entry README statement to update additively: `src/harness-ui/README.md:11-21` (currently names
    rows 1-2 by folder, provider-manager, memory/recovery, decisions/plan-table; sibling slices
    may have added their own lines - keep them).
  - The contract stays local: the two screens keep their native `input`, `textarea`, `select`,
    `button`, `fieldset`/`legend` and `dl`/`dt`/`dd` markup, their own `theme.ts` and their own
    `.scss` host rule; no `src/lib`-relative import; the library primitives are not substituted
    for the native form controls.
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository that
  is already up; never start a second one) and walk `Components/Harness/Agent Test Bench` and
  `Components/Harness/Block Inspector` in light and dark, plus a 390 px width layout check. Bench:
  the default dry-run panel, the run-result output with its meta line, the busy state, the error
  alert, the no-agent disabled run button. Inspector: the default llm block with prompt, model,
  routing and the execution fieldset, the empty state, the agent block with its picker, the
  command/branch/human/notify blocks and the all-kinds gallery. Confirm both `Dark mode` stories
  render dark with the in-canvas toggle. Record the result as prose in `REPORT.md` (no screenshots,
  per `POLICY.md`, 2026-12-16). A state that cannot be reached is reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/harness-agent-test-bench*.spec.ts' --include='**/harness-block-inspector*.spec.ts' --include='**/harness-workflow-canvas*.spec.ts' --include='**/workflow/i18n.spec.ts'`;
  `npm run test:app`; `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-test-bench-inspector/check-harness-test-bench-inspector-contract.mjs [--contract]`;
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
   before composing generic primitives. Both screens keep their native `input`, `textarea`,
   `select`, `button`, `fieldset`/`legend` and `dl`/`dt`/`dd` markup; no library primitive replaces
   them, and no new host method, primitive, wrapper or global stylesheet is added when the analog or
   the kit has one. The look lives in each component's `theme.ts` and `.scss` host rule.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live in
   `theme.ts` and the template. Dark variants included. Palette only: no off-palette hex, no
   `color-mix` literal, no `--dcf-alias-*` fallback, no new colour; white text is `text-white`. All
   project-authored hook class names carry the `dcf-` prefix and the component name
   (`dcf-harness-agent-test-bench__*`, `dcf-harness-block-inspector__*`); Tailwind utilities are
   exempt.
6. **Labels never wrap** on pills and buttons; at narrow widths change the layout (stack), not the
   label. The bench keeps its fixed body max-height with vertical scroll and its foot row; the
   inspector keeps its `min-width: 14rem` host and its label/input stack.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; the inspector
   fields keep their label-wrapped controls, the execution block keeps its `<fieldset>`/`<legend>`,
   the bench error keeps `role="alert"`, the inspector empty state keeps `role="status"`, both
   sections keep their translated `aria-label`, every control keeps a visible focus ring and at
   least 24x24 CSS px, and contrast stays at least 4.5:1 in light and dark.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical. The bench run button must look and behave disabled without an
   agent or while a call is in flight.
9. **States and feedback.** Bench: no-agent, idle, busy, result with the provider/model/cost/token
   meta line, and error. Inspector: empty, per-kind fields (llm/agent/command/branch/human/notify),
   the routing rows (only non-empty routes), the execution fieldset and the remove action. Message
   copy is library-owned through the listed `harness.studio.test.*` and
   `harness.workflow.inspector.*` keys.
10. **Localization.** Every changed string keeps its key; no new key, no invented copy, no raw enum
    on screen (the kind and id are data, shown as data).
11. **No reflex decoration:** no tracked-out caps eyebrow beyond the existing kind label, no
    middle-dot meta string beyond the existing bench meta line, no trailing arrow, no numbering on
    non-sequences, no gradient wash. These are working panels; the conversation and the form are
    the identity.
12. **Scope.** Edit only where the task names. Selectors, the bench input/signals/`run()`, the
    inspector inputs/outputs/computeds/methods, the five existing bench testids, the emitted
    requests and their timing stay as they are; the only additions are the `IDecafComponent`
    surface, the theme slots, `agent-test-error` and the 25 `inspector-*` testids.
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
    the Storybook dev server: the inspector empty state and the llm block render in both palettes;
    the bench error alert and the disabled run button are reachable"). No screenshots are produced,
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
hard-coded value, `color-mix` or `--dcf-alias-*` fallback, a missing state, a missing locale key, a
wrapped label, an inaccessible name, lost focus, a test that mocks instead of rendering, a claim of
visual correctness with no stated visual check, a data-testid or role dropped, the `<fieldset>`/
`<legend>` or section `aria-label` lost, a signal, computed, public method or private method
renamed, a `testAgent` payload or an emitted patch/remove event changed, any leftover
`.harness-inspector__*`/`.harness-test-bench__*` selector, and any translated copy invented for the
existing keys.
