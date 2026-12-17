# Frontend task prompt (complement) — entry component contract port, harness-ui slice (workflow canvas)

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
  `src/harness-ui/providers/harness-provider-manager/harness-provider-manager.component.html:2-105`
  (`[class]="elementClass()"` on the root, `[class]="theme.slot"` per element, conditional slot
  selection at `:69`, `:105`). Host stylesheet:
  `src/harness-ui/chat/session-activities/harness-session-activities.component.scss` (`:host` rule
  only). Theme-slot proof helper:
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
- **FACTS — canvas (`src/harness-ui/workflow/harness-workflow-canvas.component.ts`, 2261 lines):**
  - Inline template to replace: `:75-685` (611 lines); inline styles: `:687-1420` (733 lines,
    87 BEM selectors); `host` class metadata `:74` (remove; bind classes in the template);
    selector `:60`; `OnPush` already at `:62`; imports list `:73`; class `:1423`; the `clone`
    helper after the class. Imports `:1-56`: `FormsModule`, `ActivatedRoute`, `DestroyRef`,
    `takeUntilDestroyed`, `DcfTranslatePipe`, `HarnessUiApi`/`WorkflowValidationResponse` from
    `../api/harness-api.service`, `harnessErrorMessage` from `../api/errors`, the API types from
    `../api/types` (all become `../api/...` unchanged after the move, since the folder adds one
    level), `HarnessBlockPalette` `:38` (flat file, row 80: becomes
    `../harness-block-palette.component`), `HarnessBlockInspector` `:41` (rows 78-79 own its move:
    becomes `../harness-block-inspector.component` while flat or
    `../harness-block-inspector/harness-block-inspector.component` after that slice),
    `defaultDocument`/`deriveBlockMix`/`newBlock` from `./block-mix`, `buildWorkflowStage` from
    `./workflow-stage`, the live-run helpers from `./workflow-live-run` (these stay sibling paths
    and become `../<file>` after the move). `LAST_WORKFLOW_KEY` `:30`.
  - Public surface to preserve: no inputs and no outputs; injections `:1424-1426`; public signals
    `:1429-1463` (`loading`, `error`, `message`, `workflows`, `agents`, `selected`, `doc`, `name`,
    `selectedNodeId`, `addBlockKind`, `palette`, `validation`, `run`, `live`, `runs`, `runInput`,
    `starting`, `cancelling`, `streaming`, `edgeFrom`, `edgeTo`, `edgeBranch`); private signals and
    fields `:1464-1467`; computeds from `:1470` (`mix` `:1470`, `selectedNode` `:1472`, `stage`
    `:1474`, `meta` `:1483`, `liveRun` `:1530`, then `blocks`, `logEntries`, `status`, `isActive`,
    `canCancel`, `elapsedMs`); the public methods `ngOnInit`, `ngOnDestroy`, `select`,
    `reloadRuns`, `openRun`, `formatTime`, `formatDuration`, `durationOf`, `blockTokens`,
    `blockCost`, `newWorkflow`, `addBlock`, `addSelectedBlock`, `selectNodeById`, `patchBlock`,
    `removeBlock`, `addEdge`, `removeEdge`, `save`, `validate`, `publish`, `runWorkflow`,
    `cancelRun`, `resume`; the private helpers `loadWorkflows`, `loadAgents`,
    `readLastWorkflowId`, `rememberWorkflow`, `loadRuns`, `loadRunEvents`, `beginLive`,
    `onRunEvent`, `reconcileRun`, `startTicking`, `stopTicking`, `stopStream`, `capValue`.
  - data-testids in the template: `studio-workflows-page` `:76`, `workflow-meta` `:90`,
    `workflow-meta-cap` `:94`, `workflow-new` `:102`, `workflow-save` `:108`,
    `workflow-validate` `:117`, `workflow-publish` `:126`, `workflow-canvas-toolbar` `:167`,
    `workflow-add-block-kind` `:172`, `workflow-add-block` `:184`, `workflow-select-node` `:193`,
    `workflow-canvas-hint` `:203`, `workflow-stage-scroll-hint` `:327`, `workflow-add-edge` `:372`,
    `workflow-run-input` `:416`, `workflow-run-start` `:424`, `workflow-run-cancel` `:435`,
    `workflow-run-live` `:443`, `workflow-runs` `:450`, `workflow-runs-reload` `:461`,
    `workflow-runs-empty` `:469`, `workflow-run-detail` `:504`, `workflow-run-id` `:511`,
    `workflow-run-status` `:515`, `workflow-run-elapsed` `:520`, `workflow-run-total` `:526`,
    `workflow-run-pending` `:543`, `workflow-run-error` `:558`, `workflow-run-blocks` `:561`,
    `workflow-run-logs` `:604`; dynamic expressions `workflow-run-<id>`, `workflow-run-resume-<option>`,
    `workflow-block-<nodeId>`, `workflow-log-entry-<seq>`, `workflow-log-<nodeId>`,
    `workflow-log-output-<nodeId>`, `workflow-log-error-<nodeId>`. Add the hooks of criterion 6:
    `workflow-mix`, `workflow-name-input`, `workflow-alert`, `workflow-status`,
    `workflow-validation`, `workflow-stage-scroll`, `workflow-edges`, `workflow-remove-edge`,
    `workflow-node-selected`, `workflow-node-<id>`, `workflow-chip-<id>`, `workflow-edge-<index>`.
    Roles to keep: the stage region `role="region"` + `tabindex="0"` (`:207-212`), the live
    `role="status"` (`:443`), the gate `role="group"` (`:543`), the nodes `aria-pressed` (`:243`),
    the page `aria-busy` (`:76`), the translated `aria-label` bindings (stage `:211`, legend `:298`,
    edge selects `:347`, `:359`, `:370`, node `:236`), the `<svg>` `aria-hidden`/`focusable`
    (`:217-218`), the table semantics (`:561-604`).
  - Styles to rebuild as palette utilities: the root `:699-705` (`display flex`, gap, padding,
    color), header `:706-712`, heading `:713-717`, title `:718-722`, mix `:723-727`, badge
    `:728-737` with the `data-mix='mixed'`/`data-mix='llm'` variants `:738-746`, counts
    `:747-750`, meta `:751-758`, actions and buttons (base, `--primary`, `--danger`, `:disabled`),
    alert/status, chips, body/canvas/field/input/toolbar (`:759-870`), canvas frame and stage
    scroll (`:871-930`, including the stage width/height and the `overflow`/`max-height`/
    `scrollbar-gutter` rules the spec asserts), wires with the `data-branch='true'/'false'`
    variants `:902/905`, nodes `:931-1010` with the `data-tone` variants `:949-961`, node status
    `data-status` variants `:1011-1022`, ports, legend and swatches with the `data-tone` variants
    `:1093-1105`, stage hint, edges/validation (`:1145-1148`), run form, live dot (pulse),
    runs/run chips, run detail (`state` `data-status` variants `:1258-1270`, log-entry
    `data-event='workflow/run-end'`/`'workflow/cancel'` `:1376-1381`, costs, logs) and the
    `@keyframes harness-workflow-pulse` plus the 768 px body media query closing the block
    (≈`:1405-1418`). 62 `harness.workflow.*` keys render (all already in `en.json`/`pt.json`).
    Off-palette hex to delete: `#06b6d4`, `#15803d`, `#166534`, `#16a34a`, `#2563eb`, `#6b7280`,
    `#b91c1c`, `#1d4ed8`, `#92400e`, `#f59e0b`, `#fef3c7`, `#dbeafe`, `#dcfce7`, `#fee2e2`,
    `#991b1b`, `#8b5cf6`, `#f3f4f6`, `#4b5563`, `#22c55e`, `#fff`; plus `--dcf-alias-*` and
    `color-mix`/Canvas/Highlight fallbacks. `#fff` becomes `text-white`/`bg-white`.
  - Spec to update: `harness-workflow-canvas.component.spec.ts` (992 lines, 33 tests from 29
    declarations, one `it.each` over 4 statuses at `:743`; barrel import `:6`; testing helpers
    `:7-25`, which become `../../testing/harness-ui-testing`; `WORKFLOW_SOURCE` `:26` and its two
    reads `:374`, `:392` - split into the moved `.ts`/`.scss`/`.html` paths, assert the `:host`
    rules from the `.scss`, the stage-scroll overflow classes from the theme `stagescroll` slot and
    the template markers from the `.html`; replace the `.harness-workflow__*` queries at `:86`,
    `:98`, `:108`, `:118`, `:133`, `:150`, `:206`, `:260`, `:268`, `:283`, `:318`, `:320`, `:342`,
    `:353`, `:371`, `:422`, `:425`, `:452`, `:460`, `:720`, `:949`, `:968`; leave the inspector
    queries at `:285`, `:323`, `:344` untouched); add the theme-contract test and the dark-mode
    test with the media stub.
  - Story to keep current: `src/stories/harness-ui/harness-workflow-canvas.stories.ts` (module
    JSDoc `:12-19`, meta `:23`, 15 exports `:39-235`; `Dark mode` `:219-235` via
    `darkModeTemplate`; plays select `.harness-workflow__node` `:44/45/57`, `.harness-palette__item`
    `:58` (palette stays flat, keep), `.harness-workflow__stagescroll` `:69/70`,
    `.harness-workflow__input` `:87`, `.harness-workflow__status` `:100/112`,
    `.harness-workflow__validation` `:153/172`, `.harness-inspector__kind` `:49/62` (rows 78-79 own
    those two)); its 2-test story spec asserts the title, component, 15 exports, meta args and the
    per-story wiring.
  - Export path (changes): `src/harness-ui/public-api.ts:331`. Host importer (changes):
    `src/app/pages/harness/workflow-canvas/workflow-canvas.page.ts:10`; app page spec queries to
    re-point: `.harness-workflow__node` `:54/88/94/97/122` to `[data-testid^="workflow-node-"]`,
    `.harness-workflow__stagescroll` `:109` to `[data-testid="workflow-stage-scroll"]`,
    `.harness-workflow__status` `:134` to `[data-testid="workflow-status"]`,
    `.harness-workflow__validation` `:140` to `[data-testid="workflow-validation"]`,
    `.harness-workflow__input[type="text"]` `:153` to `[data-testid="workflow-name-input"]`,
    `.harness-workflow__chip--active` `:155` to a `workflow-chip-<id>` hook (keep
    `.harness-palette__item` `:89` and `.harness-inspector__kind` `:96/104`).
