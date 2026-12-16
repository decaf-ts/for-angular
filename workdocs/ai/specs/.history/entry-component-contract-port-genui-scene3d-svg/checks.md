# Entry component contract port — gen-ui slice: scene3d and svg checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/genui-scene3d*.spec.ts' --include='**/genui-svg*.spec.ts' --include='**/genui-palette.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-genui-scene3d-svg/check-genui-scene3d-svg-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-genui-scene3d-svg/check-genui-scene3d-svg-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-genui-scene3d-svg/plan.md`

23 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

Neighbour gate relaxation: none needed — every `workdocs/ai/specs/features/*/check-*.mjs` was
scanned on 2026-12-16 and no neighbour gate pins row 115, row 116, either class, either tag or the
old `engines/genui-scene3d`/`engines/genui-svg` paths. The mermaid-plot gate validates row 115
under its status vocabulary and that it is not assigned to that spec; this spec's assignment
keeps it valid.

## Checks

### S1 - GenuiScene3dComponent

**C1** - The scene3d sits in `src/gen-ui/components/genui-scene3d/` with the six contract artifacts, the flat `engines/genui-scene3d.component.ts` is gone, `index.ts:46`, `genui-node.component.ts:14` and `genui-palette.spec.ts` point at the folder, the palette table lists the class, `genui.module.ts` is unchanged, and no file imports the old path (AC 1)
Proof: run contract | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green
Proof: run contract-state | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-scene3d/genui-scene3d.component.spec.ts

**C2** - The scene3d renders through `templateUrl`/`styleUrl` with no inline `template:`/`styles:`, keeps the failure paragraph, title figcaption and `div#host` bindings with `role="img"`, the `'3D scene'` aria fallback and `elementClass()`, and its `.scss` starts with `@use "../genui-palette"` plus `genui-palette.dark-palette` and keeps the `.genui-scene` and `.genui-scene canvas` rules so the compiled stylesheet carries the 12 dark tokens (AC 2)
Proof: run contract | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts

