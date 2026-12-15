---
author: claude-code/glm-5.3-flash
session: not available
date: 2026-12-15
---

# BUG-15-12-2026-05 - CategoryModel baseline spec fails on Date/timestamp validation after reload

## Context

Found 2026-12-15 while reviewing Wave 10 of the spec `workdocs/ai/specs/features/new-components-stories-and-pages/` (commit 885ccc8e, branch `DECAF-26_newForAngular`), during the scoped app-pages gate run `npm run test:app -- --include='app/pages/**/*.spec.ts'`. Result: 59 files passed, 2 failed. The other failing file, `src/app/models/ngx-providers.spec.ts`, is already owned by BUG-15-12-2026-02 and is NOT this report's subject.

The failing spec file was last touched in commit 089b8ce5 and is untouched by the Wave 10 commit. The implementer's report `workdocs/ai/specs/features/new-components-stories-and-pages/reports/wave-10.md` already listed it as a pre-existing baseline failure.

Created per the CTO-approved governance decision in the repository AGENTS.md (2026-10-25): baseline test failures must have a tree-wide owner ticket.

## Symptom and evidence

- Failing test: `CategoryModel > updates a reloaded CategoryModel while preserving its Date timestamp` in `src/app/models/CategoryModel.spec.ts`.
- Error: `AssertionError: expected undefined to match object { …(2) }`, where the expected object is a validation-error map `{ createdAt: { type: "Invalid type. Expected Date, received string" }, updatedAt: { type: "Invalid type. Expected Date, received string" } }` and the received value is `undefined`.
- Stack points at `src/app/models/CategoryModel.spec.ts:178`.
- Interpretation: after reloading the record, `createdAt`/`updatedAt` are strings, so the spec expects those validation errors to be produced; the assertion at line 178 receives `undefined` instead (the expected error map never materializes), so the Date-preservation contract of the reloaded model is not what the spec asserts.
- Reproduce: `npm run test:app -- --include='app/models/CategoryModel.spec.ts'`

Related but distinct: BUG-15-12-2026-02 (component class names get a numeric suffix, breaking name-identity specs). That bug family explains the `...2` suffixed class names seen in logs, but this failure is about Date/timestamp validation, a different root cause. Note this coexistence so the resolver checks whether fixing BUG-15-12-2026-02 changes this failure's count.

## Suggested starting point

Compare how the reloaded `CategoryModel`'s `@timestamp`/`@date` fields are rebuilt (the repository gotchas in `workdocs/ai/project/instructions.md` about `@date`/`@timestamp` rebinding `toISOString`/`toString` to the display format, and the `SessionRamAdapter` persistence path) with what the spec at `src/app/models/CategoryModel.spec.ts:178` asserts. Check whether validation should reject string dates or whether the reload should restore `Date` instances.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
