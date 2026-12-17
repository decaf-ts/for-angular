# Entry component contract port — primitives slice: stack and surface checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/primitive-stack.component.spec.ts' --include='**/primitive-surface.component.spec.ts' --include='**/primitive-model.component.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-primitive-stack-surface/check-primitive-stack-surface-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-primitive-stack-surface/check-primitive-stack-surface-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-primitive-stack-surface/plan.md`

13 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - stack contract

**C1** - The stack lives at `src/primitives/primitive-stack/` with its six artifacts, the flat `src/primitives/primitive-stack.component.ts` is gone, and the entry barrel exports `PrimitiveStackComponent` from `./primitive-stack/primitive-stack.component` (AC 1)
Proof: run contract | check-primitive-stack-surface-contract: rows 97-98 assigned to this spec, contract green

**C2** - `theme.ts` exports `IPrimitiveStackTheme` and `primitiveStackTheme` (`as const satisfies`) with exactly the slot `root`, whose class string carries `dcf-primitive-stack`, `flex` and `min-w-0` (AC 2)
Proof: run contract | check-primitive-stack-surface-contract: rows 97-98 assigned to this spec, contract green

**C3** - The stack keeps its selector, `OnPush`, `@Dynamic()`, `templateUrl`/`styleUrl` and the signal inputs `direction` (`'column'`), `gap` (`'0.375rem'`), `align` (`'stretch'`), `justify` (`'flex-start'`) and `wrap` (`false`), implements `IDecafComponent` with `className`/`elementClass`/`uid`/`locale`/`refreshing`/`enableDarkMode`, renders `elementClass` on the flex element, keeps the five layout style bindings, and applies the media-service dark class (AC 3)
Proof: run contract | check-primitive-stack-surface-contract: rows 97-98 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/primitives/primitive-stack/primitive-stack.component.spec.ts

