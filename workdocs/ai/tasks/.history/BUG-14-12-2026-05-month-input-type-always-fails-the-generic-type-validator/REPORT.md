# REPORT — BUG-14-12-2026-05 (planner, proposals only)

**Base commit (repro):** 650faf82d66ac49a64f71d2a4f43898608de119e
**Playbook:** `bug-fix` (`/home/demerson/.claude/skills/skt-teams/references/playbooks/bug-fix.md`)
**Route:** bug (open artifact is the source, not rewritten)
**Scope:** Planner steps only (reproduce, root cause, upstream comparison, proposals, recommendation). No implementer or reviewer prompt written.

## Reproduction

Reproduced **1/1** for the reported `month` symptom (plus verified `subType`, `week`, `time`, and
`date` comparison cases).

Evidence: `evidence/REPRO.md`, `evidence/repro-month.spec.ts`,
`evidence/repro-output-raw.log`, `evidence/repro-run-1.log`,
`evidence/repro-subtype-variants.log`.

Steps at HEAD: place `evidence/repro-month.spec.ts` at
`src/lib/shared/__repro-month-14-12-2026-05.spec.ts` (throwaway; deleted after the run) and run:

```bash
npm run test:fast -- --include='lib/shared/__repro-month-14-12-2026-05.spec.ts'
```

Output (all 5 tests passed, exit 0; temp spec deleted):

```
MONTH_VALID_VALUE_ERRORS={"type":true}
MONTH_TRANSLATE="month"
MONTH_SUBTYPE_DATE_VALID=null
MONTH_SUBTYPE_DATE_INVALID={"date":true}
MONTH_SUBTYPE_MONTH={"month":true}
WEEK_VALID_VALUE_ERRORS={"type":true}
TIME_VALID_VALUE_ERRORS={"type":true}
DATE_VALID_VALUE_ERRORS=null
```

Correct state: `month` field with valid value `'2026-12'` passes the `TYPE` spawn (`null`), like
`date`. Broken state: every value returns `{ type: true }`.

## Root cause

Confirmed at HEAD in `src/lib/shared/ValidatorFactory.ts`:

1. `ValidatorFactory.getFieldType` (`ValidatorFactory.ts:77-92`) only normalizes `checkbox` and
   `Array` to `string`; a `month` field reaches validation as `fieldType = 'month'`.
2. `ValidatorFactory.getFieldValue` (`ValidatorFactory.ts:51-65`) calls
   `parseValueByType('month', value, fieldProps)` from `@decaf-ts/ui-decorators`
   (`node_modules/@decaf-ts/ui-decorators/lib/esm/ui/utils.js:36-79`); `month` has no switch case,
   so the default branch returns the HTML-escaped string `'2026-12'`, not a Date.
3. `ValidatorFactory.isTypeBasedValidation` (`ValidatorFactory.ts:189-195`) only accepts
   `patternValidators` keys (`password`, `email`, `url` at `src/lib/shared/constants.ts:62-66`)
   or `customTypes`; `month` is neither, so `resolveValidatorKeyProps`
   (`ValidatorFactory.ts:260-277`) selects `validatorKey = 'type'`.
4. `ValidatorFactory.getValidatorValue` (`ValidatorFactory.ts:175-179`) returns raw
   `fieldProps.type = 'month'`, and `getValidatorProps` (`ValidatorFactory.ts:288-297`) passes it
   to `NgxRenderingEngine.get().translate(value, false)`. The inherited
   `RenderingEngine.translate` (`node_modules/@decaf-ts/ui-decorators/lib/esm/ui/Rendering.js:51-88`)
   has no `month` case in its `toView = false` branch, returning `'month'`.
5. `TypeValidator` (`node_modules/@decaf-ts/decorator-validation/lib/esm/validation/Validators/TypeValidator.js:74-108`)
   receives options `{ type: 'month' }` and a string value; no value can match the type name
   `'month'`, so every value returns `{ type: true }`.

Important nuanced findings (verified in repro; artifact claims need correction):

- Changing only `translate('month', false)` to `'date'` is NOT enough: the parsed value is still a
  string (`parseValueByType('month', ...)` default branch), so `TypeValidator` expecting a Date
  would still reject it. Changing only `getFieldType` is also not enough because
  `getValidatorValue`/`getValidatorProps` keep reading raw `fieldProps.type` for translation.
  Both expected type and parser input type must resolve to the same canonical type.
