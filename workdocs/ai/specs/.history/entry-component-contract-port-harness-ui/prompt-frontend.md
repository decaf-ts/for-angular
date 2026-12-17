# Frontend task prompt (complement) — entry component contract port, harness-ui slice

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/agent/components/chat-greeting/chat-greeting.component.ts:41` (`@Dynamic()`),
  `:46` (external `templateUrl`), `:47` (`styleUrl`), `:50` (`implements IDecafComponent`), `:52`
  (`ElementRef` inject), `:53` (`NgxMediaService` inject), `:72-80` (`className`, `uid`, `locale`,
  `refreshing` members), `:89` (`elementClass` computed), `:94-100` (dark-palette effect with
  `untracked`); `src/agent/components/chat-greeting/theme.ts:20` (`IChatGreetingTheme` interface),
  `:35` (theme const); `src/agent/components/chat-greeting/README.md:1` (component README shape).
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
  - Inline template to replace:
    `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:30`; inline
    styles: `:111`.
  - Off-palette hex fallbacks to remove (current lines): `:122`, `:124`, `:140`, `:150`, `:165`,
    `:166`, `:190`, `:198`, `:199`, `:219`, `:227`, `:231`, `:235`, `:239`, `:243`, `:247`, `:252`,
    `:270`, `:277`, `:284`.
  - Public surface to preserve: selector `:26`; `sections` input `:293`; `open` signal `:296`;
    `toggle()` `:310`; `statusLabelKey` `:315`; `statusLabelFallback` `:320`; `timeLabel` `:340`.
  - Data-testids and a11y to preserve: `:35`, `:42`, `:51` (`role="status"`), `:63`, `:73`
    (`aria-live="polite"`), `:84`; `aria-expanded` `:44`; the toggle is a native `<button>`.
  - Projection model kept unchanged: `session-activities-model.ts:143`
    (`sessionActivityViews`), `:169` (`projectSessionActivitySections`); types at `:28` and `:52`.
  - Spec to extend: `harness-session-activities.component.spec.ts:27` (`describe`), `:51-190`
    (8 tests); the `.hsa__time` query at `:131` moves to the new hook/theme class.
  - Story to keep current: `src/stories/harness-ui/harness-session-activities.stories.ts:97`
    (`getStoryMeta`), `:154` (`darkModeTemplate`), `:141` (closing `Dark mode` story);
    `harness-session-activities.stories.spec.ts:17` (story contract).
  - Entry export path (unchanged): `src/harness-ui/public-api.ts:191`; model exports `:192-204`.
  - Entry README statement to correct after the parent slice lands: `src/harness-ui/README.md:10`.
  - Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`).
  - Theme-contract proof pattern: `workdocs/ai/skills/decaf-angular-testing/SKILL.md:62`
    (`expectSlotRendered`); theme.ts shape: `decaf-angular-component/SKILL.md:64`; secondary-entry
    rules: `:87`.
  - Palette and dark rules: `workdocs/ai/skills/decaf-angular-styling/SKILL.md:52` (no hex, source
    of truth), `:61-63` (class-based dark, `dark:` counterparts), `:77` (muted-text pairing).
  - Colors available: `src/tailwind.theme.css:29-50` (`primary`, `success`, `warning`, `danger`
    bases), `:80-91` (`primary-25..950` scale); status dots read
    `SessionActivityItemStatus` from `@decaf-ts/ui-decorators/plugin`.
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository
  that is already up; never start a second one). Take the BEFORE shots before the first edit and
  the AFTER shots after the change for `Components/Harness/Session Activities`, each in light and
  dark, plus a 390 px width layout check; walk the toggle (click and keyboard) and confirm the
  dark story actually renders dark. Save the shots in
  `workdocs/ai/reports/entry-component-contract-port-harness-ui-shots/` (git-ignored, never
  committed) and index them in the spec's `evidence/index.md`. A state that cannot be reached is
  reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/harness-session-activities*.spec.ts' --include='**/session-activities-model*.spec.ts'`;
  `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-ui/check-harness-contract.mjs [--contract]`;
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
   primitives. Compose the ready sibling component through its props: no inline stand-in, no new
   host method, no new primitive, wrapper or stylesheet when the kit or the analog has one. A kit
   component you need that does not exist: stop and report. This component keeps its semantic
   native toggle; no library primitive replaces it in this slice.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live where
   the repository keeps them (`theme.ts`/the template). Dark variants included. Palette only: no
   off-palette hex, no new colour. All project-authored selector names carry the `dcf-` prefix;
   Tailwind utilities are exempt.
6. **Labels never wrap** on tabs, segments and buttons; at narrow widths change the layout (stack),
   not the label.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; the toggle keeps
   its accessible name, `aria-expanded` and full keyboard operation; the total keeps `role="status"`
   and section counts keep `aria-live="polite"`; visible focus; contrast at least 4.5:1, dimmed
   states included; targets at least 24x24 CSS px; `prefers-reduced-motion` respected.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** Keep empty (renders nothing), collapsed, uncounted and every status
   state; message copy is consumer-owned through the `harness.*` keys with literal fallbacks.
10. **Localization.** Every changed string keeps its `harness.sessionPanel.*` key; no raw enum or
    status value on screen, and an unknown status falls back to `inactive`.
11. **No reflex decoration:** no tracked-out caps eyebrow, middle-dot meta string, trailing arrow on
    links, numbering on non-sequences, gradient wash, identical cards with one radius and one grey
    shadow.
12. **Scope.** Edit only where the task names. Public API, testids, events and timing stay as they
    are unless the task says otherwise.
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
15. **Visual verification, per BROWSER.** A task that changes a screen is delivered with BEFORE and
    AFTER screenshots. Check for a live dev engine first and never start a second one on the same
    data. BEFORE the first edit, screenshot the area to be changed; after the change, screenshot the
    same states again. Each at a wide and a 390 px width, light and dark (a "dark" screenshot must be
    dark: check it), plus a keyboard walk; stop what you started, by PID only. Save every screenshot
    in `workdocs/ai/reports/entry-component-contract-port-harness-ui-shots/` and index it in the
    spec's `evidence/index.md`; PNGs there are git-ignored and never committed. If the BEFORE shot
    was missed, take it from the base revision, never by discarding work in the tree. If the app
    cannot be run, stop short of claiming done: report `not visually verified` with the reason.
16. **Visual verification is not typecheck.** Typecheck and tests passing is not visual verification.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; BEFORE and AFTER screenshot paths in
`workdocs/ai/reports/entry-component-contract-port-harness-ui-shots/`, paired by state, or
`not visually verified - check <list>`; kit findings worth a ticket; flagged decisions.

### Reviewer focus (when this prompt goes to the reviewer)

Check the diff against ANALOG and the rules above, not against taste: a kit primitive bypassed, a
hard-coded value, a missing state, a missing locale, a wrapped label, an inaccessible name, lost
focus, a test that mocks instead of rendering, a claim of visual correctness with no screenshot, a
changed screen with no BEFORE and AFTER pair, a data-testid or aria contract dropped.
