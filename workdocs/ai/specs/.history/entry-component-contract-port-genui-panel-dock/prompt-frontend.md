# Frontend task prompt (complement) — entry component contract port, gen-ui panel dock

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/gen-ui/components/genui-visual/genui-visual.component.ts:89` (`@Dynamic()`),
  `:90-96` (`@Component` with `templateUrl`/`styleUrl` and `implements IDecafComponent`), `:98`
  (theme field), `:102` (host `ElementRef`), `:103` (media-service inject), `:111` (`className`),
  `:113` (`uid` default), `:115` (`locale` model), `:117` (`refreshing` model), `:119`
  (`enableDarkMode`), `:130` (`elementClass` computed), `:160-164` (dark-palette effect with
  `toggleClass` inside `untracked`); `src/gen-ui/components/genui-visual/theme.ts:25` (interface),
  `:43` (`as const satisfies`); `src/gen-ui/components/genui-visual/genui-visual.component.scss:1-3`
  (`@use "../genui-palette";` + `@include genui-palette.dark-palette;`) and `:27,32` (token chain
  with keyword terminals); template slot hooks at
  `src/gen-ui/components/genui-visual/genui-visual.component.html:2` (`elementClass()`), `:4`
  (`theme.title`), `:8` (`theme.frame`), `:26` (`theme.invalid`); README structure at
  `src/gen-ui/components/genui-visual/README.md:6` (What it is), `:18` (Consumer API), `:46`
  (sandbox/contract), `:61` (Class and data hook contract), `:74` (Gotchas), `:90` (Spec). Spec
  analog: `src/gen-ui/components/genui-visual/genui-visual.component.spec.ts:71-80` (media-service
  stub with `isDarkModeSignal` signal and host-class `toggleClass`), `:166-184` (contract-member
  signal walk, uid prefix, caller-class merge, dark toggle). Contract interface:
  `src/lib/shared/interfaces.ts:194` (`IDecafComponent`). Dark-mode story decorator usage:
  `src/stories/gen-ui/genui-panel-dock.stories.ts:150-169`. Binding: the analog defines the contract
  surface and the palette chain; the dock keeps its own DOM and hooks.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md` (only if you add
  visual states). Repository-local skills override the global ones where they differ.
- **FACTS — gen-ui panel dock (`src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.ts`,
  64 lines):**
  - Imports `:1-10`; class JSDoc `:12-22`; `@Component` `:23-29` (selector
    `ngx-decaf-genui-panel-dock` `:24`, `templateUrl` `:25`, `styleUrls` `:26`, imports
    `[GenuiBlockComponent]` `:27`, standalone `:28`); class `:30`; injected `panels` `:31`,
    `i18n` `:32`; `context` `:35` (`EMPTY_GENUI_CONTEXT`); `action` `:38`; `openLink` `:40`;
    `closed` `:42`; `title` `:45` (`panel.title`); `emptyText` `:47` (`panel.empty`); `closeLabel`
    `:49` (`panel.close`); `badge` `:51` (`panel.badge`); `spec` computed `:54`
    (`panels.forSession(this.context().sessionId)`); `close()` `:60-63` (`panels.clear` then
    `closed.emit`).
  - Public surface to preserve: input `context`; outputs `action` (`GenuiActionRequest`),
    `openLink` (`GenuiOpenLinkEvent`), `closed` (`void`); the `title`/`emptyText`/`closeLabel`/
    `badge`/`spec` members; `close()`.
  - Template to edit (`genui-panel-dock.component.html`, 19 lines): root `aside.genui-panel` `:1`
    with `[attr.aria-label]="title"`; `header.genui-panel__header` `:2`; badge span
    `.genui-panel__badge` `:3`; title `h3.genui-panel__title` `:4` with
    `{{ spec()?.title ?? title }}`; close button `.genui-panel__close` `:5` with `type="button"`,
    `[attr.aria-label]="closeLabel"` and `(click)="close()"`; body `div.genui-panel__body` `:7`;
    `@if (spec(); as panelSpec)` `:8`; `ngx-decaf-genui-block` `:9-14` with `[spec]`,
    `[context]="context()"`, `(action)` `:12`, `(openLink)` `:13`; `@else` `:15`; empty
    `p.genui-panel__empty` `:16` with `{{ emptyText }}`. Hooks to move into `theme.ts` byte for
    byte: `genui-panel` (root), `genui-panel__header`, `genui-panel__badge`, `genui-panel__title`,
    `genui-panel__close`, `genui-panel__body`, `genui-panel__empty`; the root binds
    `elementClass()`.
  - Styles to de-literalise (`genui-panel-dock.component.scss`, 61 lines; palette `:1-3`): host
    `:5-7` (`display: block`); aside `:9-17` (flex column, border `1px solid
    var(--decaf-border-color, #d9dee8)` `:12`, `border-radius: 14px` `:13`, background
    `var(--decaf-surface-color, #fff)` `:14`, `max-height: 100%` `:15`, `min-height: 0` `:16`);
    header `:19-25` (flex, align-items, gap 0.4rem, padding 0.55rem 0.7rem, border-bottom
    `var(--decaf-border-color, #e5e7eb)` `:24`); badge `:27-35` (font-size 0.65rem, uppercase,
    letter-spacing 0.08em, background `#eef2ff` `:31`, color `#3730a3` `:32`,
    `border-radius: 999px` `:33`, padding `:34`); title `:37-41` (margin 0, font-size 0.9rem,
    flex 1); close `:43-49` (border 0, background transparent, cursor pointer, font-size 0.9rem,
    line-height 1); body `:51-55` (padding 0.6rem, overflow auto, min-height 0); empty `:57-61`
    (margin 0, font-size 0.8rem, color `var(--decaf-muted-color, #6b7280)` `:60`). Keep every
    layout rule; map the colours to `--decaf-*` (border/surface/muted) and the badge to the
    `--dcf-color-secondary` accent chain (tint fill via `color-mix(...)` with `transparent`, text
    via `--dsl-g-accent` → `--decaf-accent-color` → `--dcf-color-secondary`), with keyword
    terminals or pure `#fff`/`#000`.
  - Existing spec `genui-panel-dock.component.spec.ts` (74 lines, 3 tests at `:42`, `:49`, `:61`;
    providers `provideHttpClient()` + `provideHttpClientTesting()` + `provideGenui({ autoRelay:
    false })` at `:33`; `CONTEXT` `:9-13`) must keep every test and gain the contract proofs of
    criterion 7, including a stub `NgxMediaService` and the Portuguese labels after
    `GenuiI18nService.setLocale('pt')` (pattern: `genui-visual.component.spec.ts:131-136`).
  - Wiring that stays unchanged: `src/gen-ui/index.ts:38`; `src/gen-ui/genui.module.ts:7,17`;
    `src/gen-ui/components/genui-palette.spec.ts:10,41`;
    `src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts:10,39-44`.
  - Story to keep (`src/stories/gen-ui/genui-panel-dock.stories.ts`, 169 lines): JSDoc `:16-24`,
    meta `:72-87` with title `:73` and component `:74`, args `:79-84`, `Default` + play `:90-110`,
    `Empty` + play `:112-123`, `Tabs` + play `:125-136`, `Close` + play `:138-148`, `DarkMode`
    `:150-169`; story spec (43 lines, 3 tests at `:12`, `:22`, `:30`). Do not edit either file.
