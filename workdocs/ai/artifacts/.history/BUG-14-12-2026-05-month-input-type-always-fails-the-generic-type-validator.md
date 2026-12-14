---
author: claude/sonnet-5.5
date: 2026-12-14
---

# BUG-14-12-2026-05: a `month` input type always fails the generic type validator

## Symptom

A decorated crud-field with `type: HTML5InputTypes.MONTH` always fails the library's generic type validation. The control carries `{"type": true}` on every value, so the hosting crud-form can never submit. A consumer application driving the library's forms from handlers hit this while using a month picker field on an otherwise valid form.

`subType` does not help either (see Root cause).

## Root cause

The field type resolves through `ValidatorFactory.spawn` (`src/lib/shared/ValidatorFactory.ts:113`). For the `type` validation key, `ValidatorFactory.resolveValidatorKeyProps` (`src/lib/shared/ValidatorFactory.ts:260`) decides between pattern-backed and generic validation via `ValidatorFactory.isTypeBasedValidation` (`src/lib/shared/ValidatorFactory.ts:189`). That function only accepts a type when it is listed in `patternValidators` (`src/lib/shared/constants.ts:62`, which holds only `password`, `email`, `url`) or when `customTypes` is set. `month` is neither, so the generic path runs and `ValidatorFactory.getValidatorProps` (`src/lib/shared/ValidatorFactory.ts:288`) seeds the validator options with `NgxRenderingEngine.get().translate(value, false)`.

The engine's reverse type translation has no `month` mapping. The `toView = false` branch of `RenderingEngine.translate` maps `date`, `datetime-local` and `time` to the `date` reserved model, and the other listed HTML types to `string`/`number`/`boolean`, but `month` falls through and is returned unchanged (`RenderingEngine.translate`, `@decaf-ts/ui-decorators`, `node_modules/@decaf-ts/ui-decorators/lib/esm/ui/Rendering.js:51`). The generic `TypeValidator` then receives `type: 'month'`, a type name no value can match (`TypeValidator`, `node_modules/@decaf-ts/decorator-validation/lib/esm/validation/Validators/TypeValidator.js`), so every value fails with `{"type": true}`.

`subType` does not provide an escape hatch: `ValidatorFactory.spawn` treats a `subType` as a custom validator name (`customValidator = key === UIKeys.TYPE && subType`, `src/lib/shared/ValidatorFactory.ts:126`) and routes it to `Validation.get(validatorKey)` (`src/lib/shared/ValidatorFactory.ts:137`). Unless a validator is actually registered under that name, the lookup fails; it never makes `month` behave like `date`.

## Expected

A `month` input should seed and validate like `date` does: the value should reach the generic type validator under the `date` reserved model (or gain its own satisfiable rule), and a valid month string must not produce `{"type": true}`.

## Workaround

The consumer strips the bogus type validator from the rendered control after render. That workaround belongs to the consumer; the fix belongs here — either a `month` case in the reverse translation path, or a `month` entry alongside `date` in the library's type-resolution rules (`ValidatorFactory.isTypeBasedValidation` / `getValidatorProps`), whichever layer owns the mapping.

## Status

Open. Not fixed in this repository.
