---
author: claude/claude-fable-5 (glm-5.3-flash runtime)
session: 79a81774-60c8-43eb-a971-8d516c7752d3
date: 2026-09-28
---

# TICKET — Spec coverage for `customTypes` validation through `ValidatorFactory` (ValidationKeys.TYPE path)

## Context

The task was fixing a failing spec in `src/lib/engine/ValidatorFactory.spec.ts`. The test
`validates list item types through the factory` was deleted on 2026-09-28 after upstream
investigation showed list item validation happens at model level (`Model.hasErrors` +
`ListValidator`), never through `ValidatorFactory` — upstream `for-angular` never wires
`ValidationKeys.LIST` into the factory. The user then identified the correct engine-side
target: validating `customTypes` through the `ValidationKeys.TYPE` path.

## What is missing

There is NO spec coverage anywhere in this repo for validating `customTypes` (the
`@type(...)` decorator metadata `{ customTypes: [Constructor...] }` from
`@decaf-ts/decorator-validation`) through `ValidatorFactory.spawn(fieldProps,
ValidationKeys.TYPE)`.

Unverified mechanics that the spec must probe before asserting:

- The `TypeValidator` (decorator-validation
  `src/validation/Validators/TypeValidator.ts:92-112`) reads `options.customTypes` at the
  TOP LEVEL of its options.
- `ValidatorFactory.getValidatorProps` (src/lib/engine/ValidatorFactory.ts:245-254) nests
  the value under `{ [ValidationKeys.TYPE]: value }`.
- `fieldProps.type` collides with the HTML `type` string (e.g. `'text'`).

Whether the TYPE path with `customTypes` actually works through the factory today is
unverified — run the probe first, then assert real behavior.

## What currently stands in its place

Nothing. The deleted LIST factory test was the closest thing and was removed (correctly —
wrong target). The path is live in the form flow: `NgxFormService.validatorsFromProps`
(src/lib/services/NgxFormService.ts:822-838) spawns every supported validation key found in
props, including `type`.

## Reference behavior (what "done" looks like)

Upstream `decorator-validation/tests/e2e/validation.e2e.test.ts` covers `@type`/`customTypes`
only at MODEL level, not through the Angular factory. `ui-decorators` has no test either
(only a mocked record in `tests/unit/graph/schema-derivation.test.ts:131`).

This ticket is to author the first spec proving how `customTypes` must behave through
`ValidatorFactory.spawn(..., ValidationKeys.TYPE)` in this repo:

- A model-typed field (`customTypes = [ModelClass]`) should validate instance type through
  the factory path.
- The `props.type` string collision and CSV flattening behavior must be documented if they
  interfere.

## Suggested starting point

Extend `src/lib/engine/ValidatorFactory.spec.ts` — the `enum and list validators` describe
block, or a new `type validators` describe — with the `customTypes` scenarios. Verify
against real behavior first (run the probe before asserting).

Reference files:

- `src/lib/engine/ValidatorFactory.ts` (`resolveValidatorKeyProps`, `getValidatorProps`)
- `src/lib/services/NgxFormService.ts:822` (`validatorsFromProps`)
- `node_modules/@decaf-ts/decorator-validation` — `TypeValidator`

## Resolution

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in
the same change that completes it.
