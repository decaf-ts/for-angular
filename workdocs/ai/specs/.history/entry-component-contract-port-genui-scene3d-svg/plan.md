# Entry component contract port — gen-ui slice: scene3d and svg

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows 115 and 116 of the shared `entry-component-contract-port` inventory,
the next two `pending` gen-ui rows in roadmap order after the in-flight gen-ui rows 102-104 and
110-114 (rows 105-109 belong to the `agent` entry and are out of this planner's scope; the graph
editor is excluded):

- `GenuiScene3dComponent` (`ngx-decaf-genui-scene3d`, added 2026-11-20 in `24097fad`, roadmap row
  115): 168-line class at `src/gen-ui/components/engines/genui-scene3d.component.ts` with an inline
  template at lines 58-67 and inline styles at lines 68-80. It has no `.html`, no `.scss`, no
  `theme.ts`, no folder `README.md`, no component spec, no `@Dynamic()` and no `IDecafComponent`;
  its class imports none of the library contract symbols. The class hooks are `genui-empty`
  (line 60), `genui-scene__title` (line 63) and `genui-scene` (line 65). Its story
  `src/stories/gen-ui/genui-scene3d.stories.ts` (250 lines, five exports ending in `Dark mode`,
  with a `Dispose` play but no `Default` play) and its 3-test story spec already name the class
  and tag, so the roadmap records no story gap; `src/gen-ui/README.md` names the heavy `three`
  engine in prose at line 161 but neither the class nor the folder. The class carries behavior
  that must not move: lazy `assets.load('three')`, the `GENUI_LIMITS.maxMeshes` mesh slice, the
  five geometry branches (`box`, `sphere`, `cone`, `cylinder`, `torus`), background/ambient
  lighting, camera and renderer setup, renderer disposal in `ngOnDestroy`, and the localized
  `scene3d.failed` failure state. It carries no off-palette hex; the numeric Three material and
  light colors `0xffffff` and `0x6c8cff` are engine data, not CSS literals.
- `GenuiSvgComponent` (`ngx-decaf-genui-svg`, added 2026-11-20 in `24097fad`, roadmap row 116):
  63-line class at `src/gen-ui/components/engines/genui-svg.component.ts` with an inline template
  at lines 16-27 and inline styles at lines 28-39. It has no `.html`, no `.scss`, no `theme.ts`, no
  folder `README.md`, no component spec, no `@Dynamic()` and no `IDecafComponent`. The class hooks
  are `genui-svg` (line 18), `genui-svg__frame` (line 22) and `genui-empty` (line 25). Its story
  `src/stories/gen-ui/genui-svg.stories.ts` (130 lines, seven exports ending in `Dark mode`, with a
  `Sanitized` play but no `Default` play) and its 3-test story spec already name the class and tag,
  so the roadmap records no story gap; `src/gen-ui/README.md` names the inline `svg` kind in prose
  at line 163 but neither the class nor the folder. The class carries the security-sensitive
  contract that must not move: `sanitizeSvg` in `src/gen-ui/sanitize.ts` is the allowlist
  boundary, `DomSanitizer.bypassSecurityTrustHtml` runs only on its non-empty output, and empty,
  malformed or non-SVG-root markup renders the localized `image.failed` fallback.

Neither component lives in its own folder with the six contract artifacts, exposes the shared
`IDecafComponent` surface, carries `@Dynamic()` or follows the media service's dark palette; both
keep class hooks inside inline templates and bypass the entry's palette-only stylesheet chain even
though the entry already ships `_genui-palette.scss` with the 12 dark `--decaf-*` tokens.

When this ships, both renderers live in per-component folders with their own template, stylesheet,
`theme.ts`, spec and README, their look is palette-only SCSS compiled with the dark mixin, their
class hooks come from `theme.ts` slots, they implement `IDecafComponent`, carry `@Dynamic()` and
follow the media service's dark palette, the scene3d keeps its lazy Three load, mesh/geometry/
disposal behavior and failure state, the svg keeps its sanitizer allowlist, sanitize-before-bypass
order and localized fallback, both story sets gain a `Default` play, and the entry README names
both classes and folders.

## Shape

This reuses the contract pattern already delivered in the `gen-ui` entry by
`src/gen-ui/components/genui-visual/` (`theme.ts` slots, external template and stylesheet,
`IDecafComponent`, `@Dynamic()`, media-service dark toggle inside `untracked`, folder README) and
the in-flight gen-ui slices `entry-component-contract-port-genui-gantt-schedule/`,
`entry-component-contract-port-genui-social-diagram/`,
`entry-component-contract-port-genui-echart-map/` and
`entry-component-contract-port-genui-mermaid-plot/`. No new abstraction is introduced. The rules
that change an outcome stay where they are: the SVG allowlist sanitizer in
`src/gen-ui/sanitize.ts`, the engine loader in `src/gen-ui/genui-asset-loader.service.ts`, the
mesh cap in `src/gen-ui/limits.ts`, the node payloads in `src/gen-ui/types.ts` and the i18n
catalogs in `src/gen-ui/i18n/genui-i18n.ts`, all unchanged in behavior.

