# Plan — customTypes through the ValidatorFactory TYPE path

## Problem

`ValidatorFactory.spawn(fieldProps, ValidationKeys.TYPE)` cannot validate `@type(ModelClass)`
fields (TICKET-28-09-2026-01). Two defects, both proven by a throwaway probe spec (2026-10-01):

1. `getValidatorProps` sends the validator only `{ type: <html type string> }`; `customTypes`
   never reach the `TypeValidator`, which reads `options.customTypes || options.type`
   (decorator-validation `TypeValidator.js`, `hasErrors`).
2. On that same path the factory calls `NgxRenderingEngine.get().translate(value, false)` — a hard
   engine dependency inside validation. With the engine un-booted the validator **throws**
   ("obj is not a constructor") instead of validating.

The live form flow (`NgxFormService.validatorsFromProps`) spawns every supported key including
`type`, so a `@type(Model)` relation field in a form is either silently mis-validated (engine
booted) or throws (engine not booted).

## Flow

1. `NgxFormService.validatorsFromProps` (src/lib/services/NgxFormService.ts:822) spawns a `type`
   validator when props carry `customTypes` (or the html `type`).
2. `ValidatorFactory.spawn` → `resolveValidatorKeyProps` → early return when `fieldProps.customTypes`
   is present: `props = { [ValidationKeys.TYPE]: <raw html type>, customTypes: [...] }` — the
   engine `translate()` call is skipped and the `TypeValidator` receives `customTypes`.
3. `spawn` validates the raw control value on the customTypes path: `parseValueByType` stringifies
   objects (JSON/CSV), which would corrupt a `@type(Model)` value before `hasErrors` runs.
3. `TypeValidator.hasErrors` prefers `customTypes` over `options.type` (decorator-validation), so
   instance validation now runs against the declared class(es).

## Impact

| Front | What changes |
| --- | --- |
| engine | `resolveValidatorKeyProps` gains a customTypes early-return; no signature changes |
| forms | `@type(Model)` fields in forms validate instance types instead of failing on the html type string |
| spec | ValidatorFactory.spec gains a `customTypes` describe; the deleted LIST test stays deleted |

## Relations

`None - no stored-data shape change`

## Surface

`None - nothing consumed outside` — the factory is library-internal; Angular forms consume the
resulting ValidatorFn.

### Library API

```ts
// unchanged signatures; new behavior when fieldProps.customTypes is present
ValidatorFactory.resolveValidatorKeyProps('type', fieldType, { type: 'text', customTypes: [Model] }, undefined)
// -> { validatorKey: 'type', props: { type: 'text', customTypes: [Model] } }
```

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| Early return in `resolveValidatorKeyProps` building `{ type, customTypes }` props and skipping `getValidatorProps` (no engine call) | `{ validatorKey: 'type', props: { [ValidationKeys.TYPE]: fieldProps[TYPE], customTypes: fieldProps.customTypes } }` | Threading `fieldProps` into `getValidatorProps` and appending there: rejected, the translate() engine call must not run at all on this path. Touching upstream `TypeValidator`: rejected, it already prefers `customTypes` |

## Criteria

### S1: customTypes reach the TypeValidator (P1)

**Acceptance Criteria**

1. WHEN `ValidatorFactory.spawn({ customTypes: [M] }, ValidationKeys.TYPE)` validates a value THEN an instance of `M` SHALL pass, a plain object with the same shape SHALL fail, and a primitive SHALL fail
2. WHEN the props also carry an html `type` (collision, e.g. `'text'`) THEN the customTypes SHALL still win (instance passes, primitive fails) and the html type SHALL remain under `props.type`
3. WHEN the value is `undefined` or `null` (an empty control) THEN the validator SHALL pass (TypeValidator skips undefined; RequiredValidator owns presence)
4. WHEN `resolveValidatorKeyProps` receives customTypes THEN the returned props SHALL contain `customTypes` and SHALL NOT be produced by `NgxRenderingEngine` translation (no engine dependency on this path)
5. WHEN a customTypes validator runs THEN it SHALL receive the raw control value (no `parseValueByType` stringification), with an empty (`null`) control normalized to `undefined`

**Independent test:** `ValidatorFactory.spec.ts` `customTypes through the factory TYPE path` describe, real `@model()` fixture, models resolved by `Class.name` (L-086).

## Out of scope

| Excluded | Why |
| --- | --- |
| LIST factory path | Deleted test was correct: list item validation is model-level; upstream never wires LIST into the factory |
| Upstream `TypeValidator` changes | Read-only dependency; it already supports customTypes |
| `NgxFormService` changes | It already spawns the `type` key; the factory fix flows through |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- | --- |
| Implementer | - | this session (user: "vc ... implementa") | explicit user pick | y |
| Model class | real `@model()` fixture | as stated | L-086 / claudez findings log | y |
| Html `type` collision | keep raw under `props.type` | as stated | TypeValidator prefers customTypes | y |

**Open questions:** none — probe proved the mechanics.

## Observable

`None - no new screen; validator behavior only`

## Sources

- workdocs/ai/artifacts/TICKET-28-09-2026-01-customtypes-type-validator-factory-spec.md
- Probe spec run 2026-10-01 (deleted): P1-P4 logged the throw and the missing customTypes
- decorator-validation `TypeValidator.js` (`customTypes || type`), `Validation.js` (`@type` meta)
