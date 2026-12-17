# Frontend task prompt (complement) — entry component contract port, harness-ui slice (memory skills and recoverable group)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/agent/components/chat-greeting/chat-greeting.component.ts:41` (`@Dynamic()`),
  `:46` (`templateUrl`), `:47` (`styleUrl`), `:50` (`implements IDecafComponent`), `:52`
  (`ElementRef` inject), `:53` (`NgxMediaService` inject), `:72` (`className` input), `:74` (`uid`
  input), `:76` (`locale` model), `:78` (`refreshing` model), `:80` (`enableDarkMode` input), `:89`
  (`elementClass` computed), `:94-100` (dark-palette effect, `:98` the `toggleClass` call inside
  `untracked`). Fresh same-entry analogs: `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49`
  (`@Dynamic()`), `:58` (`implements IDecafComponent`), `:65` (`className`), `:67` (`uid`), `:69`
  (`locale`), `:71` (`refreshing`), `:73` (`enableDarkMode`), `:93` (`elementClass`), `:97-99`
  (dark effect); `src/harness-ui/chat/session-activities/theme.ts:35` (interface), `:57` (const);
  `src/harness-ui/chat/harness-rewind-confirm/harness-rewind-confirm.component.ts:51-132`,
  `theme.ts:29` and `:52`; `src/harness-ui/workspaces/harness-file-preview/harness-file-preview.component.ts:346-388`.
  Template root binding: `src/harness-ui/chat/session-activities/harness-session-activities.component.html:4`
  (`[class]="elementClass()"`). Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`.
- **FACTS — memory skills (`src/harness-ui/memory/harness-memory-skills.component.ts`):**
  - Inline template to replace: `:48`; inline styles: `:560`; selector `:44`; class `:834`.
  - Off-palette hex fallbacks to remove: `:642`, `:647`, `:671`, `:737` and `:758` (`#b91c1c` ×4,
    `#15803d` ×1).
  - Public surface to preserve: inputs `:843` (`available`), `:845` (`skills`), `:847` (`links`),
    `:849` (`settings`), `:851` (`history`), `:853` (`busy`), `:855` (`error`); outputs `:858`
    (`applyRequest`), `:860` (`historyRequest`), `:862` (`settingsSave`), `:864`
    (`discoveryRefresh`), `:866` (`undoRequest`); private id generator `:835`, `headingId` `:836`;
    signals and computeds `:868-937`; methods `:946-1127`; alias export `:1143`.
  - Imports from `./harness-memory.types` at `:4-20`; the module and its 33-test spec stay
    unchanged.
  - Data-testids: the 36 constant ids and four per-id families of plan criterion 7; the spec has
    one class query, `.hms__field-error`, at `harness-memory-skills.component.spec.ts:225`, replaced
    with the new `memory-field-error`.
  - Story to keep current: `src/stories/harness-ui/harness-memory-skills.stories.ts:22` (meta), 12
    exports from `:46`, `:166` (`Dark mode`) with `darkModeTemplate` at `:179`; the story spec
    asserts the meta, the default args and the per-story args.
  - Export path (changes): `src/harness-ui/public-api.ts:133`; demo page import:
    `src/app/pages/harness/memory-skills/memory-skills.page.ts:12` and its `viewChild` type at
    `:162`; demo page spec import: `memory-skills.page.spec.ts:15` (5 tests). The page template
    renders the tag at `memory-skills.page.html:46`.
- **FACTS — recoverable group (`src/harness-ui/recovery/harness-recoverable-group.component.ts`):**
  - Inline template to replace: `:36`; inline styles: `:63`; selector `:32`; class `:141`.
  - Off-palette hex fallbacks to remove: `:130` (`#d4a72c`) and `:133` (`#9a6700`).
  - Public surface to preserve: input `items` `:146`; output `openSession` `:153`; import of
    `SessionAutoResumeItem` from `./harness-recovery.types` at `:3` (that module and its 13-test
    spec stay unchanged).
  - Data-testids: `recoverable-group` and `recoverable-<sessionId>`; add `recoverable-label`,
    `recoverable-title`, `recoverable-badge`. The spec's class queries at
    `harness-recoverable-group.component.spec.ts:55-73` are replaced; the 4 tests stay.
  - Story to keep current: `src/stories/harness-ui/harness-recoverable-group.stories.ts:26` (meta),
    5 exports from `:43`, `:73` (`Dark mode`); story spec: 3 tests.
  - Export path (changes): `src/harness-ui/public-api.ts:231`.
