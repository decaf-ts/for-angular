# Entry points group 1: math, charts (curve-editor), storyboard

**Approved**: 2026-11-11 - user: "aprovo"

## Problem

The upstream secondary entry points `@decaf-ts/for-angular/math`, `/charts` (curve-editor part) and `/storyboard` currently hold the upstream copies (`MathInputComponent` `decaf-math-input`, `CurveEditorComponent` `decaf-curve-editor`, `StoryboardTutorialComponent`), while our themed, `@Dynamic`, `ngx-decaf-*`/`Dcf*` versions live in the root lib (`src/lib/components/form-elements/math-input`, `src/lib/components/graphs/curve-editor`, `src/lib/utils/storyboard-tutorial`). The package layout therefore differs from upstream: consumers get these components from the root instead of the entry point, and the two upstream copies are dead duplicates that never run (their specs are excluded from `ng test`). Our storyboard also lacks the upstream bubble accessibility (focus, Tab trap, Escape abort, focus restore).

When this ships, a consumer imports our components from `@decaf-ts/for-angular/math`, `/charts` and `/storyboard` exactly where upstream publishes them, the root package no longer exports them, and the storyboard bubble is keyboard-accessible like upstream.

## Shape

Reuses our existing components, themes, specs, READMEs and stories unchanged in behaviour (move, rename nothing); the contract rules run in the moved components and are proven by their moved Vitest specs.

1. `math-input` (exists) moves from the root lib to the `math` entry (exists) - imports repointed to `@decaf-ts/for-angular`
2. `curve-editor` (exists) moves from the root lib to the `charts` entry (exists)
3. `storyboard-tutorial` (exists) moves from the root lib to the `storyboard` entry (exists); bubble a11y and the upstream sync `sessionStorage` service ported into it
4. `root barrels` (exists) stop exporting the three; each entry `public-api` (exists) exports ours
5. `stories` (exists) import from the entry packages; spec exclusions for the three are removed

```mermaid
flowchart LR
  A[math-input, curve-editor, storyboard-tutorial] -->|1-3 move| B[math, charts, storyboard entries]
  B -->|4 export| C[public-api]
  D[root barrels] -.->|4 drop exports| A
  C -->|5 import| E[stories]
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | upstream names `MathInputComponent`/`decaf-math-input`, `CurveEditorComponent`/`decaf-curve-editor`, `StoryboardTutorialComponent` disappear; ours (`DcfMathInputComponent`, `DcfCurveEditorComponent`, `DcfStoryboardTutorialComponent`, `ngx-decaf-*`) are the only ones, no aliases |
| stored data | nothing to migrate; i18n catalog keys stay in the root catalog |
| readers | stories (`math-input`, `curve-editor`, `storyboard-tutorial`), root barrels, `src/charts/public-api.ts`; no other `src/` consumer (verified by grep) |

Data: none - no stored entity is touched.

## Surface

None - nothing consumed outside beyond the package exports named in criteria 1, 5 and 9

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| Removing the three components from the root export | `import { DcfMathInputComponent } from '@decaf-ts/for-angular/math'` | keep a root re-export: rejected, upstream layout parity is the goal and the root would depend on its own entries (cycle) |
| Entry files import the root lib by package path | `from '@decaf-ts/for-angular'` (as upstream storyboard does) | relative `../../../lib/...`: rejected, ng-packagr secondary entries must not reach into the primary by relative path |

- Nothing else in this change is hard to reverse

## Criteria

### S1: math (P1)

Our math-input lives in the math entry point.

**Acceptance Criteria**

1. The system SHALL export `DcfMathInputComponent` (selector `ngx-decaf-math-input`) from `src/math/public-api.ts`, and SHALL NOT contain `MathInputComponent` or selector `decaf-math-input` anywhere under `src/`.
2. The system SHALL NOT export math-input from the root lib (`src/lib/components/index.ts`), and `src/lib/components/form-elements/math-input` SHALL NOT exist.
3. WHEN the math-input spec (our 12 tests, moved) runs under `ng test app` THEN all SHALL pass, and `src/math/**/*.spec.ts` SHALL NOT be excluded in `angular.json` or `tsconfig.spec.json`.
4. The moved component SHALL keep its `theme.ts`, `README.md` and the same public inputs/outputs as before the move (`value`, `placeholder`, `disabled`, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`).

### S2: charts / curve-editor (P1)

**Acceptance Criteria**

