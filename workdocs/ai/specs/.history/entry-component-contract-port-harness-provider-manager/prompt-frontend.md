# Frontend task prompt (complement) — entry component contract port, harness-ui slice (provider manager)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/agent/components/chat-greeting/chat-greeting.component.ts:41` (`@Dynamic()`),
  `:46` (`templateUrl`), `:47` (`styleUrl`), `:50` (`implements IDecafComponent`), `:52`
  (`ElementRef` inject), `:53` (`NgxMediaService` inject), `:72` (`className` input), `:74` (`uid`
  input), `:76` (`locale` model), `:78` (`refreshing` model), `:89` (`elementClass` computed),
  `:98` (dark-palette toggle inside `untracked`); `src/agent/components/chat-greeting/theme.ts:20`
  (`IChatGreetingTheme`), `:35` (theme const). Fresh same-entry analogs:
  `src/harness-ui/chat/harness-rewind-confirm/theme.ts:29` (interface), `:52` (const);
  `src/harness-ui/chat/session-activities/theme.ts:35` (interface), `:57` (const);
  `src/harness-ui/chat/session-activities/harness-session-activities.component.html:4`
  (`[class]="elementClass()"` on the root). Binding.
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
    `src/harness-ui/providers/harness-provider-manager.component.ts:283`; inline styles: `:692`.
  - Off-palette hex fallbacks to remove: `:776`, `:781`, `:793`, `:813`, `:912`, `:915`, `:922`
    (`#b91c1c` ×5, `#15803d` ×2).
  - Public surface to preserve: selector `:279`; inputs `:940` (`records`), `:942`
    (`defaultSelection`), `:944` (`testResults`), `:946` (`busyId`), `:948` (`removal`), `:950`
    (`submitError`), `:956` (`requireCredential`), `:958` (`successMessage`), `:960` (`autoOpen`),
    `:962` (`initialDraft`); outputs `:965` (`create`), `:967` (`update`), `:972`
    (`removeRequest`), `:974` (`removeConfirm`), `:976` (`removeCancel`), `:978` (`test`), `:980`
    (`defaultSet`); private id generator `:935`, `headingId` `:936`, `removalTitleId` `:937`;
    signals and computeds `:982-1044`; methods `:1068-1305`; alias export `:1308`.
  - Exported helpers to keep in the component module: `PROVIDER_ID_PATTERN` `:31`,
    `RESERVED_PROVIDER_IDS` `:39`, `slugifyProviderId` `:56`, `parseProviderModels` `:78`,
    `normalizeCredentialReference` `:104`, `isValidCredentialReference` `:120`,
    `ProviderDraftValidationOptions` `:134`, `validateProviderDraft` `:160`.
  - Data-testids and a11y to preserve: the list in criterion 7; `aria-invalid` `:332` and the
    other field bindings, `aria-describedby` `:331`, `aria-live="polite"` `:628`, `role="alert"`
    `:300`/`:340`/`:361`/`:387`/`:411`/`:435`/`:490`, `role="status"` `:306`/`:526`, `role=
    "alertdialog"` `:652`, `data-state` badges `:540`/`:544`/`:550` and test result `:629`.
  - Spec class queries to replace with the new hooks: `harness-provider-manager.component.spec.ts:394`
    (`.hpm__field-error`) and `:460` (`.hpm__default select`); the spec has 31 tests in three
    describes at `:71` (helpers), `:199` (component) and `:658` (page integration).
  - Story to keep current: `src/stories/harness-ui/harness-provider-manager.stories.ts:19` (meta),
    `:46` (Default), `:134` (`DarkMode`), `:147` (`darkModeTemplate`); the story spec asserts the
    meta, the default args and the per-story args.
  - Export path (changes): `src/harness-ui/public-api.ts:120-133`; host page import:
    `src/harness-ui/providers/harness-providers.page.ts:26`; manager render block `:629-644`.
  - Entry README statement to update additively: `src/harness-ui/README.md:10`.
  - Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`).
  - Theme-contract proof pattern: `workdocs/ai/skills/decaf-angular-testing/SKILL.md:62`
    (`expectSlotRendered`); theme.ts shape: `decaf-angular-component/SKILL.md:64`; secondary-entry
    rules: `:87`.
  - Palette and dark rules: `workdocs/ai/skills/decaf-angular-styling/SKILL.md:63-77` (class-based
    dark, `dark:` counterparts, muted-text pairing); status color analog:
    `src/harness-ui/chat/session-activities/theme.ts:73-81` (`bg-warning-500 dark:bg-warning-400`,
    `bg-success-500`, `bg-error-500`). The palette scales live in `src/tailwind.theme.css`.
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository
  that is already up; never start a second one) and walk `Components/Harness/Provider Manager` in
  light and dark, plus a 390 px width layout check; walk the add form, the validation errors, the
  edit form, the busy test, the removal confirmation, the submit error/success lines and the empty
  state, and confirm the dark story actually renders dark. Record the result as prose in `REPORT.md`
  (no screenshots, per `POLICY.md`, 2026-12-16). A state that cannot be reached is reported, never
  faked.
- **GATES:** `npm run test:fast -- --include='**/harness-provider-manager*.spec.ts' --include='**/harness-providers.page*.spec.ts'`;
  `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-provider-manager/check-harness-provider-manager-contract.mjs [--contract]`;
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
   component you need that does not exist: stop and report. This component keeps its native form
   controls; no library primitive replaces them in this slice.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live where
   the repository keeps them (`theme.ts`/the template). Dark variants included. Palette only: no
   off-palette hex, no new colour. All project-authored selector names carry the `dcf-` prefix;
   Tailwind utilities are exempt.
6. **Labels never wrap** on tabs, segments and buttons; at narrow widths change the layout (stack),
   not the label.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; every label
   keeps its `for`, every invalid field its `aria-invalid` and `aria-describedby`, the submit error
   and field errors keep `role="alert"`, the success line and test results keep `role="status"` and
   `aria-live="polite"`, the removal confirmation keeps `role="alertdialog"`; visible focus;
   contrast at least 4.5:1, dimmed and disabled states included; targets at least 24x24 CSS px;
   `prefers-reduced-motion` respected.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** Keep the empty list, the add/edit forms, the inline validation errors,
   the submit error, the success line, the busy test, the ok/failure/timeout test results, the
   default/enabled/credential badges and the removal confirmation with and without pinned
   sessions; message copy is library-owned through the `harness.ai.providers.*` keys with its
   translation params.
10. **Localization.** Every changed string keeps its `harness.ai.providers.*` key and params; no raw
    enum or status value on screen; no new key.
11. **No reflex decoration:** no tracked-out caps eyebrow, middle-dot meta string, trailing arrow on
    links, numbering on non-sequences, gradient wash, identical cards with one radius and one grey
    shadow.
12. **Scope.** Edit only where the task names. Public API, testids, events and timing stay as they
    are unless the task says otherwise; the two additive test hooks are the only new testids.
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
    the Storybook dev server: light and dark render; add form and removal confirmation reachable").
    No screenshots are produced, stored or indexed (`POLICY.md`, 2026-12-16). If the app cannot be
    run, stop short of claiming done: report `not visually verified` with the reason.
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