- **FACTS — service and i18n:**
  - `src/gen-ui/genui-panel.service.ts`: `forSession(sessionId)` `:30-41`; `clear(sessionId)`
    `:56-64`; `publish` merges `append` through `mergePanelSpecs`. Unchanged by this slice.
  - Panel keys: `src/gen-ui/i18n/genui-i18n.ts:64-67` (`panel.title`, `panel.empty`,
    `panel.close`, `panel.badge`) and the Portuguese block `:183-186`. No new key.
  - Plugin config: `provideGenui` (`src/gen-ui/genui.config.ts:63-70`) supplies only
    `GENUI_CONFIG`; `NgxMediaService` is `providedIn: 'root'` (`src/lib/services/media/media.service.ts:36-39`),
    so a spec that asserts the dark reaction overrides it with a stub.
- **FACTS — shared:**
  - Palette mixin: `src/gen-ui/components/_genui-palette.scss:14-35` (`@mixin dark-palette`, 12
    `--decaf-*` tokens under `:host-context(.dcf-palette-dark)`; the accent at `:23` maps from
    `--dcf-color-secondary`); do not edit it.
  - Palette contract spec: `src/gen-ui/components/genui-palette.spec.ts:21-34` (`DARK_TOKENS`),
    `:36-46` (`COMPONENTS` table already lists the dock at `:41`), 11 tests today; do not edit it.
  - Entry README: `src/gen-ui/README.md` quick start `:7-29`, additive renderers `:31-104`,
    theming and dark palette `:106-118`, freeform visual `:120-150`, security boundaries
    `:152-164`, heavy engines `:166-171`, i18n `:173-177`; name the class and folder additively.
  - Core tokens: `src/assets/theme/variables.scss:131-166` (`--dcf-color-primary`, `-secondary`,
    `-success`, `-warning`, `-danger` with shade/tint steps) and the `--dcf-color-gray-0..10`
    scale at `:203-212`.
  - Contract API: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`);
    `src/lib/services/media/media.service.ts:98` (`isDarkModeSignal`), `:812` (`toggleClass`);
    `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`); `src/lib/shared/helpers.ts:352`
    (`generateRandomValue`); `src/lib/engine/index.ts:18` re-exports `NgxRenderingEngine`.
  - Registry assertion pattern: `src/lib/components/card/card.component.spec.ts:306`
    (`NgxRenderingEngine.components('ngx-decaf-card').constructor`).
  - Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
    (no screenshots; `OnPush` not required on an existing component; graph editor excluded).
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository that
  is already up; never start a second one) and walk `Components/Gen UI/Panel Dock` in light and dark,
  plus a 390 px width layout check; walk `Default`, `Empty`, `Tabs`, `Close` and `Dark mode`. Record
  the result as prose in `REPORT.md` (no screenshots, per `POLICY.md`, 2026-12-16). A state that
  cannot be reached is reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/genui-panel-dock*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'`;
  `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-genui-panel-dock/check-genui-panel-dock-contract.mjs [--contract]`;
  `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`;
  every sibling `entry-component-contract-port-*/check-*.mjs` in default mode. Not yours: the full
  suite, `npm run build:lib`, `storybook:build`, Playwright e2e, and a second dev server (the app
  server is only `npm start` on port 8110, reused when it answers).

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
3. **Copy the analog.** ANALOG is the source: mirror its structure, slots, props and class
   conventions. Do not choose between sibling patterns. What the analog does not cover is a
   `DECISION FLAGGED FOR REVIEW`, never a silent choice.