5. The system SHALL export `DcfCurveEditorComponent` (selector `ngx-decaf-curve-editor`), `curve-interpolation` and `theme` from `src/charts/public-api.ts`, and SHALL NOT contain `CurveEditorComponent` (upstream) or selector `decaf-curve-editor` under `src/`.
6. The system SHALL NOT export curve-editor from the root, and `src/lib/components/graphs` SHALL NOT exist.
7. WHEN the curve-editor and curve-interpolation specs (ours, moved) run THEN all SHALL pass, and the charts spec exclusion SHALL narrow to `src/charts/components/charts/**/*.spec.ts` (the upstream Jest chart specs stay excluded).
8. The moved component SHALL keep the same public inputs/outputs (`points`, `formula`, `interpolation`, `xRange`, `yRange`, `lockEndpoints`, `height`, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `pointAdded`, `pointRemoved`, `pointMoved`, `curveChanged`, `formulaChanged`).

### S3: storyboard (P1)

**Acceptance Criteria**

9. The system SHALL export from `src/storyboard/public-api.ts` the types, focus, message, completion, engine, service, `DcfStoryboardTutorialComponent` and the theme (including `TUTORIAL_ACTIVE_CLASS`, `TUTORIAL_FADE_CLASS`, `TUTORIAL_FADE_TARGET_CLASS`, `TUTORIAL_HIGHLIGHT_CLASS`, `TUTORIAL_HIGHLIGHT_TARGET_CLASS`, `TUTORIAL_BUBBLE_CLASS`), and `src/lib/utils/storyboard-tutorial` SHALL NOT exist nor be exported from `src/lib/utils/index.ts`.
10. WHEN a tutorial step shows its message bubble THEN the bubble SHALL have `tabIndex` -1 and receive focus.
11. WHEN Tab is pressed on the last focusable button of the bubble THEN focus SHALL go to the first; WHEN Shift+Tab on the first THEN to the last; WHEN focus is outside the bubble THEN Tab SHALL move it to the first button.
12. WHEN Escape is pressed inside the bubble THEN the tutorial SHALL abort (`finished` emits `aborted`).
13. WHEN the tutorial ends (finish, abort or destroy) THEN focus SHALL return to the element focused before the first step, if still connected.
14. The storyboard service SHALL persist through `globalThis.sessionStorage` in plain text, synchronously, exactly as the upstream service (`bind` and `clearPersisted` return no `Promise`), SHALL NOT import `NgxStorage`, and WHEN `sessionStorage` is unavailable or throws THEN it SHALL run in memory without error.
15. WHEN the storyboard specs run (ours moved, plus the upstream test "focuses the bubble, traps tab, aborts on escape and restores prior focus" converted to Vitest) THEN all SHALL pass, and `src/storyboard/**/*.spec.ts` SHALL NOT be excluded.

### S4: package and docs (P1)

**Acceptance Criteria**

16. WHEN `npm run build:lib` runs THEN it SHALL succeed and `dist/lib` SHALL expose `./math`, `./charts`, `./storyboard` with the three components, and the root `fesm2022` SHALL NOT contain them.
17. WHEN `npm run storybook:build` runs THEN it SHALL succeed with the three stories importing from `@decaf-ts/for-angular/<entry>`.
18. WHEN `npm test` runs (full `ng test app`) THEN it SHALL pass with no new failure versus HEAD.
19. The component READMEs SHALL move with their folders and `decaf-angular-component` skill / `instructions.md` references to the old paths SHALL be updated.

## Out of scope

| Excluded | Why |
| --- | --- |
| two async-persistence race tests of the old `NgxStorage` service (`does not replace a manually started run when an old snapshot read completes`, `captures snapshot context before an earlier backend write finishes`) | the race no longer exists with the synchronous upstream service; dropped on purpose |
| cron-builder / cron-selector | owner: last, needs review first |
| converting other upstream Jest specs | candidate B, separate step |
| upstream stories for other entries | candidate C |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Storyboard bubble a11y | port upstream behaviour | owner chose "Portar agora" | y |
| Storyboard persistence | upstream `sessionStorage`, sync, no encryption; the `NgxStorage` variant is dropped now and can return later if needed | owner: encryption is too much for this component | y |
| Storyboard theme constants exported | export theme from entry | owner chose "Exportar" | y |
| Upstream tests we lack | converted to Vitest if they test behaviour we have | merge direction in instructions.md | n |
| Entry files import root via `@decaf-ts/for-angular` | package path | matches upstream storyboard | n |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - the product matches the source

## Sources

- instructions.md Decision "Upstream merge (2026-11-11...)" - binding - merge direction
- upstream for-angular src/storyboard, src/math, src/charts - binding - contract reference