1. `GenuiScene3dComponent` (exists) moves into `src/gen-ui/components/genui-scene3d/` and renders
   through `genui-scene3d.component.html` (new) and `genui-scene3d.component.scss` (new), binding
   the slots of `genui-scene3d/theme.ts` (new); it keeps loading the engine through
   `GenuiAssetLoaderService` (exists) and keeps the `GENUI_LIMITS.maxMeshes` cap (exists).
2. The scene3d class (exists) gains `@Dynamic()`, the `IDecafComponent` surface, the
   `NgxMediaService` (exists) dark toggle inside `untracked`, `genui-scene3d.component.spec.ts`
   (new) and `README.md` (new).
3. `GenuiSvgComponent` (exists) moves into `src/gen-ui/components/genui-svg/`, renders through
   `genui-svg.component.html` (new) and `genui-svg.component.scss` (new), and binds the slots of
   `genui-svg/theme.ts` (new).
4. The svg class (exists) keeps its `sanitizeSvg` boundary and `DomSanitizer` bypass order, gains
   `@Dynamic()`, the `IDecafComponent` surface, the dark toggle, `genui-svg.component.spec.ts`
   (new) and `README.md` (new).
5. `src/gen-ui/index.ts` (exists, lines 40 and 46),
   `src/gen-ui/components/genui-node/genui-node.component.ts` (exists, lines 14-15) and
   `src/gen-ui/components/genui-palette.spec.ts` (exists) update their imports; the palette spec
   adds both components to its table; `src/gen-ui/genui.module.ts` (exists) stays unchanged.
6. `src/stories/gen-ui/genui-scene3d.stories.ts` (exists) and
   `src/stories/gen-ui/genui-svg.stories.ts` (exists) keep their story sets and gain a `Default`
   play; both 3-test story specs stay and pin the play; `src/gen-ui/README.md` (exists) names both
   classes and folders additively.
7. out: every selector, input, public member, class hook, i18n key and rendered behavior stays
   identical; the folders, `theme.ts` slots, `IDecafComponent` surface, palette-only styles, story
   plays and READMEs are the new observable surface.

```mermaid
flowchart LR
    A["GenuiScene3dComponent (exists, moves)"] --> B["genui-scene3d.component.html (new)"]
    B --> C["genui-scene3d/theme.ts (new)"]
    A --> D["genui-scene3d.component.scss (new)"]
    D --> E["_genui-palette.scss (exists)"]
    A --> F["GenuiAssetLoaderService (exists)"]
    A --> G["GENUI_LIMITS (exists)"]
    A --> H["GenuiI18nService (exists)"]
    A --> I["NgxMediaService (exists)"]
    J["GenuiSvgComponent (exists, moves)"] --> K["genui-svg.component.html (new)"]
    K --> L["genui-svg/theme.ts (new)"]
    J --> M["genui-svg.component.scss (new)"]
    M --> E
    J --> N["sanitizeSvg (exists)"]
    J --> H
    J --> I
    O["src/gen-ui/index.ts (exists)"] --> A
    O --> J
    P["genui-node.component.ts (exists)"] --> A
    P --> J
    Q["genui-palette.spec.ts (exists)"] --> A
    Q --> J
    R["genui-scene3d.stories.ts (exists)"] --> A
    S["genui-svg.stories.ts (exists)"] --> J
    T["src/gen-ui/README.md (exists)"] --> A
    T --> J
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - both selectors, the `node`/`code`/`title`/`height` inputs, every public signal/field/computed/method, every class hook, every `aria-*` binding and every i18n key keep their names, types and behavior; the scene3d keeps its callable `title` and public `host` viewChild, and both gain the contract members |
| stored data | nothing to migrate - both renderers are presentation-only: the scene3d reads a validated `GenuiScene3D` node and renders one frame, the svg sanitizes caller SVG markup and renders it inline |
| readers | `src/gen-ui/index.ts` and `src/gen-ui/components/genui-node/genui-node.component.ts` import the same classes from their folder paths; `genui-palette.spec.ts` imports both and lists them in its component table; the moved/new component specs read their folder paths; both story files and the entry README are updated readers |
| palette | the scene3d and svg stylesheets compile `_genui-palette.scss` and introduce no colour literal; `theme.ts` holds class hooks only; the existing scene3d numeric Three colors stay engine data and the svg stylesheet stays layout-only with `::ng-deep svg` sizing |

Data: none - both components render caller-supplied data and keep local UI state; nothing is
persisted, fetched or seeded by this slice (the scene3d fetches its `three` engine through the
existing configured lazy asset loader, unchanged; the svg is offline).

## Surface

None - nothing consumed outside: no route, service, fetch or persisted shape is added. The
selectors `ngx-decaf-genui-scene3d` and `ngx-decaf-genui-svg`, the exported class names, the
inputs and public members, every class hook and every i18n key keep their names and types. The
only public-contract details that move are the module paths of the two classes, which the entry
re-exports unchanged, and the shared contract members (`className`, `uid`, `locale`, `refreshing`,
`enableDarkMode`, `elementClass`) plus the `@Dynamic()` registry registration that every gen-ui
renderer already publishes.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts` pattern,
`@Dynamic()`, `IDecafComponent`, the `_genui-palette.scss` mixin, the secondary entry's exports,
the `GenuiScene3D`/`GenuiSvg` payloads and the story utilities already exist in the repository.