- `subType: 'date'` DOES provide a working path (`getFieldType` prefers `subType`, so it parses
  as date and resolves the registered `date` validator: valid `'2026-12'` -> `null`, invalid
  `'not-a-date'` -> `{ date: true }`). The artifact's "subType does not help either" is only
  true for a `subType` naming an unregistered validator (`subType: 'month'` -> `{ month: true }`
  through the lookup at `ValidatorFactory.ts:137`).
- `week` fails identically (`{ type: true }`); `time` fails identically (`{ type: true }`) and is
  already characterized as pre-existing in `src/lib/shared/ValidatorFactory.spec.ts:676-689`.
  Other unhandled HTML5 types (e.g. `range`, `file`) share the same raw-fallthrough class.

## Upstream comparison

The prompt's upstream path `/home/demerson/development/pdm/decaf/decaf-ts/for-angular` resolves to
the same working checkout. Compared against upstream branch `DECAF-26_newForAngular` (`be29ebbf`)
and installed packages:

- `src/lib/shared/ValidatorFactory.ts` and `src/lib/shared/constants.ts` are byte-identical to
  upstream branch (`git diff` empty); upstream also has no `month`/`week` normalization.
- Upstream pins the same `@decaf-ts/ui-decorators` `^1.8.0` and `@decaf-ts/decorator-validation`
  `^1.26.1`; installed/locked ui-decorators is 1.8.0 (`Rendering.js:51-88`, `utils.js:36-79`).
- The defect therefore exists in this repo and upstream `for-angular`, with the mapping missing in
  the `@decaf-ts/ui-decorators` package (`translate` and `parseValueByType`). A local fix in
  `ValidatorFactory` is possible here without a package release; an upstream package fix is the
  architectural owner but cannot be completed in this branch alone.

## Proposals

Full text: `evidence/PROPOSALS.md` (written by this planner's one proposals subagent, three fixed
lenses).

- **P1 — minimal and local:** in `src/lib/shared/ValidatorFactory.ts`, normalize `month` to the
  canonical `date` type in `getFieldType` (parser input) AND resolve the expected type from the
  normalized field type in `getValidatorValue`/`getValidatorProps` (not raw `fieldProps.type`).
  Files touched: `ValidatorFactory.ts`, `ValidatorFactory.spec.ts`. Blast radius:
  `NgxFormService.validatorsFromProps:797-810` -> `fromProps:850` -> `addControlFromProps` ->
  `NgxRenderingEngine.prepareChildren:858` (every library form field), stories calling
  `ValidatorFactory.spawn`, public barrel. Risk: low-medium; incomplete normalization is the main
  trap; invalid month string parses to Invalid Date and JS `TypeValidator` accepts Date
  instances (same weakness as `date` without `@date` metadata). Test to add: `month` valid
  `'2026-12'` passes TYPE spawn; assert `resolveValidatorKeyProps` expected type `'date'` and
  normalized parsing; document invalid-month semantics (leave `time`/`week` unchanged).
- **P2 — at the boundary (`@decaf-ts/ui-decorators` contract):** add missing mappings to
  `RenderingEngine.translate` (`Rendering.js:51-88`) and `parseValueByType` (`utils.js:36-79`) so
  expected type and parsed value agree for every `HTML5InputTypes` member; release and bump
  `package.json`/lockfile here, update `time` characterization and add `month`/`week` specs.
  Blast radius: all ui-decorators consumers plus this repo's validator graph; dependency bump
  affects whole workspace build. Risk: medium (external release + broad behavior change,
  especially deciding whether `month`/`week`/`time` are string or date). Test to add: upstream
  exhaustive table over `HTML5InputTypes` asserting `parseValueByType` matches
  `translate(type, false)`, plus repo specs after bump.
- **P3 — structural (exhaustive local validation table):** introduce one local HTML5
  input-type table in `ValidatorFactory.ts` (+ shared constants/types if needed) used by both
  parsing and expected-type resolution, treating date-like types consistently and defaulting
  unknown HTML types to `string` instead of raw tokens. Files: `ValidatorFactory.ts`,
  optional `constants.ts`/`types.ts`, `ValidatorFactory.spec.ts`. Blast radius: all validation
  through `ValidatorFactory.spawn`; changes established `time`/`week`/raw-fallthrough behavior
  and requires product decisions on format validation. Risk: medium behavior-change risk across
  all HTML input types, larger local diff; duplicates ui-decorators mapping. Test to add:
  table-driven spec iterating every `HTML5InputTypes` value with valid representative value
  expecting `null`, plus expected-type/parsed-value agreement and explicit `month`/`week`/`time`
  cases.

## Decision

Owner decision 2026-12-14 (supersedes the P1 recommendation from the proposals round; the
proposals remain in `evidence/PROPOSALS.md` as history). Fix the root in a local copy of the
ui-decorators functions, not by normalizing inside `ValidatorFactory`:

