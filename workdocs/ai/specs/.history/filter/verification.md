# Filter feature verification

Profile: light
Round: 1 (initial verification over `4d8b74a..HEAD`, HEAD = `b434f36`)
Verifier: fresh sub-agent, not the builder; every proof below was re-executed by this Verifier at HEAD.
Proof runner: `npx ng test app --no-watch` only (never `npx vitest` directly, per L-002).

Verdict: PASS

## How the proofs were re-run

For every check C1..C17 the Verifier executed

`npx ng test app --no-watch --include 'src/lib/components/filter/**/*.spec.ts' --filter "C<n>:"`

fresh, and a check counts as verified only when the run exited 0 AND selected exactly one test
(all 17 runs reported `Tests  1 passed | 16 skipped (17)`, `Test Files  1 passed (1)`, exit 0)
AND the test body was read and judged to actually assert the check's claim, including its
discriminating power (would a mutant violating the claim fail?). Each per-check row cites the
decisive assertion lines in `src/lib/components/filter/filter.component.spec.ts` (666 lines,
17 tests, one per check id). The one `Invalid URL` console noise from the ion-select chevron
loader appears in some runs; it is logged, non-fatal, and every affected run still exited 0.

## Per-check results

| Check | Claim (abridged) | Result | Decisive fresh evidence (exit 0, 1 test each) |
| --- | --- | --- | --- |
| C1 | Focus opens dcf-active dropdown; indexes, then six conditions, then none | PASS | filter.component.spec.ts:265-295 - asserts class dcf-active plus DOM texts equal to the 4 resolved indexes and the exact 6 conditions; step 3 asserts dcf-active dropped and no .dcf-item nodes |
| C2 | name sets lastFilter.index, Contains sets condition, typed value plus Enter commits and resets | PASS | filter.component.spec.ts:302-314 - exact deep-equal on lastFilter at each stage, exact filterValue payload, step 1 restored, model value and DOM input both cleared |
| C3 | Enter on empty input blurs and submits | PASS | filter.component.spec.ts:321-331 - blur spy called exactly once; single emission deep-equal to the full envelope with the committed filter |
| C4 | multiple false disables, blurs, submits immediately, rejects further input until reset | PASS | filter.component.spec.ts:341-356 - disabled true, blur called, exact single emission; selectOption after lock leaves filterValue unchanged; reset re-enables |
| C5 | Placeholder translated select at steps 1-2, type at step 3 | PASS | filter.component.spec.ts:362-368 - first pins the catalog values themselves (guards against a raw-key echo passing), then asserts the rendered placeholder at step 1 and step 3 |
| C6 | submit() emits once the full envelope; with none, query undefined and sort intact | PASS | filter.component.spec.ts:377-392 - commits emit nothing; submit emits exactly once with exact query array and sort; empty case deep-equal on query undefined plus sort value and direction |
| C7 | Embedded searchbar emitting term re-emits searchEvent unchanged | PASS | filter.component.spec.ts:400-407 - drives the real embedded DcfSearchbarComponent through its ionInput event (hard failure if not rendered); asserts values equal exactly the term |
| C8 | No indexes: searchbar-only, builder dcf-hidden; search icon submits; trash clears then submits | PASS | filter.component.spec.ts:411-443 - builder present with dcf-hidden and exactly one searchbar in the empty fixture; model fixture renders no searchbar; icon clicks produce the exact two emissions, the second after the real 150 ms reset delay with query undefined |
| C9 | Typing con narrows case-insensitively; under 2 chars restores full list | PASS | filter.component.spec.ts:450-460 - typed uppercase CON narrows DOM to contact (case-insensitivity proven); single char restores the 4 options in DOM |
| C10 | No match renders translated no_suggestions; activating restores full list | PASS | filter.component.spec.ts:471-481 - pins the catalog value, asserts the .dcf-empty DOM text exactly, click restores state and DOM list and clears the value |
| C11 | Two-phase blur: first closes, second clears; click inside the window still commits | PASS | filter.component.spec.ts:490-529 - fake timers step both phases (options survive 100 ms, cleared at 150 ms); re-focus then blur then selectOption commits step 2 and both survive a further 150 ms |
| C12 | Accent/case-insensitive removal drops only the match; last removal resets step | PASS | filter.component.spec.ts:538-558 - removeFilter joao against committed Joao and x leaves exactly the x filter in state and one chip in DOM; DOM click on the chip icon empties and resets step 1 |
| C13 | reset() clears state, emits once after 100 ms; reset(false) emits nothing | PASS | filter.component.spec.ts:569-583 - zero emissions before the timer, exactly one undefined-query emission at 100 ms under fake timers, still one after reset(false) plus 500 ms |
| C14 | Sort select change updates sortValue and emits; toggle flips direction and emits per flip | PASS | filter.component.spec.ts:592-611 - three exact envelopes: email asc, then desc, then asc again |
| C15 | Merged sort options rendered, pk default, arrow per direction, disableSort hides the block | PASS | filter.component.spec.ts:622-646 - exact mergedSortOptions array with translated caller entry first; exact ion-select-option texts; sortValue equals uuid (the fixture pk is deliberately named uuid so the class default of id cannot false-pass, see filter.component.spec.ts:42-44); arrow-up present and arrow-down absent for ASC, inverted for DSC; disableSort renders no sort container |
| C16 | @Dynamic registry resolves ngx-decaf-filter; public barrel exposes the class | PASS | filter.component.spec.ts:650-652 - registry entry constructor identity and api.DcfFilterComponent identity against the imported class |
| C17 | End-of-task validation chain passes excluding known failures | PASS | Chain re-executed per command below; in-suite smoke at filter.component.spec.ts:655-664 mounts and destroys both modes without throwing (exercises the NG0953 destroy guard at filter.component.ts:453-464) |

