# Entry component contract port — primitive text and storyboard tutorial checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lane: `npm run test:fast -- --include='**/primitive-text.component.spec.ts' --include='**/primitive-model.component.spec.ts' --include='**/storyboard-tutorial.component.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-primitive-text-storyboard/check-primitive-text-storyboard-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-primitive-text-storyboard/check-primitive-text-storyboard-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Run storybook: `npm run storybook:build`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-primitive-text-storyboard/plan.md`

13 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - primitive text contract and consumer preservation

**C1** - The text primitive lives at `src/primitives/primitive-text/` with its six artifacts, the flat `src/primitives/primitive-text.component.ts` is gone, and `src/primitives/public-api.ts` exports `PrimitiveTextComponent` from `./primitive-text/primitive-text.component` (AC 1)
Proof: run contract | check-primitive-text-storyboard-contract: rows 99,137 assigned to this spec, contract green

**C2** - `theme.ts` exports `IPrimitiveTextTheme` and `primitiveTextTheme` (`as const satisfies`) with exactly the slots `root`, `label`, `value`, `strong` and `tone`; `tone` is `Readonly<Record<PrimitiveTone, string>>` covering all six tones; the slot strings keep the `dcf-primitive-text`, `__label`, `__value` and `__value--strong` hooks, and `PrimitiveTextVariant` is exported (AC 2)
Proof: run contract | check-primitive-text-storyboard-contract: rows 99,137 assigned to this spec, contract green

**C3** - The component keeps the selector `ngx-decaf-primitive-text`, `OnPush`, `templateUrl`/`styleUrl`, `@Dynamic()` and the signal inputs `label?`, `value` (`''`), `tone` (`'neutral'`) and `variant` (`'text'`); it implements `IDecafComponent` with the six members, renders `elementClass` on the root, keeps `data-tone`, the label gate, the `code` branch and the `strong` class branch, and applies the media-service dark class (AC 3)
Proof: run contract | check-primitive-text-storyboard-contract: rows 99,137 assigned to this spec, contract green
Proof: run unit-lane | ✓ for-angular-app src/primitives/primitive-text/primitive-text.component.spec.ts

**C4** - The text `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero functional colour literals, zero `color-mix`, no inline template/styles, no host class metadata and no relative `src/lib` import, and the `.scss` carries only the `:host` display rule (AC 4)
Proof: run contract | check-primitive-text-storyboard-contract: rows 99,137 assigned to this spec, contract green

**C5** - The text spec proves the four text slots through the rendered DOM with `expectSlotRendered` reading `primitiveTextTheme`, the four defaults, the label gate in its three states, the `code` and `strong` variants, every tone through `data-tone` plus the five filled tone classes, the `IDecafComponent` members plus `className` merged into the root, and the dark toggle; the README carries What it is, Consumer API, Gotchas and Spec with the scoped include glob (AC 5)
Proof: run unit-lane | ✓ for-angular-app src/primitives/primitive-text/primitive-text.component.spec.ts
Proof: run contract | check-primitive-text-storyboard-contract: rows 99,137 assigned to this spec, contract green

**C6** - `PrimitiveModelComponent` changes only its text-primitive import line against `89c017af`, its template, members and spec are byte-identical to that commit, and its 11 tests stay green; the primitives story, `types.ts`, `field-projection.ts` and the entry README are byte-identical to the base (AC 6)
Proof: run unit-lane | ✓ for-angular-app src/primitives/primitive-model/primitive-model.component.spec.ts
Proof: run contract | check-primitive-text-storyboard-contract: rows 99,137 assigned to this spec, contract green

### S2 - storyboard palette, dark story and shared gates

**C7** - The storyboard tutorial stylesheet carries none of `#111827`, `#030712` or `#f3f4f6`, keeps every `--color-gray-*` token, keeps `#5b2ecc` only inside the `var(--dcf-color-primary, #5b2ecc)` fallback, introduces no other colour value and changes no rule or `color-mix` expression otherwise (AC 7)
Proof: run contract | check-primitive-text-storyboard-contract: rows 99,137 assigned to this spec, contract green

**C8** - The storyboard story gains the closing `DarkMode` export (alias `Dark mode`) with `enterDarkMode()` and `darkModeTemplate(..., { frame: false })` around a running placement scenario, the meta imports `DcfThemeToggleButtonComponent`, the docs matrix gains its row, and the 18 existing story exports keep their names and args (AC 8)
Proof: run contract | check-primitive-text-storyboard-contract: rows 99,137 assigned to this spec, contract green

**C9** - The storyboard component `.ts`, its six helper modules and its five specs are byte-identical to `89c017af`, and the folder README names the dark story and records the palette rule in Gotchas (AC 9)
Proof: run unit-lane | ✓ for-angular-app src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.spec.ts
Proof: run contract | check-primitive-text-storyboard-contract: rows 99,137 assigned to this spec, contract green

**C10** - Roadmap rows 99 and 137 read `in spec entry-component-contract-port-primitive-text-storyboard` in `roadmap.md` and `evidence/inventory.tsv`, rows 98 and 138 stay outside the spec, and the contract gate default mode exits 0 at HEAD (AC 10)
Proof: run contract-state | check-primitive-text-storyboard-contract: rows 99,137 assigned to this spec

**C11** - The contract gate `--contract` mode exits 0 at HEAD, proving the text contract, the consumer preservation, the storyboard palette and the dark story, and failing on any image under the spec folder (AC 10)
Proof: run contract | check-primitive-text-storyboard-contract: rows 99,137 assigned to this spec, contract green

