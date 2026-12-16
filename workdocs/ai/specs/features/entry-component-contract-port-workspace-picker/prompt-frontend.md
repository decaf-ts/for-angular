# Frontend task prompt (complement) — entry component contract port, harness-ui slice (workspace picker)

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
  `text-gray-500 dark:text-gray-400` at `:61`, `:70`, `:84-87`). Template root binding:
  `src/harness-ui/chat/session-activities/harness-session-activities.component.html:4`
  (`[class]="elementClass()"`). Host stylesheet: `harness-session-activities.component.scss` (`:host
  { display: block; }` only). Theme-slot proof helper:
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
- **FACTS — picker (`src/harness-ui/projects/harness-workspace-picker.component.ts`, 213 lines):**
  - Inline template to replace: `:30-84` (55 lines); inline styles: `:85-132` (48 lines, `:host`
    first); `host: { class: 'harness-workspace-picker' }` metadata at `:29`; selector `:18`;
    `OnPush` already at `:20`; class `:134`; the component imports `DcfTranslatePipe` from
    `@decaf-ts/for-angular` at `:3` and `WorkspaceView` from `../api/types` at `:4` (becomes
    `../../api/types` after the move).
  - Styles to rebuild as palette utilities: `.harness-workspace-picker` layout `:90-95`
    (flex column, `gap: 0.35rem`, `min-width: 0`), shared input/select rule `:96-106`
    (`--dcf-alias-border-default` + `color-mix` at `:101`, `--dcf-alias-radius-md`,
    `--dcf-alias-surface-canvas` + `Canvas` at `:103`), focus-visible `:107-111`
    (`--dcf-alias-border-focus` + `Highlight` at `:109`), hint `:112-116`
    (`--dcf-alias-text-tertiary` + `color-mix` at `:115`), warn hint `:117-119`
    (`--dcf-alias-state-warning` at `:118`), local `.sr-only` `:120-130`.
  - White standalone markup to keep as hooks (not a `<form>` exists in this component):
    root `div` `:31` with `[attr.data-testid]="testIdPrefix()"`; label + sr-only search label
    `:32-47`; search input `:36-46` with testid `:40`; select `:49-67` with testid `:52`,
    `aria-label` `:55`, `aria-invalid` `:56`, `aria-describedby` `:57`; invalid hint `:69-77` with
    testid `:74` and `role="status"` `:73`; no-registered hint `:78-82` with `role="status"` `:79`.
  - Public surface to preserve: inputs `workspaces` `:136` (default `[]`), `controlId` `:138`
    (default `'workspace-picker'`), `testIdPrefix` `:140` (default `'workspace-picker'`); no
    outputs; signals `value` `:142`, `disabled` `:143`, `search` `:144`; `onTouchedFn` `:147`;
    `options` computed `:149-178` (search over `title`/`path`/`workspaceId`, current selection kept,
    unknown id synthesized); `isUnknown` computed `:180-184`; `writeValue` `:186`,
    `registerOnChange` `:190`, `registerOnTouched` `:194`, `setDisabledState` `:198`, `onSearch`
    `:202`, `onSelect` `:206`.
  - Spec to update: `harness-workspace-picker.component.spec.ts` (10 tests; imports the component
    through the entry barrel at `:5`; `createTranslateStub`, `expectNoAxeViolations`, `harnessRoot`,
    `normalizeText` and `workspaceView` come from `../testing/harness-ui-testing` at `:6-12`, which
    becomes `../../testing/harness-ui-testing`; the axe test is at `:172-178`). Add the
    theme-contract test (every slot through the DOM from the theme constant) and the dark-mode test
    with an `NgxMediaService` stub (`mediaProvider()` pattern at
    `src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts:75-91`).
  - Story to keep current: `src/stories/harness-ui/harness-workspace-picker.stories.ts` (module
    JSDoc `:9-14`; meta `:35-48` with `getStoryMeta` at `:38` and the `DcfThemeToggleButtonComponent`
    in-canvas toggle; seven exports Default `:63`, Empty `:65`, Selected `:70`, Unknown `:75`,
    Disabled `:80`, Long content `:85`, Dark mode `:90-108` using `darkModeTemplate` at `:103`); its
    3-test story spec `harness-workspace-picker.stories.spec.ts` asserts the meta, default args and
    per-story args (`:18`, `:30`, `:38`) and imports through the entry barrel.
  - Export path (changes): `src/harness-ui/public-api.ts:257`.
  - Importers (change): `src/harness-ui/projects/harness-project-settings.component.ts:17` (the
    consumer tag renders at `:148-153` with `controlId="settings-workspace"` and
    `testIdPrefix="settings-workspace-picker"`) and
    `src/harness-ui/projects/harness-projects-page.component.ts:19` (renders at `:507-512` with
    `testIdPrefix="project-workspace-picker"`). The project settings spec queries
    `settings-workspace-picker-search` at `harness-project-settings.component.spec.ts:302`; keep
    that hook working.
