# Entry component contract port — gen-ui slice: action provenance and block checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/genui-block*.spec.ts' --include='**/genui-action-provenance*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/plan.md`

20 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

Neighbour gate relaxation: none needed — every `workdocs/ai/specs/features/*/check-*.mjs` was
scanned on 2026-12-16 and no neighbour gate pins row 117, row 118, either class, either tag or
either folder. The scene3d-svg gate lists row 117 among the rows whose status must stay valid and
not be assigned to *that* spec; this spec's assignment keeps it valid.

## Checks

### S1 - GenuiBlockComponent

**C1** - The block keeps its folder with the six contract artifacts, renders through `templateUrl`/`styleUrl` (no inline template/styles, no `styleUrls`), `index.ts:35` and `genui.module.ts:3,13` keep their imports, every consumer keeps importing it from the folder, and no file imports another path (AC 1)
Proof: run contract | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec, contract green
Proof: run contract-state | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-block/genui-block.component.spec.ts

**C2** - The block keeps its selector, `spec`/`context`/`stateKey`/`persist` inputs with their defaults, `action`/`openLink` outputs, public `state` and `t`, adds no change-detection strategy, and keeps `configure`/`collectSecretIds`, the `${sessionId}:${blockId}:${specId}` hydrate-once key, the save-effect scope guard, `dispatch` emitting the request and relaying with the secret ids, with the action service, interaction store, render context and i18n catalogs unchanged (AC 2)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-block/genui-block.component.spec.ts
Proof: run contract | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec, contract green

