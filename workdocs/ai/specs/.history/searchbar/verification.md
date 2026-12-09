# Verification — searchbar (ngx-decaf-searchbar)

**Profile**: light
**Round**: 1 — initial verification over `da5f35c..HEAD` (single build commit `f88fbce`), all proofs re-run fresh by the Verifier on 2026-09-22
**Verifier**: independent spec-lean Verifier (fresh sub-agent; not the builder, did not build the feature)
**Range**: `da5f35c..f88fbce`

**Verdict**: PASS — 15/15 checks hold against fresh Verifier-run evidence; boundary audit clean; all three builder adaptations enable their checks rather than dodge them.

## Proof method

- Per-check proofs C1–C14: `npx ng test app --no-watch --include 'src/lib/components/searchbar/**/*.spec.ts' --filter "C<n>:"`, run individually by the Verifier (never `npx vitest` directly). Every run exited 0 with exactly 1 test selected (`Tests  1 passed | 13 skipped (14)` in all 14 runs) — the spec file carries exactly 14 tests, titled `C1:`…`C14:`.
- Each test body was read against its check claim before crediting the run: a passing-but-weaker assertion would be recorded as FAIL. None found; the per-check notes below cite the decisive assertions.
- C15: the chain was executed by the Verifier, per command (below). `npm run docs` was NOT run — excluded by orchestrator directive (pre-existing dependency-install problem BUG-21-09-2026-01/02).
- Story gate: `npm run storybook:build` plus a standalone strict `tsc --noEmit` on `src/stories/searchbar.stories.ts` (the file is outside `tsconfig.spec.json` — confirmed: `tsconfig.spec.json:7-12` includes only specs/test-setup/renderer-testing).
- Working-tree note: user WIP is present uncommitted (`src/lib/components/container/`, `src/stories/container.stories.ts`, `icon.stories.ts`, an `index.ts` container export + modal reordering). None of it is inside the audited commit range and none of it was modified by the Verifier. Where it affects a shared proof (storybook build, full suite), failures were attributed file-by-file below.

## Per-check results

