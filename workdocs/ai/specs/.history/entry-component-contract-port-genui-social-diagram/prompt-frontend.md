# Frontend task prompt (complement) — entry component contract port, gen-ui social post and diagram

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/gen-ui/components/genui-visual/genui-visual.component.ts:89` (`@Dynamic()`),
  `:96` (`implements IDecafComponent`), `:103` (media-service inject), `:111` (`className` input),
  `:113` (`uid` input default), `:115` (`locale` model), `:117` (`refreshing` model), `:119`
  (`enableDarkMode` input), `:130` (`elementClass` computed), `:160-164` (dark-palette effect with
  `toggleClass` inside `untracked`); `src/gen-ui/components/genui-visual/theme.ts:25` (interface)
  and `:43` (const with `as const satisfies`); `src/gen-ui/components/genui-visual/genui-visual.component.scss:1-3`
  (`@use "../genui-palette";` + `@include genui-palette.dark-palette;`, then token-chain colours
  ending in `var(--dcf-color-danger, currentColor)`); template slot bindings at
  `genui-visual.component.html:2-30`; README structure at
  `src/gen-ui/components/genui-visual/README.md:1-101` (Class/data-hook table `:61-72`, Gotchas
  `:74-88`, Spec `:90-101`). Contract interface: `src/lib/shared/interfaces.ts:194`
  (`IDecafComponent`). Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md` (only if you add
  visual states). Repository-local skills override the global ones where they differ.
- **FACTS — gen-ui social post (`src/gen-ui/components/renderers/genui-social-post.component.ts`,
  283 lines):**
  - Imports `:1` (`NgTemplateOutlet`), types `:22`, helpers `:3-22`; `TextPart` `:24-29`;
    `MAX_X_POST_LIMIT` `:31-32`; `AVATAR_COLORS` `:34-48` (eight `var(--dsw-static-…, #hex)`
    entries); `avatarColor` fallback `#5b6ee1` `:50-54`; `initials` `:56-63`; `handleOf` `:65-68`.
  - Class JSDoc `:70-78`; `@Component` `:79-85` (selector `:80`, `templateUrl` `:81`, `styleUrls`
    `:82`, `imports: [NgTemplateOutlet]` `:83`, `standalone` `:84`); class `:86`.
  - Public surface to preserve: inputs `node` `:90`, `state` `:92`; signals `deviceOverride` `:95`,
    `expanded` `:97`; fields `devices` `:100`, `linkedInLimit` `:102`; computeds `isX` `:105`,
    `xPost` `:107`, `linkedIn` `:109`, `xLimit` `:118-122`, `xPosts` `:124`, `xHandle` `:126`,
    `xRejected` `:128-134`, `device` `:137`, `fold` `:139`, `linkedInTotal` `:141`; methods `t`
    `:149`, `mediaSrc` `:153`, `mediaSources` `:157`, `avatar` `:164`, `avatarBackground` `:168`,
    `avatarInitials` `:172`, `handle` `:176`, `xImages` `:180`, `linkedInImages` `:184`,
    `textParts` `:188`, `charStatus` `:214`, `charLabel` `:218`, `charText` `:230`, `charDash`
    `:235`, `charCircumference` `:241`, `linkedInFoldNote` `:245`, `linkedInOver` `:260`,
    `setDevice` `:269`, `toggleExpanded` `:275`, `xUrlWeight` `:280`.
  - Template (`genui-social-post.component.html`, 201 lines): X root `data-genui-x-post` `:4-5`,
    X cards `:8-108` (`data-thread` `:13`, verified badge `:29-32` with `fill="#fff"` `:31`,
    counter `:76-97`, summary `:103-107`), LinkedIn root `data-genui-linkedin-post` `:113`
    (fold/see-more `:135-147`, device switch `:170-176`, fold bar `:168-182`), inline-text
    template `:187-201`. Class hooks: `genui-social`, `genui-social--x`, `genui-social--li`,
    and the 36 `genui-social__*` hooks (`src/gen-ui/components/genui-social-post/theme.ts` slots
    39 in total).
  - Stylesheet (`genui-social-post.component.scss`, 363 lines): palette use/include `:1-3`; 24 hex
    occurrences with 20 off-palette at lines 8, 9, 10, 76, 83, 186, 189, 192, 195, 199, 202, 208,
    223, 291, 298, 333, 341, 346, 354, 360; `rgb(0 0 0 / 4%)` `:49` is pure black alpha and stays.
  - Spec (`genui-social-post.component.spec.ts`, 278 lines, 9 tests at `:95`, `:105`, `:125`,
    `:150`, `:170`, `:200`, `:211`, `:225`, `:243`); contrast helpers `:39-63`; class queries
    `:30`, `:35`, `:97-101`, `:161`, `:164`, `:177-190`, `:206`, `:218-220`, `:229-230`, `:272`.
  - Wiring: `src/gen-ui/index.ts:53`; `src/gen-ui/genui.module.ts:10` (`COMPONENTS` `:21`);
    `src/gen-ui/components/genui-node/genui-node.component.ts:19` (`imports` `:59`; tags at
    `genui-node.component.html:787`/`:791`); `src/gen-ui/components/genui-palette.spec.ts:14`
    (table `:45`).