**C4** - The stack `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero functional colour literals, zero `color-mix`, no inline template/styles, no host class metadata and no relative `src/lib` import, and the `.scss` carries only the `:host` display rule (AC 4)
Proof: run contract | check-primitive-stack-surface-contract: rows 97-98 assigned to this spec, contract green

**C5** - The stack spec proves the `root` slot through the rendered DOM with `expectSlotRendered` reading `primitiveStackTheme`, the five defaults, each input reaching the flex element (`direction` both values, `gap`, `align-items`, `justify-content`, `wrap` both values), the `IDecafComponent` members plus `className` merged into the root, and the dark-palette toggle; the README carries What it is, Consumer API, Gotchas and Spec with the scoped include glob (AC 5)
Proof: run unit-lib | ✓ for-angular-app src/primitives/primitive-stack/primitive-stack.component.spec.ts
Proof: run contract | check-primitive-stack-surface-contract: rows 97-98 assigned to this spec, contract green

### S2 - surface contract, model preservation and gates

**C6** - The surface lives at `src/primitives/primitive-surface/` with its six artifacts, the flat `src/primitives/primitive-surface.component.ts` is gone, and the entry barrel exports `PrimitiveSurfaceComponent` from `./primitive-surface/primitive-surface.component` (AC 6)
Proof: run contract | check-primitive-stack-surface-contract: rows 97-98 assigned to this spec, contract green

**C7** - `theme.ts` exports `IPrimitiveSurfaceTheme` and `primitiveSurfaceTheme` (`as const satisfies`) with exactly the slots `root`, `tone`, `header`, `title` and `subtitle`; `tone` is `Readonly<Record<PrimitiveTone, string>>` covering all six tones; the slot strings keep the `dcf-primitive-surface`, `__header`, `__title` and `__subtitle` hooks (AC 7)
Proof: run contract | check-primitive-stack-surface-contract: rows 97-98 assigned to this spec, contract green

**C8** - The surface keeps its selector, `OnPush`, `@Dynamic()`, `templateUrl`/`styleUrl`, the optional signals `title`/`subtitle` and the `tone` signal defaulting to `'neutral'`; the template keeps `data-tone`, the header gate on `title() || subtitle()` and both text gates; it implements `IDecafComponent`, renders `elementClass` on the surface element and applies the media-service dark toggle (AC 8)
Proof: run contract | check-primitive-stack-surface-contract: rows 97-98 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/primitives/primitive-surface/primitive-surface.component.spec.ts

**C9** - The surface spec proves all five slots and all six tones through the rendered DOM with `expectSlotRendered` reading `primitiveSurfaceTheme`, the header absent with both texts empty, title-only and subtitle-only states, the default `tone`, the `IDecafComponent` members and the dark-palette toggle; the README carries What it is, Consumer API, Gotchas and Spec with the scoped include glob (AC 9)
Proof: run unit-lib | ✓ for-angular-app src/primitives/primitive-surface/primitive-surface.component.spec.ts
Proof: run contract | check-primitive-stack-surface-contract: rows 97-98 assigned to this spec, contract green

**C10** - `PrimitiveModelComponent` changes only its two import lines against `abba34bc` (`./../primitive-stack/primitive-stack.component`, `./../primitive-surface/primitive-surface.component`), its template, members and spec are byte-identical to that commit, and the model spec stays green with its 11 tests (AC 10)
Proof: run unit-lib | ✓ for-angular-app src/primitives/primitive-model/primitive-model.component.spec.ts
Proof: run contract | check-primitive-stack-surface-contract: rows 97-98 assigned to this spec, contract green

**C11** - The story is byte-identical to `abba34bc` and still resolves both components through `Surface and stack` and `Dark mode` under `src/stories/primitives/`; `types.ts`, `field-projection.ts` and `primitive-text.component.ts` are byte-identical to the base (AC 11)
Proof: run contract | check-primitive-stack-surface-contract: rows 97-98 assigned to this spec, contract green

**C12** - Roadmap rows 97 and 98 read `in spec entry-component-contract-port-primitive-stack-surface` in `roadmap.md` and `evidence/inventory.tsv` with rows 96 and 99 outside, and the roadmap and contract gates exit 0 in both modes at HEAD (AC 12)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract-state | check-primitive-stack-surface-contract: rows 97-98 assigned to this spec
Proof: run contract | check-primitive-stack-surface-contract: rows 97-98 assigned to this spec, contract green

**C13** - The single scoped run passes the stack, surface and model specs, lint passes and both TypeScript gates pass; no app run, `storybook:build` or `build:lib` is required and no screenshot is produced (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/primitives/primitive-stack/primitive-stack.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/primitives/primitive-surface/primitive-surface.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/primitives/primitive-model/primitive-model.component.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | TypeScript: No errors found
Proof: run lib-types | TypeScript: No errors found

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| stack theme slots (1) | `root` C2/C5 | - |
| stack contract artifacts (6) | `.ts` C1 · `.html` C1 · `.scss` C1 · `theme.ts` C1/C2 · spec C1/C5 · README C1/C5 | - |
| stack public API (12) | selector C3 · `direction` C3/C5 · `gap` C3/C5 · `align` C3/C5 · `justify` C3/C5 · `wrap` C3/C5 · `className` C3/C5 · `elementClass` C3/C5 · `uid` C3/C5 · `locale` C3/C5 · `refreshing` C3/C5 · `enableDarkMode` C3/C5 | - |
| stack layout bindings (5) | `flex-direction` C3/C5 · `gap` C3/C5 · `align-items` C3/C5 · `justify-content` C3/C5 · `flex-wrap` C3/C5 | - |
| surface contract artifacts (6) | `.ts` C6 · `.html` C6 · `.scss` C6 · `theme.ts` C6/C7 · spec C6/C9 · README C6/C9 | - |
| surface theme slots (5) | `root` C7/C9 · `tone` C7/C9 · `header` C7/C9 · `title` C7/C9 · `subtitle` C7/C9 | - |
| surface tone map keys (6) | `neutral` C7/C9 · `accent` C7/C9 · `success` C7/C9 · `warning` C7/C9 · `danger` C7/C9 · `muted` C7/C9 | - |
| surface public API (10) | selector C8 · `title` C8/C9 · `subtitle` C8/C9 · `tone` C8/C9 · `className` C8/C9 · `elementClass` C8/C9 · `uid` C8/C9 · `locale` C8/C9 · `refreshing` C8/C9 · `enableDarkMode` C8/C9 | - |
| model preservation (3) | imports-only diff C10 · component body and spec byte-identical C10 · 11 model tests green C10/C13 | - |
| story (3) | `src/stories/primitives/` location C11 · `Surface and stack` entry C11 · `Dark mode` entry C11 | - |
| untouched files (4) | `types.ts` C11 · `field-projection.ts` C11 · `primitive-text.component.ts` C11 · entry README C11 | - |
| shared roadmap state (5) | `roadmap.md` row 97 C12 · `roadmap.md` row 98 C12 · `inventory.tsv` row 97 C12 · `inventory.tsv` row 98 C12 · rows 96/99 outside C12 | - |
| gates (8) | unit-lib C13 · lint C13 · spec typecheck C13 · lib typecheck C13 · contract C12 · contract-state C12 · roadmap C12 · image-absence C12 | - |

- Claims naming a selector, a slot, a tone or a path: C2, C3, C4, C5, C7, C8, C9, C10, C11 - each has a contract-gate or unit proof that fails if the name or path is lost

## Swept

- validation: n/a - both components render caller-supplied strings and classes; neither accepts or validates user input
- failure modes: existing - no fetch, request or async path exists in either component; the stack's free CSS values fall back to the browser's own defaults exactly as today
- idempotency: n/a - rendering is pure; no write, request or retry in this change
- authorization: n/a - no route, API call or permission check in either component
- concurrency: n/a - no asynchronous path is touched; the only effect reads the media signal and toggles a class
- data lifecycle: n/a - no stored state, projection or cache in either component; the projection belongs to the untouched model
- dependency failure: n/a - `NgxMediaService` is the only injected dependency, and its dark-toggle path is proven in both specs
- state transitions: C5/C9 - the dark toggle asserted in both directions, and the surface header gate asserted in its empty, title-only and subtitle-only states
- observability: n/a - no logging, metric or trace in this change

## Handoff

- **Base commit:** `abba34bc` (branch `newForAngularMigrations`, 2026-12-17)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-17 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: model pin green (1 file, 11 tests); lint green; both typechecks green; roadmap gate green (173 rows, 8 in spec across four lanes); the new contract gate is green in default mode with rows 97/98 already assigned and red in `--contract` mode before implementation by design. The shared `roadmap.md` and `evidence/inventory.tsv` are dirty in the planning tree from the sibling lanes; this spec never edits them.
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a Storybook check of the primitives story in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