- **FACTS — shared:**
  - Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`).
  - Theme-contract proof pattern: `workdocs/ai/skills/decaf-angular-testing/SKILL.md:62`
    (`expectSlotRendered`); theme.ts shape: `decaf-angular-component/SKILL.md:64`; secondary-entry
    rules: `:87`.
  - Palette and dark rules: `workdocs/ai/skills/decaf-angular-styling/SKILL.md:61-69` (class-based
    dark, `dark:` counterparts, muted-text pairing); status color analog:
    `src/harness-ui/chat/session-activities/theme.ts:74-78` (`bg-warning-500 dark:bg-warning-400`,
    `bg-success-500`, `bg-error-500`). The palette scales live in `src/tailwind.theme.css`.
  - Story rules: `decaf-angular-storybook/SKILL.md:40` and `:61-62` (closing `Dark mode` enters
    dark and carries the in-canvas toggle); helpers `src/stories/utils/dark-mode.ts:1` and
    `src/stories/utils/story-meta.ts`.
  - Entry README statement to update additively: `src/harness-ui/README.md:10-16`.
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository that
  is already up; never start a second one) and walk `Components/Harness/Memory Skills` and
  `Components/Harness/Recoverable Group` in light and dark, plus a 390 px width layout check; walk
  the memory table, empty/unavailable/busy/error states, rename and merge previews with their
  confirmation gates, the settings form and the history ledger with undo; the recoverable list with
  the interrupted badge, the session-id fallback and the empty state; confirm both dark stories
  render dark. Record the result as prose in `REPORT.md` (no screenshots, per `POLICY.md`,
  2026-12-16). A state that cannot be reached is reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/harness-memory-skills*.spec.ts' --include='**/harness-recoverable-group*.spec.ts'`;
  `npm run test:app`; `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-memory-recovery/check-harness-memory-recovery-contract.mjs [--contract]`;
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
   component you need that does not exist: stop and report. These components keep their native
   form, table and button controls; no library primitive replaces them in this slice.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live where
   the repository keeps them (`theme.ts`/the template). Dark variants included. Palette only: no
   off-palette hex, no new colour. All project-authored selector names carry the `dcf-` prefix;
   Tailwind utilities are exempt.
6. **Labels never wrap** on tabs, segments and buttons; at narrow widths change the layout (stack),
   not the label.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; every label
   keeps its `for`, every invalid field its `aria-invalid` and `aria-describedby`, the field errors
   keep `role="alert"`, the empty state keeps `role="status"`, the table keeps its caption and the
   header cells their `scope`; the recoverable rows stay native buttons with the full title as
   `title`; visible focus; contrast at least 4.5:1, dimmed and disabled states included; targets at
   least 24x24 CSS px; `prefers-reduced-motion` respected.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** Keep the unavailable surface (renders nothing), the empty table and
   ledger hints, the rename/merge preview tables, the blocked-preview alert, the settings
   validation, the busy locks and the error alert in memory skills; keep the empty render, the
   session-id fallback title and the interrupted badge in the recoverable group. Message copy is
   library-owned through the `harness.memory.*` keys with their params and the `resume.recoverable.*`
   keys with their literal fallbacks.
10. **Localization.** Every changed string keeps its key and params; no raw enum or status value on
    screen; no new key.
11. **No reflex decoration:** no tracked-out caps eyebrow, middle-dot meta string, trailing arrow on
    links, numbering on non-sequences, gradient wash, identical cards with one radius and one grey
    shadow.
12. **Scope.** Edit only where the task names. Public API, testids, events and timing stay as they
    are unless the task says otherwise; the additive test hooks are the only new testids.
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
    the Storybook dev server: memory skills and recoverable group render in light and dark; rename
    and merge gates reachable"). No screenshots are produced, stored or indexed (`POLICY.md`,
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
check, a data-testid or aria contract dropped.
