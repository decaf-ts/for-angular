# Frontend task prompt (complement) — entry component contract port, files slice (at-file picker and settings)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **TARGET:** `src/files/components/at-file-picker/` (`at-file-picker.component.ts:30-49` selector,
  template pair, class and public members; `:74-112` the behaviour methods) and
  `src/files/components/at-file-settings/` (`at-file-settings.component.ts:27-38` selector, template
  pair, class, input and service injections; `:69-80` the rules computed and workspace gate;
  `:86-244` the behaviour methods). The look moves from `at-file-picker.component.scss:5-78` and
  `at-file-settings.component.scss:5-163` into two new `theme.ts` files; the rendered copy, DOM
  structure and aria stay as they are.
- **ANALOG (validated, no screen capture):** `src/files/components/at-file-dock/at-file-dock.component.ts:36`
  (`@Dynamic()` above `@Component`), `:40` (`styleUrl`), `:44-46` (`implements IDecafComponent`,
  `theme` property), `:57-79` (`className`, `uid`, `locale`, `refreshing`, `enableDarkMode`,
  `elementClass`), `:81-88` (media effect inside `untracked`); same component's spec `:8-24` (the
  `NgxMediaService` stub), `:26-33` (`expectSlotRendered`), `:117-158` (slot walk, surface and dark
  tests). Slot shape with the legacy hook riding along the utilities:
  `src/files/components/at-file-dock/theme.ts:38-43` (four slots, twice-paired palette utilities) and
  `at-file-composer/theme.ts` in the same entry. Binding for structure; the visual delta is none -
  the same spacing, borders and colours are re-expressed as utilities.
- **KIT / PRIMITIVES:** no new component is composed. The picker keeps its `role="group"`/
  `role="listbox"`/`role="option"` semantics (`at-file-picker.component.html:1-21`) and the settings
  panel keeps its `role="tablist"`/`role="tab"`/`role="alert"`/`role="status"` controls
  (`at-file-settings.component.html:43`, `:154`, `:161`). The dark stories keep the shared
  `darkModeTemplate` frame and in-canvas toggle (`src/stories/utils/dark-mode.ts:26-58`), entering
  through `enterDarkMode()` (`:67-73`); stories are built through `getStoryMeta`
  (`src/stories/utils/story-meta.ts:34`). The contract interface is `IDecafComponent`
  (`src/lib/shared/interfaces.ts:194-230`). The settings story stubs `AtFileService` through the
  `getStoryMeta` providers, the repo pattern in `src/stories/diagrams/graph-nodes.stories.ts:38` and
  `src/stories/diagrams/workflow-execution-list.stories.ts:42-55`.
- **TOKENS:** Tailwind 4 palette only, exactly the pairs the delivered dock theme already renders
  (`src/files/components/at-file-dock/theme.ts:39-43`): surface `bg-white dark:bg-white/[0.03]`,
  border `border-gray-200 dark:border-gray-700`, strong text `text-gray-900 dark:text-white`,
  muted `text-gray-500 dark:text-gray-400` (`src/stories/utils/dark-mode.ts:46`, `:57`), error
  `text-error-600 dark:text-error-400`, focus outline `outline-primary-500
  dark:outline-primary-400` (dock slots 40-42). No hex, no `rgba`, no `color-mix`, no `--gx-*` hook;
  the picker's panel shadow becomes a stock shadow utility, never a literal. Buttons keep their
  outline focus indicator (`focus-visible:outline-2 focus-visible:outline-solid
  focus-visible:outline-offset-*`), text-like controls the repo's single focus pattern.
- **FACTS:** Class strings are `theme.ts`-owned, never spread into templates ad hoc; legacy `*__*`
  hooks stay inside the slot strings, no new hook (the composer spec selects
  `.at-file-picker`, `.at-file-picker__name`, `.at-file-picker__status` -
  `at-file-composer.component.spec.ts:144`, `:165-167`, `:350`). One `[class]` binding per element:
  the active row and active tab use a ternary between two theme slots (`row`/`rowActive`,
  `tab`/`tabActive`), never `[class.x]` beside `[class]`. Theme proof walks every slot through the
  DOM (`at-file-dock.component.spec.ts:26-33`); the closing `Dark mode` story uses
  `enterDarkMode()` and never a hand-rolled decorator (`src/stories/utils/dark-mode.ts:67-73`).
- **BROWSER:** no capture; verify in a running Storybook dev server (`npm run storybook`, reuse one
  that is already up, never a second server) - `Libraries/Files/At File Picker` and
  `Libraries/Files/At File Settings` in light and dark, including the picker's query/empty/truncated
  states and the settings panel's scope tabs and rule rows. Per `POLICY.md` (2026-12-16) the check is
  prose in `REPORT.md`; no screenshot is produced, stored or indexed.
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
6. **Labels never wrap** on tabs, segments and buttons; at narrow widths change the layout (stack),
   not the label. The picker's path truncates with ellipsis instead of wrapping (today
   `at-file-picker.component.scss:49-56`).
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; the picker's
   listbox with `aria-activedescendant`/`aria-selected` and non-tabbable rows, its translated
   `at.file.picker.*` labels, the settings panel's tablist/tab roles with `aria-selected`, its
   translated `aria-label`s, the `role="alert"` error and the saving `role="status"` are all existing
   behaviour: do not remove or rewire them. Visible focus on every control; targets at least 24x24
   CSS px (`dcf-touch-target` where the icon alone sizes the control); full keyboard operation.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** The picker's loading, empty and truncated lines, its disabled guard and
   its active-row reset stay as they are; the settings panel's global/workspace scopes, the active
   tab, the empty rules list, the saving status and the error alert stay as they are.
10. **Localization.** Every user-visible string keeps its `at.file.*` key from
    `src/files/locales.ts` (`at.file.picker.*`, `at.file.settings.*`); this change adds no string.
    Static story headings are story content, not app copy.
11. **No reflex decoration.**
12. **Scope.** Edit only where the task names. Public API, events and timing stay as they are.
13. **Tests and docs travel with the change.** Component tests follow `decaf-angular-testing`:
    render for real, never mock the framework's hooks, a test changes only with the claim it proves.
    The two READMEs and the theme JSDoc ship in the same change; doc comments follow the common rule
    on code documentation.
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
