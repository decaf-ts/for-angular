# customTypes validator checks

Profile: light
Plan: `workdocs/ai/specs/features/validator-customtypes/plan.md`

## Intent

5 checks in 1 slice · 1 one-way door · 0 open, of which 0 block

## Checks

### S1 - customTypes through the factory TYPE path · 2 files · ~20 KB · ~6k

**C1** - An instance of the `@model()` fixture passes; a plain object with the same shape and a primitive fail (plan AC 1)
Proof: `ng test app --include='**/ValidatorFactory.spec.ts' --filter 'validates instance types'`

**C2** - With an html `type` collision the customTypes still win, and the html type stays under `props.type` (plan AC 2)
Proof: `ng test app --include='**/ValidatorFactory.spec.ts' --filter 'customTypes win over the html type'`

**C3** - `undefined` passes (TypeValidator skips undefined) (plan AC 3)
Proof: `--filter 'skips null and undefined'`

**C4** - `resolveValidatorKeyProps` returns `customTypes` in props without engine translation (plan AC 4)
Proof: `--filter 'props carry customTypes without engine translation'`

**C5** - Full suite stays green (baseline 108 files / 1385 tests, flaky repository spec per BUG-01-10-2026-01)
Proof: `ng test app --watch=false`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| customTypes value kinds (4) | instance C1 · same-shape object C1 · primitive C1 · undefined C3 | - |
| collision (2) | html type present C2 · raw under props.type C2 | - |
| engine independence (1) | props without translation C4 | - |

## Swept

- validation: C1 (wrong kinds fail)
- failure modes: C2 (collision), C4 (engine absent)
- idempotency: n/a - stateless validators
- authorization: n/a - a validation factory holds no access boundary
- concurrency: n/a - stateless validator functions, no shared mutable state
- data lifecycle: n/a - no persisted data
- dependency failure: C4 (engine not booted)
- state transitions: n/a - validators are pure functions over control values
- observability: n/a - no logging requirement

## Handoff

Implementer: this session (user pick, 2026-10-01). Spec folder stays in place; the whole change is left UNCOMMITTED for user review (user instruction).