## Slices

Three slices, each independently verifiable and committed separately. S1 and S2 are **sequential,
not parallel**: their product folders and story files are disjoint, but they edit the same three
wiring files (`src/gen-ui/index.ts`,
`src/gen-ui/components/genui-node/genui-node.component.ts`,
`src/gen-ui/components/genui-palette.spec.ts`), and moving a class without its import updates
turns the tree-wide spec typecheck red. S3 waits for both. Across specs, this spec runs **after**
the in-flight `entry-component-contract-port-genui-gantt-schedule/` (rows 102-103),
`entry-component-contract-port-genui-social-diagram/` (rows 104 and 110),
`entry-component-contract-port-genui-echart-map/` (rows 111-112) and
`entry-component-contract-port-genui-mermaid-plot/` (rows 113-114), which edit the same wiring
files, move their classes out of `components/renderers/` and `components/engines/`, and update
`src/gen-ui/README.md` (the in-flight `genui.module.ts` edits belong to the gantt/schedule and
social-post moves only); no product file is shared, and the slices sequence at those shared files.
The in-flight harness-ui rows share no file: they touch `src/harness-ui/**`,
`src/harness-ui/README.md` and `src/stories/harness-ui/**` only.

1. **S1 — scene3d contract.** Move `genui-scene3d.component.ts` into
   `src/gen-ui/components/genui-scene3d/`, extract the template and styles into
   `genui-scene3d.component.{html,scss}` with the palette mixin first, create `theme.ts`
   (3 class slots: `root`, `title`, `empty`) and `README.md`, create
   `genui-scene3d.component.spec.ts` (successful render with a stubbed Three loader, background,
   ambient, five mesh geometries, defaults, `maxMeshes` cap, failure path, dispose on destroy, node
   change re-render, title/aria fallback, theme-slot walk, contract surface, renderable
   registration and dark reaction), add `@Dynamic()`, `IDecafComponent` and the dark-palette
   effect, update the three wiring files for the scene3d, add the `Default` play to the existing
   scene3d story and pin it in its 3-test story spec. Verification: the scoped lib unit run and
   the contract gate.
2. **S2 — svg contract.** Move `genui-svg.component.ts` into
   `src/gen-ui/components/genui-svg/`, extract `genui-svg.component.{html,scss}` with the palette
   mixin first, create `theme.ts` (3 class slots: `root`, `frame`, `empty`), `README.md` and
   `genui-svg.component.spec.ts` (valid sanitized render, hostile markup stripped with safe shapes
   surviving, title/height bindings, empty/malformed/non-SVG-root fallbacks, localized fallback,
   theme-slot walk, contract surface, renderable registration and dark reaction); keep
   `sanitizeSvg` and the `DomSanitizer` bypass order unchanged; add `@Dynamic()`, the
   `IDecafComponent` surface and the dark-palette effect; update the three wiring files for the
   svg; add the `Default` play to the existing svg story and pin it in its 3-test story spec. Runs
   after S1. Verification: the scoped lib unit run and the contract gate.
3. **S3 — entry README, evidence and gates.** Update `src/gen-ui/README.md` once for both
   components, fill the evidence index with the real gate output, keep the shared roadmap rows
   current, and run every gate.

## Criteria

### S1: GenuiScene3dComponent (P1)

The 3D scene renderer reaches the contract layout, palette-only styling, registration surface and
keeps its lazy engine, mesh/geometry, disposal and failure behavior unchanged.

**Acceptance Criteria**

1. The system SHALL place `GenuiScene3dComponent` in
   `src/gen-ui/components/genui-scene3d/` with `genui-scene3d.component.ts`,
   `genui-scene3d.component.html`, `genui-scene3d.component.scss`, `theme.ts`,
   `genui-scene3d.component.spec.ts` and `README.md`; the flat
   `src/gen-ui/components/engines/genui-scene3d.component.ts` SHALL be gone;
   `src/gen-ui/index.ts:46` SHALL export the class from
   `./components/genui-scene3d/genui-scene3d.component`;
   `src/gen-ui/components/genui-node/genui-node.component.ts:14` SHALL import it from
   `../genui-scene3d/genui-scene3d.component` (the `imports` entry and the
   `genui-node.component.html:771` tag stay unchanged);
   `src/gen-ui/components/genui-palette.spec.ts` SHALL import it from
   `./genui-scene3d/genui-scene3d.component` and list `GenuiScene3dComponent` in its component
   table; `src/gen-ui/genui.module.ts` SHALL stay unchanged (it lists neither component); and no
   file SHALL import the old `engines/genui-scene3d.component` path.
2. The component SHALL render through `templateUrl` and `styleUrl` with no inline `template:` or
   `styles:` property; the `.html` SHALL keep the failure `<p>` with `failureText()` bound through
   `theme.empty`, the conditional title `figcaption` with `title()` bound through `theme.title`,
   and the `div#host` with `role="img"`, `[attr.aria-label]="title() ?? '3D scene'"` and
   `elementClass()`; the `.scss` SHALL keep `@use "../genui-palette";` and
   `@include genui-palette.dark-palette;` as its first two rules, keep the `.genui-scene`
   `width: 100%; height: 280px` rule and the `.genui-scene canvas` `width: 100%; height: 100%;
   display: block` rule, and the compiled stylesheet SHALL carry the 12 dark `--decaf-*` tokens
   under `.dcf-palette-dark`.
