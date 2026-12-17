# Frontend task prompt (complement) — entry component contract port, gen-ui scene3d and svg

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/gen-ui/components/genui-visual/genui-visual.component.ts:89` (`@Dynamic()`),
  `:90-96` (`@Component` with `templateUrl`/`styleUrl` and `implements IDecafComponent`), `:98`
  (theme field), `:103` (media-service inject), `:111` (`className`), `:113` (`uid` default),
  `:115` (`locale` model), `:117` (`refreshing` model), `:119` (`enableDarkMode`), `:130`
  (`elementClass` computed), `:160-164` (dark-palette effect with `toggleClass` inside
  `untracked`); `src/gen-ui/components/genui-visual/theme.ts:25` (interface), `:43`
  (`as const satisfies`); `src/gen-ui/components/genui-visual/genui-visual.component.scss:1-3`
  (`@use "../genui-palette";` + `@include genui-palette.dark-palette;`); template slot bindings at
  `src/gen-ui/components/genui-visual/genui-visual.component.html:2` (`elementClass()`), `:4`
  (`theme.title`), `:8` (`theme.frame`), `:26` (`theme.invalid`); README structure at
  `src/gen-ui/components/genui-visual/README.md:6` (What it is), `:18` (Consumer API), `:46`
  (security/contract), `:61` (Class and data hook contract), `:74` (Gotchas), `:90` (Spec).
  Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`). Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md` (only if you add
  visual states). Repository-local skills override the global ones where they differ.
- **FACTS — gen-ui scene3d (`src/gen-ui/components/engines/genui-scene3d.component.ts`, 168 lines):**
  - Imports `:1-5`; `ThreeApi` `:7-47`; class JSDoc `:49-55`; `@Component` `:56-82` (selector `:57`,
    inline template `:58-67`, inline styles `:68-80`, standalone `:81`); class `:83`; injected
    `assets` `:84`, `i18n` `:85`.
  - Public surface to preserve: required input `node` `:88` (`GenuiNode`); public `host` viewChild
    `:90`; `failed` signal `:92`; `failureText` `:94` (`scene3d.failed`); renderer field `:96`;
    callable `title` `:98`; effect `:100-107`; private `scaleTuple` `:109-112`; private `render`
    `:114-162`; `ngOnDestroy` `:164-167`.
  - Template to extract (`:58-67`): failure `<p class="genui-empty">{{ failureText }}</p>`; else
    optional `<figcaption class="genui-scene__title">{{ title() }}</figcaption>` and
    `<div #host class="genui-scene" role="img" [attr.aria-label]="title() ?? '3D scene'"></div>`.
    Hooks to move into `theme.ts` byte for byte: `genui-empty` (`:60`), `genui-scene__title`
    (`:63`), `genui-scene` (`:65`).
  - Inline styles to extract (`:68-80`): `.genui-scene { width: 100%; height: 280px; }` and
    `.genui-scene canvas { width: 100%; height: 100%; display: block; }`; prepend
    `@use "../genui-palette";` and `@include genui-palette.dark-palette;` as the first two rules.
    No colour literal exists in the stylesheet.
  - Behavior to preserve exactly: `render` awaits `this.assets.load('three')` `:116`; raw node cast
    `:117`; dimensions `Math.max(1, element.clientWidth || 320)` / `Math.max(1,
    element.clientHeight || 280)` `:118-119`; `Scene` `:120`; `Color` background when a string
    `:121-123`; `PerspectiveCamera(45, width / height, 0.1, 1000)` with position z 6 and lookAt
    origin `:124-126`; `WebGLRenderer({ antialias: true, alpha: true })`, `setSize`, canvas
    replacement and renderer field `:127-130`; `AmbientLight(0xffffff, Math.min(2, Math.max(0,
    raw.ambient ?? 0.8)))` `:131`; `DirectionalLight(0xffffff, 1.1)` at (3, 4, 6) `:132-134`;
    meshes sliced to `GENUI_LIMITS.maxMeshes` `:135`; size tuple `:136`; geometry branches
    `sphere`/`cone`/`cylinder`/`torus`/default box `:137-146`; `MeshStandardMaterial({ color:
    0x6c8cff })` `:147`; default position `[index * 1.6 - (count - 1) * 0.8, 0, 0]` `:149`, rotation
    `[0, 0, 0]` `:151`, scale tuple `:153`; `renderer.render` `:157`; `failed` false/true `:158-161`;
    `ngOnDestroy` disposes and nulls `:164-167`.
  - Helpers that stay unchanged: `src/gen-ui/genui-asset-loader.service.ts:52-62` (`load`);
    `src/gen-ui/limits.ts:107` (`maxMeshes` 5); `src/gen-ui/types.ts:1353-1360` (`GenuiMesh`) and
    `:1372-1378` (`GenuiScene3D`); i18n `src/gen-ui/i18n/genui-i18n.ts:50`/`:169`
    (`scene3d.failed`), `:51`/`:170` (`scene3d.loading`, unused today).
  - Wiring: `src/gen-ui/index.ts:46`; `src/gen-ui/components/genui-node/genui-node.component.ts:14`
    (`imports` `:54`; tag at `genui-node.component.html:771`); palette spec imports `:6-14`, table
    `:36-46`; `src/gen-ui/genui.module.ts:12-22` lists no scene3d component.
  - No component spec exists; create
    `src/gen-ui/components/genui-scene3d/genui-scene3d.component.spec.ts` covering criterion 7
    (stub `GenuiAssetLoaderService` and `NgxMediaService`, deterministic, no real engine/network).
