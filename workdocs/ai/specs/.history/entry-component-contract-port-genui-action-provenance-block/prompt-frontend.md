# Frontend task prompt (complement) — entry component contract port, gen-ui action provenance and block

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
  with keyword terminals); template slot bindings at
  `src/gen-ui/components/genui-visual/genui-visual.component.html:2` (`elementClass()`), `:4`
  (`theme.title`), `:8` (`theme.frame`), `:26` (`theme.invalid`); README structure at
  `src/gen-ui/components/genui-visual/README.md:6` (What it is), `:18` (Consumer API), `:46`
  (security/contract), `:61` (Class and data hook contract), `:74` (Gotchas), `:90` (Spec).
  Contract surface analog: `src/agent/components/chat-message/chat-message.component.ts:65` (host
  `ElementRef`), `:96-100` (`className`/`uid`/`locale`/`refreshing`/`enableDarkMode`), `:104`
  (`elementClass`), `:233-234` (dark effect). Contract interface:
  `src/lib/shared/interfaces.ts:194` (`IDecafComponent`). Story service-stub analog:
  `src/stories/gen-ui/genui-panel-dock.stories.ts:57-70` (`useFactory` service) and
  `src/stories/gen-ui/genui-scene3d.stories.ts:147-151` (loader stub provider). Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md` (only if you add
  visual states). Repository-local skills override the global ones where they differ.
- **FACTS — gen-ui block (`src/gen-ui/components/genui-block/genui-block.component.ts`, 100 lines):**
  - Imports `:1-15`; class JSDoc `:17-30`; `@Component` `:31-37` (selector `:32`,
    `templateUrl` `:33`, `styleUrls` `:34`, imports `:35`, standalone `:36`); class `:38`; injected
    `actions` `:39`, `i18n` `:40`; `spec` `:43`; `context` `:45`; `stateKey` `:47`; `persist` `:49`;
    `action` `:52`; `openLink` `:54`; public `state = new GenuiBlockState()` `:57`; `t` `:59`;
    private `configuredKey` `:61`; constructor `:63-87` (configure/hydrate effect `:64-77`, save
    effect `:79-86`); private `dispatch` `:89-99`.
  - Public surface to preserve: required input `spec`; input `context` (default
    `EMPTY_GENUI_CONTEXT`); input `stateKey` (`string | null`, `null`); input `persist` (`true`);
    outputs `action` (`GenuiActionRequest`), `openLink` (`GenuiOpenLinkEvent`); public
    `state: GenuiBlockState`; public `t(key)` delegating to `GenuiI18nService.t`.
  - Behavior to preserve exactly: `state.configure(spec, context, collectSecretIds(spec))` `:68`;
    key `${context.sessionId}:${context.blockId}:${context.specId}` `:69`; one-time hydrate from
    `loadBlockState(context, secret)` when `persist()` `:70-74`; `state.onAction`/`onOpenLink`
    wiring `:75-76`; save effect skipping when `!persist()` `:80`, writing
    `saveBlockState(context, snapshot, secret)` `:85` and skipping the empty-context default `:84`;
    `dispatch` building `{ name, payload, blockId, specId }`, emitting `action` `:97` and calling
    `this.actions.relay({ ...request, sessionId }, this.state.secretIds())` `:98`.
  - Template to edit (`genui-block.component.html`, 24 lines): root `section.genui-block` with
    `data-genui-block`/`data-genui-spec` `:1-5`; conditional header `:7-10` with badge `:8`
    (`panel.badge` at the class field level) and title `:9`; panel hint `:13-14`
    (`block.panelFallback`); items container `:16-20` with `[style.gap.px]="spec().gap ?? 16"` and
    `ngx-decaf-genui-node` at depth 0; provenance child `:23`. Hooks to move into `theme.ts` byte
    for byte: `genui-block` (`:2`), `genui-block__header` (`:7`), `genui-block__badge` (`:8`),
    `genui-block__title` (`:9`), `genui-block__items` (`:16`), `genui-block__panel-hint` (`:14`).
  - Styles to de-literalise (`genui-block.component.scss`, 52 lines; palette `:1-3`): text
    `:7` `#1f2430`; border `:15` `#d9dee8`; surface `:18` `#fff` (allowed); accent `:31-32`
    `#3b5bdb`; muted `:51` `#6b7280`. Keep the flex column root `:11-19`, header `:21-25`, badge
    `:27-35`, title `:37-41`, items `:43-46` and panel hint `:48-52` layout/shape rules.
  - Existing spec `genui-block.component.spec.ts` (382 lines, 9 tests at `:127`, `:188`, `:200`,
    `:223`, `:250`, `:275`, `:285`, `:292`, `:330`) must keep every test.
  - Wiring that stays unchanged: `src/gen-ui/index.ts:35`; `src/gen-ui/genui.module.ts:3,13`;
    `genui-fence.component.ts:11,30`; `genui-panel-dock.component.ts:10,27`;
    `src/agent/components/chat-message/chat-message.component.ts:17,56`;
    `genui-visual-wiring.spec.ts:9,30-31`; `genui-palette.spec.ts:7,38`.
