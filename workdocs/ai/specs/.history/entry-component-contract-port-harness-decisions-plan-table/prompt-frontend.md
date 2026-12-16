# Frontend task prompt (complement) — entry component contract port, harness-ui slice (decisions and plan table)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49`
  (`@Dynamic()`), `:55` (`templateUrl`), `:56` (`styleUrl`), `:58`
  (`implements IDecafComponent`), `:65` (`className`), `:67` (`uid` with `generateRandomValue()`),
  `:69` (`locale` model), `:71` (`refreshing` model), `:73` (`enableDarkMode` input), `:93`
  (`elementClass` computed joining the root slot with caller classes), `:95-100` (dark-palette
  effect, `:99` the `toggleClass` call inside `untracked`). Theme shape:
  `src/harness-ui/chat/session-activities/theme.ts:35` (interface), `:57` (const, slot strings
  carrying `dcf-` hooks plus palette Tailwind classes with `dark:` pairs). Template root binding:
  `src/harness-ui/chat/session-activities/harness-session-activities.component.html:4`
  (`[class]="elementClass()"`). Host stylesheet: `harness-session-activities.component.scss` (`:host
  { display: block; }` only). Theme-slot proof helper:
  `src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts:64`
  (`expectSlotRendered`). Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`.
- **FACTS — decisions (`src/harness-ui/chat/harness-decisions.component.ts`):**
  - Inline template to replace: `:42` (79 lines); inline styles: `:121` (203 lines, `:host` first);
    selector `:37`; class `:325`; `OnPush` already at `:39`.
  - Off-palette fallbacks to remove: `#1a7f37` at `:162`, `:196`, `:258`; `#cf222e` at `:166`,
    `:199`; `#dafbe1` at `:259`; `color-mix(in srgb, Highlight 16%, transparent)` at `:176` and
    `:277`; `#fff` at `:244`.
  - Public surface to preserve: input `decisions` `:326` (readonly `HarnessDecision[]`, default
    `[]`); outputs `choose` `:327` (`{ id: string; option: string }`) and `discuss` `:328`
    (`string`); protected `statusClass` `:330` and `optionIndex` `:337`; exported interfaces
    `HarnessDecision` `:12`.
  - Template classes and modifier rules that become slots: `.dc` `:42`, `.dc-head`, `.dc-title`,
    `.dc-count`, `.dc-card` (+ `[data-status]` border accents `:160-167`), `.dc-card__head`,
    `.dc-kind` (+ unstyled `is-approval`), `.dc-header`, `.dc-status` (+ `.is-pass` `:195` /
    `.is-fail` `:198`), `.dc-question`, `.dc-options`, `.dc-option` (+ `:hover` `:253`, `.is-chosen`
    `:257`, `.is-recommended` `:261`, `:disabled` `:264`), `.dc-option__index` (+ active rule
    `:241`), `.dc-option__content`, `.dc-option__label`, `.dc-rec`, `.dc-option__consequence`,
    `.dc-option__estimate`, `.dc-actions`, `.dc-btn`, `.dc-chosen`, `.dc-by`, `.dc-empty`.
  - Data-testids to keep: `chat-decisions` `:42`, `chat-decisions-count` `:45`,
    `chat-decision-<id>` `:50` (with `data-status` `:51`), `chat-decision-option-<id>-<index>` `:71`,
    `chat-decision-discuss-<id>` `:99`, `chat-decision-chosen-<id>` `:106`, `chat-decisions-empty`
    `:115`. Additive hooks: `chat-decision-status-<id>` on the pill (`:58`) and
    `chat-decision-option-index-<id>-<index>` on the A/B/C badge (`:74`).
  - Spec to update: `harness-decisions.component.spec.ts` (7 tests; class queries at `:83`
    `is-recommended`, `:103` `.dc-option__index`, `:149` `.dc-card`, `:157-158` and `:183`
    `.dc-status`); fixture import `:6` becomes `../../evals/eval-fixtures` after the move
    (`src/harness-ui/evals/eval-fixtures.ts` is read-only for this slice).
  - Story to keep current: `src/stories/harness-ui/harness-decisions.stories.ts` (meta `:92`, six
    exports from `:110`; `Dark mode` `:132` with `darkModeTemplate` `:145`; module JSDoc `:8-14`);
    the story spec asserts the meta, default args and per-story args and imports through the entry
    barrel.
  - Export path (changes): `src/harness-ui/public-api.ts:120`.
- **FACTS — plan table (`src/harness-ui/chat/harness-plan-table.component.ts`):**
  - Inline template to replace: `:42` (39 lines); inline styles: `:81` (100 lines, `:host` first);
    selector `:38`; class `:182`; `OnPush` already at `:40`.
  - Off-palette fallback to remove: `#15803d` at `:167`.
  - Public surface to preserve: input `steps` `:184` (readonly `HarnessPlanStep[]`, default `[]`);
    no outputs; protected `stateClass` `:186`; exported types `HarnessPlanStepStatus` `:11` and
    `HarnessPlanStep` `:21`.
  - Template classes and rules that become slots: `.plan` `:43`, `.plan-head` `:44`, `.plan-icon`
    `:45`, `.plan-title` `:46`, `.plan-count` `:47`, `.plan-table` `:50`, shared `th` rule `:123`,
    `.plan-col-num` `:53`, `.plan-col-state` `:55`, `.plan-num` `:63`, `.plan-label` `:64`,
    `.plan-state` `:66` (+ `.is-done` `:166` / `.is-active` `:169`), `.plan-empty` `:75`.
  - Data-testids to keep: `chat-plan-table` `:43`, `chat-plan-count` `:47`,
    `chat-plan-step-<index>` `:62` (with `data-status`), `chat-plan-empty` `:75`. Additive hook:
    `chat-plan-state-<index>` on the status pill (`:66`).
  - Spec to update: `harness-plan-table.component.spec.ts` (3 tests; `.plan-state` query at `:85`).
  - Story to keep current: `src/stories/harness-ui/harness-plan-table.stories.ts` (meta `:27`, four
    exports from `:43`; `Dark mode` `:55`; module JSDoc `:7-12`).
  - Export path (changes): `src/harness-ui/public-api.ts:181-185` (class plus the two type
    exports).
