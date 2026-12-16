# Entry component contract port — harness-ui slice: task graph canvas checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/graph/graph-canvas.component.spec.ts' --include='**/graph/graph-canvas/graph-canvas.component.spec.ts' --include='**/harness-graph-canvas.stories.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-harness-graph-canvas-mini/check-harness-graph-canvas-mini-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-harness-graph-canvas-mini/check-harness-graph-canvas-mini-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-harness-graph-canvas-mini/plan.md`

15 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - GraphCanvas

**C1** - The canvas folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports `GraphCanvas` from the folder path (AC 1)
Proof: run contract | check-harness-graph-canvas-mini-contract: row 83 assigned to this spec, contract green
Proof: run contract-state | check-harness-graph-canvas-mini-contract: row 83 assigned to this spec

**C2** - The canvas class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` metadata, and its `.scss` holds only the `:host` block with no component rule, media query or keyframes (AC 2)
Proof: run contract | check-harness-graph-canvas-mini-contract: row 83 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/graph/graph-canvas/graph-canvas.component.spec.ts

**C3** - The selector, the five inputs and defaults, the no-output surface, the 11 signals, the 10 computeds, the 15 public methods, the kept `OnPush` and the current JSDoc are preserved, and the 18 behavior tests drive the canvas through the rendered DOM (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/graph/graph-canvas/graph-canvas.component.spec.ts
Proof: run contract | check-harness-graph-canvas-mini-contract: row 83 assigned to this spec, contract green

**C4** - `theme.ts` exposes `IHarnessGraphCanvasTheme` and `harnessGraphCanvasTheme` with the 47 scalar slots, the `nodeBox` record over `TaskStatus` (7 entries) and the `priorityAccent` record over `TaskPriority` (4 entries), every record entry repeats its base classes, and the spec walks every slot and record entry through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/graph/graph-canvas/graph-canvas.component.spec.ts
Proof: run contract | check-harness-graph-canvas-mini-contract: row 83 assigned to this spec, contract green

**C5** - The canvas `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values (`#16a34a`, `#2563eb`, `#6b7280`, `#d97706`, `#dc2626` included), zero `color-mix` literals, zero Canvas/CanvasText/Highlight/ActiveText keywords, zero `--dcf-alias-*` fallbacks and zero relative `src/lib` imports; colours are palette utilities with `dark:` counterparts, muted text is `text-gray-500 dark:text-gray-400`, surfaces `bg-white dark:bg-white/[0.03]`, borders `border-gray-200 dark:border-gray-700`, the status borders and the four priority accents use the `success`/`primary`/`warning`/`error`/`gray` scales, the 900/480 px layouts are `max-[900px]:`/`max-[480px]:` utilities, and the no-op 480 px title rule and the component reduced-motion block are gone (AC 5)
Proof: run contract | check-harness-graph-canvas-mini-contract: row 83 assigned to this spec, contract green

**C6** - The translated `aria-label`s, `aria-busy`, the focusable `role="region"` viewport with `aria-describedby`, the `role="status"`/`role="alert"`/`role="note"`/`role="group"` states, `aria-pressed`, the `aria-live="polite"` announcement, the help toggle `aria-expanded`/`aria-controls`, the `role="button"` node names and `<title>` and every `harness.graph.*`/`harness.common.retry` key stay wired; the 18 `graph-canvas*` testids, the `data-graph-node`/`data-status`/`data-priority` attributes and the `dcf-harness-graph-arrow`/`dcf-harness-graph-help`/`dcf-harness-graph-help-visible` ids render (AC 6)
Proof: run contract | check-harness-graph-canvas-mini-contract: row 83 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/graph/graph-canvas/graph-canvas.component.spec.ts