## C17 chain, per command (re-executed by this Verifier)

| Command | Exit | Note |
| --- | --- | --- |
| npx tsc -p tsconfig.spec.json --noEmit | 0 | clean |
| npx tsc -p tsconfig.lib.json --noEmit | 0 | clean |
| npx ng lint lib | 0 | All files pass linting |
| npx ng test app --no-watch | 1 | 679 passed, 3 failed, 1 skipped - the only 3 failures are exactly the pre-approved exclusions (see below); ran twice with an identical failure set |
| npm run docs | excluded | per orchestrator directive, never run - BUG-21-09-2026-01/02 dependency-install problem |

The 3 suite failures, each matched to the approved exclusion list (checks.md Handoff):

- src/app/app.component.spec.ts renders the login layout when not logged in - known pre-existing.
- src/lib/components/primitives/card/card.component.spec.ts row layout - known pre-existing.
- src/lib/utils/DecafFakerRepository.spec.ts custom generator - confirmed environmental race, not a real failure: the same file run alone via `--include 'src/lib/utils/DecafFakerRepository.spec.ts'` passed all 6 tests with exit 0. No rotating ui-decorators registration error appeared in either full run.

C17 therefore passes as its own text defines the chain (excluding the named pre-existing failures).

## Story gate (orchestrator directive)

`npm run storybook:build` exits 1, and the sole build error is `Unable to index ./src/stories/container.stories.ts: SyntaxError: Unexpected token, expected "{" (13:4)` followed by `Broken build` - the untracked parallel user WIP, untouched by this Verifier. Zero errors are attributable to `src/stories/filter.stories.ts`: its webpack bundle built and emitted (`stories-filter-stories.*.iframe.bundle.js generated SourceMap` in the same log). Standalone strict typecheck of the file alone with the repo compiler flags (`npx tsc --noEmit --strict --noImplicitOverride --noPropertyAccessFromIndexSignature --noImplicitReturns --noFallthroughCasesInSwitch --skipLibCheck --isolatedModules --experimentalDecorators --importHelpers --target ES2022 --module preserve --moduleResolution bundler src/stories/filter.stories.ts`) exits 0. Gate passes per the directive's terms.

## Boundary audit (git diff 4d8b74a..HEAD)

Allowed and actual match exactly - 6 files, nothing else:

- src/lib/components/filter/filter.component.ts, .html, .scss, .spec.ts (all new)
- src/lib/components/index.ts - exactly one added line, `export * from './filter/filter.component';`, positioned after the empty-state export and before form-elements/checkbox; the committed file at HEAD (inspected via git show) contains no container export and no reordering of pre-existing lines
- src/stories/filter.stories.ts (new)