1. **Local `parseValueByType` with the month fix.** New file
   `src/lib/engine/uidecorators/utils.ts`, a TypeScript copy of `parseValueByType` from
   `@decaf-ts/ui-decorators` (installed:
   `node_modules/@decaf-ts/ui-decorators/lib/esm/ui/utils.js:36-79`; source of truth (read-only):
   `/home/demerson/development/pdm/decaf/decaf-ts/ui-decorators/src/ui/utils.ts:51-106`). Add
   `HTML5InputTypes.MONTH` to the date branch so a valid `'YYYY-MM'` parses to a `Date` like
   `date`; copy its private helpers (`parseToNumber`, `escapeHtml`) locally. Above the function,
   the temporary-copy comment: local copy with the month fix; move it back to
   `@decaf-ts/ui-decorators` as soon as this branch is merged into main, then delete it here.
   Export it through `src/lib/engine/uidecorators/index.ts`.
2. **`ValidatorFactory` imports the local copy.** In `src/lib/shared/ValidatorFactory.ts`,
   replace the package import of `parseValueByType` with the local one from
   `../engine/uidecorators`, with the comment: switch back to importing from
   `@decaf-ts/ui-decorators` once this branch is merged into main and ui-decorators ships the
   updated function.
3. **Expected type agrees — `translate` override in `NgxRenderingEngine`.** The expected type
   must agree: `RenderingEngine.translate('month', false)` (source
   `/home/demerson/development/pdm/decaf/decaf-ts/ui-decorators/src/ui/Rendering.ts:121-165`;
   installed `node_modules/@decaf-ts/ui-decorators/lib/esm/ui/Rendering.js:51-88`) returns
   `'month'`. Add a `translate` override in `src/lib/engine/NgxRenderingEngine.ts` that, when
   `toView` is `false` and `key` is `HTML5InputTypes.MONTH`, delegates to
   `super.translate(HTML5InputTypes.DATE, false)` (returns `'date'`), and otherwise delegates to
   `super.translate(key, toView)` unchanged. Same two comments: move the `month` mapping to
   ui-decorators when this branch is merged into main; revert the override to the package call
   when ui-decorators ships the updated function. Placement is straightforward (one call site,
   `ValidatorFactory.getValidatorProps` calls `NgxRenderingEngine.get().translate`; direct
   `super` delegation, no second mapping path), so it is not flagged.
4. **Scope: `month` only.** `week` and `time` stay as they are; keep the existing `time`
   characterization at `ValidatorFactory.spec.ts:676-689` unchanged.
5. **No ticket in the ui-decorators repo** (the orchestrator handles that). Exact upstream
   changes the local copy carries, so the future move is mechanical:
   - `src/ui/utils.ts`, `parseValueByType`: add `case HTML5InputTypes.MONTH:` beside
     `case HTML5InputTypes.DATE:` (source lines 74-87) so valid `'YYYY-MM'` parses like date.
   - `src/ui/Rendering.ts`, `RenderingEngine.translate`: in the `toView = false` switch (source
     lines 143-165), add `case HTML5InputTypes.MONTH:` beside `HTML5InputTypes.DATE` /
     `DATETIME_LOCAL` / `TIME`, returning `ReservedModels.DATE.name.toLowerCase()`.
   On pickup in ui-decorators: delete `src/lib/engine/uidecorators/utils.ts` and its index
   export, switch `ValidatorFactory`'s import back to `@decaf-ts/ui-decorators`, and remove the
   `NgxRenderingEngine.translate` override. Do not bump packages in this task.

