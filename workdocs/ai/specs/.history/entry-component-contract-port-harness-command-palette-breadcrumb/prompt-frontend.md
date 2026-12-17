# Frontend task prompt (complement) — entry component contract port, harness-ui slice (command palette and breadcrumb)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/harness-ui/chat/harness-rewind-confirm/` (the delivered overlay, closest to the
  palette): `harness-rewind-confirm.component.ts:46` (`@Dynamic()`), `:51-52`
  (`templateUrl`/`styleUrl`), `:60` (`implements IDecafComponent`), `:93` (`className`), `:95`
  (`uid` with `generateRandomValue()`), `:97` (`locale` model), `:99` (`refreshing` model), `:101`
  (`enableDarkMode` input), `:111` (`elementClass` computed joining the hook slot with caller
  classes), `:126-130` (dark-palette effect with the `toggleClass` call inside `untracked`).
  `theme.ts` carries the `backdrop` and `dialog` slots as plain class strings with `dark:`
  counterparts; `harness-rewind-confirm.component.html` binds `[class]="theme.backdrop"` on the
  backdrop and `[class]="dialogClasses()"` on the dialog, with `data-testid="rewind-confirm-backdrop"`
  and `data-testid="rewind-confirm"` as the stable hooks. Spec and theme-contract patterns:
  `src/harness-ui/workspaces/harness-file-preview/harness-file-preview.component.spec.ts:69-82`
  (media provider with the `NgxMediaService` stub), `:86-92` (`expectSlotRendered`), `:214-303`
  (theme contract, `IDecafComponent` surface, dark mode); component wiring at
  `harness-file-preview.component.ts:346` (`@Dynamic()`), `:352-353` (`templateUrl`/`styleUrl`),
  `:355` (interface), `:357` (theme property), `:370-384` (the contract members), `:387-390` (the
  dark effect). README section shape: `harness-file-preview/README.md` (`What it is`,
  `Consumer API`, behavior contracts, `Gotchas`, `Spec`).
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`.
- **FACTS — `HarnessCommandPaletteComponent` (`src/harness-ui/command-palette/harness-command-palette.component.ts`,
  415 lines):**
  - Inline template to replace: `:44-97`; inline styles: `:98-194` (14 blocks at 100 (`:host`,
    `display: contents`), 103 (backdrop, fixed inset 0, z-index overlay), 109 (dialog, fixed
    `top: 3rem`, centered, width `min(640px, calc(100vw - 2rem))`, max-height
    `min(70vh, 560px)`, radius `0.875rem`, border, background, elevation shadow), 125 (search
    wrapper, `0.75rem` padding, bottom border), 129 (input, full width, `0.5rem 0.75rem` padding,
    border, radius `0.625rem`, canvas background, primary text, `font: inherit`, `1rem`),
    139 (`:focus-visible` outline 2px focus color, offset 1px), 143 (list, `0.5rem` padding,
    overflow auto, no list style), 149 (option, flex, `0.5rem` gap, `0.5rem 0.75rem` padding,
    radius `0.625rem`, primary text, pointer), 158 (`is-active`, active background), 161
    (`[aria-disabled='true']`, 0.45 opacity, not-allowed cursor), 165 (label, flex 1, ellipsis,
    nowrap), 172 (category, `0.75rem`, capitalize), 178 (shortcut, `0 0.375rem` padding, border,
    radius `0.375rem`, mono font `0.6875rem`, line-height 1.5), 188 (empty, `1rem` padding,
    tertiary text, centered)); no media block; no `host` metadata; selector `:41`; `OnPush`
    already `:43`; class `:196-415`; `nextPaletteInstance` `:19`; `instanceId` `:199`.
  - Public surface to preserve: inputs `commands` `:203` (default `[]`), `label` `:205`
    (`'Command palette'`), `placeholder` `:207` (`'Search commands'`), `emptyLabel` `:209`
    (`'No matching commands'`); model `open` `:212`; outputs `commandSelected` `:214`, `dismissed`
    `:216`; signals `query` `:219`, `activeIndex` `:221`; `listId` `:224`; computeds `filtered`
    `:227`, `activeDescendant` `:237`; constructor effect `:243-257` (focus/select the input on
    open, reset the query on close); methods `optionId` `:264`, `setActive` `:273`, `onQuery`
    `:283`, `onInputKeydown` `:293`, `move` `:339`, `select` `:352`, `close` `:364`, `toggle`
    `:376`, `onDocumentKeydown` `:387`; private `matches` `:403`. Class JSDoc `:21-39`; keep it
    current.
  - Template markers to keep: `@if (open())` root with the backdrop div
    `(pointerdown)="close()" aria-hidden="true"` `:46` and the dialog
    `role="dialog" aria-modal="true" [attr.aria-label]="label()"` `:47`; search wrapper and the
    input (`role="combobox"`, `autocomplete="off"`, `spellcheck="false"`,
    `aria-autocomplete="list"`, `aria-expanded="true"`, `[attr.aria-controls]="listId"`,
    `[attr.aria-activedescendant]="activeDescendant()"`,
    `[attr.aria-label]`/`[attr.placeholder]` from `placeholder()`, `[value]="query()"`,
    `(input)="onQuery($event)"`, `(keydown)="onInputKeydown($event)"`) `:49-65`; `ul role="listbox"
    [id]="listId" [attr.aria-label]="label()"` `:67`; empty `li role="presentation"` `:69`; option
    `li role="option" tabindex="-1" [id]="optionId(i)" [class.is-active]="i === activeIndex()"
    [attr.aria-selected]="i === activeIndex()" [attr.aria-disabled]="command.disabled ? 'true' :
    null" (click)="select(command)" (keydown.enter)="select(command)" (mousemove)="setActive(i)"`
    `:72-83`; label span `:84`; conditional category span `:85-87`; conditional `kbd` `:88-90`.
  - Styles to rebuild as palette utilities: backdrop scrim (current `color-mix(in srgb,
    CanvasText 32%, transparent)` → `bg-black/40`, the rewind-confirm precedent); dialog surface;
    search field with the styling skill's text-field focus pattern
    (`focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden
    dark:focus:border-primary-300`) instead of the current outline; option row with the
    `focus-visible:outline-*` ring kept; active option `bg-primary-50 text-primary-500
    dark:bg-primary-500/[0.12] dark:text-primary-400`; muted text
    `text-gray-500 dark:text-gray-400`; borders `border-gray-200 dark:border-gray-700`; the
    disabled cue keyed on `aria-disabled` (`aria-disabled:opacity-45
    aria-disabled:cursor-not-allowed`); exact geometry: `top-12`, `z-[1000]`/`z-[1001]`,
    `w-[min(640px,calc(100vw-2rem))]`, `max-h-[min(70vh,560px)]`, `rounded-[0.875rem]`,
    `rounded-[0.625rem]`, `rounded-[0.375rem]`, `p-3`/`p-2`/`px-3 py-2`, `text-xs`,
    `text-[0.6875rem]`, `font-mono`. Off-palette to delete: 10 `color-mix` occurrences, 29
    `--dcf-alias-*` references, 11 CanvasText and 2 Highlight keywords; there is no hex.
  - Theme shape to build (11 slots, no record): `root` (the dialog), `backdrop`, `search`,
    `input`, `list`, `empty`, `option`, `optionActive`, `label`, `category`, `shortcut`; every
    hook class carries the `dcf-` prefix (`dcf-harness-command-palette`,
    `dcf-harness-command-palette__option`, `dcf-harness-command-palette__option--active`, ...);
    `optionActive` repeats every base class of `option` and adds the active weight.
  - Id derivation: `listId` becomes a computed over `uid()`; `optionId(i)` returns
    `` `${uid()}-option-${i}` ``; `nextPaletteInstance` and `instanceId` are removed.
  - Testids to render (9 static, no dynamic): `command-palette` (dialog), `command-palette-backdrop`,
    `command-palette-input`, `command-palette-list`, `command-palette-empty`,
    `command-palette-option` (every option), `command-palette-option-label`,
    `command-palette-option-category`, `command-palette-option-shortcut`. No project-authored id
    exists, so no `dcf-` id work.
  - Spec to update: `harness-command-palette.component.spec.ts` (246 lines, 10 tests; the class
    imported from the barrel `:4`; selector helpers `:25-31` and `:40-54`; the `PLATFORM_ID`
    provider `:67`; class queries at `:26`, `:30`, `:78`, `:85`, `:94`, `:105`, `:208-209`,
    `:222-223`, `:227-228`, `:232-233`, `:243`). Replace the class queries with the testids,
    assert the active state through `optionActive`, add the theme-contract test (11 slots through
    the DOM from `harnessCommandPaletteTheme`), the `IDecafComponent`-surface test and the
    dark-mode test with an `NgxMediaService` stub (patterns above).
  - Story to keep current: `src/stories/harness-ui/harness-command-palette.stories.ts` (114 lines;
    module JSDoc `:9-15`; meta `:19-35`; `Default` `:40`; `Closed` `:42`; `Hr` `:47`; `Empty`
    `:52`; `Disabled` `:57`; `Filter` `:62-71`; `Keyboard` `:73-83`; `Dismiss` `:85-94`; `Dark
    mode` `:96-114`). Keep all 9 exports and the closing `Dark mode`, re-pointing the
    `Filter`/`Keyboard`/`Dismiss` selectors (`.harness-palette__input` at 65-66/76/88, `__option`
    at 68, `__label` at 69) to `command-palette-input`, `command-palette-option` and
    `command-palette-option-label`; its 3-test story spec stays unchanged.
  - Demo consumer to re-point (selectors only): `src/app/pages/harness/command-palette/command-palette.page.spec.ts`
    (169 lines; `.harness-palette` `:49`, `.harness-palette__input` `:53`,
    `.harness-palette__option` `:119`/`:126`/`:156`, `__label` `:128`, `__empty` `:135`). The page
    itself (`command-palette.page.ts`, `command-palette.page.html`) is untouched.
