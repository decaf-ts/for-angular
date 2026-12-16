# Frontend task prompt (complement) — entry component contract port, gen-ui fence and node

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
  (security/contract), `:61` (Class and data hook contract), `:74` (Gotchas), `:90` (Spec). Spec
  analog: `src/gen-ui/components/genui-visual/genui-visual.component.spec.ts:71-80` (media-service
  stub with `isDarkModeSignal` signal and host-class `toggleClass`), `:166-184` (contract-member
  signal walk, uid prefix, caller-class merge, dark toggle). Contract interface:
  `src/lib/shared/interfaces.ts:194` (`IDecafComponent`). Story helper analog:
  `src/stories/utils/story-meta.ts` (`getStoryMeta`) and `src/stories/utils/dark-mode.ts`
  (`darkModeTemplate`), used by `src/stories/gen-ui/genui-fence.stories.ts:58-77` and `:153-171`.
  Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md` (only if you add
  visual states). Repository-local skills override the global ones where they differ.
- **FACTS — gen-ui fence (`src/gen-ui/components/genui-fence/genui-fence.component.ts`, 66 lines):**
  - Imports `:1-11`; class JSDoc `:13-25`; `@Component` `:26-32` (selector `:27`,
    `templateUrl` `:28`, `styleUrls` `:29`, imports `[GenuiBlockComponent]` `:30`, standalone `:31`);
    class `:33`; injected `panels` `:34`, `i18n` `:35`; `published` `:36`; `panelHint` `:39`
    (`block.panelFallback`); `text` `:42`; `context` `:44` (`EMPTY_GENUI_CONTEXT`); `action` `:47`;
    `openLink` `:49`; `segments` `:52` (`splitGenuiFences`); constructor `:54-65` with the publish
    effect `:55-64` (fingerprint `:59`, skip when published `:60`, `panels.publish` `:62`).
  - Public surface to preserve: required input `text`; input `context`; outputs `action`
    (`GenuiActionRequest`), `openLink` (`GenuiOpenLinkEvent`); `panelHint`; `segments`.
  - Template to edit (`genui-fence.component.html`, 18 lines): `@for` loop `:1`; text branch `:2`
    (trim guard `:3`, `span.genui-fence__text` `:4`); panel branch `:6-7`
    (`span.genui-fence__panel` `:7`); block branch `:8-14`
    (`ngx-decaf-genui-block` `:9`, `(action)` `:12`, `(openLink)` `:13`); fallback branch `:15-17`
    (`pre.genui-fence__fallback` `:16`, `{{ segment.raw }}`). Hooks to move into `theme.ts` byte for
    byte: `genui-fence__text` (`:4`), `genui-fence__panel` (`:7`), `genui-fence__fallback` (`:16`);
    the new root wrapper carries `genui-fence` (additive) through `elementClass()`.
  - Styles to de-literalise (`genui-fence.component.scss`, 29 lines; palette `:1-3`): host `:5-8`
    (`display: block`, `white-space: pre-wrap`); text `:10-12`; panel `:14-19` with muted
    `:18` `#6b7280`; fallback `:21-29` with surface-alt `:26` `#f7f8fb`, plus margin/padding/
    `border-radius: 8px`/overflow/font-size/font-family. Keep every layout rule.
  - Existing spec `genui-fence.component.spec.ts` (113 lines, 7 tests at `:40`, `:47`, `:56`,
    `:64`, `:74`, `:92`, `:102`; providers `provideHttpClient()` + `provideHttpClientTesting()` +
    `provideGenui({ autoRelay: false })` at `:32`) must keep every test and gain the contract
    proofs of criterion 7.
  - Wiring that stays unchanged: `src/gen-ui/index.ts:37`; `src/gen-ui/genui.module.ts:4,14`;
    `src/gen-ui/components/genui-palette.spec.ts:8,39`;
    `src/agent/components/chat-message/chat-message.component.ts:18,55`.
  - Story to keep (`src/stories/gen-ui/genui-fence.stories.ts`, 171 lines): JSDoc `:13-21`, meta
    `:58-77`, title `:59`, `Default` + play `:81-100`, `PlainText` `:102`, `MultipleFences` `:117`,
    `PanelRouted` + play `:124`, `Unresolved` + play `:142`, `DarkMode` `:153-171`; story spec
    (49 lines, 3 tests at `:16`, `:28`, `:38`) already pins `Default.play` at `:35`.
