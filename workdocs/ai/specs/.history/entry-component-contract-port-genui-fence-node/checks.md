# Entry component contract port — gen-ui slice: fence and node checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/genui-fence*.spec.ts' --include='**/genui-node*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-genui-fence-node/check-genui-fence-node-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-genui-fence-node/check-genui-fence-node-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-genui-fence-node/plan.md`

23 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

Neighbour gate relaxation: **one**, flagged. The in-flight
`entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs`
listed row 119 among the rows whose status must stay valid and not be assigned to *that* spec; this
spec assigns row 119 to itself, so the planner removed 119 from that gate's `outside` array on
2026-12-16 (the file now carries a comment naming this spec). No other neighbour gate pins row 119,
row 120, either class, either tag or either folder: every `workdocs/ai/specs/features/*/check-*.mjs`
was scanned on 2026-12-16 and the remaining matches are the in-flight move gates' wiring entries for
`src/gen-ui/components/genui-node/genui-node.component.ts` (they assert the moved engine imports,
which this spec preserves).

## Checks

### S1 - GenuiFenceComponent

**C1** - The fence keeps its folder with the six contract artifacts, renders through `templateUrl`/`styleUrl` (no inline template/styles, no `styleUrls`), `index.ts:37`, `genui.module.ts:4,14`, the palette spec and the chat-message consumer keep importing it from the folder, and no file imports another path (AC 1)
Proof: run contract | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green
Proof: run contract-state | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-fence/genui-fence.component.spec.ts

**C2** - The fence keeps its selector, required `text` input, `context` input defaulting to `EMPTY_GENUI_CONTEXT`, `action`/`openLink` outputs, `panelHint` resolving `block.panelFallback`, the `splitGenuiFences` computed, adds no change-detection strategy, and keeps publishing each `panel: true` spec once per sessionId/append/JSON fingerprint through `GenuiPanelService.publish`, with the splitter, panel service and i18n catalogs unchanged (AC 2)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-fence/genui-fence.component.spec.ts
Proof: run contract | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green

