# Entry component contract port — gen-ui slice: echart and map checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/genui-echart*.spec.ts' --include='**/genui-map*.spec.ts' --include='**/genui-palette.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-genui-echart-map/check-genui-echart-map-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-genui-echart-map/check-genui-echart-map-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-genui-echart-map/plan.md`

23 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

Neighbour gate relaxation: none needed — every `workdocs/ai/specs/features/*/check-*.mjs` was
scanned on 2026-12-16 and no neighbour gate pins row 111, row 112, either class, either tag or the
old `engines/genui-echart`/`engines/genui-map` paths. Rows 102-104 and 110 keep their own specs'
guards; the new gate accepts any valid status for them and never requires them to stay `pending`.

## Checks

### S1 - GenuiEchartComponent

**C1** - The echart sits in `src/gen-ui/components/genui-echart/` with the six contract artifacts, the flat `engines/genui-echart.component.{ts,spec.ts}` files are gone, `index.ts:44`, `genui-node.component.ts:10` and `genui-palette.spec.ts` point at the folder, the palette table lists the class, `genui.module.ts` is unchanged, and no file imports the old path (AC 1)
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green
Proof: run contract-state | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-echart/genui-echart.component.spec.ts

**C2** - The echart renders through `templateUrl`/`styleUrl` with no inline `template:`/`styles:`, keeps the failure paragraph, title figcaption and chart host bindings, and its `.scss` starts with `@use "../genui-palette"` plus `genui-palette.dark-palette` so the compiled stylesheet carries the 12 dark tokens (AC 2)
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts

**C3** - The echart keeps its selector, `node`/`state` inputs, `host`, `failed`, `failureText`, `ngOnInit`/`ngOnDestroy` and the internal spec-exercised members; it defines `title` and `height` computeds over the node, adds no change-detection strategy, keeps the 4 existing behavior tests, and renders the title figcaption and height from the node (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-echart/genui-echart.component.spec.ts
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green

**C4** - `theme.ts` exposes `IGenuiEchartTheme` and `genuiEchartTheme` with the 3 slots `root`, `title` and `empty` holding the current hooks byte for byte, the template binds the title/empty slots through `theme` and the host through `elementClass()`, and the spec walks every slot through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-echart/genui-echart.component.spec.ts
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green

**C5** - The echart `.ts`/`.html`/`.scss`/`theme.ts` carry zero off-palette hex (the `#1f2430`, `#4b5563`, `#d9dee8` fallbacks resolved), zero functional colour literal other than black/white alpha and zero relative `src/lib` imports; `themeColors` reads the computed style through the three token chains ending in `--dcf-color-*` and returns palette token expressions without a view; the spec proves host tokens win and the fallback chain resolves (AC 5)
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-echart/genui-echart.component.spec.ts

**C6** - The echart implements `IDecafComponent` (`className`, `uid` defaulting to `dcf-genui-echart-<generated>`, `locale`, `refreshing`, `enableDarkMode`, `elementClass` bound on the chart host), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 6)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-echart/genui-echart.component.spec.ts
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green