- **FACTS — shared:**
  - Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`: `className`,
    `elementClass`, `uid`, `locale`, `refreshing`); media service:
    `src/lib/services/media/media.service.ts:39` (`NgxMediaService`, `providedIn: 'root'` at
    `:37`; `isDarkModeSignal` at `:98`, `toggleClass`); palette class constant:
    `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS: 'dcf-palette-dark'`).
  - Testing harness: `src/harness-ui/testing/harness-ui-testing.ts:98` (`createFakeHarnessApi`),
    `:118` (`harnessTestProviders`), `:151` (`mountHarness`), `:168` (`harnessRoot`), `:185`
    (`settleFixture`), `:199` (`normalizeText`), `:222` (`componentStyles`), `:236`
    (`buttonByText`), `:256` (`expectNoAxeViolations`); the `workflowView`/`workflowBlock`/
    `workflowRunView`/`workflowRunEvent`/`workflowValidation`/`workflowVersion`/
    `agentProfileView` fixtures are imported by the canvas spec.
  - API: `HarnessUiApi` at `src/harness-ui/api/harness-api.service.ts` (`workflows`, `agents`,
    `workflow`, `createWorkflow`, `updateWorkflow`, `validateWorkflowDocument`, `publishWorkflow`,
    `workflowRuns`, `workflowRun`, `workflowRunEvents`, `runWorkflow`, `cancelWorkflowRun`,
    `resumeWorkflowRun`, `streamWorkflowRun` - same signatures and payloads);
    `harnessErrorMessage` at `src/harness-ui/api/errors.ts:52`.
  - Story utilities: `darkModeTemplate` at `src/stories/utils/dark-mode.ts:1`, `getStoryMeta` at
    `src/stories/utils/story-meta.ts:34`, `createHarnessStoryApi`/`harnessStoryProviders` at
    `src/stories/utils/harness-story-data.ts`.
  - Theme-contract authority: `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme shape,
    `theme-example.md` for structure only) and `decaf-angular-testing` (slot proof through the
    DOM, pattern at the session-activities spec `:64`).
  - Palette and dark rules: `workdocs/ai/skills/decaf-angular-styling/SKILL.md` (class-based dark,
    `dark:` counterparts, muted-text pairing `text-gray-500 dark:text-gray-400`, `dcf-` hook
    prefix, no new colour, global reduced motion, text-field focus pattern). The palette scales
    (`primary-*`, `success-*`, `warning-*`, `error-*` 25-950, `gray-*`) live in
    `src/tailwind.theme.css`.
  - i18n (already present in both `src/lib/i18n/data/en.json` and `pt.json`, same key set, do not
    touch): the 62 `harness.workflow.*` keys of the plan's criterion 6.
  - Entry README statement to update additively: `src/harness-ui/README.md:11-21` (sibling slices
    may have added their own lines - keep them).
  - The contract stays local: the canvas keeps its native `input`, `select`, `button`, `table`,
    `ol`/`li` markup, its own `theme.ts` and its own `.scss` host block; no `src/lib`-relative
    import; the library primitives are not substituted for the native controls.
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository that
  is already up; never start a second one) and walk `Components/Harness/Workflow Canvas` in light
  and dark, plus a 390 px width layout check. Check the API-loaded workflow with its palette, stage
  and inspector; node selection from the stage and the toolbar; block adding from the palette and
  the toolbar; the scrollable stage region; save, publish and both validation results; a recorded
  run and a started run with statuses, costs, logs and the human gate; the loading, error and empty
  states. Confirm the `Dark mode` story renders dark with the in-canvas toggle. Record the result
  as prose in `REPORT.md` (no screenshots, per `POLICY.md`, 2026-12-16). A state that cannot be
  reached is reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/harness-workflow-canvas*.spec.ts' --include='**/workflow/i18n.spec.ts'`;
  `npm run test:app`; `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/check-harness-workflow-canvas-contract.mjs [--contract]`;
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
   before composing generic primitives. The canvas keeps its native `input`, `select`, `button`,
   `table`, `ol`/`li` markup; no library primitive replaces them, and no new host method, primitive,
   wrapper or global stylesheet is added when the analog or the kit has one. The look lives in the
   component `theme.ts` and the `.scss` host block.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live in
   `theme.ts` and the template. Dark variants included. Palette only: no off-palette hex, no
   `color-mix` literal, no `--dcf-alias-*` fallback, no Canvas/Highlight keyword, no new colour;
   white text is `text-white`. All project-authored hook class names carry the `dcf-` prefix and
   the component name (`dcf-harness-workflow-canvas__*`); Tailwind utilities are exempt.
