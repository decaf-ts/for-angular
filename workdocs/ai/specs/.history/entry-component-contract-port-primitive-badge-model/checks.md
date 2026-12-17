# Entry component contract port — primitives slice: badge and model checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/primitive-badge.component.spec.ts' --include='**/primitive-model.component.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-primitive-badge-model/check-primitive-badge-model-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-primitive-badge-model/check-primitive-badge-model-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-primitive-badge-model/plan.md`

12 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - badge contract

**C1** - The badge lives at `src/primitives/primitive-badge/` with its six artifacts, the flat `src/primitives/primitive-badge.component.ts` is gone, and the entry barrel exports `PrimitiveBadgeComponent` from `./primitive-badge/primitive-badge.component` (AC 1)
Proof: run contract | check-primitive-badge-model-contract: rows 95-96 assigned to this spec, contract green

**C2** - `theme.ts` exports `IPrimitiveBadgeTheme` and `primitiveBadgeTheme` (`as const satisfies`), declares exactly the slots `root`, `label`, `tone`, and `tone` covers `neutral`, `accent`, `success`, `warning`, `danger` and `muted` as `Readonly<Record<PrimitiveTone, string>>` (AC 2)
Proof: run contract | check-primitive-badge-model-contract: rows 95-96 assigned to this spec, contract green

**C3** - The badge keeps its selector, `OnPush`, `@Dynamic()`, `templateUrl`/`styleUrl` and the signal inputs `label` (optional), `value` (default `''`) and `tone` (default `neutral`), implements `IDecafComponent` with `className`/`elementClass`/`uid`/`locale`/`refreshing`/`enableDarkMode`, applies the media-service dark class, and renders the label only while it is non-empty (AC 3)
Proof: run contract | check-primitive-badge-model-contract: rows 95-96 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/primitives/primitive-badge/primitive-badge.component.spec.ts

