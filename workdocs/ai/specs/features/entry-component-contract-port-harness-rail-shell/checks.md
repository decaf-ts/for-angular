# Entry component contract port — harness-ui slice: rail and shell checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/harness-rail.component.spec.ts' --include='**/harness-shell.component.spec.ts' --include='**/harness-rail.stories.spec.ts' --include='**/harness-shell.stories.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell/check-harness-rail-shell-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell/check-harness-rail-shell-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell/plan.md`

21 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic
specs and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

No neighbouring gate is relaxed: every `check-*.mjs` of the series was scanned and run on
2026-12-16; none pins row 91, row 92, row 93 or a rail/shell importer path (the
command-palette/breadcrumb gate lists row 91 only as a neighbour that must not be assigned to
*that* spec).

## Checks

### S1 - HarnessRailComponent

**C1** - The rail sits in `src/harness-ui/shell/harness-rail/` with the six contract artifacts (`component.ts`, `.html`, `.scss`, `theme.ts`, spec, README), the flat files are gone, and `public-api.ts:2` exports it from the folder path (AC 1)
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green
Proof: run contract-state | check-harness-rail-shell-contract: rows 91-92 assigned to this spec

**C2** - The class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` metadata, and its `.scss` holds only the `:host` block (`display: block`, `height: 100%`) with no component rule, media query, keyframes or colour declaration; the narrow-layout rules live in the theme as `max-[769px]:` utilities (the inclusive 768px boundary) (AC 2)
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-rail/harness-rail.component.spec.ts

**C3** - `theme.ts` exposes `IHarnessRailTheme` and `harnessRailTheme` with the 7 scalar slots (`root`, `list`, `item`, `button`, `buttonActive`, `glyph`, `badge`), every hook class carries the `dcf-harness-rail` prefix, `buttonActive` repeats the base `button` classes and keeps the active surface on hover, and the spec walks every slot through the rendered DOM from the theme constant (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-rail/harness-rail.component.spec.ts
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green

**C4** - The selector, the `items` and `label` inputs with their defaults, the `itemActivated` output, the `activate` method, the kept `OnPush`, the current JSDoc and the 5 behavior tests (one emission per click, disabled never emits) are preserved (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-rail/harness-rail.component.spec.ts
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green

**C5** - The rail `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero `color-mix` literals, zero Canvas/CanvasText/Highlight/ActiveText/GrayText/Mark/LinkText keywords, zero `--dcf-alias-*` fallbacks, zero `is-active` class and zero relative `src/lib` imports; colours are palette utilities with `dark:` counterparts, muted text is the AA-safe pairing, the active item is the brand pair, the 44px hit area and focus-visible ring stay, and the per-component reduced-motion block is gone (AC 5)
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green

**C6** - The labelled `nav`, the `role="list"` list, one `li`/button per item with `[disabled]`, `aria-current="page"` when active and `aria-label` from `ariaLabel || label`, the `aria-hidden` glyph with icon or first-letter fallback, the guarded badge and the 6 static testids (`harness-rail`, `harness-rail-list`, `harness-rail-item`, `harness-rail-button`, `harness-rail-glyph`, `harness-rail-badge`) render; the active state is the `buttonActive` slot (AC 6)
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-rail/harness-rail.component.spec.ts

**C7** - The rail implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked`; the spec adds the theme-contract, contract-surface and dark-mode tests (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-rail/harness-rail.component.spec.ts
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green

**C8** - The moved spec selects testids instead of `.harness-rail__*` and asserts the active slot; the story keeps its 4 exports and `Dark mode` with no play changed; the story spec is unchanged; no file imports the flat path; and the README documents what it is, the Consumer API, the behavior contracts, the data-testid contract, the English `label` default, gotchas and the scoped spec command (AC 8)
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-rail.stories.spec.ts
Proof: walk - open `src/harness-ui/shell/harness-rail/README.md` and read its sections against AC 8

### S2 - HarnessShellComponent

**C9** - The shell sits in `src/harness-ui/shell/harness-shell/` with the six contract artifacts, the flat files are gone, `public-api.ts:1` exports it from the folder path, and the breadcrumb export (line 3) is intact (AC 9)
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green
Proof: run contract-state | check-harness-rail-shell-contract: rows 91-92 assigned to this spec

**C10** - The class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` metadata (every state class/attribute bound on the template root), and its `.scss` holds only the `:host` layout (`display: block`, `height: 100%`) with no component rule, media query, keyframes or colour declaration (AC 10)
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-shell/harness-shell.component.spec.ts

**C11** - `theme.ts` exposes `IHarnessShellTheme` and `harnessShellTheme` with the 13 scalar slots (`root`, `sidebarTrackHidden`, `inspectorTrackHidden`, `rail`, `topbar`, `sidebar`, `main`, `inspector`, `inspectorDrawer`, `dock`, `toggle`, `close`, `backdrop`), every hook class carries the `dcf-harness-shell` prefix, the root grid carries the four geometry custom properties and the literal inclusive-boundary `max-[1281px]:`/`max-[1025px]:`/`max-[769px]:` variants (and the 1280-and-below sidebar column reads the collapse property), and the spec walks every slot through the DOM and asserts the breakpoint literals from the theme constant (AC 11)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-shell/harness-shell.component.spec.ts
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green