- **FACTS — `HarnessBreadcrumbComponent` (`src/harness-ui/shell/harness-breadcrumb.component.ts`,
  130 lines, moves to `src/harness-ui/shell/harness-breadcrumb/`):**
  - Inline template `:25-50`; inline styles `:51-109` (8 blocks at 53 (`:host`, `display: block;
    min-width: 0`), 57 (ordered list, flex wrap, `0.25rem` gap, no margins/padding/list style,
    `0.8125rem`), 67 (item, inline-flex, `0.25rem` gap, min-width 0), 73 (link, inline-flex,
    `max-width: 18ch`, `2px 4px` padding, no border, radius `0.375rem`, transparent background,
    secondary text, inherited font, no underline, nowrap, ellipsis, pointer), 89 (`:hover`, hover
    background, primary text), 93 (`:focus-visible`, 2px focus outline, offset 2px), 97 (current,
    `max-width: 32ch`, ellipsis, nowrap, primary text, `font-weight: 600`), 105 (separator,
    tertiary text)); no media block; no `host` metadata; selector `:22`; `OnPush` already `:24`;
    class `:111-130`; inputs `items` `:113` (default `[]`), `label` `:115` (`'Breadcrumb'`); output
    `navigate` `:118`; method `select` `:126`.
  - Template markers to keep: `nav [attr.aria-label]="label()"` `:26`; `ol` list `:27`; the loop
    `@for (item of items(); track item.id; let last = $last)` `:28`; the item `li` `:29`; the
    non-current non-last branch `:30-39` (anchor with `[href]` when present, native `button
    type="button"` otherwise, both `(click)="select($event, item)"`); the current branch
    `<span aria-current="page">` `:41`; the `aria-hidden` separator `:43-45`.
  - Theme shape to build (6 slots, no record): `root` (nav), `list`, `item`, `link`, `current`,
    `separator`; hook classes `dcf-harness-breadcrumb`, `dcf-harness-breadcrumb__list`, `__item`,
    `__link`, `__current`, `__separator`; the `link` slot serves both the anchor and the button
    branch (borderless, transparent background, inherited font) and carries the
    `focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2
    focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400` outline and its
    hover pair.
  - Testids to render (6 static): `breadcrumb` (nav), `breadcrumb-list`, `breadcrumb-item`,
    `breadcrumb-link` (anchor and button), `breadcrumb-current`, `breadcrumb-separator`.
  - Off-palette to delete: 3 `color-mix` occurrences (`:81`, `:90`, `:106`), 9 `--dcf-alias-*`
    references, 5 CanvasText and 1 Highlight keyword; no hex.
  - Spec to move and update: `harness-breadcrumb.component.spec.ts` (106 lines, 6 tests; imported
    from the barrel `:3`; class queries `:44`, `:58`, `:68`, `:80`, `:88`, `:100`). Replace them
    with the testids, add the theme-contract test (6 slots through the DOM from
    `harnessBreadcrumbTheme`), the `IDecafComponent`-surface test and the dark-mode test.
  - Story unchanged: `src/stories/harness-ui/harness-breadcrumb.stories.ts` (93 lines;
    `Default` `:53`, `Buttons` `:55`, `SingleItem` `:60`, `Empty` `:65`, `LongContent` `:70`,
    `Dark mode` `:75-93`; no play selects a class).