- **FACTS — gen-ui svg (`src/gen-ui/components/engines/genui-svg.component.ts`, 63 lines):**
  - Imports `:1-4`; class JSDoc `:6-13`; `@Component` `:14-41` (selector `:15`, inline template
    `:16-27`, inline styles `:28-39`, standalone `:40`); class `:42`; injected `sanitizer` `:43`,
    `i18n` `:44`.
  - Public surface to preserve: input `code` `:47` (default `''`); input `title` `:49`
    (`string | null`, default `null`); input `height` `:51` (`number | null`, default `null`);
    `fallback` `:54` (`image.failed`); `html` computed `:58-62` (`SafeHtml | null`).
  - Template to extract (`:16-27`): success `<figure class="genui-svg"
    [style.max-height.px]="height()">` with optional `<figcaption>{{ title() }}</figcaption>` and
    `<div class="genui-svg__frame" [innerHTML]="content"></div>`; fallback
    `<p class="genui-empty">{{ fallback }}</p>`. Hooks to move into `theme.ts` byte for byte:
    `genui-svg` (`:18`), `genui-svg__frame` (`:22`), `genui-empty` (`:25`). The `figcaption` has no
    class today and stays unclassed.
  - Inline styles to extract (`:28-39`): `.genui-svg__frame { display: flex; justify-content:
    center; }` and `.genui-svg__frame ::ng-deep svg { max-width: 100%; height: auto; }`; prepend
    `@use "../genui-palette";` and `@include genui-palette.dark-palette;` as the first two rules.
    No colour literal exists in the stylesheet.
  - Security boundary to preserve exactly: `html` calls `sanitizeSvg(this.code())` `:59`, returns
    `null` on `''` `:60`, and only then calls
    `this.sanitizer.bypassSecurityTrustHtml(cleaned)` `:61`. `sanitizeSvg` lives at
    `src/gen-ui/sanitize.ts:179-189` with the element allowlist `:55-79`, attribute allowlist
    `:81-132`, value rules `:136-145` and scrubber `:147-165`; do not edit it.
  - Helpers that stay unchanged: `src/gen-ui/i18n/genui-i18n.ts:36`/`:155` (`image.failed`);
    `src/gen-ui/types.ts:1304-1309` (`GenuiSvg`).
  - Wiring: `src/gen-ui/index.ts:40`; `src/gen-ui/components/genui-node/genui-node.component.ts:15`
    (`imports` `:55`; tag at `genui-node.component.html:751`); palette spec has no svg entry today;
    `src/gen-ui/genui.module.ts` lists no svg component.
  - No component spec exists; create
    `src/gen-ui/components/genui-svg/genui-svg.component.spec.ts` covering criterion 16
    (deterministic, no network; hostile markup rejection and fallback states).
- **FACTS — stories:**
  - `src/stories/gen-ui/genui-scene3d.stories.ts` (250 lines; JSDoc `:16-19`; Three stub `:22-153`;
    scene node `:155-165`; meta `:167-181`, title `Components/Gen UI/Scene 3D` `:168`, `threeLoader`
    provider in `getStoryMeta`; `Default` `:182` with no play; `MinimalScene` `:184`; `Error` `:194`;
    `Dispose` `:203` with play `:222`; `DarkMode` `:232-250`) and
    `genui-scene3d.stories.spec.ts:15-49` (3 tests at `:16`, `:26`, `:41`). Add the `Default` play
    per criterion 8 and pin it in the story spec.
  - `src/stories/gen-ui/genui-svg.stories.ts` (130 lines; JSDoc `:9-11`; chart SVG `:17-28`; unsafe
    SVG `:30-38`; meta `:40-57`, title `Components/Gen UI/Svg` `:41`; `Default` `:59` with no play;
    `Sanitized` `:61` with play `:67`; `NoTitle` `:80`; `Empty` `:88`; `InvalidMarkup` `:96`;
    `Malformed` `:104`; `DarkMode` `:112-130`) and `genui-svg.stories.spec.ts:17-48` (3 tests at
    `:18`, `:30`, `:38`). Add the `Default` play per criterion 17 and pin it in the story spec.