**C7** - The loading, error-with-retry, empty and populated states, the `validateGraph` cycle call and banner, the zoom range and caps, the 150% auto-fit floor, the large-graph scroll, the keyboard pick/move/drop announcements, the truncated-title banner, the `stroke-dasharray` edge kinds (`6 5` depends, solid decomposes), the inspector relations and the axe-clean render are preserved, and the 18 behavior tests pass (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/graph/graph-canvas/graph-canvas.component.spec.ts

**C8** - The canvas implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/graph/graph-canvas/graph-canvas.component.spec.ts
Proof: run contract | check-harness-graph-canvas-mini-contract: row 83 assigned to this spec, contract green

**C9** - `public-api.ts` exports the canvas from its folder path, the moved spec imports `../../testing/harness-ui-testing` and `./theme`, selects the testids/attributes instead of `.harness-graph__*`, replaces the inline-CSS reads (dash attribute, 13 px theme slot, 480 px theme variant), the graph story keeps its 14 exports and `Dark mode` with the plays re-pointed, and no file selects `.harness-graph__*` (AC 9)
Proof: run contract | check-harness-graph-canvas-mini-contract: row 83 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-graph-canvas.stories.spec.ts

**C10** - `graph-layout.ts` is unchanged and imported as `../graph-layout` by the folder, `api/types.ts` is unchanged, and the layout behavior (subtree, layers, two-line wrap, edges) stays proven by the moved spec (AC 10)
Proof: run contract | check-harness-graph-canvas-mini-contract: row 83 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/graph/graph-canvas/graph-canvas.component.spec.ts

**C11** - The canvas README documents what it is, the consumer API (five inputs, no outputs, `IDecafComponent` members), the data flow (`HarnessUiApi.graph`/`validateGraph`, `subtreeOf`, `layoutGraph`), the testid and `data-graph-*` contract, the keyboard map, the `harness.graph.*` keys, the gotchas and the scoped spec command (AC 11)
Proof: run contract | check-harness-graph-canvas-mini-contract: row 83 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/graph/graph-canvas/README.md` and read each named section

### S2 - entry README, evidence, roadmap and gates

**C12** - The entry README names `GraphCanvas` among the `theme.ts`-converted components, additively, and keeps the remaining-inline parity statement true (AC 12)
Proof: run contract | check-harness-graph-canvas-mini-contract: row 83 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/README.md` and read the converted-screens statement

**C13** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 13)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-harness-graph-canvas-mini/evidence/index.md` and read the implementation block

**C14** - Shared roadmap row 83 is `in spec entry-component-contract-port-harness-graph-canvas-mini` in `roadmap.md` and `evidence/inventory.tsv`, row 84 stays assigned to the sibling spec and row 82 stays outside this spec, and the roadmap and contract gates exit 0 in both modes at HEAD (AC 14)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract | check-harness-graph-canvas-mini-contract: row 83 assigned to this spec, contract green
Proof: run contract-state | check-harness-graph-canvas-mini-contract: row 83 assigned to this spec

**C15** - The scoped lib run passes the moved canvas spec (18 behavior tests plus the theme, contract-surface and dark-mode tests) and the graph story spec (3 tests), and lint and both typechecks exit 0 (AC 15)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/graph/graph-canvas/graph-canvas.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-graph-canvas.stories.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (6) | `.ts` C1 · `.html` C2 · `.scss` C2 · `theme.ts` C4 · README C11 · spec C1 | - |
| theme scalar slots (47) | table-driven over all 47 slots by the moved spec, asserted by C4 | - |
| theme record entries (11) | table-driven over the 11 record entries (`nodeBox` x 7 + `priorityAccent` x 4) by the moved spec, asserted by C4 | - |
| canvas testids (18) | table-driven over all 18 testids by the contract gate, asserted by C6 | - |
| kept data attributes (3) | `data-graph-node` C6 · `data-status` C6 · `data-priority` C6 | - |
| `dcf-` ids (3) | `dcf-harness-graph-arrow` C6 · `dcf-harness-graph-help` C6 · `dcf-harness-graph-help-visible` C6 | - |
| a11y wiring (12) | section `aria-label` C6 · `aria-busy` C6 · viewport region/`tabindex`/`aria-describedby` C6 · status states C6 · alert banners C6 · note banner C6 · legend group C6 · zoom group C6 · `aria-pressed` C6 · `aria-live` C6 · help `aria-expanded`/`aria-controls` C6 · node `role`/name/`<title>` C6 | - |
| i18n keys (44) | table-driven over all 44 keys (the `harness.graph.*` groups plus `harness.common.retry`) by the contract gate, asserted by C6 | - |
| keyboard gestures (6) | Space pick C7 · ArrowUp/Down reorder of a picked node C7 · ArrowLeft/Right layer move C7 · Enter drop C7 · help toggle C9 · viewport scroll/zoom shortcuts C7 | - |
| importers (2) | `public-api.ts` C1 · graph story plays C9 | - |
| stories (14) | table-driven over all 14 exports by the story spec, asserted by C9 | - |
| shared roadmap state (3) | `roadmap.md` row 83 C14 · `inventory.tsv` row 83 C14 · row 84 sibling and row 82 outside C14 | - |
| gates (7) | unit-lib C15 · contract C14 · contract-state C14 · roadmap C14 · lint C15 · spec typecheck C15 · lib typecheck C15 | - |

- Claims naming a selector, a testid, a theme slot, an importer path or a consumer selector (C1, C3, C4, C6, C9) each have a contract-gate or unit proof that would fail if the name or path were lost

## Swept

- validation: n/a - the canvas renders an API projection; it accepts no free-form input and issues no write
- failure modes: C7 - the error state renders the harness error message and the retry re-requests; a failed `validateGraph` clears the banner instead of breaking the canvas
- idempotency: C7 - `validate()` re-reads the same edges and the zoom steps clamp at their bounds; repeating a key gesture re-announces without accumulating state
- authorization: n/a - no route, guard, credential or remote call
- concurrency: C7 - one graph request per load, subscriptions torn down through `takeUntilDestroyed`; a reload resets the order override
- data lifecycle: n/a - the canvas persists nothing; the graph is re-read on mount
- dependency failure: C7 - a failing `HarnessUiApi.graph`/`validateGraph` renders the error or degrades the banner
- state transitions: C7 - loading -> error/empty/populated, the picked/focused node states, the order override reset on a new graph
- observability: C6 - the polite live announcement, the `role="status"`/`role="alert"` states and the stable testids are the observable structure

## Handoff

- **Base commit:** `55f90bc1da70153bed4510292ceba19c69e31e8d` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries rows 80-81's in-flight implementations, row 80's `public-api.ts`/`README.md` edits and the sibling spec folders, preserved unchanged by this planner)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set, revised after the coordinator's solo-spec correction); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib run green (2 files, 21 tests); lint green; both typechecks exit 0; roadmap gate green after the assignment (`check-roadmap: 173 rows, 48 ported, 65 pending, 3 done, 20 in spec, 37 excluded`); the new gate is green in default mode after the assignment and red in `--contract` mode before implementation by design (the flat file and spec are still present and the folder is missing)
- **Abandoned:** the first planning pass paired rows 83-84 in this folder; the coordinator's 2026-12-16 correction split row 84 into the sibling spec because row 83 is above the solo benchmark
- **Walked:** not walked by the planner - the implementer may note a visual check of the canvas story in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