- **FACTS — gen-ui action provenance
  (`src/gen-ui/components/genui-action-provenance/genui-action-provenance.component.ts`, 62 lines):**
  - Imports `:1-3`; class JSDoc `:5-12`; `@Component` `:13-18` (selector `:14`, `templateUrl` `:15`,
    `styleUrls` `:16`, standalone `:17`); class `:19`; injected `actions` `:20`, `i18n` `:21`;
    `provenance` `:24`; `summary` `:26-35` (`JSON.stringify`, `> 160`, `slice(0, 157)` + `…`,
    `catch` → `''`); `statusLabel` `:37-43` (`provenance.pending`/`failed`/`sent`); `details`
    `:45-53` (`JSON.stringify(payload, null, 2)`, `catch` → `''`); `title` `:55`;
    `actionLabel` `:57` (`block.actionName`); `payloadLabel` `:59` (`block.payload`);
    `emptyLabel` `:61` (`block.noPayload`).
  - Template to edit (`genui-action-provenance.component.html`, 19 lines): root
    `div.genui-provenance` `:2` with `role="status"`, `data-status`, `aria-label`; dot `:3`
    (`aria-hidden`); label `:4`; name code `:5`; status span `:6`; `<details>` `:7`; `<summary>` `:8`
    (stays unclassed); pre `:10`; empty span `:12`; summary code `:16` (`aria-hidden`). Hooks to
    move into `theme.ts` byte for byte: `genui-provenance` (`:2`), `genui-provenance__dot` (`:3`),
    `genui-provenance__label` (`:4`), `genui-provenance__name` (`:5`),
    `genui-provenance__status` (`:6`), `genui-provenance__details` (`:7`),
    `genui-provenance__json` (`:10`), `genui-provenance__empty` (`:12`),
    `genui-provenance__summary` (`:16`).
  - Styles to de-literalise (`genui-action-provenance.component.scss`, 66 lines; palette `:1-3`):
    surface-alt `:18` `#f4f6fb`; muted `:19` `#4b5563`; dot `:26` `#9ca3af`; sent `:30` `#16a34a`;
    failed `:34` `#dc2626`; pending `:38` `#d97706`; json surface `:62` `#fff` (allowed). Keep the
    host `:5-7`, root `:9-20`, dot `:22-27`, status selectors `:29-39`, name `:41-43`, summary
    `:45-51`, details `:53-55` and json `:57-65` layout/shape rules; the dots resolve
    `--dcf-color-success`/`-danger`/`-warning` with keyword terminals.
  - i18n keys (unchanged): `provenance.title`/`pending`/`sent`/`failed`, `block.actionName`,
    `block.payload`, `block.noPayload` at `src/gen-ui/i18n/genui-i18n.ts:21-24` (EN), `:67-71`
    (EN provenance) and `:139-142`, `:186-190` (PT).
  - No component spec exists; create
    `src/gen-ui/components/genui-action-provenance/genui-action-provenance.component.spec.ts`
    covering criterion 15 (deterministic; set the real service's `provenance` signal directly over
    `provideHttpClient()` + `provideHttpClientTesting()`; no network).
- **FACTS — stories:**
  - `src/stories/gen-ui/genui-renderers.stories.ts` (162 lines; meta `:18-27`, title
    `Components/Gen UI/Renderers` `:19`, `component: GenuiBlockComponent` `:20`; additive renderer
    stories `:31-140`; closing `DarkMode` `:142-161`; no `.stories.spec.ts`). Do not edit it; it
    documents the additive renderers through the block.
  - Story helpers: `src/stories/utils/story-meta.ts` (`getStoryMeta(imports, providers, extra)`),
    `src/stories/utils/dark-mode.ts` (`darkModeTemplate(template, title)`); closing dark decorator
    pattern `src/stories/gen-ui/genui-fence.stories.ts:153-171`; 3-test story spec pattern
    `src/stories/gen-ui/genui-fence.stories.spec.ts:16-48`; service stub pattern
    `src/stories/gen-ui/genui-panel-dock.stories.ts:57-70`; provider meta pattern
    `src/stories/gen-ui/genui-fence.stories.ts:58-77`.
  - New files: `src/stories/gen-ui/genui-block.stories.ts` (+ `.stories.spec.ts`) and
    `src/stories/gen-ui/genui-action-provenance.stories.ts` (+ `.stories.spec.ts`), per criteria 8
    and 16. Titles `Components/Gen UI/Block` and `Components/Gen UI/Action provenance`, closing
    `Dark mode` with the in-canvas toggle.
