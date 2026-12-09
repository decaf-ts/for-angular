---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "zcode/GLM-5.4"
resolved_session: "sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d"
resolved_at: "2026-11-24"
resolution: "fixed"
resolution_note: "shared registry types for events and handlers; ng lint lib passes with zero warnings"
---

# BUG-23-11-2026-03 — `ng lint lib` fails for every lib file: the root tsconfig has no project references

## What was being done

On 2026-11-23, after reorganizing the code editor model route (`/models/code-editor-model`), the mandatory end-of-task validation chain was run: `npx ng test app --no-watch && npm run docs`, plus `npx ng lint lib`. This lint failure was found there. It does not involve a file changed in that task: the log has zero mentions of `CodeEditorHandler`, `CodeEditorPageModel` or `code-editor`.

## Symptom and evidence

`npx ng lint lib` exits 1 with 197 errors and 0 warnings, every one of them `Parsing error: <file> was not found by the project service. Consider either including it in the tsconfig.json or including it in allowDefaultProject`, spread over `src/lib/**` (components, directives, engine, shared, storage, services, utils, pipes, i18n, handlers, `public-apis.ts`, `for-angular-common.module.ts`).

- `eslint.config.mjs` lines 24-31 sets `parserOptions.projectService: true` with the comment "tsconfig.json is solution-style (project references), so let the project service resolve tsconfig.lib/app/spec per file".
- The root `tsconfig.json` has `"files": []` and no `references` key. `git show HEAD~6:tsconfig.json` still had `"references": [{ "path": "./tsconfig.lib.json" }, { "path": "./tsconfig.app.json" }, { "path": "./tsconfig.spec.json" }]`; it is absent at `HEAD~3` and at `HEAD`, so it was dropped by the recent toolchain/build alignment commits. With no configured project owning `src/lib/**`, the project service cannot resolve any lib file. At the time of writing `HEAD` is `2f20a66c` and `HEAD~6` is `783316c1`; `references` is last present in `783316c1` and first absent in `63a35861` (`HEAD~5`).
- `tsconfig.lib.json` only extends the root config and excludes `**/*.spec.ts`; it declares no `include`. At `HEAD~6` it still had an `include` of 13 globs (`src/lib/**/*.ts` and one per secondary entry point) and `sourceMap: true`.
- The same alignment commits also leave the chain's typecheck with no input: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` exits 0 with no output, and `npx tsc -p tsconfig.lib.json --listFilesOnly --sourceMap` lists no file, because `files` is inherited as `[]` and nothing is included.
- The empty type-check is tracked on its own in `BUG-23-11-2026-05-lib-typecheck-gate-has-no-input-files.md`.

Reproduce: run `npx ng lint lib` from the repository root; every reported line is a `Parsing error`.

## Suggested fix / starting point

Restore the `references` array in the root `tsconfig.json` (lib, app, spec), or give the project service a default project that owns the lib sources (`allowDefaultProject` / `defaultProject`); then run `npx ng lint lib` until it exits 0 with zero errors and zero warnings. Check in the same change that `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` still type-checks real inputs (it currently exits 0 with no output because it has zero input files).

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Progress (orchestrator, 2026-11-23): the gate is alive (`npx ng lint lib` exits 0, 260 files linted, zero 'was not found by the project service' errors). Warnings went from 16 to 2: the forgotten PROBE-ONLY block in src/lib/engine/helpers.ts was deleted and eleven of the thirteen `any` in src/lib/engine/uidecorators/DecafComponent.ts were typed behavior-identically. Still open: lines 325 and 328 (`events` and `handlers`): a union type breaks seven reads in DecafComponent.spec.ts (TS7053) and an index type breaks the override in src/lib/directives/base/base.directive.ts (TS2416), so they need a shared registry type plus those two files; scheduled as the first item of the next fix round. The gate requires zero warnings.

## Fix (implementer agent, 2026-11-24): the two remaining members (`events`, `handlers`) are typed through `CallbackRegistry` and `CallbackRegistrySource` in src/lib/engine/uidecorators/DecafComponent.ts, the overrides in src/lib/directives/base/base.directive.ts use the same types, and the seven reads in DecafComponent.spec.ts go through a typed helper without any weakened assertion. No behavior or signature change.

Verification (orchestrator, 2026-11-24): `npx ng lint lib` -> exit 0, `All files pass linting.` (zero errors, zero warnings; were 197 errors when filed, then 16 and 2 warnings).
