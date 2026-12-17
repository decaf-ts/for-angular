# Frontend task prompt (complement) — entry component contract port, slice 1

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/agent/components/chat-greeting/chat-greeting.component.ts:46` (external
  `templateUrl`/`styleUrl`), `:50` (`implements IDecafComponent`), `:97`
  (`NgxMediaService.isDarkModeSignal()` toggle), `src/agent/components/chat-greeting/theme.ts:1`
  (class-slot theme), `src/agent/components/chat-greeting/README.md:1` (component README shape).
  Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`.
- **FACTS:**
  - Inline template and styles to replace:
    `src/harness-ui/workspaces/harness-file-preview.component.ts:383` (template),
    `:501` (styles); `src/harness-ui/chat/harness-rewind-confirm.component.ts:24` (template),
    `:109` (styles).
  - Off-palette fallbacks to remove: `src/harness-ui/chat/harness-rewind-confirm.component.ts:138`,
    `:167`, `:172`, `:180`, `:186`, `:201`, `:207`, `:217`, `:218` (`--gx-*` hex fallbacks).
  - Consumers to update after the move:
    `src/harness-ui/workspaces/harness-workspace-files-tab.component.ts:18`,
    `src/harness-ui/workspaces/harness-workspaces-page.component.ts:20`,
    `src/harness-ui/public-api.ts:275`.
  - Entry README statement to correct: `src/harness-ui/README.md:10` ("inline component styles...
    deliberate, upstream parity").
  - Kit primitives: `src/lib/components/button/button.component.ts:1` (API in
    `src/lib/components/button/README.md:1`), `src/lib/components/spinner/spinner.component.ts:49`
    (`ngx-decaf-spinner`), `src/lib/shared/interfaces.ts:194` (`IDecafComponent`).
  - Existing story contract: `src/stories/harness-ui/harness-file-preview.stories.ts:125` and
    `src/stories/harness-ui/harness-rewind-confirm.stories.ts:124` (the `Dark mode` stories).
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository that
  is already up; never start a second one on another port). Take the BEFORE shots before the first
  edit and the AFTER shots after the change for `Components/Harness/File Preview` and
  `Components/Harness/Rewind Confirm`, each in light and dark, plus a 390 px width layout check;
  walk the dialog keyboard contract (initial focus, Tab trap, Escape) in the browser. Save the shots
  in `workdocs/ai/reports/entry-component-contract-port-shots/` (git-ignored, never committed) and
  index them in the spec's `evidence/index.md`. A state that cannot be reached is reported, never
  faked.
- **GATES:** `npm run test:fast -- --include='**/harness-file-preview*.spec.ts' --include='**/harness-rewind-confirm*.spec.ts' --include='**/harness-workspace-files-tab*.spec.ts' --include='**/harness-workspaces-page.component.spec.ts'`;
  `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs [--contract]`.
  Not yours: the full suite, `npm run build:lib`, `storybook:build`, Playwright e2e, and a second dev
  server (the app server is only `npm start` on port 8110, reused when it answers).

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
4. **Kit first.** Search the kit's barrel and exports by use-case name (confirm, risk, empty state,
   status) before composing generic primitives. Compose the ready sibling component through its
   props: no inline stand-in, no new host method, no new primitive, wrapper or stylesheet when the
   kit or the analog has one. A kit component you need that does not exist: stop and report.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live where
   the repository keeps them (theme file, CSS module); dark variants included. Palette only: no
   off-palette hex, no new colour.
6. **Labels never wrap** on tabs, segments and buttons; at narrow widths change the layout (stack),
   not the label.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; accessible names
   unique per row (include the item name); an icon-only button has a translated `aria-label` and a
   visible tooltip; visible focus, and focus lands on a sensible control after an action removes or
   changes the focused one; contrast at least 4.5:1, dimmed states included; targets at least 24x24
   CSS px; full keyboard operation; `prefers-reduced-motion` respected.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** Loading, empty, error and success for every data-driven view; destructive
   actions confirm; forms validate inline, message tied to the field. Copy is for the end user: a
   button names its action, an error says what happened and how to fix it.
10. **Localization.** Every new or changed string in every locale catalogue the repository ships; no
    raw enum or status value on screen, and an unknown value falls back safely. The rewind keys are
    consumer-owned; keep their fallbacks.
11. **No reflex decoration:** no tracked-out caps eyebrow, middle-dot meta string, trailing arrow on
    links, numbering on non-sequences, gradient wash, identical cards with one radius and one grey
    shadow.
12. **Scope.** Edit only where the task names. Public API, events and timing stay as they are unless
    the task says otherwise.
13. **Tests and docs travel with the change.** Component tests follow the repository's test skill:
    render for real, never mock the framework's hooks, a test changes only with the claim it proves.
    Update the component README and story where the repository keeps them; doc comments follow the
    common rule on code documentation.
14. **Gates.** Run only GATES, in the foreground, one at a time, and report each duration. Run them
    only when the implementation is finished, not during the work. When a gate fails, fix the cause
    and run it again, repeating until it passes; a gate that cannot be made to pass is reported as
    failing with its output, never skipped or weakened. The package manager comes from the lockfile,
    never assumed. The full suite, heavy builds and the owner's dev server are not yours to run
    unless GATES lists them.
15. **Visual verification, per BROWSER.** A task that changes a screen is delivered with BEFORE and
    AFTER screenshots. Check for a live dev engine first and never start a second one on the same
    data. BEFORE the first edit, screenshot the area to be changed; after the change, screenshot the
    same states again. Each at a wide and a 390 px width, light and dark (a "dark" screenshot must be
    dark: check it), plus a keyboard walk; stop what you started, by PID only. Save every screenshot
    in `workdocs/ai/reports/entry-component-contract-port-shots/` and index it in the spec's
    `evidence/index.md`; PNGs there are git-ignored and never committed. A new screen has no BEFORE:
    say so. If the BEFORE shot was missed, take it from the base revision, never by discarding work
    in the tree. If the app cannot be run, stop short of claiming done: report
    `not visually verified` with the reason.
16. **Visual verification is not typecheck.** Typecheck and tests passing is not visual verification.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; BEFORE and AFTER screenshot paths in
`workdocs/ai/reports/entry-component-contract-port-shots/`, paired by state, or
`not visually verified - check <list>`; kit findings worth a ticket; flagged decisions.

### Reviewer focus (when this prompt goes to the reviewer)

Check the diff against ANALOG and the rules above, not against taste: a kit primitive bypassed, a
hard-coded value, a missing state, a missing locale, a wrapped label, an inaccessible name, lost
focus, a test that mocks instead of rendering, a claim of visual correctness with no screenshot, a
changed screen with no BEFORE and AFTER pair.
