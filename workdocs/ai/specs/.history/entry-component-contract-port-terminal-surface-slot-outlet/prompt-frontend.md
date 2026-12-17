# Frontend task prompt (complement) — entry component contract port, terminal surface and slot outlet

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **TARGET:** `src/terminal/components/terminal-surface/` (`terminal-surface.component.ts:38-165`
  selector, template pair, class and public members; `.html:1-95`; `.scss:1-185`) and
  `src/slots/slot-outlet.component.ts:45-145` (inline template `:49-53`, inline styles `:54-63`,
  class and members). The surface look moves from `terminal-surface.component.scss` into a new
  `theme.ts` (19 slots); the outlet look moves from its inline styles into a new
  `src/slots/slot-outlet/` folder with one `root` slot. The rendered copy, DOM structure, roles and
  translated keys stay as they are.
- **ANALOG (validated, no screen capture):** `src/files/components/at-file-dock/` —
  `theme.ts:1-48` (`as const satisfies` interface + constant, hook classes riding inside the slot
  strings, `dark:` pairs in the same string), `at-file-dock.component.ts:36-98` (`@Dynamic()` 36,
  `templateUrl` 39, `styleUrl` 40, `implements IDecafComponent` 44, `theme` 46, host/media injects
  47-48, `className` 57, `uid` 59, `locale` 61, `refreshing` 63, `enableDarkMode` 65,
  `elementClass` 79, media effect 81-87), `at-file-dock.component.spec.ts:10-34`
  (`mount`/`expectSlotRendered`), `:115-175` (theme walk, `IDecafComponent` surface and dark test),
  `at-file-dock.component.scss:1-3` (`:host` only), `src/stories/files/at-file-dock.stories.ts:24-78`
  (`fn()` spies, `getStoryMeta`, `Default` play, `enterDarkMode()`), `at-file-dock.stories.spec.ts:1-40`
  (three-test story contract). Sibling delivery of the same entry:
  `src/terminal/components/terminal-approval/README.md:1-98` (five sections),
  `terminal-approval/theme.ts:1-105` (21 slots) and `terminal-approval.component.ts:36-106`
  (contract wiring). Binding for structure and conventions; the visual delta is none — the current
  spacing, borders and semantic colours are re-expressed as palette utilities.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/spec-lean/SKILL.md`;
  global `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`.
- **KIT / PRIMITIVES:** no new component is composed. The surface renders plain HTML
  (`section`/`nav`/`ul`/`button`/`header`) plus the two delivered children
  (`terminal-surface.component.html:73-87`) and imports only `AgentTranslateFallbackPipe`
  (`terminal-surface.component.ts:2`; the pipe renders the English fallback when the key is absent,
  which is every `agent.terminal.surface.*` key today). The outlet renders one fallback `<div>` with
  `<ng-content>` and mounts registry components through `ViewContainerRef`
  (`slot-outlet.component.ts:111-145`). Contract interfaces: `IDecafComponent`
  (`src/lib/shared/interfaces.ts:194-230`), the `NgxMediaService` dark effect
  (`src/lib/services/media/media.service.ts:98`, `:812`) and the closing dark story helpers
  (`src/stories/utils/dark-mode.ts:22-60` for `darkModeTemplate`, `:67-73` for `enterDarkMode`).
- **TOKENS:** Tailwind 4 palette only, as the analog's theme strings show
  (`at-file-dock/theme.ts:37-47`): surface `bg-white dark:bg-white/[0.03]`, border
  `border-gray-200 dark:border-gray-700`, text `text-gray-900 dark:text-white`, muted
  `text-gray-500 dark:text-gray-400`, secondary `text-gray-700 dark:text-gray-300`, the primary
  selected/focus pair (`border-primary-500 bg-primary-50 dark:border-primary-400
  dark:bg-primary-500/10`, `focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400`).
  No hex, no `rgba(`/`hsl(`, no `color-mix`, no `--dsw-*`/`--ds-*`/`--dcf-alias-*`/`--gx-*` token.
  The outlet adds no colour at all.
- **FACTS:** Class strings are `theme.ts`-owned, never spread into templates ad hoc
  (`at-file-dock/theme.ts:1-48`); every legacy `terminal-surface*` hook stays inside its slot string
  and no new BEM hook is added (`terminal-approval/theme.ts:1-8` documents the same rule for the
  sibling); theme proof walks every slot through the DOM (`at-file-dock.component.spec.ts:26-34`);
  the rail item needs ONE `[class]` expression (base + state composition, precedent
  `at-file-dock/theme.ts`: no element carries two full-string `[class]` bindings); the surface
  `:host` block is `display: block; min-width: 0` (`terminal-surface.component.scss:1-4`); the
  outlet keeps its existing `ChangeDetectionStrategy.OnPush` (`slot-outlet.component.ts:48`) and its
  `:host { display: contents; }` contract (`:54-63`); the outlet's public `theme` input
  (`:75-76`) collides with the skill's `theme` class-map member, so its map is exposed as `classes`;
  the closing `Dark mode` story uses `enterDarkMode()` and `darkModeTemplate`, never a hand-rolled
  decorator — both current stories hand-roll it (`terminal.stories.ts:115-133`,
  `slot-outlet.stories.ts:95-110`) and must be fixed; every output is wired with `fn()`
  (`at-file-dock.stories.ts:24-27`); `styleUrl` is singular and there is no host class metadata
  (`at-file-dock.component.ts:36-43`); no `ChangeDetectionStrategy` is added to the surface
  (`POLICY.md`, 2026-12-16).
- **BROWSER:** no capture; verify in a running Storybook dev server (`npm run storybook`, reuse one
  that is already up, never a second server) — `Libraries/Terminal/Surface` and
  `Libraries/Slots/Outlet` in light and dark, including the surface empty state, the queue selection
  and the approval delegation, and the outlet fallback versus a registered entry. Per `POLICY.md`
  (2026-12-16) the check is prose in `REPORT.md`; no screenshot is produced, stored or indexed.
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
6. **Labels never wrap** on buttons; at narrow widths change the layout (stack), not the label. The
   surface body stacks at 720px (`max-[720px]:grid-cols-1`); the rail caps its height at 720px
   (`max-[720px]:max-h-60 max-[720px]:overflow-y-auto`); the fallback wrapper of the outlet carries
   no label at all.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; the surface keeps
   its translated aria labels, `aria-current` on the selected rail item, the `role="status"` count
   and the delegation roles of the children; the outlet keeps its single content-projection slot.
   Visible focus on every control; targets at least 24x24 CSS px; full keyboard operation.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through the
   item/button slots.
9. **States and feedback.** Keep the surface empty state, the active/selected rail state, the
   disabled state (all actions ignored) and the question/approval delegation; keep the outlet
   fallback-versus-entry state. Do not invent a new state.
10. **Localization.** Every user-visible string keeps its `agent.terminal.surface.*` key through
    `AgentTranslateFallbackPipe` with its current English fallback; this change adds no string and
    no catalog key. Static story headings are story content, not app copy.
11. **No reflex decoration.**
12. **Scope.** Edit only where the task names. Public API, events and timing stay as they are.
13. **Tests and docs travel with the change.** Component tests follow `decaf-angular-testing`:
    render for real, never mock the framework's hooks (the outlet spec uses the real
    `SlotRegistry`), a test changes only with the claim it proves. The two READMEs, the theme JSDoc
    and the story `@summary` ship in the same change; doc comments follow the common rule on code
    documentation.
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
hard-coded value, a missing state, a missing locale, a wrapped label, an inaccessible name, lost
focus, a test that mocks instead of rendering, a claim of visual correctness with no screenshot, and
a component that gained classes outside its `theme.ts`.
