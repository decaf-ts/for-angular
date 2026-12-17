# Entry component contract port — harness-ui slice: command palette and breadcrumb checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/command-palette/harness-command-palette.component.spec.ts' --include='**/shell/harness-breadcrumb.component.spec.ts' --include='**/harness-command-palette.stories.spec.ts' --include='**/harness-breadcrumb.stories.spec.ts'`
Run unit-app: `npm run test:app`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-harness-command-palette-breadcrumb/check-harness-command-palette-breadcrumb-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-harness-command-palette-breadcrumb/check-harness-command-palette-breadcrumb-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-harness-command-palette-breadcrumb/plan.md`

22 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic
specs and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

No neighbouring gate is relaxed: every `check-*.mjs` of the series was scanned and run on
2026-12-16; none pins row 89, row 90 or a palette/breadcrumb importer path (the workspaces-page
gate lists row 89 only as a neighbour that must not be assigned to its own spec).

## Checks

### S1 - HarnessCommandPaletteComponent

**C1** - The palette folder carries the six contract artifacts (`components.ts`, `.html`, `.scss`, `theme.ts`, spec, README) at its unchanged path, the class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` metadata, and its `.scss` holds only the `:host` block (`display: contents`) with no component rule, media query, keyframes or colour declaration (AC 1)
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/command-palette/harness-command-palette.component.spec.ts

**C2** - `theme.ts` exposes `IHarnessCommandPaletteTheme` and `harnessCommandPaletteTheme` with the 11 scalar slots (`root`, `backdrop`, `search`, `input`, `list`, `empty`, `option`, `optionActive`, `label`, `category`, `shortcut`), every hook class carries the `dcf-` prefix, `optionActive` repeats the base `option` classes, and the spec walks every slot through the rendered DOM from the theme constant (AC 2)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/command-palette/harness-command-palette.component.spec.ts
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green