- **FACTS — gen-ui node (`src/gen-ui/components/genui-node/genui-node.component.ts`, 1009 lines):**
  - Imports `:1-19` (engine/visual/renderer imports `:9-19` are the in-flight move slices' lines;
    keep the specifiers that resolve at dispatch HEAD); `QuizGrade` `:21-26`; class JSDoc `:28-41`;
    `@Component` `:42-62` (selector `:43`, `templateUrl` `:44`, `styleUrls` `:45`, imports `:46-60`,
    standalone `:61`); class `:63`; injected `i18n` `:64`; `node` `:67`; `state` `:69`; `depth`
    `:71`; `tabIndex` `:74`; `quizChoice` `:76`; `grade` `:78`; `selectedChoices` `:80`;
    `openPanels` `:82`; `copied` `:84`; 69 public helpers from `t` `:92-94` to `blockRows`
    `:1001-1008`, including `visible` `:162-164`, `enabled` `:171-173`, `gated` `:180-182`,
    `withinDepth` `:188-190`, `toggleChoice` `:344-363`, `submittedChoices` `:385-400`,
    `safeUrl` `:495-497`, `href` `:504-506`, `onLink` `:516-523`, `tableRows` `:672-675`,
    `donutGradient` `:632-645` with the six-hex series palette at `:637` (`['#3b5bdb', '#22a06b',
    '#e8590c', '#9c36b5', '#1f9ed4', '#c2255c']`), `submit` `:867-904`, `resetPaper` `:911-917`.
  - Public surface to preserve: inputs `node`, `state` (required) and `depth` (default 0); the
    seven signals; every helper named in AC 11. Behavior: `isNodeVisible`/`isNodeEnabled`,
    `GENUI_LIMITS.maxDepth`/`maxTableRows`, `safeHref`/`safeMediaSrc`, the secret-excluding submit
    (`:871-874`) and its radio-only branch (`:877-895`), `gradeQuiz` (`:810-818`).
  - Template to edit (`genui-node.component.html`, 804 lines): root `div` `:1-8` (class `:3`,
    `[class.genui-node--gated]` `:4`, `[attr.inert]` `:5`, `[attr.aria-disabled]` `:6`,
    `data-genui-type` `:7`); gate `p` `:9-11` (`block.gateReason`); depth guard `:12`; vocabulary
    switch `:13-802`; fallback `p` near `:800` (`block.fallback` with the `type` param); recursion
    `<ngx-decaf-genui-node [node]="child" [state]="state()" [depth]="depth() + 1" />` throughout
    (e.g. `:32`, `:39`, `:47`); 12 `role=` and 23 `aria-` bindings (e.g. callout `role="note"`
    `:65`, progress `role="progressbar"` `:116`, tabs `role="tablist"` `:292`/`role="tab"` `:296`/
    `role="tabpanel"` `:304`, breadcrumb `aria-label` `:414`, quiz `role="status"` `:443`). Hooks to
    move into `theme.ts` byte for byte: `genui-node` (`:3`), `genui-node__gate` (`:10`),
    `genui-fallback` (tail). The ~100 per-type hooks stay literal vocabulary.
  - Styles to de-literalise (`genui-node.component.scss`, 1049 lines; palette `:1-3`): host `:5-8`;
    node/gate `:10-24` (muted `#6b7280` `:23`); text sizes/tones `:26-73` (`#dc2626` `:54`,
    `#16a34a` `:57`, `#d97706` `:60`, `#2563eb` `:63`); row/col/grid `:75-106`; card `:108-148`
    (border `#d9dee8` `:109`, surface `#fff` `:112`, surface-alt `#f7f8fb` `:119`, tones `:122-131`);
    callout `:150-177` (`#2563eb`/`#eff6ff` `:156-157`, success `:160-161`, warning `:164-165`,
    error `:168-169`); badge `:179-200` (`#eef2ff`/`#3730a3` `:186-187`, success `:190-191`,
    warn `:194-195`, danger `:198-199`); hero `:202-233` (gradient `:208`, border `:209`, label
    `:215`, delta `#16a34a` `:232`); spark `:234-242`; stat `:244-263`; progress `:265-304`
    (track `#e5e7eb` `:284`, target `#111827` `:297`); divider/avatar/arrow/icon `:306-385`
    (`#3b5bdb` `:327`, `#fff` `:328`, surface-alt `#f1f3f9` `:369`, tones `:371-385`); blocks
    `:387-447`; list `:449-455`; table `:457-495` (border `#e5e7eb` `:473`, negative `#dc2626`
    `:488`); meter/ring `:496-519`; bars `:521-550`; donut/chart/legend `:551-578`; tabs `:580-602`;
    steps `:604-638` (`#d1d5db` `:621`, done `#16a34a` `:625`); keyvalue/timeline/tree `:640-695`;
    diff `:697-719` (`#fef2f2` `:715`, `#ecfdf5` `:718`); json/code `:721-730`; field `:732-760`;
    segmented/radio/choices `:762-839` (`#b91c1c` `:833`, `#4338ca` `:838`); submit/button/link
    `:841-886` (danger `#dc2626` `:868`, success `#16a34a` `:871`, ghost `#1f2430` `:875`); image/
    compare/media `:888-940`; carousel/entity/popover `:942-993`; quiz `:995-1036` (correct
    `:1021-1022`, wrong `:1025-1026`, result `:1032`/`:1035`); empty/fallback `:1038-1049`
    (surface-alt `#f7f8fb` `:1044`, border `#d97706` `:1048`). Keep every layout/shape rule; map
    colours to `--decaf-*` (neutrals), `--dcf-color-success`/`-warning`/`-danger`/`-primary`
    (statuses), `color-mix(...)` tints, and keyword terminals or pure `#fff`/`#000`.
  - Existing spec `genui-node.component.spec.ts` (163 lines; 8 grouped-choices tests `:53-146`, 2
    stepState tests `:148-163`) must keep every test and gain the TestBed render proofs of criterion
    16. `genui-visual-wiring.spec.ts` (112 lines) mounts the block/panel and must stay green.
  - Wiring that stays unchanged: `src/gen-ui/index.ts:38`; `src/gen-ui/genui.module.ts:5,15`;
    `src/gen-ui/components/genui-palette.spec.ts:9,40`;
    `src/gen-ui/components/genui-block/genui-block.component.ts:19,35`.
  - No story exists; create `src/stories/gen-ui/genui-node.stories.ts` and
    `genui-node.stories.spec.ts` per criterion 17. Gated fixture: a node with
    `enableWhen: { field: 'plan', op: 'eq', value: 'pro' }` (evaluated by
    `src/gen-ui/conditions.ts:111-113`) against a fresh `GenuiBlockState` renders the gate line;
    fallback fixture: an unknown `type`, e.g. `{ type: 'unknown-kind' }`.