**C4** - Every badge slot and tone entry renders its class tokens on one element, and the badge `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero functional colour literals, zero `color-mix`, no inline template/styles, no host class metadata and no relative `src/lib` import (AC 4)
Proof: run contract | check-primitive-badge-model-contract: rows 95-96 assigned to this spec, contract green

**C5** - The badge spec proves all three slots and all six tones through the rendered DOM with `expectSlotRendered` reading `primitiveBadgeTheme`, plus the label gate, the defaults, the `IDecafComponent` members and the dark-palette toggle; the README carries What it is, Consumer API, Gotchas and Spec sections and names the scoped test command (AC 5)
Proof: run unit-lib | ✓ for-angular-app src/primitives/primitive-badge/primitive-badge.component.spec.ts
Proof: run contract | check-primitive-badge-model-contract: rows 95-96 assigned to this spec, contract green

### S2 - model contract, proof and gates

**C6** - The model lives at `src/primitives/primitive-model/` with its six artifacts, the flat `primitive-model.component.ts` and `primitive-model.component.spec.ts` are gone, and the entry barrel exports `PrimitiveModelComponent` from `./primitive-model/primitive-model.component` (AC 6)
Proof: run contract | check-primitive-badge-model-contract: rows 95-96 assigned to this spec, contract green

**C7** - `theme.ts` exports `IPrimitiveModelTheme` and `primitiveModelTheme` (`as const satisfies`) with exactly the slots `root` and `divider`, and both are bound through the template/class (AC 7)
Proof: run contract | check-primitive-badge-model-contract: rows 95-96 assigned to this spec, contract green

**C8** - The model keeps its selector, `OnPush`, `@Dynamic()`, `templateUrl`/`styleUrl`, the required signal input `model`, the optional signals `title`/`subtitle` and the `tone` signal defaulting to `neutral`; `fields`, `heading` and `emptyLabel` are derived without `ngOnChanges`; it implements `IDecafComponent` and the media-service dark toggle; the template keeps the divider/badge/text switch and the empty-state branch (AC 8)
Proof: run contract | check-primitive-badge-model-contract: rows 95-96 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/primitives/primitive-model/primitive-model.component.spec.ts

**C9** - The model spec keeps the two empty-state tests unweakened and adds the projection order and `order` refinement, the humanized label fallback, the badge/divider/text kinds, the hidden-property drop, the heading precedence (title, `@uimodel` title, humanized class name), the surface passthrough, both theme slots through the DOM with `expectSlotRendered`, the `IDecafComponent` members and the dark-palette toggle (AC 9)
Proof: run unit-lib | ✓ for-angular-app src/primitives/primitive-model/primitive-model.component.spec.ts
Proof: run contract | check-primitive-badge-model-contract: rows 95-96 assigned to this spec, contract green

**C10** - The entry barrel exports the same symbol names from the new paths, the story still resolves both components and keeps its `Dark mode` entry without an edit, and `types.ts`, `field-projection.ts`, `primitive-text.component.ts`, `primitive-stack.component.ts` and `primitive-surface.component.ts` are byte-identical to the base (AC 10)
Proof: run contract | check-primitive-badge-model-contract: rows 95-96 assigned to this spec, contract green

**C11** - Roadmap rows 95 and 96 read `in spec entry-component-contract-port-primitive-badge-model` in `roadmap.md` and `evidence/inventory.tsv` with rows 94 and 97 outside, and the roadmap and contract gates exit 0 in both modes at HEAD (AC 11)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract-state | check-primitive-badge-model-contract: rows 95-96 assigned to this spec
Proof: run contract | check-primitive-badge-model-contract: rows 95-96 assigned to this spec, contract green

**C12** - The single scoped run passes both specs, lint passes and both TypeScript gates pass; no app run, `storybook:build` or `build:lib` is required and no screenshot is produced (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/primitives/primitive-badge/primitive-badge.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/primitives/primitive-model/primitive-model.component.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | exit 0, no diagnostics printed
Proof: run lib-types | exit 0, no diagnostics printed

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| badge theme slots (3) | `root` C2/C5 · `label` C2/C5 · `tone` C2/C5 | - |
| badge tone map keys (6) | `neutral` C2/C5 · `accent` C2/C5 · `success` C2/C5 · `warning` C2/C5 · `danger` C2/C5 · `muted` C2/C5 | - |
| model theme slots (2) | `root` C7/C9 · `divider` C7/C9 | - |
| badge contract artifacts (6) | `.ts` C1 · `.html` C1 · `.scss` C1 · `theme.ts` C1/C2 · spec C1/C5 · README C1/C5 | - |
| model contract artifacts (6) | `.ts` C6 · `.html` C6 · `.scss` C6 · `theme.ts` C6/C7 · spec C6/C9 · README C6/C9 | - |
| badge public API (7) | selector C3 · `label` C3 · `value` C3 · `tone` C3 · `className` C3 · `elementClass` C3 · `enableDarkMode` C3 | - |
| model public API (10) | selector C8 · `model` C8 · `title` C8 · `subtitle` C8 · `tone` C8 · `fields` C8 · `heading` C8 · `emptyLabel` C8 · `elementClass` C8 · `enableDarkMode` C8 | - |
| projection behavior (5) | declaration order C9 · `order` refinement C9 · hidden-property drop C9 · badge/divider/text kinds C9 · empty state C9 | - |
| existing model tests (2) | English fallback C9 · translated label C9 | - |
| story (2) | `src/stories/primitives/` location C10 · `Dark mode` entry C10 | - |
| untouched siblings (5) | `types.ts` C10 · `field-projection.ts` C10 · `primitive-text.component.ts` C10 · `primitive-stack.component.ts` C10 · `primitive-surface.component.ts` C10 | - |
| shared roadmap state (5) | `roadmap.md` row 95 C11 · `roadmap.md` row 96 C11 · `inventory.tsv` row 95 C11 · `inventory.tsv` row 96 C11 · rows 94/97 outside C11 | - |
| gates (8) | unit-lib C12 · lint C12 · spec typecheck C12 · lib typecheck C12 · contract C11 · contract-state C11 · roadmap C11 · image-absence C11 | - |

- Claims naming a selector, a slot, a tone or a path: C2, C3, C4, C5, C7, C8, C9 - each has a contract-gate or unit proof that fails if the name or path is lost

## Swept

- validation: n/a - both components render caller-supplied strings and decoration metadata; neither accepts or validates user input
- failure modes: existing - `projectDecoratedModel` guards every decoration read with `safe(...)` and returns `[]` for an undefined model; the spec proves the empty state, and the projection module stays byte-identical (C10)
- idempotency: n/a - rendering is pure; no write, request or retry in this change
- authorization: n/a - no route, API call or permission check in either component
- concurrency: n/a - no asynchronous path is touched; the only effect reads the media signal and toggles a class
- data lifecycle: existing - the projection derives fields per change from the model instance; no cache or stored state exists to migrate
- dependency failure: n/a - the optional `TranslateService` is the only injected dependency with a fallback, and its absence is already covered by the kept test (C9)
- state transitions: C5/C9 - the dark-palette toggle enters its state in both specs; the badge label gate and the model empty state are asserted in both directions
- observability: n/a - no logging, metric or trace in this change

## Handoff

- **Base commit:** `dee91418f5c6e20bacaaaa587503e409ababd522` (branch `newForAngularMigrations`, 2026-12-16)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib run green (1 file, 2 tests); lint green; both typechecks green; roadmap gate green (173 rows, 8 in spec across four lanes); the new contract gate is green in default mode with rows 95/96 already assigned and red in `--contract` mode before implementation by design. The shared `roadmap.md` and `evidence/inventory.tsv` are dirty in the planning tree from the sibling lanes; this spec never edits them.
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a Storybook check of the primitives story in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