**C7** - The echart preserves the localized `chart.failed` failure state, `role="img"` aria label, all 14 presets, raw-option sanitization, authored-style precedence, the appearance-only theme patch, dispose on destroy, the `GenuiNodeComponent` dispatch and the `GENUI_LIMITS` caps (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-echart/genui-echart.component.spec.ts
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green

**C8** - `src/stories/gen-ui/genui-echart.stories.ts` keeps the `Components/Gen UI/Echart` meta, the six exports ending in `Dark mode`, gains a `Default` play asserting the `Monthly sessions` figcaption and the `role="img"` host, and its 3-test story spec pins meta, exports, args and the play (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-echart.stories.spec.ts
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green
Proof: walk - open `src/stories/gen-ui/genui-echart.stories.ts` and read the meta, exports, Default play and JSDoc against AC 8

**C9** - The echart README documents what it is, the Consumer API, the lazy load, the sanitizer, the theme-default and patch contract, the palette token resolution, `chart.failed`, the theme-slot contract, the dark mixin, the gotchas and the spec command (AC 9)
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/components/genui-echart/README.md` and read each named section against AC 9

### S2 - GenuiMapComponent

**C10** - The map sits in `src/gen-ui/components/genui-map/` with the six contract artifacts, the flat `engines/genui-map.component.ts` is gone, `index.ts:47`, `genui-node.component.ts:11` and `genui-palette.spec.ts` point at the folder, the palette table lists the class, `genui.module.ts` is unchanged, and no file imports the old path (AC 10)
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green
Proof: run contract-state | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-map/genui-map.component.spec.ts

**C11** - The map renders through `templateUrl`/`styleUrl` with no inline `template:`/`styles:`, keeps the figure, title, empty state, offline SVG, markers, routes, list and note, and its `.scss` starts with `@use "../genui-palette"` plus `genui-palette.dark-palette` so the compiled stylesheet carries the 12 dark tokens (AC 11)
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts

**C12** - The map keeps its selector, required `node`/`state` inputs, public fields, computeds and `select`, adds no change-detection strategy, clamps `points`/`routes` to the `GENUI_LIMITS` caps, projects coordinates into the 100x60 view box, and writes the selection into the field named by the node `id` (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-map/genui-map.component.spec.ts
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green

**C13** - `theme.ts` exposes `IGenuiMapTheme` and `genuiMapTheme` with the 11 slots holding the current hooks byte for byte, the template binds every slot (root through `elementClass()`), the selected marker/item classes flip with `selected()`, and the spec walks every slot through the rendered DOM from the theme constant (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-map/genui-map.component.spec.ts
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green

**C14** - The map `.ts`/`.html`/`.scss`/`theme.ts` carry zero off-palette hex (the `#3b5bdb`, `#6b7280`, `#e8590c`, `#eef2f8` occurrences resolved), zero functional colour literal other than black/white alpha and zero relative `src/lib` imports; every colour ends in a `--dcf-color-*` token (gray-1, secondary, warning, gray-6), and the spec reads the moved stylesheet path proving the palette mixin and no literals (AC 14)
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-map/genui-map.component.spec.ts

**C15** - The map implements `IDecafComponent` (`className`, `uid` defaulting to `dcf-genui-map-<generated>`, `locale`, `refreshing`, `enableDarkMode`, `elementClass` on the root figure), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 15)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-map/genui-map.component.spec.ts
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green

**C16** - The map preserves the localized `map.empty` state, `map.canvas`/`map.select`/`map.offline` texts, SVG surface/route/marker rendering with `<title>` labels, marker and list click selection flipping the selected classes, the `selected` computed reading the state field, the `GenuiNodeComponent` map dispatch and the no-network contract (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-map/genui-map.component.spec.ts
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green

**C17** - `src/stories/gen-ui/genui-map.stories.ts` keeps the `Components/Gen UI/Map` meta, the JSDoc summary, the `Default` play and the `Selection`/`Empty`/`Dark mode` exports, and its 3-test story spec pins meta, exports, args and the play (AC 17)
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-map.stories.spec.ts
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green
Proof: walk - open `src/stories/gen-ui/genui-map.stories.ts` and read the meta, exports, Default play and JSDoc against AC 17

**C18** - The map README documents what it is, the Consumer API, the offline projection and limits, the selection state contract, the map i18n keys, the theme-slot contract, the dark mixin, the gotchas and the spec command (AC 18)
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/components/genui-map/README.md` and read each named section against AC 18

### S3 - entry README, evidence, roadmap and gates

**C19** - `src/gen-ui/README.md` names `GenuiEchartComponent` (`components/genui-echart/`) and `GenuiMapComponent` (`components/genui-map/`) additively and keeps the theming, security and heavy-engines sections true (AC 19)
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/README.md` and read the theming, security and heavy-engines sections against AC 19

**C20** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 20)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-genui-echart-map/evidence/index.md` and read the implementation block

**C21** - Shared roadmap rows 111 and 112 are `in spec entry-component-contract-port-genui-echart-map` in `roadmap.md` and `evidence/inventory.tsv`, row 101 stays `excluded`, rows 102-110 and 113 stay outside this spec, and the roadmap and contract-state gates exit 0 at HEAD (AC 21)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract-state | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec

**C22** - The scoped lib run passes the moved echart spec, the new map spec, the two 3-test story specs and the 13-test palette spec; lint and both typechecks exit 0 (AC 22)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-echart/genui-echart.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-map/genui-map.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-echart.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-map.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0

**C23** - The contract gate passes in `--contract` mode, proving the six artifacts per component, the 3 + 11 slots, `@Dynamic()`, `IDecafComponent`, the palette-only sources, the moves and wiring, the echart title/height restore, both story sets and the entry README names (AC 23)
Proof: run contract | check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (12) | echart `.ts` C1 · echart `.html` C2 · echart `.scss` C2 · echart `theme.ts` C4 · echart README C9 · echart spec C1 · map `.ts` C10 · map `.html` C11 · map `.scss` C11 · map `theme.ts` C13 · map README C18 · map spec C10 | - |
| echart theme slots (3) | `root` C4 · `title` C4 · `empty` C4 | - |
| map theme slots (11) | `root` C13 · `title` C13 · `empty` C13 · `canvas` C13 · `surface` C13 · `route` C13 · `marker` C13 · `markerSelected` C13 · `list` C13 · `itemSelected` C13 · `note` C13 | - |
| class hooks (14) | `genui-echart` C4 · `genui-echart__title` C4 · `genui-empty` C4 · `genui-map` C13 · `genui-map__title` C13 · `genui-map__canvas` C13 · `genui-map__surface` C13 · `genui-map__route` C13 · `genui-map__marker` C13 · `genui-map__marker--selected` C13 · `genui-map__list` C13 · `genui-map__item--selected` C13 · `genui-map__note` C13 · `genui-empty` map C13 | - |
| echart public members (9) | `node` C3 · `state` C3 · `host` C3 · `failed` C3 · `failureText` C3 · `title` C3 · `height` C3 · `ngOnInit` C3 · `ngOnDestroy` C3 | - |
| echart internal spec members (8) | `data` C7 · `buildOption` C7 · `themeColors` C5 · `themeDefaults` C7 · `withThemeDefaults` C7 · `applyTheme` C7 · `lastNode` C7 · `instance` C7 | - |
| map public members (12) | `node` C12 · `state` C12 · `emptyText` C12 · `offlineText` C12 · `canvasLabel` C12 · `selectLabel` C12 · `title` C12 · `id` C12 · `selected` C12 · `points` C12 · `routes` C12 · `select` C12 | - |
| contract members (14) | echart `@Dynamic` C6 · echart `className` C6 · echart `uid` C6 · echart `locale` C6 · echart `refreshing` C6 · echart `enableDarkMode` C6 · echart `elementClass` C6 · map `@Dynamic` C15 · map `className` C15 · map `uid` C15 · map `locale` C15 · map `refreshing` C15 · map `enableDarkMode` C15 · map `elementClass` C15 | - |
| echart token chains (3) | primary C5 · secondary C5 · border C5 | - |
| echart behaviors (7) | authored precedence C7 · only missing keys C7 · merge semantics C7 · failed patch C7 · title/height render C3 · token fallback chain C5 · dark reaction C6 | - |
| map behaviors (8) | empty state C16 · markers projection C12 · routes C12 · limits clamp C12 · selection from state C16 · click select C16 · aria labels C16 · node dispatch C16 | - |
| stories (10) | echart Default C8 · echart Presets C8 · echart Options C8 · echart Error C8 · echart Dispose C8 · echart Dark mode C8 · map Default C17 · map Selection C17 · map Empty C17 · map Dark mode C17 | - |
| story plays (2) | echart Default play C8 · map Default play C17 | - |
| i18n keys (5) | `chart.failed` C7 · `map.empty` C16 · `map.offline` C16 · `map.canvas` C16 · `map.select` C16 | - |
| wiring (9) | index.ts echart C1 · index.ts map C10 · genui-node.ts echart C1 · genui-node.ts map C10 · palette spec echart import C1 · palette spec map import C10 · palette spec echart row C1 · palette spec map row C10 · genui.module.ts unchanged C1 | - |
| palette-audited files (8) | echart `.ts` C5 · echart `.html` C5 · echart `.scss` C5 · echart `theme.ts` C5 · map `.ts` C14 · map `.html` C14 · map `.scss` C14 · map `theme.ts` C14 | - |
| shared roadmap state (5) | `roadmap.md` row 111 C21 · `roadmap.md` row 112 C21 · `inventory.tsv` row 111 C21 · `inventory.tsv` row 112 C21 · row 101 excluded C21 | - |
| gates (8) | unit-lib C22 · contract C23 · contract-state C21 · roadmap C21 · lint C22 · spec typecheck C22 · lib typecheck C22 · palette dark spec C2/C11 | - |

- Claims naming a selector, a class hook, a theme slot, a token chain or a wiring path (C1 C3 C4 C5 C6 C10 C12 C13 C14 C15 C16) each have a contract-gate or unit proof that fails if the name, path or binding is lost.

## Swept

- validation: C5, C14, C12, C7 - palette-only sources and resolved token chains; map coordinate projection and limits clamps; raw ECharts options still pass through `sanitizeEChartOption` and the `GENUI_LIMITS` caps
- failure modes: C7, C16 - an ECharts asset failure renders the localized `chart.failed` paragraph and a map without locations renders the localized `map.empty` state
- idempotency: C16 - selecting the same location writes the same field value; both components derive their render state from pure computeds
- authorization: n/a - neither component adds a route, guard, credential or host data access; the map is offline-only
- concurrency: C7 - ECharts state is local to the instance, survives a theme patch and is disposed on destroy; the map has only synchronous signals
- data lifecycle: n/a - nothing is persisted; the map writes the selection into the caller-owned `GenuiBlockState` field
- dependency failure: C7 - a rejected ECharts loader sets `failed` and renders the localized failure text; the map has no external dependency
- state transitions: C5, C6, C13, C15, C16 - theme attribute mutations patch the live ECharts instance; the media signal toggles `dcf-palette-dark`; map selection flips the marker and item state classes
- observability: C2, C7, C11, C16 - role="img" and aria-label bindings, figcaption title, localized failure/empty text, `aria-label` on the canvas and list, and the theme-slot DOM hooks are the observable structure

## Handoff

- **Base commit:** `0e89d536d702fb4d65240b699defd48f80b06c9e` (branch `newForAngularMigrations`, 2026-12-16). The shared checkout carried uncommitted workdocs edits from other planners and a modified `src/harness-ui/README.md`, so the baseline gates were measured in a detached worktree at this commit (`/tmp/decaf-genui-echart-map-baseline`, clean HEAD checkout with the checkout's `node_modules` linked; details in `evidence/index.md`).
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the detached worktree: scoped lib run green (4 files, 21 tests: echart component 4, echart story 3, map story 3, palette 11); lint `All files pass linting.`; spec and lib typechecks `TypeScript: No errors found`; roadmap gate green (detached HEAD: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded; shared tree after this assignment: 54 pending becomes 52 and 31 in spec becomes 33); the new contract gate is green in default mode after the rows 111 and 112 assignment and red in `--contract` mode before implementation by design (details in `evidence/index.md`)
- **Relaxed:** none - no neighbour gate pins row 111, row 112, the classes, the tags or the old paths (every `check-*.mjs` was scanned on 2026-12-16)
- **Abandoned:** nothing
- **Walked:** not walked by the planner - the implementer may note a visual check of both story sets in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
