# Frontend task prompt (complement) — entry component contract port, terminal slice (approval and question)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **TARGET:** `src/terminal/components/terminal-approval/` (`terminal-approval.component.ts:23-111`
  selector, template pair, class and public members; `.html:1-113`; `.scss:1-213`) and
  `src/terminal/components/terminal-question/` (`terminal-question.component.ts:25-172`,
  `.html:1-119`, `.scss:1-238`). The look moves from `terminal-approval.component.scss` and
  `terminal-question.component.scss` into two new `theme.ts` files; the rendered copy, DOM
  structure, roles and translated keys stay as they are.
- **ANALOG (validated, no screen capture):** `src/files/components/at-file-dock/` —
  `theme.ts:23-47` (`as const satisfies` interface + constant, hook classes riding inside the slot
  strings, `dark:` pairs in the same string), `at-file-dock.component.ts:36-93` (`@Dynamic()` 36,
  `templateUrl` 39, `styleUrl` 40, `implements IDecafComponent` 44, `theme` 46, host/media injects
  47-48, `className` 57, `uid` 59, `locale` 61, `refreshing` 63, `enableDarkMode` 65,
  `elementClass` 79, media effect 82-86), `at-file-dock.component.spec.ts:26-34`
  (`expectSlotRendered`), `:115-159` (theme walk and dark test), `at-file-dock.component.scss:1-3`
  (`:host` only), `README.md` (What it is / Consumer API / DOM and selector contract / Behavior
  contracts / Gotchas / Testing), `src/stories/files/at-file-dock.stories.ts:16-78` (`fn()` spies,
  `getStoryMeta`, `enterDarkMode()`, `darkModeTemplate`) and `at-file-dock.stories.spec.ts`
  (three-test story contract). Binding for structure and conventions; the visual delta is none —
  the current spacing, borders and semantic colours are re-expressed as palette utilities.
- **KIT / PRIMITIVES:** no new component is composed. Both components render plain HTML
  (`section`/`dl`/`button`, `form`/`fieldset`/`legend`/`input`) and import only
  `AgentTranslateFallbackPipe` (`src/agent/i18n/agent-translate-fallback.pipe.ts:24-36`; the pipe
  renders the English fallback when the key is absent, which is every `agent.terminal.*` key
  today). The contract interfaces are `IDecafComponent`
  (`workdocs/ai/skills/decaf-angular-component/SKILL.md:43`), the `NgxMediaService` dark effect
  pattern (`decaf-angular-component/SKILL.md:44`) and the closing dark story helper
  (`src/stories/utils/dark-mode.ts:26-60` for `darkModeTemplate`, `:67-73` for `enterDarkMode`).
- **TOKENS:** Tailwind 4 palette only, exactly as `decaf-angular-styling/SKILL.md` defines: surface
  `bg-white dark:bg-white/[0.03]`, border `border-gray-200 dark:border-gray-700`, text
  `text-gray-900 dark:text-white`, muted `text-gray-500 dark:text-gray-400`
  (`decaf-angular-styling/SKILL.md:65-79`), semantic warning/success/error bases with a lighter dark
  step and no override of `--dcf-color-*` (`:71-73`), the error scale spelled `error-*` (`:138`),
  and reduced motion handled by the global guard (`:85-88`). Buttons, radios and checkboxes keep
  their outline focus indicator; the text/password inputs use the single text-field focus pattern
  (`:90-101`). No hex, no `rgba(`/`hsl(`, no `color-mix`, no `--dsw-*`/`--ds-*`/`--dcf-alias-*`/
  `--gx-*` token. One semantic base per colour for both palettes.
- **FACTS:** Class strings are `theme.ts`-owned, never spread into templates ad hoc
  (`decaf-angular-component/SKILL.md:41`); every legacy `terminal-*__*` hook stays inside its slot
  string and no new BEM hook is added (`decaf-angular-styling/SKILL.md:25`); theme proof walks every
  slot through the DOM (`decaf-angular-testing/SKILL.md:62`); question ids, radio names and label
  `for` derive from `uid()` with no static repeatable id and no dangling association
  (`decaf-angular-component/SKILL.md:136`, `decaf-angular-testing/SKILL.md:70`); the closing
  `Dark mode` story uses `enterDarkMode()` and `darkModeTemplate`, never a hand-rolled decorator
  (`decaf-angular-storybook/SKILL.md:61-65`, `:175-177`); every output is wired with `fn()`
  (`decaf-angular-storybook/SKILL.md:37`); `styleUrl` is singular and there is no host class
  metadata (`decaf-angular-component/SKILL.md:51`); no `ChangeDetectionStrategy` is added
  (`POLICY.md`, 2026-12-16).
- **BROWSER:** no capture; verify in a running Storybook dev server (`npm run storybook`, reuse one
  that is already up, never a second server) — `Libraries/Terminal/Approval` and
  `Libraries/Terminal/Question` in light and dark, including the approval disabled state, the
  question invalid state and the secret input. Per `POLICY.md` (2026-12-16) the check is prose in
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
3. **Copy the analog.** ANALOG is the source: mirror its structure, primitives, props, spacing and
   class conventions. Do not choose between sibling patterns. What the analog does not cover is a
   `DECISION FLAGGED FOR REVIEW`, never a silent choice.
4. **Kit first.** No new stand-in, host method, primitive, wrapper or stylesheet when the kit or the
   analog has one. A kit component you need that does not exist: stop and report.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live where
   the repository keeps them (the component `theme.ts`); dark variants included in the same string.
6. **Labels never wrap** on buttons and options; at narrow widths change the layout (stack), not the
   label. The approval details row stacks at 480px (`max-[480px]:grid-cols-1`), the approval buttons
   and question actions wrap.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; the approval's
   `role="group"` with its translated name, the Escape handler, the `tabindex="0"` arguments block,
   the question form's fieldset/legend structure, every label association, the `role="alert"` error
   and the password/autocomplete branches are existing behaviour: do not remove or rewire them.
   Visible focus on every control; targets at least 24x24 CSS px; full keyboard operation.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through the
   button slots.
9. **States and feedback.** Keep the approval disabled state (all three buttons and Escape
   ignored), the question invalid state (error paragraph, submit still available after a new
   selection), the empty lists and the secret input; do not invent a new state.
10. **Localization.** Every user-visible string keeps its `agent.terminal.approval.*` or
    `agent.terminal.question.*` key through `AgentTranslateFallbackPipe` with its current English
    fallback; this change adds no string and no catalog key. Static story headings are story
    content, not app copy.
11. **No reflex decoration.**
12. **Scope.** Edit only where the task names. Public API, events and timing stay as they are.
13. **Tests and docs travel with the change.** Component tests follow `decaf-angular-testing`:
    render for real, never mock the framework's hooks, a test changes only with the claim it proves.
    The two READMEs, the theme JSDoc and the story `@summary` ship in the same change; doc comments
    follow the common rule on code documentation.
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
