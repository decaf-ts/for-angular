# Frontend task prompt (complement) — entry component contract port, code editor and math input

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **TARGET:** `src/code-editor/components/code-editor/` — `code-editor.component.ts:70-118`
  (`loadCodeMirror`, the `contrastSafeTokens` hex map at `:82-85` and the derived highlight style at
  `:87-90`), `:130` (stale palette JSDoc), `:363-368` (`themeExtensions`, One Dark unconditional);
  `theme.ts:15-52` (`CodeEditorMode` 15, `ICodeEditorTheme` 29, `codeEditorTheme` 45);
  `code-editor.component.html:1-24`; the 34-test spec (`:387`, `:402` One Dark tests);
  `README.md:45,63-65,111`; entry `README.md:47-49,89`; story
  `src/stories/code-editor/code-editor.stories.ts:1-83`. And
  `src/math/components/math-input/` — `math-input.component.scss:1-80` (hex at 16, 19, 25, 30, 32,
  33, 38, 43, 67, 72, 73, 78; rgb dark placeholder; `:host(.dcf-palette-dark)` block 62-79);
  `math-input.component.ts:76` (`extends DcfInputFieldComponent`), `:85` (`size` default),
  `:94` (`theme` getter), `:166` (`elementClass`); `theme.ts:17-51` (`IMathInputTheme` 17,
  `IMathfieldElementLike` 28, `mathInputTheme` 46); `math-input.component.html:1-36`; the 13-test
  spec; `README.md:35,47-49,55,64-68`; entry `src/math/README.md`; story
  `src/stories/math/math-input.stories.ts:1-68`. The rendered copy, DOM structure, aria attributes
  and translated keys stay as they are.
- **ANALOG (validated, no screen capture):** `src/files/components/at-file-dock/` —
  `theme.ts:1-48` (`as const satisfies` interface + constant, hook classes riding inside the slot
  strings, `dark:` pairs in the same string), `at-file-dock.component.ts:36-98` (contract wiring),
  `at-file-dock.component.spec.ts:10-34` (`expectSlotRendered`), `:115-175` (theme walk, dark test),
  `src/stories/files/at-file-dock.stories.ts:24-78` (`fn()` spies, `getStoryMeta`, `Default` play,
  `enterDarkMode()`), `at-file-dock.stories.spec.ts:1-40` (three-test story contract); and
  `src/terminal/components/terminal-surface/` as the lane-shaped delivery of the same program.
  Palette precedent for syntax tokens:
  `workdocs/ai/specs/.history/entry-component-contract-port-chat-code-block-conversation/plan.md:213`
  (comment gray-400, string success-300, number warning-300, keyword primary-300 on a permanent
  dark surface). Binding for structure and conventions; the visual delta is the palette mapping
  itself, not a redesign.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/spec-lean/SKILL.md`;
  global `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`.
- **KIT / PRIMITIVES:** no new component is composed. The editor renders one mount `<div>` plus the
  native textarea fallback (`code-editor.component.html:1-24`) and styles CodeMirror-generated DOM
  under the `dcf-code-editor-host` hook with `ViewEncapsulation.None`
  (`code-editor.component.scss:1-20`). The math input renders `ngx-decaf-label` plus
  `<math-field>` and a hint paragraph (`math-input.component.html:1-36`) and composes
  `inputFieldTheme` with `mathInputTheme` in its `theme` getter (`math-input.component.ts:94`).
  Contract interfaces: `IDecafComponent` (`src/lib/shared/interfaces.ts:194-230`), the
  `NgxMediaService` dark effect (`src/lib/services/media/media.service.ts:98,812`) and the closing
  dark story helpers (`src/stories/utils/dark-mode.ts:26` `darkModeTemplate`, `:67`
  `enterDarkMode`).
- **TOKENS:** Tailwind 4 palette only. Code editor syntax classes: `text-primary-300`,
  `text-error-300`, `text-gray-400` — step-300 utilities are the light steps meant for dark
  surfaces and keep the hue families of the replaced hexes (`violet`, `coral`, `stone`); the class
  strings live in `theme.ts`, and `src/tailwind.css:9-11` scans `src/**/*.{html,ts}` so the build
  generates them. Math SCSS: runtime tokens only —
  `var(--dcf-color-primary)` (`src/assets/theme/variables.scss:20`, value `#5b2ecc`),
  `var(--color-primary-shade)` (`src/tailwind.theme.css:29`, `#4c25b8`),
  `var(--color-primary-tint)` (`:30`, `#f0eaff`), `var(--dcf-color-gray-5)` and
  `var(--dcf-color-gray-4)` (`src/assets/theme/variables.scss:207-208`), plus the muted pairing
  gray-500 light / gray-400 dark for the dark placeholder. Never `var(--color-primary-300)` in SCSS:
  the numbered scales are `@theme inline` and emit no runtime variables (styling skill gotcha). No
  hex, no `rgb(`/`hsl(`, no `--dsw-*`/`--ds-*`/`--dcf-alias-*`/`--gx-*` token.