**C3** - The block template keeps the data attributes and `elementClass()` root, the conditional title header with the `panel.badge` badge, the `block.panelFallback` panel branch without items, the items container with the `spec().gap ?? 16` pixel gap and one `ngx-decaf-genui-node` per item at depth 0, and the trailing `ngx-decaf-genui-action-provenance` child (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-block/genui-block.component.spec.ts
Proof: run contract | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec, contract green

**C4** - `theme.ts` exposes `IGenuiBlockTheme` and `genuiBlockTheme` with the 6 slots `root`, `header`, `badge`, `title`, `items` and `panelHint` holding the six `genui-block*` hooks byte for byte, the template binds every non-root slot through `theme` and the root through `elementClass()`, and the spec walks every slot through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-block/genui-block.component.spec.ts
Proof: run contract | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec, contract green

**C5** - The block implements `IDecafComponent` (`className`, `uid` defaulting to `dcf-genui-block-<generated>`, `locale`, `refreshing`, `enableDarkMode`, `elementClass` bound on the root section), carries `@Dynamic()`, registers under `ngx-decaf-genui-block` in the engine registry, and toggles the dark palette class from the media signal inside `untracked` (AC 5)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-block/genui-block.component.spec.ts
Proof: run contract | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec, contract green

**C6** - The block `.ts`/`.html`/`.scss`/`theme.ts` carry zero off-palette hex (the current `#1f2430`, `#3b5bdb`, `#6b7280`, `#d9dee8` included), zero functional colour literal other than black/white alpha and zero relative `src/lib` imports; the scss starts with `@use "../genui-palette"` plus `genui-palette.dark-palette`, keeps its layout rules and resolves colours through the token chain, and the palette spec keeps finding the 12 dark tokens in the compiled Stylesheet (AC 6)
Proof: run contract | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts

**C7** - The extended block spec keeps its 9 behavior tests green and adds the title header and `Panel` badge, the absent header without a title, the panel fallback branch, the 24px/16px gap, every theme slot through the DOM, the `IDecafComponent` surface and `dcf-genui-block-` uid default, the caller-class merge, the media-signal dark toggle and the registry registration (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-block/genui-block.component.spec.ts

**C8** - `src/stories/gen-ui/genui-block.stories.ts` carries the `Components/Gen UI/Block` meta, the `GenuiBlockComponent` component, the JSDoc summary, the HTTP/`provideGenui({autoRelay:false})` providers, the context/persist/action/openLink args, the `Default` play asserting the title header, `Panel` badge, a `.genui-text` node and no provenance, the `Panel` play, the `Action provenance` play clicking a button and waiting for `data-status="sent"`, `Empty` and the closing `Dark mode`; its 3-test story spec pins meta, args, every export and the plays (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-block.stories.spec.ts
Proof: run contract | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec, contract green
Proof: walk - open `src/stories/gen-ui/genui-block.stories.ts` and read the meta, exports, Default/Action provenance plays and JSDoc against AC 8

### S2 - GenuiActionProvenanceComponent

**C9** - The provenance component keeps its folder with the six contract artifacts, renders through `templateUrl`/`styleUrl` (no inline template/styles, no `styleUrls`), `index.ts:39` and `genui.module.ts:2,18` keep their imports, and no file imports another path (AC 9)
Proof: run contract | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec, contract green
Proof: run contract-state | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-action-provenance/genui-action-provenance.component.spec.ts

**C10** - The provenance component keeps the `provenance` service signal, the 157-plus-`…` summary truncation above 160 characters with the throw fallback, the pending/failed/sent labels, the pretty details with the throw fallback, the four i18n fields and the render-nothing-when-null behavior, adds no change-detection strategy, with the action service, `GenuiActionProvenance` shape and i18n catalogs unchanged (AC 10)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-action-provenance/genui-action-provenance.component.spec.ts
Proof: run contract | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec, contract green

**C11** - The provenance template keeps the `role="status"` root with `data-status` and the title `aria-label`, the `aria-hidden` dot, the action label, the name code, the status span, the details element with the payload label and the details/empty branches, and the `aria-hidden` summary code, with the root bound through `elementClass()` and every other hook through `theme` (AC 11)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-action-provenance/genui-action-provenance.component.spec.ts
Proof: run contract | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec, contract green

**C12** - `theme.ts` exposes `IGenuiActionProvenanceTheme` and `genuiActionProvenanceTheme` with the 9 slots `root`, `dot`, `label`, `name`, `status`, `details`, `json`, `empty` and `summary` holding the nine `genui-provenance*` hooks byte for byte, the template binds every non-root slot through `theme`, and the spec walks every slot through the rendered DOM from the theme constant (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-action-provenance/genui-action-provenance.component.spec.ts
Proof: run contract | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec, contract green

**C13** - The provenance component implements `IDecafComponent` (`className`, `uid` defaulting to `dcf-genui-action-provenance-<generated>`, `locale`, `refreshing`, `enableDarkMode`, `elementClass` bound on the root div), carries `@Dynamic()`, registers under `ngx-decaf-genui-action-provenance` in the engine registry, and toggles the dark palette class from the media signal inside `untracked` (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-action-provenance/genui-action-provenance.component.spec.ts
Proof: run contract | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec, contract green

**C14** - The provenance `.ts`/`.html`/`.scss`/`theme.ts` carry zero off-palette hex (the current `#16a34a`, `#4b5563`, `#9ca3af`, `#d97706`, `#dc2626`, `#f4f6fb` included), zero functional colour literal other than black/white alpha and zero relative `src/lib` imports; the status dot resolves through the core success/warning/danger tokens with keyword terminals, the scss starts with the palette mixin, keeps its layout rules, and the palette spec keeps finding the 12 dark tokens in the compiled stylesheet (AC 14)
Proof: run contract | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts

**C15** - The new deterministic provenance spec proves the null state, the three status labels and `data-status` values, the name/label/details JSON, the 157-plus-`…` truncation, the circular-payload `block.noPayload` fallback with no pre and no summary, the Portuguese locale, every theme slot through the DOM, the `IDecafComponent` surface and uid prefix, the caller-class merge, the media-signal dark toggle and the registry registration (AC 15)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-action-provenance/genui-action-provenance.component.spec.ts

**C16** - `src/stories/gen-ui/genui-action-provenance.stories.ts` carries the `Components/Gen UI/Action provenance` meta, the deterministic service stub, the `Default` play asserting the root, `data-status="sent"`, the action name and the details JSON, `Pending`, `Failed`, `Empty` and the closing `Dark mode`; its 3-test story spec pins meta, the stub records, every export and play (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-action-provenance.stories.spec.ts
Proof: run contract | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec, contract green
Proof: walk - open `src/stories/gen-ui/genui-action-provenance.stories.ts` and read the meta, stub, exports and Default play against AC 16

### S3 - entry README, evidence, roadmap and gates

**C17** - `src/gen-ui/README.md` names `GenuiBlockComponent` (`components/genui-block/`) and `GenuiActionProvenanceComponent` (`components/genui-action-provenance/`) additively and keeps the quick-start, theming, security-boundaries and i18n sections true (AC 17)
Proof: run contract | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/README.md` and read the quick-start, theming, security-boundaries and i18n sections against AC 17

**C18** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 18)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/evidence/index.md` and read the implementation block

**C19** - Shared roadmap rows 117 and 118 are `in spec entry-component-contract-port-genui-action-provenance-block` in `roadmap.md` and `evidence/inventory.tsv`, row 101 stays `excluded`, rows 102-116 and row 119 stay outside this spec, and the roadmap and contract-state gates exit 0 at HEAD (AC 19)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract-state | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec

**C20** - The scoped lib run passes the block spec, the provenance spec, the two 3-test story specs, the visual-wiring spec and the palette spec; lint and both typechecks exit 0; and the contract gate passes in `--contract` mode (AC 20)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-block/genui-block.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-action-provenance/genui-action-provenance.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-block.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-action-provenance.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0
Proof: run contract | check-genui-action-provenance-block-contract: rows 117 and 118 assigned to this spec, contract green

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (12) | block `.ts` C1 · block `.html` C3 · block `.scss` C6 · block `theme.ts` C4 · block README C1 · block spec C7 · provenance `.ts` C9 · provenance `.html` C11 · provenance `.scss` C14 · provenance `theme.ts` C12 · provenance README C9 · provenance spec C15 | - |
| block theme slots (6) | `root` C4 · `header` C4 · `badge` C4 · `title` C4 · `items` C4 · `panelHint` C4 | - |
| provenance theme slots (9) | `root` C12 · `dot` C12 · `label` C12 · `name` C12 · `status` C12 · `details` C12 · `json` C12 · `empty` C12 · `summary` C12 | - |
| class hooks (15) | block `genui-block` C4 · `genui-block__header` C4 · `genui-block__badge` C4 · `genui-block__title` C4 · `genui-block__items` C4 · `genui-block__panel-hint` C4 · provenance `genui-provenance` C12 · `genui-provenance__dot` C12 · `genui-provenance__label` C12 · `genui-provenance__name` C12 · `genui-provenance__status` C12 · `genui-provenance__details` C12 · `genui-provenance__json` C12 · `genui-provenance__empty` C12 · `genui-provenance__summary` C12 | - |
| block public members (8) | `spec` C2 · `context` C2 · `stateKey` C2 · `persist` C2 · `action` C2 · `openLink` C2 · `state` C2 · `t` C2 | - |
| provenance public members (8) | `provenance` C10 · `summary` C10 · `statusLabel` C10 · `details` C10 · `title` C10 · `actionLabel` C10 · `payloadLabel` C10 · `emptyLabel` C10 | - |
| contract members (14) | block `@Dynamic` C5 · block `className` C5 · block `uid` C5 · block `locale` C5 · block `refreshing` C5 · block `enableDarkMode` C5 · block `elementClass` C5 · provenance `@Dynamic` C13 · provenance `className` C13 · provenance `uid` C13 · provenance `locale` C13 · provenance `refreshing` C13 · provenance `enableDarkMode` C13 · provenance `elementClass` C13 | - |
| block behaviors (6) | configure + secret ids C2 · hydrate-once key C2 · save scope guard C2 · save snapshot C2 · action emit C2 · relay with session C2 | - |
| provenance behaviors (6) | null state C10 C15 · 157+`…` truncation C15 · throw fallback C15 · status mapping C10 C15 · pretty details C15 · localized fields C10 C15 | - |
| stories (10) | block Default C8 · block Panel C8 · block Action provenance C8 · block Empty C8 · block Dark mode C8 · provenance Default C16 · provenance Pending C16 · provenance Failed C16 · provenance Empty C16 · provenance Dark mode C16 | - |
| story plays (2) | block Default play C8 · provenance Default play C16 | - |
| i18n keys (9) | `panel.badge` C3 · `block.panelFallback` C3 · `provenance.title` C10 · `provenance.pending` C10 · `provenance.sent` C10 · `provenance.failed` C10 · `block.actionName` C10 · `block.payload` C10 · `block.noPayload` C10 | - |
| palette-audited files (8) | block `.ts` C6 · block `.html` C6 · block `.scss` C6 · block `theme.ts` C6 · provenance `.ts` C14 · provenance `.html` C14 · provenance `.scss` C14 · provenance `theme.ts` C14 | - |
| wiring (8) | index block C1 · index provenance C9 · module block C1 · module provenance C9 · palette import block C6 · palette import provenance C14 · palette row block C6 · palette row provenance C14 | - |
| renderable registrations (2) | block registry C5 · provenance registry C13 | - |
| shared roadmap state (3) | roadmap rows 117/118 C19 · inventory rows 117/118 C19 · row 101 excluded + rows 102-116/119 outside C19 | - |
| gates (7) | unit-lib C20 · contract C20 · contract-state C19 · roadmap C19 · lint C20 · spec typecheck C20 · lib typecheck C20 | - |

- Claims naming a selector, a class hook, a theme slot, a wiring path or a public member
  (C1 C3 C4 C5 C6 C9 C11 C12 C13 C14 C15) each have a contract-gate or unit proof that fails if the
  name, path or binding is lost.

## Swept

- validation: C6, C14 - palette-only sources; the block keeps the `GENUI_LIMITS`-driven node tree
  (node depth/table caps are the node component's, unchanged); the provenance summary/details keep
  their `JSON.stringify` throw guards
- failure modes: C2, C10, C15 - the block save effect swallows storage failures through
  `saveBlockState` (unchanged); the provenance component renders nothing without an action and
  falls back to `block.noPayload` on an unserializable payload
- idempotency: C2, C15 - the block hydrates once per `${sessionId}:${blockId}:${specId}` key and
  re-runs configure without re-hydrating; the provenance computeds are pure of the signal
- authorization: n/a - neither component adds a route, guard or credential access; the block
  forwards secret ids to the relay and the provenance payload is already stripped by the service
- concurrency: C2, C15 - the configure/hydrate effects are tracked Angular effects; the save effect
  writes synchronously through the existing helper; the provenance component is a pure reader of
  the service signal
- data lifecycle: C2 - the block keeps the same localStorage key and snapshot shape; secret fields
  stay filtered on load and save; the provenance component persists nothing
- dependency failure: C2, C10 - storage unavailability degrades to in-memory state; a failed relay
  records `status: "failed"` through the unchanged service and the provenance component renders the
  localized failed label
- state transitions: C3, C5, C11, C13, C15 - header/panel/items branches; provenance
  null/pending/sent/failed branches; the media signal toggles `dcf-palette-dark` on both hosts
- observability: C3, C11, C15 - `role="status"`, `aria-label`, `data-status`, `data-genui-block`,
  `data-genui-spec`, the localized labels and the theme-slot DOM hooks are the observable structure

## Handoff

- **Base commit:** `bac082ad771365dc2a3ee1e173e5753ddf2798ac` (branch `newForAngularMigrations`, 2026-12-16). The shared checkout carried uncommitted harness-ui move work, other planners' workdocs edits and in-flight gen-ui spec folders, so the baseline gates were measured in a detached worktree at this commit (`/tmp/decaf-genui-action-provenance-block-baseline`, clean HEAD checkout with the checkout's `node_modules` linked; details in `evidence/index.md`).
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the detached worktree: scoped lib run green (3 files, 24 tests: block 9, visual wiring 4, palette 11); lint `All files pass linting.`; spec and lib typechecks exit 0; roadmap gate green (detached HEAD: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded; shared tree before this assignment: 173 rows, 48 ported, 48 pending, 3 done, 37 in spec, 37 excluded; after the rows 117-118 assignment: 173 rows, 48 ported, 46 pending, 3 done, 39 in spec, 37 excluded); the new contract gate is green in default mode after the rows 117 and 118 assignment and red in `--contract` mode before implementation by design
- **Relaxed:** none - no neighbour gate pins row 117, row 118, the classes, the tags or the folders (every `check-*.mjs` was scanned on 2026-12-16; the scene3d-svg gate's row-117 status check stays valid)
- **Abandoned:** nothing
- **Walked:** not walked by the planner - the implementer may note a visual check of both story sets in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
