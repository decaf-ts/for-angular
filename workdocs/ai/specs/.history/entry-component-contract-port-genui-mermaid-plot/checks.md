# Entry component contract port — gen-ui slice: mermaid and plot checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/genui-mermaid*.spec.ts' --include='**/genui-plot*.spec.ts' --include='**/genui-palette.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-genui-mermaid-plot/check-genui-mermaid-plot-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-genui-mermaid-plot/check-genui-mermaid-plot-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-genui-mermaid-plot/plan.md`

23 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

Neighbour gate relaxation: none needed — every `workdocs/ai/specs/features/*/check-*.mjs` was
scanned on 2026-12-16 and no neighbour gate pins row 113, row 114, either class, either tag or the
old `engines/genui-mermaid`/`engines/genui-plot` paths. The echart-map gate validates row 113 under
its status vocabulary and that it is not assigned to that spec; this spec's assignment stays valid.

## Checks

### S1 - GenuiMermaidComponent

**C1** - The mermaid sits in `src/gen-ui/components/genui-mermaid/` with the six contract artifacts, the flat `engines/genui-mermaid.component.ts` is gone, `index.ts:43`, `genui-node.component.ts:12` and `genui-palette.spec.ts` point at the folder, the palette table lists the class, `genui.module.ts` is unchanged, and no file imports the old path (AC 1)
Proof: run contract | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green
Proof: run contract-state | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-mermaid/genui-mermaid.component.spec.ts

**C2** - The mermaid renders through `templateUrl`/`styleUrl` with no inline `template:`/`styles:`, keeps the figure/failure/loading branches with `[innerHTML]` and the slot bindings, and its `.scss` starts with `@use "../genui-palette"` plus `genui-palette.dark-palette` and keeps the flex and `::ng-deep svg` rules so the compiled stylesheet carries the 12 dark tokens (AC 2)
Proof: run contract | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts

**C3** - The mermaid keeps its selector, `code` input, `html`/`failed`/`failureText`/`loadingText` signals and `resolved` computed, adds no change-detection strategy, and keeps the kind/allowlist/sankey/retry/strict-init/trusted-`<svg` root/failure behavior with `mermaid-safe.ts`, `schema.ts`, the asset loader and the i18n catalogs unchanged (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-mermaid/genui-mermaid.component.spec.ts
Proof: run contract | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green

**C4** - `theme.ts` exposes `IGenuiMermaidTheme` and `genuiMermaidTheme` with the 2 slots `root` and `empty` holding `genui-mermaid` and `genui-empty` byte for byte, the template binds the root through `elementClass()` and both paragraphs through `theme.empty`, and the spec walks both slots through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-mermaid/genui-mermaid.component.spec.ts
Proof: run contract | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green

**C5** - The mermaid `.ts`/`.html`/`.scss`/`theme.ts` carry zero off-palette hex, zero functional colour literal other than black/white alpha and zero relative `src/lib` imports; `theme.ts` holds class hooks only, the scss stays palette-only, and the trusted-SVG path stays the trimmed `<svg` root check plus `bypassSecurityTrustHtml` with strict `securityLevel` (AC 5)
Proof: run contract | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-mermaid/genui-mermaid.component.spec.ts

**C6** - The mermaid implements `IDecafComponent` (`className`, `uid` defaulting to `dcf-genui-mermaid-<generated>`, `locale`, `refreshing`, `enableDarkMode`, `elementClass` bound on the figure), carries `@Dynamic()`, registers under `ngx-decaf-genui-mermaid` in the engine registry, and toggles the dark palette class from the media signal inside `untracked` (AC 6)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-mermaid/genui-mermaid.component.spec.ts
Proof: run contract | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green

**C7** - The new deterministic mermaid spec proves loading, trusted SVG render, blank and unsupported failures with localized text and no engine load, kind detection/inference, repair retry once and second failure, non-SVG rejection, sankey encode/restore, strict engine init, Portuguese locale, theme slots, contract surface and dark reaction (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-mermaid/genui-mermaid.component.spec.ts

**C8** - `src/stories/gen-ui/genui-mermaid.stories.ts` keeps the `Components/Gen UI/Mermaid` meta, the five exports ending in `Dark mode`, the JSDoc summary and loader providers, gains a `Default` play asserting the stub SVG and `Storybook Mermaid stub` text, and its 3-test story spec pins meta, exports, args/providers and the play (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-mermaid.stories.spec.ts
Proof: run contract | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green
Proof: walk - open `src/stories/gen-ui/genui-mermaid.stories.ts` and read the meta, exports, Default play and JSDoc against AC 8

**C9** - The mermaid README documents what it is, the Consumer API, the lazy engine load, kind detection/allowlist, sankey handling, repair retry, the trusted-SVG security boundary, the i18n keys, the theme-slot contract, the dark mixin, the gotchas and the spec command (AC 9)
Proof: run contract | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/components/genui-mermaid/README.md` and read each named section against AC 9

### S2 - GenuiPlotComponent

**C10** - The plot sits in `src/gen-ui/components/genui-plot/` with the six contract artifacts, the flat `engines/genui-plot.component.ts` is gone, `index.ts:45`, `genui-node.component.ts:13` and `genui-palette.spec.ts` point at the folder, the palette table lists the class, `genui.module.ts` is unchanged, and no file imports the old path (AC 10)
Proof: run contract | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green
Proof: run contract-state | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-plot/genui-plot.component.spec.ts

**C11** - The plot renders through `templateUrl`/`styleUrl` with no inline `template:`/`styles:`, keeps the fallback/figure/title/SVG/legend markup and slot bindings, and its `.scss` starts with `@use "../genui-palette"` plus `genui-palette.dark-palette` and keeps the `.genui-plot svg` sizing rule so the compiled stylesheet carries the 12 dark tokens (AC 11)
Proof: run contract | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts

**C12** - The plot keeps its selector, required `node` input, `fallback` field and `title`/`series` computeds, adds no change-detection strategy, keeps its sampling, bounds, projection and kind rendering (line and area as open paths, scatter as circles), and keeps `safe-math.ts`, `limits.ts` and the i18n catalogs unchanged (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-plot/genui-plot.component.spec.ts
Proof: run contract | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green

**C13** - `theme.ts` exposes `IGenuiPlotTheme` and `genuiPlotTheme` with the 4 slots `root`, `empty`, `legend` and `swatch` holding the current hooks byte for byte, the template binds every slot, and the spec walks every slot through the rendered DOM from the theme constant (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-plot/genui-plot.component.spec.ts
Proof: run contract | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green

**C14** - The plot `.ts`/`.html`/`.scss`/`theme.ts` carry zero off-palette hex (the six `PALETTE` occurrences resolved), zero functional colour literal other than black/white alpha and zero relative `src/lib` imports; the six default series colors are the exact criterion-14 chains (index 0 secondary with the dark `--decaf-accent-color`, index 1 success-shade, index 2 85% warning-shade + contrast-black, index 3 primary + the dark `--genui-plot-chart-4` lift, index 4 tertiary, index 5 danger); every resolved ink clears the WCAG 2.2 SC 1.4.11 3:1 floor on `#fff`, gray-8 `#1e293b` and gray-9 `#111827` (index 0 5.17/6.28/7.61, index 1 3.36/4.36/5.28, index 2 3.72/3.93/4.77, index 3 7.76/5.20/6.30, index 4 3.68/3.97/4.82, index 5 4.83/3.03/3.67); the stylesheet carries `:host-context(.dcf-palette-dark) { --genui-plot-chart-4: color-mix(in srgb, var(--dcf-color-primary) 55%, var(--dcf-color-contrast-white)); }`; explicit `entry.color` still wins, series colors paint through style bindings, and the spec reads the moved stylesheet and asserts the exact chains and the dark override (AC 14)
Proof: run contract | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green; the gate asserts the six exact chains, the dark override and the numeric 3:1 table and fails on any deviation
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-plot/genui-plot.component.spec.ts

**C15** - The plot implements `IDecafComponent` (`className`, `uid` defaulting to `dcf-genui-plot-<generated>`, `locale`, `refreshing`, `enableDarkMode`, `elementClass` bound on the root figure), carries `@Dynamic()`, registers under `ngx-decaf-genui-plot` in the engine registry, and toggles the dark palette class from the media signal inside `untracked` (AC 15)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-plot/genui-plot.component.spec.ts
Proof: run contract | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green

**C16** - The new deterministic plot spec proves the localized `plot.failed` fallback for empty and invalid series, figure/title/aria/legend rendering, default and custom bounds/params sampling and projection, line/area/scatter rendering with open area paths, color precedence and the six-entry palette cycle including wrap with the exact criterion-14 chains, the stylesheet's `--genui-plot-chart-4` dark override, Portuguese locale, theme slots, contract surface, renderable registration and dark reaction (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-plot/genui-plot.component.spec.ts

**C17** - `src/stories/gen-ui/genui-plot.stories.ts` keeps the `Components/Gen UI/Plot` meta, the eight exports ending in `Dark mode`, the JSDoc summary and existing args/renders, gains a `Default` play asserting the figure, `Waveforms` figcaption/aria label, three legend items and both path and circle shapes, and its 3-test story spec pins meta, exports, args and the play (AC 17)
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-plot.stories.spec.ts
Proof: run contract | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green
Proof: walk - open `src/stories/gen-ui/genui-plot.stories.ts` and read the meta, exports, Default play and JSDoc against AC 17

**C18** - The plot README documents what it is, the Consumer API, sampling/projection math and defaults, kind rendering including open area paths, the token palette cycle with its 3:1 surfaces and color precedence, `plot.failed`, the theme-slot contract, the dark mixin, the gotchas and the spec command, and its colour-audit wording is accurate: the contract gate scans the component `.ts`/`.html`/`.scss`/`theme.ts`, the component spec scans only the stylesheet (AC 18)
Proof: run contract | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/components/genui-plot/README.md` and read each named section against AC 18

### S3 - entry README, evidence, roadmap and gates

**C19** - `src/gen-ui/README.md` names `GenuiMermaidComponent` (`components/genui-mermaid/`) and `GenuiPlotComponent` (`components/genui-plot/`) additively and keeps the additive-renderers, theming, security-boundaries and heavy-engines sections true (AC 19)
Proof: run contract | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/README.md` and read the additive-renderers, theming, security-boundaries and heavy-engines sections against AC 19

**C20** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 20)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-genui-mermaid-plot/evidence/index.md` and read the implementation block

**C21** - Shared roadmap rows 113 and 114 are `in spec entry-component-contract-port-genui-mermaid-plot` in `roadmap.md` and `evidence/inventory.tsv`, row 101 stays `excluded`, rows 102-112 and 115 stay outside this spec, and the roadmap and contract-state gates exit 0 at HEAD (AC 21)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract-state | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec

**C22** - The scoped lib run passes the mermaid component spec, the plot component spec, the two 3-test story specs and the palette spec with both components in its table; lint and both typechecks exit 0 (AC 22)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-mermaid/genui-mermaid.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-plot/genui-plot.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-mermaid.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-plot.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0

**C23** - The contract gate passes in `--contract` mode, proving the six artifacts per component, the 2 + 4 slots, `@Dynamic()`, `IDecafComponent`, the palette-only sources, the moves and wiring, both story plays and the entry README names (AC 23)
Proof: run contract | check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (12) | mermaid `.ts` C1 · mermaid `.html` C2 · mermaid `.scss` C2 · mermaid `theme.ts` C4 · mermaid README C9 · mermaid spec C7 · plot `.ts` C10 · plot `.html` C11 · plot `.scss` C11 · plot `theme.ts` C13 · plot README C18 · plot spec C16 | - |
| mermaid theme slots (2) | `root` C4 · `empty` C4 | - |
| plot theme slots (4) | `root` C13 · `empty` C13 · `legend` C13 · `swatch` C13 | - |
| class hooks (6) | mermaid `genui-mermaid` C4 · mermaid `genui-empty` C4 · plot `genui-plot` C13 · plot `genui-empty` C13 · plot `genui-legend` C13 · plot `genui-legend__swatch` C13 | - |
| mermaid public members (6) | `code` C3 · `html` C3 · `failed` C3 · `failureText` C3 · `loadingText` C3 · `resolved` C3 | - |
| plot public members (4) | `node` C12 · `fallback` C12 · `title` C12 · `series` C12 | - |
| contract members (14) | mermaid `@Dynamic` C6 · mermaid `className` C6 · mermaid `uid` C6 · mermaid `locale` C6 · mermaid `refreshing` C6 · mermaid `enableDarkMode` C6 · mermaid `elementClass` C6 · plot `@Dynamic` C15 · plot `className` C15 · plot `uid` C15 · plot `locale` C15 · plot `refreshing` C15 · plot `enableDarkMode` C15 · plot `elementClass` C15 | - |
| mermaid behaviors (10) | loading C7 · trusted SVG render C7 · blank failure C7 · unsupported kind C7 · kind detection C7 · repair retry once C7 · second failure C7 · non-SVG rejection C7 · sankey encode/restore C7 · strict engine init C7 | - |
| plot behaviors (10) | empty fallback C16 · invalid expression C16 · title/aria fallback C16 · default bounds C16 · custom bounds/params C16 · projection range C16 · line/area path C16 · scatter circles C16 · color override C16 · palette cycle C16 | - |
| plot palette tokens (6) | index 0 secondary C14 · index 1 success C14 · index 2 warning C14 · index 3 primary C14 · index 4 tertiary C14 · index 5 danger C14 | - |
| palette contrast surfaces (3) | light `#fff` C14 · dark card gray-8 C14 · dark page gray-9 C14 | - |
| palette dark override (1) | `--genui-plot-chart-4` C14 | - |
| palette-audited files (8) | mermaid `.ts` C5 · mermaid `.html` C5 · mermaid `.scss` C5 · mermaid `theme.ts` C5 · plot `.ts` C14 · plot `.html` C14 · plot `.scss` C14 · plot `theme.ts` C14 | - |
| wiring (9) | index mermaid C1 · index plot C10 · genui-node mermaid C1 · genui-node plot C10 · palette import mermaid C1 · palette import plot C10 · palette row mermaid C1 · palette row plot C10 · genui.module unchanged C1 | - |
| stories (13) | mermaid Default C8 · mermaid Loading C8 · mermaid UnsupportedKind C8 · mermaid Failure C8 · mermaid Dark mode C8 · plot Default C17 · plot SeriesKinds C17 · plot Axes C17 · plot Params C17 · plot LongLabels C17 · plot Empty C17 · plot Failure C17 · plot Dark mode C17 | - |
| story plays (2) | mermaid Default play C8 · plot Default play C17 | - |
| i18n keys (4) | `mermaid.failed` C3 · `mermaid.unsupported` C3 · `plot.failed` C12 · `map.loading` C3 | - |
| renderable registrations (2) | mermaid registry C6 · plot registry C15 | - |
| mermaid security boundary (3) | strict init C3 · `<svg` root check C3 · `bypassSecurityTrustHtml` C3 | - |
| shared roadmap state (5) | roadmap row 113 C21 · roadmap row 114 C21 · inventory row 113 C21 · inventory row 114 C21 · row 101 excluded C21 | - |
| gates (8) | unit-lib C22 · contract C23 · contract-state C21 · roadmap C21 · lint C22 · spec typecheck C22 · lib typecheck C22 · palette dark spec C22 | - |

- Claims naming a selector, a class hook, a theme slot, a token chain or a wiring path (C1 C3 C4 C5 C6 C10 C12 C13 C14 C15 C16) each have a contract-gate or unit proof that fails if the name, path or binding is lost.

## Swept

- validation: C5, C14, C7, C16 - palette-only sources and resolved token chains; mermaid kind allowlist and trusted `<svg` root check; plot expressions sampled through the sandboxed `sampleExpr` parser; existing `GENUI_LIMITS` caps stay unchanged
- failure modes: C7, C16 - blank/unsupported/failing/non-SVG Mermaid results render the localized failure text; an empty or unsamplable plot renders the localized `plot.failed` fallback
- idempotency: C7, C16 - the mermaid resets `html`/`failed` on each render and the engine render id is unique per call; the plot derives its series purely from the node
- authorization: n/a - neither component adds a route, guard, credential or host data access; the mermaid engine loads from the existing configured asset loader and the plot is offline
- concurrency: C7 - the async mermaid render clears state before awaiting and the loader promise is shared by the existing service; the plot is pure synchronous computeds
- data lifecycle: n/a - nothing is persisted or fetched as data; both render caller-supplied payloads and keep local UI state
- dependency failure: C7 - a rejected mermaid engine load goes through the repair retry and ends in the localized `mermaid.failed` message; the plot has no external dependency
- state transitions: C6, C7, C15, C16 - mermaid loading to figure or failure; plot series to figure or fallback; the media signal toggles `dcf-palette-dark` on both hosts
- observability: C2, C7, C11, C16 - `role="img"`, `aria-label`, figcaption title, localized loading/failure/empty text and the theme-slot DOM hooks are the observable structure

## Re-prove after review round 2

Review round 1 returned CHANGES REQUESTED with finding B1 (the default series chains failed WCAG
2.2 SC 1.4.11). Criteria 14, 16 and 18 and the contract gate were revised; the implementer must
re-run and re-record at the new HEAD:

- **C14 / C23**: the contract gate must assert the six exact chains, the `--genui-plot-chart-4`
  dark override and the numeric 3:1 table on `#fff` / gray-8 / gray-9; the plot spec must assert
  the exact chains and the dark override.
- **C16 / C22**: the scoped lib run must stay green with the updated plot spec (palette cycle,
  exact chains, dark override) - the previous 15 plot tests are now expected to cover those.
- **C18**: the plot README must carry the corrected colour-audit wording (gate scans
  `.ts`/`.html`/`.scss`/`theme.ts`; the spec scans only the stylesheet).
- The `Unsupported kind` story is **not** changed: its pre-existing edge-bearing args render the
  stub figure by the pre-existing allowlist behaviour; the unsupported message branch is proved by
  the mermaid component spec only.

The checks C1 through C13, C15, C17 and C19 through C21 are not touched by the palette change; they
stay green under the same scoped commands.

## Handoff

- **Base commit:** `6f6cba0599eaa91b4433ccef5f63b91adf88da58` (branch `newForAngularMigrations`, 2026-12-16). The shared checkout carried uncommitted harness-ui move work, other planners' workdocs edits and in-flight gen-ui spec folders, so the baseline gates were measured in a detached worktree at this commit (`/tmp/decaf-genui-mermaid-plot-baseline`, clean HEAD checkout with the checkout's `node_modules` linked; details in `evidence/index.md`).
- **Settled mid-build:** review round 2 (2026-12-16) revised criteria 14, 16 and 18 and the
  contract gate: the default series inks must clear 3:1 on `#fff`, gray-8 and gray-9, the gate
  asserts the six exact chains, the `--genui-plot-chart-4` dark override and the numeric contrast
  table, and the plot README wording is corrected. The `Unsupported kind` story keeps its
  pre-existing edge-bearing args (stub render, allowlist behaviour) and is not a defect.
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the detached worktree: scoped lib run green (3 files, 17 tests: mermaid story 3, plot story 3, palette 11); lint `All files pass linting.`; spec and lib typechecks `TypeScript: No errors found`; roadmap gate green (detached HEAD: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded; shared tree before this assignment: 173 rows, 48 ported, 52 pending, 3 done, 33 in spec, 37 excluded; after the rows 113-114 assignment: 173 rows, 48 ported, 50 pending, 3 done, 35 in spec, 37 excluded); the new contract gate is green in default mode after the rows 113 and 114 assignment and red in `--contract` mode before implementation by design
- **Relaxed:** none - no neighbour gate pins row 113, row 114, the classes, the tags or the old paths (every `check-*.mjs` was scanned on 2026-12-16)
- **Abandoned:** nothing
- **Walked:** not walked by the planner - the implementer may note a visual check of both story sets in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
