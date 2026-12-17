# Frontend task prompt (complement) — entry component contract port, agent slice (chat structured object + chat reference text)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/agent/components/chat-code-block/theme.ts:1-67` (module JSDoc, interface doc
  block with every `@property`, `@const`/`@type`/`@memberOf` doc block, palette slots with `dark:`
  pairs) and `src/agent/components/chat-conversation/theme.ts:1-57` (theme-only presentation, no
  stylesheet rules); the `expectSlotRendered` helper at
  `src/agent/components/chat-conversation/chat-conversation.component.spec.ts:97-106` (every token
  of the slot class list on one element, each token asserted individually) and its named walk at
  `:329-338`; the delivered event-state pattern for chips is the code-block `tokens` map
  (`chat-code-block/theme.ts:58-66`). Binding for structure and proof; the only intended visual
  delta is palette steps replacing the `--gx-*` graph tokens and their off-palette fallbacks.
- **SKILLS:**
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md` (craft only; the
  repository skills and the existing kit win).
- **FACTS:**
  - Structured object: `chat-structured-object.component.scss:1-221` holds the whole presentation
    on `--gx-*` hooks, with the audited `--gx-teal-fg, #0f766e` fallback at `:45` and
    `rgba(148, 163, 184, 0.08)` at `:188`, `font-family: var(--gx-font-mono, monospace)` at
    `:89`/`:97`/`:197` and the spin `@keyframes` at `:217-221`. `theme.ts:1-72` has no JSDoc and
    already carries palette slots; the partial theme walk is
    `chat-structured-object.component.spec.ts:287-304` (10 slots by first class, `Object.values`
    over `state` for truthiness). The template renders all 23 slots and `theme.state.*` at `:11`,
    `:51`, `:57`, `:72`; `theme.state.ghost` is used by `elementClass` in the component class
    (`chat-structured-object.component.ts:195-198`). `agent-chat.component.spec.ts:602` selects
    `.dcf-chat-structured-object__row`; keep every `dcf-` hook.
  - Reference text: `theme.ts:1-9` declares only `root`, no JSDoc; `chat-reference-text.component.html`
    hardcodes `dcf-chat-reference-text__run` at `:4`, `__chip` at `:7` (with the three
    `chip--file/folder/skill` bindings at `:8-16`) and `__label` at `:27`;
    `chat-reference-text.component.scss:1-49` holds the chip presentation on `--gx-*` with
    `--gx-teal-focus-strong, #2f9e9e` at `:33` and `--gx-accent, #6b5bd2` at `:41-42`; there is no
    spec and no README. The parser `reference-tokens.ts:1-152` (typed by `ReferenceTokenKind`,
    `parseReferenceTokens`, `hasReferenceTokens`, `referenceBasename`) is untouched and is proven by
    the new spec. The consumer binds
    `<ngx-decaf-chat-reference-text [text]="text.text" />` at
    `src/agent/components/chat-message/chat-message.component.html:47`.
  - `src/theme/variables.scss:2` forwards the graph theme, so `--gx-*` resolves in the demo app, but
    `--gx-surface-hover` is defined nowhere (used only at `chat-structured-object.component.scss:188`)
    and the styling skill forbids porting upstream colour tokens; the palette scales live in
    `src/tailwind.theme.css` (`primary-*`, `secondary-light-*`, `success-*`, `warning-*`,
    `error-*`; neutrals are Tailwind `gray-*`/`neutral-*`).
  - Every utility class the plan names is already shipped in `src/assets/core.css` (`animate-spin`,
    `motion-reduce:animate-none`, `border-dashed`, `text-primary-700`, `dark:text-primary-300`,
    `border-success-600`, `dark:border-success-400`, `bg-gray-100`, `dark:bg-gray-800`,
    `max-w-80`, the `dark:` pair of each slot); do not introduce an absent one and do not regenerate
    the asset.
  - The dark-mode pairing rule for a semantic colour is one base for both palettes with a lighter
    step for dark text (ai-memory
    `gotchas/fix-semantic-colour-contrast-with-one-base-for-both-palettes-and.md`).
- **BROWSER:** `optional` - the chip colours and the structured-object accent change value (same
  hue families, palette steps), so a Storybook dev-server check of `Libraries/Agent/Structured
  Object` and `Libraries/Agent/Chat Reference Text` in light and dark may be noted as prose in
  `REPORT.md` (reuse a running server; never a second one; no screenshots, `POLICY.md`
  2026-12-16). Not required: the specs prove the rendered classes.
- **GATES:** `npm run test:fast -- --include='**/chat-structured-object.component.spec.ts' --include='**/chat-reference-text.component.spec.ts' --include='**/chat-structured-object.stories.spec.ts' --include='**/chat-reference-text.stories.spec.ts'`
  (ONE call), `rtk proxy npm run lint`, `npx tsc -p tsconfig.spec.json --noEmit`,
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`, the two contract-gate modes and the parent
  roadmap gate (commands in `checks.md`). Not yours to run: the full suite, `npm run test:app`,
  `npm run build:lib`, `storybook:build`, `build:prod`, `build:lib-css`, Playwright, and any second
  dev server.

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
3. **Copy the analog.** ANALOG is the source: mirror its documentation structure and its slot-proof
   helper. Do not choose between sibling patterns. What the analog does not cover is a
   `DECISION FLAGGED FOR REVIEW`, never a silent choice.
4. **Kit first.** Both components already compose the library `ngx-decaf-chat-icon` and the shared
   `ngx-decaf-button` (structured object history); use them, add no primitive, wrapper or
   stylesheet.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; every class string
   lives in the component `theme.ts` (the only template utilities allowed are the conditional spin
   utilities the plan names); dark variants included where the surface changes between palettes.
6. **Labels never wrap** on chips and action rows; the reference chip truncates its label with the
   `label` slot (ellipsis), the raw path stays in `title`/`aria-label`.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; accessible names
   unique per control; the chip keeps `data-reference-kind`, `title` and `aria-label`; visible
   focus stays on the structured-object history button; contrast at least 4.5:1; targets at least
   24x24 CSS px for interactive controls. Do not remove or rewire any existing aria wiring
   (`aria-label`, `aria-busy`, `role="list"`, `role="note"`, `aria-live`).
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** The ghost/streaming badge, the empty variants, the history section and
   the chip kinds stay exactly as delivered; the specs enter each state before asserting.
10. **Localization.** The structured object keeps every user-visible string on its
    `component.agent.structuredObject.*` key in both `en` and `pt`; the reference text adds no
    string (it renders caller text).
11. **No reflex decoration.**
12. **Scope.** Edit only where the task names. Public API, events and timing stay as they are.
13. **Tests and docs travel with the change.** Component tests follow `decaf-angular-testing`:
    render for real, never mock the framework's hooks, a test changes only with the claim it proves.
    Update both component READMEs where the task names them; doc comments follow the common rule on
    code documentation.
14. **Gates.** Run only GATES, in the foreground, one at a time, and report each duration. Run them
    only when the implementation is finished, not during the work. When a gate fails, fix the cause
    and run it again, repeating until it passes; a gate that cannot be made to pass is reported as
    failing with its output, never skipped or weakened. The package manager comes from the lockfile,
    never assumed.
15. **Visual verification.** Per `POLICY.md` (2026-12-16), no BEFORE/AFTER screenshots are produced
    for this program. The chip and accent colours change value (palette steps), so a Storybook
    dev-server check of both stories is allowed as prose evidence; never a PNG.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; visual verification per BROWSER; kit findings
worth a ticket; flagged decisions.