- **FACTS — gen-ui diagram (`src/gen-ui/components/engines/genui-diagram.component.ts`, 199
  lines):**
  - `TYPE_STYLE` `:7-15` (seven entries `focal`/`backend`/`store`/`external`/`input`/`optional`/
    `security`; 14 colour values, 12 literal hex + 2 `#3b5bdb` fallbacks); class JSDoc `:17-26`.
  - `@Component` `:27-140` (selector `:28`, inline template `:29-83`, inline styles `:84-138`,
    `standalone` `:139`); class `:141`; injected `i18n` `:142`; input `node` `:145`;
    `emptyText` `:146`; `title` `:147`; `variant` `:148`; private `raw` `:155-166`; `layout` `:169`;
    `boxes` `:172`; `edges` `:174`; `viewBox` `:176`; `zones` `:179-189`; `styleFor` `:196-198`.
  - Template hooks: `genui-diagram` root with `data-variant` `:30`, `genui-diagram__title` `:32`,
    `genui-empty` `:35`, svg `role="img"` + `aria-label` `:37`, `genui-diagram__zone` `:39`,
    `genui-diagram__edge` + `data-kind` `:45`, `genui-diagram__edge-label` `:47`,
    `genui-diagram__node` + `data-type` `:53`, `genui-diagram__label` `:63`,
    `genui-diagram__sub` `:69`, `genui-diagram__tag` `:76`; style selectors `:86-135`
    (`genui-diagram__node[data-type='focal']` label `#fff` at `:134-136`).
  - Wiring: `src/gen-ui/index.ts:48`; `src/gen-ui/components/genui-node/genui-node.component.ts:9`
    (`imports` `:49`; tag at `genui-node.component.html:795`); the palette spec has no diagram
    entry today (imports `:6-14`, table `:36-46`).
  - Existing story `src/stories/gen-ui/genui-diagram.stories.ts` (156 lines; meta `:40-52`,
    `Default` `:55`, `Empty` `:57`, `Variants` `:64`, `NodeTypes` `:102`, `LongLabels` `:122`,
    `DarkMode` `:137-155`) and its 3-test `genui-diagram.stories.spec.ts`.
- **FACTS — shared:**
  - Palette mixin: `src/gen-ui/components/_genui-palette.scss:14-35` (12 `--decaf-*` tokens under
    `:host-context(.dcf-palette-dark)`); core palette variables in
    `src/assets/theme/variables.scss:20-56` (`$dcf-color-primary` `:20`, `-shade` `:21`,
    `-secondary` `:25`, `-secondary-shade` `:26`, `-tertiary-shade` `:31`, `-danger` `:45`,
    `-danger-shade` `:46`, `-medium` `:66`, `-dark` `:73`, contrast tokens `:84-87`).
  - Existing combined story `src/stories/gen-ui/genui-renderers.stories.ts` (161 lines; `XPost`
    `:106`, `LinkedInPost` `:131`, `Dark mode` `:143`) stays unchanged; it names neither class.
    Per-component story precedent: `src/stories/gen-ui/genui-visual.stories.ts` (7 exports, meta
    `:34`, closing `Dark mode` `:112`) and its 3-test story spec; map story's state pattern
    `src/stories/gen-ui/genui-map.stories.ts:33-63` (`GenuiBlockState` in meta args).
  - Entry README: `src/gen-ui/README.md` additive renderers `:31-97` (X/LinkedIn bullets
    `:59-69`), theming `:99-116`, heavy engines `:159-165` (`diagram` mention `:163`).
  - i18n keys: `src/gen-ui/i18n/genui-i18n.ts` `diagram.empty` `:52`, `social.*` `:90-119`; no
    new key.
  - Limits: `src/gen-ui/limits.ts:123-126` (`maxXThreadPosts` 25, `maxSocialImages` 4,
    `maxXPostText` 10 000, `maxLinkedInText` 6 000), `:136-140` (`maxDiagramNodes` 9,
    `maxDiagramEdges` 12, `maxDiagramZones` 3, `maxDiagramFocal` 2, `maxDiagramLabel` 14).
  - Types: `src/gen-ui/types.ts:1480-1592` (`GenuiDiagram*`), `:1698-1795`
    (`GenuiSocialAuthor`/`GenuiXQuote`/`GenuiXPostItem`/`GenuiXPost`/`GenuiLinkedInPost`).
  - Helpers that stay unchanged: `src/gen-ui/social-text.ts` (`X_POST_LIMIT` `:27`,
    `X_URL_WEIGHT` `:38`, `LINKEDIN_POST_LIMIT` `:49`, `normalizeXText` `:64`, `findXUrls` `:93`,
    `xDisplayUrl` `:108`, `xCharStatus` `:154`, `LINKEDIN_FOLD` `:197`, `countLinkedInChars`
    `:239`, `linkedInFold` `:263`); `src/gen-ui/diagram-layout.ts:442` (`layoutDiagram`).
  - Contract API: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`);
    `src/lib/services/media/media.service.ts:98` (`isDarkModeSignal`), `:812` (`toggleClass`);
    `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`); `src/lib/shared/helpers.ts:352`
    (`generateRandomValue`); `src/gen-ui/render-context.ts:103` (`GenuiBlockState`).
  - Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
    (no screenshots; `OnPush` not required on an existing component; graph editor excluded).
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository
  that is already up; never start a second one) and walk `Components/Gen UI/Social Post` and
  `Components/Gen UI/Diagram` in light and dark, plus a 390 px width layout check; walk the social
  post X thread/single/LinkedIn fold and mobile device switch; the diagram default SVG, variants
  gallery, node types, long labels and localized empty state; confirm both dark stories render
  dark. Record the result as prose in `REPORT.md` (no screenshots, per `POLICY.md`, 2026-12-16). A
  state that cannot be reached is reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/genui-social-post*.spec.ts' --include='**/genui-diagram*.spec.ts' --include='**/genui-palette.spec.ts'`;
  `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-genui-social-diagram/check-genui-social-diagram-contract.mjs [--contract]`;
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
   component you need that does not exist: stop and report. These renderers keep their native
   `<button>`, `<img>` and SVG elements and inline templates; no library primitive replaces them in
   this slice.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live where
   the repository keeps them (`theme.ts`/the template). Dark variants included. Palette only: no
   off-palette hex or rgb/hsl literal, no new colour. Gen-ui resolves colours through the
   `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` chain and compiles
   `_genui-palette.scss`; `theme.ts` holds the class-name slots byte for byte; the social avatar
   fills resolve as `var(--dsw-static-*, var(--dcf-color-*))` (no literal hex, contrast proven from
   the palette source) and the diagram category map as palette token expressions.