- **FACTS — shared:**
  - Palette mixin: `src/gen-ui/components/_genui-palette.scss:14-35` (`@mixin dark-palette`, 12
    `--decaf-*` tokens under `:host-context(.dcf-palette-dark)`).
  - Palette contract spec: `src/gen-ui/components/genui-palette.spec.ts:21-34` (`DARK_TOKENS`),
    `:36-46` (`COMPONENTS` table), 11 tests today; after this spec it lists both new classes and its
    `it.each` dark-token proof covers them.
  - Entry README: `src/gen-ui/README.md` theming `:99-115`, security boundaries `:145-157`, heavy
    engines `:159-164` (`three` `:161`, inline `svg` `:163`); name both classes and folders
    additively.
  - Contract API: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`);
    `src/lib/services/media/media.service.ts:98` (`isDarkModeSignal`), `:812` (`toggleClass`);
    `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`);
    `src/lib/shared/helpers.ts:352` (`generateRandomValue`);
    `src/lib/engine/index.ts:18` re-exports `NgxRenderingEngine` from the package.
  - Registry assertion pattern: `src/lib/components/card/card.component.spec.ts:306`
    (`NgxRenderingEngine.components('ngx-decaf-card').constructor`).
  - Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
    (no screenshots; `OnPush` not required on an existing component; graph editor excluded).
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository that
  is already up; never start a second one) and walk `Components/Gen UI/Scene 3D` and
  `Components/Gen UI/Svg` in light and dark, plus a 390 px width layout check; walk the scene3d
  `Default`, `Minimal scene`, `Error` and `Dispose`; walk the svg `Default`, `Sanitized`,
  `No title`, `Empty`, `Invalid markup`, `Malformed` and `Dark mode`. Record the result as prose in
  `REPORT.md` (no screenshots, per `POLICY.md`, 2026-12-16). A state that cannot be reached is
  reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/genui-scene3d*.spec.ts' --include='**/genui-svg*.spec.ts' --include='**/genui-palette.spec.ts'`;
  `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-genui-scene3d-svg/check-genui-scene3d-svg-contract.mjs [--contract]`;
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
   `<figure>`, `<figcaption>`, `<div>`, `<p>`, `<canvas>` and SVG markup; no library primitive
   replaces them in this slice, and any visual override stays in the entry's own files.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live where
   the repository keeps them (`theme.ts`/the template). Dark variants included. Palette only: no
   off-palette hex or rgb/hsl literal, no new colour. Gen-ui resolves colours through the
   `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` chain and compiles
   `_genui-palette.scss`; `theme.ts` holds the class-name slots byte for byte; both stylesheets stay
   palette-only layout with the dark mixin, and the scene3d numeric Three colors stay engine data.
6. **Labels never wrap** on tabs, segments and buttons; at narrow widths change the layout (stack),
   not the label.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; keep the scene3d
   `role="img"` with its `aria-label` fallback, the failure/fallback paragraphs, the title
   `figcaption`, the localized states and the focus outlines; contrast at least 4.5:1 through the
   palette tokens; targets at least 24x24 CSS px; `prefers-reduced-motion` respected.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** Keep the scene3d rendered/failed branches, the lazy load, the mesh cap
   and the dispose behavior; keep the svg figure/fallback branches, the allowlist sanitizer and the
   sanitize-before-bypass order. Message copy is library-owned through the existing
   `scene3d.failed` and `image.failed` keys; no new key, no invented copy, no raw enum on screen.
10. **Localization.** Every changed string keeps its key and params; no raw enum or status value on
    screen; no new key. The `'3D scene'` aria fallback and `scene3d.loading` stay as they are.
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
    the Storybook dev server: scene3d and svg render in light and dark; minimal, error, dispose,
    sanitized, empty, invalid and malformed states reachable"). No screenshots are produced, stored
    or indexed (`POLICY.md`, 2026-12-16). If the app cannot be run, stop short of claiming done:
    report `not visually verified` with the reason.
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
or holding a colour instead of a hook, the svg sanitizer allowlist or sanitize-before-bypass order
weakened, the scene3d `maxMeshes` cap or disposal dropped, the numeric Three colors converted to
unrequested tokens, a new class hook on the svg figcaption, a dropped class hook or public member,
a missing state, a missing locale key change, an inaccessible name, lost focus, a test that mocks
instead of rendering, a claim of visual correctness with no stated visual check, or the dark palette
mixin missing from a compiled stylesheet.