3. The component SHALL keep its public contract: selector `ngx-decaf-genui-scene3d`; required
   input `node` (`GenuiNode`); public `host` viewChild; `failed` signal; `failureText` field
   resolving `scene3d.failed`; callable `title` reading `node.title`; `ngOnDestroy`; no
   `ChangeDetectionStrategy` added (POLICY); and the render behavior unchanged - lazy
   `assets.load('three')`, fallback dimensions 320 by 280 clamped to at least 1, `Color`
   background when a string, `PerspectiveCamera(45, width / height, 0.1, 1000)` at z 6 looking at
   the origin, `WebGLRenderer({ antialias: true, alpha: true })` sized and its canvas replacing
   the host children, ambient light clamped to 0..2 defaulting to 0.8, directional light 1.1 at
   (3, 4, 6), meshes sliced to `GENUI_LIMITS.maxMeshes` with the `sphere`/`cone`/`cylinder`/
   `torus`/`box` geometry map and `size` tuple handling, default position
   `[index * 1.6 - (count - 1) * 0.8, 0, 0]`, default rotation `[0, 0, 0]`, scale tuple,
   `MeshStandardMaterial` colour `0x6c8cff`, one `renderer.render(scene, camera)` call setting
   `failed` false on success, `failed` true on a rejected load or render error, and
   `renderer.dispose()` plus null on destroy; `GenuiAssetLoaderService`, `GENUI_LIMITS`,
   `src/gen-ui/types.ts` and the i18n catalogs SHALL stay unchanged.
4. The system SHALL expose `IGenuiScene3dTheme` and `genuiScene3dTheme` (`as const satisfies`) in
   `theme.ts` with the 3 slots `root`, `title` and `empty` holding `genui-scene`,
   `genui-scene__title` and `genui-empty` byte for byte; the component SHALL expose
   `protected readonly theme: IGenuiScene3dTheme = genuiScene3dTheme`; the template SHALL bind
   the title and empty slots through `theme` and the host through `elementClass()`; and the spec
   SHALL walk every slot through the rendered DOM reading each class string from the theme
   constant.
5. The scene3d `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values
   (every hex except `#fff`, `#ffffff`, `#000`, `#000000`), zero `rgb()`/`rgba()`/`hsl()`/`hsla()`
   literal other than pure black or white alpha, and zero relative `src/lib` imports; `theme.ts`
   SHALL hold class hooks only and the `.scss` SHALL stay palette-only layout with the dark
   mixin; the existing numeric Three colors `0xffffff` (lights) and `0x6c8cff` (material) SHALL
   stay engine data, not CSS colour literals.
6. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-genui-scene3d-<generated value>`, a `locale` model, a `refreshing` model,
   an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root
   slot with caller classes; the host `div#host` SHALL bind `elementClass()`; the class SHALL
   carry `@Dynamic()` and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
   `NgxMediaService.isDarkModeSignal()` inside `untracked` using an injected host `ElementRef`
   that SHALL NOT replace the public `host` viewChild.
7. The new deterministic spec `genui-scene3d.component.spec.ts` SHALL use a stub
   `GenuiAssetLoaderService` and a stub `NgxMediaService` (no real Three.js load or network) and
   SHALL prove: the rendered canvas is attached to the host and the engine renderer receives the
   scene and camera; the background color, ambient clamp, `GENUI_LIMITS.maxMeshes` cap, all five
   geometry kinds and the default position/rotation/scale sizing; the localized `scene3d.failed`
   text and absence of a canvas when the loader rejects; renderer disposal on destroy; a node
   change re-rendering; the title `figcaption`, the `'3D scene'` aria-label fallback, and the
   Portuguese locale failure; the three theme slots through the DOM from the theme constant; the
   `IDecafComponent` surface, `elementClass` caller merge and dark toggle; and
   `NgxRenderingEngine.components('ngx-decaf-genui-scene3d').constructor` resolving to the class.
8. The system SHALL keep `src/stories/gen-ui/genui-scene3d.stories.ts` with the
   `Components/Gen UI/Scene 3D` meta, `component: GenuiScene3dComponent`, the module JSDoc
   summary, the `three` stub loader provider and the five exports `Default`, `Minimal scene`,
   `Error`, `Dispose` (with its play) and `Dark mode`; `Default` SHALL gain a play asserting the
   `Primitive showcase` figcaption and
   a rendered `canvas` inside the `.genui-scene` host; and
   `src/stories/gen-ui/genui-scene3d.stories.spec.ts` SHALL keep its 3 tests and pin the `Default`
   play.
9. The folder `README.md` SHALL document what it is, the Consumer API (inputs, public members and
   contract members), the lazy `three` engine load and disposal, the five mesh shapes and
   `GENUI_LIMITS.maxMeshes` cap, the localized `scene3d.failed` failure state, the theme-slot
   class contract, the dark mixin, the gotchas and the scoped spec command.