6. **Labels never wrap** on tabs, segments and buttons; at narrow widths change the layout (stack),
   not the label. Chart labels may truncate with ellipsis as today.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; keep the X and
   LinkedIn `aria-label`/`role="group"`/`role="status"` bindings, the verified badge name, the
   `aria-expanded` on the see-more button, the `aria-pressed` device switch, the svg `role="img"`
   with its `aria-label`, the localized empty state and the focus-visible outlines; contrast at
   least 4.5:1 through the palette tokens; targets at least 24x24 CSS px; `prefers-reduced-motion`
   respected.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** Keep the social post X thread cards, weighted counters, verified
   badge, quote block, auto-linked URL/entity spans, rejection summary, LinkedIn desktop/mobile
   fold with see-more/show-less and fold notes, sanitized media; keep the diagram SVG with zones,
   routed edges with labels, node categories/sub/tags, title/variant/empty states. Message copy is
   library-owned through the existing `social.*` and `diagram.empty` keys; no new key, no invented
   copy, no raw enum on screen.
10. **Localization.** Every changed string keeps its key and params; no raw enum or status value on
    screen; no new key.
11. **No reflex decoration:** no tracked-out caps eyebrow, middle-dot meta string, trailing arrow on
    links, numbering on non-sequences, gradient wash, identical cards with one radius and one grey
    shadow.
12. **Scope.** Edit only where the task names. Public API, hooks, events and timing stay as they are
    unless the task says otherwise; the class hooks and `data-genui-*`/`data-*` attributes keep
    their names byte for byte.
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
    the Storybook dev server: social post and diagram render in light and dark; LinkedIn fold,
    device switch and empty states reachable"). No screenshots are produced, stored or indexed
    (`POLICY.md`, 2026-12-16). If the app cannot be run, stop short of claiming done: report `not
    visually verified` with the reason.
16. **Visual verification is not typecheck.** Typecheck and tests passing is not visual
    verification.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; the visual-check note (what was seen in the
Storybook dev server, light and dark) or `not visually verified - check <list>`; kit findings worth
a ticket; flagged decisions. No screenshot paths (`POLICY.md`, 2026-12-16).

### Reviewer focus (when this prompt goes to the reviewer)

Check the diff against ANALOG and the rules above, not against taste: a kit primitive bypassed, a
hard-coded colour left in a token chain, a `theme.ts` slot not bound in the template or holding a
colour instead of a hook, a dropped `data-genui-*`/`data-*` hook or public member, a missing state,
a missing locale key change, a wrapped label, an inaccessible name, lost focus, a test that mocks
instead of rendering, a claim of visual correctness with no stated visual check, or the dark palette
mixin missing from a compiled stylesheet.
