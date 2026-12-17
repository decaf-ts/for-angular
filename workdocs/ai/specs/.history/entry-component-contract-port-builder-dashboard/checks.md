# Entry component contract port — builders slice: dashboard checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/builder-dashboard.component.spec.ts'`
Run unit-app: `npm run test:app`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-builder-dashboard/check-builder-dashboard-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-builder-dashboard/check-builder-dashboard-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-builder-dashboard/plan.md`

11 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - theme module contract

**C1** - The dashboard theme lives at `src/builders/dashboard/theme.ts` (module `builders/dashboard/theme`), the old `builder-dashboard.theme.ts` is gone, the component/spec/`public-api.ts`/`.scss` reference the new module, and the entry re-exports the theme from `./dashboard/theme` (AC 1)
Proof: run contract | check-builder-dashboard-contract: row 15 assigned to this spec, contract green

**C2** - `theme.ts` exports `IBuilderDashboardTheme`, `builderDashboardTheme` (`as const satisfies`), the five union types and the five constants, and declares exactly the 33 slots with `paletteDrag` present and `confirmOverlay` absent (AC 2)
Proof: run contract | check-builder-dashboard-contract: row 15 assigned to this spec, contract green

**C3** - The component keeps its selector, `templateUrl`/`styleUrl`, `@Dynamic()`, `OnPush`, the `DcfFormDirective` base, `elementClass` and every listed public member, and the template binds the palette drag hook through `theme.paletteDrag` with the literal only in `theme.ts` (AC 3)
Proof: run contract | check-builder-dashboard-contract: row 15 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/builders/dashboard/builder-dashboard.component.spec.ts

**C4** - Every declared slot is rendered from a template or class reference, and `confirmOverlay` is absent because nothing renders it (AC 4)
Proof: run contract | check-builder-dashboard-contract: row 15 assigned to this spec, contract green

**C5** - The component `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero functional colour literals, zero `color-mix` literals and no relative `src/lib` import (AC 5)
Proof: run contract | check-builder-dashboard-contract: row 15 assigned to this spec, contract green

### S2 - proof, documentation and gates

**C6** - The spec asserts all 33 slots through the rendered DOM with `expectSlotRendered` from `builderDashboardTheme`, reaching the edit canvas, the open settings panel, a placed palette entry, the empty palette (stubbed catalog), the `view` surface and the DELETE operation (AC 6)
Proof: run unit-lib | ✓ for-angular-app src/builders/dashboard/builder-dashboard.component.spec.ts
Proof: run contract | check-builder-dashboard-contract: row 15 assigned to this spec, contract green

