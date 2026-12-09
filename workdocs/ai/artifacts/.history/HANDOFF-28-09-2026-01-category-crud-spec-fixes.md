---
generated_at: 2026-09-28T00:00:00Z
author: haiku-4.5
session: handoff-author-2026-09-28
goal: "Fix spec failures after Category CRUD upstream-alignment session. Production code verified live; update specs to match new behavior. Do NOT change production code to make specs pass."
---

# Handoff — Category CRUD Spec Fixes

## Goal of next session

Fix remaining spec failures from the upstream-alignment session (2026-09-28). Production code is done and live-verified: SessionRamAdapter, CategoryModel, NgxFormService, NgxTransactionHandler all align with upstream. Specs only — update assertions to match the new (correct) behavior. If a spec reveals a real production bug, stop and report to the user before fixing production code (lesson L-075).

## State of play

**Done:**
- SessionRamAdapter: replaced with upstream copy; removed local $date replacer/reviver that caused Invalid Date on UPDATE. `getFormData` no longer skips readonly controls (was dropping pk from UPDATE data). Spec: 3/3 pass.
- CategoryModel: `@createdAt()` decorator, `uielement` without type/placeholder, `hideOn(CREATE, UPDATE)`. Verified live: CREATE with empty pk, UPDATE preserves createdAt, DELETE works.
- NgxTransactionHandler: removed `drawNextPk` and `parsePk` (repository owns sequence); `process()` matches upstream semantics.

**Failing specs (scope of this handoff — only these):**
- `CategoryModel.spec.ts`: expects createdAt `uielement type 'textarea'`; now gone. Also expects `Model.register` (forbidden); investigate how spec imports/instantiates.
- `src/lib/directives/page.directive.spec.ts`: 3 failures — modelName expected 'CategoryModel' got 'Category'; modelInstance undefined; listProps model 'Category'. Tied to route data modelName convention (L-074) and CategoryPage setting model in ngOnInit.
- `src/lib/directives/model.directive.spec.ts`: 'UPDATE preserves nested readonly fields' — expected nested category.id 10, got 1. Related to removed readonly skip.
- `src/app/pages/alfred/category.page.spec.ts`: 'renders list mode through direct ngx-decaf-list source'.
- Any spec asserting drawNextPk/parsePk or readonly-skip behavior — delete or update those cases.

## Open decisions

None. Fixes are straightforward: update spec assertions to match verified live behavior. If a spec fails because production code is genuinely wrong (not just different from the old test assumption), stop and report.

## Skills to use (next session)

- `decaf-angular-testing` — mandatory per project Decisions for any `*.spec.ts` work. Local skill at `workdocs/ai/skills/`.
- `playwright-cli` — if live validation needed to confirm rendered behavior matches spec expectations.

## Artifacts (reference only — do NOT duplicate)

- **Upstream reference:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular` (read-only; SessionRamAdapter/upstream semantics live here)
- **Project instructions:** `workdocs/ai/project/instructions.md` (includes new Gotchas entries on $date and readonly-skip behaviors)
- **Lessons:** `workdocs/ai/LESSONS.md` L-074 (model pages and route data modelName convention), L-075 (read upstream first on parity failures)
- **Browser validation:** http://localhost:4200/Categories (dev server); localStorage key 'for-angular' (safe to clear; seed repopulates)
- **Validation commands:** `npx tsc -p tsconfig.app.json --noEmit` (type check); `npx ng test app --watch=false --include='<spec>'` (run only the specs listed above; ignore failures in other areas)
