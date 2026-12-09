---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "zcode/GLM-5.4"
resolved_session: "sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d"
resolved_at: "2026-11-23"
resolution: "fixed"
resolution_note: "include globs and rootDir restored in tsconfig.lib.json; gate lists 484 sources and passes"
---

# BUG-23-11-2026-05 — The lib type-check gate is vacuous: `tsconfig.lib.json` puts zero files in the program

## What was being done

On 2026-11-23, after reorganizing the code editor model route (`src/app/models/CodeEditorPageModel.ts`), the mandatory validation chain was run and the route was checked against the quality floor (text contrast in both palettes, keyboard focus) in the in-app browser. This defect was found while running the chain.

## Symptom and evidence

The mandatory validation chain step `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` exits 0 with no output, so it proves nothing about `src/lib` (no lib source is type-checked by the gate).

- `npx tsc -p tsconfig.lib.json --listFilesOnly --sourceMap` lists 0 files (verified in the finding session).
- `tsconfig.lib.json` only extends the root config and sets `outDir`, `declaration`, `declarationMap`, `inlineSources`, `types: []` and `"exclude": ["**/*.spec.ts"]`; it declares no `include` (0 occurrences) and no `files`.
- The root `tsconfig.json` declares `"files": []` and no `references`, so nothing is inherited either.
- `git log -- tsconfig.lib.json`: last touched by `63a35861` (2026-11-21) and `04c8414f` (2026-11-23), the recent toolchain alignment commits. At `783316c1` it still declared `include` with 13 globs.
- Related: BUG-23-11-2026-03 (the same tsconfig restructuring broke `ng lint lib`).

Reproduce: run `npx tsc -p tsconfig.lib.json --listFilesOnly --sourceMap` from the repository root; it prints nothing and exits 0.

## Suggested fix / starting point

Restore an `include` that owns the library sources the gate is meant to check, confirm with `--listFilesOnly` that the program lists them, and make the gate fail when the program is empty; then fix whatever the restored check reports.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Verification (orchestrator, 2026-11-23): `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` -> exit 0, no output; `npx tsc -p tsconfig.lib.json --listFilesOnly --sourceMap` -> exit 0, 2071 lines, 484 under src/ (lib sources and the secondary entry points); a file with a deliberate type error compiled against this config exits 2 with TS2322. Fix: the 13 include globs of 783316c1 restored in tsconfig.lib.json plus rootDir ./src (TS 6 no longer infers it, TS5011).