- **FACTS — shared:**
  - Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`: `className`,
    `elementClass`, `uid`, `locale`, `refreshing`, `enableDarkMode`); media service:
    `src/lib/services/media/media.service.ts:39` (`NgxMediaService`, `providedIn: 'root'`;
    `isDarkModeSignal`, `toggleClass`); palette class constant:
    `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS: 'dcf-palette-dark'`).
  - Theme-contract authority: `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme shape,
    `theme-example.md` for structure only) and `decaf-angular-testing` (slot proof through the DOM,
    pattern at the session-activities spec `:64`).
  - Palette and dark rules: `workdocs/ai/skills/decaf-angular-styling/SKILL.md` (class-based dark,
    `dark:` counterparts, muted-text pairing `text-gray-500 dark:text-gray-400`, `dcf-` hook
    prefix, no new colour). The palette scales live in `src/tailwind.theme.css`.
  - i18n (already present, do not touch): `src/lib/i18n/data/en.json` resolves
    `harness.projects.workspace.search` = `Search workspaces`, `.none` = `No workspace`, `.unknown`
    = `Unknown workspace "{id}" (not registered)`, `.noneRegistered` = `No workspaces are
    registered yet.` and `harness.projects.field.workspace` = `Workspace`; `pt.json` carries the
    same key set.
  - Entry README statement to update additively: `src/harness-ui/README.md:11-18` (currently names
    rows 1-8; sibling slices may have added their own lines - keep them).
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository that
  is already up; never start a second one) and walk `Components/Harness/Workspace Picker` in light
  and dark, plus a 390 px width layout check; walk the default list, the empty registry hint, a
  selected workspace, the unknown stored id with its invalid option and status hint, the disabled
  control and the long-name layout; confirm the `Dark mode` story renders dark with the in-canvas
  toggle. Record the result as prose in `REPORT.md` (no screenshots, per `POLICY.md`, 2026-12-16).
  A state that cannot be reached is reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/harness-workspace-picker*.spec.ts' --include='**/harness-project-settings*.spec.ts' --include='**/harness-projects-page*.spec.ts'`;
  `npm run test:app`; `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-workspace-picker/check-workspace-picker-contract.mjs [--contract]`;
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
4. **Kit first.** Search the kit's barrel and exports by use-case name before composing generic
   primitives. This picker keeps its native `input`, `select`, `option` and label-wrapped controls;
   no library primitive replaces them, and no new host method, primitive, wrapper or stylesheet is
   added when the analog or the kit has one.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live in
   `theme.ts` and the template. Dark variants included. Palette only: no off-palette hex, no
   `color-mix` literal, no new colour. All project-authored hook class names carry the `dcf-`
   prefix; Tailwind utilities are exempt.
6. **Labels never wrap** on pills and buttons; at narrow widths change the layout (stack), not the
   label. The picker stacks its search box above the select by construction; keep that at 390 px.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; the search input
   keeps its `sr-only` label, the select keeps `aria-label`, an unknown stored id keeps
   `aria-invalid` + `aria-describedby` + the `role="status"` hint, the no-registered hint keeps
   `role="status"`, every control keeps a visible focus ring and at least 24x24 CSS px, and contrast
   stays at least 4.5:1 in light and dark.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical. A disabled form control must look and behave disabled.
9. **States and feedback.** Keep the empty option, the per-workspace options, the search filter
   keeping the current selection, the explicit invalid option plus hint for an unknown stored id,
   and the no-registered hint. Message copy is library-owned through the
   `harness.projects.workspace.*` and `harness.projects.field.workspace` keys; no raw id or status
   beyond the `{id}` interpolation of the existing unknown message.
10. **Localization.** Every changed string keeps its key; no new key, no invented copy.
11. **No reflex decoration:** no tracked-out caps eyebrow, middle-dot meta string, trailing arrow on
    links, numbering on non-sequences, gradient wash. This is a form control; the input and select
    are the identity.
12. **Scope.** Edit only where the task names. The selector, inputs and defaults, the signals, the
    computeds, the CVA members, the testids, the emitted values and their timing stay as they are;
    the only additions are the `IDecafComponent` surface and the theme slots.
13. **Tests and docs travel with the change.** Component tests follow the repository's test skill:
    render for real, never mock the framework's hooks, a test changes only with the claim it
    proves. Update the component README and story where the repository keeps them; doc comments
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
    the Storybook dev server: the picker renders in light and dark; the unknown-id hint and the
    disabled control are reachable"). No screenshots are produced, stored or indexed (`POLICY.md`,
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
with no stated visual check, a data-testid, `aria-invalid`, `aria-describedby` or `role="status"`
dropped, a CVA member renamed, and any consumer form wiring changed.