### S2: GenuiSvgComponent (P1)

The inline SVG renderer reaches the contract layout, palette-only styling and registration
surface while keeping the sanitizer boundary, bypass order and localized fallback unchanged.

**Acceptance Criteria**

10. The system SHALL place `GenuiSvgComponent` in `src/gen-ui/components/genui-svg/` with
    `genui-svg.component.ts`, `genui-svg.component.html`, `genui-svg.component.scss`, `theme.ts`,
    `genui-svg.component.spec.ts` and `README.md`; the flat
    `src/gen-ui/components/engines/genui-svg.component.ts` SHALL be gone; `src/gen-ui/index.ts:40`
    SHALL export the class from `./components/genui-svg/genui-svg.component`;
    `src/gen-ui/components/genui-node/genui-node.component.ts:15` SHALL import it from
    `../genui-svg/genui-svg.component` (the `imports` entry and the
    `genui-node.component.html:751` tag stay unchanged);
    `src/gen-ui/components/genui-palette.spec.ts` SHALL import it from
    `./genui-svg/genui-svg.component` and list `GenuiSvgComponent` in its component table;
    `src/gen-ui/genui.module.ts` SHALL stay unchanged; and no file SHALL import the old
    `engines/genui-svg.component` path.
11. The component SHALL render through `templateUrl` and `styleUrl` with no inline `template:` or
    `styles:` property; the `.html` SHALL keep the success `<figure>` with `elementClass()` and
    `[style.max-height.px]="height()"`, the optional `figcaption` with `title()`, the frame
    `<div>` with `theme.frame` and `[innerHTML]` of the sanitized content, and the fallback `<p>`
    with `theme.empty` and `{{ fallback }}`; the `.scss` SHALL keep `@use "../genui-palette";`
    and `@include genui-palette.dark-palette;` as its first two rules, keep the `.genui-svg__frame`
    `display: flex; justify-content: center` rule and the `.genui-svg__frame ::ng-deep svg`
    `max-width: 100%; height: auto` rule, and the compiled stylesheet SHALL carry the 12 dark
    `--decaf-*` tokens under `.dcf-palette-dark`.
12. The component SHALL keep its public contract: selector `ngx-decaf-genui-svg`; inputs `code`
    (`string`, default `''`), `title` (`string | null`, default `null`), `height`
    (`number | null`, default `null`); `fallback` field resolving `image.failed`; `html` computed
    of type `SafeHtml | null`; no `ChangeDetectionStrategy` added (POLICY); `html` SHALL run
    `sanitizeSvg(code)` and return `null` on an empty result, calling
    `DomSanitizer.bypassSecurityTrustHtml` only after the allowlist sanitizer returned non-empty
    markup; `src/gen-ui/sanitize.ts` and the i18n catalogs SHALL stay unchanged.
13. The system SHALL expose `IGenuiSvgTheme` and `genuiSvgTheme` (`as const satisfies`) in
    `theme.ts` with the 3 slots `root`, `frame` and `empty` holding `genui-svg`,
    `genui-svg__frame` and `genui-empty` byte for byte; the component SHALL expose
    `protected readonly theme: IGenuiSvgTheme = genuiSvgTheme`; the template SHALL bind the frame
    and empty slots through `theme` and the
    root through `elementClass()`; the existing `figcaption` SHALL stay unclassed (no new hook);
    and the spec SHALL walk every slot through the rendered DOM reading each class string from
    the theme constant.
14. The svg `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values (every
    hex except `#fff`, `#ffffff`, `#000`, `#000000`), zero `rgb()`/`rgba()`/`hsl()`/`hsla()`
    literal other than pure black or white alpha, and zero relative `src/lib` imports; `theme.ts`
    SHALL hold class hooks only and the `.scss` SHALL stay palette-only layout with the dark
    mixin.
15. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
    defaulting to `dcf-genui-svg-<generated value>`, a `locale` model, a `refreshing` model, an
    `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root
    slot with caller classes; the root `figure` SHALL bind `elementClass()`; the class SHALL carry
    `@Dynamic()` and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
    `NgxMediaService.isDarkModeSignal()` inside `untracked`.
16. The new deterministic spec `genui-svg.component.spec.ts` SHALL use TestBed (no network) and
    SHALL prove: a valid SVG renders inside `.genui-svg__frame` with its elements; hostile markup
    (script, foreignObject, event handler, style attribute, `<a>` link) is stripped while safe
    sibling shapes survive; the title `figcaption` renders when provided and is absent otherwise;
    `[style.max-height.px]` applies `height`; empty, malformed and non-SVG-root markup render the
    localized `image.failed` fallback with no `<figure>`; the Portuguese locale fallback; the
    three theme slots through the DOM from the theme constant; the `IDecafComponent` surface,
    caller class merge and dark reaction; and
    `NgxRenderingEngine.components('ngx-decaf-genui-svg').constructor` resolving to the class.
17. The system SHALL keep `src/stories/gen-ui/genui-svg.stories.ts` with the
    `Components/Gen UI/Svg` meta, `component: GenuiSvgComponent`, the module JSDoc summary and
    the seven exports `Default`, `Sanitized` (with its play), `No title`, `Empty`,
    `Invalid markup`, `Malformed` and `Dark mode`; `Default` SHALL gain a play asserting the
    `.genui-svg__frame svg` and the
    `Quarterly revenue` figcaption; and `src/stories/gen-ui/genui-svg.stories.spec.ts` SHALL keep
    its 3 tests and pin the `Default` play.
18. The folder `README.md` SHALL document what it is, the Consumer API (inputs, public members and
    contract members), the `sanitizeSvg` allowlist boundary and sanitize-before-bypass order, the
    localized `image.failed` fallback, the `title`/`height` behavior, the theme-slot class
    contract, the dark mixin, the gotchas and the scoped spec command.

### S3: entry README, evidence, roadmap and gates (P1)

Both components are proven by the contract gate, the deterministic specs and the recorded gate
commands, with the entry README and the series guide kept current.

**Acceptance Criteria**

19. The system SHALL update `src/gen-ui/README.md` to name `GenuiScene3dComponent`
    (`components/genui-scene3d/`) and `GenuiSvgComponent` (`components/genui-svg/`) additively,
    keeping every existing statement in the additive-renderers, theming, security and
    heavy-engines sections true and not rewording another slice's text.
20. The evidence index SHALL record the scoped lib unit run, lint, the spec typecheck, the lib
    typecheck, both contract-gate modes and the parent roadmap gate with their exit status at the
    reviewed HEAD.
21. The shared roadmap rows 115 and 116 SHALL read
    `in spec entry-component-contract-port-genui-scene3d-svg` in `roadmap.md` (status and spec
    column) and in `evidence/inventory.tsv` (status column); row 101 SHALL stay `excluded`; rows
    102-114 and 117 SHALL stay outside this spec; and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-genui-scene3d-svg/check-genui-scene3d-svg-contract.mjs`
    SHALL exit 0 in default mode.
22. The scoped lib unit run SHALL pass the scene3d component spec, the svg component spec, the
    two 3-test story specs and the palette spec with both added components in its table; the
    lint gate and the two TypeScript gates SHALL pass.
23. The system SHALL have
    `node workdocs/ai/specs/features/entry-component-contract-port-genui-scene3d-svg/check-genui-scene3d-svg-contract.mjs --contract`
    exit 0 at the reviewed HEAD, proving the six artifacts per component, the 3 + 3 theme slots
    bound through the templates, `@Dynamic()`, `IDecafComponent`, the palette-only sources, the
    folder moves and wiring, both story plays and the entry README names.

## Out of scope

