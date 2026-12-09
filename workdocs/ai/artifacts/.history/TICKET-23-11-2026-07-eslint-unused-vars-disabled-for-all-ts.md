---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "claude/sonnet-5.5"
resolved_session: "51fe94c4-41be-474a-b56f-0876f0af307e"
resolved_at: "2026-12-02"
resolution: "fixed"
resolution_note: "third eslint block that turned the unused-vars rules off removed; the warn rules of the second block now apply to all TypeScript"
---

# TICKET-23-11-2026-07 — ESLint: the three unused-vars rules are switched off for every TypeScript source

## What was being done

On 2026-11-23, while resolving BUG-23-11-2026-03 (`npx ng lint lib` fails / warns, target: zero errors and zero warnings), `eslint.config.mjs` was read to learn which rules the gate enforces and at which severity.

## What is missing

The configuration declares a narrow exception (only `types.ts` files and `types` folders) but applies it to every source file, so the unused-import and unused-variable rules never run anywhere.

- `eslint.config.mjs` lines 95-105: a third block with `files: ['**/*.ts', '**/*.spec.ts']` that sets `unused-imports/no-unused-imports`, `unused-imports/no-unused-vars` and `@typescript-eslint/no-unused-vars` to `'off'`.
- The comment above its `ignores` line says the override should apply only to a file in the same folder as a `types.ts`, or to a path containing `types`.
- `ignores: ['!**/types.ts', '!**/types/*']` does not narrow the block. In ESLint flat config an `ignores` entry made only of negated patterns is a set of global re-includes ("un-ignore"), not a filter on `files`; the block keeps matching all `**/*.ts`.
- The second block (lines 22-93) sets the same three rules to `'warn'` with the documented options (`varsIgnorePattern: '^_'`, `args: 'after-used'`). The third block is the last match and wins, so dead imports and dead variables accumulate silently in `src/lib`, `src/agent`, `src/charts`, `src/math` and every other non-ignored tree.
- `git` history of the file shows the block arrived with the configuration imported from upstream `for-angular`, which carries the same block; the behavior is identical there.

Standing in its place: nothing. Unused code is only caught by chance (a `tsc` error such as TS6133 never fires because `noUnusedLocals` is not enabled in the tsconfigs either).

Blocked by the absence: the "zero warnings" lint gate does not cover unused code, so cleanup commits such as the forgotten probe block in `src/lib/engine/helpers.ts` (BUG-23-11-2026-03) cannot be prevented by the gate.

## Suggested fix or starting point

Restrict the block to the paths the comment names: replace `files: ['**/*.ts', '**/*.spec.ts']` with `files: ['**/types.ts', '**/types/**/*.ts']` and drop the negated `ignores` line (`**/*.spec.ts` is already globally ignored by the first block). Then run `npx ng lint lib` and fix the violations the restored rules expose; if they exceed a mechanical batch, record the counts by rule and directory in this ticket before fixing.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