**C3** - The selector, the four inputs with their defaults, the `open` model, the two outputs, the `query`/`activeIndex` signals, `listId`, the `filtered`/`activeDescendant` computeds, the 9 public methods, the private `matches`, the kept `OnPush` and the current JSDoc are preserved, and the 10 behavior tests drive the palette through the rendered DOM (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/command-palette/harness-command-palette.component.spec.ts
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green

**C4** - The palette `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero `color-mix` literals, zero Canvas/CanvasText/Highlight/ActiveText/GrayText/Mark/LinkText keywords, zero `--dcf-alias-*` fallbacks, zero `is-active` class and zero relative `src/lib` imports; colours are palette utilities with `dark:` counterparts, muted text is `text-gray-500 dark:text-gray-400`, the active option is the brand pair, the search input uses the text-field focus pattern, the option keeps its focus-visible outline, and the measured geometry is exact utilities (AC 4)
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green

**C5** - The dialog, combobox, listbox and option roles and aria wiring stay (`aria-modal`, `aria-autocomplete`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `aria-selected`, `aria-disabled`, the `aria-hidden` backdrop), `listId`/`optionId` derive from `uid()`, the module counter is gone, and the 9 static testids render (`command-palette`, `command-palette-backdrop`, `command-palette-input`, `command-palette-list`, `command-palette-empty`, `command-palette-option`, `command-palette-option-label`, `command-palette-option-category`, `command-palette-option-shortcut`) (AC 5)
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/command-palette/harness-command-palette.component.spec.ts

**C6** - The toggle, focus and query lifecycle, the keyboard model (arrows with wrap, Home/End, Enter), the disabled guard, the click/mousemove/backdrop close, the label/id/category/keyword filter, the empty label and the null `aria-activedescendant` are preserved by the 10 behavior tests (AC 6)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/command-palette/harness-command-palette.component.spec.ts

**C7** - The palette implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/command-palette/harness-command-palette.component.spec.ts
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green

**C8** - The palette spec selects testids instead of `.harness-palette__*` and asserts the active state through `optionActive`; the story keeps its 9 exports and `Dark mode` with the `Filter`/`Keyboard`/`Dismiss` plays re-pointed to testids; the story spec is unchanged; the demo page spec selects testids instead of the old classes and the demo page is untouched (AC 8)
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-command-palette.stories.spec.ts
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/command-palette/command-palette.page.spec.ts

**C9** - The palette README documents what it is, the Consumer API, the behavior contracts, the data-testid contract, the English defaults (no library translation key), gotchas and the scoped spec command (AC 9)
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/command-palette/README.md` and read its sections against AC 9

### S2 - HarnessBreadcrumbComponent

**C10** - The breadcrumb sits in `src/harness-ui/shell/harness-breadcrumb/` with the six contract artifacts, the flat files are gone, `public-api.ts:3` exports it from the folder path, and the palette export line is unchanged (AC 10)
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green
Proof: run contract-state | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec

**C11** - The class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` metadata, and its `.scss` holds only the `:host` block (`display: block`, `min-width: 0`) with no component rule, media query, keyframes or colour declaration (AC 11)
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-breadcrumb.component.spec.ts

**C12** - `theme.ts` exposes `IHarnessBreadcrumbTheme` and `harnessBreadcrumbTheme` with the 6 scalar slots (`root`, `list`, `item`, `link`, `current`, `separator`), every hook class carries the `dcf-` prefix, and the spec walks every slot through the rendered DOM from the theme constant (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-breadcrumb.component.spec.ts
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green

**C13** - The selector, the `items` and `label` inputs with their defaults, the `navigate` output, the `select` method, the kept `OnPush` and the current JSDoc are preserved, and the 6 behavior tests drive the breadcrumb through the rendered DOM (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-breadcrumb.component.spec.ts
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green

**C14** - The breadcrumb `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero `color-mix` literals, zero Canvas/CanvasText/Highlight/ActiveText/GrayText/Mark/LinkText keywords, zero `--dcf-alias-*` fallbacks and zero relative `src/lib` imports; colours are palette utilities with `dark:` counterparts, the link carries the focus-visible outline, and the geometry is exact utilities (AC 14)
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green

**C15** - The labelled `nav`, the link-versus-button branch, the `<span aria-current="page">` current item, the `aria-hidden` separators between items only, the `select` handler preventing default, and the 6 static testids (`breadcrumb`, `breadcrumb-list`, `breadcrumb-item`, `breadcrumb-link`, `breadcrumb-current`, `breadcrumb-separator`) render (AC 15)
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-breadcrumb.component.spec.ts

**C16** - The breadcrumb implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, toggles the dark palette class from the media signal inside `untracked`, and preserves every behavior test (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-breadcrumb.component.spec.ts
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green

**C17** - The moved breadcrumb spec selects testids instead of `.harness-breadcrumb__*` and keeps the 6 behavior tests; the story keeps its 6 exports and `Dark mode`; the story spec is unchanged; no file imports the flat path (AC 17)
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-breadcrumb.stories.spec.ts

**C18** - The breadcrumb README documents what it is, the Consumer API, the behavior contracts, the data-testid contract, the English `label` default (no library translation key), gotchas and the scoped spec command (AC 18)
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/shell/harness-breadcrumb/README.md` and read its sections against AC 18

### S3 - entry README, evidence, roadmap and gates

**C19** - The entry README names `HarnessCommandPaletteComponent` and `HarnessBreadcrumbComponent` among the `theme.ts`-converted components, additively, and keeps the remaining-inline parity statement true (AC 19)
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/README.md` and read the converted-screens statement

**C20** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 20)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-harness-command-palette-breadcrumb/evidence/index.md` and read the implementation block

**C21** - Shared roadmap rows 89 and 90 are `in spec entry-component-contract-port-harness-command-palette-breadcrumb` in `roadmap.md` and `evidence/inventory.tsv`, row 88 stays the workspaces-page spec's and row 91 stays outside this spec, and the roadmap and contract gates exit 0 in both modes at HEAD (AC 21)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green
Proof: run contract-state | check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec

**C22** - The scoped lib run passes the palette and breadcrumb specs (16 behavior tests plus the theme, contract-surface and dark-mode tests) and the two story specs (3 tests each), the palette demo page spec passes inside the app suite, and lint and both typechecks exit 0 (AC 22)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/command-palette/harness-command-palette.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-breadcrumb.component.spec.ts
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/command-palette/command-palette.page.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (12) | palette `.ts` C1 · `.html` C1 · `.scss` C1 · `theme.ts` C2 · README C9 · spec C1; breadcrumb `.ts` C10 · `.html` C10 · `.scss` C11 · `theme.ts` C12 · README C18 · spec C10 | - |
| theme scalar slots (17) | palette 11 (`root`, `backdrop`, `search`, `input`, `list`, `empty`, `option`, `optionActive`, `label`, `category`, `shortcut`) C2; breadcrumb 6 (`root`, `list`, `item`, `link`, `current`, `separator`) C12; table-driven over all 17 slots by the specs and asserted by the contract gate | - |
| static testids (15) | palette 9 (`command-palette`, `command-palette-backdrop`, `command-palette-input`, `command-palette-list`, `command-palette-empty`, `command-palette-option`, `command-palette-option-label`, `command-palette-option-category`, `command-palette-option-shortcut`) C5; breadcrumb 6 (`breadcrumb`, `breadcrumb-list`, `breadcrumb-item`, `breadcrumb-link`, `breadcrumb-current`, `breadcrumb-separator`) C15; table-driven over all 15 by the contract gate | - |
| a11y wiring (11) | palette `role="dialog"`/`aria-modal` C5 · combobox wiring C5 · listbox/option wiring C5 · `aria-activedescendant` C5 · `aria-disabled` C5 · backdrop `aria-hidden` C5; breadcrumb `aria-label` C15 · `aria-current="page"` C15 · separator `aria-hidden` C15 · anchor branch C15 · button branch C15 | - |
| gestures (16) | palette Cmd/Ctrl+K C6 · input Escape C6 · document Escape C6 · open focus/select C6 · query reset C6 · ArrowDown/Up wrap C6 · Home/End C6 · Enter select C6 · disabled guard C6 · click select C6 · mousemove activation C6 · backdrop close C6; breadcrumb last-item current C13 · explicit current C13 · anchor select C13 · button select C13 | - |
| importers (3) | `public-api.ts:3` C10 · `public-api.ts:4` unchanged C10 · the demo page import unchanged C8 | - |
| stories (15) | palette 9 exports (`Default`, `Closed`, `Hr`, `Empty`, `Disabled`, `Filter`, `Keyboard`, `Dismiss`, `DarkMode`) C8; breadcrumb 6 (`Default`, `Buttons`, `SingleItem`, `Empty`, `LongContent`, `DarkMode`) C17; table-driven over all 15 exports by the contract gate and the story specs | - |
| English defaults (5) | palette `commands` default C3 · palette `label` C3 · palette `placeholder` C3 · palette `emptyLabel` C3 · breadcrumb `label` C13 | - |
| app consumer (1) | the palette demo page spec selects testids and stays green C8 | - |
| shared roadmap state (4) | `roadmap.md` rows 89/90 C21 · `inventory.tsv` rows 89/90 C21 · row 88 sibling C21 · row 91 outside C21 | - |
| gates (9) | unit-lib C22 · unit-app C22 · contract C21 · contract-state C21 · roadmap C21 · lint C22 · spec typecheck C22 · lib typecheck C22 · build (the two typechecks are the build gate of this slice) C22 | - |

- Claims naming a selector, a testid, a theme slot, an importer path or a consumer selector (C3, C5, C8, C10, C13, C15, C17) each have a contract-gate or unit proof that would fail if the name or path were lost

## Swept

- validation: n/a - both components render caller-supplied arrays and perform no user-entered validation
- failure modes: C6 - a query matching nothing renders the empty item and a null `aria-activedescendant`; a disabled command never emits; C15 - an item without `href` renders a native button and still prevents default
- idempotency: C6 - a key, click or mousemove updates state once; selecting emits once and closes once; C15 - one `navigate` emission per selection
- authorization: n/a - neither component adds a route, guard or credential
- concurrency: C6 - the document listener toggles once per keydown; the wrap arithmetic is total for an empty list (returns without changing the index)
- data lifecycle: C5 - ids are per-instance through `uid()` and are re-derived when `uid` changes; the list id stays unique per palette instance
- dependency failure: n/a - neither component calls a service; the only injected service is `NgxMediaService` for the dark palette
- state transitions: C6 - closed -> open (focus/select) -> filtered -> selected/dismissed -> closed (query reset); C15 - trail render -> selection -> `navigate`
- observability: C5/C15 - the roles, aria attributes, translated-by-input labels and stable testids are the observable structure

## Handoff

- **Base commit:** `373599a2a60a24922339c8b48e336c26357522dc` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries sibling documentation edits, the implemented rows 80-82 files and the rows 83-88 spec folders, preserved unchanged by this planner)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib run green (4 files, 22 tests: palette 10, breadcrumb 6, two story specs 3 each); app suite green (75 files, 439 tests); lint green; both typechecks exit 0; roadmap gate green; the new gate is green in default mode after the rows 89/90 assignment and red in `--contract` mode before implementation by design (no `.html`, `.scss`, `theme.ts` or README exist yet and the breadcrumb still sits flat)
- **Relaxed:** none - no neighbouring gate pins row 89, row 90 or a palette/breadcrumb importer path (every `check-*.mjs` was scanned and run on 2026-12-16)
- **Abandoned:** nothing
- **Walked:** not walked by the planner - the implementer may note a visual check of both stories in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