- **FACTS — stories:**
  - Story helpers: `getStoryMeta(imports, providers, extra)` (`src/stories/utils/story-meta.ts`) and
    `darkModeTemplate(template, title)` (`src/stories/utils/dark-mode.ts`); provider meta pattern
    `src/stories/gen-ui/genui-fence.stories.ts:58-77`; closing dark decorator `:153-171`; 3-test
    story spec pattern `src/stories/gen-ui/genui-fence.stories.spec.ts:16-48`.
  - New files: `src/stories/gen-ui/genui-node.stories.ts` (+ `.stories.spec.ts`), title
    `Components/Gen UI/Node`, closing `Dark mode` with the in-canvas toggle. Do not edit the fence
    story or its spec; they stay as they are.
- **FACTS — shared:**
  - Palette mixin: `src/gen-ui/components/_genui-palette.scss:14-35` (`@mixin dark-palette`, 12
    `--decaf-*` tokens under `:host-context(.dcf-palette-dark)`); do not edit it.
  - Palette contract spec: `src/gen-ui/components/genui-palette.spec.ts:21-34` (`DARK_TOKENS`),
    `:36-46` (`COMPONENTS` table already lists both classes), 11 tests today; do not edit it.
  - Entry README: `src/gen-ui/README.md` quick start `:7-29` (fence tag `:21`, prose `:28`),
    additive renderers from `:31`, theming `:99-115`, security `:145-157`, heavy engines `:159-164`,
    i18n `:166-169`; name both classes and folders additively.
  - Core tokens: `src/assets/theme/variables.scss:131-166` (`--dcf-color-primary`, `-secondary`,
    `-success`, `-warning`, `-danger` with shade/tint steps) and the `--dcf-color-gray-*` scale.
  - Contract API: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`);
    `src/lib/services/media/media.service.ts:98` (`isDarkModeSignal`), `:812` (`toggleClass`);
    `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`); `src/lib/shared/helpers.ts:352`
    (`generateRandomValue`); `src/lib/engine/index.ts:18` re-exports `NgxRenderingEngine`.
  - Registry assertion pattern: `src/lib/components/card/card.component.spec.ts:306`
    (`NgxRenderingEngine.components('ngx-decaf-card').constructor`).
  - Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
    (no screenshots; `OnPush` not required on an existing component; graph editor excluded).
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository that
  is already up; never start a second one) and walk `Components/Gen UI/Fence` and
  `Components/Gen UI/Node` in light and dark, plus a 390 px width layout check; walk the fence
  `Default`, `Plain text`, `Multiple fences`, `Panel routed`, `Unresolved` and `Dark mode`; walk the
  node `Default`, `Container`, `Gated`, `Fallback` and `Dark mode`. Record the result as prose in
  `REPORT.md` (no screenshots, per `POLICY.md`, 2026-12-16). A state that cannot be reached is
  reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/genui-fence*.spec.ts' --include='**/genui-node*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'`;
  `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-genui-fence-node/check-genui-fence-node-contract.mjs [--contract]`;
  `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`.
  The action-provenance-block gate is NOT a gate of this task: its `outside` list was already
  relaxed (row 119 removed) by the planner; it may report rows 117/118 as `pending`, which belongs
  to that spec. Not yours: the full suite, `npm run build:lib`, `storybook:build`, Playwright e2e, and a second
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
   `div`, `span`, `pre`, `p`, `section`, `svg`, `table`, `details`/`summary` and form markup; no
   library primitive replaces them in this slice, and any visual override stays in the entry's own
   files.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live where
   the repository keeps them (`theme.ts`/the template). Dark variants included. Palette only: no
   off-palette hex or rgb/hsl literal, no new colour, including the `donutGradient` series array.
   Gen-ui resolves colours through the `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` →
   `--dcf-color-*` chain and compiles `_genui-palette.scss`; `theme.ts` holds the class-name slots
   byte for byte; both stylesheets stay palette-only with the dark mixin, and no token is added to
   the mixin.
