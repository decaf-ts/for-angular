# Frontend task prompt (complement) — chat skill row + chat message

Appended to the implementer prompt of
`entry-component-contract-port-chat-skill-row-message`. The slots are filled by the planner from
code opened in this run.

## Slots

- **ANALOG**: `src/agent/components/chat-code-block/theme.ts:1` (module/interface/const JSDoc, palette utilities with `dark:` pairs, stable `dcf-` hooks) and `src/agent/components/chat-code-block/chat-code-block.component.spec.ts:82` (the `expectSlotRendered` helper that finds an element carrying the full slot class list and asserts every token). Binding. Second reference of the same program: the archived plan/checks of `entry-component-contract-port-chat-structured-object-reference-text` under `workdocs/ai/specs/.history/`.
- **SKILLS**: `workdocs/ai/skills/decaf-angular-component/SKILL.md`, `workdocs/ai/skills/decaf-angular-styling/SKILL.md`, `workdocs/ai/skills/decaf-angular-storybook/SKILL.md`, `workdocs/ai/skills/decaf-angular-testing/SKILL.md`, then `saaskit/utils/ai/skills/angular/SKILL.md`, `saaskit/utils/ai/skills/typescript/SKILL.md`, `saaskit/utils/ai/skills/frontend-design/SKILL.md`.
- **FACTS** (verified in this run):
  - `src/agent/components/chat-skill-row/theme.ts:1` declares only `root` (`IChatSkillRowTheme`, `chatSkillRowTheme`) with no JSDoc; line 8 is the bare `dcf-chat-skill-row` hook.
  - `src/agent/components/chat-skill-row/chat-skill-row.component.scss:7` `#2f9e9e` (root left border), `:15` `#d9534f` (error state), `:19` `#3c9a5f` (ok state), `:42` `#2f9e9e` (focus outline), `:85` `#d9534f` (error text), `:92` `rgba(0, 0, 0, 0.02)` (instructions fallback); the rest of the 108-line sheet is `--gx-*` hooks.
  - `src/agent/components/chat-skill-row/chat-skill-row.component.html:7,17,21,27,33,49,58,67,76` bind literal `dcf-chat-skill-row__*` classes; the `section` binds `elementClass()` and `data-state`.
  - `src/agent/components/chat-skill-row/chat-skill-row.component.ts:44` `@Dynamic()`, `:46` selector, `:47-48` `templateUrl`/`styleUrl`, `:51` OnPush, `:53` `implements IDecafComponent`, `:69` `elementClass`, `:79-89` inputs (`name`, `status`, `toolInput`, `toolOutput`, `error`, `open`), `:93` `toggle`, and `view`/`expanded`/`running`/`statusIcon`/`contentId`/`setExpanded`/`onTrigger` below.
  - `src/agent/components/chat-message/theme.ts:1` interface with no JSDoc, `:35` the constant, `:58` and `:63` the `amber-*` chips, `:41,42,43,51,59` arbitrary font sizes (`text-[0.68rem]`, `text-[0.66rem]`, `text-[0.65rem]`).
  - `src/agent/components/chat-message/chat-message.component.scss:193` `#0f172a`, `:194` `#e2e8f0`, `:222` `#92400e`, `:233` the caret `@keyframes`, `:243` its reduced-motion media query; the rest is `--gx-*` hooks.
  - `src/agent/components/chat-message/chat-message.component.html` binds 27 literal `dcf-chat-message__*` class strings; only `theme.toolSummary` is already bound.
  - `src/agent/components/chat-message/chat-message.component.ts:44` `@Dynamic()`, `:46` selector, `:47-48` `templateUrl`/`styleUrl`, `:61` OnPush, `:63` `implements IDecafComponent`, `:104` `elementClass`, 17 inputs and the helper methods listed in plan AC 10.
  - `src/agent/components/chat-message/chat-message.component.spec.ts:369-405` is the partial walk (first class of each slot + `Object.values(state)` truthiness) to replace; the file has 25 tests green at the base.
  - `src/agent/components/chat-message/README.md:5,16,33` = Usage, Inputs, Structured parts; the contract sections are missing.
  - Consumers: `src/agent/components/agent-chat/agent-chat.component.spec.ts:380,382,384,398` selects `.dcf-chat-message__text`, `.dcf-chat-message__action-chip` and `.dcf-chat-message__attachment`; keep those hooks in the theme strings.
  - Palette: `src/tailwind.theme.css:28-91` defines `primary`, `secondary-light`, `success`, `warning`, `error` scales and neutrals; it defines no `amber-*` family. `src/assets/core.css` carries `text-amber-200`/`text-amber-900` but not `bg-amber-50`, `border-amber-300`, `dark:bg-amber-950`, `dark:text-amber-100` or `dark:border-amber-800`, so the chips lose their tinted surface in consumers today.
  - Stories: `src/stories/agent/chat-skill-row.stories.ts:26` title `Libraries/Agent/Chat Skill Row`, `:111-112` `DarkMode`/`Dark mode`; `src/stories/agent/chat-message.stories.ts:39` title `Libraries/Agent/Message`, `:93-94` `DarkMode`/`Dark mode`. Both stay untouched.
