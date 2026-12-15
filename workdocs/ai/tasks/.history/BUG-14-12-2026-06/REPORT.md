# Implementer report — BUG-14-12-2026-06

**Worktree:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/.agents/worktrees/c31ee946`
**Branch:** `task/BUG-14-12-2026-06`

## Files changed

- `src/lib/engine/uidecorators/utils.ts`: local `parseValueByType` copy extended with
  `HTML5InputTypes.WEEK` and `HTML5InputTypes.TIME` cases treated as strings (same string
  escaping as the default string branch); module and function TSDoc and the temporary
  "move back to ui-decorators" comments updated for BUG-14-12-2026-06 beside BUG-14-12-2026-05.
- `src/lib/engine/NgxRenderingEngine.ts`: `translate` override now maps `WEEK` and `TIME` to the
  string expected type (`super.translate(HTML5InputTypes.TEXT, false)`) on `toView = false`,
  next to the existing `month` -> `date` mapping; TSDoc and temporary comments updated.
- `src/lib/shared/ValidatorFactory.spec.ts`: new describe `week and time input types through the
  generic type validator` (translates week/time to `string`; valid `'2026-W50'` and `'10:30'`
  pass the TYPE spawn); the `time` characterization test updated to `keeps a time field valid
  under the type spawn` (valid with and without a validationMessage).
- `src/lib/services/NgxFormService/NgxFormService.spec.ts`: new describe `week and time payload
  shape` checking that `getFormData` returns week `'2026-W50'` and time `'10:30'` unchanged.

## Upstream bug

- `/home/demerson/development/pdm/decaf/decaf-ts/ui-decorators/workdocs/ai/artifacts/BUG-14-12-2026-02-month-week-and-time-html5-input-types-fail-generic-type-validation.md`
  (created, uncommitted; covers `month`, `week` and `time`; no existing artifact covered them).

## Gates

- Red scoped run (before fix):
  `npm run test:fast -- --include='lib/shared/ValidatorFactory.spec.ts' --include='lib/services/NgxFormService/NgxFormService.spec.ts'`
  -> `Test Files 1 failed | 1 passed (2)`, `Tests 3 failed | 98 passed (101)`; failures:
  `expected 'week' to be 'string'` (translate), `expected { type: true } to be null` (week),
  `expected { type: 'Please enter a valid value' } to be null` (time with message).
- Green scoped run (after fix):
  `npm run test:fast -- --include='lib/shared/ValidatorFactory.spec.ts' --include='lib/services/NgxFormService/NgxFormService.spec.ts' --include='lib/engine/contract/*.spec.ts'`
  -> `Test Files 26 passed (26)`, `Tests 275 passed | 1 todo (276)`, exit 0.
- `rtk proxy npm run lint` -> `All files pass linting.`, exit 0.
- `npx tsc -p tsconfig.app.json --noEmit` -> exit 0.
- `npx tsc -p tsconfig.spec.json --noEmit` -> exit 0.
- Full suite `npm run test:fast` -> exit 0, `Test Files 478 passed | 2 skipped (480)`,
  `Tests 7518 passed | 67 skipped | 1 todo (7586)`.
- `rtk proxy npm run lint` (rerun after the commits) -> `All files pass linting.`

## Regression fix of BUG-15-12-2026-01 (commit e62f3a94)

- `src/lib/directives/renderable-component/renderable-component.directive.ts` `subscribeEvents`:
  since f54ce42b the envelope `component` overwrote the payload one, failing
  `renderer.component.spec.ts` REV-06. The payload wins again; the event-name rule is unchanged.
- Scoped run (renderer + renderable directive specs) -> `Test Files 2 passed (2)`,
  `Tests 23 passed (23)`.

## Flagged decisions

- DECISION FLAGGED FOR REVIEW: `week`/`time` parsed in `parseValueByType` with the same string
  handling as the default string branch (`escapeHtml` only for string input, otherwise raw)
  vs always `escapeHtml(value as string)` — chose mirroring the existing text/string path so
  non-string values are not silently coerced into passing the `string` expected type.
- DECISION FLAGGED FOR REVIEW: `translate` maps `week`/`time` via
  `super.translate(HTML5InputTypes.TEXT, false)` (returns `'string'`) vs returning the literal
  `'string'` — chose delegation so the value stays owned by the package's translate mapping.
- The `getFormData` week/time spec passes before and after the fix (values already survived
  unchanged); kept as the requested regression guard.
- Upstream bug file left uncommitted in the `ui-decorators` repository as instructed.

- DECISION FLAGGED FOR REVIEW: the regression fix also lets a payload `isModalChild` win over the
  session value, as before f54ce42b, vs restoring `component` only — chose the full pre-regression
  precedence because f54ce42b changed both.

## Tokens

- implementer: not available

STATUS: DONE
