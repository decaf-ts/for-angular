# Frontend task prompt (complement) — entry component contract port, harness-ui slice (rail and shell)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/harness-ui/workspaces/harness-file-preview/` is the closest delivered analog for
  the contract wiring: `harness-file-preview.component.ts:346` (`@Dynamic()`), `:352-353`
  (`templateUrl`/`styleUrl`), `:355` (`implements IDecafComponent`), `:357` (theme property),
  `:370-384` (`className`/`uid`/`locale`/`refreshing`/`enableDarkMode`), `:387-390` (dark-palette
  effect with `toggleClass` inside `untracked`); spec `:69-82` (media provider with the
  `NgxMediaService` stub), `:86-92` (`expectSlotRendered`), `:214-303` (theme contract,
  `IDecafComponent` surface, dark mode); README section shape
  (`What it is`, `Consumer API`, behavior contracts, `Gotchas`, `Spec`).
  `src/harness-ui/graph/graph-canvas/theme.ts:22` documents the breakpoint convention and `:138`
  (`max-[480px]:p-2`) and `:168` (`max-[900px]:grid-cols-[minmax(0,1fr)]`) carry it, with
  `graph-canvas.component.spec.ts:530-531` asserting the literals from the theme constant.
  `src/harness-ui/chat/harness-rewind-confirm/` supplies the backdrop/testid pattern
  (`theme.ts` `backdrop` slot `bg-black/40`; `harness-rewind-confirm.component.html` binds
  `[class]="theme.backdrop"` with `data-testid="rewind-confirm-backdrop"`). The grid/palette
  precedent for page surfaces is `src/harness-ui/board/harness-board-page/theme.ts:187`
  (`bg-gray-50 ... dark:bg-gray-950`) and `:241` (drawer surface `bg-white ... dark:bg-white/[0.03]`).
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`.
- **FACTS — `HarnessRailComponent` (`src/harness-ui/shell/harness-rail.component.ts`, 174 lines,
  moves to `src/harness-ui/shell/harness-rail/`):**
  - Inline template `:24-53`; inline styles `:54-152` (13 blocks: `:host` at 56-59 `display:
    block; height: 100%`; nav 60-69 flex column, centered, `0.25rem` gap, full height, `0.5rem`
    vertical padding, rail surface background, 1px right border; list 70-78; item 79-81; button
    82-99 relative flex center `44px` square, transparent, `0.625rem` radius, secondary text,
    `font: inherit`, pointer, 120ms colour transition; hover 100-103; focus-visible 104-107 2px
    outline offset 2px; `is-active` 108-111 brand-soft background and brand text; disabled
    112-115 opacity 0.45 not-allowed; glyph 116-120 `1.125rem` uppercase; badge 121-134 absolute
    top/right 2px, min-width 16px, `999px` radius, danger background, on-danger text,
    `0.625rem`/600/16px line height; `@media (max-width: 768px)` 135-145 row + space-around + no
    right border; `@media (prefers-reduced-motion: reduce)` 146-150); no `host` metadata;
    selector `:21`; `OnPush` already `:23`; class `:154-174`.
  - Public surface to preserve: `items` `:156` (default `[]`), `label` `:158` (`'Primary'`),
    `itemActivated` `:161`, `activate` `:168-173`.
  - Template markers to keep: `nav [attr.aria-label]="label()"` `:25`; `ul role="list"` `:26`;
    `@for (item of items(); track item.id)` `:27`; `li` `:28`; `button type="button"` `:29` with
    `[class.is-active]="item.active"` `:32`, `[disabled]="item.disabled"` `:33`,
    `[attr.aria-current]="item.active ? 'page' : null"` `:34`,
    `[attr.aria-label]="item.ariaLabel || item.label"` `:35`, `(click)="activate(item)"` `:36`;
    `aria-hidden` glyph `:38-44` (icon or `item.label.charAt(0)`); badge shown only when not
    `null`/`undefined`/`''` `:45-47`.
  - Off-palette to delete: 4 `color-mix` occurrences, 15 `--dcf-alias-*` references, Canvas 3,
    CanvasText 5, Highlight 2, ActiveText 1; no hex. Remove the `is-active` state class.
  - Theme shape to build (7 slots): `root` (nav), `list`, `item`, `button`, `buttonActive`
    (repeats every base `button` class and keeps the active surface on hover), `glyph`, `badge`;
    hook classes `dcf-harness-rail`, `dcf-harness-rail__list`, `__item`, `__button`,
    `__button--active`, `__glyph`, `__badge`. Muted text `text-gray-500 dark:text-gray-400`,
    surface `bg-white dark:bg-white/[0.03]`, border `border-gray-200 dark:border-gray-700`, text
    `text-gray-900 dark:text-white`, active `bg-primary-50 text-primary-500
    dark:bg-primary-500/[0.12] dark:text-primary-400`, badge `bg-error-500 text-white`; keep the
    44px box and the `focus-visible:outline-*` ring; narrow layout via `max-[768px]:` utilities;
    delete the reduced-motion block (the styling skill's global guard owns it).
  - Testids to render (6 static): `harness-rail` (nav), `harness-rail-list`, `harness-rail-item`
    (every item), `harness-rail-button` (every button), `harness-rail-glyph`,
    `harness-rail-badge`. No project-authored id exists, so no `dcf-` id work.
  - Spec to move and update: `harness-rail.component.spec.ts` (100 lines, 5 tests; imported from
    the barrel `:3`; class queries `:25`, `:43`, `:46`, `:51`, `:63`, `:71`). Replace them with the
    testids, assert the active state through `buttonActive`, add the theme-contract test (7 slots
    through the DOM from `harnessRailTheme`), the `IDecafComponent`-surface test and the dark-mode
    test with an `NgxMediaService` stub.
  - Story unchanged except its selectors: `src/stories/harness-ui/harness-rail.stories.ts` (78
    lines; meta title `Components/Harness/Rail` `:31`; `Default` `:48`, `States` `:50-53`, `Empty`
    `:55-58`, `Dark mode` `:60-78`; no play). Keep all 4 exports and `Dark mode`; its 3-test story
    spec stays unchanged.
- **FACTS — `HarnessShellComponent` (`src/harness-ui/shell/harness-shell.component.ts`, 312 lines,
  moves to `src/harness-ui/shell/harness-shell/`):**
  - `host` metadata `:26-35` to remove: `class: 'harness-ui'`, `data-testid="harness-shell"`, the
    `data-sidebar`/`data-inspector` attributes and the `harness-shell--sidebar-hidden`/
    `--inspector-hidden`/`--inspector-drawer-open`/`--dock-hidden` state classes; bind them on the
    template root instead (`data-testid`, the four `data-*` state attributes; drop `harness-ui`).
  - Inline template `:36-81`: grid root `:37`; rail region `:38-40` (`ng-content
    select="[harnessRail]"`); topbar header `:41-43`; sidebar aside `:44-46` with
    `[attr.aria-label]="sidebarLabel()"`; main `:47-49` (default `ng-content`); inspector aside
    `:50-61` with `id="harness-shell-inspector"`, `[attr.aria-label]="inspectorLabel()"` and the
    close button `:51-59` (aria-label/title from `inspectorCloseLabel()`, `✕` aria-hidden); dock
    footer `:62-64`; `@if (showInspector())` `:65-79` with the `aria-hidden` backdrop `:66` and the
    toggle `:67-78` (`data-testid="inspector-toggle"` `:70`, `aria-controls="harness-shell-inspector"`
    `:71`, `[attr.aria-expanded]="mobileInspectorOpen()"` `:72`, aria-label/title from
    `inspectorLabel()`, `▤` aria-hidden).
  - Inline styles `:82-288` (23 blocks: `:host` 84-88 `display: block; height: 100%; color:
    var(--dcf-alias-text-primary, CanvasText)`; grid 89-107 with columns
    `64px 264px minmax(0,1fr) 336px`, rows `52px minmax(0,1fr) auto`, areas
    `'rail topbar topbar topbar' / 'rail sidebar main inspector' / 'rail dock dock dock'`,
    canvas background; rail 108-114; topbar 115-124; sidebar 125-132; main 133-138; inspector
    139-146; dock 147-154; hidden-state host rules 155-174; `@media (max-width: 1280px)` 175-197
    three columns + fixed inspector overlay; `@media (max-width: 1024px)` 198-202 56px rail;
    `@media (max-width: 768px)` 203-286 single column, regions hidden, toggle/close/backdrop
    drawer rules); no `host` metadata beyond the block above; selector `:23`; `OnPush` already
    `:25`; class `:290-312`.
  - Public surface to preserve: `showSidebar` `:292`, `showInspector` `:294`, `showDock` `:296`
    (all `true`); `sidebarLabel` `:298` (`'Context'`), `inspectorLabel` `:300` (`'Inspector'`),
    `inspectorCloseLabel` `:301` (`'Close inspector'`, add its missing JSDoc);
    `mobileInspectorOpen` `:303`; `toggleMobileInspector` `:305-307`;
    `closeMobileInspector` `:309-311`.
  - Theme shape to build (13 slots): `root` (grid + canvas/text colours + the geometry custom
    properties `--dcf-harness-shell-rail-width`/`-sidebar-width`/`-inspector-width`/
    `-topbar-height` with their current fallbacks and the three `max-[*]:` variants),
    `sidebarTrackHidden` (`[--dcf-harness-shell-sidebar-width:0px]`), `inspectorTrackHidden`
    (`[--dcf-harness-shell-inspector-width:0px]`), `rail`, `topbar`, `sidebar` (with
    `max-[768px]:hidden`), `main`, `inspector` (fixed overlay at 1280px and below, hidden at
    768px and below), `inspectorDrawer` (base `inspector` without the mobile hide), `dock` (with
    `max-[768px]:hidden`), `toggle` (`hidden max-[768px]:inline-flex`), `close` (`hidden
    max-[768px]:inline-flex`), `backdrop` (`hidden max-[768px]:block bg-black/40`). Hook classes
    `dcf-harness-shell`, `__rail`, `__topbar`, `__sidebar`, `__main`, `__inspector`,
    `__inspector--drawer`, `__dock`, `__inspector-toggle`, `__inspector-close`,
    `__inspector-backdrop`, `--sidebar-track-hidden`, `--inspector-track-hidden`. Canvas
    `bg-gray-50 dark:bg-gray-950`; chrome regions `bg-white dark:bg-white/[0.03]`; borders
    `border-gray-200 dark:border-gray-700`; text `text-gray-900 dark:text-white`; focus rings
    `focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2
    focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400`; 44px toggle box.
    Avoid same-variant conflicting display utilities: compose mutually exclusive class strings
    for the drawer (closed -> `inspector`, open -> `inspectorDrawer`) rather than stacking
    `max-[768px]:hidden` with `max-[768px]:block`.
  - State to render on the root: `data-testid="harness-shell"`,
    `data-sidebar`/`data-inspector`/`data-dock` = `'open' | 'closed'`, `data-drawer` =
    `'open' | 'closed'`; `elementClass()` joins the root slot, the active track slots and caller
    classes. Testids to add (9 static): `harness-shell`, `harness-shell-rail`,
    `harness-shell-topbar`, `harness-shell-sidebar`, `harness-shell-main`,
    `harness-shell-inspector`, `harness-shell-dock`, `harness-shell-inspector-close`,
    `harness-shell-inspector-backdrop`; keep `inspector-toggle`.
  - Spec to move and update: `harness-shell.component.spec.ts` (260 lines, 13 tests; the source
    reader `componentStyles()` `:43-45` is deleted; class queries `:77-82`, `:89-90`, `:96-97`,
    `:177`, `:186`, `:195`, `:211`, `:229`; host-class assertions `:104-147`; media assertions
    `:157-171` and `:245-259`). Replace the class/host queries with the testids and the data
    attributes, assert the breakpoint literals (`max-[1280px]:`, `max-[1024px]:`,
    `max-[768px]:`) and the geometry custom properties from `harnessShellTheme`, add the
    theme-contract test (13 slots through the DOM from the theme constant), the
    `IDecafComponent`-surface test and the dark-mode test.
  - Story to keep current: `src/stories/harness-ui/harness-shell.stories.ts` (143 lines; meta
    `:16-34`; `renderShell` `:39-80`; `Default` `:82`; `SidebarHidden` `:86`; `InspectorHidden`
    `:92`; `DockHidden` `:98`; `CustomLabels` `:104`; `MobileDrawer` `:114-126`; `Dark mode`
    `:128-143`). Keep all 7 exports and `Dark mode`; re-point the `MobileDrawer` play's close
    selection (`:123`) to `harness-shell-inspector-close` and its host class assertion (`:122`) to
    `data-drawer="open"`/`"closed"` on `[data-testid="harness-shell"]`; the toggle selection
    (`:118`) stays `[data-testid="inspector-toggle"]`; its 3-test story spec stays unchanged.
- **FACTS — shared:**
  - Contract interface: `src/lib/shared/interfaces.ts:187` (`IDecafComponent`); media service:
    `src/lib/services/media/media.service.ts:39` (`NgxMediaService`, `isDarkModeSignal`,
    `toggleClass`); palette class constant: `src/lib/shared/constants.ts:297`
    (`DARK_PALETTE_CLASS: 'dcf-palette-dark'`); random id: `src/lib/shared/helpers.ts:352`
    (`generateRandomValue`).
  - Testing harness: `src/harness-ui/testing/harness-ui-testing.ts:54` (`createTranslateStub`),
    `:151` (`mountHarness`), `:168` (`harnessRoot`); the `isSignal` helper is imported from
    `@angular/core`.
  - Types (unchanged): `src/harness-ui/types.ts:6` (`HarnessRailItemId`), `:13`
    (`HarnessRailItem`); rail items can be built by `src/harness-ui/shell/harness-destinations.ts:163`
    (`buildHarnessRailItems`, unchanged).
  - Consumers: `src/harness-ui/public-api.ts:1` (shell export, moves) and `:2` (rail export,
    moves); `:3` (breadcrumb) belongs to the in-flight rows 89-90 - never touch it. No app page,
    route or service imports either component.
  - Story utilities: `darkModeTemplate` at `src/stories/utils/dark-mode.ts:1`; `getStoryMeta` at
    `src/stories/utils/story-meta.ts:34` (the shell story passes `'none'` as the shell).
  - i18n: neither component renders a translated key today; the rail `label` and the shell's three
    label inputs keep their English defaults; `src/lib/i18n/data/en.json` and `pt.json` are not
    touched.
  - The contract stays local: both components keep their native elements (nav, lists, buttons,
    anchors not needed, asides, main, footer); no `src/lib`-relative import and no library
    primitive replaces them.
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository
  that is already up; never start a second one) and walk `Components/Harness/Rail` (items, icon and
  letter glyphs, badge, active and disabled items, custom label, empty rail, a narrow width where
  the rail turns horizontal) and `Components/Harness/Shell` (all six regions, the three hidden
  stories, custom labels, the mobile drawer toggle/close/backdrop at a narrow width) in light and
  dark, including each `Dark mode` story rendering dark. Record the result as prose in `REPORT.md`
  (no screenshots, per `POLICY.md`, 2026-12-16). A state that cannot be reached is reported, never
  faked.
- **GATES:** `npm run test:fast -- --include='**/harness-rail.component.spec.ts' --include='**/harness-shell.component.spec.ts' --include='**/harness-rail.stories.spec.ts' --include='**/harness-shell.stories.spec.ts'`;
  `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell/check-harness-rail-shell-contract.mjs [--contract]`;
  `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`.
  Not yours: the full lib suite, `npm test`, `npm run test:all`, the app suite, `npm run build:lib`,
  `storybook:build`, Playwright e2e, and a second dev server (the app server is only `npm start`
  on port 8110, reused when it answers).

## Prompt

### Frontend rules (mandatory)

1. **Read first.** The repository `AGENTS.md` and the files it imports (imports are not expanded for
   you: project instructions), then each skill in SKILLS by path (when the Skill tool answers
   "Unknown skill", read its `SKILL.md`). `frontend-design` serves craft only: repository skills,
   the analog and the existing kit win over any aesthetic preference.
2. **Reference Map before the first edit**, printed in your report: target, analog, kit primitives
   used, styles and tokens inherited, repository rules applied, gaps. Every line is a `file:line` of
   a file you opened in this run.
3. **Copy the analog.** ANALOG is the source: mirror its structure, primitives, props, spacing and
   class conventions. Do not choose between sibling patterns. What the analog does not cover is a
   `DECISION FLAGGED FOR REVIEW`, never a silent choice. The pairing and the shell's state/track
   mechanism are settled by the plan; implement them as written.
4. **Kit first, visual overrides stay local.** The rail keeps its native nav/list/buttons; the shell
   keeps its native grid wrappers, header, asides, main and footer plus its native toggle/close
   buttons. No library primitive replaces them, and no new host method, primitive, wrapper or global
   stylesheet is added when the analog or the kit has one. The looks live in the component `theme.ts`
   files and the `.scss` host blocks.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live in
   `theme.ts` and the template. Dark variants included. Palette only: no off-palette hex, no
   `color-mix` literal, no `--dcf-alias-*` fallback, no Canvas/CanvasText/Highlight/ActiveText/
   GrayText/Mark/LinkText keyword, no new colour, no runtime `hsl()`/`[style.*]`. All
   project-authored hook class names carry the `dcf-` prefix and the component name
   (`dcf-harness-rail-*`, `dcf-harness-shell-*`); Tailwind utilities are exempt.
6. **Layout geometry stays.** The rail's 44px square hit area, `0.25rem` gaps, `0.625rem` radius,
   `1.125rem` glyph and `0.625rem`/16px badge; the shell's 64px rail (56px at 1024px and below),
   264px sidebar, 336px inspector, 52px topbar, 40vh dock cap, the three breakpoint layouts and the
   drawer width `min(336px, 92vw)` come from the current stylesheets and become exact
   arbitrary/vocabulary utilities.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; keep the rail's
   labelled `nav`, `aria-current="page"`, `aria-hidden` glyph and native disabled buttons; keep the
   shell's labelled `sidebar`/`inspector` regions, the `aria-controls`/`aria-expanded` toggle, the
   `aria-hidden` backdrop and the labelled close button. Every focusable control keeps a visible
   focus indicator; contrast stays at least 4.5:1 in light and dark.
8. **Cursor.** `pointer` on the rail buttons and the shell toggle/close; the disabled rail item
   keeps the not-allowed cursor and the muted opacity.
9. **States and feedback.** Light/dark; rail active/hover/focus/disabled/badge/empty and the narrow
   horizontal layout; shell with each region hidden and combined, the inspector overlay at 1280px
   and below, and the mobile drawer closed/open at 768px and below, including focus-visible.
10. **Localization.** No string is invented: the rail `label` and the shell `sidebarLabel`/
    `inspectorLabel`/`inspectorCloseLabel` keep their inputs and English defaults; no `harness.*`
    key is added and no catalog is edited.
11. **No reflex decoration:** no tracked-out caps eyebrow, no numbering, no gradient wash. The rail
    glyph column and the shell's regioned frame are the identity.
12. **Scope.** Edit only where the task names. The selectors, the inputs/outputs/signals/methods,
    the testids, aria wiring, state attributes and defaults stay as the plan writes them; the
    additions are the `IDecafComponent` surface, the theme slots, the testids and the root state
    attributes.
13. **Tests and docs travel with the change.** Component tests follow the repository's test skill:
    render for real, never mock the framework's hooks, a test changes only with the claim it
    proves. Write/update each component README where the repository keeps it; doc comments follow
    the common rule on code documentation.
14. **Gates.** Run only GATES, in the foreground, one at a time, and report each duration. Run them
    only when the implementation is finished, not during the work. When a gate fails, fix the cause
    and run it again, repeating until it passes; a gate that cannot be made to pass is reported as
    failing with its output, never skipped or weakened. The package manager comes from the lockfile,
    never assumed. The full lib suite, the app suite, heavy builds and the owner's dev server are
    not yours to run unless GATES lists them.
15. **Visual verification, per BROWSER.** A task that changes a screen is verified by walking it in
    the dev engine: check for a live one first and never start a second on the same data; walk a
    wide and a 390px width, light and dark (a dark check must render dark), plus a keyboard walk
    (Tab through the rail buttons, the shell toggle, close button and backdrop; Enter/Space to
    activate). Stop what you started, by PID only. Record the result as prose in `REPORT.md` (e.g.
    "checked in the Storybook dev server: the rail turns horizontal at 390px, the disabled item
    does not emit, the shell drawer opens from the toggle and closes from the button and the
    backdrop, and both Dark mode stories render dark"). No screenshots are produced, stored or
    indexed (`POLICY.md`, 2026-12-16). If the app cannot be run, stop short of claiming done: report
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
visual correctness with no stated visual check, a testid, role, aria attribute or state attribute
dropped, the rail's disabled/emission behavior changed, the shell's visibility-input combinations
or drawer open/close paths changed, any leftover `.harness-rail__*`/`.harness-shell__*` selector,
`is-active` class or `harness-shell--*` state class belonging to these components, any component
class rule, media query, keyframes or colour left in an `.scss`, and any invented copy for the
existing defaults.
