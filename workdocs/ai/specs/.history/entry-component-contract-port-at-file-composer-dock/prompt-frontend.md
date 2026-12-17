# Frontend task prompt (complement) — entry component contract port, files slice (at-file composer and dock)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **TARGET:** `src/files/components/at-file-dock/` (`at-file-dock.component.ts:27-44` selector,
  template pair, class and public members) and `src/files/components/at-file-composer/`
  (`at-file-composer.component.ts:36-63`, the same for the composer). The look moves from
  `at-file-dock.component.scss:5-48` and `at-file-composer.component.scss:5-27` into two new
  `theme.ts` files; the rendered copy, DOM structure and aria stay as they are.
- **ANALOG (validated, no screen capture):** `src/harness-ui/workspaces/harness-file-preview/harness-file-preview.component.ts:346`
  (`@Dynamic()` above `@Component`), `:355` (`implements IDecafComponent`), `:357` (`theme`
  property), `:358-359` (host + `NgxMediaService` injects), `:370-378` (`className`, `uid`, `locale`,
  `refreshing`, `enableDarkMode`), `:383` (`elementClass` computed), `:386-391` (media effect inside
  `untracked`); same component's spec `:69-82` (the `NgxMediaService` stub), `:86-91`
  (`expectSlotRendered`), `:299-307` (the dark on/off test). Slot shape with the legacy hook riding
  along the utilities: `src/harness-ui/providers/harness-provider-manager/theme.ts:129-158` and
  `src/harness-ui/providers/harness-provider-manager/harness-provider-manager.component.html:1`
  (`[class]="elementClass()"`), `:5` (`[class]="theme.header"`). Binding for structure; the visual
  delta is none — the same spacing, borders and colours are re-expressed as utilities.
- **KIT / PRIMITIVES:** no new component is composed. The composer keeps its children by tag -
  `ngx-decaf-chat-composer`, `ngx-decaf-at-file-picker`, `ngx-decaf-at-file-dock`
  (`at-file-composer.component.html:5-41`) - and the dark stories keep the shared
  `darkModeTemplate` toggle (`src/stories/utils/dark-mode.ts:31-58`), whose button component the
  dock story already imports (`src/stories/files/at-file-dock.stories.ts:4`). The contract interface
  is `IDecafComponent` (`src/lib/shared/interfaces.ts:194-228`).
- **TOKENS:** Tailwind 4 palette only, exactly as `decaf-angular-styling/SKILL.md:56-79` defines:
  surface `bg-white dark:bg-white/[0.03]`, border `border-gray-200 dark:border-gray-700`, text
  `text-gray-900 dark:text-white`, muted `text-gray-500 dark:text-gray-400`, error
  `text-error-600 dark:text-error-400` (never the inverted muted pair). No hex, no `rgba`, no
  `color-mix`, no `--gx-*` hook. Buttons keep their outline focus indicator
  (`focus-visible:outline-2 focus-visible:outline-offset-1` with a palette outline colour); text-like
  controls keep the single strong focus border pattern (`decaf-angular-styling/SKILL.md:90-96`). One
  semantic base per colour for both palettes, dark text one lighter step
  (`decaf-angular-styling/SKILL.md:71-73`; `gotchas/fix-semantic-colour-contrast-with-one-base-for-both-palettes-and.md`,
  `_rules/clickable-cursor-states.md` in ai-memory).
- **FACTS:** Class strings are `theme.ts`-owned, never spread into templates ad hoc
  (`gotchas/a-delegate-adds-utility-classes-to-a-template-unless-the-prompt-says-the-component-keeps-its-classes-in-theme-ts.md`);
  legacy `*__*` hooks stay inside the slot strings, no new hook (`decaf-angular-styling/SKILL.md:25`);
  theme proof walks every slot through the DOM (`decaf-angular-testing/SKILL.md:62`); the closing
  `Dark mode` story uses `enterDarkMode()` and never a hand-rolled decorator
  (`decaf-angular-storybook/SKILL.md:61-65`, `:175-177`); the composer's `@mermaid` block
  (`at-file-composer.component.ts:113-135`) keeps its diagram and loses the `%%{init: ...}%%` line,
  the same treatment the delivered `harness-provider-manager` port gave its diagram
  (`src/harness-ui/providers/harness-provider-manager/harness-provider-manager.component.ts:257-259`).
- **BROWSER:** no capture; verify in a running Storybook dev server (`npm run storybook`, reuse one
  that is already up, never a second server) - `Libraries/Files/At File Dock` and
  `Libraries/Files/At File Composer` in light and dark, including the composer's picker (type `@`),
  the dock's remove/open actions and the error fallback. Per `POLICY.md` (2026-12-16) the check is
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
   not the label. The dock's path truncates with ellipsis instead of wrapping
   (`at-file-dock.component.scss:22-33`).
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; the dock's
   `role="group"` with its translated name, the remove button's translated `aria-label`, the path
   button's `title`, the error `role="alert"`, the textarea focus pattern and the picker listbox are
   all existing behaviour: do not remove or rewire them. Visible focus on every control; targets at
   least 24x24 CSS px (`dcf-touch-target` where the icon alone sizes the control); full keyboard
   operation.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** The dock's empty state (no indexed mentions) and disabled state render
   nothing; the composer's loading, truncated, disabled and error states stay as they are.
10. **Localization.** Every user-visible string keeps its `at.file.*` key from
    `src/files/locales.ts`; this change adds no string. Static story headings are story content, not
    app copy.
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
