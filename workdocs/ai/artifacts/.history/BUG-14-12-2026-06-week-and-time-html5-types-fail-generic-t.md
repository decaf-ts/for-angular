---
author: claude/haiku-5.5
session: c31ee946 implementer (BUG-14-12-2026-05 task)
date: 2026-12-14
---

# week and time HTML5 input types fail the generic TYPE validator

## Found while

Implementing BUG-14-12-2026-05 (month input type). Task folder: `workdocs/ai/tasks/BUG-14-12-2026-05-month-input-type-always-fails-the-generic-type-validator/`. Date 2026-12-14.

## Symptom

A field with type `week` or `time` fails the generic TYPE validator with `{type: true}` on every value.

Repro:

```ts
ValidatorFactory.spawn(field({ type: 'week' }), ValidationKeys.TYPE)(new FormControl('2026-W50'));
// returns { type: true }
```

`time` behaves the same. It is characterized as pre-existing in `src/lib/shared/ValidatorFactory.spec.ts` (test "keeps the pre-existing time behaviour unchanged"). Other unmapped `HTML5InputTypes` members (`range`, `file`) share the same raw fall-through class; not reproduced here.

## Cause

- `parseValueByType` (installed `@decaf-ts/ui-decorators`, `lib/esm/ui/utils.js`, default branch) returns the raw string for `week` and `time`.
- `RenderingEngine.translate(type, false)` (`lib/esm/ui/Rendering.js`, `toView=false` branch) returns the type name unmapped.
- `TypeValidator` therefore expects a type name that no value matches.

## Evidence

- `workdocs/ai/tasks/BUG-14-12-2026-05-month-input-type-always-fails-the-generic-type-validator/evidence/REPRO.md`
- `workdocs/ai/tasks/BUG-14-12-2026-05-month-input-type-always-fails-the-generic-type-validator/evidence/repro-subtype-variants.log`

## Current local state

- `month` alone is patched locally: a temporary copy of `parseValueByType` in `src/lib/engine/uidecorators/utils.ts` and a `translate` override in `src/lib/engine/NgxRenderingEngine.ts`.
- `week` and `time` are NOT changed.

## Suggested fix

- Owner layer is `@decaf-ts/ui-decorators`: add `week` and `time` cases to `parseValueByType` and `translate`, as the month fix does.
- Locally, decide per type whether `week` and `time` are strings (expected type `string`) or dates.
- Keep the `time` characterization test until that decision is made.

## Status

open

## Closing instruction

"The agent that resolves this MUST move this file to workdocs/ai/artifacts/.history/ in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves."
