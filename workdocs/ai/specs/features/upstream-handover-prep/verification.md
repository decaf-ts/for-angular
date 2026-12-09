# Upstream handover prep verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at d4df9377
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `check-port.mjs new` (existsSync or port-map row) | partial - proves path exists or has a row, not that content is the upstream content |
| C2 | `check-port.mjs shared` (regex on port-map rows) | no - only matches `\| path \| status`; note text never checked (4 `superseded` rows have no our-file:line, 1 `dropped` row has no owner decision) |
| C3 | grep for `@jest`, `jest.fn/spyOn/mock/useFakeTimers`, `jest-preset-angular` | yes - my wider `grep -w jest` finds only one comment |
| C4 | `npm run storybook:build` | yes - build is the claim |
| C5 | node regex on `angular.json` + grep of scripts/.storybook/skills | yes |
| C6 | `npm run build:prod` + `test -f dist/lib/package.json` | yes |
| C7 | `npm run coverage` + dirs/junit exist | yes |
| C8 | `npm run docs` + `docs/index.html` | yes |
| C9 | `npm run test:graph` | yes |
| C10 | `npm run lint` | yes |
| C11 | node check of `^1.4.` + `npm ls` one version | yes |
| C12 | `visibility.spec.ts` `C12 (AD-024): ...` (line 508) | yes - hidden+required field on CREATE absent, no control, payload `{ visibleField: 'v' }` exact (so no validation either); UPDATE read-only text + `type TEXT`; `@hideOn(UPDATE)` absent |
| C13 | `visibility.spec.ts` `C13: ...` (line 541) | yes - dcf-hidden, values `0`/`false`, payload, required empty field blocks submit. Part 1 `hookCalls` is vacuous (`FalsyHiddenModel` has no hook); part 2 (`SingleFieldIncludeHiddenModel`) holds the hook claim |
| C14 | `visibility.spec.ts` `C14: ...` (line 578) | yes - `isHidden` false and no `dcf-hidden` |
| C15 | `tests/visibility-contract/*.spec.ts` | no - `contract-fixture.visibility.spec.ts` (8 tests) is `describe.skip` because the fixture file is absent; passes on layout + dependency proof only (see F1) |
| C16 | `tests/{package,gantt,kanban,scrum,security-poc}` | yes - every file has real `expect` counts; no skip |
| C17 | `npx playwright test` | partial - many `test.skip` in `tests/playwright/graph/*` count as pass (see F4) |
| C18 | npm test + builds + storybook + lint | yes |
| C19 | `test ! -d src/assets/i18n/pending` | no - proves the folder is gone, not that keys were merged (see F3) |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| F1 (high) The main upstream visibility contract suite never runs: fixture `ui-visibility.contract.json` is missing from the 1.4.0 package, so the suite is skipped and C15 is green without it. Same for `dependency-proof` hash test and `packed-package-proof`. | `tests/visibility-contract/contract-fixture.visibility.spec.ts:80,238` (`fixtureExists ? describe : describe.skip`); `ls node_modules/@decaf-ts/ui-decorators` shows no `tests/`; `dependency-proof.spec.ts:83` | Vendor the fixture into `tests/visibility-contract/` (and point the spec at it), or record in plan/port-map that C15 covers the layout case only and make the skip loud | |
| F2 (medium) C2 proves only that a row exists. 4 `superseded` rows lack our file:line and one `dropped` row lacks an owner decision, against AC 2. | `port-map.md:208,216,319,323` (superseded, no `file:line`); `port-map.md:169` (`dropped`, "editor launch config") | Add file:line to the 4 rows, cite the owner decision for line 169; harden `check-port.mjs` to require a `file:line` for `superseded` | |
| F3 (low) C19 `test ! -d pending` passes if the folder is just deleted; AC 19 says keys held in `en.json` and `pt.json`. | `checks.md` C19 proof | Add a node check that every key the pending files held is in `en.json` and `pt.json` | |
| F4 (low) C17 passes with skipped specs: `tests/playwright/graph/a11y.spec.ts:208-320`, `graph-storybook-play.spec.ts:161-210`, `console-dock-layout.spec.ts:153` are `test.skip`. AC 17 allows only specs without a route, recorded with a reason. | grep `test.skip` in `tests/playwright` | Confirm each skip has a `port-map.md` row with reason, else un-skip | |
| F5 (low) C13 part 1 asserts `hookCalls` empty on a model that has no render hook. | `visibility.spec.ts:127-136,562` | Drop the assertion or add a hook to the fixture | |

Own examples (throwaway spec on `resolveDefinitionVisibility`, run once, deleted; all 5 passed, no finding):
- E1 `props.hidden: true` with no `visibility` is visible. E3 `visibility.hidden: false` beats `hideSatisfied: false`.
- E2 `renderSatisfied: false` with `includeHidden: true` is still skipped. E4 `includeHidden: 'true'` (string) is not opt-in. E5 inherited hidden beats child `visibility.hidden: false`.

Assertions looser than the criterion: `cf2-object-searchvalue.security-poc.spec.ts` `toBeDefined()` on `innerHTML` (any string passes); C19 and C2 proofs above.