**C12** - The selector, the three visibility inputs and three label inputs with their defaults, the projection selectors, the `mobileInspectorOpen` signal and toggle/close methods, the kept `OnPush`, the current JSDoc (`inspectorCloseLabel` included) and the 13 behavior tests (projection into every region, labels, visibility, toggle/close/backdrop) are preserved (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-shell/harness-shell.component.spec.ts
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green

**C13** - The layout behavior is preserved in utilities: four columns above 1280px, three columns plus the fixed inspector at 1280px and below, a 56px rail at 1024px and below, single column topbar/main/rail at 768px and below; the sidebar/inspector/dock inputs collapse their track or region and compose in any combination; the toggle renders only with `showInspector`, carries `aria-controls="harness-shell-inspector"` and a tracking `aria-expanded`, and opens/closes the drawer at 768px and below, which also closes from the close button and the `aria-hidden` backdrop (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-shell/harness-shell.component.spec.ts
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green

**C14** - The shell `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero `color-mix` literals, zero Canvas/CanvasText/Highlight/ActiveText/GrayText/Mark/LinkText keywords, zero `--dcf-alias-*` fallbacks and zero relative `src/lib` imports; colours are palette utilities with `dark:` counterparts, the backdrop is `bg-black/40`, and the toggle/close keep the focus-visible ring and the 44px toggle hit area (AC 14)
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green

**C15** - The six projected regions keep their semantic elements, order and aria labels, the labelled toggle/close/backdrop block stays inside `@if (showInspector())`, the root renders the 9 new testids (`harness-shell`, `harness-shell-rail`, `harness-shell-topbar`, `harness-shell-sidebar`, `harness-shell-main`, `harness-shell-inspector`, `harness-shell-dock`, `harness-shell-inspector-close`, `harness-shell-inspector-backdrop`) plus the kept `inspector-toggle`, and carries `data-sidebar`/`data-inspector`/`data-dock`/`data-drawer` in place of the host state classes (AC 15)
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-shell/harness-shell.component.spec.ts

**C16** - The shell implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass` joining the root, the track-collapse slots and caller classes), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked`; the spec adds the theme-contract, contract-surface and dark-mode tests (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-shell/harness-shell.component.spec.ts
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green

**C17** - The moved spec selects testids and state attributes instead of `.harness-shell__*` and the host classes and stops reading the component source; the `MobileDrawer` play keeps its gestures against `harness-shell-inspector-close` and `data-drawer`; the story keeps its 7 exports and `Dark mode`; the story spec is unchanged; no file imports the flat path; and the README documents what it is, the Consumer API, the region and state contracts, the data-testid contract, the English label defaults, gotchas and the scoped spec command (AC 17)
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-shell.stories.spec.ts
Proof: walk - open `src/harness-ui/shell/harness-shell/README.md` and read its sections against AC 17

### S3 - entry README, evidence, roadmap and gates

**C18** - The entry README names `HarnessRailComponent` (`shell/harness-rail/`) and `HarnessShellComponent` (`shell/harness-shell/`) among the `theme.ts`-converted components, additively, and keeps the remaining-inline parity statement true (AC 18)
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/README.md` and read the converted-screens statement

**C19** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 19)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell/evidence/index.md` and read the implementation block

**C20** - Shared roadmap rows 91 and 92 are `in spec entry-component-contract-port-harness-rail-shell` in `roadmap.md` and `evidence/inventory.tsv`, row 90 stays the command-palette/breadcrumb spec's and row 93 stays outside this spec, and the roadmap and contract gates exit 0 in both modes at HEAD (AC 20)
Proof: run roadmap | check-roadmap: 173 rows, 48 ported, 58 pending, 3 done, 27 in spec, 37 excluded
Proof: run contract | check-harness-rail-shell-contract: rows 91-92 assigned to this spec, contract green
Proof: run contract-state | check-harness-rail-shell-contract: rows 91-92 assigned to this spec

**C21** - The scoped lib run passes the rail and shell specs (18 behavior tests plus the theme, contract-surface and dark-mode tests) and the two story specs (3 tests each), and lint and both typechecks exit 0 (AC 21)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-rail/harness-rail.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/shell/harness-shell/harness-shell.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-rail.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-shell.stories.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (12) | rail `.ts` C1 · rail `.html` C2 · rail `.scss` C2 · rail `theme.ts` C3 · rail README C8 · rail spec C1; shell `.ts` C9 · shell `.html` C10 · shell `.scss` C10 · shell `theme.ts` C11 · shell README C17 · shell spec C9 | - |
| theme scalar slots (20) | rail 7 (`root`, `list`, `item`, `button`, `buttonActive`, `glyph`, `badge`) C3; shell 13 (`root`, `sidebarTrackHidden`, `inspectorTrackHidden`, `rail`, `topbar`, `sidebar`, `main`, `inspector`, `inspectorDrawer`, `dock`, `toggle`, `close`, `backdrop`) C11; table-driven over all 20 slots by the specs and asserted by the contract gate | - |
| static testids (16) | rail 6 (`harness-rail`, `harness-rail-list`, `harness-rail-item`, `harness-rail-button`, `harness-rail-glyph`, `harness-rail-badge`) C6; shell 10 (`harness-shell`, `harness-shell-rail`, `harness-shell-topbar`, `harness-shell-sidebar`, `harness-shell-main`, `harness-shell-inspector`, `harness-shell-dock`, `inspector-toggle`, `harness-shell-inspector-close`, `harness-shell-inspector-backdrop`) C15; table-driven over all 16 by the contract gate | - |
| state attributes (4) | `data-sidebar` C15 · `data-inspector` C15 · `data-dock` C15 · `data-drawer` C15 | - |
| responsive breakpoints (4) | shell 1280px C11 · shell 1024px C11 · shell 768px C11 · rail 768px C2/C11 (rail slot) | - |
| a11y wiring (8) | rail nav `aria-label` C6 · rail `aria-current="page"` C6 · rail glyph `aria-hidden` C6 · rail `[disabled]` C6; shell region `aria-label` C15 · toggle `aria-controls` C15 · toggle `aria-expanded` C15 · backdrop `aria-hidden` C15 | - |
| gestures (8) | rail click emission C4 · rail disabled no-emission C4 · shell projection into six regions C12 · drawer toggle C13 · drawer close button C13 · backdrop close C13 · `showSidebar` hidden C13 · `showInspector`/`showDock` hidden C13 | - |
| stories (11) | rail 4 (`Default`, `States`, `Empty`, `DarkMode`) C8; shell 7 (`Default`, `SidebarHidden`, `InspectorHidden`, `DockHidden`, `CustomLabels`, `MobileDrawer`, `DarkMode`) C17; table-driven over all 11 exports by the contract gate and the story specs | - |
| English defaults (4) | rail `label` `'Primary'` C4 · shell `sidebarLabel` `'Context'` C12 · shell `inspectorLabel` `'Inspector'` C12 · shell `inspectorCloseLabel` `'Close inspector'` C12 | - |
| importers (3) | `public-api.ts:1` shell folder export C9 · `public-api.ts:2` rail folder export C1 · breadcrumb export intact C9 | - |
| shared roadmap state (4) | `roadmap.md` rows 91/92 C20 · `inventory.tsv` rows 91/92 C20 · row 90 sibling C20 · row 93 outside C20 | - |
| gates (8) | unit-lib C21 · contract C20 · contract-state C20 · roadmap C20 · lint C21 · spec typecheck C21 · lib typecheck C21 · build (the two typechecks are the build gate of this slice) C21 | - |

- Claims naming a selector, a testid, a theme slot, a state attribute or an importer path (C4, C6, C9, C11, C12, C15, C17) each have a contract-gate or unit proof that would fail if the name or path were lost

## Swept

- validation: n/a - the rail renders caller-supplied items and the shell projects caller content; no user-entered value is validated
- failure modes: C13 - the drawer closes from two controls and the toggle disappears when the inspector is off; C4 - a disabled item never emits
- idempotency: C4 - one click emits once and `activate` on a disabled item emits nothing; C13 - one click toggles the drawer once
- authorization: n/a - neither component adds a route, guard or credential
- concurrency: n/a - no async work; the only mutable state is the drawer signal
- data lifecycle: n/a - no persistence; the caller owns the item arrays and projected content
- dependency failure: n/a - the only injected service is `NgxMediaService` for the dark palette (C7, C16)
- state transitions: C13 - drawer closed -> open -> closed through the toggle, the close button and the backdrop; the three visibility inputs compose
- observability: C15 - the data attributes and stable testids are the observable structure of the root and regions; C6 for the rail items

## Handoff

- **Base commit:** `a3a2ce237cf925789ac5741eefdf3c1b4c87fcd4` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries the implemented rows 80-82 files, the projects-page edit of row 86, the project-settings move of row 85 and the rows 83-90 spec folders, preserved unchanged by this planner)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib run green (4 files, 24 tests: rail 5, shell 13, two story specs 3 each); lint green; both typechecks exit 0; roadmap gate green; the new gate is green in default mode after the rows 91/92 assignment and red in `--contract` mode before implementation by design (16 errors: no folder, no artifacts, flat exports, entry README missing the names)
- **Relaxed:** none - no neighbouring gate pins row 91, row 92, row 93 or a rail/shell importer path (every `check-*.mjs` was scanned and run on 2026-12-16)
- **Abandoned:** nothing
- **Walked:** not walked by the planner - the implementer may note a visual check of both stories in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