| Check | Claim (abridged) | Result | Assertion-body review and fresh-run evidence |
| --- | --- | --- | --- |
| C1 | Exactly one `ion-searchbar` in `.dcf-searchbar-component`, carrying `.dcf-searchbar`, with 8 forwarded props equal to bound inputs | PASS | Exit 0, 1 selected. Binds non-default values (debounce 300, disabled, type text, inputmode url, enterkeyhint go, spellcheck, autocomplete name) and asserts `wrapper.querySelectorAll('ion-searchbar').length === 1`, both classes, `id === uid()`, and each property individually — not a default-echo assertion. `src/lib/components/searchbar/searchbar.component.spec.ts:224` |
| C2 | Placeholder defaults to the `component.searchbar.search` catalog value | PASS | Exit 0, 1 selected. Asserts rendered `placeholder === catalogSearchValue()` AND `catalogSearchValue() === 'Search'` (catalog read from the bundled `en.json`, `src/lib/i18n/data/en.json:199-202`) — the translation path, not a hardcoded 'Search', is what is exercised. `src/lib/components/searchbar/searchbar.component.spec.ts:251` |
| C3 | Cancel/clear/search button and icon inputs forwarded unchanged | PASS | Exit 0, 1 selected. Asserts `showCancelButton === 'always'`, `cancelButtonText === 'Annuler'` (≠ default), `showClearButton`, `clearIcon`, `searchIcon` each equal to the bound value. `src/lib/components/searchbar/searchbar.component.spec.ts:257` |
| C4 | `ionInput` emits once per new value; same value emits nothing; `handleChange` dedupes identically | PASS | Exit 0, 1 selected. Emission arrays asserted after each dispatch: `['ab']` → `['ab']` (repeat suppressed) → `['ab']` (change dedupe) → `['ab','cd']`. Both sources and the dedupe branch of `src/lib/components/searchbar/searchbar.component.ts:525-533` are covered. `src/lib/components/searchbar/searchbar.component.spec.ts:273` |
| C5 | Empty `ionInput` emits `undefined` | PASS | Exit 0, 1 selected. `'ab'` then `''` → `['ab', undefined]`. `src/lib/components/searchbar/searchbar.component.spec.ts:290` |
| C6 | `ionClear` resets `currentValue` and emits `undefined`; cleared value re-emits | PASS | Exit 0, 1 selected. Asserts `values === ['ab', undefined]`, `component.currentValue` `toBeUndefined()`, then `'ab'` again → `['ab', undefined, 'ab']`. `src/lib/components/searchbar/searchbar.component.spec.ts:300` |
| C7 | Window broadcast: exactly one `searchbarEvent` per accepted value with `detail.value`; none when `emitEventToWindow = false` | PASS | Exit 0, 1 selected. Spy listener on `window` before dispatching; 3 inputs (ab, ab, cd) → exactly 2 events with `detail` `{value:'ab'}`/`{value:'cd'}`; re-created component with `emitEventToWindow: false` → 0 events. Matches `windowEventEmitter` dispatch at `src/lib/shared/helpers.ts:91-102` and the guard at `src/lib/components/searchbar/searchbar.component.ts:561`. `src/lib/components/searchbar/searchbar.component.spec.ts:314` |
| C8 | `debounce` input forwarded onto the `ion-searchbar` instance property | PASS | Exit 0, 1 selected. Asserts both `component.debounce() === 250` and the rendered element property `=== 250`. `src/lib/components/searchbar/searchbar.component.spec.ts:339` |
| C9 | `keyup.enter` default is prevented | PASS | Exit 0, 1 selected. Dispatches a cancelable `KeyboardEvent('Enter')` and asserts `event.defaultPrevented === true` — wired to `preventChange` (`src/lib/components/searchbar/searchbar.component.ts:575`). `src/lib/components/searchbar/searchbar.component.spec.ts:345` |
| C10 | `search()` emits the native element's value once | PASS | Exit 0, 1 selected. Sets element `value = 'term'`, calls `search()`, asserts `['term']`. `src/lib/components/searchbar/searchbar.component.spec.ts:352`; reads the native element via the redeclared viewChild (`searchbar.component.ts:464`) |
| C11 | Model indexes → `search_by` placeholder: translated label first, raw index fallback, `, `-joined | PASS | Exit 0, 1 selected. Asserts `component.indexes` `toEqual(['name','email'])` and placeholder `=== catalogSearchByValue().replace('{0}', 'Name, email')`. The fallback half is genuinely exercised: `component.searchbar.email.label` is NOT seeded, so the unresolved-key heuristic (`searchbar.component.ts:408`) must produce raw `email` for the expected string to form. `src/lib/components/searchbar/searchbar.component.spec.ts:362` |
| C12 | No model / no indexes / unregistered model name → default placeholder, no throw | PASS | Exit 0, 1 selected. Three `createSearchbar` boots, each asserting placeholder `=== catalogSearchValue()`; the unregistered-name case goes through the `getModelAndRepository` undefined path (`searchbar.component.ts:393-395`) and any throw would reject the awaited boot. `src/lib/components/searchbar/searchbar.component.spec.ts:375` |
| C13 | Toggle event flips `isVisible`; `setFocus()` after 125 ms only on becoming visible | PASS | Exit 0, 1 selected. Fake timers; asserts `setFocus` NOT called immediately after the first dispatch, called exactly once after `advanceTimersByTime(125)`, and still exactly once after the second dispatch + 125 ms. `src/lib/components/searchbar/searchbar.component.spec.ts:387`; handler at `src/lib/components/searchbar/searchbar.component.ts:442-449` |
| C14 | `@Dynamic()` registry resolves the selector; `public-apis` barrel exports the class | PASS | Exit 0, 1 selected. `NgxRenderingEngine.components('ngx-decaf-searchbar').constructor === DcfSearchbarComponent` — the correct assertion, since `DynamicComponentEntry` is `{ constructor: Type<unknown> }` (`src/lib/engine/NgxRenderingEngine.ts:95-97`) — plus `api.DcfSearchbarComponent === DcfSearchbarComponent` through the barrel. `src/lib/components/searchbar/searchbar.component.spec.ts:417` |
| C15 | End-of-task validation chain passes (known pre-existing failures excluded) | PASS | Chain executed by the Verifier, per command below. `npm run docs` excluded per orchestrator directive (BUG-21-09-2026-01/02). No `--filter "C15:"` test exists by design — checks.md defines the chain itself as this check's proof. |

## C15 — chain results (Verifier-run)

| Command | Exit | Outcome |
| --- | --- | --- |
| `npx tsc -p tsconfig.spec.json --noEmit` | 0 | Clean |
| `npx tsc -p tsconfig.lib.json --noEmit` | 0 | Clean |
| `npx ng lint lib` | 0 | "All files pass linting." |
| `npx ng test app --no-watch` | 1 | 643 passed, 1 skipped, 3 failed — the 3 failures are exactly the known pre-existing exclusions: `src/app/app.component.spec.ts` "renders the login layout when not logged in", `src/lib/components/primitives/card/card.component.spec.ts` "should switch to a row layout for left and right images", `src/lib/utils/DecafFakerRepository.spec.ts` "applies custom generator function from propFnMapper" (documented ordering flake). Zero searchbar failures; no "ui-decorators registered" environment race occurred. |
| `npm run docs` | not run | Excluded by orchestrator directive — pre-existing BUG-21-09-2026-01/02; never run, never gated over. |

## Story gate (not a check; handoff obligation)

- `npm run storybook:build` exits 1. Every error in the log is attributable to `src/stories/container.stories.ts` (untracked user WIP): the indexer `SyntaxError: Unexpected token, expected "{" (13:4)` / `Unable to index ./src/stories/container.stories.ts`, and TS errors at `container.stories.ts:11:3` (TS2353), `12:15` (TS7031), `13:5` (TS1005), ending in "Failed to build the preview". Zero errors reference `searchbar.stories.ts`; its bundle compiled and emitted (`stories-searchbar-stories.*.iframe.bundle.js` generated in the same build).
- Standalone strict type-check: `npx tsc --noEmit --strict --noImplicitOverride --noPropertyAccessFromIndexSignature --noImplicitReturns --noFallthroughCasesInSwitch --skipLibCheck --isolatedModules --experimentalDecorators --target ES2022 --module preserve src/stories/searchbar.stories.ts` exits 0.
- Gate holds: the stories file (`src/stories/searchbar.stories.ts:13`, variants at `:51`, `:87`, `:93`, `:99`) is clean; the only blocker is user WIP the Verifier must not touch.