- **FACTS — shared:**
  - Palette mixin: `src/gen-ui/components/_genui-palette.scss:14-35` (`@mixin dark-palette`, 12
    `--decaf-*` tokens under `:host-context(.dcf-palette-dark)`); do not edit it.
  - Palette contract spec: `src/gen-ui/components/genui-palette.spec.ts:21-34` (`DARK_TOKENS`),
    `:36-46` (`COMPONENTS` table already lists both classes), 11 tests today; do not edit it.
  - Entry README: `src/gen-ui/README.md` quick start `:7-29` (`ngx-decaf-genui-block` `:29`),
    theming `:99-111`, security `:145-157` (`provenance` `:154`), heavy engines `:159-164`, i18n
    `:166-169`; name both classes and folders additively.
  - Core tokens: `src/assets/theme/variables.scss:152` (`--dcf-color-success`), `:159` (`-warning`),
    `:166` (`-danger`), `:203-212` (`--dcf-color-gray-0..9`).
  - Contract API: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`);
    `src/lib/services/media/media.service.ts:98` (`isDarkModeSignal`), `:812` (`toggleClass`);
    `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`); `src/lib/shared/helpers.ts:352`
    (`generateRandomValue`); `src/lib/engine/index.ts:18` re-exports `NgxRenderingEngine`.
  - Registry assertion pattern: `src/lib/components/card/card.component.spec.ts:306`
    (`NgxRenderingEngine.components('ngx-decaf-card').constructor`).
  - Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
    (no screenshots; `OnPush` not required on an existing component; graph editor excluded).
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository that
  is already up; never start a second one) and walk `Components/Gen UI/Block` and
  `Components/Gen UI/Action provenance` in light and dark, plus a 390 px width layout check; walk
  the block `Default`, `Panel`, `Action provenance`, `Empty` and `Dark mode`; walk the provenance
  `Default`, `Pending`, `Failed`, `Empty` and `Dark mode`. Record the result as prose in
  `REPORT.md` (no screenshots, per `POLICY.md`, 2026-12-16). A state that cannot be reached is
  reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/genui-block*.spec.ts' --include='**/genui-action-provenance*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'`;
  `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs [--contract]`;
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
3. **Copy the analog.** ANALOG is the source: mirror its structure, slots, props and class
   conventions. Do not choose between sibling patterns. What the analog does not cover is a
   `DECISION FLAGGED FOR REVIEW`, never a silent choice.
4. **Kit first.** Search the kit's barrel and exports by use-case name before composing generic
   primitives. Compose the ready sibling component through its props: no inline stand-in, no new
   host method, no new primitive, wrapper or stylesheet when the kit or the analog has one. A kit
   component you need that does not exist: stop and report. These components keep their native
   `section`, `div`, `span`, `code`, `details`, `summary` and `pre` markup; no library primitive
   replaces them in this slice, and any visual override stays in the entry's own files.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live where
   the repository keeps them (`theme.ts`/the template). Dark variants included. Palette only: no
   off-palette hex or rgb/hsl literal, no new colour. Gen-ui resolves colours through the
   `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` chain and compiles
   `_genui-palette.scss`; `theme.ts` holds the class-name slots byte for byte; both stylesheets stay
   palette-only with the dark mixin, the provenance status dot reads the core success/warning/danger
   tokens, and no token is added to the mixin.
6. **Labels never wrap** on tabs, segments and buttons; at narrow widths change the layout (stack),
   not the label.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; keep the
   provenance `role="status"` with its title `aria-label`, the `aria-hidden` dot and summary, the
   `data-status` state, the localized labels and the focus outlines; contrast at least 4.5:1 through
   the palette tokens; targets at least 24x24 CSS px; `prefers-reduced-motion` respected.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** Keep the block title/panel/items branches, the hydrate/save/persist
   behavior and the dispatch/relay outputs; keep the provenance null/pending/sent/failed branches,
   the 157+`…` truncation and the throw fallbacks. Message copy is library-owned through the
   existing keys; no new key, no invented copy, no raw enum on screen.
10. **Localization.** Every changed string keeps its key and params; no raw enum or status value on
    screen; no new key. The `summary` element inside the details block stays unclassed.
11. **No reflex decoration:** no tracked-out caps eyebrow, middle-dot meta string, trailing arrow on
    links, numbering on non-sequences, gradient wash, identical cards with one radius and one grey
    shadow.
12. **Scope.** Edit only where the task names. Public API, hooks, events and timing stay as they
    are unless the task says otherwise; the class hooks keep their names byte for byte.
13. **Tests and docs travel with the change.** Component tests follow the repository's test skill:
    render for real, never mock the framework's hooks, a test changes only with the claim it
    proves. Update each component README and add/update the stories where the repository keeps
    them; doc comments follow the common rule on code documentation.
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
    the Storybook dev server: block and provenance render in light and dark; panel, action,
    pending, failed and empty states reachable"). No screenshots are produced, stored or indexed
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
hard-coded colour left in a token chain or a stylesheet, a `theme.ts` slot not bound in the template
or holding a colour instead of a hook, the block's `state`/`t`/inputs/outputs/hydrate/save/dispatch
weakened, the provenance truncation or throw fallbacks dropped, the service stub replaced by a
network call, an off-palette status dot, a new class hook on the provenance `<summary>`, a dropped
class hook or public member, a missing state, a missing locale key change, an inaccessible name,
lost focus, a test that mocks instead of rendering, a claim of visual correctness with no stated
visual check, or the dark palette mixin missing from a compiled stylesheet.
