---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "zcode/GLM-5.4"
resolved_session: "sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d"
resolved_at: "2026-11-23"
resolution: "fixed"
resolution_note: "explicit @return on the five getters whose generated typeof tag the parser rejects; npm run docs exits 0"
---

# BUG-23-11-2026-04 — `npm run docs` exits 1: JSDoc cannot parse `{typeof X}` return types in lib sources

## What was being done

On 2026-11-23, after reorganizing the code editor model route (`/models/code-editor-model`), the mandatory end-of-task validation chain was run: `npx ng test app --no-watch && npm run docs`, plus `npx ng lint lib`. This `docs` failure was found there. It does not involve a file changed in that task: the log has zero mentions of `CodeEditorHandler`, `CodeEditorPageModel` or `code-editor`.

## Symptom and evidence

The `docs` script (`npx rimraf ./docs && mkdir docs && npx jsdoc -c ./workdocs/jsdocs.json -t ./node_modules/better-docs`) prints "Finished running in 3.80 seconds." but exits 1, after 10 lines `ERROR: Unable to parse a tag's type expression for source file <file> in line <n> with tag title "return" and text "{typeof <X>}": Invalid type expression`.

| Source file | Lines JSDoc reports | Tag text | Getter that declares the return type |
|---|---|---|---|
| `src/lib/components/filter/filter.component.ts` | 1320, 1330 | `{typeof OrderDirection}` | line 447, `get OrderDirection()` |
| `src/lib/components/form-elements/select/select.component.ts` | 625, 634 | `{typeof SelectFieldInterfaces}` | line 91, `get SelectFieldInterfaces()` |
| `src/lib/directives/base/base.directive.ts` | 1258, 1266 | `{typeof OperationKeys}` | line 433, `get OperationKeys()` |
| `src/lib/directives/form-field/form-field.directive.ts` | 886, 892 | `{typeof HTML5InputTypes}` | line 427, `get HTML5InputTypes()` |
| `src/lib/engine/uidecorators/DecafComponent.ts` | 632, 644 | `{typeof OperationKeys}` | line 307, `get OperationKeys()` |

- The lines in the second column are the ones JSDoc prints. They do not address the TypeScript files: for example `filter.component.ts` has 1111 lines. Each getter is reported twice, so the 10 lines come from the 5 getters listed in the last column.
- No source file contains `{typeof ...}` in a doc comment, so the `@return` tags are generated from those return types by the TypeScript plugin configured in `workdocs/jsdocs.json` (`better-docs/typescript`).

Reproduce: run `npm run docs` from the repository root. Note that the script deletes and recreates the `docs` directory.

## Suggested fix / starting point

Replace each `{typeof X}` with a type expression JSDoc understands (the referenced type, or a documented alias), or teach the JSDoc config in `workdocs/jsdocs.json` to accept TypeScript type expressions; then run `npm run docs` until it exits 0. Do not substitute a typecheck for the generator.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Fix (implementer agent, 2026-11-23): one `@return {Type}` JSDoc line added to each of three getters whose generated `@return {typeof X}` tag the JSDoc parser rejects: select.component.ts (SelectFieldInterfaces), base.directive.ts (OperationKeys), form-field.directive.ts (HTML5InputTypes); two getters had been fixed before (filter.component.ts, DecafComponent.ts).

## Verification (orchestrator, 2026-11-23): `npm run docs` -> exit 0, zero ERROR lines (were 10).