## Boundary audit (`git diff da5f35c..HEAD`)

The range contains exactly one commit (`f88fbce`). Files touched:

| File | Change | Within boundary |
| --- | --- | --- |
| `src/lib/components/searchbar/searchbar.component.ts` | new (577 lines) | yes |
| `src/lib/components/searchbar/searchbar.component.html` | new (26 lines) | yes |
| `src/lib/components/searchbar/searchbar.component.scss` | new (18 lines) | yes |
| `src/lib/components/searchbar/searchbar.component.spec.ts` | new (422 lines) | yes |
| `src/lib/components/index.ts` | ONE added line only: `export * from './searchbar/searchbar.component';` at `src/lib/components/index.ts:44`, between `./renderer` and `./toast/toast.component`; no reordering of pre-existing exports | yes |
| `src/stories/searchbar.stories.ts` | new (104 lines) | yes |

Not touched in the range: engine, base directives, i18n files, `src/app/`. The `./container/container.component` export line and the modal-export reordering seen in `index.ts` are uncommitted working-tree user WIP (`git diff HEAD`), outside the audited range. No violation.

## Adaptation judgements

| Adaptation | Judgement | Rationale |
| --- | --- | --- |
| (a) `value` narrowing override via `as unknown as ModelSignal<unknown>` (`searchbar.component.ts:282`, MIGRATION NOTES entry 6 at `searchbar.component.ts:33`) | Enables the checks — accepted | Purely type-level: `ModelSignal` is invariant in its type parameter, so the narrowing override of the base `value = ngModel<unknown>()` (`src/lib/directives/base.directive.ts:234`) needs the cast to compile; the runtime signal is the untouched base model. No check's proof depends on `value` — the event contract (C4–C7, C10) flows through `currentValue`/`emitEvent`, which are cast-free. `tsc -p tsconfig.lib.json` (exit 0) proves the override is real, not `any`-ed away. |
| (b) `component` viewChild redeclared with `{ read: ElementRef }` (`searchbar.component.ts:102`, entry 7 at `searchbar.component.ts:38`) | Enables the checks — accepted | The base declaration (`src/lib/directives/base.directive.ts:66`) types the ref as `ElementRef` but keeps the default read, which on the `#component` ref sitting on an `ion-searchbar` host resolves to the Ionic wrapper instance — `.nativeElement` (needed by `search()` at `:464` and `setFocus()` at `:447`) would be `undefined` and C10/C13 could not even execute their claims. The redeclaration restores upstream's native-element access semantics; it does not weaken what C10/C13 assert. |
| (c) C11 fixture models drop `@pk()` and set `locale: 'component.searchbar'` (`searchbar.component.spec.ts:107-126`, `:365-369`) | Enables the check — accepted | Dropping `@pk()` makes the fixture's premise TRUE rather than fake: the installed decorator-validation registers a primary key as an index, so keeping `@pk()` would pollute `Model.indexes` beyond `name`/`email` and force a weaker assertion. The explicit locale sidesteps the base constructor-name locale fallback (`src/lib/directives/base.directive.ts:640-642`), which is unseedable under minified runtime class names; the component's full `${locale}.${index}.label` resolution with raw-index fallback still runs for real — `name.label` resolves via the seeded override while `email.label` is deliberately left unresolved so the fallback branch (`searchbar.component.ts:408`) must fire for the expected string `Search by: Name, email` to form. |

## Coverage (profile: light — proofs shown to exist and run)

All members of every set in checks.md `## Coverage` were exercised by the Verifier's fresh runs: emission sources (4/4: C4, C5, C6, C10), event channels (2/2: C4, C7), dedupe states (3/3: C4, C6, C7), `emitEventToWindow` (2/2: C7 both arms), forwarded input groups (3/3: C1, C3, C8), placeholder sources (4/4: C2, C11, C12 twice), index label resolution (2/2: C11), visibility transitions (2/2: C13), registration (2/2: C14), Landing doors (5/5: C1, C4/C7, C11, C13, C1/C3). No set member is without a proof that ran and passed.

## Known pre-existing failures (excluded, not fixed)

- `src/app/app.component.spec.ts` — login-layout test.
- `src/lib/components/primitives/card/card.component.spec.ts` — row-layout test.
- `src/lib/utils/DecafFakerRepository.spec.ts` — ordering flake.
- Rotating "Library already ui-decorators registered" vitest race — did not occur in any Verifier run; the full suite showed no such error.

## Overall verdict

PASS. All 15 checks verified with fresh, independent evidence; boundary respected; story gate conditionally green (blocked only by out-of-scope user WIP in `container.stories.ts`). No fix rounds required.