No base-directive, searchbar, pagination, engine, i18n or src/app touches anywhere in the range; the range contains the single commit b434f36. Note: the working tree carries uncommitted user WIP (a modified index.ts adding the container export, plus untracked container files) - outside the audited range and excluded from this verdict; all test runs above necessarily executed against that working tree, and the full suite's failure set is identical to the approved exclusions, so the WIP does not mask a filter regression.

## Builder adaptations - judged against the checks

| Adaptation | Judgement |
| --- | --- |
| a. Real DcfSearchbarComponent embedded (searchbar landed f88fbce) instead of the stub allowance | Captures the substance, stronger than the allowance: C7 and C8 drive the genuinely rendered searchbar through its ionInput event and assert the forwarded payload (filter.component.spec.ts:400-407), and C8 additionally proves the builder collapses to searchbar-only while the fallback is active. Nothing is stubbed away. |
| b. TestBed adds provideZoneChangeDetection plus provideIonicAngular | Legitimate environment parity, not a dodge: it reproduces the app's real bootstrap (zone-based CD and Ionic) that the committed plain-field state depends on, and it removes a jsdom asset-path crash. It changes the runtime context, not what is asserted - DOM and emission assertions are unchanged and still deep-equal. |
| c. Instance-unique input id dcf-filter-field-uid (MIGRATION NOTES 9, filter.component.html:34) | No check claims the static id; the plan's door-1 shape names inputs and state, not this attribute. The DOM claims (C1, C5, C9, C10, C12) query the real rendered input, so the proof survives the change. No dodge. |
| d. Index and pk via Model.indexes plus getModelAndRepository (filter.component.ts:407, 437-440) | The substitute captures door 1 and door 4 substance and the proofs are sharpened for it: C1 asserts the exact resolved index list in DOM, and the fixture pk is deliberately named uuid so C3, C4, C6, C8 and C15 all pin sort value uuid - a mutant that never resolved the pk would emit the class default id and fail. |
| e. mergedSortOptions for the read-only sortOptions input (filter.component.ts:436) | C15 asserts the merged array exactly (caller entry first, translated indexes after) and the rendered ion-select-option texts exactly - the observable behavior upstream produced by in-place reassignment is proven end to end. No dodge. |
| f. Dropped upstream icon bindings; OrderDirection.DSC replaces raw desc (filter.component.html:132) | No check claims the dropped bindings (buttonFill, fill, slot). The DSC substitution is asserted through the DOM in both directions in C15 and through the emitted envelope directions asc and desc in C14 and C3, C4, C6, C8 - the enum value flows to the consumer, which is the substance. No dodge. |
| g. Destroy-path guards for NG0953 (filter.component.ts:353, 453-464, 764) | The guard's regression is a throw on unmount, and C17 asserts destroy does not throw in both the no-model and model modes after real rendering - a mutant removing the synchronous clear or the destroyed flag raises NG0953 there and fails. No check claims post-destroy emission behavior, so nothing is dodged. |

## Discriminating power and profile statement

Profile is light: proofs re-run at HEAD with each named test shown to exist and select exactly
one check, plus a located-assertion read of every test body. The checks.md coverage join was
re-read; every set member maps to a green proof above and the Unproven column of the approved
table is empty, so nothing was re-derived beyond the light floor. Two design points make the
suite stronger than the pagination C3 lesson that prompted this scrutiny: the fixture pk is
named uuid so the pk-resolution claims cannot pass off the sortValue class default of id
(filter.component.spec.ts:42-44, asserted at 622), and C5 pins the translation catalog values
before asserting rendered text so a raw-key echo cannot pass (362-367). Residual light-profile
gaps, named for the record: the 2-character narrowing boundary is exercised at 3 and 1 chars
only, and reset's input clearing is asserted through the ngModel value rather than the DOM
attribute. Neither weakens any check's own claim.

## Overall verdict

All 17 checks verified with fresh, individually re-executed proofs; the C17 chain is green
modulo its own approved exclusions; the boundary audit is exactly the approved three-target
scope; all seven builder adaptations preserve or sharpen the substance their checks claim.

Verdict: PASS