- **FACTS — shared:**
  - Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`); media service:
    `src/lib/services/media/media.service.ts:39` (`NgxMediaService`, `isDarkModeSignal`,
    `toggleClass`); palette class constant: `src/lib/shared/constants.ts:297`
    (`DARK_PALETTE_CLASS: 'dcf-palette-dark'`).
  - Testing harness: `src/harness-ui/testing/harness-ui-testing.ts:54` (`createTranslateStub`),
    `:118` (`harnessTestProviders`), `:151` (`mountHarness`), `:168` (`harnessRoot`), `:199`
    (`normalizeText`).
  - Types (unchanged): `src/harness-ui/types.ts:35` (`HarnessBreadcrumbItem`), `:51`
    (`HarnessCommandCategory`), `:60` (`HarnessCommand`).
  - Consumers: `src/harness-ui/public-api.ts:3` (breadcrumb export, moves to the folder path) and
    `:4` (palette export, unchanged); the palette demo page import
    `src/app/pages/harness/command-palette/command-palette.page.ts:11` (unchanged).
  - Story utilities: `darkModeTemplate` at `src/stories/utils/dark-mode.ts:1`; `getStoryMeta` at
    `src/stories/utils/story-meta.ts:34`.
  - i18n: neither component renders a translated key today; the palette's four label inputs and
    the breadcrumb `label` keep their English defaults; `src/lib/i18n/data/en.json` and `pt.json`
    are not touched.
  - The contract stays local: both components keep their native elements (input, buttons, anchors,
    lists); no `src/lib`-relative import and no library primitive replaces them.
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository
  that is already up; never start a second one) and walk `Components/Harness/Command Palette`
  (open via the story trigger and Ctrl/Cmd+K, filter, arrow navigation, Enter selection, disabled
  command, empty query, Escape and backdrop dismissal) and `Components/Harness/Breadcrumb` (anchor
  and button trails, current item, single item, empty trail, long content) in light and dark,
  including each `Dark mode` story rendering dark. Record the result as prose in `REPORT.md` (no
  screenshots, per `POLICY.md`, 2026-12-16). A state that cannot be reached is reported, never
  faked.
- **GATES:** `npm run test:fast -- --include='**/command-palette/harness-command-palette.component.spec.ts' --include='**/shell/harness-breadcrumb.component.spec.ts' --include='**/harness-command-palette.stories.spec.ts' --include='**/harness-breadcrumb.stories.spec.ts'`;
  `npm run test:app`; `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-command-palette-breadcrumb/check-harness-command-palette-breadcrumb-contract.mjs [--contract]`;
  `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`.
  Not yours: the full lib suite, `npm test`, `npm run test:all`, `npm run build:lib`,
  `storybook:build`, Playwright e2e, and a second dev server (the app server is only `npm start`
  on port 8110, reused when it answers).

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
   `DECISION FLAGGED FOR REVIEW`, never a silent choice. The pairing scope is settled; implement it
   as written.
4. **Kit first, visual overrides stay local.** The palette keeps its native backdrop button/dialog
   pattern, input, list and option rows; the breadcrumb keeps its nav, ordered list, anchors,
   buttons and spans. No library primitive replaces them, and no new host method, primitive,
   wrapper or global stylesheet is added when the analog or the kit has one. The looks live in the
   component `theme.ts` files and the `.scss` host blocks.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live in
   `theme.ts` and the template. Dark variants included. Palette only: no off-palette hex, no
   `color-mix` literal, no `--dcf-alias-*` fallback, no Canvas/CanvasText/Highlight/ActiveText/
   GrayText/Mark/LinkText keyword, no new colour, no runtime `hsl()`/`[style.*]`. All
   project-authored hook class names carry the `dcf-` prefix and the component name
   (`dcf-harness-command-palette-*`, `dcf-harness-breadcrumb-*`); Tailwind utilities are exempt.
6. **Layout geometry stays.** The palette's `top: 3rem`, dialog width/height caps, the three
   radii, the paddings, the shortcut `0.6875rem` mono text and the category `0.75rem`; the
   breadcrumb's `0.8125rem` list, the `18ch`/`32ch` truncation widths, the `0.25rem` gaps and the
   `2px 4px` link padding come from the current stylesheets and become exact arbitrary/vocabulary
   utilities.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; keep the
   palette's dialog/combobox/listbox/option roles, `aria-activedescendant`, `aria-selected`,
   `aria-disabled`, the backdrop `aria-hidden` and the `kbd` hint; keep the breadcrumb's labelled
   nav, `aria-current="page"` and `aria-hidden` separators. Every focusable control keeps a visible
   focus indicator (the text input uses the text-field pattern; buttons, options and links keep the
   `focus-visible` outline); contrast stays at least 4.5:1 in light and dark.
8. **Cursor.** `pointer` on the option rows and the breadcrumb links; the disabled option keeps the
   `aria-disabled` cue (muted via the aria variant) and the not-allowed cursor.
9. **States and feedback.** Light/dark, palette open/closed, empty query, filtered, no match,
   active option, disabled command; breadcrumb with anchors, with buttons, explicit current, single
   item, empty trail, long/overflowing trail; focus-visible and hover.
10. **Localization.** No string is invented: the palette's `label`/`placeholder`/`emptyLabel` and
    the breadcrumb's `label` keep their inputs and English defaults; no `harness.*` key is added and
    no catalog is edited.
11. **No reflex decoration:** no tracked-out caps eyebrow, no numbering, no gradient wash. The
    command list and the trail are the identity.
12. **Scope.** Edit only where the task names. The selectors, the inputs/models/outputs, the
    signal/computed/method surfaces, the testids, aria wiring and defaults stay as the plan writes
    them; the additions are the `IDecafComponent` surface, the theme slots and the testids.
13. **Tests and docs travel with the change.** Component tests follow the repository's test skill:
    render for real, never mock the framework's hooks, a test changes only with the claim it
    proves. Write/update each component README where the repository keeps it; doc comments follow
    the common rule on code documentation.
14. **Gates.** Run only GATES, in the foreground, one at a time, and report each duration. Run them
    only when the implementation is finished, not during the work. When a gate fails, fix the cause
    and run it again, repeating until it passes; a gate that cannot be made to pass is reported as
    failing with its output, never skipped or weakened. The package manager comes from the lockfile,
    never assumed. The full lib suite, heavy builds and the owner's dev server are not yours to run
    unless GATES lists them.
15. **Visual verification, per BROWSER.** A task that changes a screen is verified by walking it in
    the dev engine: check for a live one first and never start a second on the same data; walk a
    wide and a 390 px width, light and dark (a dark check must render dark), plus a keyboard walk
    (Cmd/Ctrl+K, arrows, Home/End, Enter, Escape; Tab through the breadcrumb links). Stop what you
    started, by PID only. Record the result as prose in `REPORT.md` (e.g. "checked in the Storybook
    dev server: the palette filters and selects by keyboard, the disabled command does not emit,
    and both Dark mode stories render dark"). No screenshots are produced, stored or indexed
    (`POLICY.md`, 2026-12-16). If the app cannot be run, stop short of claiming done: report
    `not visually verified` with the reason.
16. **Visual verification is not typecheck.** Typecheck and tests passing is not visual
    verification.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; the visual-check note (what was seen in the
Storybook dev server, light and dark) or `not visually verified - check <list>`; kit findings worth
a ticket; flagged decisions. No screenshot paths (`POLICY.md`, 2026-12-16).

### Reviewer focus (when this prompt goes to the reviewer)

Check the diff against ANALOG and the rules above, not against taste: a kit primitive bypassed, a
hard-coded value, `color-mix`, a `--dcf-alias-*` fallback, a Canvas/CanvasText/Highlight/ActiveText/
GrayText/Mark/LinkText keyword, a runtime `hsl()`/`[style.*]`, a missing state, a missing English
default, an inaccessible name, lost focus, a test that mocks instead of rendering, a claim of
visual correctness with no stated visual check, a testid, role or aria attribute dropped, the
palette keyboard/filter/dismissal behavior changed, the palette ids no longer unique per instance,
the breadcrumb link/button/current rendering changed, any leftover `.harness-palette__*`/
`.harness-breadcrumb__*` selector or `is-active` class belonging to these components, any component
class rule, media query or colour left in an `.scss`, and any invented copy for the existing
defaults.
