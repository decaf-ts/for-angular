# Entry component contract port — harness-ui slice: block palette checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/harness-block-palette*.spec.ts' --include='**/workflow/i18n.spec.ts'`
Run unit-app: `npm run test:app`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-harness-block-palette/check-harness-block-palette-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-harness-block-palette/check-harness-block-palette-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run canvas-gate: `node workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/check-harness-workflow-canvas-contract.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-harness-block-palette/plan.md`

18 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - HarnessBlockPalette

**C1** - The palette folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports the class from the folder path (AC 1)
Proof: run contract | check-harness-block-palette-contract: row 80 assigned to this spec, contract green
Proof: run contract-state | check-harness-block-palette-contract: row 80 assigned to this spec

**C2** - The palette class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` metadata, and its `.scss` holds only the current `:host` block with no component class rule, media query or keyframes (AC 2)
Proof: run contract | check-harness-block-palette-contract: row 80 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-block-palette/harness-block-palette.component.spec.ts

**C3** - The selector, the single `add` output of `BlockKind`, the `palette` property with the nine entries in order, the absence of inputs beyond `IDecafComponent`, the kept `OnPush` and the current JSDoc are preserved, and the three behavior tests drive the palette through the rendered DOM (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-block-palette/harness-block-palette.component.spec.ts
Proof: run contract | check-harness-block-palette-contract: row 80 assigned to this spec, contract green

**C4** - `theme.ts` exposes `IHarnessBlockPaletteTheme` and `harnessBlockPaletteTheme` with the eight scalar slots `root`, `title`, `hint`, `list`, `label`, `plus`, `description`, `blockClass` and the `itemClass` record with `control`, `llm`, `deterministic` repeating their base classes, and the spec walks every slot and record entry through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-block-palette/harness-block-palette.component.spec.ts
Proof: run contract | check-harness-block-palette-contract: row 80 assigned to this spec, contract green

**C5** - The palette `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values, zero `color-mix` literals, zero Canvas/CanvasText/Highlight keywords, zero `--dcf-alias-*` fallbacks and zero relative `src/lib` imports; colours are palette utilities with `dark:` counterparts, muted text is `text-gray-500 dark:text-gray-400`, and the llm and deterministic items carry the `primary` and `success` left borders with their dark counterparts (AC 5)
Proof: run contract | check-harness-block-palette-contract: row 80 assigned to this spec, contract green

**C6** - The translated section `aria-label`, the `role="list"` list, the `aria-hidden` `+`, the translated per-item `aria-label`, the `data-block-kind`/`data-block-class` attributes and all 24 `harness.workflow.*` keys stay wired, and the `block-palette` root testid plus the dynamic `block-palette-item-<kind>` testid render (AC 6)
Proof: run contract | check-harness-block-palette-contract: row 80 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-block-palette/harness-block-palette.component.spec.ts