| Excluded | Why |
| --- | --- |
| Rows 102-114 (`GenuiGanttComponent`, `GenuiScheduleComponent`, `GenuiSocialPostComponent`, `GenuiDiagramComponent`, `GenuiEchartComponent`, `GenuiMapComponent`, `GenuiMermaidComponent`, `GenuiPlotComponent`) and their specs | In flight; this spec runs after them at the shared wiring files and never edits their files or spec folders |
| Rows 105-109 (agent entry), row 117 and every later row | Rows 105-109 belong to another entry; this planner's scope is harness-ui and gen-ui entries, with rows 115 and 116 taken in roadmap order |
| The graph editor rows (`src/diagrams/components/graph/**`) | Program scope excludes the graph editor (owner decision 2026-12-16, "nao pow, nao inclui graph!") |
| Adding either component to `src/gen-ui/genui.module.ts` | Neither component is in `GenuiModule` today; the entry export and `GenuiNodeComponent` import are their consumers, and adding a new NgModule export is an unrequested public API change |
| Changing the scene3d `node` input, the scene3d public `host` viewChild, the svg `code`/`title`/`height` inputs, `sanitize.ts`, `limits.ts`, `genui-asset-loader.service.ts`, `types.ts` or the i18n catalogs | They are the proven behavior contracts; the components keep importing them unchanged |
| Renaming the `genui-scene*`/`genui-svg*`/`genui-empty` class hooks or changing the `aria-*` bindings | They are the published selector and accessibility contract used by the component specs and the story plays |
| Converting the scene3d numeric Three material/lights colors or the `'3D scene'` aria fallback to new tokens or keys | They are existing engine data and an existing literal; changing either would alter behavior without an owner request |
| Adding `ChangeDetectionStrategy.OnPush` | Program policy: an existing component that lacks it stays as-is |
| Moving `theme.ts` slots into Tailwind utilities or renaming hooks to `dcf-*` | The entry's published styling system is token-based SCSS with the dark mixin; the gen-ui precedent keeps the hook names byte for byte |
| Adding i18n keys or changing copy | Both components resolve every visible string through existing `scene3d.failed`/`image.failed` keys; no new key is invented |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, lint and the two typechecks settle this delivery |
| Screenshots of any state | Program evidence policy (2026-12-16): no PNG evidence; a visual check is prose in `REPORT.md` |
| Adding seed data or fixtures | The components persist nothing |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two rows in this spec | Rows 115 (`GenuiScene3dComponent`, 168 class lines) and 116 (`GenuiSvgComponent`, 63 lines), three slices | Both are the next `pending` gen-ui rows in roadmap order, both sit below the program's 1144-line solo benchmark, and they share no product file | n |
| Sequential slices | S1 (scene3d) then S2 (svg); S3 after both | Both slices edit the same three wiring files (`src/gen-ui/index.ts`, `genui-node.component.ts`, `genui-palette.spec.ts`); moving a class without its import updates turns the tree-wide spec typecheck red | n |
| Shared-file sequencing against in-flight gen-ui rows 102-114 | This spec runs after `entry-component-contract-port-genui-gantt-schedule`, `genui-social-diagram`, `genui-echart-map` and `genui-mermaid-plot` land at `src/gen-ui/index.ts`, `src/gen-ui/components/genui-node/genui-node.component.ts`, `src/gen-ui/components/genui-palette.spec.ts` and `src/gen-ui/README.md` | Those specs edit the same files on their own lines (and `genui.module.ts` for gantt/schedule/social-post moves); running concurrently would conflict and leave the typecheck red mid-move; this spec does not touch `genui.module.ts` | y |
| Shared files against in-flight harness-ui rows | No shared file: those rows touch `src/harness-ui/**`, `src/harness-ui/README.md` and `src/stories/harness-ui/**` only | Different secondary entry; the gen-ui entry is untouched by those slices | y |
| Folder layout | `src/gen-ui/components/genui-scene3d/` and `src/gen-ui/components/genui-svg/` | The roadmap rule moves a flat component into its own `<area>/<name>/` folder so `theme.ts` and the README live with it; `engines/` keeps only the remaining unmoved engines after rows 110-114 move | n |
| Theme shape | Class-name slots (3 scene3d, 3 svg) whose values are the current hooks byte for byte; colours stay in token-based SCSS compiled with `_genui-palette.scss` | Matches the delivered `genui-visual` precedent: gen-ui styling is design-system token SCSS, not Tailwind utilities; the slots are the hooks the specs and consumers already select | n |
| Svg title figcaption | No new `title` hook; the bare `figcaption` stays unclassed and the svg has `root`, `frame`, `empty` slots | The current template has no class on the figcaption; inventing a hook nobody selects would fake a published selector | n |
| Scene3d public `host` and `title` | Keep `host` as the public `viewChild` signal and `title` as a callable function reading `node.title`; inject a separate `ElementRef` for the dark toggle | Preserves the public contract; changing either member type would break consumers and the template call `title()` | n |
| Scene3d numeric Three colors | Keep `0xffffff` and `0x6c8cff` as engine data passed to the Three API | They are not CSS literals or hex colours, the roadmap audit records no off-palette hex, and changing the material color would alter the rendered 3D look without an owner request | n |
| Svg `'3D scene'` literal aria fallback | Keep the literal `'3D scene'` fallback in the scene3d template; keep the svg `image.failed` and scene3d `scene3d.failed` keys unchanged | No key exists for that aria label and no new key is invented; the other strings already resolve through the i18n service | n |
| Svg sanitizer boundary | `sanitizeSvg` allowlist then `DomSanitizer.bypassSecurityTrustHtml` only on non-empty output; rejected markup renders the localized fallback | The current code is the security boundary; the port must preserve it rather than widen it | n |
| Story strengthening | Keep both existing story files, their exports and existing plays; add a `Default` play to each and pin it in the 3-test story spec | Both rows already have per-story files naming the class and closing with `Dark mode`; the plays prove the external-template render without adding new story files | n |
| `GenuiModule` registration | Neither component is added to `src/gen-ui/genui.module.ts`; the entry exports and `GenuiNodeComponent` imports stay their consumers | Neither is in the NgModule today; adding new exports is an unrequested public API change | n |
| Neighbour gate relaxation | None needed | Every `check-*.mjs` was scanned on 2026-12-16: the only match for row 115 is the mermaid-plot gate's list of rows whose status must stay valid and not be assigned to its spec; this spec's assignment keeps it valid. No gate pins row 115/116, either class, either tag or the old `engines/genui-scene3d`/`engines/genui-svg` paths | y |
| `saaskit/angular` counterpart | None; the reference checkout was searched on 2026-12-16 for both classes, tags and feature strings (0 matches) | The owner asked to inspect the counterpart before porting; the roadmap records `saaskit: none` for both rows | y |

**Parallel safety.** S1 and S2 are sequential because of the three shared wiring files; their
product folders and story files are disjoint. S3 touches `src/gen-ui/README.md`, the spec folder
and the two shared roadmap files. Across specs, no in-flight harness-ui row shares a file with
this slice; the in-flight gen-ui rows 102-114 sequence before this spec at the wiring files and
the entry README; the next gen-ui row (117) shares no file.

**Open questions:** none blocking - the pairing, the sequential slices, the folder layout, the
theme shapes, the scene3d member preservation and numeric colors, the svg figcaption, the
sanitizer boundary and the story strengthening are recorded above and do not stop the deliverable.

## Differences from the source

None - no visual design source binds this change; the current components are the evidence, and the
contract in `decaf-angular-component`, the `genui-visual` precedent and the styling skill's palette
define the target.

## Sources