**C12** - The single scoped run passes the text, model and storyboard tutorial specs, and lint, the spec typecheck and the lib typecheck exit 0 (AC 11)
Proof: run unit-lane | ✓ for-angular-app src/primitives/primitive-text/primitive-text.component.spec.ts
Proof: run unit-lane | ✓ for-angular-app src/primitives/primitive-model/primitive-model.component.spec.ts
Proof: run unit-lane | ✓ for-angular-app src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0

**C13** - `npm run storybook:build` exits 0 with the new dark story, and the parent roadmap gate exits 0 with 173 rows; no screenshot is produced, stored or indexed (AC 12)
Proof: run storybook | Storybook build completed successfully
Proof: run roadmap | check-roadmap: 173 rows

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| text contract artifacts (6) | `.ts` C1 · `.html` C1 · `.scss` C1 · `theme.ts` C1/C2 · spec C1/C5 · README C1/C5 | - |
| text theme slots (5) | `root` C2/C5 · `label` C2/C5 · `value` C2/C5 · `strong` C2/C5 · `tone` C2/C5 | - |
| text tone keys (6) | `neutral` C2/C5 · `accent` C2/C5 · `success` C2/C5 · `warning` C2/C5 · `danger` C2/C5 · `muted` C2/C5 | - |
| text public API (11) | selector C3 · `label` C3/C5 · `value` C3/C5 · `tone` C3/C5 · `variant` C3/C5 · `className` C3/C5 · `elementClass` C3/C5 · `uid` C3/C5 · `locale` C3/C5 · `refreshing` C3/C5 · `enableDarkMode` C3/C5 | - |
| text rendered states (4) | label absent C5 · label present C5 · `code` variant C5 · `strong` variant C5 | - |
| model preservation (3) | imports-only diff C6 · template and spec byte-identical C6 · 11 model tests green C6/C12 | - |
| untouched primitives files (4) | primitives story C6 · `types.ts` C6 · `field-projection.ts` C6 · entry README C6 | - |
| storyboard palette hexes (4) | `#111827` removed C7 · `#030712` removed C7 · `#f3f4f6` removed C7 · `#5b2ecc` token fallback kept C7 | - |
| storyboard story addition (5) | `DarkMode` export C8 · `enterDarkMode` C8 · `darkModeTemplate` full-bleed C8 · placement scenario running C8 · theme-toggle import C8 | - |
| storyboard story matrix (1) | `DarkMode` row C8 | - |
| storyboard existing stories (18) | `Placements` C8 · `TimeoutCompletion` C8 · `ClickAction` C8 · `InputAction` C8 · `KeysAction` C8 · `DragAction` C8 · `MinTimeFloor` C8 · `CombinedCompletion` C8 · `AutoStart` C8 · `ManualStart` C8 · `PersistEnabled` C8 · `PersistDisabled` C8 · `CustomFocusStrategy` C8 · `CustomMessageStrategy` C8 · `CustomLabels` C8 · `OutputsLifecycle` C8 · `ComplexWalkthrough` C8 · `AbortFlow` C8 | - |
| storyboard untouched modules (12) | component `.ts` C9 · service C9 · engine C9 · completion C9 · focus C9 · message C9 · types C9 · component spec C9 · engine spec C9 · completion spec C9 · focus spec C9 · message spec C9 | - |
| storyboard README (2) | Specs and story dark entry C9 · Gotchas palette rule C9 | - |
| shared roadmap state (4) | roadmap row 99 C10 · roadmap row 137 C10 · inventory row 99 C10 · inventory row 137 C10 | - |
| neighbours outside (2) | roadmap row 98 C10 · roadmap row 138 C10 | - |
| gates (9) | unit-lane C12 · lint C12 · spec-types C12 · lib-types C12 · contract C11 · contract-state C10 · roadmap C13 · storybook C13 · image-absence C11 | - |

- Claims naming a selector, slot, tone, hook, path or story export: C2, C3, C5, C6, C7, C8, C9 - each has a contract-gate or unit proof that fails if the name is lost

## Swept

- validation: n/a - both components render caller-supplied strings and scenarios; neither accepts or validates user input
- failure modes: existing - the text primitive is pure rendering; the storyboard overlay/teardown and its failure paths are untouched, and only its stylesheet fallbacks and story change
- idempotency: n/a - no write, request or retry in this change
- authorization: n/a - no route, API call or permission check in either component
- concurrency: n/a - no asynchronous path is touched; the story's tutorial run uses the existing service lifecycle
- data lifecycle: n/a - no stored shape changes; the tutorial's sessionStorage snapshot stays byte-identical
- dependency failure: n/a - `NgxMediaService` is the only injected dependency, and its dark-toggle path is proven in the text spec while the storyboard wiring is untouched
- state transitions: C5/C8 - the text label gate and the `code`/`strong` variants asserted; the dark story enters in dark and carries the in-canvas toggle
- observability: n/a - no logging, metric or trace in this change

## Handoff

- **Base commit:** `89c017af` (branch `newForAngularMigrations`, 2026-12-17)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-17 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped run green (2 files, 62 tests: model 11, tutorial 51); lint green; both typechecks green; roadmap gate green (173 rows); the new contract gate default mode green with rows 99/137 already assigned and red in `--contract` mode before implementation by design. The shared `roadmap.md` and `evidence/inventory.tsv` are dirty in the planning tree from the sibling lanes; this spec never edits them.
- **Abandoned:** none
- **Walked:** not walked by the planner - the new dark story is proven by `npm run storybook:build` plus the contract gate; the implementer may note a Storybook dev-server check in `REPORT.md` as prose (no screenshots, POLICY 2026-12-16)
