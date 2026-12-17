# Frontend task prompt (complement) — entry component contract port, builders slice (dashboard)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/builders/dashboard/builder-dashboard.component.ts:100` (`@Dynamic()`), `:116`
  (`templateUrl`), `:117` (`styleUrl`), `:118` (`ChangeDetectionStrategy.OnPush`), `:120`
  (`extends DcfFormDirective`), `:128-130` (the `theme` getter returning the constant), `:389-391`
  (`elementClass` joining the root slot with caller classes). Theme shape:
  `src/builders/dashboard/builder-dashboard.theme.ts:117` (interface), `:310` (const with
  `as const satisfies IBuilderDashboardTheme`); its own JSDoc is the reference for the theme
  documentation style. Template binding: `src/builders/dashboard/builder-dashboard.component.html:1`
  (`[class]="elementClass"`) and `:246` (`class="grid-stack"` plus `[class]="theme.canvas"` — the
  precedent for binding a class string through the theme on an element that also carries a static
  class). Theme-slot proof:
  `src/builders/dashboard/builder-dashboard.component.spec.ts:90-101` (`expectSlotRendered`) and
  `:639` (C29, the only slot walk today). The same program's delivered folder
  `src/harness-ui/projects/harness-workspace-picker/theme.ts` and its spec show the
  every-slot-in-its-state walk. Binding for structure; no visual delta is expected.
- **SKILLS:**
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md` (craft only; the
  repository skills and the existing kit win).
- **FACTS:** `src/builders/dashboard/theme.ts` does not exist; the theme is
  `src/builders/dashboard/builder-dashboard.theme.ts` (interface `:117-299`, const `:310-364`, dead
  `confirmOverlay` at `:267` and `:355`). `builder-dashboard.component.ts:59` and `:65` import the
  old module path; `:76` and `:79` hold the palette drag class/selector constants;
  `builder-dashboard.component.html:205` hardcodes the palette drag hook; `:1` binds
  `elementClass`; `src/builders/public-api.ts:8` exports the old module path;
  `builder-dashboard.component.scss:6` names the old module and `:8-10` holds only the `:host`
  rule; `builder-dashboard.component.spec.ts:26-27` import the old path and `:639` is the only
  theme-slot test; `README.md:143` documents `npm test -- --include=...`. The folder carries zero
  off-palette hex and every class string is already a palette utility with dark pairs
  (`builder-dashboard.theme.ts:311-363`).
- **BROWSER:** `not opened` - no rendered screen changes: every class string moves byte for byte,
  the template's only new binding (`[class]="theme.paletteDrag"`) resolves to the same static class
  the host carried, and the story is untouched. The spec proves the rendered classes; a Storybook
  dev-server check of `Libraries/Builders/Dashboard Builder` in light and dark may be noted as
  prose in `REPORT.md` (no screenshots, `POLICY.md` 2026-12-16).
- **GATES:** `npm run test:fast -- --include='**/builder-dashboard.component.spec.ts'`, `npm run
  test:app`, `rtk proxy npm run lint`, `npx tsc -p tsconfig.spec.json --noEmit`, `npx tsc -p
  tsconfig.lib.json --noEmit --sourceMap`, the two contract-gate modes and the parent roadmap gate
  (commands in `checks.md`). Not yours to run: the full suite, `npm run build:lib`,
  `storybook:build`, `build:prod`, Playwright, and any second dev server.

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
   component you need that does not exist: stop and report.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live where
   the repository keeps them (the component `theme.ts`); dark variants included.
6. **Labels never wrap** on tabs, segments and buttons; at narrow widths change the layout (stack),
   not the label.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; accessible names
   unique per row; an icon-only button has a translated `aria-label`; visible focus; contrast at
   least 4.5:1; targets at least 24x24 CSS px; full keyboard operation; `prefers-reduced-motion`
   respected. Do not remove or rewire the existing aria wiring (`role="group"`, `aria-label`,
   `aria-hidden`, the tile `tabindex` and keyboard handler).
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** Loading, empty, error and success for every data-driven view;
   destructive actions confirm; forms validate inline, message tied to the field. The existing
   empty-palette paragraph and delete confirmation stay as they are.
10. **Localization.** Every new or changed string in every locale catalogue the repository ships; no
    raw enum or status value on screen, and an unknown value falls back safely. This change adds no
    string: keep every `component.dashboard.*` key.
11. **No reflex decoration.**
12. **Scope.** Edit only where the task names. Public API, events and timing stay as they are.
13. **Tests and docs travel with the change.** Component tests follow `decaf-angular-testing`:
    render for real, never mock the framework's hooks, a test changes only with the claim it proves.
    Update the component README where the task names it; doc comments follow the common rule on code
    documentation.
14. **Gates.** Run only GATES, in the foreground, one at a time, and report each duration. Run them
    only when the implementation is finished, not during the work. When a gate fails, fix the cause
    and run it again, repeating until it passes; a gate that cannot be made to pass is reported as
    failing with its output, never skipped or weakened. The package manager comes from the lockfile,
    never assumed.
15. **Visual verification.** Per `POLICY.md` (2026-12-16), no BEFORE/AFTER screenshots are produced
    for this program; BROWSER says `not opened` because no rendered screen changes. Typecheck and
    tests passing is not visual verification, and neither is claimed here.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; visual verification `not required - no rendered
screen changes (POLICY.md)` plus any Storybook prose note; kit findings worth a ticket; flagged
decisions.