**C3** - The scene3d keeps its selector, required `node` input, public `host` viewChild, `failed` signal, `failureText` field, callable `title` and `ngOnDestroy`, adds no change-detection strategy, keeps the lazy `assets.load('three')` render with background, camera, renderer, ambient clamp, `GENUI_LIMITS.maxMeshes` cap, five geometry kinds, default transforms, material colour `0x6c8cff`, failure state and dispose-on-destroy, and keeps `GenuiAssetLoaderService`, `GENUI_LIMITS`, `types.ts` and the i18n catalogs unchanged (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-scene3d/genui-scene3d.component.spec.ts
Proof: run contract | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green

**C4** - `theme.ts` exposes `IGenuiScene3dTheme` and `genuiScene3dTheme` with the 3 slots `root`, `title` and `empty` holding `genui-scene`, `genui-scene__title` and `genui-empty` byte for byte, the template binds the title/empty slots through `theme` and the host through `elementClass()`, and the spec walks every slot through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-scene3d/genui-scene3d.component.spec.ts
Proof: run contract | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green

**C5** - The scene3d `.ts`/`.html`/`.scss`/`theme.ts` carry zero off-palette hex, zero functional colour literal other than black/white alpha and zero relative `src/lib` imports; `theme.ts` holds class hooks only, the scss stays palette-only layout with the dark mixin, and the numeric Three colors `0xffffff`/`0x6c8cff` stay engine data (AC 5)
Proof: run contract | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-scene3d/genui-scene3d.component.spec.ts

**C6** - The scene3d implements `IDecafComponent` (`className`, `uid` defaulting to `dcf-genui-scene3d-<generated>`, `locale`, `refreshing`, `enableDarkMode`, `elementClass` bound on the host div), carries `@Dynamic()`, registers under `ngx-decaf-genui-scene3d` in the engine registry, and toggles the dark palette class from the media signal inside `untracked` while keeping the public `host` viewChild (AC 6)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-scene3d/genui-scene3d.component.spec.ts
Proof: run contract | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green

**C7** - The new deterministic scene3d spec proves the canvas render and engine calls, background/ambient values, `maxMeshes` clamp, all five geometry branches and default transforms, the localized `scene3d.failed` failure state with no canvas, renderer disposal on destroy, node change re-render, title/aria fallback, Portuguese locale failure, the three theme slots, the contract surface and dark reaction, and the renderable registration (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-scene3d/genui-scene3d.component.spec.ts

**C8** - `src/stories/gen-ui/genui-scene3d.stories.ts` keeps the `Components/Gen UI/Scene 3D` meta, the five exports ending in `Dark mode` with the `Dispose` play, the JSDoc summary and the `three` stub loader provider, gains a `Default` play asserting the `Primitive showcase` figcaption and a rendered canvas inside `.genui-scene`, and its 3-test story spec pins meta, exports, args and the play (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-scene3d.stories.spec.ts
Proof: run contract | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green
Proof: walk - open `src/stories/gen-ui/genui-scene3d.stories.ts` and read the meta, exports, Default play and JSDoc against AC 8

**C9** - The scene3d README documents what it is, the Consumer API, the lazy `three` load and disposal, the mesh shapes and `maxMeshes` cap, the `scene3d.failed` failure state, the theme-slot contract, the dark mixin, the gotchas and the spec command (AC 9)
Proof: run contract | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/components/genui-scene3d/README.md` and read each named section against AC 9

### S2 - GenuiSvgComponent

**C10** - The svg sits in `src/gen-ui/components/genui-svg/` with the six contract artifacts, the flat `engines/genui-svg.component.ts` is gone, `index.ts:40`, `genui-node.component.ts:15` and `genui-palette.spec.ts` point at the folder, the palette table lists the class, `genui.module.ts` is unchanged, and no file imports the old path (AC 10)
Proof: run contract | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green
Proof: run contract-state | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-svg/genui-svg.component.spec.ts

**C11** - The svg renders through `templateUrl`/`styleUrl` with no inline `template:`/`styles:`, keeps the success figure with `elementClass()` and `[style.max-height.px]`, the optional title figcaption, the frame with `theme.frame` and `[innerHTML]`, and the fallback with `theme.empty`, and its `.scss` starts with `@use "../genui-palette"` plus `genui-palette.dark-palette` and keeps the flex centering and `::ng-deep svg` sizing rules so the compiled stylesheet carries the 12 dark tokens (AC 11)
Proof: run contract | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts

**C12** - The svg keeps its selector, `code`/`title`/`height` inputs with their defaults, `fallback` field resolving `image.failed`, `html` computed of type `SafeHtml | null`, adds no change-detection strategy, runs `sanitizeSvg` before `DomSanitizer.bypassSecurityTrustHtml` and returns `null` on an empty result, and keeps `sanitize.ts` and the i18n catalogs unchanged (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-svg/genui-svg.component.spec.ts
Proof: run contract | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green

**C13** - `theme.ts` exposes `IGenuiSvgTheme` and `genuiSvgTheme` with the 3 slots `root`, `frame` and `empty` holding `genui-svg`, `genui-svg__frame` and `genui-empty` byte for byte, the template binds the frame/empty slots through `theme` and the root through `elementClass()`, the title figcaption stays unclassed, and the spec walks every slot through the rendered DOM from the theme constant (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-svg/genui-svg.component.spec.ts
Proof: run contract | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green

**C14** - The svg `.ts`/`.html`/`.scss`/`theme.ts` carry zero off-palette hex, zero functional colour literal other than black/white alpha and zero relative `src/lib` imports; `theme.ts` holds class hooks only and the scss stays palette-only layout with the dark mixin (AC 14)
Proof: run contract | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-svg/genui-svg.component.spec.ts

**C15** - The svg implements `IDecafComponent` (`className`, `uid` defaulting to `dcf-genui-svg-<generated>`, `locale`, `refreshing`, `enableDarkMode`, `elementClass` bound on the root figure), carries `@Dynamic()`, registers under `ngx-decaf-genui-svg` in the engine registry, and toggles the dark palette class from the media signal inside `untracked` (AC 15)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-svg/genui-svg.component.spec.ts
Proof: run contract | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green

**C16** - The new deterministic svg spec proves a valid SVG rendered in the frame, hostile markup stripped with safe shapes surviving, the title figcaption and max-height style, the localized `image.failed` fallback for empty/malformed/non-SVG-root markup with no figure, the Portuguese locale fallback, the three theme slots, the contract surface and dark reaction, and the renderable registration (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-svg/genui-svg.component.spec.ts

**C17** - `src/stories/gen-ui/genui-svg.stories.ts` keeps the `Components/Gen UI/Svg` meta, the seven exports ending in `Dark mode` with the `Sanitized` play and the JSDoc summary, gains a `Default` play asserting `.genui-svg__frame svg` and the `Quarterly revenue` figcaption, and its 3-test story spec pins meta, exports, args and the play (AC 17)
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-svg.stories.spec.ts
Proof: run contract | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green
Proof: walk - open `src/stories/gen-ui/genui-svg.stories.ts` and read the meta, exports, Default play and JSDoc against AC 17

**C18** - The svg README documents what it is, the Consumer API, the `sanitizeSvg` allowlist boundary and sanitize-before-bypass order, the `image.failed` fallback, the title/height behavior, the theme-slot contract, the dark mixin, the gotchas and the spec command (AC 18)
Proof: run contract | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/components/genui-svg/README.md` and read each named section against AC 18

### S3 - entry README, evidence, roadmap and gates

**C19** - `src/gen-ui/README.md` names `GenuiScene3dComponent` (`components/genui-scene3d/`) and `GenuiSvgComponent` (`components/genui-svg/`) additively and keeps the additive-renderers, theming, security-boundaries and heavy-engines sections true (AC 19)
Proof: run contract | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/README.md` and read the additive-renderers, theming, security-boundaries and heavy-engines sections against AC 19

**C20** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 20)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-genui-scene3d-svg/evidence/index.md` and read the implementation block

**C21** - Shared roadmap rows 115 and 116 are `in spec entry-component-contract-port-genui-scene3d-svg` in `roadmap.md` and `evidence/inventory.tsv`, row 101 stays `excluded`, rows 102-114 and 117 stay outside this spec, and the roadmap and contract-state gates exit 0 at HEAD (AC 21)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract-state | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec

**C22** - The scoped lib run passes the scene3d component spec, the svg component spec, the two 3-test story specs and the palette spec with both components in its table; lint and both typechecks exit 0 (AC 22)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-scene3d/genui-scene3d.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-svg/genui-svg.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-scene3d.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-svg.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0

**C23** - The contract gate passes in `--contract` mode, proving the six artifacts per component, the 3 + 3 slots, `@Dynamic()`, `IDecafComponent`, the palette-only sources, the moves and wiring, both story plays and the entry README names (AC 23)
Proof: run contract | check-genui-scene3d-svg-contract: rows 115 and 116 assigned to this spec, contract green

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (12) | scene3d `.ts` C1 · scene3d `.html` C2 · scene3d `.scss` C2 · scene3d `theme.ts` C4 · scene3d README C9 · scene3d spec C7 · svg `.ts` C10 · svg `.html` C11 · svg `.scss` C11 · svg `theme.ts` C13 · svg README C18 · svg spec C16 | - |
| scene3d theme slots (3) | `root` C4 · `title` C4 · `empty` C4 | - |
| svg theme slots (3) | `root` C13 · `frame` C13 · `empty` C13 | - |
| class hooks (6) | scene3d `genui-scene` C4 · scene3d `genui-scene__title` C4 · scene3d `genui-empty` C4 · svg `genui-svg` C13 · svg `genui-svg__frame` C13 · svg `genui-empty` C13 | - |
| scene3d public members (6) | `node` C3 · `host` C3 · `failed` C3 · `failureText` C3 · `title` C3 · `ngOnDestroy` C3 | - |
| svg public members (5) | `code` C12 · `title` C12 · `height` C12 · `fallback` C12 · `html` C12 | - |
| contract members (14) | scene3d `@Dynamic` C6 · scene3d `className` C6 · scene3d `uid` C6 · scene3d `locale` C6 · scene3d `refreshing` C6 · scene3d `enableDarkMode` C6 · scene3d `elementClass` C6 · svg `@Dynamic` C15 · svg `className` C15 · svg `uid` C15 · svg `locale` C15 · svg `refreshing` C15 · svg `enableDarkMode` C15 · svg `elementClass` C15 | - |
| scene3d behaviors (10) | lazy three load C7 · background Color C7 · ambient clamp C7 · camera and renderer C7 · five mesh geometries C7 · default transforms C7 · maxMeshes cap C7 · failure text C7 · dispose on destroy C7 · node change re-render C7 | - |
| svg behaviors (10) | valid SVG render C16 · hostile markup stripped C16 · safe shapes survive C16 · title figcaption C16 · max-height style C16 · empty fallback C16 · malformed fallback C16 · non-SVG-root fallback C16 · localized fallback C16 · bypass order C16 | - |
| stories (12) | scene3d Default C8 · scene3d Minimal scene C8 · scene3d Error C8 · scene3d Dispose C8 · scene3d Dark mode C8 · svg Default C17 · svg Sanitized C17 · svg No title C17 · svg Empty C17 · svg Invalid markup C17 · svg Malformed C17 · svg Dark mode C17 | - |
| story plays (2) | scene3d Default play C8 · svg Default play C17 | - |
| i18n keys (2) | `scene3d.failed` C3 · `image.failed` C12 | - |
| renderable registrations (2) | scene3d registry C6 · svg registry C15 | - |
| svg sanitizer boundary (3) | allowlist `sanitizeSvg` C12 · sanitized-before-bypass C12 · rejected fallback C12 | - |
| palette-audited files (8) | scene3d `.ts` C5 · scene3d `.html` C5 · scene3d `.scss` C5 · scene3d `theme.ts` C5 · svg `.ts` C14 · svg `.html` C14 · svg `.scss` C14 · svg `theme.ts` C14 | - |
| wiring (9) | index scene3d C1 · index svg C10 · genui-node scene3d C1 · genui-node svg C10 · palette import scene3d C1 · palette import svg C10 · palette row scene3d C1 · palette row svg C10 · genui.module unchanged C1 C10 | - |
| shared roadmap state (5) | roadmap row 115 C21 · roadmap row 116 C21 · inventory row 115 C21 · inventory row 116 C21 · row 101 excluded C21 | - |
| gates (8) | unit-lib C22 · contract C23 · contract-state C21 · roadmap C21 · lint C22 · spec typecheck C22 · lib typecheck C22 · palette dark spec C2 C11 | - |

- Claims naming a selector, a class hook, a theme slot, a wiring path or a public member (C1 C3 C4 C5 C6 C10 C12 C13 C14 C15 C16) each have a contract-gate or unit proof that fails if the name, path or binding is lost.

## Swept

- validation: C5, C14, C12, C7 - palette-only sources; the svg allowlist sanitizer strips hostile elements and attributes before the bypass; the scene3d mesh list stays capped by `GENUI_LIMITS.maxMeshes`
- failure modes: C7, C16 - a rejected or throwing Three load renders the localized `scene3d.failed` paragraph and no canvas; rejected SVG markup renders the localized `image.failed` fallback with no figure
- idempotency: C7, C16 - the scene3d re-renders from the node and replaces the host canvas; the svg derives `html` purely from `code` through a computed
- authorization: n/a - neither component adds a route, guard, credential or host data access; the svg stays inside the allowlist sanitizer and the scene3d loads `three` through the existing configured asset loader
- concurrency: C7 - the async scene3d render awaits the loaded engine and replaces the host children; the svg is a pure synchronous computed
- data lifecycle: n/a - nothing is persisted, fetched as data or seeded; both render caller-supplied payloads and keep local UI state
- dependency failure: C7 - a rejected `three` load sets `failed` and renders the localized failure; the svg has no external dependency beyond the browser DOMParser/XMLSerializer
- state transitions: C6, C7, C15, C16 - scene3d failed/rendered branches; svg fallback/figure branches; the media signal toggles `dcf-palette-dark` on both hosts
- observability: C2, C7, C11, C16 - `role="img"`, `aria-label`, figcaption title, localized failure/fallback text and the theme-slot DOM hooks are the observable structure

## Handoff

- **Base commit:** `7c13febf4b21bcee0e26b14e8c65cab4f5fcbe94` (branch `newForAngularMigrations`, 2026-12-16). The shared checkout carried uncommitted harness-ui move work, other planners' workdocs edits and in-flight gen-ui spec folders, so the baseline gates were measured in a detached worktree at this commit (`/tmp/decaf-genui-scene3d-svg-baseline`, clean HEAD checkout with the checkout's `node_modules` linked; details in `evidence/index.md`).
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the detached worktree: scoped lib run green (3 files, 17 tests: scene3d story 3, svg story 3, palette 11); lint `All files pass linting.`; spec and lib typechecks exit 0; roadmap gate green (detached HEAD: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded; shared tree before this assignment: 173 rows, 48 ported, 50 pending, 3 done, 35 in spec, 37 excluded; after the rows 115-116 assignment: 173 rows, 48 ported, 48 pending, 3 done, 37 in spec, 37 excluded); the new contract gate is green in default mode after the rows 115 and 116 assignment and red in `--contract` mode before implementation by design
- **Relaxed:** none - no neighbour gate pins row 115, row 116, the classes, the tags or the old paths (every `check-*.mjs` was scanned on 2026-12-16)
- **Abandoned:** nothing
- **Walked:** not walked by the planner - the implementer may note a visual check of both story sets in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