4. **Kit first.** Search the kit's barrel and exports by use-case name before composing generic
   primitives. Compose the ready sibling component through its props: no inline stand-in, no new
   host method, no new primitive, wrapper or stylesheet when the kit or the analog has one. A kit
   component you need that does not exist: stop and report. The dock keeps its native `aside`,
   `header`, `h3`, `button` and `p` markup and hosts the existing `GenuiBlockComponent`; no library
   primitive replaces them in this slice, and any visual override stays in the entry's own files.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live where
   the repository keeps them (`theme.ts`/the template). Dark variants included. Palette only: no
   off-palette hex or rgb/hsl literal, no new colour. Gen-ui resolves colours through the
   `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` chain and compiles
   `_genui-palette.scss`; `theme.ts` holds the class-name slots byte for byte; the stylesheet stays
   palette-only with the dark mixin, and no token is added to the mixin.
6. **Labels never wrap** on tabs, segments and buttons; at narrow widths change the layout (stack),
   not the label.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; keep the
   `aria-label` on the root `aside` and on the close button, the `type="button"` on the close
   control and the visible title heading; contrast at least 4.5:1 through the palette tokens;
   targets at least 24x24 CSS px; `prefers-reduced-motion` respected.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** Keep the dock's empty/published states and the title fallback; keep the
   block branch, its `context` and both output re-emissions, and the close-clears-and-emits
   behavior byte-identical. Message copy is library-owned through the existing keys; no new key, no
   invented copy, no raw enum on screen.
10. **Localization.** Every changed string keeps its key and params (`panel.title`,
    `panel.empty`, `panel.close`, `panel.badge`); no raw enum or status value on screen; no new key.
11. **No reflex decoration:** no tracked-out caps eyebrow, middle-dot meta string, trailing arrow on
    links, numbering on non-sequences, gradient wash, identical cards with one radius and one grey
    shadow. The dock's existing look is the contract; do not redesign it.
12. **Scope.** Edit only where the task names. Public API, hooks, events and timing stay as they
    are unless the task says otherwise; the class hooks keep their names byte for byte; the story
    files are not yours to change.
13. **Tests and docs travel with the change.** Component tests follow the repository's test skill:
    render for real, never mock the framework's hooks, a test changes only with the claim it
    proves. Update the component README; the story set stays. Doc comments follow the common rule
    on code documentation.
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
    the Storybook dev server: panel dock renders the published panel, the empty state and the
    tabs, in light and dark; close clears the session and shows the empty state"). No screenshots
    are produced, stored or indexed (`POLICY.md`, 2026-12-16). If the app cannot be run, stop short
    of claiming done: report `not visually verified` with the reason.
16. **Visual verification is not typecheck.** Typecheck and tests passing is not visual
    verification.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; the visual-check note (what was seen in the
Storybook dev server, light and dark) or `not visually verified - check <list>`; kit findings worth
a ticket; flagged decisions. No screenshot paths (`POLICY.md`, 2026-12-16).

### Reviewer focus (when this prompt goes to the reviewer)

Check the diff against ANALOG and the rules above, not against taste: a kit primitive bypassed, a
hard-coded colour left in a token chain or the stylesheet, a `theme.ts` slot not bound in the
template or holding a colour instead of a hook, the panel read, title fallback, empty branch or
close-clears-and-emits behavior weakened, a dropped `role`/`aria-*`/`type` attribute, a dropped class
hook or public member, a missing state, an inaccessible name, lost focus, a test that mocks instead
of rendering, a claim of visual correctness with no stated visual check, the dark palette mixin
missing from the compiled stylesheet, or the story files edited when the plan keeps them as they
are.