- Owner instruction, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Scope instruction, 2026-12-16 (verbatim, as relayed): only harness-ui and gen-ui entries; next pending gen-ui rows after 114 are 115 then 116; rows 105-109 belong to other entries; graph excluded; one component only if above the 1144-line solo benchmark.
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 115 and 116, `evidence/inventory.tsv`); the freshest sliced templates `entry-component-contract-port-genui-mermaid-plot/` (rows 113-114) and `entry-component-contract-port-genui-echart-map/` (rows 111-112).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract and secondary-entry rules), `decaf-angular-styling` (palette, dark, hook naming), `decaf-angular-storybook` (closing `Dark mode`, module JSDoc, plays), `decaf-angular-testing` (theme slot proof through the DOM).
- Current state - scene3d: `src/gen-ui/components/engines/genui-scene3d.component.ts` (168 lines; imports 1-5, `ThreeApi` 7-47, class JSDoc 49-55, `@Component` 56-82 with selector 57, inline template 58-67 and inline styles 68-80, class 83, assets 84, i18n 85, `node` 88, `host` 90, `failed` 92, `failureText` 94, `renderer` 96, `title` 98, effect 100-107, `scaleTuple` 109-112, `render` 114-162 with load 116, background 121-123, camera 124-126, renderer 127-130, ambient 131, directional 132-134, mesh slice 135, geometry map 137-146, material 147, defaults 149-154, render 157, failed-state 158-161, `ngOnDestroy` 164-167).
- Current state - svg: `src/gen-ui/components/engines/genui-svg.component.ts` (63 lines; imports 1-4, class JSDoc 6-13, `@Component` 14-41 with selector 15, inline template 16-27 and inline styles 28-39, class 42, sanitizer 43, i18n 44, `code` 47, `title` 49, `height` 51, `fallback` 54, `html` 58-62).
- Consumers and wiring: `src/gen-ui/index.ts:40` (svg) and `:46` (scene3d); `src/gen-ui/components/genui-node/genui-node.component.ts:14` (scene3d) and `:15` (svg), imports array 54-55, tags at `genui-node.component.html:751` (svg) and `:771` (scene3d); `src/gen-ui/components/genui-palette.spec.ts` imports 6-14 and table 36-46 list neither component; `src/gen-ui/genui.module.ts:12-22` lists neither component.
- Stories and story specs: `src/stories/gen-ui/genui-scene3d.stories.ts` (250 lines; JSDoc 16-19, meta 167-181, title 168, `Default` 182 with no play, `MinimalScene` 184, `Error` 194, `Dispose` 203 with play 222, `DarkMode` 232-250) plus its 3-test `genui-scene3d.stories.spec.ts` (49 lines); `src/stories/gen-ui/genui-svg.stories.ts` (130 lines; JSDoc 9-11, meta 40-57, title 41, `Default` 59 with no play, `Sanitized` 61 with play 67, `NoTitle` 80, `Empty` 88, `InvalidMarkup` 96, `Malformed` 104, `DarkMode` 112-130) plus its 3-test `genui-svg.stories.spec.ts` (48 lines).
- Entry README: `src/gen-ui/README.md` theming 99-115, security boundaries 145-157 (`SVG sinks use the allowlist sanitizer` at 147-149), heavy engines 159-164 (`three` at 161, `svg` inline at 163).
- Contract analog: `src/gen-ui/components/genui-visual/` (component `@Dynamic()` at 89, `@Component` 90-96, `implements IDecafComponent` at 96, `theme` at 98, media service at 103, contract inputs 111-119, `elementClass` at 130, dark effect at 160-164; `theme.ts:25`/`:43`; `.scss:1-3` palette and token chain; `.html:2`/`:4`/`:8`/`:26` slot bindings; README structure at 6/18/46/61/74/90).
- Shared contracts: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`), `src/lib/services/media/media.service.ts:98` (`isDarkModeSignal`), `:812` (`toggleClass`), `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`), `src/lib/shared/helpers.ts:352` (`generateRandomValue`), `src/lib/engine/index.ts:18` re-export of `NgxRenderingEngine`, `src/lib/components/card/card.component.spec.ts:306` registry assertion pattern.
- Unchanged dependencies: `src/gen-ui/sanitize.ts:179-189` (`sanitizeSvg`), `src/gen-ui/genui-asset-loader.service.ts:52-62` (`load`), `src/gen-ui/limits.ts:107` (`maxMeshes` 5), `src/gen-ui/types.ts:1304-1309` (`GenuiSvg`), `:1353-1360` (`GenuiMesh`), `:1372-1378` (`GenuiScene3D`), `src/gen-ui/i18n/genui-i18n.ts:36`/`:155` (`image.failed`), `:50`/`:169` (`scene3d.failed`), `:51`/`:170` (`scene3d.loading`, unused today), `src/gen-ui/components/_genui-palette.scss` (12 dark `--decaf-*` tokens).
- The `saaskit/angular` reference checkout at `/home/demerson/development/saaskit/angular` holds no counterpart (searched 2026-12-16 for `GenuiScene3d`, `GenuiSvg`, `genui-scene3d` and `genui-svg` across `src/` and `tests/`; 0 matches).