- **FACTS — shared:**
  - Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`).
  - Theme-contract authority: `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme shape,
    `theme-example.md` for structure only) and `decaf-angular-testing` (slot proof through the DOM,
    pattern at the session-activities spec `:64`/`:376`).
  - Palette and dark rules: `workdocs/ai/skills/decaf-angular-styling/SKILL.md` (class-based dark,
    `dark:` counterparts, muted-text pairing, `dcf-` hook prefix). Status colour analog:
    `src/harness-ui/chat/session-activities/theme.ts:74-78` (`bg-warning-500 dark:bg-warning-400`,
    `bg-success-500`, `bg-error-500`). The palette scales live in `src/tailwind.theme.css`.
  - Story rules: `workdocs/ai/skills/decaf-angular-storybook/SKILL.md` (closing `Dark mode` enters
    dark and carries the in-canvas toggle); helpers `src/stories/utils/dark-mode.ts:1` and
    `src/stories/utils/story-meta.ts:34`.
  - Entry README statement to update additively: `src/harness-ui/README.md:11-18` (currently names
    rows 1-6; the sibling rows 5-6 slice committed the memory/recoverable names during this
    planning run — keep them).
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository that
  is already up; never start a second one) and walk `Components/Harness/Decisions` and
  `Components/Harness/Plan Table` in light and dark, plus a 390 px width layout check; walk the
  pending question and approval cards, the settled states, the empty state and the long-content
  card; the three step statuses, the empty plan and the long plan; confirm both dark stories render
  dark. Record the result as prose in `REPORT.md` (no screenshots, per `POLICY.md`, 2026-12-16). A
  state that cannot be reached is reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/harness-decisions*.spec.ts' --include='**/harness-plan-table*.spec.ts'`;
  `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-decisions-plan-table/check-harness-decisions-plan-table-contract.mjs [--contract]`;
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
   host method, no new primitive, wrapper or stylesheet when the kit or the analog has one. These
   components keep their native `button`, `ul`, `table` and `label`-free controls; no library
   primitive replaces them in this slice.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live in
   `theme.ts` and the template. Dark variants included. Palette only: no off-palette hex, no
   `color-mix` literal, no new colour. All project-authored hook class names carry the `dcf-`
   prefix; Tailwind utilities are exempt.
6. **Labels never wrap** on pills and buttons; at narrow widths change the layout (stack), not the
   label.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; the options list
   keeps `role="list"`, the A/B/C badge keeps `aria-hidden`, settled option buttons keep their
   native `disabled`, both empty states keep `role="status"`, the table keeps `thead` with
   `th scope="col"` and numbered rows, every interactive control keeps a visible focus ring and at
   least 24x24 CSS px; contrast at least 4.5:1, dimmed and disabled states included;
   `prefers-reduced-motion` respected.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** Keep the empty decisions state with count 0, the pending/answered/
   approved/rejected/cancelled card states with their status tone and chosen line, the disabled
   settled options, the recommendation badge and the A/B/C badges; keep the honest empty plan (no
   table) and the per-step status tone. Message copy is library-owned through the
   `harness.chat.decisions.*` keys and the `harness.chat.plan.*` keys including the dynamic
   `harness.chat.plan.state.<status>` prefix.
10. **Localization.** Every changed string keeps its key; no raw enum or status value on screen; no
    new key.
11. **No reflex decoration:** no tracked-out caps eyebrow, middle-dot meta string, trailing arrow on
    links, numbering on non-sequences, gradient wash, identical cards with one radius and one grey
    shadow. The decision card's left accent and the option badges are the existing identity; keep
    them.
12. **Scope.** Edit only where the task names. Public API, exported types, testids, events and
    timing stay as they are unless the task says otherwise; the additive test hooks are the only
    new testids.
13. **Tests and docs travel with the change.** Component tests follow the repository's test skill:
    render for real, never mock the framework's hooks, a test changes only with the claim it
    proves. Update each component README and story where the repository keeps them; doc comments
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
    the Storybook dev server: decisions and plan table render in light and dark; settled states and
    empty states reachable"). No screenshots are produced, stored or indexed (`POLICY.md`,
    2026-12-16). If the app cannot be run, stop short of claiming done: report `not visually
    verified` with the reason.
16. **Visual verification is not typecheck.** Typecheck and tests passing is not visual
    verification.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; the visual-check note (what was seen in the
Storybook dev server, light and dark) or `not visually verified - check <list>`; kit findings worth
a ticket; flagged decisions. No screenshot paths (`POLICY.md`, 2026-12-16).

### Reviewer focus (when this prompt goes to the reviewer)

Check the diff against ANALOG and the rules above, not against taste: a kit primitive bypassed, a
hard-coded value, a missing state, a missing locale, a wrapped label, an inaccessible name, lost
focus, a test that mocks instead of rendering, a claim of visual correctness with no stated visual
check, a data-testid, `data-status` or aria contract dropped.
