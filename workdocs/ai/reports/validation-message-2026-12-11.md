# validationMessage without subType — implementation report (2026-12-11)

Owner decision: a field's `validationMessage` must work WITHOUT `subType`; with no `subType` the
message applies to the field's OWN type validation. Nothing else changes.

## Files changed and why

| File | Change |
| --- | --- |
| `src/lib/shared/ValidatorFactory.ts` | `spawn`: added `const ownType = key === UIKeys.TYPE && !subType && typeof validationMessage === 'string';` and widened the gate to `if (validationMessage && (customValidator || ownType)) Object.assign(props, { message: validationMessage });` (the `validationMessage` const moved above `ownType`, out of the `try`). Validator resolution untouched (`getFieldType`, `resolveValidatorKeyProps`, `isTypeBasedValidation`, `getValidatorValue`, `getValidatorProps` byte-identical). `spawn` JSDoc states the rule. Verified: `spawn` gate previously at lines 103 and 122–125. |
| `src/lib/directives/form-field/form-field.directive.ts` | JSDoc of the `validationMessage` input (line ~341) now states the rule (with `subType`: message of that validator; without: message of the field's own type validation; other validators keep their own messages; non-string ignored on the own-type path). |
| `src/lib/shared/ValidatorFactory.spec.ts` | New top-level `describe('validationMessage')` with 11 tests (list below). |
| `src/lib/directives/form-field/form-field.directive.spec.ts` | 2 tests next to the existing "renders a custom validationMessage without translating it" (line ~422). |
| `src/lib/components/crud-field/README.md` | Behavior-contract bullet stating the rule, the never-default-subType warning and the proof pointer. |
| `workdocs/ai/skills/decaf-angular-renderer/references/decorators-engine-contract.md` | One rule-to-proof row in section 1, after the "Validators become props" row. |
| `src/stories/crud-field.stories.ts` | `buildEmailFormState` helper + ONE story `Validation message` (id `components-crud-field--validation-message`): the same invalid email field side by side, left without `validationMessage` (canvas default) and right with the custom sentence; `@summary` enumeration updated. No host component; render-only like the neighbouring `Validation error` story (L-294 safe: no args). |

Owner's uncommitted files were not touched: `src/stories/crud-form.stories.ts`,
`crud-wizard.stories.ts`, `fieldset.stories.ts`, `src/app/AppRoutes.ts`,
`workdocs/ai/project/instructions.md`, `workdocs/ai/reports/flexmode-input-2026-12-11.md`,
`workdocs/ai/reports/flexmode-shots/`, `workdocs/ai/artifacts/BUG-11-12-2026-07-*.md`.

## New tests

`ValidatorFactory.spec.ts` → `describe('validationMessage')` (fixture class
`ValidationMessageProbeModel`; MESSAGE = 'Please enter a valid value'):

1. `carries the message on the own type error of a $type field` — it.each `email`/`url`/`password`,
   invalid value, exact object `{ email|url|password: MESSAGE }`, valid value → `null`.
2. `carries the message when the value fails the field own type check (text receiving a boolean)` —
   exact object `{ type: 'Text values only' }`, valid text → `null`.
3. `carries the message when a customTypes value fails the model type check` — exact object
   `{ type: 'Must be a probe instance' }`, valid instance → `null`.
4. `keeps a date field on its own date validator: the type spawn stays null and the date error
   keeps its key` — TYPE spawn `null` for a parseable date; DATE-key spawn keeps
   `{ date: true }` (message does not leak), valid date → `null`.
5. `keeps the bare $errorKey error without a validationMessage` — it.each email/url/password,
   exact `{ key: true }`, valid → `null`.
6. `keeps the bare date error without a validationMessage` — `{ date: true }`, valid → `null`.
7. `keeps the subType behaviour: the message still rides the custom email validator` —
   `{ email: 'Invalid email' }`, valid → `null`.
8. `never leaks the message into the $key validator` — it.each `required`/`min`/`max`/
   `minlength`/`maxlength`/`pattern` with a string message set and no subType: exact
   `{ key: true }`, valid → `null`.
9. `ignores a non-string validationMessage on the own type path` — array message, email invalid →
   `{ email: true }`, valid → `null`.
10. `keeps a $type field valid with a validationMessage set` — it.each `number` (5), `checkbox`
    (`true` and `'true'`), `select` (`'a'`), `textarea` (`'some text'`) → `null`.
11. `keeps the pre-existing time behaviour unchanged under the type spawn` — with message the
    own-type failure carries it (`{ type: MESSAGE }`), without it stays `{ type: true }`.

`form-field.directive.spec.ts` (full production chain: NgxFormService.addControlFromProps →
ValidatorFactory → getErrors → real catalogs):

12. `renders a custom validationMessage without a subType from the field own type validation` —
    type `email`, invalid value → exact `* Please enter a valid email address`.
13. `keeps the translated required message when a validationMessage is set without a subType` —
    `required: true` + message + empty value → exact `* This field is required.` (no leak).

No existing test was weakened or edited. Library specs import no `src/app` models.

## Before/after proof of the regression tests

Change stashed with `git stash push -- src/lib/shared/ValidatorFactory.ts` (restored with
`git stash pop`; never `git stash drop`).

Factory spec, AFTER (change applied):

```
Test Files  1 passed (1)
     Tests  65 passed (65)
```

Factory spec, BEFORE (source stashed) — only the 5 new-behaviour tests fail plus the time pin
(whose with-message assertion requires the change); every regression guard (items 5–10 above)
passes BEFORE and AFTER:

```
× carries the message on the own type error of a 'email' field
× carries the message on the own type error of a 'url' field
× carries the message on the own type error of a 'password' field
× carries the message when the value fails the field own type check (text receiving a boolean)
× carries the message when a customTypes value fails the model type check
✓ keeps the subType behaviour: the message still rides the custom email validator
✓ never leaks the message into the 'required' | 'min' | 'max' | 'minlength' | 'maxlength' | 'pattern' validator
✓ keeps the bare ... error without a validationMessage (email, url, password, date)
✓ ignores a non-string validationMessage on the own type path
✓ keeps a 'number'|'checkbox'|'select'|'textarea' field valid with a validationMessage set
× keeps the pre-existing time behaviour unchanged under the type spawn   (pins the AFTER state)
     Tests  6 failed | 59 passed (65)
```

Directive spec, AFTER: `Tests 54 passed (54)`. BEFORE (factory stashed):

```
× renders a custom validationMessage without a subType from the field own type validation
     Tests  1 failed | 53 passed (54)
```

(the failing one IS the new behaviour; the required-no-leak test passes before and after).

Empirical grounding: a throw-probe spec (L-177) dumped pre-change spawn results for every
scenario; deleted after use. Key findings: `date` via the TYPE spawn returns `null` for garbage
values (Invalid Date still matches the translated `'date'` type), and `time` fails the TYPE spawn
for every filled value (pre-existing; `parseValueByType` has no `time` case).

## Quality gates

| # | Gate | Result | Output tail |
| --- | --- | --- | --- |
| 1 | `npm run lint` | PASS | `All files pass linting.` |
| 2 | `npx tsc -p tsconfig.app.json --noEmit` | PASS | exit 0, no output |
| 3 | `npx tsc -p tsconfig.spec.json --noEmit` | PASS | exit 0, no output |
| 4 | `npm run test:fast` | PASS with the ONE known failure | `Test Files 1 failed \| 427 passed (428)` / `Tests 1 failed \| 6630 passed \| 1 skipped \| 1 todo (6633)` — the failure is `src/gantt/components/gantt/gantt.component.spec.ts > DcfGanttComponent > detail fields > shows the rejection reason next to the field and emits the rejection output` (BUG-11-12-2026-07, untouched, open owner ticket) |
| 5 | `npm run test:app` | PASS | `Test Files 57 passed (57)` / `Tests 359 passed (359)` |
| 6 | `npm run build:lib` | PASS | `✔ Built @decaf-ts/for-angular` (+ entry points), `dist/lib` written |
| 7 | `npm run storybook:build` | PASS | `Storybook build completed successfully` → `dist/storybook/for-angular` |

Gates ran one at a time; no heavy jobs in parallel; no Playwright in the gates. Nothing was
BLOCKED BY AUTO MODE. Before the gates the Storybook dev server used for screenshots was stopped
by its process group (`kill -TERM -<pgid>`; port 6006 confirmed down; the app server on 8110 was
already up before this session and was reused, not restarted).

## src/assets/core.css

NOT changed (absent from `git status`).

## Screenshots

- Before (factory change stashed, both sides show the canvas default):
  [before-validation-message.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/validation-message-shots/before-validation-message.png) — probe log `PHASE=before rawKeyCount=2 customShown=false`
- After (change applied, right side carries the custom sentence):
  [after-validation-message.png](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/reports/validation-message-shots/after-validation-message.png) — probe log `PHASE=after rawKeyCount=1 customShown=true`

Viewport 1440x900, `chromium.launch({ channel: 'chrome' })`, run from the repo root through
`node --input-type=module`.

## Flagged decisions

`DECISION FLAGGED FOR REVIEW: date proven as "TYPE spawn stays null, DateValidator keeps { date: true }" vs asserting { type: <message> } for date - parseValueByType yields Date instances that match the translated 'date' type even for garbage values, so a date field cannot produce a TYPE-key error object; its error surfaces through the separate DateValidator under the 'date' key where the message must not leak (asserted before AND after).`

`DECISION FLAGGED FOR REVIEW: time pinned as the unchanged pre-existing own-type failure (now relabelled by the message when one is declared) vs "valid value returns null" - no value validates a time field through the TYPE spawn (parseValueByType has no 'time' case; translate maps time -> date), which holds BEFORE the change (probe: { type: true } for '10:30' and for a Date instance); number, checkbox, select and textarea prove the never-"always invalid" intent with null results.`

`DECISION FLAGGED FOR REVIEW: story left side asserted against the canvas's raw-key rendering vs repairing the storybook preview i18n loader - the loader 404s inside the canvas (pre-existing), so the default renders as '* errors.email' exactly like the neighbouring Validation error story ('* errors.minlength'); the catalog keys exist (src/lib/i18n/data/en.json has errors.email = "This field must be a valid email address.") and translate correctly in the app.`

## Where to validate

- Storybook: **Components/Crud Field → Validation message**, id
  `components-crud-field--validation-message` (dev server: `npm run storybook`, then
  `http://localhost:6006/?path=/story/components-crud-field--validation-message`).
- What to see: two invalid email fields side by side, both red-bordered with `not-an-email`.
  LEFT (no `validationMessage`): the field's default own-type error — in the app it translates to
  "This field must be a valid email address."; in the storybook canvas it shows the raw key
  `* errors.email` (canvas i18n loader 404, same as the neighbouring `Validation error` story).
  RIGHT (with `validationMessage`): the custom sentence `* Please enter a valid work email`,
  rendered literally without translation.
- Regression to confirm while there: `Validation error` (existing story) still renders its
  minlength error; a `required` failure with a `validationMessage` still shows the translated
  required message (covered by test 13).

STATUS: DONE