6. **Labels never wrap** on tabs, segments and buttons; at narrow widths change the layout (stack),
   not the label.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; keep every
   `role`/`aria-*` binding the node template carries today (progress, tabs, breadcrumb, quiz
   result, callout note, media captions), the gated `inert`/`aria-disabled` state and the
   fence/block output semantics; contrast at least 4.5:1 through the palette tokens; targets at
   least 24x24 CSS px; `prefers-reduced-motion` respected.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** Keep the fence text/panel/block/fallback branches and the node
   visible/gated/deep/unknown branches; keep the node's form, choices, radio, quiz, submit, table
   and chart behavior byte-identical. Message copy is library-owned through the existing keys; no
   new key, no invented copy, no raw enum on screen.
10. **Localization.** Every changed string keeps its key and params (`block.panelFallback`,
    `block.gateReason`, `block.fallback`, the quiz/table keys); no raw enum or status value on
    screen; no new key.
11. **No reflex decoration:** no tracked-out caps eyebrow, middle-dot meta string, trailing arrow on
    links, numbering on non-sequences, gradient wash, identical cards with one radius and one grey
    shadow. The node vocabulary's existing look is the contract; do not redesign it.
12. **Scope.** Edit only where the task names. Public API, hooks, events and timing stay as they
    are unless the task says otherwise; the class hooks keep their names byte for byte; the node's
    engine import specifiers are not yours to change.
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
    the Storybook dev server: fence and node render in light and dark; panel, unresolved, gated and
    fallback states reachable"). No screenshots are produced, stored or indexed (`POLICY.md`,
    2026-12-16). If the app cannot be run, stop short of claiming done: report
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
hard-coded colour left in a token chain or a stylesheet (including the `donutGradient` series), a
`theme.ts` slot not bound in the template or holding a colour instead of a hook, the fence splitter
or publish-once panel effect weakened, the node's vocabulary switch, guards, sanitizer sinks,
secret-excluding submit, radio-only branch or quiz grade dropped, the node engine import specifiers
changed, a per-type vocabulary hook moved into `theme.ts`, a dropped `role`/`aria-*`/`data-*` or
`inert` binding, a dropped class hook or public member, a missing state, an inaccessible name, lost
focus, a test that mocks instead of rendering, a claim of visual correctness with no stated visual
check, the dark palette mixin missing from a compiled stylesheet, or the relaxed neighbour gate
edited beyond removing row 119 from its `outside` list.
