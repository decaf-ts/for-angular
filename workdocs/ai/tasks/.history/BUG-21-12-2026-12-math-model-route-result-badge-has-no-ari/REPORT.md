# REPORT — BUG-21-12-2026-12 (math model route result badge has no aria-live region)

**Base commit:** 5a08e7365b7491cd2d4341cf37db76ad4c8c21a4

## Playbook: small-fix

Route: bug (open artifact `workdocs/ai/artifacts/BUG-21-12-2026-12-math-model-route-result-badge-has-no-ari.md`
is the source, no duplicate). Cause evident in code, two files (one production file + one test), no
one-way door, cheap narrow test: `small-fix` (planner fixes in this run, reviewer dispatched
after).

## Proof

The cause is evident in the code read; no run was needed before writing the test:

- `src/app/models/MathPageModel.ts:125` — `MathOutputModel.result` badge has no `ariaLive` prop.
- `src/lib/components/badge/badge.component.html:3` binds `[attr.aria-live]="ariaLive()"`;
  unset renders nothing.
- `src/app/models/BarcodePageModel.ts:180` and `src/app/models/CodeEditorPageModel.ts:182` set
  `ariaLive: 'polite'` on their live badges; the math result badge did not. No debounce lives in
  either model or handler — the prop in the model is the whole mechanism, followed verbatim.

## Hypotheses

Not applicable (`small-fix`: one mechanism, no competing hypothesis).

## Decision

Narrowest layer: the `@uielement` props of the `MathOutputModel.result` badge in
`src/app/models/MathPageModel.ts`. The badge component already renders `aria-live` from its
`ariaLive` input, so the route model owns the missing prop. One obvious shape (same as the barcode
and code-editor route models); no proposals subagent needed.

## Files to change

- src/app/models/MathPageModel.ts
- src/app/models/MathPageModel.spec.ts

## Baseline gates

- `npm run test:app` (touched area: full `src/app` suite, 17s): 66 test files passed, 389 tests passed.
- `rtk proxy npm run lint`: `All files pass linting.`
- No `typecheck` package script; the test builder compiles the specs and the app.

## Complexity

Score: 1/10 — one decorator property plus one small model spec; cause evident; no one-way door, no
cross-package change.

## Regression test

required: new `src/app/models/MathPageModel.spec.ts` asserts `ariaLive: 'polite'` on the
`MathOutputModel` result badge (via `NgxRenderingEngine.getDecorators(new MathPageModel(), {})`); it
guards the screen-reader announcement contract that the deleted Playwright a11y test no longer
covers.

## Resolution

Changed `src/app/models/MathPageModel.ts` (`MathOutputModel.result` `@uielement` props): added
`ariaLive: 'polite'`, matching `BarcodePageModel.ts:180` and `CodeEditorPageModel.ts:182`. Layer:
route model decorator props; the badge component needs no change.

Proof before (test commit `58cbdfb2`, `npm run test:app -- --include='src/app/models/MathPageModel.spec.ts'`):

```text
FAIL for-angular-app src/app/models/MathPageModel.spec.ts > MathPageModel > marks the evaluation result badge as a polite live region
AssertionError: expected undefined to be 'polite' // Object.is equality
 ❯ src/app/models/MathPageModel.spec.ts:20:41
 Test Files  1 failed | 66 passed (67)
      Tests  1 failed | 389 passed (390)
```

Proof after (fix commit `c17c6022`, same command):

```text
✓ for-angular-app src/app/models/MathPageModel.spec.ts (1 test)
 Test Files  67 passed (67)
      Tests  390 passed (390)
```

Lint after fix: `rtk proxy npm run lint` → `All files pass linting.`

Changed files: `src/app/models/MathPageModel.ts`, `src/app/models/MathPageModel.spec.ts`.
Commits: `58cbdfb2` (test), `c17c6022` (fix).
Deviations: none. Flagged decisions: none.
Documented symbols: no new public symbol; existing JSDoc of `MathOutputModel` unchanged (still
accurate).

## Tokens

- planner: not available
