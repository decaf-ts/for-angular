# REPORT — BUG-11-12-2026-05 login password message

**Base commit:** c2b6efe23f3368a7e1adb0a06bf96d9e2c3fffcd

## Complexity

**Score:** 2

**Justification:** the expected delivery is one regression spec in an existing spec file (plus one optional second
assertion), with a fallback of one guarded change inside `DcfFormFieldDirective.getErrors()` — one production file,
no public API change, no data or contract migration, no one-way door. Regression risk is contained: the message
pipeline is shared by 13 error renderers, but the spec pins the shared decision rather than any of them.

---

<!-- The implementer writes the completion report below. Keep every section above unchanged. -->

## What was changed and why

The base commit already shows the required message on an empty value: the repro in the artifact does not
reproduce after the error-display rework (`6362c39e`, `55ccd7f0`, `157467b8`), and NO production change was
needed. The delivery is the regression pin that freezes the behaviour:

1. `DcfFormFieldDirective` spec table (`it.each` message battery): new row with the model-derived shape
   `{ name, path, type: 'password', required: true }` + `''` => `* This field is required.`. This is the exact
   shape `LoginForm.password` produces (`@password()` before `@required()`), so it proves `required` wins over
   the type/pattern validator on an empty value even though `type` is registered first.
2. `DcfCrudFieldComponent` spec: one test with
   `new FormControl('', [Validators.required, Validators.pattern(patternValidators['password'])])` asserting the
   rendered `[role="alert"]` text follows the CURRENT value: `''` => required, `'weak'` => pattern, `''` =>
   required again. Before this change the suite only had a `required` + `maxLength` pair, and `maxLength` never
   fails on `''`, so two validators failing on different values were not covered.

Verified root-cause reading: `NgxFormService.validatorsFromProps` registers in `Object.keys(props)` order (type
before required here), and the password validator is the Decaf pattern validator, which skips empty values —
presence belongs to `required`. The artifact's symptom matches the previous cache-first template order
(`errorMessage || getErrors()`), which froze the pattern message until the value changed again; the current
`getErrors() || errorMessage` order (F4) is what makes the message follow the value.

## Deviations

- Step 2c (optional `src/app/pages/login/login.page.spec.ts` assertion) was written and then REVERTED: the
  `npm run test:app -- --include='**/login.page.spec.ts'` gate was denied twice by the auto-mode permission
  classifier. An unverified app spec was not left in the tree. The route's behaviour stays proved by the
  browser evidence below (`/login` and `/login-form`) and by the library specs that own the decision.
- The crud-field test asserts message fragments (`toContain('required')` / `toContain('pattern')`) instead of the
  exact translated text: that spec's TestBed loads `TranslateModule.forRoot()` without the app catalogs, so the
  rendered text is `* errors.required` / `* errors.pattern`. The exact text (`* This field is required.`) is
  pinned by the form-field spec row, which loads the real catalogs.

## Difficulties

- The crud-field test drives the control directly, so the status stays `INVALID` across `''` -> `'weak'` -> `''`
  and no control event marks the OnPush view. The test re-checks the view through a `label` input change (the
  pattern already used by the neighbouring "replaces the message" test); `fixture.changeDetectorRef.markForCheck()`
  was tried first and did not refresh the binding. A temporary probe (L-177 technique) confirmed the control
  errors and `getErrors()` already returned `pattern` while the DOM still showed the stale text, which isolated
  the problem to the test's change detection, not to production code.
- Initial `TS4111` while importing `patternValidators` (`Record<string, RegExp>` index signature): fixed with
  `patternValidators['password']`.

## Flagged decisions

DECISION FLAGGED FOR REVIEW: should the crud-field regression test load the real i18n catalogs to assert the exact
translated messages? | alternatives: A) load the catalogs (heavier TestBed setup, exact text) | B) keep fragment
assertions in this spec and exact text in the form-field spec (chosen) — the form-field spec already loads the
real catalogs and owns the exact-message battery, so B avoids duplicating that wiring in a second component spec.

## Changed files

- [form-field.directive.spec.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/directives/form-field/form-field.directive.spec.ts) — one new row in the message `it.each` table.
- [crud-field.component.spec.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/crud-field/crud-field.component.spec.ts) — one new test + `patternValidators` import.
- [REPORT.md](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/tasks/BUG-11-12-2026-05-login-password/REPORT.md) and `evidence/`.

