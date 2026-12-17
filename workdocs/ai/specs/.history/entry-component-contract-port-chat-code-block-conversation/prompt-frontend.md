# Frontend task prompt (complement) — entry component contract port, agent slice (chat code block + chat conversation)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/builders/dashboard/theme.ts:1-8` (module JSDoc), `:117` (interface doc block),
  `:328-334` (`@const` / `@type` / `@memberOf` doc block) — the delivered theme documentation
  style; `src/builders/dashboard/builder-dashboard.component.spec.ts:90-101`
  (`expectSlotRendered` helper: every token of the slot class list on one element, each token
  asserted individually); the same program's folder
  `src/harness-ui/projects/harness-workspace-picker/` for the every-slot-in-its-state walk.
  Binding for structure and proof; the only intended visual delta is the code block token colour
  set moving from hex fallbacks to palette steps.
- **SKILLS:**
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md` (craft only; the
  repository skills and the existing kit win).
- **FACTS:** `src/agent/components/chat-code-block/theme.ts` carries the six off-palette hexes as
  CSS-variable fallbacks at `:27-32` (`#8b9cb3`, `#9ae6b4`, `#f6ad55`, `#90cdf4`, `#d6bcfa`,
  `#cbd5e0`) and the dead `state` record in the interface at `:12` and the constant at `:34-38`;
  nothing renders `theme.state` (`chat-code-block.component.html` uses `theme.root/header/title/
  copy/pre/code/token` and `theme.tokens[token.type]`). The code-block spec's theme test is
  `chat-code-block.component.spec.ts:251-265` (7 slots by `querySelector`, token/state values only
  truthiness). `src/agent/components/chat-conversation/chat-conversation.component.ts:41` declares
  `implements AfterViewChecked, IDecafComponent`; its theme
  `src/agent/components/chat-conversation/theme.ts:1-23` has no JSDoc and its spec walk is
  `chat-conversation.component.spec.ts:322-335` (generic `Object.values`). Both READMEs lack
  Consumer API, Gotchas and Testing sections. The palette scales live in `src/tailwind.theme.css`
  (`--color-primary-*`, `--color-secondary-light-*`, `--color-success-*`, `--color-warning-*`);
  neutrals are the Tailwind `gray-*`/`neutral-*` utilities. The dark-mode pairing rule for a
  semantic colour is one base for both palettes with a lighter step for dark text
  (ai-memory `gotchas/fix-semantic-colour-contrast-with-one-base-for-both-palettes-and.md`).
- **BROWSER:** `optional` - the rendered code-block token colours change value (same hue families,
  palette steps), so a Storybook dev-server check of `Libraries/Agent/Code Block` and
  `Libraries/Agent/Chat Conversation` in light and dark may be noted as prose in `REPORT.md`
  (reuse a running server; never a second one; no screenshots, `POLICY.md` 2026-12-16). Not
  required: the specs prove the rendered classes.
- **GATES:** `npm run test:fast -- --include='**/chat-code-block.component.spec.ts' --include='**/chat-conversation.component.spec.ts'`
  (ONE call), `rtk proxy npm run lint`, `npx tsc -p tsconfig.spec.json --noEmit`,
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`, the two contract-gate modes and the parent
  roadmap gate (commands in `checks.md`). Not yours to run: the full suite, `npm run test:app`,
  `npm run build:lib`, `storybook:build`, `build:prod`, Playwright, and any second dev server.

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
4. **Kit first.** Both components already compose the library `ngx-decaf-button`, `ngx-decaf-icon`
   and translate pipes; use them, add no primitive, wrapper or stylesheet.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; every class string
   lives in the component `theme.ts` (never a utility class added to a template unless the template
   already binds it through a theme slot); dark variants included where the surface changes between
   palettes.
6. **Labels never wrap** on tabs, segments and buttons; at narrow widths change the layout (stack),
   not the label.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; accessible names
   unique per control; an icon-only button has a translated `aria-label`; visible focus; contrast at
   least 4.5:1; targets at least 24x24 CSS px; full keyboard operation. Do not remove or rewire the
   existing aria wiring (`role="log"`, `aria-live`, `aria-busy`, the translated labels, the
   `pre` `tabindex`).
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** The copied confirmation, the empty transcript, the scroll-to-bottom
   affordance and the download toolbar stay exactly as delivered; the specs enter each state.
10. **Localization.** Every user-visible string stays on its `component.agent.codeBlock.*` /
    `component.agent.conversation.*` key in both `en` and `pt`; this change adds no string.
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
    for this program. The code-block token colours change value (palette steps), so a Storybook
    dev-server check of both stories is allowed as prose evidence; never a PNG.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; visual verification per BROWSER; kit findings
worth a ticket; flagged decisions.
