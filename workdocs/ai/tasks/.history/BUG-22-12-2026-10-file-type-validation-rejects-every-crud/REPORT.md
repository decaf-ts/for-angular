# REPORT - BUG-22-12-2026-10-file-type-validation-rejects-every-crud

**Base commit:** aba5be8f

**Route:** bug. **Order:** after TICKET-22-12-2026-04. It shares no source file with BUG-22-12-2026-11 or TICKET-22-12-2026-05, so it can run in parallel with either one.

## Playbook: bug-fix

Reproduced 2/2 on `/features/form-elements`. `small-fix` would fit the size, but this planner run may not change source. No source file was changed. `evidence/` and both prompts are local (git-ignored); what matters is repeated here.

## Reproduction

Correct state: a chosen file leaves the control `VALID`. Broken state: `INVALID` with `{"type":true}`. Both runs gave the same result:

| Field | Control value | Status |
| --- | --- | --- |
| crud-field, single | data URL string | `INVALID {"type":true}` |
| crud-field, `multiple` | JSON string of data URLs | `INVALID {"type":true}` |
| `ngx-decaf-file-input` without crud-field | data URL string | `VALID` |

Judge by the control status, not by the message: since `6a5897af` the message appears only after blur (see BUG-22-12-2026-11).

## Hypotheses

- **H1: the type validator compares a string with `file`. Confirmed.** `ValidatorFactory.getValidatorProps` (`ValidatorFactory.ts:295`) asks `NgxRenderingEngine.translate('file', false)` for the JavaScript type. Neither the override (`NgxRenderingEngine.ts:445`) nor the package method knows `file`, so it returns `'file'`, and no value has that type. Confirmed in the running page: with `translate('file', false)` replaced in memory by `'string'`, both controls became `VALID` and no error was left on them. The other fields kept their `required` errors.
- **H2: another validator (`list`) also rejects the multiple value. Dropped.** After the same replacement the multiple control has no error.
- **H3: `valueType: 'files'` needs its own case. Dropped.** `parseValueByType` turns a `FileList` or a `File[]` into a string before the check. Both were `VALID` with the replacement.
- **H4: `getFieldType` is the cause, as the artifact suggests. Partly.** It has no `file` case, but the type table is `translate`.

The unwrapped field is valid because that form does not register the `type` validator.

## Proposals

The planner runs as a subagent and wrote them itself.

- **P1, minimal and local:** map `file` to string in `ValidatorFactory.getFieldType`, beside `checkbox`. It works on the same path, but it hides the real type from every validator, and `checkbox` is there only because its value can be a boolean or a string.
- **P2, at the boundary:** map `file` to string in `NgxRenderingEngine.translate(key, false)`, beside `month`, `week` and `time`. **Chosen.**
- **P3, structural:** a real file validator (data URL, JSON list, `FileList`). New behaviour and new error messages. `accept` and `maxFileSize` already check the file when it is chosen.

## Decision

**P2.** `translate` is the one table from HTML input types to JavaScript types, and BUG-14-12-2026-05 and -06 fixed the same defect there. `ValidatorFactory.ts:295` is its only caller with `toView = false`, so the reach is the type validator alone. `file-upload` already declares its value as text (`subType` locked to `'text'`), which agrees with string.

Limit: a `FileList` is checked after it became a string, so the type check cannot reject a wrong object. The same is true for every other text type today.

No owner decision is needed.

## Baseline

At `ac62bfe0` plus uncommitted work of other sessions: 7 files, 327 passed (ValidatorFactory, NgxRenderingEngine, crud-field, crud-field-multiple-fieldset, NgxFormService, form-field directive, file-upload). Lint: exit 0. tsc lib and spec: exit 0 at `4368f75a` plus uncommitted work of other sessions. The implementer takes the file-input and contract counts once, after TICKET-04 lands.

## Complexity
- Score: 3
- Justification: one branch in one method and one spec; no one-way door; shared code, but a single caller.

## Regression test

`required`: shared code and a live defect that no test sees. New cases in `src/lib/shared/ValidatorFactory.spec.ts`: a `file` field accepts a data URL, a JSON list, a `FileList` and a `File[]`, and stays required when empty.

## Implementation

Start gate held: TICKET-22-12-2026-04 landed at `4be758de`; the engine and spec code was re-read at that head.

**Changed and why.** `NgxRenderingEngine.translate(key, false)` now maps `file` to `string`, beside `week` and `time`, so the generic type validator expects the string a file value is (data URL or JSON string of data URLs). Doc comment updated. The view-side `translate('file')` still returns `file`.

**Files.** `src/lib/engine/NgxRenderingEngine.ts`, `src/lib/shared/ValidatorFactory.spec.ts`. No file outside the list.

**Commits.**
- `b27d7a52` DECAF-26 test(validation): reproduce file field rejected by the type validator
- `2f6952f2` DECAF-26 fix(validation): map the file input type to string for the type validator

**Failing test first.** Before the fix: 6 failed (translate, data URL, JSON string, FileList-like, File[] and the `it.each` file row), 574 passed in the net of 33 files. Skip of undefined/null and `required` on an empty file passed before and after.

**After.** Net of 33 files: 580 passed, 1 todo, 0 failed. `npm run test:app`: 68 files, 398 passed. tsc lib and spec: exit 0. Lint (`rtk proxy npm run lint`): exit 0. `evidence/after-repro.txt`: every line `VALID`, `errors: null`, two runs (crud single, bare single, crud multiple).

**Deviations.** None. **Flagged decisions.** None.

## Tokens

not available
