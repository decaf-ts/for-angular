# REPORT — BUG-21-12-2026-11 (Full-suite baseline failures: tokens, crud-field and terminal bundle isolation)

**Base commit:** 4f8593907537469f31f1f214b3772640ee31c51a

## Playbook: small-fix

Route: bug (`workdocs/ai/artifacts/BUG-21-12-2026-11-full-suite-baseline-failures-tokens-crud.md`).
Classification: a fix (four baseline failures), cause evident from the code and history, no
one-way door, three files changed (≤ 4), cheap proof (the four failing specs). `small-fix`, not
`tiny-fix` (3 files) and not `bug-fix` (no competing hypothesis).

## Decision

Fix each failure at the layer that owns it:

- `src/assets/theme/utils/math-keyboard.scss` — the close button used a fixed `font-size: 1.5rem`,
  violating the `control-size-tokens` C14 text-scale contract; use `var(--text-xl)`.
- `src/lib/components/crud-field/crud-field.component.spec.ts` — the spec still looks up the radio
  switcher track by the `w-11` class removed in `d551c44a`; look it up by
  `h-(--dcf-control-height)`.
- `tests/package/bundle-isolation.spec.ts` — the declarations lag the terminal entry: list the
  optional xterm dynamic imports in `FEATURE_SPECIFIERS['./terminal']` and
  `OPTIONAL_PEER_PACKAGES`, and drop the stale `/agent` cross-entry expectation (moved to the root
  barrel in `b0e8fe14`).

No production code change beyond the stylesheet token; the two spec updates align tests with the
shipped control-size tokens and terminal entry.

## Files to change

- src/assets/theme/utils/math-keyboard.scss
- src/lib/components/crud-field/crud-field.component.spec.ts
- tests/package/bundle-isolation.spec.ts

## Evidence

- `evidence/REPRO.md` — reproduction steps, broken/correct state, cross-checks.
- `evidence/before-failures.log` — decisive failing lines at base.
- `evidence/after-pass.log` — post-fix scoped run, lint and typecheck.
- `evidence/xterm-consumer-check.mjs` / `.txt` — consumer build check for the optional xterm peers.

## Bundle-isolation owner finding (reported, not fixed)

A consumer that does not install `@xterm/xterm` and `@xterm/addon-fit` cannot bundle
`@decaf-ts/for-angular/terminal`: the FESM contains bare `import('@xterm/xterm')` and
`import('@xterm/addon-fit')` and esbuild fails resolution with
`Could not resolve "@xterm/xterm"` / `Could not resolve "@xterm/addon-fit"` unless the packages
are installed or externalized. With both externalized, the build succeeds. This matches the
existing dynamic-import pattern of the optional `mathlive` and `@bwip-js/browser` peers.

## Complexity

2/10 — three small, independent edits (one CSS token, two test declarations); no public contract,
schema, or runtime behaviour change.

## Regression test

not needed — the four existing failing tests are the proof (they failed for the exact bug reasons
before `d87b5f0` and pass at the head); no new test path is required.

## Baseline gates

- `npm run test:fast -- --include='lib/tokens.spec.ts' --include='lib/components/crud-field/crud-field.component.spec.ts' --include='../tests/package/bundle-isolation.spec.ts'` — base: 2 files failed / 2 tests failed, 132 passed; bundle-isolation alone 2 failed / 60 passed.
- `rtk proxy npm run lint` — all files pass linting.
- `npx tsc -p tsconfig.spec.json --noEmit` — exit 0.
- `npm run check:lib-css` — FAIL: `src/assets/core.css` stale at the base (`232195` committed vs `232073` fresh); pre-existing (tailwind scans `src/lib/**/*.{html,ts}`, not `assets/**/*.scss`, and this diff adds no new class candidate to `src/lib`). Not part of the four reported failures.

## Resolution

Changed at the owning layers above:

- `src/assets/theme/utils/math-keyboard.scss:46`: `font-size: 1.5rem` → `font-size: var(--text-xl)`.
- `src/lib/components/crud-field/crud-field.component.spec.ts:309`: track lookup uses
  `h-(--dcf-control-height)` instead of `w-11`.
- `tests/package/bundle-isolation.spec.ts`: terminal feature peers `['@xterm/addon-fit',
  '@xterm/xterm']`; `CROSS_ENTRY_SPECIFIERS['./terminal'] = []`; xterm packages added to
  `OPTIONAL_PEER_PACKAGES`.

Proof before (base `4f859390`):

```
FAIL src/lib/tokens.spec.ts > control size tokens > C14 … — expected [ …(2) ] to deeply equal [ Array(1) ] (+ src/assets/theme/utils/math-keyboard.scss: font-size: 1.5rem)
FAIL src/lib/components/crud-field/crud-field.component.spec.ts > forwards the mode input to the dispatched radio field — expected undefined to be truthy (line 311)
FAIL tests/package/bundle-isolation.spec.ts > packed bundle isolation (Phase 2) > ./terminal FESM imports only its own feature peers plus root/core — expected [ '@xterm/addon-fit', '@xterm/xterm' ] to deeply equal []
FAIL tests/package/bundle-isolation.spec.ts > packed bundle isolation (Phase 2) > ./terminal FESM imports only its explicitly allowed cross-feature entry points — expected [] to deeply equal [ '@decaf-ts/for-angular/agent' ]
```

Proof after (commit `d87b5f0`):

```
✓ for-angular-app tests/package/bundle-isolation.spec.ts (62 tests)
Test Files  4 passed (4)
     Tests  219 passed (219)
```

Changed files: the three above. Commits: `d87b5f0` (`DECAF-26 fix(test): repair baseline suite
failures for tokens, crud-field and terminal`). No deviation; no flagged decision.

## Tokens

- planner: not available
- implementer: n/a (small-fix; planner implements)