**C3** - The fence template keeps the segment order and branches (trimmed text span, panel hint span without a block, `ngx-decaf-genui-block` with both output re-emissions, unresolved `<pre>` with `segment.raw`), renders them inside one root `div` binding `elementClass()`, and keeps `:host` block/`white-space` behavior with no rendered change (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-fence/genui-fence.component.spec.ts
Proof: run contract | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green

**C4** - `theme.ts` exposes `IGenuiFenceTheme` and `genuiFenceTheme` with the 4 slots `root`, `text`, `panel` and `fallback` holding `genui-fence`, `genui-fence__text`, `genui-fence__panel` and `genui-fence__fallback` (the three existing hooks byte for byte, the root additive), the template binds the root through `elementClass()` and the other three through `theme`, and the spec walks every slot through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-fence/genui-fence.component.spec.ts
Proof: run contract | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green

**C5** - The fence implements `IDecafComponent` (`className`, `uid` defaulting to `dcf-genui-fence-<generated>`, `locale`, `refreshing`, `enableDarkMode`, `elementClass` bound on the root wrapper), carries `@Dynamic()`, registers under `ngx-decaf-genui-fence` in the engine registry, and toggles the dark palette class from the media signal inside `untracked` (AC 5)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-fence/genui-fence.component.spec.ts
Proof: run contract | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green

**C6** - The fence `.ts`/`.html`/`.scss`/`theme.ts` carry zero off-palette hex (the current `#6b7280` and `#f7f8fb` included), zero functional colour literal other than black/white alpha and zero relative `src/lib` imports; the scss starts with `@use "../genui-palette"` plus `genui-palette.dark-palette`, keeps its host/text/panel/fallback layout rules, and the palette spec keeps finding the 12 dark tokens in the compiled stylesheet (AC 6)
Proof: run contract | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts

**C7** - The extended fence spec keeps its 7 behavior tests green and adds one assertion per theme slot through the DOM (panel, unresolved and root fixtures), the `IDecafComponent` surface and `dcf-genui-fence-` uid default, the caller-class merge, the media-signal dark toggle through a stub `NgxMediaService`, and the registry registration (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-fence/genui-fence.component.spec.ts

**C8** - `src/stories/gen-ui/genui-fence.stories.ts` keeps the `Components/Gen UI/Fence` meta, the six exports `Default` (with play), `Plain text`, `Multiple fences`, `Panel routed`, `Unresolved` and `Dark mode`, and its 3-test story spec keeps pinning the meta, the args and every export and play (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-fence.stories.spec.ts
Proof: run contract | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green
Proof: walk - open `src/stories/gen-ui/genui-fence.stories.ts` and read the meta, exports and plays against AC 8

**C9** - The fence folder `README.md` documents what it is, the Consumer API, the splitting/publish-once panel contract, the `<pre>` fallback, the block re-emission, the theme slots, the dark mixin, the gotchas and the scoped spec command (AC 9)
Proof: run contract | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/components/genui-fence/README.md` and read it against AC 9

### S2 - GenuiNodeComponent

**C10** - The node keeps its folder with the six contract artifacts, renders through `templateUrl`/`styleUrl` (no inline template/styles, no `styleUrls`), `index.ts:38`, `genui.module.ts:5,15` and the palette spec keep importing it from the folder, the engine/visual/schedule/gantt/social-spost import specifiers keep resolving to the paths the in-flight move slices land, and no file imports another path for the class (AC 10)
Proof: run contract | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-node/genui-node.component.spec.ts

**C11** - The node keeps its selector, `node`/`state` required inputs, `depth` default 0, the seven local signals and every public helper named in AC 11, adds no change-detection strategy, and keeps the conditions, `GENUI_LIMITS` depth/table caps, `safeHref`/`safeMediaSrc` sinks, secret-excluding submit with its radio-only branch, local quiz grade and state interactions, with `conditions.ts`, `sanitize.ts`, `limits.ts`, `render-context.ts`, `types.ts` and the i18n catalogs unchanged (AC 11)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-node/genui-node.component.spec.ts
Proof: run contract | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green

**C12** - The node template keeps the whole whitelisted switch, the child recursion at `depth + 1`, the `visible`/`withinDepth` guards, `data-genui-type` and every `role`/`aria-*`/`data-*` binding, binds `elementClass()` plus the gated/inert/`aria-disabled` bindings on the root, the `gate` slot on the gate line with `block.gateReason`, and the `fallback` slot with `block.fallback` carrying the type (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-node/genui-node.component.spec.ts
Proof: run contract | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green

**C13** - `theme.ts` exposes `IGenuiNodeTheme` and `genuiNodeTheme` with the 3 slots `root`, `gate` and `fallback` holding `genui-node`, `genui-node__gate` and `genui-fallback` byte for byte, the root binds through `elementClass()` and the gate/fallback through `theme`, the per-type vocabulary hooks stay literal, and the spec walks the 3 slots through the rendered DOM from the theme constant (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-node/genui-node.component.spec.ts
Proof: run contract | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green

**C14** - The node implements `IDecafComponent` (`className`, `uid` defaulting to `dcf-genui-node-<generated>`, `locale`, `refreshing`, `enableDarkMode`, `elementClass` bound on the root div), carries `@Dynamic()`, registers under `ngx-decaf-genui-node` in the engine registry, and toggles the dark palette class from the media signal inside `untracked` (AC 14)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-node/genui-node.component.spec.ts
Proof: run contract | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green

**C15** - The node `.ts`/`.html`/`.scss`/`theme.ts` carry zero off-palette hex (all 122 occurrences of the 29 distinct values, `#111827`/`#1f2430` included, and the `donutGradient` series array), zero functional colour literal other than black/white alpha and zero relative `src/lib` imports; the scss starts with the palette mixin, keeps every layout/shape rule, resolves neutrals/statuses/tints through the token chain with keyword terminals, and the palette spec keeps finding the 12 dark tokens in the compiled stylesheet (AC 15)
Proof: run contract | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts

**C16** - The extended node spec keeps its 10 behavior tests green and adds TestBed render proofs (stub `NgxMediaService`, no engine load, no network): a text node, a card container recursing into children, the unmet-`enableWhen` gate line with the localized reason and `aria-disabled`, the unknown-type fallback carrying the type, the 3 theme slots through the DOM, the `IDecafComponent` surface and uid default, the caller-class merge, the media-signal dark toggle and the registry registration (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-node/genui-node.component.spec.ts

**C17** - `src/stories/gen-ui/genui-node.stories.ts` carries the `Components/Gen UI/Node` meta, the `GenuiNodeComponent` component, the JSDoc summary, the HTTP/`provideGenui({autoRelay:false})` providers, the `node`/`state`/`depth` args, `Default` (with a play), `Container`, `Gated` (with a play), `Fallback` (with a play) and the closing `Dark mode`; its 3-test story spec pins meta, args, every export and the plays (AC 17)
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-node.stories.spec.ts
Proof: run contract | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green
Proof: walk - open `src/stories/gen-ui/genui-node.stories.ts` and read the meta, args, exports and plays against AC 17

**C18** - The node folder `README.md` documents what it is, the Consumer API, the condition/limit/sanitizer/submit/quiz behavior contracts, the theme slots, the dark mixin, the gotchas and the scoped spec command (AC 18)
Proof: run contract | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/components/genui-node/README.md` and read it against AC 18

### S3 - entry README, evidence, roadmap and gates

**C19** - `src/gen-ui/README.md` names `GenuiFenceComponent` (`components/genui-fence/`) and `GenuiNodeComponent` (`components/genui-node/`) additively and keeps the quick-start, theming, additive-renderers, security-boundaries and i18n sections true (AC 19)
Proof: run contract | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/README.md` and read the quick-start, theming, additive-renderers, security-boundaries and i18n sections against AC 19

**C20** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 20)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-genui-fence-node/evidence/index.md` and read the implementation block

**C21** - Shared roadmap rows 119 and 120 are `in spec entry-component-contract-port-genui-fence-node` in `roadmap.md` and `evidence/inventory.tsv`, row 101 stays `excluded`, rows 102-118 and 121 stay outside this spec, the relaxed action-provenance-block gate no longer pins row 119 (the status of its own rows 117/118 belongs to that spec, not this one), and the roadmap and contract-state gates exit 0 at HEAD (AC 21)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract-state | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs` and read its `outside` array: row 119 is absent and the comment names this spec

**C22** - The scoped lib run passes the fence spec, the node spec, the fence and node 3-test story specs, the visual-wiring spec and the palette spec; lint and both typechecks exit 0 (AC 22)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-fence/genui-fence.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-node/genui-node.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-fence.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-node.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0

**C23** - The contract gate exits 0 in `--contract` mode at the reviewed HEAD, proving the six artifacts per component, the 4 + 3 theme slots bound through the templates, `@Dynamic()`, `IDecafComponent`, the palette-only sources, the index/module/palette-spec wiring, both story sets with their `Default` plays and the entry README names (AC 23)
Proof: run contract | check-genui-fence-node-contract: rows 119 and 120 assigned to this spec, contract green

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (12) | fence `.ts` C1 · fence `.html` C3 · fence `.scss` C6 · fence `theme.ts` C4 · fence README C9 · fence spec C7 · node `.ts` C10 · node `.html` C12 · node `.scss` C15 · node `theme.ts` C13 · node README C18 · node spec C16 | - |
| fence theme slots (4) | `root` C4 · `text` C4 · `panel` C4 · `fallback` C4 | - |
| node theme slots (3) | `root` C13 · `gate` C13 · `fallback` C13 | - |
| class hooks (7) | fence `genui-fence` C4 · `genui-fence__text` C4 · `genui-fence__panel` C4 · `genui-fence__fallback` C4 · node `genui-node` C13 · `genui-node__gate` C13 · `genui-fallback` C13 | - |
| fence public members (6) | `text` C2 · `context` C2 · `action` C2 · `openLink` C2 · `panelHint` C2 · `segments` C2 | - |
| node inputs and signals (10) | `node` C11 · `state` C11 · `depth` C11 · `tabIndex` C11 · `quizChoice` C11 · `grade` C11 · `selectedChoices` C11 · `openPanels` C11 · `copied` C11 · `localRadio` C11 | - |
| node helper surface (69) | t C11 · asNode C11 · n C11 · children C11 · listItems C11 · listText C11 · isNodeItem C11 · visible C11 · enabled C11 · gated C11 · withinDepth C11 · fire C11 · fieldValue C11 · numericValue C11 · onText C11 · onNumber C11 · onSelect C11 · onSegmented C11 · onToggle C11 · isGroupedMulti C11 · hasGroup C11 · selectedChoiceLabels C11 · selectedChoiceCount C11 · toggleChoice C11 · isChosen C11 · submittedChoices C11 · answerValue C11 · selectRadio C11 · isLocalRadio C11 · chooseLocal C11 · defaultSelected C11 · togglePanel C11 · isPanelOpen C11 · selectTab C11 · safeUrl C11 · href C11 · onLink C11 · initials C11 · iconText C11 · sparkPoints C11 · sparkArea C11 · chartData C11 · chartMax C11 · barWidth C11 · donutGradient C11 · linePath C11 · tableRows C11 · tableCellClass C11 · cellText C11 · cellBar C11 · cellSpark C11 · tableTotal C11 · copy C11 · tableMarkdown C11 · tableCsv C11 · answerOption C11 · gradeQuiz C11 · answeredCount C11 · canSubmit C11 · submit C11 · resetPaper C11 · stepState C11 · stringify C11 · fileTreeChildren C11 · blockCellText C11 · blockCellSub C11 · blockCellTone C11 · blockCellColor C11 · blockRows C11 | - |
| contract members (14) | fence `@Dynamic` C5 · fence `className` C5 · fence `uid` C5 · fence `locale` C5 · fence `refreshing` C5 · fence `enableDarkMode` C5 · fence `elementClass` C5 · node `@Dynamic` C14 · node `className` C14 · node `uid` C14 · node `locale` C14 · node `refreshing` C14 · node `enableDarkMode` C14 · node `elementClass` C14 | - |
| fence behaviors (5) | split segments C2 · trimmed text skip C3 · publish-once panel fingerprint C2 · unresolved `<pre>` C3 · output re-emission C3 | - |
| node behaviors (8) | visibility guard C12 · depth cap C12 · condition gate C12 · unknown-type fallback C12 · sanitizer sinks C11 · secret-excluding submit C11 · radio-only gradeable branch C11 · local quiz grade C11 | - |
| stories (11) | fence Default C8 · fence Plain text C8 · fence Multiple fences C8 · fence Panel routed C8 · fence Unresolved C8 · fence Dark mode C8 · node Default C17 · node Container C17 · node Gated C17 · node Fallback C17 · node Dark mode C17 | - |
| story plays (6) | fence Default play C8 · fence Panel routed play C8 · fence Unresolved play C8 · node Default play C17 · node Gated play C17 · node Fallback play C17 | - |
| i18n keys (3) | `block.panelFallback` C2 · `block.gateReason` C12 · `block.fallback` C12 | - |
| palette-audited files (8) | fence `.ts` C6 · fence `.html` C6 · fence `.scss` C6 · fence `theme.ts` C6 · node `.ts` C15 · node `.html` C15 · node `.scss` C15 · node `theme.ts` C15 | - |
| wiring (8) | index fence C1 · index node C10 · module fence C1 · module node C10 · palette import fence C6 · palette import node C15 · palette row fence C6 · palette row node C15 | - |
| renderable registrations (2) | fence registry C5 · node registry C14 | - |
| shared roadmap state (3) | roadmap rows 119/120 C21 · inventory rows 119/120 C21 · row 101 excluded + rows 102-118/121 outside C21 | - |
| gates (8) | unit-lib C22 · contract C23 · contract-state C21 · roadmap C21 · lint C22 · spec typecheck C22 · lib typecheck C22 · neighbour relaxation (state gate asserts the pin is gone) C21 | - |

- Claims naming a selector, a class hook, a theme slot, a wiring path or a public member
  (C1 C3 C4 C5 C6 C9 C10 C12 C13 C14 C15 C16) each have a contract-gate or unit proof that fails if
  the name, path or binding is lost.

## Swept

- validation: C6, C15 - palette-only sources; the node keeps `GENUI_LIMITS.maxDepth`/`maxTableRows`
  and the fence keeps `splitGenuiFences`; both keep the i18n-bound strings
- failure modes: C2, C16 - an unresolved fence renders the `<pre>` fallback instead of crashing; an
  unknown node type renders `block.fallback`; a gated node renders the reason line and stays inert
- idempotency: C2, C16 - the fence publishes once per fingerprint and never re-renders panel specs;
  the node helpers are pure reads of the caller state; the quiz grade is set once per submission
- authorization: n/a - neither component adds a route, guard or credential access; the node routes
  hrefs through `safeHref` and media through `safeMediaSrc`, and the submit excludes secret ids
- concurrency: C2, C16 - the fence publish effect is a tracked Angular effect; the node is a pure
  render/read layer over the caller's `GenuiBlockState`
- data lifecycle: C2 - the fence persists nothing; the node keeps no storage and only writes into
  the caller-owned state (`setField`, `toggleMulti`, `setAnswer`, `locked`, `reset`)
- dependency failure: C2, C16 - a failed engine import stays the in-flight engines' concern (the
  node delegates unchanged); a missing panel service value degrades to the empty panel list
- state transitions: C3, C12, C16 - text/panel/block/fallback segments; visible/gated/deep/unknown
  nodes; the media signal toggles `dcf-palette-dark` on both hosts
- observability: C3, C12, C16 - `data-genui-type`, `aria-disabled`, `inert`, every `role`/`aria-*`
  binding, the localized gate/fallback lines and the theme-slot DOM hooks are the observable structure

## Handoff

- **Base commit:** `0c53564cf714533530e12027462027c9aa613a88` (branch `newForAngularMigrations`, 2026-12-16). The shared checkout carried in-flight harness-ui and gen-ui move work, other planners' workdocs edits and in-flight gen-ui spec folders, so the baseline gates were measured in a detached worktree at this commit (`/tmp/decaf-genui-fence-node-baseline`, clean HEAD checkout with the checkout's `node_modules` linked; details in `evidence/index.md`).
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the detached worktree: scoped lib run green (5 files, 35 tests: fence 7, node 10, fence story spec 3, visual wiring 4, palette 11); lint `All files pass linting.`; spec and lib typechecks exit 0; roadmap gate green (detached HEAD: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded; shared tree after the rows 119-120 assignment: 173 rows, 48 ported, 64 pending, 3 done, 21 in spec, 37 excluded); the new contract gate is green in default mode after the rows 119 and 120 assignment and red in `--contract` mode before implementation by design = the implementation work
- **Relaxed:** row 119 removed from the in-flight `entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs` `outside` list (that gate required row 119 to stay unassigned to its spec; this spec's assignment would fail it). Flagged for review; the file now carries a comment naming this spec. No other neighbour gate pins rows 119/120, the classes, the tags or the folders. Note: on the shared tree at planning time rows 117/118 read `pending` (their assignment was lost in a concurrent reset before this planner's edits and belongs to that spec); that gate therefore reports those two rows until its own spec re-applies them, and it is not this slice's finding
- **Abandoned:** nothing
- **Walked:** not walked by the planner - the implementer may note a visual check of the fence and node story sets in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