Observation outside the immediate `month` scope, for the owner (not written as a new artifact
because this task's write scope is limited to the two task folders): `week` and `time` fail the
same way, and other unmapped `HTML5InputTypes` members share the raw-fallthrough class.

## Files to touch

- `src/lib/engine/uidecorators/utils.ts` (new — local `parseValueByType` copy + month case)
- `src/lib/engine/uidecorators/index.ts` (edit — export `./utils`)
- `src/lib/shared/ValidatorFactory.ts` (edit — local import + switch-back comment)
- `src/lib/engine/NgxRenderingEngine.ts` (edit — `translate` override for `month`)
- `src/lib/shared/ValidatorFactory.spec.ts` (edit — red spec for month + translate)

## Complexity

- Score: 4
- Justification: 5 files (4 production + 1 spec), ~4 new checks, 0 one-way doors (temporary
  local copies carry explicit removal comments), isolated surfaces; the shared engine surface
  (`translate` override) is covered by rerunning `src/lib/engine/contract/` specs plus one
  full suite at the final head.

## Tokens

- planner r1: not available
- planner r2: not available

STATUS: DONE

---

## Implementer report (BUG-14-12-2026-05)

**Base commit:** 650faf82d66ac49a64f71d2a4f43898608de119e (planner base). Worktree HEAD at start of implementer run: fd63c0b4.

### Commits (task/c31ee946)

- `afd1f76` DECAF-26 test(validation): reproduce month field type validation failure (red spec, Status: in progress)
- `cf326f7` DECAF-26 fix(validation): parse month fields as dates in local type validation (Status: in review)
- `caad352` DECAF-26 chore(artifacts): record week/time validator bug and package test build ticket (BUG-06 + TICKET-17 files)

### Changed files

- `src/lib/shared/ValidatorFactory.spec.ts`: new describe `month input type through the generic type validator` (2 cases: translate month to `date`; valid `'2026-12'` passes TYPE spawn). Existing `time` characterization (lines ~676-689) untouched.
- `src/lib/engine/uidecorators/utils.ts` (new): local TypeScript copy of `parseValueByType` with `HTML5InputTypes.MONTH` in the date branch; private `parseToNumber`, `escapeHtml`. TSDoc on all symbols. Temporary-copy comment above `parseValueByType`.
- `src/lib/engine/uidecorators/index.ts`: `export * from './utils';`.
- `src/lib/shared/ValidatorFactory.ts`: `parseValueByType` now imported from `../engine/uidecorators`, removed from the `@decaf-ts/ui-decorators` import; switch-back comment.
- `src/lib/engine/NgxRenderingEngine.ts`: `override translate(key, toView = true)`; `month` with `toView=false` maps to `super.translate(HTML5InputTypes.DATE, false)`; otherwise `super.translate`. TSDoc. Temporary comment.
- Evidence (task folder): `evidence/after-scoped-green.log`, `evidence/after-repro-raw.log`, `evidence/after-repro.log`, `evidence/after-lint.log`, `evidence/after-full-suite-raw.log`, `evidence/after-full-suite.log`, `evidence/after-build-lib-raw.log`, `evidence/after-package-specs-raw.log`, `evidence/after-package-specs.log`.

Documented symbols: `parseValueByType` (utils.ts), `parseToNumber`, `escapeHtml` (private, TSDoc), `NgxRenderingEngine.translate` (override), `ValidatorFactory` import comment. `utils.ts` is not re-exported from `public-apis.ts` directly; reaches the public barrel through `engine/uidecorators/index.ts`.

Throwaway repro spec deleted from `src/` (confirmed: no `__repro*` file remains).

### REPRO.md output

Before (HEAD 650faf8, from planner, `evidence/repro-output-raw.log`):
```
MONTH_VALID_VALUE_ERRORS={"type":true}
MONTH_TRANSLATE="month"
MONTH_SUBTYPE_DATE_VALID=null
MONTH_SUBTYPE_DATE_INVALID={"date":true}
MONTH_SUBTYPE_MONTH={"month":true}
WEEK_VALID_VALUE_ERRORS={"type":true}
TIME_VALID_VALUE_ERRORS={"type":true}
DATE_VALID_VALUE_ERRORS=null
Test Files  1 passed (1)
Tests  5 passed (5)
```

After (this head, `evidence/after-repro.log`):
```
MONTH_VALID_VALUE_ERRORS=null
MONTH_TRANSLATE="date"
MONTH_SUBTYPE_DATE_VALID=null
MONTH_SUBTYPE_DATE_INVALID={"date":true}
MONTH_SUBTYPE_MONTH={"month":true}
WEEK_VALID_VALUE_ERRORS={"type":true}
TIME_VALID_VALUE_ERRORS={"type":true}
DATE_VALID_VALUE_ERRORS=null
Test Files  1 failed (1)
Tests  1 failed | 4 passed (5)
```
The single failing test is the repro's own first assertion `expect(err).toEqual({ type: true })` (the broken state). It fails by design now that the broken state is gone. Month valid value returns `null`. The `hasErrors` ERROR log line in the subtype-month case is pre-existing (present in `repro-subtype-variants.log`).

### Gates (command, result, duration)

1. Red scoped run (before fix): `npm run test:fast -- --include='lib/shared/ValidatorFactory.spec.ts' --include='lib/engine/contract/*.spec.ts'`. Two new month tests failed for the intended reason:
   - `translates month to the date expected type`: `AssertionError: expected 'month' to be 'date'`
   - `accepts a valid month value under the TYPE spawn like a date field`: `expected { type: true } to be null`
   Other 241 tests passed.
2. Green scoped run (same command, after fix): `Test Files 25 passed (25)`, `Tests 243 passed | 1 todo (244)`, `Duration 8.00s`, exit 0. Wall time ~36 s (`after-scoped-green.log`).
3. `npx tsc -p tsconfig.spec.json --noEmit`: exit 0.
4. `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`: 1 error, pre-existing, not from this change: `src/harness-ui/testing/harness-ui-testing.ts(1310,5): error TS2304: Cannot find name 'expect'`. File untouched since 799b5038. Already tracked in `workdocs/ai/artifacts/TICKET-14-12-2026-14-harness-ui-testing-tsc-expect-missing.md`. Not fixed (out of scope).
5. `npm run lint`: exit 0, "All files pass linting." (`after-lint.log`), ~14 s.
6. REPRO after fix: see above.
7. Full suite `npm run test:fast` (after waiting for other vitest runs): `Test Files 2 failed | 477 passed (479)`, `Tests 7485 passed | 66 skipped | 1 todo (7552)`, `Duration 116.88s`. The 2 failures are `tests/package/bare-host-install-hygiene.spec.ts` and `tests/package/bundle-isolation.spec.ts`, both `expected false to be true` at `fs.existsSync(DIST_LIB)`: `dist/lib` was absent. Not related to the month change. Filed as `TICKET-14-12-2026-17-package-tests-need-built-dist-lib.md`.
8. `npm run build:lib` (after full suite, waiting for other jobs): exit 0 (`Build at: 2026-12-14T21:40:55.997Z - Time: 43221ms`, `after-build-lib-raw.log`). Confirms the new barrel export packages cleanly.
9. Package specs re-run after build (`npm run test:fast -- --include='../tests/package/bare-host-install-hygiene.spec.ts' --include='../tests/package/bundle-isolation.spec.ts'`): `Test Files 2 passed (2)`, `Tests 66 passed (66)`, `Duration 4.16s`. Full-suite red state for these two is therefore environmental (dist missing) and passes once dist exists.

No `test:all`, `npx vitest`, `ng serve`, or `test:app` run (src/app untouched).

### Findings filed (outside task scope)

- `workdocs/ai/artifacts/BUG-14-12-2026-06-week-and-time-html5-types-fail-generic-t.md`: week and time fail the TYPE validator with `{type:true}`; same raw fall-through class for other unmapped HTML5 types. Not fixed (not in month scope).
- `workdocs/ai/artifacts/TICKET-14-12-2026-17-package-tests-need-built-dist-lib.md`: the two package specs need `dist/lib`.
- Pre-existing tsc error: already tracked (TICKET-14-12-2026-14).

### Deviations

- Red spec does not assert `week` behaviour. The brief said "week and time stay unchanged"; asserting the broken `{type:true}` for week would cement a bug. Week left unchanged in code; `time` characterization untouched. Flagged below.
- Evidence naming: scoped log saved as `after-scoped-green.log` (brief asked `after-*`).

### Flagged decisions

- DECISION FLAGGED FOR REVIEW: no week assertion in the red/green spec vs asserting current week behaviour — chose not to pin a bug; week tracked in BUG-06.
- DECISION FLAGGED FOR REVIEW: `utils.ts` imports `type FieldProperties` inline alongside `HTML5InputTypes` (mixed import). The global typescript skill prefers separate `import type`; `ValidatorFactory.ts` already mixes them, so kept the file's convention. Not changed (fix commit already on branch).
- DECISION FLAGGED FOR REVIEW: lefthook pre-commit (graphify update) staged `graphify-out/GRAPH_REPORT.md` and `graphify-out/graph.json` into commits `afd1f76`, `cf326f7`, `caad352`. Accepted as the repo's expected graphify churn per AGENTS.md; no separate commit made.
- DECISION FLAGGED FOR REVIEW: `src/assets/core.css` shows as modified in the worktree (tailwind output regenerated by build/test). Not mine to revert (shared worktree) and not committed.
- DECISION FLAGGED FOR REVIEW: the TICKET-13 pin-component files were mid-edit during this run; the repro and full-suite runs were retried after `pin.component.ts`/`theme.ts` appeared. No pin file touched or staged by this task.
- Skill loading: `decaf-angular-testing` and `decaf-angular-renderer` invocations returned "Unknown skill"; SKILL.md read directly from `workdocs/ai/skills/`, per the prompt. `typescript` loaded via Skill.

- Cleanup: throwaway repro spec `src/lib/shared/__repro-month-14-12-2026-05.spec.ts` removed (coordinator request); `git status --short src/lib/shared` is clean for it.

## Tokens

- implementer: not available

STATUS: DONE