No production file changed. Documented symbols: none changed (specs only; the new test carries the regression
comment).

## Gates

| Gate | Command | Result | Duration |
| --- | --- | --- | --- |
| Library specs | `npm run test:fast -- --include='**/form-field.directive.spec.ts' --include='**/crud-field.component.spec.ts'` | 93 passed, 2 files, 0 failed | test time 2.6 s (build ~21 s) |
| App spec (optional 2c) | `npm run test:app -- --include='**/login.page.spec.ts'` | DENIED by the auto-mode permission classifier (twice); step 2c reverted | n/a |
| Lint | `rtk proxy npm run lint` | exit 0 — "All files pass linting." | n/a |
| Browser | playwright MCP, live server on `http://localhost:8110` | see below | n/a |

Forbidden gates (full suite, builds, storybook) were not run, per the task.

## Browser evidence

Live server reused on `http://localhost:8110` at base commit `c2b6efe2` (no production change, so BEFORE and
AFTER shots are the same state). Alert texts read from the DOM, not only from the screenshots.

| Claim | BEFORE | AFTER | DOM text |
| --- | --- | --- | --- |
| `/login`, both fields empty, click login | [before-login-empty-submit-wide-light.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/tasks/BUG-11-12-2026-05-login-password/evidence/before-login-empty-submit-wide-light.png) | [after-login-empty-submit-wide-light.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/tasks/BUG-11-12-2026-05-login-password/evidence/after-login-empty-submit-wide-light.png) | two alerts: `* This field is required.` |
| `/login`, `abc` typed in password | [before-login-invalid-typed-wide-light.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/tasks/BUG-11-12-2026-05-login-password/evidence/before-login-invalid-typed-wide-light.png) | [after-login-invalid-typed-wide-light.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/tasks/BUG-11-12-2026-05-login-password/evidence/after-login-invalid-typed-wide-light.png) | password alert: `* Password must be at least 8 characters and contain one of number, lower and upper case letters, and special character (@$!%*?&_-.,)` |
| `/login`, password cleared (select all + Delete) | [before-login-cleared-required-wide-light.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/tasks/BUG-11-12-2026-05-login-password/evidence/before-login-cleared-required-wide-light.png) | [after-login-cleared-required-wide-light.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/tasks/BUG-11-12-2026-05-login-password/evidence/after-login-cleared-required-wide-light.png) | password alert back to `* This field is required.` (value `''`) |
| `/login`, keyboard walk (Tab to password, Enter) | same state as the empty-submit pair above | [after-login-keyboard-empty-submit-wide-light.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/tasks/BUG-11-12-2026-05-login-password/evidence/after-login-keyboard-empty-submit-wide-light.png) | focus confirmed on `input[type=password]`, then two `* This field is required.` alerts |
| `/login-form`, empty submit, ~1280 px light | [before-login-form-empty-submit-wide-light.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/tasks/BUG-11-12-2026-05-login-password/evidence/before-login-form-empty-submit-wide-light.png) | [after-login-form-empty-submit-wide-light.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/tasks/BUG-11-12-2026-05-login-password/evidence/after-login-form-empty-submit-wide-light.png) | two alerts: `* This field is required.` |
| `/login-form`, empty submit, 390 px light | [before-login-form-empty-submit-390-light.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/tasks/BUG-11-12-2026-05-login-password/evidence/before-login-form-empty-submit-390-light.png) | [after-login-form-empty-submit-390-light.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/tasks/BUG-11-12-2026-05-login-password/evidence/after-login-form-empty-submit-390-light.png) | two alerts: `* This field is required.` |
| `/login-form`, empty submit, 390 px dark | [before-login-form-empty-submit-390-dark.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/tasks/BUG-11-12-2026-05-login-password/evidence/before-login-form-empty-submit-390-dark.png) | [after-login-form-empty-submit-390-dark.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/tasks/BUG-11-12-2026-05-login-password/evidence/after-login-form-empty-submit-390-dark.png) | both required messages visible; shot opened and confirmed dark |

Every shot was saved under `evidence/` (never committed).

## Tokens

Implementer: not available — this harness exposes no token counters.

STATUS: DONE