- **FACTS:** `@codemirror/theme-one-dark` exports its colours as `color`
  (`node_modules/@codemirror/theme-one-dark/dist/index.d.ts:7-24`; values at `dist/index.js:9-12`),
  so the map is keyed by `themeMod.color.violet/coral/stone` with no hex in our source;
  `TagStyle.class` is the documented external-styling path
  (`node_modules/@codemirror/language/dist/index.d.ts:916-932`; `HighlightStyle` uses
  `style.class || def(...)` at `dist/index.js:1686-1688`), so the mapped spec drops `color` and
  carries `class`; the editor stays statically One Dark (`code-editor.component.ts:363-368`, pinned
  by the spec tests at `:387` and `:402`) and `enableDarkMode` only gates the host
  `dcf-palette-dark` class (`:236-249`); `theme.ts` class strings are the styling home (component
  skill) and `.component.ts` holds logic only; the math SCSS keeps its part selectors
  (`::part(menu-toggle)`, `::part(virtual-keyboard-toggle)`), the `data-size` blocks and
  `--hue: 258`; the dark palette selector is `:host(.dcf-palette-dark)` because the media service
  toggles the class on the host; the closing `Dark mode` story uses `enterDarkMode()` plus
  `darkModeTemplate`, never a hand-rolled decorator — both current stories hand-roll it
  (`code-editor.stories.ts:66-82`, `math-input.stories.ts:52-66`) and must be fixed; every output
  is wired with `fn()` (`at-file-dock.stories.ts:24-27`); `styleUrl` is singular and there is no
  host class metadata; no `ChangeDetectionStrategy` is added to either component (the editor keeps
  its existing `OnPush`; POLICY.md, 2026-12-16).
- **BROWSER:** no capture; verify in a running Storybook dev server (`npm run storybook`, reuse one
  that is already up, never a second server) — `Libraries/Code Editor` (code, formula, syntax error,
  empty, caller classes, custom height, dark) and `Libraries/Math/Math Input` (default, empty,
  disabled, sizes, states, caller classes, dark). Per `POLICY.md` (2026-12-16) the check is prose in
  `REPORT.md`; no screenshot is produced, stored or indexed.
- **GATES:** the four spec files in one `--include` call, `rtk proxy npm run lint`, both
  `tsc --noEmit` gates, both contract-gate modes, the parent roadmap gate and
  `npm run storybook:build` (commands in `checks.md`). Not yours to run: the full suite,
  `npm run build:lib`, `build:prod`, Playwright, and any second dev server.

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
3. **Copy the analog.** ANALOG is the source: mirror its structure, primitives, props and class
   conventions. What the analog does not cover is a `DECISION FLAGGED FOR REVIEW`, never a silent
   choice.
4. **Kit first.** No new stand-in, host method, primitive, wrapper or stylesheet when the kit or the
   analog has one. A kit component you need that does not exist: stop and report.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; class strings live
   where the repository keeps them (the component `theme.ts`); dark variants included in the same
   string. In the math SCSS the token is the value.
6. **Labels never wrap** on buttons; the editor and the math field are single controls, not rows.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Keep the editor's translated
   `component.code_editor.aria_label`, the math field's translated `component.math_input.field`,
   `aria-invalid`/`aria-describedby` and the label association; keep the focus indicators the
   styling skill pins for text-like fields.
8. **Cursor.** `pointer`/`not-allowed` come from the surrounding kit; the editor and field carry
   `text` cursors from CodeMirror/MathLive. Do not add a hand-rolled cursor class.
9. **States and feedback.** Keep the editor's formula/code modes, the syntax-error state and the
   native fallback; keep the math field's disabled/readonly, error and success states. Do not
   invent a new state.
10. **Localization.** No user-visible string is added; existing keys stay.
11. **No reflex decoration.**
12. **Scope.** Edit only where the task names. Public API, events and timing stay as they are; the
    One Dark surface is corrected in documentation, not reimplemented.
13. **Tests and docs travel with the change.** Component tests follow `decaf-angular-testing`:
    render for real, assert through the DOM, never `toBeDefined` on a signal, keep the existing
    tests; the READMEs, the theme JSDoc and the story `@summary` ship in the same change; doc
    comments follow the common rule on code documentation.
14. **Gates.** Run only GATES, in the foreground, one at a time, and report each duration. Run them
    only when the implementation is finished, not during the work. When a gate fails, fix the cause
    and run it again, repeating until it passes; a gate that cannot be made to pass is reported as
    failing with its output, never skipped or weakened. The package manager comes from the lockfile,
    never assumed.
15. **Visual verification.** Per `POLICY.md` (2026-12-16), no BEFORE/AFTER screenshots are produced
    for this program; the Storybook visit above is recorded as prose. Typecheck and tests passing is
    not visual verification, and neither is claimed here.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; visual verification `prose - Storybook dev server,
light and dark (POLICY.md, no screenshot)`; kit findings worth a ticket; flagged decisions.

### Reviewer focus (when this prompt goes to the reviewer)

Check the diff against ANALOG and the rules above, not against taste: a kit primitive bypassed, a
hard-coded value, a missing state, a missing locale, an inaccessible name, lost focus, a test that
mocks instead of rendering, a palette proof that reads the constant without the rendered token span,
a claim of visual correctness with no verification record, and a component that gained classes
outside its `theme.ts`.