**C7** - The nine entries render in `BLOCK_PALETTE` order with translated label, description and class tag, and clicking any item emits its kind (`llm`, `human`, `branch` emits exactly that list) with the hover, focus-visible and block-class border states expressible through the slots (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-block-palette/harness-block-palette.component.spec.ts

**C8** - The palette implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-block-palette/harness-block-palette.component.spec.ts
Proof: run contract | check-harness-block-palette-contract: row 80 assigned to this spec, contract green

**C9** - `public-api.ts` exports the palette from its folder path, the canvas imports it from the folder path in whichever state the tree carries, the canvas story play and the canvas app page spec select the `block-palette-item-llm` testid instead of `.harness-palette__item`, the canvas slice's `IMPLEMENTER-PROMPT.md` names the folder path, no file imports the flat palette path or selects the old palette classes, and the command palette files stay untouched (AC 9)
Proof: run contract | check-harness-block-palette-contract: row 80 assigned to this spec, contract green
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts

**C10** - The moved palette spec imports `../../testing/harness-ui-testing`, `./theme` and `NgxMediaService`, selects the testids, attributes and theme constant instead of the old classes, and adds the theme-contract, `IDecafComponent`-surface and dark-mode tests (AC 10)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-block-palette/harness-block-palette.component.spec.ts
Proof: run contract | check-harness-block-palette-contract: row 80 assigned to this spec, contract green

**C11** - The palette-related expectations of the canvas gate stay true (row 80 assigned here, palette folder expected, canvas palette import from the folder path), and the canvas gate exits 0 in default mode at HEAD (AC 11)
Proof: run canvas-gate | check-harness-workflow-canvas-contract: row 81 assigned to this spec
Proof: run contract | check-harness-block-palette-contract: row 80 assigned to this spec, contract green

### S2 - README, story, entry README, evidence, roadmap and gates

**C12** - The component README documents what it is, the consumer API, `BLOCK_PALETTE` and its nine entries, the i18n keys, the data-testid contract and the `data-block-*` attributes, the gotchas and the scoped spec command (AC 12)
Proof: run contract | check-harness-block-palette-contract: row 80 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/workflow/harness-block-palette/README.md` and read each named section

**C13** - The palette story keeps `Default` and the closing `Dark mode` with the in-canvas toggle, its module JSDoc keeps enumerating the story characteristics, its `add` arg stays wired with `fn()`, and its 2-test story spec passes unchanged (AC 13)
Proof: run contract | check-harness-block-palette-contract: row 80 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-block-palette.stories.spec.ts

**C14** - The entry README names `HarnessBlockPalette` among the `theme.ts`-converted components, additively, and keeps the remaining-inline parity statement true (AC 14)
Proof: run contract | check-harness-block-palette-contract: row 80 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/README.md` and read the converted-screens statement

**C15** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 15)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-harness-block-palette/evidence/index.md` and read the implementation block

**C16** - Shared roadmap row 80 is `in spec entry-component-contract-port-harness-block-palette` in `roadmap.md` and `evidence/inventory.tsv`, row 81 stays the canvas spec's, row 82 stays outside this spec, and the roadmap and palette gates exit 0 in both modes at HEAD (AC 16)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract | check-harness-block-palette-contract: row 80 assigned to this spec, contract green
Proof: run contract-state | check-harness-block-palette-contract: row 80 assigned to this spec

**C17** - The scoped lib run passes the moved palette component spec (three behavior tests plus the theme, contract-surface and dark-mode tests), the palette story spec (2 tests) and `workflow/i18n.spec.ts` (4 tests), and the app run passes with the re-pointed `workflow-canvas.page.spec.ts` (AC 17)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/harness-block-palette/harness-block-palette.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-block-palette.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/i18n.spec.ts
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts

**C18** - Lint passes and both TypeScript gates exit 0 (AC 18)
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (6) | `.ts` C1 · `.html` C1 · `.scss` C2 · `theme.ts` C4 · README C12 · spec C1 | - |
| theme scalar slots (8) | root C4 · title C4 · hint C4 · list C4 · label C4 · plus C4 · description C4 · blockClass C4 | - |
| theme record entries (3) | control C4 · llm C4 · deterministic C4 | - |
| data-testids (2) | `block-palette` C6 · `block-palette-item-<kind>` C6 | - |
| data attributes (2) | `data-block-kind` C6 · `data-block-class` C6 | - |
| a11y wiring (4) | section `aria-label` C6 · `role="list"` C6 · `+` `aria-hidden` C6 · per-item `aria-label` C6 | - |
| i18n keys (24) | table-driven over all 24 keys by the contract gate, asserted by C6 | - |
| palette entries (9) | table-driven over all 9 entries (order, label, description, class tag) by the moved spec, asserted by C7 | - |
| contract members (7) | `@Dynamic` C8 · className C8 · uid C8 · locale C8 · refreshing C8 · enableDarkMode C8 · elementClass C8 | - |
| importers (5) | public-api C1 · canvas component C9 · canvas story C9 · app page spec C9 · canvas prompt C9 | - |
| canvas gate palette expectations (3) | row 80 assignment C11 · palette existence pair C11 · canvas import path C11 | - |
| stories (2) | Default C13 · Dark mode C13 | - |
| entry README (1) | palette name C14 | - |
| shared roadmap state (3) | `roadmap.md` row 80 C16 · `inventory.tsv` row 80 C16 · rows 81-82 outside C16 | - |
| gates (9) | unit-lib C17 · unit-app C17 · contract C16 · contract-state C16 · roadmap C16 · canvas gate C11 · lint C18 · spec typecheck C18 · lib typecheck C18 | - |

- Claims naming a selector, a testid, an importer path or a consumer selector (C1, C3, C6, C9, C10) each have a contract-gate or unit proof that would fail if the name or path were lost

## Swept

- validation: n/a - the palette renders a static constant; it accepts no input and issues no request
- failure modes: n/a - no async work, no fetch and no failure path in the component
- idempotency: C7 - a click only emits the chosen kind; repeating the gesture emits the same value and changes nothing inside the component
- authorization: n/a - no route, guard, credential or remote call
- concurrency: n/a - no async work; the render is a pure read of the `BLOCK_PALETTE` constant
- data lifecycle: n/a - persists nothing; the palette renders the constant on every mount
- dependency failure: n/a - no external dependency; the only collaborators are the translate pipe and the media service, both provided by the entry
- state transitions: C8 - the only state is the media-driven dark palette class; item hover, focus and the two block-class borders are CSS-only variants proven by C5 and C7
- observability: C6 - the translated aria-labels, `role="list"` and the stable `block-palette*` testids are the observable structure

## Handoff

- **Base commit:** `a8956549541a232f8402bd3d95e6397126c15509` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries rows 76-77's in-flight agent-library move, its `public-api.ts` edit and the sibling spec folders, preserved unchanged by this planner)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib run green (3 files, 9 tests); app run green (75 files, 439 tests); lint green; both typechecks exit 0; roadmap gate green after the row 80 assignment (`check-roadmap: 173 rows, 48 ported, 69 pending, 3 done, 16 in spec, 37 excluded`); the canvas gate default mode is red after the row 80 assignment (2 errors: roadmap and inventory row 80 are no longer `pending`) and becomes green again when the implementation applies C11; the new palette gate is green in default mode after the assignment and red in `--contract` mode before implementation by design (3 errors: the flat file and flat spec are still present and the folder is missing)
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of the palette story in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