- **BROWSER**: `not opened` — `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` (2026-12-16) forbids before/after screenshots for this program; a visual check may be noted as prose in `REPORT.md`. If you check the Storybook dev server, reuse a running one and start nothing else; do not produce a PNG.
- **GATES**: unit (`npm run test:fast -- --include='**/chat-skill-row.component.spec.ts' --include='**/chat-message.component.spec.ts' --include='**/chat-skill-row.stories.spec.ts' --include='**/chat-message.stories.spec.ts' --include='**/agent-chat.component.spec.ts'`), both `npx tsc` gates, `rtk proxy npm run lint`, the contract gate (default and `--contract`), the roadmap gate and `npm run check:lib-css` (regenerate with `npm run build:lib-css` only when stale). Heavy ones forbidden: full suite, `test:app`, `storybook:build`, `build:lib`, Playwright, a new dev server.

## Prompt

### Frontend rules (mandatory)

1. **Read first.** The repository `AGENTS.md` and the files it imports (project instructions), then the known pitfalls in ai-memory (`memory_query` with the area terms, `path_prefix: "gotchas/"`, then `_rules/`; read the top hits and check them against the code), then each skill in SKILLS by path (when the Skill tool answers "Unknown skill", read its `SKILL.md`). `frontend-design` serves craft only: repository skills, the analog and the existing kit win over any aesthetic preference.
2. **Reference Map before the first edit**, printed in your report: target, analog, kit primitives used, styles and tokens inherited, repository rules applied, gaps. Every line is a `file:line` of a file you opened in this run.
3. **Copy the analog.** ANALOG is the source: mirror its structure, primitives, props, spacing and class conventions. Do not choose between sibling patterns. What the analog does not cover is a `DECISION FLAGGED FOR REVIEW`, never a silent choice.
4. **Kit first.** Search the kit's barrel and exports by use-case name (confirm, risk, empty state, status) before composing generic primitives. Compose the ready sibling component through its props: no inline stand-in, no new host method, no new primitive, wrapper or stylesheet when the kit or the analog has one. A kit component you need that does not exist: stop and report.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live where the repository keeps them (theme file, CSS module); dark variants included. The palette is `src/tailwind.theme.css`; no off-palette hex, functional colour literal or `--gx-*` hook in these components.
6. **Labels never wrap** on tabs, segments and buttons; at narrow widths change the layout (stack), not the label.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; accessible names unique per row (include the item name); an icon-only button has a translated `aria-label` and a visible tooltip; visible focus, and focus lands on a sensible control after an action removes or changes the focused one; contrast at least 4.5:1, dimmed states included; targets at least 24x24 CSS px; full keyboard operation; `prefers-reduced-motion` respected.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through shared styling where practical.
9. **States and feedback.** Loading, empty, error and success for every data-driven view; destructive actions confirm; forms validate inline, message tied to the field. Copy is for the end user: a button names its action, an error says what happened and how to fix it.
10. **Localization.** Every new or changed string in every locale catalogue the repository ships; no raw enum or status value on screen, and an unknown value falls back safely. (No key changes here: both components keep their current keys.)
11. **No reflex decoration:** no tracked-out caps eyebrow, middle-dot meta string, trailing arrow on links, numbering on non-sequences, gradient wash, identical cards with one radius and one grey shadow.
12. **Scope.** Edit only where the task names. Public API, events and timing stay as they are unless the task says otherwise.
13. **Tests and docs travel with the change.** Component tests follow the repository's test skill: render for real, never mock the framework's hooks, a test changes only with the claim it proves. Update the component README and story where the repository keeps them; doc comments follow the common rule on code documentation.
14. **Gates.** Run only GATES, in the foreground, one at a time, and report each duration. Run them only when the implementation is finished, not during the work. When a gate fails, fix the cause and run it again, repeating until it passes; a gate that cannot be made to pass is reported as failing with its output, never skipped or weakened. The package manager comes from the lockfile, never assumed. The full suite, heavy builds and the owner's dev server are not yours to run unless GATES lists them.
15. **Visual verification, per BROWSER.** For this program `POLICY.md` (2026-12-16) supersedes the screenshot half of this rule: no BEFORE/AFTER PNG is produced, stored or indexed. The mechanical contract gate, the deterministic specs and the recorded gates are the evidence; an optional Storybook dev-server check is prose in `REPORT.md` only. Typecheck and tests passing is not visual verification, and neither is a claim of visual correctness.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states, accessibility), each `verified` or `not checked`; `not visually verified - POLICY 2026-12-16 (no screenshots); optional Storybook prose check: <states or "none">`; kit findings worth a ticket; flagged decisions.

### Reviewer focus (when this prompt goes to the reviewer)

Check the diff against ANALOG and the rules above, not against taste: a kit primitive bypassed, a hard-coded value, a missing state, a missing locale, a wrapped label, an inaccessible name, lost focus, a test that mocks instead of rendering, a claim of visual correctness with no evidence, a changed screen with no recorded check. Screenshots are not required and not accepted as this program's evidence.