6. **Labels never wrap** on pills and buttons; at narrow widths change the layout (stack), not the
   label. The stage keeps its scrollable region with the sticky hint, the run panel keeps its
   table and log column, and the inspector keeps its `min-width: 14rem` (rows 78-79).
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; the stage keeps
   its labelled `role="region"` with `tabindex="0"` and Enter/Space activation on nodes, the run
   panel keeps its table semantics, the live indicator keeps `role="status"`, the error paragraph
   `role="alert"`, the gate `role="group"`, the nodes `aria-pressed`, the page `aria-busy`, the
   translated `aria-label` bindings, and every control keeps a visible focus ring and at least
   24x24 CSS px; contrast stays at least 4.5:1 in light and dark.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through the
   theme slots. The run start, save, publish, validate and cancel buttons must look and behave
   disabled in their disabled states.
9. **States and feedback.** Loading, error, empty (no workflows), idle, starting, live streaming,
   awaiting human gate, succeeded, failed, blocked and cancelled; validation valid and invalid with
   its issue list; the mix badge states; the selected/held node states. Message copy is
   library-owned through the listed `harness.workflow.*` keys.
10. **Localization.** Every changed string keeps its key; no new key, no invented copy, no raw enum
    on screen beyond the existing status/kind data labels.
11. **No reflex decoration:** no tracked-out caps eyebrow, no trailing arrow beyond the existing
    stage gate marker, no numbering on non-sequences, no gradient wash. This is a working editor;
    the stage and the run detail are the identity.
12. **Scope.** Edit only where the task names. The selector, the signals/computeds/methods, the API
    calls, the localStorage key, the 30 existing static testids, the 7 dynamic testid expressions
    and the 62 i18n keys stay as they are; the only additions are the `IDecafComponent` surface,
    the theme slots and the 12 additive testid hooks of criterion 6.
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
    the Storybook dev server: the stage selects a node by click and Enter, the human gate resumes
    and the run detail reaches succeeded in both palettes"). No screenshots are produced, stored or
    indexed (`POLICY.md`, 2026-12-16). If the app cannot be run, stop short of claiming done: report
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
hard-coded value, `color-mix`, a `--dcf-alias-*` fallback or a Canvas/Highlight keyword, a missing
state, a missing locale key, a wrapped label, an inaccessible name, lost focus, a test that mocks
instead of rendering, a claim of visual correctness with no stated visual check, a data-testid,
role or aria attribute dropped, a signal, computed, public method or private method renamed, a
`HarnessUiApi` payload changed, any leftover `.harness-workflow__*` selector, any component class
rule left in the `.scss`, a local keyframes or media query, and any translated copy invented for
the existing keys.