**C7** - The spec walks the five edit-button anchors, the three gap presets and the three density presets through the component (engine margin, engine cell height, anchor classes), and an invalid `buttonEditPosition` falls back to `bottom-right` (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/builders/dashboard/builder-dashboard.component.spec.ts
Proof: run contract | check-builder-dashboard-contract: row 15 assigned to this spec, contract green

**C8** - The 29 existing behaviour tests (C1-C29) still pass without a weakened assertion (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/builders/dashboard/builder-dashboard.component.spec.ts

**C9** - The README keeps its What it is, Consumer API, behavior contracts, persistence shape, editing-vs-read, Gotchas and Testing sections, its Testing section names the scoped Vitest include for this component spec, and the `.scss` header names `theme.ts` (AC 9)
Proof: run contract | check-builder-dashboard-contract: row 15 assigned to this spec, contract green
Proof: walk - open `src/builders/dashboard/README.md` and `src/builders/dashboard/builder-dashboard.component.scss` and read each named section and header line

**C10** - Shared roadmap row 15 reads `in spec entry-component-contract-port-builder-dashboard` in `roadmap.md` and `evidence/inventory.tsv`, rows 14 and 16 stay outside, and the roadmap and contract gates exit 0 in both modes at HEAD (AC 10)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract-state | check-builder-dashboard-contract: row 15 assigned to this spec
Proof: run contract | check-builder-dashboard-contract: row 15 assigned to this spec, contract green

**C11** - The scoped unit run passes the component spec, the app run passes (including the builder model, providers and routes specs), lint passes and both TypeScript gates pass (AC 11)
Proof: run unit-lib | ✓ for-angular-app src/builders/dashboard/builder-dashboard.component.spec.ts
Proof: run unit-app | ✓ for-angular-app src/app/models/ngx-providers.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | exit 0, no diagnostics printed
Proof: run lib-types | exit 0, no diagnostics printed

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| theme slots (33) | all 33 slots, table-driven over all 33, C6; render source C4 | - |
| contract artifacts (6) | `.ts` C3 · `.html` C3 · `.scss` C9 · `theme.ts` C2 · README C9 · spec C6 | - |
| union-keyed map keys: edit-button positions (5) | `top-left` C7 · `top-center` C7 · `top-right` C7 · `bottom-left` C7 · `bottom-right` C7 | - |
| union-keyed map keys: gap presets (3) | `small` C7 · `medium` C7 · `large` C7 | - |
| union-keyed map keys: density presets (3) | `compact` C7 · `default` C7 · `large` C7 | - |
| theme exports: union types (5) | `DashboardGap` C2 · `DashboardDensity` C2 · `DashboardLayout` C2 · `BuilderDashboardMode` C2 · `BuilderDashboardEditButtonPosition` C2 | - |
| theme exports: constants (5) | `BUILDER_DASHBOARD_EDIT_BUTTON_POSITIONS` C2 · `DASHBOARD_GAP_MARGINS` C2 · `DASHBOARD_CELL_HEIGHTS` C2 · `PALETTE_DRAG_CLASS` C2 · `PALETTE_DRAG_SELECTOR` C2 | - |
| public API (14) | selector C3 · cols C3 · rows C3 · density C3 · layout C3 · showGrid C3 · allowDuplicates C3 · mode C3 · buttonEditPosition C3 · document C3 · saveEvent C3 · deletedEvent C3 · gap C3 · elementClass C3 | - |
| existing behaviour tests (29) | 29 tests, table-driven over all 29, C8 | - |
| importers (3) | public-api C1 · component C1 · spec C1 | - |
| demo app consumers (3) | `BuilderDashboardModel` C11 · `ngx-providers.spec` C11 · `AppRoutes` C11 | - |
| story (2) | `src/stories/builders` location C10 · `Dark mode` entry C10 | - |
| documentation (2) | README C9 · `.scss` header C9 | - |
| palette literals (4) | off-palette hex C5 · functional colour C5 · `color-mix` C5 · relative `src/lib` import C5 | - |
| shared roadmap state (3) | `roadmap.md` row 15 C10 · `inventory.tsv` row 15 C10 · rows 14/16 out of scope C10 | - |
| gates (8) | unit-lib C11 · unit-app C11 · lint C11 · spec typecheck C11 · lib typecheck C11 · contract C10 · contract-state C10 · roadmap C10 | - |

- Claims naming a selector, a slot, a constant or a path: C2, C3, C4, C6, C7 - each has a contract-gate or unit proof that fails if the name or path is lost

## Swept

- validation: n/a - the dashboard validates no user input; it composes registered widgets from the catalog
- failure modes: existing - the unchanged behaviour tests cover the unresolvable palette drop, the duplicate rejection toast, the unregistered-tag restore skip and the stale-engine teardown (C8)
- idempotency: n/a - the change issues no write; save emits a document the consumer persists
- authorization: n/a - no route or API call in this change; the component renders what the page passes
- concurrency: n/a - no async path is touched; the GridStack callbacks and effects stay as delivered
- data lifecycle: existing - restore, save and duplicate tests keep the saved document, drop unregistered tags and reapply the geometry (C8)
- dependency failure: existing - the duplicate toast stays fire-and-forget and swallows a failed creation (C8)
- state transitions: C6 - the edit, settings, view and DELETE fixtures enter each state before asserting its slots; no transition is added
- observability: n/a - no logging, metric or trace in this change

## Handoff

- **Base commit:** `eadbf97c54600d5c4243000e17d45b72ab2cb050` (branch `newForAngularMigrations`, 2026-12-16; clean checkout, no sibling slice in flight)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib run green (1 file, 29 tests); app run green (75 files, 439 tests); lint green; both typechecks green; roadmap gate green (173 rows, 1 in spec); the new contract gate is green in default mode after the row 15 assignment and red in `--contract` mode before implementation by design
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of the dashboard story in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
